// The arcade machines, in pixel art. Each cabinet in the hall plays a short demo of its game,
// and the sign of the machine being played has running lights.
import { rect, stamp } from './pixel-art.js';

const WIDTH = 72;
const HEIGHT = 108;
const SCREEN = { x: 10, y: 28, w: 52, h: 40 };

const FONT = {
    A: [14, 17, 31, 17, 17], B: [30, 17, 30, 17, 30], C: [15, 16, 16, 16, 15], D: [30, 17, 17, 17, 30], E: [31, 16, 30, 16, 31],
    F: [31, 16, 30, 16, 16], G: [15, 16, 19, 17, 15], H: [17, 17, 31, 17, 17], I: [31, 4, 4, 4, 31], J: [1, 1, 1, 17, 14],
    K: [17, 18, 28, 18, 17], L: [16, 16, 16, 16, 31], M: [17, 27, 21, 17, 17], N: [17, 25, 21, 19, 17], O: [14, 17, 17, 17, 14],
    P: [30, 17, 30, 16, 16], Q: [14, 17, 21, 18, 13], R: [30, 17, 30, 18, 17], S: [15, 16, 14, 1, 30], T: [31, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 14], V: [17, 17, 17, 10, 4], W: [17, 17, 21, 27, 17], X: [17, 10, 4, 10, 17], Y: [17, 10, 4, 4, 4],
    Z: [31, 2, 4, 8, 31], '-': [0, 0, 14, 0, 0],
};

function write(ctx, text, center, y, color) {
    let x = center - Math.floor((text.length * 6 - 1) / 2);
    [...text.toUpperCase()].forEach((letter) => {
        (FONT[letter] || []).forEach((bits, row) => {
            for (let i = 0; i < 5; i += 1) if (bits & (16 >> i)) rect(ctx, color, x + i, y + row, 1, 1);
        });
        x += 6;
    });
}

function bulbs(ctx, x, y, w, h, time) {
    const spots = [];
    for (let i = 0; i <= w - 2; i += 4) spots.push([x + i, y]);
    for (let i = 4; i <= h - 2; i += 4) spots.push([x + w - 2, y + i]);
    for (let i = w - 6; i >= 0; i -= 4) spots.push([x + i, y + h - 2]);
    for (let i = h - 6; i >= 4; i -= 4) spots.push([x, y + i]);
    const step = Math.floor(time * 5);
    spots.forEach(([bx, by], i) => rect(ctx, (i + 300 - step % 300) % 3 ? '#fff3b0' : '#b3730a', bx, by, 2, 2));
}

