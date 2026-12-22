// The arcade machines, in pixel art. Each cabinet in the hall plays a short demo of its game,
// and the sign of the machine being played has running lights.
import { rect, stamp } from './pixel-art.js';

const WIDTH = 72;
const HEIGHT = 108;
const SCREEN = { x: 10, y: 28, w: 52, h: 40 };

// Capital letters, 5 × 5 pixels: each row is a number whose bits are the pixels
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

// Light bulbs around a sign; one in three is off and the gap runs along the edge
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
// Each one draws on its screen, 52 × 40, and depends only on the time
const BUG = [
    ['..X...X..', '...XXX...', '.XXXXXXX.', 'XXWKXWKXX', '.XXXXXXX.', 'XXXXXXXXX', '.X.X.X.X.'],
    ['.X.....X.', '...XXX...', 'XXXXXXXXX', '.XWKXWKX.', 'XXXXXXXXX', '.XXXXXXX.', 'X..X.X..X'],
];
const AGENT = [
    ['..YYYY..', '.YYYYYY.', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', '.YYYYYY.', '..YYYY..'],
    ['..YYYY..', '.YYYYYY.', 'YYYYYY..', 'YYYY....', 'YYYY....', 'YYYYYY..', '.YYYYYY.', '..YYYY..'],
];
const flip = (rows) => rows.map((row) => [...row].reverse().join(''));
const tint = (rows, letter) => rows.map((row) => row.replaceAll('X', letter));
const wave = (value, size) => Math.abs((value % (size * 2)) - size);

const DEMOS = {
    patchman(ctx, time) {
        rect(ctx, 'L', 0, 7, 52, 2);
        rect(ctx, 'L', 0, 31, 52, 2);
        const frame = Math.floor(time * 6) % 2;
        // First the bugs chase the agent; then he comes back with the patch
        const x = Math.floor(time * 20) % 200;
        const back = x >= 100;
        const at = back ? 160 - x : x - 16;
        for (let i = 2; i < 52; i += 6) if (back || i > at + 6) rect(ctx, 'Y', i, 19, 2, 2);
        stamp(ctx, back ? flip(AGENT[frame]) : AGENT[frame], at, 16);
        ['R', 'P', 'V'].forEach((color, i) => {
            const place = back ? at - 16 - i * 12 : at - 14 - i * 12;
            stamp(ctx, tint(BUG[frame], back ? 'L' : color), place, 17);
        });
    },
    runner(ctx, time) {
        [0, 1, 2].forEach((i) => rect(ctx, i % 2 ? '#0d2b63' : '#0a2352', 0, 6 + i * 11, 52, 10));
        const lane = [1, 0, 1, 2][Math.floor(time * 0.8) % 4];
        const shift = time * 26;
        [[0, 70, 'R'], [1, 105, 'R'], [2, 38, 'R'], [1, 45, 'Y'], [0, 20, 'Y'], [2, 88, 'Y']].forEach(([row, offset, color]) => {
            const x = Math.round((((offset - shift) % 110) + 110) % 110) - 20;
            if (color === 'Y') [0, 5, 10].forEach((dx) => rect(ctx, 'Y', x + dx, 10 + row * 11, 2, 2));
            else {
                rect(ctx, 'R', x, 8 + row * 11, 17, 6);
                [2, 6, 11].forEach((dx) => rect(ctx, 'W', x + dx, 10 + row * 11, 3, 1));
            }
        });
        const step = Math.floor(time * 8) % 2;
        const y = 7 + lane * 11;
        rect(ctx, 'W', 6, y, 8, 6);
        rect(ctx, 'K', 7, y + 1, 6, 4);
        rect(ctx, 'C', 9, y + 2, 1, 2);
        rect(ctx, 'C', 11, y + 2, 1, 2);
        rect(ctx, 'O', 7 + step, y + 6, 2, 2);
        rect(ctx, 'O', 11 - step, y + 6, 2, 2);
        rect(ctx, 'G', 2, 2, Math.floor((time * 6) % 48), 2);
    },
    invaders(ctx, time) {
        const frame = Math.floor(time * 2) % 2;
        const shift = Math.round(wave(Math.floor(time * 3), 8));
        ['R', 'O', 'V'].forEach((color, row) => [0, 1, 2].forEach((col) => {
            if ((Math.floor(time / 1.4) + row * 2 + col) % 9 === 0) return;
            stamp(ctx, tint(BUG[frame], color).slice(1), 3 + shift + col * 13, 2 + row * 8);
        }));
        const x = 6 + Math.round(wave(time * 14, 34));
        rect(ctx, 'C', x, 36, 9, 3);
        rect(ctx, 'C', x + 3, 34, 3, 2);
        rect(ctx, 'W', 6 + Math.round(wave(Math.floor(time * 1.4) * 10, 34)) + 4, 33 - Math.floor((time * 40) % 32), 1, 4);
    },
    tetris(ctx, time) {
        const cell = (color, x, y) => {
            rect(ctx, color, x * 4 + 6, y * 4, 4, 4);
            rect(ctx, 'rgb(0 0 0 / 0.35)', x * 4 + 6, y * 4 + 3, 4, 1);
        };
        // The bar drops into the gap and the four full lines flash
        const t = time % 5;
        const drop = Math.min(6, Math.floor(t * 2.4));
        const clear = t > 3.2;
        if (!clear) {
            ['LLLL.VVVVV', 'GGYY.OOOVV', 'GGYY.ROOPP', 'LLRR.RRPPC'].forEach((row, y) => [...row].forEach((color, x) => {
                if (color !== '.') cell(color, x, y + 6);
            }));
            [0, 1, 2, 3].forEach((i) => cell('C', 4, drop + i));
        } else if (Math.floor(t * 8) % 2 && t < 4.3) rect(ctx, 'W', 6, 24, 40, 16);
        else if (t >= 4.3) write(ctx, 'SPEC OK', 26, 17, 'G');
    },
    snake(ctx, time) {
        const path = [];
        for (let x = 1; x < 12; x += 1) path.push([x, 1]);
        for (let y = 2; y < 5; y += 1) path.push([11, y]);
        for (let x = 10; x > 4; x -= 1) path.push([x, 4]);
        for (let y = 5; y < 9; y += 1) path.push([5, y]);
        for (let x = 4; x > 0; x -= 1) path.push([x, 8]);
        for (let y = 7; y > 1; y -= 1) path.push([1, y]);
        const head = Math.floor(time * 7);
        [8, 22].forEach((spot, i) => {
            const [x, y] = path[spot];
            if ((head + i * 3) % path.length < spot) rect(ctx, 'Y', x * 4 + 1, y * 4 + 1, 2, 2);
        });
        for (let i = 9; i >= 0; i -= 1) {
            const [x, y] = path[(head - i + path.length * 10) % path.length];
            rect(ctx, i === 0 ? 'C' : i % 2 ? 'c' : 'L', x * 4, y * 4, 4, 4);
        }
    },
    breaker(ctx, time) {
        const gone = Math.floor(time * 1.5) % 16;
        ['R', 'O', 'Y'].forEach((color, row) => [0, 1, 2, 3, 4].forEach((col) => {
            if ((row * 5 + col * 7) % 15 >= gone) rect(ctx, color, 1 + col * 10, 3 + row * 5, 9, 4);
        }));
        const x = Math.round(wave(time * 26, 48));
        const y = 17 + Math.round(wave(time * 22, 16));
        rect(ctx, 'C', x + 1, y, 2, 2);
        rect(ctx, 'W', Math.max(0, Math.min(40, x - 4)), 36, 12, 2);
    },
    memory(ctx, time) {
        const turn = Math.floor(time * 1.2);
        [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => {
            const x = 3 + (i % 4) * 12;
            const y = i < 4 ? 3 : 21;
            const pair = i % 4;
            const open = pair === turn % 4 || pair === (turn + 1) % 4;
            const turning = pair === turn % 4 && time * 1.2 - turn > 0.8;
            const w = turning ? 4 : 10;
            rect(ctx, open ? 'I' : 'L', x + (10 - w) / 2, y, w, 16);
            if (turning) return;
            if (open) rect(ctx, ['R', 'G', 'V', 'O'][pair], x + 3, y + 5, 4, 5);
            else {
                rect(ctx, 'Y', x + 3, y + 4, 4, 1);
                rect(ctx, 'Y', x + 6, y + 5, 1, 2);
                rect(ctx, 'Y', x + 4, y + 7, 2, 2);
                rect(ctx, 'Y', x + 4, y + 11, 2, 1);
            }
        });
    },
    yolo(ctx, time) {
        const t = time % 5;
        const broken = t > 3;
        stamp(ctx, ['.OOOOOO.', '.OKOOKO.', 'OOKOOKOO', '.OOOOOO.', '.O.OO.O.'], 2, 30 - (Math.floor(time * 8) % 2));
        // The pile of code grows, falls on the server and everything burns
        const sheets = Math.min(28, Math.floor(t * 11));
        const x = 15 + Math.max(0, Math.min(1, (t - 2.6) * 2.5)) * 14;
        if (!broken) for (let i = 0; i < sheets; i += 1) rect(ctx, i % 4 ? 'W' : 'G', x + Math.round(Math.sin(time * 4 + i / 5) * (i / 14)), 34 - i, 10, 1);
        const shake = broken && t < 3.8 ? Math.floor(time * 20) % 2 : 0;
        rect(ctx, 'k', 34 + shake, 12, 16, 24);
        [0, 1, 2].forEach((row) => [0, 1, 2].forEach((i) => rect(ctx, broken ? (Math.floor(time * 6) % 2 ? 'R' : 'r') : (Math.floor(time * 4) + row + i) % 4 ? 'G' : 'W', 37 + shake + i * 4, 15 + row * 7, 2, 2)));
        if (broken) [34, 39, 44].forEach((fx, i) => stamp(ctx, (Math.floor(time * 8) + i) % 2 ? ['..R...', '.RO...', '.ROOR.', 'ROYYOR'] : ['...R..', '..OR..', '.ROOR.', 'ROYYOR'], fx, 8));
    },
    proxy(ctx, time) {
        const t = time % 2.4;
        const bad = Math.floor(time / 2.4) % 2;
        // A packet reaches the gate: green goes through, red bounces back
        rect(ctx, 'd', 26, 4, 4, 9);
        rect(ctx, 'd', 26, 27, 4, 9);
        const open = !bad && t > 0.9 && t < 2;
        rect(ctx, open ? 'G' : 'R', 27, open ? 6 : 13, 2, open ? 4 : 14);
        const x = bad ? (t < 1 ? t * 16 : 16 - (t - 1) * 18) : t * 24 - 4;
        rect(ctx, bad ? 'R' : 'G', Math.round(x), 16, 9, 8);
        rect(ctx, 'W', Math.round(x) + 2, 18, 5, 1);
        rect(ctx, 'W', Math.round(x) + 2, 21, 3, 1);
        if (t > 1) {
            if (bad) stamp(ctx, ['R...R', '.R.R.', '..R..', '.R.R.', 'R...R'], 38, 17);
            else stamp(ctx, ['......G', '.....G.', 'G...G..', '.G.G...', '..G....'], 40, 5);
        }
    },
};

/* Cabinets ------------------------------------------------------------------- */
function drawCabinet(ctx, { id, title, color }, time) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const dark = 'rgb(0 0 0 / 0.32)';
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
    rect(ctx, '#0d1322', SCREEN.x - 2, SCREEN.y - 2, SCREEN.w + 4, SCREEN.h + 4);
    ctx.save();
    ctx.translate(SCREEN.x, SCREEN.y);
    ctx.beginPath();
    ctx.rect(0, 0, SCREEN.w, SCREEN.h);
    ctx.clip();
    rect(ctx, '#040814', 0, 0, SCREEN.w, SCREEN.h);
    DEMOS[id](ctx, time);
    // Scan lines
    for (let y = 1; y < SCREEN.h; y += 2) rect(ctx, 'rgb(0 0 0 / 0.16)', 0, y, SCREEN.w, 1);
    ctx.restore();
    // Control deck, with a joystick that moves by itself
    rect(ctx, '#3a4a70', 1, 73, 70, 2);
    rect(ctx, '#1f2a45', 1, 75, 70, 8);
    rect(ctx, '#0a101f', 1, 83, 70, 2);
    const lean = [0, 1, 0, -1][Math.floor(time * 2.5) % 4];
    rect(ctx, '#0a101f', 14, 79, 8, 2);
    rect(ctx, 'D', 17 + lean, 73, 2, 7);
    rect(ctx, 'R', 16 + lean * 2, 69, 4, 4);
    rect(ctx, '#ff9b91', 16 + lean * 2, 69, 2, 1);
    ['Y', 'G', 'C'].forEach((button, i) => {
        const down = Math.floor(time * 4) % 5 === i ? 1 : 0;
        rect(ctx, '#0a101f', 37 + i * 9, 80, 6, 2);
        rect(ctx, button, 37 + i * 9, 77 + down, 6, 4 - down);
    });
    // Coin door
    rect(ctx, dark, 4, 85, 64, 3);
    rect(ctx, '#0d1322', 25, 90, 22, 12);
    [30, 40].forEach((x) => {
        rect(ctx, '#2b3654', x - 2, 92, 6, 8);
        rect(ctx, Math.floor(time * 1.5) % 2 ? 'Y' : 'y', x, 93, 2, 5);
    });
    rect(ctx, '#0a101f', 6, 104, 60, 3);
}

