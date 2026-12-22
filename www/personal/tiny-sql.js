// A very small SQL engine for the game SQL Heist. It runs in the browser, on tables that exist only
// in memory, so players can write any injection and see what a database would really do with it.
// It knows SELECT (with UNION, WHERE, ORDER BY, LIMIT and subqueries), INSERT, UPDATE, DELETE and DROP TABLE.
(function () {
    const fail = (code, detail = '') => {
        const error = new Error(`${code} ${detail}`);
        error.sql = { code, detail };
        throw error;
    };

    // Pieces of the text, with their position. The game also uses them to color the query.
    function scan(text) {
        const pieces = [];
        const rules = [
            ['space', /\s+/y],
            ['comment', /--[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
            ['string', /'(?:[^']|'')*'/y],
            ['open', /'[\s\S]*$/y],
            ['number', /\d+(?:\.\d+)?/y],
            ['word', /[A-Za-z_][\w]*/y],
            ['sign', /<>|!=|<=|>=|\|\||[=<>(),;*+\-/.%?]/y],
            ['odd', /[\s\S]/y],
        ];
        let at = 0;
        while (at < text.length) {
            for (const [type, rule] of rules) {
                rule.lastIndex = at;
                const found = rule.exec(text);
                if (!found) continue;
                pieces.push({ type, text: found[0], start: at, end: at + found[0].length });
                at += found[0].length;
                break;
            }
        }
        return pieces;
    }

    const number = (value) => (typeof value === 'number' ? value : Number.parseFloat(value) || 0);
    const truth = (value) => value !== null && number(value) !== 0;
    const bit = (value) => (value ? 1 : 0);
    function compare(sign, a, b) {
        if (a === null || b === null) return null;
        // A number and a text are compared as numbers, as MySQL does
        const [x, y] = typeof a === 'number' || typeof b === 'number' ? [number(a), number(b)] : [a, b];
        return bit({ '=': x === y, '<>': x !== y, '!=': x !== y, '<': x < y, '>': x > y, '<=': x <= y, '>=': x >= y }[sign]);
    }
    function like(value, pattern) {
        if (value === null || pattern === null) return null;
        const rule = String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '[\\s\\S]');
        return bit(new RegExp(`^${rule}$`, 'i').test(String(value)));
    }

    const RESERVED = new Set('select from where and or not union all insert into values update set delete drop table order by limit like in is null as asc desc'.split(' '));

    // Runs a text on the tables of `db`: { users: { columns: [...], rows: [[...]] } }. `db` changes.
    // Values for the question marks arrive in `values` and are never read as code.
    function run(db, text, { values = [], many = false } = {}) {
        const pieces = scan(text).filter(({ type }) => type !== 'space' && type !== 'comment');
        const open = pieces.find(({ type }) => type === 'open');
        if (open) fail('quote');
        let at = 0;
        let bound = 0;
        const peek = (n = 0) => pieces[at + n];
        const is = (word, n = 0) => {
            const piece = peek(n);
            return Boolean(piece) && (piece.type === 'word' || piece.type === 'sign') && piece.text.toLowerCase() === word;
        };
        const take = (word) => is(word) && Boolean(at += 1);
        const near = () => fail('syntax', peek()?.text ?? '');
        const need = (word) => take(word) || near();
        const name = () => {
            const piece = peek();
            if (piece?.type !== 'word' || RESERVED.has(piece.text.toLowerCase())) near();
            at += 1;
            return piece.text.toLowerCase();
        };
        const list = (read) => {
            const items = [read()];
            while (take(',')) items.push(read());
            return items;
        };
        const table = (id) => (Object.hasOwn(db, id) ? db[id] : fail('table', id));

        /* Expressions become functions of a row */
        function either() {
            let left = both();
            while (take('or')) {
                const [a, b] = [left, both()];
                left = (row) => bit(truth(a(row)) || truth(b(row)));
            }
            return left;
        }
        function both() {
            let left = negation();
            while (take('and')) {
                const [a, b] = [left, negation()];
                left = (row) => bit(truth(a(row)) && truth(b(row)));
            }
            return left;
        }
        function negation() {
            if (!take('not')) return comparison();
            const inner = negation();
            return (row) => bit(!truth(inner(row)));
        }
        function comparison() {
            let left = sum();
            for (;;) {
                const a = left;
                const sign = ['=', '<>', '!=', '<=', '>=', '<', '>'].find((item) => is(item));
                if (sign) {
                    at += 1;
                    const b = sum();
                    left = (row) => compare(sign, a(row), b(row));
                } else if (take('is')) {
                    const no = take('not');
                    need('null');
                    left = (row) => bit((a(row) === null) !== no);
                } else if (is('like') || is('in') || (is('not') && (is('like', 1) || is('in', 1)))) {
                    const no = take('not');
                    let test;
                    if (take('like')) {
                        const b = sum();
                        test = (row) => like(a(row), b(row));
                    } else {
                        need('in');
                        need('(');
                        if (is('select')) {
                            const rows = query();
                            test = (row) => bit(rows().rows.some(([value]) => compare('=', a(row), value)));
                        } else {
                            const options = list(either);
                            test = (row) => bit(options.some((option) => compare('=', a(row), option(row))));
                        }
                        need(')');
                    }
                    left = (row) => (no ? bit(!test(row)) : test(row));
                } else return left;
            }
        }
        function sum() {
            let left = product();
            for (;;) {
                const a = left;
                const sign = ['+', '-', '||'].find((item) => is(item));
                if (!sign) return left;
                at += 1;
                const b = product();
                if (sign === '||') left = (row) => `${a(row)}${b(row)}`;
                else left = (row) => number(a(row)) + (sign === '+' ? 1 : -1) * number(b(row));
            }
        }
        function product() {
            let left = single();
            for (;;) {
                const a = left;
                const sign = ['*', '/', '%'].find((item) => is(item));
                if (!sign) return left;
                at += 1;
                const b = single();
                left = (row) => {
                    const [x, y] = [number(a(row)), number(b(row))];
                    if (sign === '*') return x * y;
                    if (!y) return null;
                    return sign === '/' ? x / y : x % y;
                };
            }
        }
        function single() {
            const piece = peek();
            if (!piece) near();
            if (piece.type === 'number') {
                at += 1;
                return () => Number(piece.text);
            }
            if (piece.type === 'string') {
                at += 1;
                const value = piece.text.slice(1, -1).replace(/''/g, "'");
                return () => value;
            }
            if (take('?')) {
                if (bound >= values.length) near();
                const value = values[bound];
                bound += 1;
                return () => value;
            }
            if (take('-')) {
                const inner = single();
                return (row) => -number(inner(row));
            }
            if (take('null')) return () => null;
            if (take('true')) return () => 1;
            if (take('false')) return () => 0;
            if (take('(')) {
                let inner;
                if (is('select')) {
                    const rows = query();
                    inner = () => rows().rows[0]?.[0] ?? null;
                } else inner = either();
                need(')');
                return inner;
            }
            let id = name();
            if (take('.')) id = name();
            return (row) => (row && Object.hasOwn(row, id) ? row[id] : fail('column', id));
        }

        /* Statements */
        const asRow = (columns, cells) => Object.fromEntries(columns.map((column, i) => [column, cells[i]]));
        const where = () => (take('where') ? either() : () => 1);
        // An error in a condition must appear even if the table is empty or the row is discarded before
        const check = (columns, tests) => tests.forEach((test) => test(asRow(columns, columns.map(() => null))));

        function core() {
            need('select');
            const fields = list(() => {
                if (take('*')) return { all: true };
                const start = peek();
                const value = either();
                let title = start.text.replace(/^'|'$/g, '');
                if (take('as')) title = name();
                return { value, title };
            });
            const source = take('from') ? name() : null;
            const test = where();
            return () => {
                const { columns, rows } = source ? table(source) : { columns: [], rows: [[]] };
                if (!source && fields.some(({ all }) => all)) fail('syntax', '*');
                check(columns, [test, ...fields.filter(({ all }) => !all).map(({ value }) => value)]);
                return {
                    columns: fields.flatMap(({ all, title }) => (all ? columns : [title])),
                    rows: rows.map((cells) => [asRow(columns, cells), cells]).filter(([row]) => truth(test(row)))
                        .map(([row, cells]) => fields.flatMap(({ all, value }) => (all ? cells : [value(row)]))),
                };
            };
        }
        function query() {
            const parts = [{ read: core() }];
            while (take('union')) parts.push({ all: take('all'), read: core() });
            let order = null;
            if (take('order')) {
                need('by');
                const piece = peek();
                order = piece?.type === 'number' ? Number(piece.text) - 1 : null;
                if (order === null) order = name();
                else at += 1;
                order = { by: order, down: take('desc') || (take('asc') && false) };
            }
            let limit = Infinity;
            if (take('limit')) {
                if (peek()?.type !== 'number') near();
                limit = Number(peek().text);
                at += 1;
            }
            return () => {
                const first = parts[0].read();
                let rows = first.rows;
                parts.slice(1).forEach(({ all, read }) => {
                    const next = read();
                    if (next.columns.length !== first.columns.length) fail('union', `${first.columns.length} / ${next.columns.length}`);
                    rows = [...rows, ...next.rows];
                    if (!all) rows = [...new Map(rows.map((row) => [JSON.stringify(row), row])).values()];
                });
                if (order) {
                    const index = typeof order.by === 'number' ? order.by : first.columns.indexOf(order.by);
                    if (index < 0 || index >= first.columns.length) fail('column', String(typeof order.by === 'number' ? order.by + 1 : order.by));
                    const sorted = (a, b) => (a[index] === b[index] ? 0 : a[index] === null || a[index] < b[index] ? -1 : 1);
                    rows = [...rows].sort((a, b) => sorted(a, b) * (order.down ? -1 : 1));
                }
                return { columns: first.columns, rows: rows.slice(0, limit) };
            };
        }
        function statement() {
            if (is('select')) return query();
            if (take('drop')) {
                need('table');
                const id = name();
                return () => {
                    table(id);
                    delete db[id];
                    return { dropped: id };
                };
            }
            if (take('delete')) {
                need('from');
                const id = name();
                const test = where();
                return () => {
                    const { columns, rows } = table(id);
                    check(columns, [test]);
                    const kept = rows.filter((cells) => !truth(test(asRow(columns, cells))));
                    db[id].rows = kept;
                    return { changed: rows.length - kept.length };
                };
            }
            if (take('update')) {
                const id = name();
                need('set');
                const changes = list(() => {
                    const column = name();
                    need('=');
                    return [column, sum()];
                });
                const test = where();
                return () => {
                    const { columns, rows } = table(id);
                    changes.forEach(([column]) => columns.includes(column) || fail('column', column));
                    check(columns, [test, ...changes.map(([, value]) => value)]);
                    let changed = 0;
                    db[id].rows = rows.map((cells) => {
                        const row = asRow(columns, cells);
                        if (!truth(test(row))) return cells;
                        changed += 1;
                        return columns.map((column, i) => changes.find(([target]) => target === column)?.[1](row) ?? cells[i]);
                    });
                    return { changed };
                };
            }
            need('insert');
            need('into');
            const id = name();
            need('(');
            const into = list(name);
            need(')');
            need('values');
            const groups = list(() => {
                need('(');
                const cells = list(either);
                need(')');
                return cells;
            });
            return () => {
                const { columns, rows } = table(id);
                into.forEach((column) => columns.includes(column) || fail('column', column));
                groups.forEach((cells) => {
                    if (cells.length !== into.length) fail('union', `${into.length} / ${cells.length}`);
                    rows.push(columns.map((column) => (into.includes(column) ? cells[into.indexOf(column)](null) : null)));
                });
                return { changed: groups.length };
            };
        }

        // Everything is read before anything runs, so a syntax error changes nothing
        const steps = [];
        while (at < pieces.length) {
            if (take(';')) continue;
            if (steps.length && !many) fail('many');
            steps.push(statement());
            if (peek() && !is(';')) near();
        }
        if (!steps.length) near();
        return steps.map((step) => step());
    }

    globalThis.tinySql = { scan, run };
}());
