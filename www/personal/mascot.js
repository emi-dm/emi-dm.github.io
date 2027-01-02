// The site mascot: a mini Emi in pixel art, who codes next to his container, with Clanky, his octopus agent, and recommends the blog.
// pixel-art.js draws the scene; this file decides what happens in it.
// He moves for a few seconds when he arrives, and then only when someone points at him
// or clicks him, so nothing on the page keeps moving on its own.
import { SCENE, drawScene } from './pixel-art.js';

const root = document.getElementById('mascot');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Add new recommendations here. The first one appears when he arrives.
const GBENCH = '/blog/2027-01-02-gbench-standardizing-llm-benchmarks/';
const KITS = '/blog/2027-01-02-docker-sandboxes-kits-pi-skills/';
const SANDBOX = '/blog/2026-12-22-docker-sandboxes-local-development/';
const SDD = '/blog/2026-02-04-sdd-didactico/';
const SECURITY = '/blog/2026-09-02-security-knowledge-code-generation/';
const LINES = {
    en: [
        { text: 'Hi! I am Emi, compressed to 8-bit so I fit in context.', link: 'Read the blog', href: '/blog/' },
        { text: 'Tired of juggling five incompatible eval scripts? Let us standardize benchmarks with gBench.', link: 'Read about gBench', href: GBENCH },
        { text: 'Tired of re-teaching your agent the same skills? Pack them once as a mixin.', link: 'Sandboxes Kits v3', href: KITS },
        { text: 'I lock my agents in a sandbox before they refactor my laptop into a toaster.', link: 'Docker Sandboxes', href: SANDBOX },
        { text: 'Without a spec, an agent hallucinates a microservice and calls it a day.', link: 'Read about SDD', href: SDD },
        { text: 'My LLM swore the SQL query was safe. Narrator: it was not.', link: 'See the paper', href: SECURITY },
        { text: 'PhD status: 90% coffee, 10% asking why a benchmark broke at 3 a.m.' },
        { text: 'The octopus is Clanky. Eight arms, still forgets to run the tests.' },
        { text: 'The yellow duck has solved more bugs than half my prompts.' },
        { text: 'Please stop poking me or I am opening a Jira ticket on you.' },
        { text: 'Do not judge my hoodie — my entire closet is funded by Pinball.', link: 'Hit the arcade', href: '/arcade/' },
        { text: 'Yes, it compiles on my monitor. No, I will not show you the warnings.' },
        { text: 'Clanky keeps whispering «Could you do it?» while burning my tokens.' },
        { text: 'If Reviewer 2 is reading this: everything was totally intentional.' },
    ],
    es: [
        { text: '¡Hola! Soy Emi, cuantizado a 8 bits para caber en la ventana de contexto.', link: 'Leer el blog', href: '/blog/' },
        { text: '¿Harto de pegar cinco scripts distintos para evaluar un LLM? Hablemos de estandarizar con gBench.', link: 'Leer sobre gBench', href: GBENCH },
        { text: '¿Harto de reconfigurar tus skills en cada sandbox? Empaquétalas en un mixin.', link: 'Sandboxes Kits v3', href: KITS },
        { text: 'Meto a mis agentes en un sandbox antes de que me hagan un rm -rf con cariño.', link: 'Docker Sandboxes', href: SANDBOX },
        { text: 'Sin especificación, un agente te inventa tres microservicios para centrar un div.', link: 'Leer sobre SDD', href: SDD },
        { text: 'Mi LLM juró que ese SQL era seguro. Spoiler: tenía más agujeros que un colador.', link: 'Ver el paper', href: SECURITY },
        { text: 'Estado de la tesis: 90 % café, 10 % mirar un benchmark a las 3 de la mañana.' },
        { text: 'El pulpo es Clanky. Ocho brazos y sigue sin pasar los tests antes del push.' },
        { text: 'El patito amarillo ha resuelto más bugs que la mitad de mis prompts.' },
        { text: 'Como me pinches otra vez te abro una issue con prioridad crítica.' },
        { text: 'No juzgues mi ropa: mi armario entero se paga a base de Pinball.', link: 'Ir al arcade', href: '/arcade/' },
        { text: 'Sí, en mi monitor compila. No, no te voy a enseñar los warnings.' },
        { text: 'Clanky me susurra «¿tú serías capaz?» mientras quema mis tokens.' },
        { text: 'Si el Revisor 2 está leyendo esto: estaba todo planeado desde el principio.' },
    ],
};
// What he says at the prize stand
const ARCADE_LINES = {
    en: [
        { text: 'You grind the tokens, I steal the drip. Best PhD funding ever.' },
        { text: 'Clanky wants a pirate hat. Please do not give an agent a sword too.' },
        { text: 'Clanky claims he could beat your Pinball record with two tentacles tied.' },
        { text: 'The PhD cap costs 60 tokens. Still way faster than writing the thesis.' },
        { text: 'Pro tip: Pinball has a ball saver at launch. Hit ↑ to nudge before crying.' },
        { text: 'A jetpack for a PhD student? Beats commuting to the lab.' },
        { text: 'Buy me the endless coffee and I promise to fix one bug. Maybe.' },
    ],
    es: [
        { text: 'Tú farmeas fichas, yo estreno modelito. La mejor beca de doctorado.' },
        { text: 'Clanky quiere un sombrero pirata. Por favor, no le compres también una espada.' },
        { text: 'Dice Clanky que te gana al Pinball con cuatro tentáculos atados.' },
        { text: 'El birrete cuesta 60 fichas. Bastante más rápido que defender la tesis.' },
        { text: 'Truco: el Pinball tiene salvabolas al salir. Dale a ↑ para empujar antes de llorar.' },
        { text: '¿Un jetpack para un doctorando? Mucho mejor que ir andando al laboratorio.' },
        { text: 'Cómprame el café infinito y prometo arreglar un bug. Quizá.' },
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
    let pointerActive = false;
    let typed = 46;
    let action = null;
    let pointedAt = false;
    let visible = true;
    let sparkles = [];
    let skitIndex = 0;
    let nextSkitAt = performance.now() + 4200;
    let burstDone = false;
    let last = performance.now();
    let timer = 0;

    const SKITS = ['guitar', 'highfive', 'bughunt', 'paircode', 'toss'];
    const isAlive = () => !reducedMotion.matches && visible && !document.hidden;

    function spawnSparkles(cx = 36, cy = 22, count = 8, palette = ['C', 'Y', 'P', 'W', 'G']) {
        if (reducedMotion.matches) return;
        for (let i = 0; i < count; i += 1) {
            const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
            const speed = 10 + Math.random() * 14;
            sparkles.push({
                x: cx + (Math.random() - 0.5) * 6,
                y: cy + (Math.random() - 0.5) * 6,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 6,
                life: 0.55 + Math.random() * 0.4,
                color: palette[i % palette.length],
                big: i % 2 === 0,
            });
        }
    }

    function play(name, length) {
        if (!reducedMotion.matches) {
            action = { name, length, start: performance.now() };
            burstDone = false;
            nextSkitAt = performance.now() + length + 5200 + Math.random() * 2600;
            if (name === 'celebrate' || name === 'dance') spawnSparkles(34, 18, 9);
        }
        request();
    }

    function triggerSkit() {
        const name = SKITS[skitIndex % SKITS.length];
        skitIndex += 1;
        play(name, name === 'guitar' ? 3200 : name === 'paircode' ? 2700 : 2300);
    }

    function render() {
        timer = 0;
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.12);
        last = now;
        const sec = reducedMotion.matches ? 0.9 : now / 1000;
        const busy = isAlive();

        // Automatically play a Mini Emi <-> Clanky interaction skit every ~6-8 seconds
        if (busy && !action && now >= nextSkitAt) {
            triggerSkit();
        }

        const t = action ? Math.min((now - action.start) / action.length, 1) : 1;
        const name = action?.name || '';

        // Default scene pose
        let x = 0;
        let walk = false;
        let wave = name === 'wave' && t < 1;
        let dance = name === 'dance' && t < 1;
        let guitar = name === 'guitar' && t < 1;
        let reach = false;
        let surprised = false;
        let clankyX = 0;
        let clankyReach = false;
        let clankyTyping = false;
        let clankyWave = busy && (wave || (sec % 6.8 > 5.8));
        let clankyJump = wave ? Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) : dance ? Math.abs(Math.sin(t * Math.PI * 5)) * 0.65 : 0;
        let emiJump = name === 'celebrate' ? Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) : 0;
        let emiLook = pointerActive ? look : (sec % 7.5 > 5.2 ? 1 : 0);
        let clankyLook = emiLook;
        let prop = null;
        let emote = null;
        let notes = null;
        let codeSpeed = pointedAt || dance ? 16 : 8;

        if (name === 'arrive') {
            x = Math.round(34 * (1 - t));
            walk = t < 1;
            codeSpeed = 0;
        } else if (name === 'guitar') {
            // Mini Emi shreds an electric guitar solo while Clanky headbangs & music notes float up!
            emiLook = Math.sin(sec * 5) > 0 ? 1 : 0;
            clankyLook = -1;
            clankyWave = true;
            clankyJump = Math.abs(Math.sin(t * Math.PI * 8)) * 0.65;
            emiJump = Math.abs(Math.sin(t * Math.PI * 6)) * 0.25;
            notes = [
                { kind: 'note', x: 24 + Math.sin(t * 9) * 3, y: 22 - ((t * 36) % 22) },
                { kind: 'notePink', x: 32 + Math.cos(t * 7) * 4, y: 24 - (((t + 0.35) * 34) % 24) },
                { kind: 'noteGold', x: 14 + Math.sin(t * 8) * 3, y: 18 - (((t + 0.65) * 30) % 20) },
            ];
            if (t > 0.2 && !burstDone) {
                burstDone = true;
                spawnSparkles(22, 24, 8, ['P', 'C', 'Y', 'W']);
            }
        } else if (name === 'highfive') {
            // Mini Emi walks toward Clanky, both reach out and high-five with a golden spark!
            emiLook = 1;
            clankyLook = -1;
            if (t < 0.28) {
                const k = t / 0.28;
                x = -Math.round(7 * k);
                walk = true;
            } else if (t < 0.64) {
                x = -7;
                clankyX = -3;
                reach = true;
                clankyReach = true;
                if (t > 0.36 && t < 0.56) {
                    prop = { type: 'clap', x: 35, y: 24 };
                    if (!burstDone) {
                        burstDone = true;
                        spawnSparkles(35, 24, 10, ['Y', 'W', 'C', 'P']);
                    }
                }
                if (t > 0.44) {
                    emote = { kind: 'heart', x: 34, y: 12 - Math.round((t - 0.44) * 28) };
                    clankyJump = Math.sin(((t - 0.44) / 0.2) * Math.PI) * 0.6;
                    emiJump = Math.sin(((t - 0.44) / 0.2) * Math.PI) * 0.45;
                }
            } else {
                const k = (t - 0.64) / 0.36;
                x = -Math.round(7 * (1 - k));
                walk = k < 0.92;
            }
        } else if (name === 'bughunt') {
            // A red bug escapes the monitor, surprises Emi, and Clanky zaps it with a cyan beam!
            emiLook = 1;
            clankyLook = -1;
            if (t < 0.42) {
                const k = t / 0.42;
                prop = { type: 'bug', x: 40 - k * 11, y: 36 + Math.sin(k * 16) * 2 };
                if (t > 0.14) {
                    surprised = true;
                    emote = { kind: 'bang', x: 16, y: 4 };
                }
            } else if (t < 0.62) {
                prop = { type: 'zap', x1: 42, y1: 24, x2: 29, y2: 37 };
                surprised = true;
                clankyReach = true;
                if (!burstDone) {
                    burstDone = true;
                    spawnSparkles(29, 37, 10, ['G', 'C', 'W', 'Y']);
                }
            } else {
                const k = (t - 0.62) / 0.38;
                emote = { kind: 'check', x: 31, y: 20 - Math.round(k * 8) };
                clankyJump = Math.abs(Math.sin(k * Math.PI * 2)) * 0.7;
                wave = k < 0.8;
            }
        } else if (name === 'paircode') {
            // Mini Emi leans in puzzled, Clanky speed-codes, monitor emits green check & both celebrate!
            emiLook = 1;
            clankyLook = 0;
            if (t < 0.22) {
                x = -Math.round(5 * (t / 0.22));
                walk = true;
            } else if (t < 0.68) {
                x = -5;
                clankyTyping = true;
                codeSpeed = 32;
                if (t < 0.46) emote = { kind: 'question', x: 19, y: 4 };
                else emote = { kind: 'check', x: 54, y: 22 - Math.round((t - 0.46) * 18) };
                if (t > 0.48 && !burstDone) {
                    burstDone = true;
                    spawnSparkles(55, 32, 8, ['G', 'C', 'W']);
                }
            } else if (t < 0.84) {
                x = -5;
                const k = (t - 0.68) / 0.16;
                emiJump = Math.sin(k * Math.PI) * 0.65;
                clankyJump = Math.sin(k * Math.PI) * 0.85;
                dance = true;
            } else {
                const k = (t - 0.84) / 0.16;
                x = -Math.round(5 * (1 - k));
                walk = k < 0.9;
            }
        } else if (name === 'toss') {
            // Clanky tosses a golden pixel coin across to Mini Emi, who jumps & catches it!
            emiLook = 1;
            clankyLook = -1;
            if (t < 0.2) {
                clankyReach = true;
                prop = { type: 'coin', x: 37, y: 22 };
            } else if (t < 0.62) {
                const k = (t - 0.2) / 0.42;
                const cx = 37 - k * 10;
                const cy = 22 - Math.sin(k * Math.PI) * 16 + k * 5;
                prop = { type: 'coin', x: cx, y: cy };
                reach = k > 0.55;
                if (k > 0.72) emiJump = Math.sin(((k - 0.72) / 0.28) * Math.PI) * 0.7;
            } else {
                const k = (t - 0.62) / 0.38;
                reach = k < 0.45;
                if (!burstDone) {
                    burstDone = true;
                    spawnSparkles(27, 25, 9, ['Y', 'W', 'O']);
                }
                clankyWave = true;
                clankyJump = Math.sin(k * Math.PI) * 0.6;
                emote = { kind: 'heart', x: 24, y: 10 - Math.round(k * 7) };
            }
        }

        if (busy && name !== 'arrive') typed += dt * codeSpeed;

        if (sparkles.length) {
            sparkles.forEach((sp) => {
                sp.x += sp.vx * dt;
                sp.y += sp.vy * dt;
                sp.life -= dt;
            });
            sparkles = sparkles.filter((sp) => sp.life > 0);
        }

        const tap = busy && !action && (sec % 4.2 > 3.1) && Math.floor(sec * 7) % 2 === 0;

        drawScene(ctx, {
            time: sec,
            worn,
            typed,
            look: emiLook,
            clankyLook,
            busy: busy && name !== 'arrive',
            excited: Boolean(action && name !== 'arrive') || pointedAt,
            x,
            walk,
            wave,
            dance,
            guitar,
            reach,
            surprised,
            clankyX,
            clankyReach,
            clankyTyping,
            clankyWave,
            tap,
            jump: clankyJump,
            emiJump,
            prop,
            emote,
            notes,
            sparkles,
            blink: busy && now % 3100 < 140,
            nap: busy && !action && (now + 1100) % 3600 < 150,
            breath: busy && now % 1400 < 620,
        });
        if (action && t >= 1) action = null;
        if (action || isAlive() || sparkles.length) request();
    }

    // Twelve frames a second: crisp pixel-art rhythm, super light on battery
    function request() {
        if (!timer) timer = setTimeout(() => requestAnimationFrame(render), 82);
    }

    function resize() {
        const ratio = window.devicePixelRatio || 1;
        const scale = Math.max(1, Math.floor((button.clientWidth * ratio) / SCENE.width + 0.01)) / ratio;
        canvas.style.width = `${SCENE.width * scale}px`;
        canvas.style.height = `${SCENE.height * scale}px`;
    }

    const host = root.closest('.hero, .stand');
    host.addEventListener('pointermove', (event) => {
        if (reducedMotion.matches) return;
        pointerActive = true;
        const rect = button.getBoundingClientRect();
        const away = event.clientX - rect.left - rect.width * 0.25;
        const next = Math.abs(away) < 60 ? 0 : Math.sign(away);
        if (next === look) return;
        look = next;
        request();
    }, { passive: true });
    host.addEventListener('pointerleave', () => {
        pointerActive = false;
    });

    button.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        pointedAt = true;
        request();
    });
    button.addEventListener('pointerleave', () => {
        pointedAt = false;
    });

    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
            if (visible) {
                last = performance.now();
                request();
            }
        }).observe(root);
    }
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && visible) {
            last = performance.now();
            request();
        }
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
        bubble.setAttribute('role', 'status');
        line += 1;
        say();
        // Clicking alternates between their interactive skits!
        triggerSkit();
        if (line === 10) window.dispatchEvent(new CustomEvent('arcade:egg', { detail: 'poke' }));
    });
    new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    say();
    const dress = (next) => {
        worn = Array.isArray(next) ? next : [];
    };
    try {
        dress(JSON.parse(localStorage.getItem('arcade'))?.worn);
    } catch (_) {
        // Storage is blocked
    }
    window.addEventListener('arcade:prizes', (event) => {
        dress(event.detail);
        play('highfive', 2200);
    });

    root.hidden = false;
    new ResizeObserver(resize).observe(button);
    resize();
    render();
    play('arrive', 1300);
}
