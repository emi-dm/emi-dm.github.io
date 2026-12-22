// The site mascot: a mini Emi in pixel art, who codes next to his container, with Clanky, his octopus agent, and recommends the blog.
// pixel-art.js draws the scene; this file decides what happens in it.
// He moves for a few seconds when he arrives, and then only when someone points at him
// or clicks him, so nothing on the page keeps moving on its own.
import { SCENE, drawScene } from './pixel-art.js';

const root = document.getElementById('mascot');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Add new recommendations here. The first one appears when he arrives.
const SANDBOX = '/blog/2026-12-22-docker-sandboxes-local-development/';
const SDD = '/blog/2026-02-04-sdd-didactico/';
const SECURITY = '/blog/2026-09-02-security-knowledge-code-generation/';
const LINES = {
    en: [
        { text: 'Hi! I am Emi, but tiny.', link: 'Read my blog', href: '/blog/' },
        { text: 'I put my agents in a sandbox. Just in case.', link: 'Read about Docker Sandboxes', href: SANDBOX },
        { text: 'Without a spec, agents improvise. A lot.', link: 'Read about SDD', href: SDD },
        { text: 'Does your model know what CWE-89 is?', link: 'Read about the research', href: SECURITY },
        { text: 'The octopus is Clanky, my agent. Eight arms, zero coffee breaks.' },
        { text: 'Clanky asks: «Could you do it?» Ignore him.' },
        { text: 'My whole wardrobe comes from the arcade.', link: 'Enter the arcade', href: '/arcade/' },
    ],
    es: [
        { text: '¡Hola! Soy Emi, pero en miniatura.', link: 'Leer mi blog', href: '/blog/' },
        { text: 'Meto a mis agentes en un sandbox. Por si acaso.', link: 'Leer sobre Docker Sandboxes', href: SANDBOX },
        { text: 'Sin especificación, los agentes improvisan. Mucho.', link: 'Leer sobre SDD', href: SDD },
        { text: '¿Sabe tu modelo qué es CWE-89?', link: 'Leer sobre la investigación', href: SECURITY },
        { text: 'El pulpo es Clanky, mi agente. Ocho brazos y ni una pausa para el café.' },
        { text: 'Clanky pregunta: «¿Tú serías capaz de hacerlo?» Ni caso.' },
        { text: 'Toda mi ropa sale del salón arcade.', link: 'Entrar en el salón', href: '/arcade/' },
    ],
};
// What he says at the prize stand
const ARCADE_LINES = {
    en: [
        { text: 'You play, I get the outfits. Fair deal.' },
        { text: 'Clanky says he wants a hat too.' },
        { text: 'Clanky says he would beat you with one arm.' },
        { text: 'The crown is not cheap. Neither are zero-days.' },
        { text: 'My tip: SQL Heist has no time limit.' },
        { text: 'A jetpack for a PhD student? Yes, please.' },
    ],
    es: [
        { text: 'Tú juegas, yo estreno ropa. Trato justo.' },
        { text: 'Dice Clanky que él también quiere un sombrero.' },
        { text: 'Clanky dice que te gana con un solo brazo.' },
        { text: 'La corona no es barata. Los zero-days tampoco.' },
        { text: 'Un consejo: SQL Heist no tiene límite de tiempo.' },
        { text: '¿Un jetpack para un doctorando? Sí, por favor.' },
    ],
};

if (root) start();

function start() {
    const button = root.querySelector('button');
    const canvas = root.querySelector('canvas');
    const bubble = root.querySelector('.mascot__bubble');
    const ctx = canvas.getContext('2d');
    canvas.width = SCENE.width;
    canvas.height = SCENE.height;

    let worn = [];
    let look = 0;
    let typed = 46;
    let action = null;
    let busyUntil = 0;
    let pointedAt = false;
    let last = 0;
    let timer = 0;

    const isBusy = (now) => !reducedMotion.matches && (pointedAt || now < busyUntil);

    function render() {
        timer = 0;
        const now = performance.now();
        const t = action ? Math.min((now - action.start) / action.length, 1) : 1;
        const arriving = action?.name === 'arrive';
        const greeting = action?.name === 'wave';
        const busy = isBusy(now) && !arriving;
        if (busy) typed += Math.min((now - last) / 1000, 0.1) * 15;
        last = now;
        drawScene(ctx, {
            time: reducedMotion.matches ? 0.9 : now / 1000,
            worn,
            typed,
            look,
            busy,
            x: arriving ? Math.round(34 * (1 - t)) : 0,
            walk: arriving && t < 1,
            wave: greeting && t < 1,
            jump: greeting ? Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) : 0,
            blink: busy && now % 2700 < 130,
            nap: busy && (now + 900) % 3100 < 130,
            breath: busy && now % 1300 < 550,
        });
        if (action && t >= 1) action = null;
        if (action || isBusy(now)) request();
    }

    // Twelve frames a second: the rhythm of pixel art, and light for the battery
    function request() {
        if (!timer) timer = setTimeout(() => requestAnimationFrame(render), 80);
    }

    function play(name, length) {
        if (!reducedMotion.matches) {
            action = { name, length, start: performance.now() };
            busyUntil = performance.now() + length + 3000;
        }
        request();
    }

    function resize() {
        // Every pixel of the drawing takes a whole number of pixels of the screen, so that all are equal
        const ratio = window.devicePixelRatio || 1;
        const scale = Math.max(1, Math.floor((button.clientWidth * ratio) / SCENE.width + 0.01)) / ratio;
        canvas.style.width = `${SCENE.width * scale}px`;
        canvas.style.height = `${SCENE.height * scale}px`;
    }

    // He looks at the pointer while it is over the hero or the stand
    root.closest('.hero, .stand').addEventListener('pointermove', (event) => {
        if (reducedMotion.matches) return;
        const rect = button.getBoundingClientRect();
        const away = event.clientX - rect.left - rect.width * 0.25;
        const next = Math.abs(away) < 60 ? 0 : Math.sign(away);
        if (next === look) return;
        look = next;
        request();
    }, { passive: true });

    // He keeps coding for as long as someone points at him
    button.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        pointedAt = true;
        request();
    });
    button.addEventListener('pointerleave', () => {
        pointedAt = false;
    });

    let line = 0;
    const say = () => {
        const all = root.dataset.lines === 'arcade' ? ARCADE_LINES : LINES;
        const lines = all[document.documentElement.lang] || all.en;
        const { text, link, href } = lines[line % lines.length];
        if (!href) {
            bubble.textContent = text;
            return;
        }
        const anchor = document.createElement('a');
        anchor.href = href;
        anchor.textContent = link;
        bubble.replaceChildren(`${text} `, anchor);
    };
    button.addEventListener('click', () => {
        // Announced to screen readers only when asked for, not on arrival
        bubble.setAttribute('role', 'status');
        line += 1;
        say();
        play('wave', 1300);
        // The arcade page listens to this one
        if (line === 10) window.dispatchEvent(new CustomEvent('arcade:egg', { detail: 'poke' }));
    });
    new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    say();
    // Same data as arcade.js; the event keeps him up to date while shopping
    const dress = (next) => {
        worn = Array.isArray(next) ? next : [];
    };
    try {
        dress(JSON.parse(localStorage.getItem('arcade'))?.worn);
    } catch (_) {
        // Storage is blocked: he wears his usual T-shirt
    }
    window.addEventListener('arcade:prizes', (event) => {
        dress(event.detail);
        play('wave', 1300);
    });

    root.hidden = false;
    new ResizeObserver(resize).observe(button);
    resize();
    render();
    play('arrive', 1300);
}
