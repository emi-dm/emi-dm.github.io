// cwex in the browser: a small version of the cwe-explorer command line. The
// Blood engine builds the tree (tools/cwe-map/src/tree.blood), row by row as
// the Python package does; this file reads commands and prints.
import { COLORS, LEVELS, NONE, openEngine } from './engine.js';

const root = document.getElementById('cwex');
const CODES = ['Pi', 'Cl', 'Ba', 'Va', 'Co'];
const STATUSES = ['Stable', 'Usable', 'Draft', 'Incomplete'];
const ROW = 5;
const MAX_ROWS = 1500;
const MAX_RESULTS = 25;
const HELP = `usage: cwex [-d N] [--ancestors | --descendants | --search TEXT] [ID]

  cwex 79                      entry and tree of a weakness
  cwex 74 -d all               tree with every level below
  cwex --ancestors 79          its parents (-d all: every ancestor)
  cwex --descendants 74        its children (-d all: every descendant)
  cwex --search overflow       search by name
  clear                        clear the screen

The full version looks up CVEs, checks mappings and draws web graphs:
  pip install cwe-explorer`;

async function start() {
    const { engine, handle, nodes, alloc, version } = await openEngine();
    const rowsPointer = alloc(MAX_ROWS * ROW * 4);
    const index = new Map(nodes.map((node, i) => [node.id, i]));
    const screen = root.querySelector('.cwex__screen');
    const form = root.querySelector('form');
    const input = form.querySelector('input');
    root.hidden = false;

    // Printing ----------------------------------------------------------------
    function print(segments, className = '') {
        const line = document.createElement('div');
        line.className = className;
        for (const [content, style] of segments) {
            const span = document.createElement('span');
            span.textContent = content;
            if (style) span.className = `cwex-${style}`;
            line.append(span);
        }
        if (!segments.length) line.textContent = '\u00a0';
        screen.append(line);
        return line;
    }

    const badge = (node) => [CODES[node.level], `badge cwex-level-${node.level}`];
    const truncate = (string, width) => (string.length <= width ? string : `${string.slice(0, Math.max(0, width - 1))}…`);

    function columns() {
        const ruler = print([['0'.repeat(40)]], 'cwex-line');
        const width = ruler.firstChild.getBoundingClientRect().width / 40;
        ruler.remove();
        const style = getComputedStyle(screen);
        const room = screen.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        return Math.max(30, Math.min(120, Math.floor(room / width)));
    }

    // One line of a list: the prefix, the badge, the number, the name and notes
    function printNode(i, width, { prefix = '', style = '', note = '', marker = '', status = false } = {}) {
        const node = nodes[i];
        const ident = `CWE-${node.id}`.padEnd(9);
        const right = status && width >= 60 ? `  ${node.mark || ' '} ${STATUSES[node.status].padEnd(10)} ${node.year || '    '}` : '';
        const used = prefix.length + 3 + ident.length + 1 + note.length + marker.length + right.length;
        const name = truncate(node.name, width - used);
        const line = print([
            [prefix, 'dim'], badge(node), [' '],
            [ident.trimEnd(), `id ${style && `cwex-${style}`}`], [' '.repeat(ident.length - ident.trimEnd().length + 1)],
            [name, style], [note, 'dim'], [marker],
            [right && ' '.repeat(Math.max(0, width - used - name.length)) + right, 'dim'],
        ].filter(([content]) => content), 'cwex-line');
        line.querySelector('.cwex-id').dataset.id = node.id;
    }

    function printTitle(node) {
        print([badge(node), [' '], [`CWE-${node.id}  ${node.name}`, 'bold']]);
    }

    // Commands ----------------------------------------------------------------
    function tree(i, depth) {
        const node = nodes[i];
        printTitle(node);
        print([[node.description, 'dim']]);
        print([]);
        print([[`Hierarchy in View 1000 (CWE ${version}, ${depth === null ? 'all levels' : `depth ${depth}`})`, 'dim']]);
        const count = engine.cwe_tree(handle, i, depth ?? NONE, rowsPointer, MAX_ROWS * ROW) >>> 0;
        const rows = new Uint32Array(engine.memory.buffer, rowsPointer, Math.min(count, MAX_ROWS) * ROW).slice();
        const width = columns();
        for (let r = 0; r < rows.length; r += ROW) {
            const [at, flags, hidden, level, mask] = rows.subarray(r, r + ROW);
            let prefix = '';
            if (flags & 8) {
                for (let bit = 0; bit < level; bit++) prefix += (mask >> bit) & 1 ? '│  ' : '   ';
                prefix += flags & 4 ? '└─ ' : '├─ ';
            }
            let note = '';
            if (flags & 16) note = '  (↑ already shown)';
            else if (flags & 32) note = '  (subtree shown above)';
            else if (hidden) note = `  (+${hidden} ${hidden === 1 ? 'child' : 'children'})`;
            printNode(at, width, {
                prefix, note, status: true,
                style: flags & 1 ? 'focus' : flags & 2 ? 'bold' : '',
                marker: flags & 1 ? '  ◀' : '',
            });
        }
    }

    function relatives(i, direction, depth) {
        const up = direction === 'ancestors';
        const seen = new Set([i]);
        const levels = [];
        let frontier = [i];
        while (frontier.length && (depth === null || levels.length < depth)) {
            const next = [];
            for (const at of frontier) {
                for (const other of up ? nodes[at].parents : nodes[at].allChildren) {
                    if (!seen.has(other)) {
                        seen.add(other);
                        next.push(other);
                    }
                }
            }
            if (next.length) levels.push(next);
            frontier = next;
        }
        const all = levels.flat();
        const types = LEVELS.map((name, level) => [all.filter((n) => nodes[n].level === level).length, name]).filter(([n]) => n);
        const title = depth === 1 ? `Direct ${direction} (${up ? 'parents' : 'children'})`
            : depth === null ? `All ${direction}` : `${up ? 'Ancestors' : 'Descendants'} up to ${depth} levels`;
        printTitle(nodes[i]);
        print([[`${title} in View 1000 (CWE ${version}): ${all.length}${types.length ? ` (${types.map((t) => t.join(' ')).join(', ')})` : ''}`, 'dim']]);
        const width = columns();
        levels.forEach((level, n) => {
            print([]);
            if (depth !== 1) print([[`Level ${n + 1}${n ? '' : ` (${up ? 'parents' : 'children'})`}`, 'bold']]);
            level.forEach((at) => printNode(at, width, { prefix: '  ' }));
        });
    }

    function search(query) {
        const wanted = query.trim().toLowerCase();
        const word = new RegExp(`(?<![\\p{L}\\p{N}_])${wanted.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_])`, 'u');
        const found = nodes.map((node, i) => ({ i, id: node.id, name: node.name.toLowerCase() }))
            .filter(({ id, name }) => name.includes(wanted) || String(id) === wanted)
            .map((hit) => ({ ...hit, rank: (word.test(hit.name) ? 0 : 2) + (hit.name.startsWith(wanted) ? 0 : 1) }))
            .sort((a, b) => a.rank - b.rank || a.id - b.id);
        if (!found.length) print([[`No results for "${query}".`]]);
        const width = columns();
        found.slice(0, MAX_RESULTS).forEach(({ i }) => printNode(i, width));
        if (found.length > MAX_RESULTS) print([[`… and ${found.length - MAX_RESULTS} more`, 'dim']]);
    }

    function execute(command) {
        const words = (command.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((w) => w.replace(/^(["'])(.*)\1$/, '$2'));
        if (words[0] === 'cwex' || words[0] === 'cwe-explorer') words.shift();
        let depth;
        let mode = 'tree';
        const rest = [];
        while (words.length) {
            const option = words.shift();
            if (option === '-h' || option === '--help' || option === 'help') return print([[HELP]]);
            if (option === '-d' || option === '--depth') {
                const value = words.shift();
                if (value !== 'all' && !/^\d{1,2}$/.test(value || '')) return fail('argument -d/--depth: use a number or \'all\'');
                depth = value === 'all' ? null : Number(value);
            } else if (['--ancestors', '--descendants', '--search'].includes(option)) {
                mode = option.slice(2);
            } else if (option.startsWith('-')) {
                return fail(`${option} is not available here. Install the full version: pip install cwe-explorer`);
            } else {
                rest.push(option);
            }
        }
        if (!rest.length) return print([[HELP]]);
        if (mode === 'search') return search(rest.join(' '));
        const id = rest[0].match(/^(?:cwe-?)?(\d{1,7})$/i)?.[1];
        if (!id) return fail(`'${rest[0]}' is not a valid CWE identifier. To search by name: cwex --search ${rest.join(' ')}`);
        const i = index.get(Number(id));
        if (i === undefined) return fail(`CWE-${Number(id)} is not a weakness of View 1000 in CWE ${version}.`);
        if (mode === 'tree') return tree(i, depth === undefined ? 2 : depth);
        if (depth === 0) return fail('argument -d/--depth: use at least 1');
        return relatives(i, mode, depth === undefined ? 1 : depth);
    }

    function fail(message) {
        print([[`cwex: ${message}`, 'warn']]);
    }

    function run(command) {
        if (command.trim() === 'clear') {
            screen.replaceChildren();
            return;
        }
        if (screen.children.length) print([]);
        const line = print([['$ ', 'prompt'], [command, 'bold']]);
        execute(command);
        screen.scrollTop += line.getBoundingClientRect().top - screen.getBoundingClientRect().top - 14;
    }

    // Input ------------------------------------------------------------------
    const past = [];
    let at = 0;
    function submit(command) {
        past.push(command);
        at = past.length;
        input.value = '';
        run(command);
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (input.value.trim()) submit(input.value.trim());
    });
    input.addEventListener('keydown', (event) => {
        const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (!step || !past.length) return;
        event.preventDefault();
        at = Math.max(0, Math.min(past.length, at + step));
        input.value = past[at] || '';
    });
    root.querySelector('.cwex__examples').addEventListener('click', (event) => {
        if (event.target.matches('button')) submit(event.target.textContent);
    });
    screen.addEventListener('click', (event) => {
        const { id } = event.target.dataset;
        if (id && !String(getSelection())) submit(`cwex ${id}`);
    });

    CODES.forEach((_, level) => root.style.setProperty(`--level-${level}`, COLORS[level]));
    await document.fonts.ready;
    run('cwex 89');
}

if (root && 'WebAssembly' in window && 'IntersectionObserver' in window) {
    const near = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        // Without the engine the card stays as it was
        start().catch((error) => {
            root.hidden = true;
            console.warn('cwex:', error);
        });
    }, { rootMargin: '900px 0px' });
    near.observe(root.closest('.repo-card'));
}
