// JavaScript twins of two Blood routines, for the comparison in the article.
// Same algorithm, line by line: tools/hero-name/src/swarm.blood (step) and
// tools/covers/src (piece, mix and paint). Typed arrays, as in hand-tuned code.

const STIFFNESS = 42;
const DAMPING = 5.5;
const REACH = 110;

export function newSwarm(points) {
    const n = points.length / 2;
    const swarm = {
        n, home: new Float32Array(points), x: new Float32Array(n), y: new Float32Array(n),
        vx: new Float32Array(n), vy: new Float32Array(n), loose: new Float32Array(n), power: 0,
    };
    for (let i = 0; i < n; i++) {
        swarm.x[i] = points[i * 2];
        swarm.y[i] = points[i * 2 + 1];
        swarm.loose[i] = 0.55 + ((i * 7919) % 101) / 112;
    }
    return swarm;
}

export function stepSwarm(s, dt, px, py, speed, out) {
    s.power = Math.max(s.power * Math.exp(-dt * 4), Math.min(1, speed / 700));
    const { n, home, x, y, vx, vy, loose, power } = s;
    const drag = Math.exp(-DAMPING * dt);
    let moving = 0;
    for (let i = 0; i < n; i++) {
        const hx = home[i * 2];
        const hy = home[i * 2 + 1];
        let fx = (hx - x[i]) * STIFFNESS * loose[i];
        let fy = (hy - y[i]) * STIFFNESS * loose[i];
        if (power > 0.01) {
            const dx = x[i] - px;
            const dy = y[i] - py;
            const d2 = dx * dx + dy * dy;
            if (d2 < REACH * REACH) {
                const d = Math.sqrt(d2) + 1;
                const t = 1 - d / (REACH + 1);
                const push = 9000 * t * t * power * loose[i];
                fx += ((dx - dy * 0.7) / d) * push;
                fy += ((dy + dx * 0.7) / d) * push;
            }
        }
        vx[i] = (vx[i] + fx * dt) * drag;
        vy[i] = (vy[i] + fy * dt) * drag;
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        const off = Math.abs(x[i] - hx) + Math.abs(y[i] - hy);
        moving = Math.max(moving, off + (Math.abs(vx[i]) + Math.abs(vy[i])) * 0.05);
        out[i * 3] = x[i];
        out[i * 3 + 1] = y[i];
        out[i * 3 + 2] = off;
    }
    return moving < 0.4 && power <= 0.01 ? 0 : moving + 0.01;
}

const length = (x, y) => Math.sqrt(x * x + y * y);

function shape(kind, x, y) {
    if (kind === 0) return length(x + 0.5, y + 0.5) - 1;
    if (kind === 1) return length(x + 0.5, y) - 0.5;
    if (kind === 2) return length(x, y) - 0.5;
    if (kind === 3) return Math.max(length(x + 0.5, y + 0.5), length(x - 0.5, y - 0.5)) - 1;
    if (kind === 4) {
        const r = length(x + 0.5, y + 0.5);
        return Math.min(Math.abs(r - 0.83), Math.abs(r - 0.33)) - 0.17;
    }
    if (kind === 5) return (x + y) * Math.SQRT1_2;
    if (kind === 6) return Math.abs(Math.abs(y) - 0.3) - 0.14;
    if (kind === 8) return Math.abs(length(x, y) - 0.34) - 0.13;
    if (kind === 9) return length(0.5 - Math.abs(x), 0.5 - Math.abs(y)) - 0.5;
    return 0.5 - length(0.5 - Math.abs(x), 0.5 - Math.abs(y));
}

export function piece(c, x, y) {
    if (c < 97 || c > 122) {
        const r = c >= 48 && c <= 57 ? 0.14 + (c - 48) * 0.035 : 0.1;
        return length(x, y) - r;
    }
    const n = c - 97;
    let kind = n % 8;
    let turn = n >> 3;
    let size = 1;
    if ((kind === 2 || kind === 7) && turn > 0) {
        if (kind === 2 && turn === 2) kind = 8;
        else if (kind === 7 && turn === 1) kind = 9;
        else size = 0.62;
        turn = 0;
    }
    if ((kind === 3 || kind === 6) && turn === 2) {
        size = 0.6;
        turn = 0;
    }
    let u = x;
    let v = y;
    for (; turn > 0; turn--) {
        const t = u;
        u = v;
        v = -t;
    }
    const d = shape(kind, u / size, v / size) * size;
    return size < 1 ? Math.max(d, Math.max(Math.abs(u), Math.abs(v)) - 0.5 * size) : d;
}

function mix(a, b, t) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    const k = (t * 256) | 0;
    const j = 256 - k;
    const rb = (((a & 0xff00ff) * j + (b & 0xff00ff) * k) >>> 8) & 0xff00ff;
    const g = (((a & 0xff00) * j + (b & 0xff00) * k) >>> 8) & 0xff00;
    return (0xff000000 | rb | g) >>> 0;
}

/** Paints a title as a cover, with every tile in place. */
export function paintCover(title, width, height, image) {
    let rows = 1;
    let cols = 1;
    for (;; rows++) {
        cols = Math.max(Math.floor((rows * width) / height + 0.35), 1);
        if (rows * cols >= title.length) break;
    }
    const side = Math.floor(Math.min(width / cols, height / rows));
    const left = Math.floor((width - side * cols) / 2);
    const top = Math.floor((height - side * rows) / 2);
    const text = Uint8Array.from({ length: rows * cols }, (_, i) => title[i % (title.length + 1)] ?? 32);
    const paper = 0xff3d2010;
    const ink = 0xff5fe4cd;
    const angle = 0;
    const scale = 1;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let i = 0; i < text.length; i++) {
        if (text[i] === 32) continue;
        const x0 = left + (i % cols) * side;
        const y0 = top + Math.floor(i / cols) * side;
        for (let row = 0; row < side; row++) {
            const y = ((row + 0.5) / side - 0.5) / scale;
            for (let col = 0; col < side; col++) {
                const x = ((col + 0.5) / side - 0.5) / scale;
                const u = x * cos + y * sin;
                const v = y * cos - x * sin;
                const inside = Math.max(Math.abs(u), Math.abs(v)) - 0.5;
                const d = Math.max(piece(text[i], u, v), inside);
                image[(y0 + row) * width + x0 + col] = mix(paper, ink, 0.5 - d * side * scale);
            }
        }
    }
}
