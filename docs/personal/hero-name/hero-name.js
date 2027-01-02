// The name in the header comes apart under the pointer and recomposes. The
// physics run in Blood (tools/hero-name). At rest the page shows the real
// heading; the canvas only replaces it while something moves.
const STRIDE = 3;
const MARGIN = 170; // Room around the letters for the particles to fly
const NEAR = 90;

/** Makes the text of `names`, inside `title`, react to the pointer over `area`. */
export async function loosen(title, names, area) {
    const response = await fetch('/personal/hero-name/name.wasm');
    if (!response.ok) throw new Error(`name.wasm: ${response.status}`);
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
    const engine = instance.exports;
    engine.__wasm_call_ctors?.();
    await document.fonts.ready;

    const canvas = document.createElement('canvas');
    canvas.className = 'hero-particles';
    canvas.setAttribute('aria-hidden', 'true');
    title.append(canvas);
    const context = canvas.getContext('2d');

    let swarm = null; // { handle, count, frame, size, key }
    let box = null;
    let color = '';
    let accent = '';
    let running = false;
    let request = 0;
    let last = 0;
    let speed = 0;
    let pointer = { x: -1e4, y: -1e4, time: 0 };

    /** Draws the heading as the browser lays it out and takes a point for each bit of ink. */
    function build() {
        const outer = title.getBoundingClientRect();
        const style = getComputedStyle(names[0]);
        const width = Math.ceil(outer.width) + MARGIN * 2;
        const height = Math.ceil(outer.height) + MARGIN * 2;
        const size = parseFloat(style.fontSize);
        const key = `${width} ${height} ${size} ${names.map((name) => name.textContent).join()}`;
        box = { width, height };
        color = style.color;
        accent = getComputedStyle(document.documentElement).getPropertyValue('--spark').trim() || color;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.cssText = `left:${-MARGIN}px;top:${-MARGIN}px;width:${width}px;height:${height}px`;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        if (swarm?.key === key) return;
        if (swarm) {
            engine.name_close(swarm.handle);
            engine.blood_free(swarm.frame, swarm.count * STRIDE * 4);
        }

        const sheet = document.createElement('canvas');
        sheet.width = width;
        sheet.height = height;
        const ink = sheet.getContext('2d', { willReadFrequently: true });
        ink.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        if ('fontStretch' in ink) ink.fontStretch = 'expanded';
        if ('letterSpacing' in ink) ink.letterSpacing = style.letterSpacing;
        for (const name of names) {
            const range = document.createRange();
            range.selectNodeContents(name);
            const line = range.getBoundingClientRect();
            const metrics = ink.measureText(name.textContent);
            ink.save();
            ink.translate(line.left - outer.left + MARGIN, line.top - outer.top + MARGIN + metrics.fontBoundingBoxAscent);
            // Browsers without the width axis on canvas: stretch to fit
            ink.scale(line.width / metrics.width, 1);
            ink.fillText(name.textContent, 0, 0);
            ink.restore();
        }
        const pixels = ink.getImageData(0, 0, width, height).data;
        const grain = size > 90 ? 3 : 2;
        const points = [];
        for (let y = 0; y < height; y += grain) {
            for (let x = 0; x < width; x += grain) {
                if (pixels[(y * width + x) * 4 + 3] > 110) points.push(x, y);
            }
        }
        const input = engine.blood_alloc(points.length * 4, 16) >>> 0;
        new Float32Array(engine.memory.buffer, input, points.length).set(points);
        const handle = engine.name_open(input, points.length);
        engine.blood_free(input, points.length * 4);
        const count = points.length / 2;
        swarm = { handle, count, grain, key, frame: engine.blood_alloc(count * STRIDE * 4, 16) >>> 0 };
    }

    function wake() {
        if (running) return true;
        build();
        if (!swarm.count) return false;
        running = true;
        last = performance.now();
        title.classList.add('is-loose');
        request = requestAnimationFrame(tick);
        return true;
    }

    function tick(now) {
        const dt = Math.min(Math.max((now - last) / 1000, 1 / 240), 1 / 30);
        last = now;
        if (now - pointer.time > 60) speed = 0;
        const moving = engine.name_step(swarm.handle, dt, pointer.x, pointer.y, speed, swarm.frame, swarm.count * STRIDE);
        const frame = new Float32Array(engine.memory.buffer, swarm.frame, swarm.count * STRIDE);
        context.clearRect(0, 0, box.width, box.height);
        // Those in place keep the colour of the name; those flying, the accent
        for (const flying of [false, true]) {
            context.fillStyle = flying ? accent : color;
            for (let k = 0; k < frame.length; k += STRIDE) {
                if (frame[k + 2] > 9 === flying) context.fillRect(frame[k], frame[k + 1], swarm.grain, swarm.grain);
            }
        }
        if (moving > 0) {
            request = requestAnimationFrame(tick);
        } else {
            running = false;
            title.classList.remove('is-loose');
        }
    }

    const locate = (event) => {
        const outer = title.getBoundingClientRect();
        return { x: event.clientX - outer.left + MARGIN, y: event.clientY - outer.top + MARGIN, time: performance.now() };
    };
    const overNames = (event) => names.some((name) => {
        const range = document.createRange();
        range.selectNodeContents(name);
        const line = range.getBoundingClientRect();
        return event.clientX > line.left - NEAR && event.clientX < line.right + NEAR
            && event.clientY > line.top - NEAR / 2 && event.clientY < line.bottom + NEAR / 2;
    });

    area.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const next = locate(event);
        const elapsed = Math.max(4, next.time - pointer.time);
        // The first move after a pause says nothing about the speed
        speed = elapsed > 200 ? 0 : (Math.hypot(next.x - pointer.x, next.y - pointer.y) / elapsed) * 1000;
        pointer = next;
        if (running || (speed > 0 && overNames(event))) wake();
    });
    title.addEventListener('click', (event) => {
        if (!overNames(event) || String(getSelection())) return;
        if (!wake()) return;
        const at = locate(event);
        engine.name_burst(swarm.handle, at.x, at.y);
    });
    addEventListener('resize', () => {
        if (!running) return;
        cancelAnimationFrame(request);
        running = false;
        title.classList.remove('is-loose');
    });
}

const heading = document.getElementById('hero-heading');
if (heading && 'WebAssembly' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
    // After the intro of the heading, and without competing with the page
    addEventListener('load', () => idle(() => loosen(heading, [...heading.querySelectorAll('.hero-name')], heading.closest('.hero')).catch((error) => console.warn('Name particles:', error))));
}