function drawSign(canvas, time) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    rect(ctx, '#ffe9ad', 0, 0, width, height);
    write(ctx, canvas.dataset.sign, width / 2, 6, 'K');
    bulbs(ctx, 0, 0, width, height, time);
}

/* Room ----------------------------------------------------------------------- */
// Two tiles that repeat as backgrounds: the brick wall and the carpet
function paintRoom(page) {
    const tile = (width, height, draw) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        draw(canvas.getContext('2d'));
        return `url(${canvas.toDataURL()})`;
    };
    page.style.setProperty('--wall', tile(48, 32, (ctx) => {
        rect(ctx, '#150a31', 0, 0, 48, 32);
        for (let row = 0; row < 4; row += 1) {
            for (let col = -1; col < 3; col += 1) {
                const x = col * 16 + (row % 2) * 8;
                // The brick cut by the edge has to match on both sides
                const shade = ((col + 3) % 3 + row * 2) % 5;
                rect(ctx, ['#24134f', '#201047', '#271657', '#201047', '#22124b'][shade], x, row * 8, 15, 7);
                rect(ctx, '#2e1b64', x, row * 8, 15, 1);
            }
        }
    }));
    page.style.setProperty('--carpet', tile(64, 64, (ctx) => {
        rect(ctx, '#170d36', 0, 0, 64, 64);
        const shape = (color, rows, x, y) => stamp(ctx, tint(rows, color), x, y, 2);
        const RING = ['.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'];
        const ZIG = ['X...X...', '.X.X.X.X', '..X...X.'];
        const STAR = ['..X..', '..X..', 'XXXXX', '..X..', '..X..'];
        const WEDGE = ['X....', 'XX...', 'XXX..', 'XXXX.', 'XXXXX'];
        ctx.globalAlpha = 0.6;
        shape('p', RING, 4, 6);
        shape('c', ZIG, 28, 4);
        shape('y', WEDGE, 50, 16);
        shape('v', STAR, 24, 24);
        shape('c', RING, 44, 40);
        shape('p', ZIG, 4, 36);
        shape('y', STAR, 6, 50);
        shape('v', WEDGE, 28, 50);
        [[20, 16], [44, 12], [40, 32], [20, 46], [58, 58], [58, 4]].forEach(([x, y]) => rect(ctx, 'D', x, y, 2, 2));
    }));
}

export function startCabinets() {
    paintRoom(document.querySelector('.arcade-page'));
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
    // Every machine starts at a different moment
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
        // 12 frames a second: enough for pixel art, light for the battery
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
