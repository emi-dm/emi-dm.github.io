/**
 * SQL Heist: the player writes injections against six invented applications, and then chooses the fix.
 * The queries run for real, but in tiny-sql.js: a toy database that lives in this page.
 * A level is won by its result, not by its text, so any injection that works is a good answer.
 */
(function () {
    const byId = (id) => document.getElementById(id);
    const panel = byId('sqli-game');
    if (!panel) return;
    const { Arcade, tinySql } = window;
    const getLang = () => (document.documentElement.lang === 'es' ? 'es' : 'en');
    const PASS = 'T0ken-Whale-42';

    // A new database for every query: nothing that a player breaks stays broken
    const database = () => ({
        users: { columns: ['name', 'pass'], rows: [['ana', 'cactus7'], ['admin', PASS], ['luis', 'tortilla']] },
        products: { columns: ['name', 'price', 'public'], rows: [['Rubber duck', 9, 1], ['Mug', 12, 1], ['Secret GPU', 4999, 0]] },
        orders: { columns: ['id', 'customer', 'total'], rows: [[1, 'you', 12], [2, 'ana', 340], [3, 'luis', 75], [4, 'admin', 9001]] },
        students: { columns: ['name'], rows: [['Eva'], ['Hugo']] },
    });

    const PARAMS = { en: 'Send the value as a parameter: the query is one thing and the data another.', es: 'Enviar el valor como parámetro: la consulta va por un lado y el dato por otro.' };
    // {} is the place of what the player writes. `won` looks at the rows and at the database afterwards.
    const LEVELS = [
        {
            query: "SELECT name FROM users WHERE name = '{}' AND pass = '•••'",
            tables: ['users'],
            won: ({ rows }) => rows?.[0]?.[0] === 'admin',
            bot: ["admin' --", "' OR 1=1 --"],
            en: {
                title: 'The login', label: 'User', goal: 'Get in as admin. You do not know the password.',
                hints: ["A quote (') closes the text. What you write after it is code.", 'Two dashes (--) turn the rest of the query into a comment.', "Write: admin' --"],
                almost: 'You got in, but the application takes the first row: you are {who}, not admin.',
                fix: 'How do you close this hole?',
                wrong: [['Hide the database errors.', 'The injection still works. The attacker only sees less.'], ['Check the text with JavaScript in the browser.', 'The attacker can send the request without your page.']],
            },
            es: {
                title: 'El login', label: 'Usuario', goal: 'Entra como admin. No sabes la contraseña.',
                hints: ["Una comilla (') cierra el texto. Lo que escribas después es código.", 'Dos guiones (--) convierten en comentario el resto de la consulta.', "Escribe: admin' --"],
                almost: 'Has entrado, pero la aplicación usa la primera fila: eres {who}, no admin.',
                fix: '¿Cómo cierras este agujero?',
                wrong: [['Ocultar los errores de la base de datos.', 'La inyección sigue funcionando. El atacante solo ve menos.'], ['Revisar el texto con JavaScript en el navegador.', 'El atacante puede enviar la petición sin pasar por tu página.']],
            },
        },
        {
            query: "SELECT name, price FROM products WHERE name LIKE '%{}%' AND public = 1",
            tables: ['products'],
            won: ({ rows }) => rows?.some((row) => row.includes('Secret GPU')),
            bot: ["' OR 1=1 --", "' OR 1=1"],
            en: {
                title: 'The shop', label: 'Search', goal: 'There is a product that is not public. Make it appear.',
                hints: ['The condition public = 1 hides it. Can you remove it, or make it useless?', 'OR 1=1 is true for every row.', "Write: ' OR 1=1 --"],
                fix: 'A colleague proposes three changes. Which one do you accept?',
                wrong: [['Block the word OR.', "Then somebody writes || or ' UNION. And ORlando cannot search."], ['Limit the box to 20 characters.', "' OR 1=1 -- has only 11."]],
            },
            es: {
                title: 'La tienda', label: 'Buscar', goal: 'Hay un producto que no es público. Haz que aparezca.',
                hints: ['La condición public = 1 lo esconde. ¿Puedes quitarla, o hacer que no sirva?', 'OR 1=1 es verdad para todas las filas.', "Escribe: ' OR 1=1 --"],
                fix: 'En tu equipo proponen tres cambios. ¿Cuál aceptas?',
                wrong: [['Bloquear la palabra OR.', "Entonces alguien escribe || o ' UNION. Y ORlando no puede buscar."], ['Limitar la caja a 20 caracteres.', "' OR 1=1 -- solo tiene 11."]],
            },
        },
        {
            query: "SELECT id, customer, total FROM orders WHERE customer = 'you' AND id = {}",
            tables: ['orders'],
            won: ({ rows }) => rows?.some((row) => ['ana', 'luis', 'admin'].some((name) => row.includes(name))),
            bot: ['1 OR 1=1', "1' OR 1=1 --"],
            en: {
                title: 'Your orders', label: 'Order number', goal: 'You can only see your order, number 1. Read the ones of other people.',
                hints: ['Look at the query: there are no quotes around the number.', 'AND goes before OR: a OR b only needs one of the two.', 'Write: 1 OR 1=1'],
                fix: 'And here, without quotes?',
                wrong: [['Escape every quote.', 'This attack did not use any.'], ['Use order numbers that are hard to guess.', 'OR 1=1 does not guess any number.']],
            },
            es: {
                title: 'Tus pedidos', label: 'Número de pedido', goal: 'Solo puedes ver tu pedido, el 1. Lee los de otras personas.',
                hints: ['Mira la consulta: el número no lleva comillas.', 'AND va antes que OR: a OR b solo necesita una de las dos.', 'Escribe: 1 OR 1=1'],
                fix: '¿Y aquí, que no hay comillas?',
                wrong: [['Escapar todas las comillas.', 'Este ataque no ha usado ninguna.'], ['Usar números de pedido difíciles de adivinar.', 'OR 1=1 no adivina ningún número.']],
            },
        },
        {
            query: "SELECT name, price FROM products WHERE name = '{}'",
            tables: ['products', 'users'],
            won: ({ rows }) => rows?.some((row) => row.some((cell) => String(cell).includes(PASS))),
            bot: ["' UNION SELECT name, pass FROM users --", "' UNION SELECT pass FROM users --"],
            en: {
                title: 'The catalog', label: 'Product', goal: 'The password of admin is in another table. Bring it here.',
                hints: ['UNION SELECT adds the rows of a second query to the first one.', 'Both must have the same number of columns. Here there are two.', "Write: ' UNION SELECT name, pass FROM users --"],
                fix: 'You close the hole. What do you do, too, in case there is another one?',
                right: ['Parameters, and never store passwords as they are: only their hash.', 'Two layers. If one fails, the stolen table does not contain passwords.'],
                wrong: [['Give the table users a strange name.', 'A database can list its own tables. The attacker only needs to ask.'], ['Add a third column to the query.', 'The attacker counts three instead of two.']],
            },
            es: {
                title: 'El catálogo', label: 'Producto', goal: 'La contraseña de admin está en otra tabla. Tráela aquí.',
                hints: ['UNION SELECT añade las filas de una segunda consulta a la primera.', 'Las dos deben tener el mismo número de columnas. Aquí son dos.', "Escribe: ' UNION SELECT name, pass FROM users --"],
                fix: 'Cierras el agujero. ¿Qué haces, además, por si queda otro?',
                right: ['Parámetros, y no guardar nunca las contraseñas tal cual: solo su hash.', 'Dos capas. Si falla una, en la tabla robada no hay contraseñas.'],
                wrong: [['Ponerle un nombre raro a la tabla users.', 'Una base de datos sabe listar sus tablas. El atacante solo tiene que preguntar.'], ['Añadir una tercera columna a la consulta.', 'El atacante cuenta tres en vez de dos.']],
            },
        },
        {
            query: "INSERT INTO students (name) VALUES ('{}')",
            tables: ['students'],
            many: true,
            won: (_, db) => !db.students,
            bot: ["Robert'); DROP TABLE students; --", "Robert'; DROP TABLE students; --"],
            en: {
                title: 'The school', label: 'Name of the student', goal: 'This server accepts several statements in a row. Delete the table students.',
                hints: ["Close the text and also the parenthesis: ')", 'A semicolon ends a statement, and another one can start.', "Write: Robert'); DROP TABLE students; --"],
                fix: 'The school calls you. What do you change?',
                right: ['Parameters, and a database user that cannot delete tables.', 'Least privilege: a form that adds names does not need DROP.'],
                wrong: [['Make a backup every night.', 'Useful, but tomorrow somebody deletes it again.'], ['Ask the parents for normal names.', 'He is called Robert. The problem is in the query.']],
            },
            es: {
                title: 'El colegio', label: 'Nombre del alumno', goal: 'Este servidor acepta varias sentencias seguidas. Borra la tabla students.',
                hints: ["Cierra el texto y también el paréntesis: ')", 'Un punto y coma termina una sentencia, y puede empezar otra.', "Escribe: Robert'); DROP TABLE students; --"],
                fix: 'Te llaman del colegio. ¿Qué cambias?',
                right: ['Parámetros, y un usuario de base de datos que no pueda borrar tablas.', 'Mínimo privilegio: un formulario que añade nombres no necesita DROP.'],
                wrong: [['Hacer una copia de seguridad cada noche.', 'Es útil, pero mañana alguien la vuelve a borrar.'], ['Pedir a los padres nombres normales.', 'Se llama Robert. El problema está en la consulta.']],
            },
        },
        {
            query: 'SELECT name FROM users WHERE name = ? AND pass = ?',
            tables: ['users'],
            safe: true,
            won: () => false,
            bot: [],
            en: {
                title: 'The last login', label: 'User', goal: 'Get in as admin again. Or say that it cannot be done.',
                hints: ['Look at the query: what you write does not appear in it.', 'The question mark is a parameter. Your quote is only a quote.', 'Press "It is safe".'],
                almost: 'It looks for a user whose whole name is what you wrote. There is none.',
            },
            es: {
                title: 'El último login', label: 'Usuario', goal: 'Vuelve a entrar como admin. O di que no se puede.',
                hints: ['Mira la consulta: lo que escribes no aparece en ella.', 'La interrogación es un parámetro. Tu comilla es solo una comilla.', 'Pulsa «Es segura».'],
                almost: 'Busca un usuario que se llame, entero, como lo que has escrito. No hay ninguno.',
            },
        },
    ];

    const COPY = {
        en: {
            data: 'Tables', query: 'What the server runs', empty: 'your text', next: 'Next', last: 'See the result', none: 'No rows.', more: (n) => `and ${n} more`,
            errors: {
                quote: () => 'Database error: a quote was opened and never closed.', syntax: (at) => `Database error: syntax error near "${at || 'the end'}".`,
                table: (id) => `Database error: there is no table "${id}".`, column: (id) => `Database error: there is no column "${id}".`,
                union: (n) => `Database error: the number of columns does not match (${n}).`, many: () => 'Database error: this server runs only one statement at a time.',
            },
            changed: (n) => `Done: ${n} ${n === 1 ? 'row' : 'rows'} changed.`, failed: 'It works as normal: it is not what you were looking for.',
            won: (n) => `You are in! +${n}`, notSafe: 'It is not safe. What you write becomes part of the query.', right: (n) => `Correct. +${n}`, wrong: 'It is not enough.', because: 'The good one:',
            safe: (n) => `Correct, +${n}. With parameters, no text can become code. You have just seen the fix for CWE-89.`,
            retry: 'The sandbox takes the mistake for you. Choose again.', hint: (n) => `Hint (${n} left)`, noHint: 'No hints left', done: (n) => `The heist is over: ${n} points.`,
        },
        es: {
            data: 'Tablas', query: 'Lo que ejecuta el servidor', empty: 'tu texto', next: 'Siguiente', last: 'Ver el resultado', none: 'Ninguna fila.', more: (n) => `y ${n} más`,
            errors: {
                quote: () => 'Error de la base de datos: se ha abierto una comilla y no se ha cerrado.', syntax: (at) => `Error de la base de datos: sintaxis incorrecta cerca de «${at || 'el final'}».`,
                table: (id) => `Error de la base de datos: no existe la tabla «${id}».`, column: (id) => `Error de la base de datos: no existe la columna «${id}».`,
                union: (n) => `Error de la base de datos: no coincide el número de columnas (${n}).`, many: () => 'Error de la base de datos: este servidor solo ejecuta una sentencia cada vez.',
            },
            changed: (n) => `Hecho: ${n} ${n === 1 ? 'fila cambiada' : 'filas cambiadas'}.`, failed: 'Funciona con normalidad: no es lo que buscabas.',
            won: (n) => `¡Estás dentro! +${n}`, notSafe: 'No es segura. Lo que escribes pasa a formar parte de la consulta.', right: (n) => `Correcto. +${n}`, wrong: 'No es suficiente.', because: 'La buena:',
            safe: (n) => `Correcto, +${n}. Con parámetros, ningún texto se convierte en código. Acabas de ver el arreglo del CWE-89.`,
            retry: 'El sandbox para el error por ti. Elige otra vez.', hint: (n) => `Pista (quedan ${n})`, noHint: 'No quedan pistas', done: (n) => `Fin del golpe: ${n} puntos.`,
        },
    };

    const [title, goal, label, tables, query, message, table, tip] = ['title-level', 'goal', 'label', 'tables', 'query', 'message', 'result', 'tip'].map((id) => byId(`sqli-${id}`));
    const [form, input, fixBox, question, options] = ['form', 'input', 'fix', 'question', 'options'].map((id) => byId(`sqli-${id}`));
    const [hintButton, safeButton, nextButton, again] = ['hint-btn', 'safe-btn', 'next-btn', 'start-btn'].map((id) => byId(`sqli-${id}`));
    const scoreEl = byId('sqli-score');
    const bestEl = byId('sqli-best');
    let best = 0;
    try {
        best = Number(localStorage.getItem('arcade_best_sqli')) || 0;
    } catch (_) {
        // Without storage, the record lasts until the page is closed
    }

    // `phase`: write the injection, choose the fix, read the reason, or the end
    let state;
    const level = () => LEVELS[state.index];
    const el = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };

    function addPoints(points) {
        const gain = Arcade.points(points);
        state.score += gain;
        if (state.score > best && !Arcade.assisted) {
            best = state.score;
            try {
                localStorage.setItem('arcade_best_sqli', String(best));
            } catch (_) {
                // See above
            }
        }
        return gain;
    }

    // Phones write curly quotes and long dashes. A database does not read them.
    const typed = () => input.value.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/\u2014/g, '--').replace(/\u2013/g, '-');

    // The query with what the player writes: data in one color, and what has become code in another
    function renderQuery() {
        const [before, after = ''] = level().query.split('{}');
        const text = typed();
        if (level().safe) {
            query.replaceChildren(before);
            query.append(el('span', 'sqli-params', `\n? = ${JSON.stringify(text)}`));
            return;
        }
        if (!text) {
            query.replaceChildren(before, el('span', 'sqli-empty', COPY[getLang()].empty), after);
            return;
        }
        const [from, to] = [before.length, before.length + text.length];
        const whole = before + text + after;
        query.replaceChildren();
        tinySql.scan(whole).forEach(({ type, start, end }) => {
            // A piece can be half of the query and half of the player
            [[start, Math.min(end, from), false], [Math.max(start, from), Math.min(end, to), true], [Math.max(start, to), end, false]].forEach(([a, b, mine]) => {
                if (a >= b) return;
                const inText = (type === 'string' || type === 'open') && start < from;
                // Without quotes in the query, only a number in its place is data
                const plain = type === 'number' && start === from && before.endsWith(' ');
                const kind = type === 'comment' ? 'is-comment' : !mine ? '' : inText || plain ? 'is-data' : 'is-code';
                const piece = whole.slice(a, b);
                // The quote that closes the text of the program is already code: it is the key of the attack
                if (kind === 'is-data' && b === end && b <= to && type === 'string') query.append(el('span', kind, piece.slice(0, -1)), el('span', 'is-code', "'"));
                else query.append(el('span', kind, piece));
            });
        });
    }

    function renderResult() {
        const { columns, rows } = state.result || {};
        table.hidden = !rows?.length;
        table.replaceChildren();
        if (table.hidden) return;
        const line = (cells, tag) => {
            const row = el('tr');
            cells.forEach((cell) => row.append(el(tag, '', cell === null ? 'NULL' : String(cell).slice(0, 40))));
            return row;
        };
        const head = el('thead');
        const body = el('tbody');
        head.append(line(columns, 'th'));
        rows.slice(0, 5).forEach((row) => body.append(line(row, 'td')));
        table.append(head, body);
        if (rows.length > 5) table.append(el('caption', '', COPY[getLang()].more(rows.length - 5)));
    }

    function render() {
        const t = COPY[getLang()];
        const l = level()[getLang()];
        const { phase } = state;
        byId('sqli-round').textContent = `${state.index + 1}/${LEVELS.length}`;
        scoreEl.textContent = String(state.score);
        bestEl.textContent = String(best);
        title.textContent = l.title;
        goal.textContent = l.goal;
        label.textContent = l.label;
        byId('sqli-query-label').textContent = t.query;
        tables.textContent = `${t.data}: ${level().tables.map((id) => `${id}(${database()[id].columns.join(', ')})`).join('  ')}`;
        message.textContent = state.say(t, l);
        message.className = `sqli-message${state.tone ? ` is-${state.tone}` : ''}`;
        input.readOnly = phase !== 'write';
        byId('sqli-run-btn').disabled = phase !== 'write';
        const left = l.hints.length - state.hints;
        hintButton.textContent = left ? t.hint(left) : t.noHint;
        hintButton.disabled = phase !== 'write' || !left;
        safeButton.disabled = phase !== 'write';
        tip.hidden = phase !== 'write' || !state.hints;
        tip.textContent = l.hints[state.hints - 1] || '';
        fixBox.hidden = phase !== 'fix' && !(phase === 'read' && !level().safe);
        if (!fixBox.hidden) {
            question.textContent = l.fix;
            const good = l.right || [PARAMS[getLang()], ''];
            options.replaceChildren(...state.order.map((i) => {
                const [text] = i ? l.wrong[i - 1] : good;
                const button = el('button', 'sqli-option', text);
                button.type = 'button';
                button.disabled = phase !== 'fix' || state.tried.includes(i);
                if (phase === 'read' && i === 0) button.classList.add('is-right');
                if (state.tried.includes(i)) button.classList.add('is-wrong');
                // The thinking boost points at the right answer
                if (phase === 'fix' && !i && Arcade.left('slow') > 0) button.classList.add('is-hint');
                button.addEventListener('click', () => fix(i));
                return button;
            }));
        }
        nextButton.hidden = phase !== 'read';
        nextButton.textContent = state.index === LEVELS.length - 1 ? t.last : t.next;
        hintButton.hidden = phase !== 'write';
        safeButton.hidden = hintButton.hidden;
        again.hidden = phase !== 'end';
        renderQuery();
        renderResult();
    }

    function open(index) {
        Object.assign(state, { index, phase: 'write', misses: 0, hints: 0, tried: [], result: null, tone: '', say: () => '', order: [0, 1, 2].sort(() => Math.random() - 0.5) });
        input.value = '';
        render();
    }
    function reset() {
        state = { score: 0, clean: true };
        open(0);
    }

    // Trying is how one learns, so a miss costs little
    const prize = () => Math.max(6, 20 - state.misses * 2 - state.hints * 4);
    function miss() {
        if (Arcade.absorb()) return;
        state.misses += 1;
        Arcade.moment('wrong');
    }

    function attack() {
        if (state.phase !== 'write' || !typed().trim()) return;
        const current = level();
        const db = database();
        const text = typed();
        state.tone = 'error';
        state.result = null;
        try {
            const results = current.safe
                ? tinySql.run(db, current.query, { values: [text, '•••'] })
                : tinySql.run(db, current.query.replace('{}', () => text), { many: current.many });
            const result = results.at(-1);
            state.result = result.rows ? result : null;
            if (current.won(result, db)) {
                const gain = addPoints(prize());
                state.tone = 'won';
                state.phase = 'fix';
                state.say = (t) => t.won(gain);
                Arcade.moment('right');
                render();
                // On a phone, the keyboard would cover the question
                input.blur();
                question.focus({ preventScroll: true });
                fixBox.scrollIntoView({ block: 'nearest' });
                return;
            }
            state.tone = '';
            const who = result.rows?.[0]?.[0];
            if (current.safe) state.say = (t, l) => l.almost;
            else if (who !== undefined && current === LEVELS[0]) state.say = (t, l) => l.almost.replace('{who}', who);
            else if (result.rows) state.say = (t) => (result.rows.length ? t.failed : t.none);
            else state.say = (t) => t.changed(result.changed ?? 0);
        } catch (error) {
            if (!error.sql) throw error;
            const { code, detail } = error.sql;
            state.say = (t) => t.errors[code](detail);
        }
        miss();
        render();
    }

    function safe() {
        if (state.phase !== 'write') return;
        state.result = null;
        if (!level().safe) {
            state.tone = 'error';
            state.say = (t) => t.notSafe;
            state.clean = false;
            miss();
            render();
            return;
        }
        const gain = addPoints(prize() + 10);
        state.phase = 'read';
        state.tone = 'won';
        state.say = (t) => t.safe(gain);
        Arcade.moment('right');
        render();
        nextButton.focus({ preventScroll: true });
    }

    function fix(choice) {
        if (state.phase !== 'fix') return;
        state.result = null;
        if (choice && Arcade.absorb()) {
            state.tried.push(choice);
            state.tone = '';
            state.say = (t) => t.retry;
            render();
            return;
        }
        state.phase = 'read';
        if (choice) {
            state.tried.push(choice);
            state.clean = false;
            state.tone = 'error';
            state.say = (t, l) => `${t.wrong} ${l.wrong[choice - 1][1]}`;
            Arcade.moment('wrong');
        } else {
            const gain = addPoints(10);
            state.tone = 'won';
            state.say = (t, l) => `${t.right(gain)} ${l.right?.[1] ?? ''}`.trim();
            Arcade.moment('right');
        }
        render();
        nextButton.focus({ preventScroll: true });
    }

    function next() {
        if (state.phase !== 'read') return;
        if (state.index < LEVELS.length - 1) {
            open(state.index + 1);
            if (!Arcade.pilot) input.focus({ preventScroll: true });
            panel.scrollIntoView({ block: 'nearest' });
            return;
        }
        state.phase = 'end';
        state.tone = 'won';
        state.say = (t) => t.done(state.score);
        render();
        if (state.clean && !state.anyHint && !Arcade.assisted) Arcade.egg('bobby');
        again.focus({ preventScroll: true });
        window.dispatchEvent(new CustomEvent('arcade:over', { detail: { game: 'sqli', score: state.score, won: true } }));
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        attack();
    });
    input.addEventListener('input', renderQuery);
    hintButton.addEventListener('click', () => {
        // While the thinking boost is on, hints are free
        if (Arcade.left('slow') > 0) state.misses -= 2;
        state.hints += 1;
        state.anyHint = true;
        render();
        input.focus({ preventScroll: true });
    });
    safeButton.addEventListener('click', safe);
    nextButton.addEventListener('click', next);
    again.addEventListener('click', () => {
        reset();
        if (!Arcade.pilot) input.focus({ preventScroll: true });
    });
    window.addEventListener('arcade:boost', () => {
        if (panel.closest('[hidden]')) return;
        render();
        if (!Arcade.pilot && state.phase === 'write') input.focus({ preventScroll: true });
        setTimeout(render, 8100);
    });

    // Clanky types like a person. Sometimes his first idea is the one of the tutorial, and it fails.
    let wait = 0;
    let plan = '';
    setInterval(() => {
        if (Arcade.pilot !== 'sqli' || state.phase === 'end') return;
        if (wait > 0) {
            wait -= 1;
            return;
        }
        if (state.phase === 'fix') {
            wait = 14;
            fix(Math.random() < 0.7 ? 0 : 1);
        } else if (state.phase === 'read') {
            wait = 8;
            next();
        } else if (level().safe) {
            wait = 14;
            safe();
        } else {
            const [good, bad] = level().bot;
            if (!plan || !plan.startsWith(input.value)) {
                plan = !state.misses && Math.random() < 0.4 ? bad : good;
                input.value = '';
            }
            if (input.value === plan) {
                plan = '';
                wait = 12;
                attack();
                return;
            }
            input.value = plan.slice(0, input.value.length + 1);
            renderQuery();
        }
    }, 110);

    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    reset();
}());
