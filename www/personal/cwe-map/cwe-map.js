// Interactive CWE map. The engine (layout, physics, camera, search) is written
// in Blood: see tools/cwe-map. This file loads it, draws and fills the panel.
const root = document.getElementById('cwe-map');
const section = document.getElementById('research');
const NONE = 0xffffffff;
const STRIDE = 4;
const MATCH = 3;
const PATH = 4;
const SELECTED = 5;
const RESULTS = 6;
const COLORS = ['#ffffff', '#cde45f', '#86b0ff', '#f0a3c4', '#f3c67a'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const TEXT = {
    en: {
        levels: ['Pillar', 'Class', 'Base', 'Variant', 'Compound'],
        search: 'Search by name or number: XSS, 89…',
        canvas: 'Map of the CWE hierarchy. Use the search box and the panel to explore the same content.',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        whole: 'See the whole map',
        lineage: 'From general to specific',
        children: (n) => (n === 1 ? '1 more specific weakness' : `${n} more specific weaknesses`),
        matches: (n) => (n === 0 ? 'No matches' : n === 1 ? '1 match' : `${n} matches`),
        link: 'Full entry at MITRE',
    },
    es: {
        levels: ['Pilar', 'Clase', 'Base', 'Variante', 'Compuesta'],
        search: 'Busca por nombre o número: XSS, 89…',
        canvas: 'Mapa de la jerarquía CWE. El buscador y el panel permiten explorar el mismo contenido.',
        zoomIn: 'Acercar',
        zoomOut: 'Alejar',
        whole: 'Ver el mapa completo',
        lineage: 'De lo general a lo concreto',
        children: (n) => (n === 1 ? '1 debilidad más concreta' : `${n} debilidades más concretas`),
        matches: (n) => (n === 0 ? 'Sin resultados' : n === 1 ? '1 resultado' : `${n} resultados`),
        link: 'Ficha completa en MITRE',
    },
};
const text = () => TEXT[document.documentElement.lang] || TEXT.en;

async function load(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response;
}

async function start() {
    const [wasm, data] = await Promise.all([
        load('/personal/cwe-map/cwe.wasm').then((r) => r.arrayBuffer()),
        load('/personal/cwe-map/cwe.json').then((r) => r.json()),
    ]);
    const { instance } = await WebAssembly.instantiate(wasm, {});
    const engine = instance.exports;
    engine.__wasm_call_ctors?.();

    const nodes = data.nodes.map(([id, name, level, parent, search, description]) => ({
        id, name, level, parent, search, description, children: [],
        // "… ('SQL Injection')" is better known by the name in brackets
        short: name.match(/\('(.+?)'\)$/)?.[1] || name,
    }));
    nodes.forEach((node, i) => { if (node.parent >= 0) nodes[node.parent].children.push(i); });

    // Memory shared with the engine ---------------------------------------
    const alloc = (bytes) => {
        const pointer = engine.blood_alloc(bytes, 16) >>> 0;
        if (!pointer) throw new Error('out of memory');
        return pointer;
    };
    const copyIn = (Type, values) => {
        const pointer = alloc(values.length * Type.BYTES_PER_ELEMENT);
        new Type(engine.memory.buffer, pointer, values.length).set(values);
        return [pointer, values.length];
    };
    const encoder = new TextEncoder();
    const names = [];
    const offsets = [0];
    nodes.forEach((node) => {
        for (const byte of encoder.encode(node.search)) names.push(byte);
        offsets.push(names.length);
    });
    const inputs = [
        copyIn(Uint32Array, nodes.map((node) => node.parent >>> 0)),
        copyIn(Uint32Array, nodes.map((node) => node.id)),
        copyIn(Uint8Array, names),
        copyIn(Uint32Array, offsets),
    ];
    const map = engine.cwe_open(...inputs.flat());
    inputs.forEach(([pointer, length], i) => engine.blood_free(pointer, length * (i === 2 ? 1 : 4)));
    const framePointer = alloc(nodes.length * STRIDE * 4);
    const queryPointer = alloc(64);
    const resultPointer = alloc(RESULTS * 4);

    // Page ----------------------------------------------------------------
    const canvas = root.querySelector('canvas');
    const context = canvas.getContext('2d');
    const input = root.querySelector('.cwe-map__input');
    const results = root.querySelector('.cwe-map__results');
    const status = root.querySelector('.cwe-map__status');
    const panel = root.querySelector('.cwe-map__panel');
    section.classList.add('has-map');
    root.hidden = false;

    let width = 0;
    let height = 0;
    let selected = NONE;
    let previous = NONE;
    let whole = true;
    let hovered = NONE;
    let pointer = null;
    let running = false;
    let visible = false;
    let last = 0;

    function wake() {
        if (running || !visible) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(tick);
    }

    function tick(now) {
        // A frame's timestamp can be older than the moment it was requested
        const dt = Math.min(Math.max((now - last) / 1000, 1 / 240), 1 / 30);
        last = now;
        if (reducedMotion) engine.cwe_settle(map);
        const moving = engine.cwe_step(
            map, dt, pointer?.x ?? 0, pointer?.y ?? 0,
            pointer && !reducedMotion ? 1 : 0, framePointer, nodes.length * STRIDE,
        );
        draw(new Float32Array(engine.memory.buffer, framePointer, nodes.length * STRIDE));
        running = visible && moving > 0 && !reducedMotion;
        if (running) requestAnimationFrame(tick);
    }

    // Drawing ---------------------------------------------------------------
    function strokeEdges(frame, wanted, style, lineWidth) {
        context.beginPath();
        nodes.forEach((node, i) => {
            if (node.parent < 0 || !wanted(frame[i * STRIDE + 3])) return;
            context.moveTo(frame[node.parent * STRIDE], frame[node.parent * STRIDE + 1]);
            context.lineTo(frame[i * STRIDE], frame[i * STRIDE + 1]);
        });
        context.strokeStyle = style;
        context.lineWidth = lineWidth;
        context.stroke();
    }

    function draw(frame) {
        context.clearRect(0, 0, width, height);
        strokeEdges(frame, (flag) => flag < PATH, 'rgba(190, 208, 240, 0.16)', 1);
        strokeEdges(frame, (flag) => flag >= PATH, '#cde45f', 2.5);

        // One batch per level, first the dimmed nodes and then the others
        for (const dim of [true, false]) {
            context.globalAlpha = !dim ? 1 : whole ? 0.6 : 0.35;
            COLORS.forEach((color, level) => {
                context.beginPath();
                nodes.forEach((node, i) => {
                    const k = i * STRIDE;
                    if (node.level !== level || (frame[k + 3] === 0) !== dim) return;
                    context.moveTo(frame[k] + frame[k + 2], frame[k + 1]);
                    context.arc(frame[k], frame[k + 1], frame[k + 2], 0, Math.PI * 2);
                });
                context.fillStyle = color;
                context.fill();
            });
        }
        context.globalAlpha = 1;

        // Labels: what is pointed at, then the path from the most specific up
        const boxes = [];
        // Labels keep clear of the path itself
        for (let i = selected; i !== NONE && i >= 0; i = nodes[i].parent) {
            const k = i * STRIDE;
            const size = frame[k + 2] * 2 + 4;
            boxes.push({ x: frame[k] - size / 2, y: frame[k + 1] - size / 2, w: size, h: size });
        }
        if (hovered !== NONE) label(frame, hovered, boxes, true);
        for (let i = selected; i !== NONE && i >= 0; i = nodes[i].parent) {
            const k = i * STRIDE;
            context.beginPath();
            context.arc(frame[k], frame[k + 1], frame[k + 2] + 3.5, 0, Math.PI * 2);
            context.strokeStyle = i === selected ? '#ffffff' : '#cde45f';
            context.lineWidth = 2;
            context.stroke();
            // From afar only the selection is named: the panel lists the rest
            if (i !== hovered && (!whole || i === selected)) label(frame, i, boxes, i === selected);
        }
    }

    function label(frame, i, boxes, strong) {
        const node = nodes[i];
        const limit = width < 600 ? 24 : 40;
        const name = node.short.length > limit ? `${node.short.slice(0, limit - 1).trim()}…` : node.short;
        const caption = `CWE-${node.id} ${name}`;
        context.font = `${strong ? 700 : 560} 13px Figtree, system-ui, sans-serif`;
        const w = context.measureText(caption).width + 16;
        const h = 24;
        const k = i * STRIDE;
        const gap = frame[k + 2] + 8;
        // On the side away from the parent, unless it does not fit
        const limitRight = width - inset().right - 6;
        const leftwards = node.parent >= 0 && frame[k] < frame[node.parent * STRIDE];
        let x = leftwards ? frame[k] - gap - w : frame[k] + gap;
        if (x < 6) x = frame[k] + gap;
        if (x + w > limitRight) x = frame[k] - gap - w;
        x = Math.max(6, Math.min(limitRight - w, x));
        const y = frame[k + 1] - h / 2;
        // The nearest free row, above or below
        const taken = (row) => boxes.some((b) => x < b.x + b.w && x + w > b.x && row < b.y + b.h + 2 && row + h + 2 > b.y);
        const row = [0, 1, -1, 2, -2, 3, -3].map((n) => y + n * (h + 3)).find((r) => !taken(r));
        if (row === undefined) return;
        boxes.push({ x, y: row, w, h });
        context.fillStyle = strong ? '#ffffff' : '#cde45f';
        context.beginPath();
        context.roundRect(x, row, w, h, 6);
        context.fill();
        context.fillStyle = '#0f1e38';
        context.textBaseline = 'middle';
        context.fillText(caption, x + 8, row + h / 2 + 1);
    }

    // Panel -----------------------------------------------------------------
    function element(tag, className, content) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (content !== undefined) el.textContent = content;
        return el;
    }

    function nodeButton(i) {
        const node = nodes[i];
        const button = element('button', 'cwe-map__node');
        button.type = 'button';
        button.dataset.node = i;
        button.style.setProperty('--level', COLORS[node.level]);
        const name = element('span', '', node.short);
        name.lang = 'en';
        button.append(element('b', '', `CWE-${node.id}`), ' ', name);
        return button;
    }

    function nodeList(className, indices) {
        const list = element('ul', className);
        indices.forEach((i) => {
            const item = element('li');
            item.append(nodeButton(i));
            list.append(item);
        });
        return list;
    }

    function renderPanel() {
        const t = text();
        if (selected === NONE) return;
        const node = nodes[selected];
        const path = [];
        for (let i = selected; i >= 0; i = nodes[i].parent) path.unshift(i);

        const title = element('h3', 'cwe-map__title', node.short);
        title.lang = 'en';
        const description = element('p', 'cwe-map__description', node.description);
        description.lang = 'en';
        const meta = element('p', 'cwe-map__meta', `CWE-${node.id}, ${t.levels[node.level].toLowerCase()}`);
        const lineage = nodeList('cwe-map__lineage', path);
        lineage.lastChild.firstChild.setAttribute('aria-current', 'true');
        const link = element('a', 'cwe-map__link', t.link);
        link.href = `https://cwe.mitre.org/data/definitions/${node.id}.html`;
        link.target = '_blank';
        link.rel = 'noreferrer';

        const body = [meta, title, description, link, element('h4', '', t.lineage), lineage];
        if (node.children.length) {
            body.push(element('h4', '', t.children(node.children.length)), nodeList('cwe-map__children', node.children));
        }
        panel.replaceChildren(...body);
        panel.scrollTop = 0;
    }

    function select(i, fromAfar = false) {
        selected = i;
        previous = NONE;
        whole = fromAfar;
        engine.cwe_select(map, i, whole ? 1 : 0);
        renderPanel();
        wake();
    }

    root.addEventListener('click', (event) => {
        const button = event.target.closest('[data-node]');
        if (!button) return;
        const fromPanel = panel.contains(button);
        const node = Number(button.dataset.node);
        closeResults();
        select(node);
        // The button pressed is gone: keep the keyboard where it was
        if (fromPanel) panel.querySelector('[aria-current]').focus({ preventScroll: true });
    });

    // Search ------------------------------------------------------------------
    function search() {
        const query = input.value.toLowerCase().replace(/cwe[-\s]?(?=\d)/, '').trim();
        const bytes = encoder.encode(query).slice(0, 64);
        new Uint8Array(engine.memory.buffer, queryPointer, bytes.length).set(bytes);
        const count = engine.cwe_search(map, queryPointer, bytes.length, resultPointer, RESULTS);
        const found = [...new Uint32Array(engine.memory.buffer, resultPointer, RESULTS)].filter((i) => i !== NONE);
        status.textContent = query ? text().matches(count) : '';
        results.replaceChildren(...(query && found.length ? nodeList('', found).children : []));
        results.hidden = !results.children.length;
        if (query && selected !== NONE) {
            // Show every match, without the current path on top
            previous = selected;
            selected = NONE;
            whole = true;
            engine.cwe_select(map, NONE, 1);
        } else if (!query && previous !== NONE) {
            select(previous, true);
        }
        wake();
    }

    function closeResults() {
        input.value = '';
        search();
    }

    input.addEventListener('input', search);
    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeResults();
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            results.querySelector('button')?.focus();
        }
    });
    results.addEventListener('keydown', (event) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (event.key === 'Escape') {
            closeResults();
            input.focus();
        }
        if (!step) return;
        event.preventDefault();
        const buttons = [...results.querySelectorAll('button')];
        (buttons[buttons.indexOf(document.activeElement) + step] || input).focus();
    });
    root.querySelector('.cwe-map__search').addEventListener('submit', (event) => {
        event.preventDefault();
        results.querySelector('button')?.click();
    });

    // Pointer: drag to move, pinch or Ctrl + wheel to zoom ------------------
    const touches = new Map();
    let dragged = 0;
    const local = (event) => {
        const box = canvas.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const hit = (at, slack) => engine.cwe_hit(map, at.x, at.y, slack) >>> 0;

    canvas.addEventListener('pointerdown', (event) => {
        touches.set(event.pointerId, local(event));
        if (touches.size === 1) dragged = 0;
        canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
        const at = local(event);
        const before = touches.get(event.pointerId);
        if (before) {
            const other = [...touches].find(([id]) => id !== event.pointerId)?.[1];
            dragged += Math.hypot(at.x - before.x, at.y - before.y);
            if (other) {
                const from = Math.hypot(before.x - other.x, before.y - other.y) || 1;
                const to = Math.hypot(at.x - other.x, at.y - other.y);
                engine.cwe_zoom(map, to / from, (at.x + other.x) / 2, (at.y + other.y) / 2);
            } else if (dragged > 6) {
                engine.cwe_pan(map, at.x - before.x, at.y - before.y);
            }
            touches.set(event.pointerId, at);
        }
        if (event.pointerType !== 'touch') {
            pointer = at;
            hovered = hit(at, 14);
            canvas.style.cursor = before && dragged > 6 ? 'grabbing' : hovered !== NONE ? 'pointer' : 'grab';
        }
        wake();
    });
    canvas.addEventListener('pointerup', (event) => {
        if (dragged <= 6 && touches.size === 1) {
            const node = hit(local(event), event.pointerType === 'touch' ? 24 : 14);
            if (node !== NONE) {
                closeResults();
                select(node);
            }
        }
        touches.delete(event.pointerId);
    });
    canvas.addEventListener('pointercancel', (event) => touches.delete(event.pointerId));
    canvas.addEventListener('pointerleave', () => {
        pointer = null;
        hovered = NONE;
        wake();
    });
    canvas.addEventListener('wheel', (event) => {
        if (!event.ctrlKey && !event.metaKey) return; // Plain wheel scrolls the page
        event.preventDefault();
        const at = local(event);
        engine.cwe_zoom(map, Math.exp(-event.deltaY * 0.01), at.x, at.y);
        wake();
    }, { passive: false });

    const centre = () => [(width - inset().right) / 2, height / 2];
    root.querySelector('[data-zoom="in"]').addEventListener('click', () => { engine.cwe_zoom(map, 1.6, ...centre()); wake(); });
    root.querySelector('[data-zoom="out"]').addEventListener('click', () => { engine.cwe_zoom(map, 1 / 1.6, ...centre()); wake(); });
    root.querySelector('[data-zoom="whole"]').addEventListener('click', () => {
        closeResults();
        select(selected, true);
    });

    // Size, language and visibility --------------------------------------------
    // On wide screens the panel covers the right side of the canvas
    const inset = () => ({
        right: getComputedStyle(panel).position === 'absolute' ? panel.offsetWidth + 16 : 0,
    });

    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        engine.cwe_resize(map, width, height, inset().right, 0);
        wake();
    }

    function translate() {
        const t = text();
        input.placeholder = t.search;
        input.setAttribute('aria-label', t.search);
        canvas.setAttribute('aria-label', t.canvas);
        for (const [key, label] of [['in', t.zoomIn], ['out', t.zoomOut], ['whole', t.whole]]) {
            const button = root.querySelector(`[data-zoom="${key}"]`);
            button.setAttribute('aria-label', label);
            button.title = label;
        }
        root.querySelectorAll('[data-level]').forEach((el) => { el.textContent = t.levels[el.dataset.level]; });
        renderPanel();
    }

    translate();
    select(nodes.findIndex((node) => node.id === 89), true);
    new ResizeObserver(resize).observe(canvas);
    new MutationObserver(translate).observe(document.documentElement, { attributeFilter: ['lang'] });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        wake();
    }, { threshold: 0.25 }).observe(canvas);
}

// Load only when the visitor is getting close
if (root && 'WebAssembly' in window && 'IntersectionObserver' in window) {
    const near = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        // The static list of levels stays if anything fails
        start().catch((error) => {
            root.hidden = true;
            section.classList.remove('has-map');
            console.warn('CWE map:', error);
        });
    }, { rootMargin: '900px 0px' });
    near.observe(section);
}
