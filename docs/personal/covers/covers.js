// Draws the covers of the posts. Each [data-cover] element holds a title; the
// Blood engine (tools/covers) turns its letters into pieces and paints the
// pixels. data-emblem adds the picture of its topic (emblems.js). What was inside
// the element stays as the fallback, or the emblem alone if there is one.
import { EMBLEMS } from './emblems.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let loading;
export function loadCovers() {
    loading ??= fetch('/personal/covers/covers.wasm').then(async (response) => {
        if (!response.ok) throw new Error(`covers.wasm: ${response.status}`);
        const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
        instance.exports.__wasm_call_ctors?.();
        return instance.exports;
    });
    return loading;
}

/** The letters the engine knows: lowercase, without accents. */
export const plain = (title) => title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^\x20-\x7e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);

const isDark = () => Number(document.documentElement.dataset.theme === 'dark');
const repaint = new Set();
new MutationObserver(() => repaint.forEach((open) => open()))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

/** The picture of the topic of `element`, if it has one. */
function addEmblem(element) {
    const shapes = EMBLEMS[element.dataset.emblem];
    if (!shapes) return null;
    const emblem = document.createElement('span');
    emblem.className = 'cover-emblem';
    emblem.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">${shapes}</svg>`;
    element.append(emblem);
    element.classList.add('cover--emblem');
    return emblem;
}

export function mountCover(element, engine, { onLetter } = {}) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const surface = document.createElement('span');
    surface.className = 'cover-tiles';
    surface.append(canvas);
    element.append(surface);
    const emblem = addEmblem(element);
    const context = canvas.getContext('2d');
    let handle = null;
    let image = 0;
    let size = 0;
    let text = '';
    let dark = 0;
    let ratio = 1;
    let request = 0;
    let last = 0;

    function close() {
        cancelAnimationFrame(request);
        request = 0;
        if (handle === null) return;
        engine.cover_close(handle);
        engine.blood_free(image, size * 4);
        handle = null;
    }

    function open() {
        const title = plain(element.dataset.cover);
        const box = surface.getBoundingClientRect();
        const nextRatio = Math.min(devicePixelRatio || 1, 2);
        const width = Math.round(box.width * nextRatio);
        const height = Math.round(box.height * nextRatio);
        if (!width || !height || !title) return;
        const night = isDark();
        if (handle !== null && title === text && night === dark && canvas.width === width && canvas.height === height) return;
        const again = handle !== null && title === text;
        close();
        text = title;
        dark = night;
        ratio = nextRatio;
        canvas.width = width;
        canvas.height = height;
        const bytes = new TextEncoder().encode(title);
        const pointer = engine.blood_alloc(bytes.length, 16) >>> 0;
        new Uint8Array(engine.memory.buffer, pointer, bytes.length).set(bytes);
        handle = engine.cover_open(pointer, bytes.length, width, height, dark);
        if (emblem) {
            for (let i = 0; i < 4; i++) {
                const rgba = engine.cover_color(pointer, bytes.length, i, dark) >>> 0;
                // At night the paper is the dark colour, so it goes behind
                const ink = `rgb(${rgba & 255} ${(rgba >> 8) & 255} ${(rgba >> 16) & 255})`;
                (dark ? [['1', '2'], ['0'], [], ['3']][i] : [i]).forEach((name) => emblem.style.setProperty(`--c${name}`, ink));
            }
        }
        engine.blood_free(pointer, bytes.length);
        size = width * height;
        image = engine.blood_alloc(size * 4, 16) >>> 0;
        if (reducedMotion || again) engine.cover_settle(handle);
        element.classList.add('has-cover');
        wake();
    }

    function wake() {
        if (request || handle === null) return;
        last = performance.now();
        request = requestAnimationFrame(tick);
    }

    function tick(now) {
        const dt = Math.min(Math.max((now - last) / 1000, 1 / 240), 1 / 30);
        last = now;
        const moving = engine.cover_step(handle, dt);
        if (reducedMotion) engine.cover_settle(handle);
        engine.cover_paint(handle, image, size);
        const pixels = new Uint8ClampedArray(engine.memory.buffer, image, size * 4);
        context.putImageData(new ImageData(pixels, canvas.width, canvas.height), 0, 0);
        request = moving && !reducedMotion ? requestAnimationFrame(tick) : 0;
    }

    const at = (event) => {
        const box = canvas.getBoundingClientRect();
        return [(event.clientX - box.left) * ratio, (event.clientY - box.top) * ratio];
    };
    // In a list the whole card answers, because its link covers the picture
    const area = element.closest('li') || element;
    let tile = -1;
    area.addEventListener('pointermove', (event) => {
        if (handle === null) return;
        const point = at(event);
        const next = engine.cover_letter(handle, ...point) >>> 0;
        if (next === tile) return;
        tile = next;
        onLetter?.(`${text} `[tile % (text.length + 1)] || '');
        if (reducedMotion) return;
        engine.cover_poke(handle, ...point);
        wake();
    });
    area.addEventListener('pointerleave', () => {
        tile = -1;
        onLetter?.('');
    });
    if (area === element) {
        element.addEventListener('click', (event) => {
            if (handle === null || reducedMotion) return;
            engine.cover_wave(handle, ...at(event));
            wake();
        });
    }
    new ResizeObserver(open).observe(surface);
    repaint.add(open);
    return { refresh: open };
}

let near;
/** Draws the cover of an element when it gets near the screen. */
export function watchCover(element) {
    if (!('WebAssembly' in window && 'IntersectionObserver' in window)) return;
    near ??= new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
            near.unobserve(entry.target);
            loadCovers().then((engine) => mountCover(entry.target, engine))
                .catch((error) => {
                    // Without the engine, the emblem alone fills the cover
                    console.warn('Covers:', error);
                    if (addEmblem(entry.target)) entry.target.classList.add('has-cover', 'cover--plain');
                });
        });
    }, { rootMargin: '100px 0px' });
    near.observe(element);
}

document.querySelectorAll('[data-cover]').forEach(watchCover);
