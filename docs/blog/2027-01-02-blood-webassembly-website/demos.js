// The live demos of the article. Each [data-demo] is filled in when it gets
// near the screen, in the language of its section.
import { loadCovers, mountCover, plain } from '/personal/covers/covers.js';
import { loosen } from '/personal/hero-name/hero-name.js';
import { COLORS, NONE, loadCves, openEngine } from '/personal/cwe-map/engine.js';
import { bench } from './bench.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TEXT = {
    en: {
        name: 'Text to shake', sample: 'Shake me', still: 'You asked your system for less motion, so the letters stay put.',
        title: 'Title of the cover', coverSample: 'I put Blood in my website', letter: (c) => `This piece is the letter “${c}”.`, hint: 'Move over a piece to see which letter it is.',
        year: 'Year', play: 'Play', pause: 'Pause', published: (n, y) => `${y}: ${n} CVEs published`, map: 'Bubbles of the weaknesses behind the CVEs of each year',
        run: 'Start the fight', running: 'Fighting…', again: 'Rematch', particles: 'Move 20,000 particles', cover: 'Paint a 1200 × 600 cover',
        wins: (who, x) => `${who} wins: ${x} times faster.`, tie: 'A draw.', failed: 'This demo could not load.',
    },
    es: {
        name: 'Texto para sacudir', sample: 'Sacúdeme', still: 'Le has pedido a tu sistema menos movimiento, así que las letras se están quietas.',
        title: 'Título de la portada', coverSample: 'He metido Blood en mi web', letter: (c) => `Esta pieza es la letra «${c}».`, hint: 'Pasa por encima de una pieza para ver qué letra es.',
        year: 'Año', play: 'Reproducir', pause: 'Pausar', published: (n, y) => `${y}: ${n} CVE publicados`, map: 'Burbujas de las debilidades que hay detrás de los CVE de cada año',
        run: 'Que empiece el combate', running: 'Dándose de tortas…', again: 'Revancha', particles: 'Mover 20.000 partículas', cover: 'Pintar una portada de 1200 × 600',
        wins: (who, x) => `Gana ${who}: ${x} veces más rápido.`, tie: 'Empate.', failed: 'Esta demo no se ha podido cargar.',
    },
};

function add(parent, tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    parent.append(element);
    return element;
}

function textField(parent, label, value, maxLength) {
    const wrapper = add(parent, 'label', 'demo-field');
    add(wrapper, 'span', '', label);
    const input = add(wrapper, 'input');
    input.type = 'text';
    input.value = value;
    input.maxLength = maxLength;
    input.autocomplete = 'off';
    input.spellcheck = false;
    return input;
}