/* Demos --------------------------------------------------------------------- */
const GHOST = [
    ['..XXXXX..', '.XXXXXXX.', 'XXWKXWKXX', 'XXXXXXXXX', 'XXXXXXXXX', 'X.XX.XX.X'],
    ['..XXXXX..', '.XXXXXXX.', 'XWKXWKXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XX.XXX.XX'],
];
const PAC = [
    ['..YYYY..', '.YYYYYY.', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', '.YYYYYY.', '..YYYY..'],
    ['..YYYY..', '.YYYYYY.', 'YYYYYY..', 'YYYY....', 'YYYY....', 'YYYYYY..', '.YYYYYY.', '..YYYY..'],
];
const flip = (rows) => rows.map((row) => [...row].reverse().join(''));
const tint = (rows, letter) => rows.map((row) => row.replaceAll('X', letter));

const DEMOS = {
    pacman(ctx, time) {
        rect(ctx, 'L', 0, 7, 52, 2);
        rect(ctx, 'L', 0, 31, 52, 2);
        const frame = Math.floor(time * 6) % 2;
        const x = Math.floor(time * 20) % 200;
        const back = x >= 100;
        const at = back ? 160 - x : x - 16;
        for (let i = 2; i < 52; i += 6) if (back || i > at + 6) rect(ctx, 'Y', i, 19, 2, 2);
        stamp(ctx, back ? flip(PAC[frame]) : PAC[frame], at, 16);
        ['R', 'P', 'C'].forEach((color, i) => {
            const place = back ? at - 16 - i * 12 : at - 14 - i * 12;
            stamp(ctx, tint(GHOST[frame], back ? 'L' : color), place, 17);
        });
    },
    tetris(ctx, time) {
        const cell = (color, x, y) => {
            rect(ctx, color, x * 4 + 6, y * 4, 4, 4);
            rect(ctx, 'rgb(0 0 0 / 0.35)', x * 4 + 6, y * 4 + 3, 4, 1);
        };
        const t = time % 5;
        const drop = Math.min(6, Math.floor(t * 2.4));
        const clear = t > 3.2;
        if (!clear) {
            ['LLLL.VVVVV', 'GGYY.OOOVV', 'GGYY.ROOPP', 'LLRR.RRPPC'].forEach((row, y) => [...row].forEach((color, x) => {
                if (color !== '.') cell(color, x, y + 6);
            }));
            [0, 1, 2, 3].forEach((i) => cell('C', 4, drop + i));
        } else if (Math.floor(t * 8) % 2 && t < 4.3) rect(ctx, 'W', 6, 24, 40, 16);
        else if (t >= 4.3) write(ctx, 'TETRIS', 26, 17, 'C');
    },
    pinball(ctx, time) {
        // Neon rails
        rect(ctx, 'd', 4, 2, 2, 36);
        rect(ctx, 'd', 46, 2, 2, 36);
        rect(ctx, 'd', 6, 2, 40, 2);
        // Three pulsing neon bumpers
        const hit = Math.floor(time * 4) % 3;
        const bumpers = [[16, 11, 'C'], [34, 11, 'P'], [25, 20, 'V']];
        bumpers.forEach(([bx, by, col], i) => {
            rect(ctx, hit === i ? 'W' : col, bx - 2, by - 2, 5, 5);
            rect(ctx, col, bx - 1, by - 3, 3, 7);
            rect(ctx, col, bx - 3, by - 1, 7, 3);
        });
        // Animated chrome ball bouncing around the table
        const bx = 25 + Math.round(Math.sin(time * 5.2) * 14);
        const by = 18 + Math.round(Math.cos(time * 3.7) * 12);
        rect(ctx, 'C', bx - 1, by, 2, 2);
        rect(ctx, 'W', bx, by, 2, 2);
        // Flippers snapping up and down
        const upL = Math.floor(time * 4) % 4 === 1;
        const upR = Math.floor(time * 4) % 4 === 3;
        rect(ctx, 'L', 11, upL ? 32 : 34, 10, 2);
        rect(ctx, 'L', 31, upR ? 32 : 34, 10, 2);
    },
};

/* Cabinets ------------------------------------------------------------------- */
function drawCabinet(ctx, { id, title, color }, time) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const dark = 'rgb(0 0 0 / 0.34)';
    // Sign
    rect(ctx, color, 3, 0, 66, 24);
    rect(ctx, color, 2, 1, 68, 23);
    rect(ctx, '#ffe9ad', 5, 3, 62, 18);
    bulbs(ctx, 3, 1, 66, 22, time);
    title.forEach((word, i) => write(ctx, word, 36, title.length === 1 ? 10 : 6 + i * 7, 'K'));
    // Body and screen
    rect(ctx, color, 4, 24, 64, 80);
    rect(ctx, dark, 4, 24, 3, 80);
    rect(ctx, dark, 65, 24, 3, 80);
    rect(ctx, 'rgb(255 255 255 / 0.25)', 7, 24, 1, 80);
    rect(ctx, '#0d111a', SCREEN.x - 2, SCREEN.y - 2, SCREEN.w + 4, SCREEN.h + 4);
    ctx.save();
    ctx.translate(SCREEN.x, SCREEN.y);
    ctx.beginPath();
    ctx.rect(0, 0, SCREEN.w, SCREEN.h);
    ctx.clip();
    rect(ctx, '#050811', 0, 0, SCREEN.w, SCREEN.h);
    if (DEMOS[id]) DEMOS[id](ctx, time);
    for (let y = 1; y < SCREEN.h; y += 2) rect(ctx, 'rgb(0 0 0 / 0.16)', 0, y, SCREEN.w, 1);
    ctx.restore();
    // Control deck
    rect(ctx, '#334155', 1, 73, 70, 2);
    rect(ctx, '#182032', 1, 75, 70, 8);
    rect(ctx, '#0a0e18', 1, 83, 70, 2);
    const lean = [0, 1, 0, -1][Math.floor(time * 2.5) % 4];
    rect(ctx, '#0a0e18', 14, 79, 8, 2);
    rect(ctx, 'D', 17 + lean, 73, 2, 7);
    rect(ctx, 'R', 16 + lean * 2, 69, 4, 4);
    rect(ctx, '#ff9b91', 16 + lean * 2, 69, 2, 1);
    ['Y', 'G', 'C'].forEach((button, i) => {
        const down = Math.floor(time * 4) % 5 === i ? 1 : 0;
        rect(ctx, '#0a0e18', 37 + i * 9, 80, 6, 2);
        rect(ctx, button, 37 + i * 9, 77 + down, 6, 4 - down);
    });
    // Coin door
    rect(ctx, dark, 4, 85, 64, 3);
    rect(ctx, '#0d111a', 25, 90, 22, 12);
    [30, 40].forEach((x) => {
        rect(ctx, '#273046', x - 2, 92, 6, 8);
        rect(ctx, Math.floor(time * 1.5) % 2 ? 'Y' : 'y', x, 93, 2, 5);
    });
    rect(ctx, '#0a0e18', 6, 104, 60, 3);
}

function drawSign(canvas, time) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    rect(ctx, '#ffe9ad', 0, 0, width, height);
    write(ctx, canvas.dataset.sign, width / 2, 6, 'K');
    bulbs(ctx, 0, 0, width, height, time);
}

export function startCabinets() {
    const cabinets = [...document.querySelectorAll('.cabinet')].map((link) => {
        const canvas = link.querySelector('canvas');
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        return {
            canvas,
            ctx: canvas.getContext('2d'),
            id: link.hash.slice(1),
            title: canvas.dataset.sign.split(' '),
            color: getComputedStyle(link).getPropertyValue('--cabinet').trim(),
        };
    });
    const signs = [...document.querySelectorAll('canvas.machine__sign')];
    signs.forEach((sign) => {
        sign.width = 122;
        sign.height = 17;
    });

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    let frameId = 0;
    let last = -Infinity;
    const paint = (time) => {
        cabinets.forEach((cabinet, i) => {
            if (visible.has(cabinet.canvas) || time === null) drawCabinet(cabinet.ctx, cabinet, (time ?? 1.6) + i * 1.7);
        });
        signs.forEach((sign) => {
            if (visible.has(sign) || time === null) drawSign(sign, time ?? 0);
        });
    };
    function loop(now) {
        frameId = 0;
        if (now - last > 80) {
            last = now;
            paint(now / 1000);
        }
        run();
    }
    function run() {
        if (!frameId && visible.size && !still.matches) frameId = requestAnimationFrame(loop);
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => visible[isIntersecting ? 'add' : 'delete'](target));
        run();
    });
    [...cabinets.map(({ canvas }) => canvas), ...signs].forEach((canvas) => observer.observe(canvas));
    still.addEventListener('change', run);
    paint(null);
}