const DEMOS = {
    async name(box, t) {
        const stage = add(box, 'div', 'demo-stage demo-name');
        const word = add(stage, 'p', 'demo-name__word');
        const span = add(word, 'span', 'hero-name', t.sample);
        const input = textField(box, t.name, t.sample, 14);
        input.addEventListener('input', () => { span.textContent = input.value || '\u00a0'; });
        if (reducedMotion) add(box, 'p', 'demo-note', t.still);
        else await loosen(word, [span], stage);
    },

    async cover(box, t) {
        const stage = add(box, 'div', 'demo-cover');
        const note = add(box, 'p', 'demo-note', t.hint);
        const input = textField(box, t.title, t.coverSample, 90);
        box.insertBefore(input.parentElement, note);
        stage.dataset.cover = t.coverSample;
        const cover = mountCover(stage, await loadCovers(), {
            onLetter: (letter) => { note.textContent = letter.trim() ? t.letter(letter) : t.hint; },
        });
        input.addEventListener('input', () => {
            if (!plain(input.value)) return;
            stage.dataset.cover = input.value;
            cover.refresh();
        });
    },

    async map(box, t, lang) {
        const [{ engine, handle, nodes, alloc, withLists }, cves] = await Promise.all([openEngine(), loadCves()]);
        const empty = new Array(cves.years.length).fill(0);
        withLists([[Uint32Array, nodes.flatMap((_, i) => cves.counts[i] || empty)]],
            (pointer, length) => engine.cwe_counts(handle, pointer, length, cves.years.length));
        const frame = alloc(nodes.length * 16);
        const top = alloc(4);
        const canvas = add(add(box, 'div', 'demo-stage'), 'canvas', 'demo-map');
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', t.map);
        const controls = add(box, 'div', 'demo-controls');
        const button = add(controls, 'button', 'btn-primary', t.play);
        button.type = 'button';
        const slider = add(controls, 'input');
        Object.assign(slider, { type: 'range', min: 0, max: cves.years.length - 1, value: cves.years.length - 1 });
        slider.setAttribute('aria-label', t.year);
        const readout = add(controls, 'output');
        const context = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let request = 0;
        let last = 0;
        let timer = 0;
        let leader = NONE;

        function tick(now) {
            const dt = Math.min(Math.max((now - last) / 1000, 1 / 240), 1 / 30);
            last = now;
            if (reducedMotion) engine.cwe_settle(handle);
            const moving = engine.cwe_step(handle, dt, 0, 0, 0, frame, nodes.length * 4);
            const out = new Float32Array(engine.memory.buffer, frame, nodes.length * 4);
            context.clearRect(0, 0, width, height);
            nodes.map((_, i) => i).sort((a, b) => out[b * 4 + 2] - out[a * 4 + 2]).forEach((i) => {
                context.globalAlpha = out[i * 4 + 3] === 0 ? 0.35 : 0.92;
                context.fillStyle = COLORS[nodes[i].level];
                context.beginPath();
                context.arc(out[i * 4], out[i * 4 + 1], out[i * 4 + 2], 0, Math.PI * 2);
                context.fill();
            });
            context.globalAlpha = 1;
            if (leader !== NONE) {
                const caption = nodes[leader].short;
                context.font = '700 14px Figtree, sans-serif';
                const room = context.measureText(caption).width + 18;
                const x = Math.max(4, Math.min(width - room - 4, out[leader * 4] - room / 2));
                const y = out[leader * 4 + 1] - 13;
                context.fillStyle = '#ffffff';
                context.beginPath();
                context.roundRect(x, y, room, 26, 6);
                context.fill();
                context.fillStyle = '#0f1e38';
                context.textBaseline = 'middle';
                context.fillText(caption, x + 9, y + 14);
            }
            request = moving > 0 && !reducedMotion ? requestAnimationFrame(tick) : 0;
        }
        const wake = () => {
            if (request) return;
            last = performance.now();
            request = requestAnimationFrame(tick);
        };
        function show(year) {
            slider.value = year;
            engine.cwe_year(handle, year);
            engine.cwe_top(handle, top, 1);
            [leader] = new Uint32Array(engine.memory.buffer, top, 1);
            readout.textContent = t.published(cves.published[year].toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { useGrouping: true }), cves.years[year]);
            slider.setAttribute('aria-valuetext', readout.textContent);
            wake();
        }
        function pause() {
            clearInterval(timer);
            timer = 0;
            button.textContent = t.play;
        }
        button.addEventListener('click', () => {
            if (timer) {
                pause();
                return;
            }
            if (Number(slider.value) === cves.years.length - 1) show(0);
            button.textContent = t.pause;
            timer = setInterval(() => {
                show(Number(slider.value) + 1);
                if (Number(slider.value) === cves.years.length - 1) pause();
            }, 1100);
        });
        slider.addEventListener('input', () => {
            pause();
            show(Number(slider.value));
        });
        new ResizeObserver(() => {
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            if (!width) {
                pause();
                return;
            }
            const ratio = Math.min(devicePixelRatio || 1, 2);
            canvas.width = width * ratio;
            canvas.height = height * ratio;
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            engine.cwe_resize(handle, width, height, 0, 0);
            wake();
        }).observe(canvas);
        show(cves.years.length - 1);
    },

    async bench(box, t, lang) {
        const number = (n, digits = 2) => n.toLocaleString(lang, { maximumFractionDigits: digits });
        const button = add(box, 'button', 'btn-primary', t.run);
        button.type = 'button';
        const results = add(box, 'div', 'demo-bench');
        results.setAttribute('role', 'status');
        button.addEventListener('click', async () => {
            button.disabled = true;
            button.textContent = t.running;
            results.replaceChildren();
            try {
                await bench((kind, times) => {
                    const round = add(results, 'div', 'demo-round');
                    add(round, 'strong', '', t[kind]);
                    const slowest = Math.max(times.blood, times.js);
                    for (const [who, time] of [['Blood', times.blood], ['JavaScript', times.js]]) {
                        const row = add(round, 'div', `demo-bar demo-bar--${who === 'Blood' ? 'blood' : 'js'}`);
                        row.style.setProperty('--share', time / slowest);
                        add(row, 'span', '', who);
                        add(row, 'i');
                        add(row, 'b', '', `${number(time)} ms`);
                    }
                    const ratio = slowest / Math.min(times.blood, times.js);
                    add(round, 'p', '', ratio < 1.05 ? t.tie : t.wins(times.blood < times.js ? 'Blood' : 'JavaScript', number(ratio, 1)));
                });
            } catch (error) {
                console.warn('Bench:', error);
                results.textContent = t.failed;
            }
            button.disabled = false;
            button.textContent = t.again;
        });
    },
};

const near = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
        near.unobserve(target);
        const lang = target.closest('[data-lang]').dataset.lang;
        const box = document.createElement('div');
        box.className = 'demo';
        target.prepend(box);
        DEMOS[target.dataset.demo](box, TEXT[lang], lang).catch((error) => {
            console.warn('Demo:', error);
            box.replaceChildren();
            add(box, 'p', 'demo-note', TEXT[lang].failed);
        });
    });
}, { rootMargin: '400px 0px' });
document.querySelectorAll('[data-demo]').forEach((element) => near.observe(element));
