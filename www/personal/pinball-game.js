/**
 * Neon Pinball — Rich Arcade Table with 2D sub-stepped physics & studio effects.
 * Layered painted playfield art, chasing arch LEDs, acrylic 3D pop bumpers,
 * tapered chrome flippers, orbit spinner, slingshots, drop target banks,
 * spring plunger with LED power gauge, ribbon trail, shockwaves & glass sheen.
 */
(function () {
    const canvas = document.getElementById('pinball-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('pinball-overlay');
    const overlayTitle = document.getElementById('pinball-overlay-title');
    const overlaySub = document.getElementById('pinball-overlay-sub');
    const startBtn = document.getElementById('pinball-start-btn');
    const scoreEl = document.getElementById('pinball-score');
    const bestEl = document.getElementById('pinball-best');
    const ballsEl = document.getElementById('pinball-balls');
    const multEl = document.getElementById('pinball-mult');

    const leftBtn = document.getElementById('pinball-left-btn');
    const rightBtn = document.getElementById('pinball-right-btn');
    const launchBtn = document.getElementById('pinball-launch-btn');

    const { Arcade } = window;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const getLang = () => (document.documentElement.lang === 'es' ? 'es' : 'en');

    const W = 380;
    const H = 560;
    const LANE_X = 342;
    const BALL_R = 8.5;
    const GRAVITY = 720;
    const MAX_SPEED = 1140;
    const SUBSTEPS = 7;

    const COPY = {
        en: {
            title: 'Neon Pinball',
            help: 'Hold Space / ↓ to launch, ← / → (or Z / M) for flippers, ↑ to nudge. Light A-B-C lanes, spin the orbit gate & clear target banks!',
            start: 'Insert Coin',
            again: 'Play Again',
            over: 'Game Over',
            score: (s, m) => `Final score: ${s} · Peak multiplier: ${m}x`,
            ballSaved: 'BALL SAVED!',
            skillShot: 'SKILL SHOT +400',
            bankBonus: 'BANK CLEAR +500',
            multUp: (m) => `MULTIPLIER ${m}x!`,
            launchHint: 'HOLD SPACE TO LAUNCH',
        },
        es: {
            title: 'Neon Pinball',
            help: 'Mantén Espacio / ↓ para lanzar, ← / → (o Z / M) para los flippers, ↑ para empujar la mesa. ¡Ilumina A-B-C, gira la ruleta y barre las dianas!',
            start: 'Jugar',
            again: 'Jugar otra vez',
            over: 'Fin de partida',
            score: (s, m) => `Puntos: ${s} · Multiplicador máx.: ${m}x`,
            ballSaved: '¡BOLA SALVADA!',
            skillShot: '¡TIRO MAESTRO +400!',
            bankBonus: '¡DIANAS +500!',
            multUp: (m) => `¡MULTIPLICADOR ${m}x!`,
            launchHint: 'MANTÉN ESPACIO PARA LANZAR',
        },
    };

    const WALLS = [
        // Outer left & bottom-left gutter
        { x1: 18, y1: 120, x2: 18, y2: 432, e: 0.65 },
        { x1: 18, y1: 432, x2: 96, y2: 486, e: 0.55 },
        { x1: 96, y1: 486, x2: 96, y2: 560, e: 0.4 },
        // Outer right (plunger lane outer wall)
        { x1: 368, y1: 120, x2: 368, y2: 534, e: 0.65 },
        { x1: 342, y1: 534, x2: 368, y2: 534, e: 0.2 },
        // Shooter lane inner wall
        { x1: LANE_X, y1: 132, x2: LANE_X, y2: 432, e: 0.65 },
        { x1: LANE_X, y1: 432, x2: 264, y2: 486, e: 0.55 },
        { x1: 264, y1: 486, x2: 264, y2: 560, e: 0.4 },

        // Left & right inlane guides
        { x1: 46, y1: 374, x2: 46, y2: 422, e: 0.55 },
        { x1: 46, y1: 422, x2: 108, y2: 464, e: 0.5 },
        { x1: 314, y1: 374, x2: 314, y2: 422, e: 0.55 },
        { x1: 314, y1: 422, x2: 252, y2: 464, e: 0.5 },

        // Upper rollover lane dividers (A | B | C)
        { x1: 132, y1: 86, x2: 132, y2: 134, e: 0.72 },
        { x1: 182, y1: 82, x2: 182, y2: 134, e: 0.72 },
        { x1: 232, y1: 86, x2: 232, y2: 134, e: 0.72 },

        // Side deflectors
        { x1: 18, y1: 222, x2: 46, y2: 262, e: 0.8 },
        { x1: 46, y1: 262, x2: 18, y2: 292, e: 0.7 },
        { x1: LANE_X, y1: 232, x2: 316, y2: 268, e: 0.8 },
        { x1: 316, y1: 268, x2: LANE_X, y2: 298, e: 0.7 },
    ];

    const ARCH_CX = 193;
    const ARCH_CY = 122;
    const ARCH_RX = 175;
    const ARCH_RY = 104;
    const ARCH_BULBS = [];
    for (let i = 0; i < 20; i++) {
        const a1 = Math.PI + (i / 20) * Math.PI;
        const a2 = Math.PI + ((i + 1) / 20) * Math.PI;
        WALLS.push({
            x1: ARCH_CX + Math.cos(a1) * ARCH_RX,
            y1: ARCH_CY + Math.sin(a1) * ARCH_RY,
            x2: ARCH_CX + Math.cos(a2) * ARCH_RX,
            y2: ARCH_CY + Math.sin(a2) * ARCH_RY,
            e: 0.78,
            arch: true,
        });
        if (i > 0 && i < 20) {
            ARCH_BULBS.push({
                x: ARCH_CX + Math.cos(a1) * (ARCH_RX - 9),
                y: ARCH_CY + Math.sin(a1) * (ARCH_RY - 9),
            });
        }
    }

    const SLINGSHOTS = [
        { x1: 72, y1: 374, x2: 112, y2: 424, nx: 0.78, ny: -0.62, side: 'left', flash: 0 },
        { x1: 72, y1: 374, x2: 72, y2: 416, e: 0.6 },
        { x1: 72, y1: 416, x2: 112, y2: 424, e: 0.6 },
        { x1: 288, y1: 374, x2: 248, y2: 424, nx: -0.78, ny: -0.62, side: 'right', flash: 0 },
        { x1: 288, y1: 374, x2: 288, y2: 416, e: 0.6 },
        { x1: 288, y1: 416, x2: 248, y2: 424, e: 0.6 },
    ];

    const BUMPERS = [
        { x: 138, y: 196, r: 22, color: '#38bdf8', hi: '#e0f2fe', rgb: '56, 189, 248', pts: 100, flash: 0, scale: 1 },
        { x: 224, y: 196, r: 22, color: '#f472b6', hi: '#fce7f3', rgb: '244, 114, 182', pts: 100, flash: 0, scale: 1 },
        { x: 181, y: 266, r: 24, color: '#a78bfa', hi: '#ede9fe', rgb: '167, 139, 250', pts: 150, flash: 0, scale: 1 },
        { x: 84, y: 156, r: 14, color: '#34d399', hi: '#d1fae5', rgb: '52, 211, 153', pts: 120, flash: 0, scale: 1 },
    ];

    const LANES = [
        { label: 'A', x: 157, y: 108, lit: false, cd: 0 },
        { label: 'B', x: 207, y: 108, lit: false, cd: 0 },
        { label: 'C', x: 257, y: 108, lit: false, cd: 0 },
    ];

    const TARGETS = [
        { bank: 'L', x: 30, y: 312, r: 9, color: '#fbbf24', hit: false, flash: 0 },
        { bank: 'L', x: 30, y: 334, r: 9, color: '#fbbf24', hit: false, flash: 0 },
        { bank: 'L', x: 30, y: 356, r: 9, color: '#fbbf24', hit: false, flash: 0 },
        { bank: 'R', x: 330, y: 312, r: 9, color: '#22d3ee', hit: false, flash: 0 },
        { bank: 'R', x: 330, y: 334, r: 9, color: '#22d3ee', hit: false, flash: 0 },
        { bank: 'R', x: 330, y: 356, r: 9, color: '#22d3ee', hit: false, flash: 0 },
    ];

    // Left orbit spinner gate
    const spinner = { x: 52, y: 196, w: 34, phase: 0, speed: 0, accum: 0, cd: 0 };

    const FLIPPER_LEN = 58;
    const FLIPPER_R = 6.5;
    const flippers = {
        left: { px: 108, py: 468, rest: 0.44, active: -0.56, angle: 0.44, omega: 0, pressed: false, dir: 1 },
        right: { px: 252, py: 468, rest: Math.PI - 0.44, active: Math.PI + 0.56, angle: Math.PI - 0.44, omega: 0, pressed: false, dir: -1 },
    };

    const state = {
        running: false,
        active: false,
        score: 0,
        best: Number(localStorage.getItem('arcade_best_pinball') || 0),
        balls: 3,
        mult: 1,
        peakMult: 1,
        combo: 0,
        comboTimer: 0,
        ballSaver: 0,
        gateClosed: false,
        inLane: true,
        plungerHeld: false,
        plungerCharge: 0,
        nudgeCd: 0,
        shake: 0,
        flash: 0,
        clock: 0,
        ball: { x: 355, y: 500, vx: 0, vy: 0 },
        trail: [],
        particles: [],
        rings: [],
        popups: [],
        view: { scale: 1, x: 0, y: 0 },
        last: 0,
        clankyHold: 0,
    };

    if (bestEl) bestEl.textContent = String(state.best);

    /* Offscreen Pre-rendered Playfield Artwork (rich layered art at 2x) --- */
    let tableArt = null;
    function paintTableArt() {
        tableArt = document.createElement('canvas');
        tableArt.width = W * 2;
        tableArt.height = H * 2;
        const g = tableArt.getContext('2d');
        g.scale(2, 2);

        // Deep layered midnight playfield with rich radial spotlighting
        const bg = g.createRadialGradient(180, 225, 22, 180, 290, 340);
        bg.addColorStop(0, '#161e35');
        bg.addColorStop(0.42, '#0e1324');
        bg.addColorStop(0.82, '#090c16');
        bg.addColorStop(1, '#05070c');
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);

        // Subtle ambient neon color pools baked into table lacquer
        const pools = [
            [138, 196, 84, 'rgba(56, 189, 248, 0.14)'],
            [224, 196, 84, 'rgba(244, 114, 182, 0.14)'],
            [181, 266, 94, 'rgba(167, 139, 250, 0.16)'],
            [180, 448, 110, 'rgba(56, 189, 248, 0.08)'],
        ];
        pools.forEach(([x, y, r, col]) => {
            const rad = g.createRadialGradient(x, y, 4, x, y, r);
            rad.addColorStop(0, col);
            rad.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = rad;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        });

        // Subtle art-deco diagonal speed stripes across playfield
        g.save();
        g.beginPath();
        g.rect(18, 20, LANE_X - 18, H - 30);
        g.clip();
        g.strokeStyle = 'rgba(255, 255, 255, 0.025)';
        g.lineWidth = 10;
        for (let i = -H; i < W + H; i += 34) {
            g.beginPath();
            g.moveTo(i, 0);
            g.lineTo(i - 160, H);
            g.stroke();
        }

        // Geometric star / cyber-circuit inlays connecting center medallion to table features
        g.strokeStyle = 'rgba(96, 165, 250, 0.14)';
        g.lineWidth = 1.25;
        const cx = 180;
        const cy = 352;
        [46, 62, 112].forEach((r, idx) => {
            g.beginPath();
            g.setLineDash(idx === 1 ? [6, 5] : []);
            g.arc(cx, cy, r, 0, Math.PI * 2);
            g.stroke();
        });
        g.setLineDash([]);

        // Radiating precision table lines
        [[138, 196], [224, 196], [181, 266], [30, 334], [330, 334], [92, 400], [268, 400]].forEach(([tx, ty]) => {
            g.beginPath();
            g.moveTo(cx, cy);
            g.lineTo(tx, ty);
            g.strokeStyle = 'rgba(148, 163, 184, 0.08)';
            g.stroke();
        });

        // Subtle engraved pinball typography & stars
        g.fillStyle = 'rgba(148, 163, 184, 0.14)';
        g.font = '800 10px "JetBrains Mono", monospace';
        g.textAlign = 'center';
        g.fillText('NEON ORBIT · SERIES 03', cx, 422);

        // Orbit & lane floor tracks
        g.strokeStyle = 'rgba(56, 189, 248, 0.12)';
        g.lineWidth = 16;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(ARCH_CX, ARCH_CY + 6, ARCH_RX - 24, Math.PI * 1.04, Math.PI * 1.94);
        g.stroke();
        g.restore();

        // Shooter lane metallic channel
        const laneGrad = g.createLinearGradient(LANE_X, 0, 368, 0);
        laneGrad.addColorStop(0, '#090c14');
        laneGrad.addColorStop(0.5, '#131929');
        laneGrad.addColorStop(1, '#090c14');
        g.fillStyle = laneGrad;
        g.fillRect(LANE_X + 1, 132, 368 - LANE_X - 2, 402);

        // Subtle drain apron artwork
        g.fillStyle = '#080b12';
        g.beginPath();
        g.moveTo(0, 434);
        g.lineTo(96, 488);
        g.lineTo(96, H);
        g.lineTo(0, H);
        g.closePath();
        g.fill();

        g.beginPath();
        g.moveTo(342, 434);
        g.lineTo(264, 488);
        g.lineTo(264, H);
        g.lineTo(342, H);
        g.closePath();
        g.fill();

        // Diagonal hazard accents on lower apron
        g.strokeStyle = 'rgba(56, 189, 248, 0.18)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(22, 466); g.lineTo(78, 502);
        g.moveTo(22, 482); g.lineTo(78, 518);
        g.moveTo(334, 466); g.lineTo(282, 502);
        g.moveTo(334, 482); g.lineTo(282, 518);
        g.stroke();

        // Metallic rivets on outer corners
        [[28, 452], [82, 540], [326, 452], [278, 540], [46, 374], [314, 374]].forEach(([rx, ry]) => {
            g.fillStyle = '#334155';
            g.beginPath(); g.arc(rx, ry, 3, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#94a3b8';
            g.beginPath(); g.arc(rx - 0.8, ry - 0.8, 1.1, 0, Math.PI * 2); g.fill();
        });
    }

    function updateHud() {
        if (scoreEl) scoreEl.textContent = String(state.score);
        if (bestEl) bestEl.textContent = String(state.best);
        if (ballsEl) ballsEl.textContent = '●'.repeat(Math.max(0, state.balls));
        if (multEl) multEl.textContent = `${state.mult}x`;
    }

    function addScore(base, x, y, color = '#f8fafc', label = null) {
        const pts = Arcade.points(Math.round(base * state.mult));
        state.score += pts;
        if (state.score > state.best && !Arcade.assisted) {
            state.best = state.score;
            try { localStorage.setItem('arcade_best_pinball', String(state.best)); } catch (_) {}
        }
        if (state.score >= 5000 || state.mult >= 4) Arcade.egg('wizard');
        if (x !== undefined) {
            state.popups.push({ text: label || `+${pts}`, x, y, vy: -44, color, life: 0.95, maxLife: 0.95 });
        }
        updateHud();
    }

    function burst(x, y, color, count = 16, speed = 165) {
        if (still.matches) return;
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = (0.35 + Math.random() * 0.85) * speed;
            state.particles.push({
                x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                color, size: 1.8 + Math.random() * 2.5, life: 0.35 + Math.random() * 0.38, maxLife: 0.73,
            });
        }
    }

    function ring(x, y, color, maxR = 48) {
        if (still.matches) return;
        state.rings.push({ x, y, r: 8, maxR, color, life: 0.4, maxLife: 0.4 });
    }

    function kickShake(amount) {
        if (!still.matches) state.shake = Math.min(0.45, Math.max(state.shake, amount));
    }

    function spawnBall(saved = false) {
        state.ball = { x: 355, y: 506, vx: 0, vy: 0 };
        state.trail = [];
        state.inLane = true;
        state.gateClosed = false;
        state.plungerCharge = 0;
        state.plungerHeld = false;
        state.ballSaver = saved ? 5 : 8;
        state.combo = 0;
        state.comboTimer = 0;
        if (!saved) {
            state.mult = 1;
            LANES.forEach((l) => { l.lit = false; });
        }
        updateHud();
    }

    function launchBall(power) {
        if (!state.inLane) return;
        const speed = 790 + power * 340 + (Math.random() - 0.5) * 35;
        state.ball.vy = -speed;
        state.ball.vx = -6;
        state.plungerCharge = 0;
        Arcade.moment('ship');
        burst(state.ball.x, state.ball.y + 8, '#38bdf8', 18, 180);
        ring(state.ball.x, state.ball.y, '#38bdf8', 38);
        kickShake(0.14);
    }

    function nudge() {
        if (!state.running || state.inLane || state.nudgeCd > 0) return;
        state.nudgeCd = 0.85;
        state.ball.vx += (Math.random() - 0.5) * 185;
        state.ball.vy -= 115;
        kickShake(0.22);
        Arcade.moment('drop');
    }

    function resetGame() {
        state.score = 0;
        state.balls = 3;
        state.mult = 1;
        state.peakMult = 1;
        state.particles = [];
        state.rings = [];
        state.popups = [];
        state.shake = 0;
        state.flash = 0;
        state.clock = 0;
        spinner.speed = 0;
        spinner.phase = 0;
        spinner.accum = 0;
        BUMPERS.forEach((b) => { b.flash = 0; b.scale = 1; });
        LANES.forEach((l) => { l.lit = false; l.cd = 0; });
        TARGETS.forEach((t) => { t.hit = false; t.flash = 0; });
        flippers.left.pressed = false;
        flippers.right.pressed = false;
        spawnBall(false);
        updateHud();
    }

    function endGame() {
        state.running = false;
        const t = COPY[getLang()];
        overlayTitle.textContent = t.over;
        overlaySub.textContent = t.score(state.score, state.peakMult);
        startBtn.textContent = t.again;
        overlay.hidden = false;
        window.dispatchEvent(new CustomEvent('arcade:over', { detail: { game: 'pinball', score: state.score } }));
    }

    function closestOnSeg(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        const t = lenSq > 0 ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq)) : 0;
        return { x: x1 + t * dx, y: y1 + t * dy, t };
    }

    function collideSegment(x1, y1, x2, y2, e = 0.65, sling = null) {
        const b = state.ball;
        const c = closestOnSeg(b.x, b.y, x1, y1, x2, y2);
        const dx = b.x - c.x;
        const dy = b.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist >= BALL_R || dist < 0.0001) return false;

        const nx = dx / dist;
        const ny = dy / dist;
        b.x = c.x + nx * (BALL_R + 0.15);
        b.y = c.y + ny * (BALL_R + 0.15);

        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
            if (sling && nx * sling.nx + ny * sling.ny > 0.35) {
                b.vx = sling.nx * 545 + (Math.random() - 0.5) * 40;
                b.vy = sling.ny * 545 - 40;
                sling.flash = 1;
                state.combo += 1;
                state.comboTimer = 2.8;
                addScore(65, c.x, c.y - 10, '#f472b6');
                burst(c.x, c.y, '#f472b6', 16, 175);
                ring(c.x, c.y, '#f472b6', 38);
                kickShake(0.15);
                Arcade.moment('hit');
            } else {
                b.vx -= (1 + e) * vn * nx;
                b.vy -= (1 + e) * vn * ny;
            }
        }
        return true;
    }

    function collideFlipper(f) {
        const b = state.ball;
        const ex = f.px + Math.cos(f.angle) * FLIPPER_LEN;
        const ey = f.py + Math.sin(f.angle) * FLIPPER_LEN;
        const c = closestOnSeg(b.x, b.y, f.px, f.py, ex, ey);
        const dx = b.x - c.x;
        const dy = b.y - c.y;
        const dist = Math.hypot(dx, dy);
        const minDist = BALL_R + FLIPPER_R;
        if (dist >= minDist || dist < 0.0001) return;

        const nx = dx / dist;
        const ny = dy / dist;
        b.x = c.x + nx * (minDist + 0.25);
        b.y = c.y + ny * (minDist + 0.25);

        const arm = c.t * FLIPPER_LEN;
        const surfVx = -Math.sin(f.angle) * f.omega * arm;
        const surfVy = Math.cos(f.angle) * f.omega * arm;

        const rvx = b.vx - surfVx;
        const rvy = b.vy - surfVy;
        const rvn = rvx * nx + rvy * ny;

        if (rvn < 0) {
            const bounce = Math.abs(f.omega) > 2 ? 0.72 : 0.42;
            b.vx -= (1 + bounce) * rvn * nx;
            b.vy -= (1 + bounce) * rvn * ny;
            if (Math.abs(f.omega) > 3 && ny < 0.1) {
                const boost = 245 + c.t * 325;
                b.vx += nx * boost * 0.55;
                b.vy -= boost * 0.92;
                burst(c.x, c.y, '#60a5fa', 10, 130);
                Arcade.moment('flip');
            }
        }
    }

    function stepPhysics(dt) {
        const b = state.ball;
        const subDt = dt / SUBSTEPS;

        for (let s = 0; s < SUBSTEPS; s++) {
            for (const f of [flippers.left, flippers.right]) {
                const target = f.pressed ? f.active : f.rest;
                const diff = target - f.angle;
                const speed = f.pressed ? 24 : 15;
                const prev = f.angle;
                if (Math.abs(diff) <= speed * subDt) f.angle = target;
                else f.angle += Math.sign(diff) * speed * subDt;
                f.omega = (f.angle - prev) / Math.max(subDt, 0.0001);
            }

            if (state.inLane && b.x > LANE_X && b.y >= 505 && Math.abs(b.vy) < 40) {
                b.x = 355;
                b.y = 506 + state.plungerCharge * 18;
                b.vx = 0;
                b.vy = 0;
                continue;
            }

            b.vy += GRAVITY * subDt;
            b.vx *= 1 - 0.06 * subDt;
            b.vy *= 1 - 0.06 * subDt;

            const spd = Math.hypot(b.vx, b.vy);
            if (spd > MAX_SPEED) {
                const k = MAX_SPEED / spd;
                b.vx *= k;
                b.vy *= k;
            }

            b.x += b.vx * subDt;
            b.y += b.vy * subDt;

            if (state.inLane && b.x < LANE_X - BALL_R - 4) {
                state.inLane = false;
                state.gateClosed = true;
            }
            if (state.gateClosed) collideSegment(LANE_X, 34, LANE_X, 134, 0.7);

            for (const w of WALLS) collideSegment(w.x1, w.y1, w.x2, w.y2, w.e);
            for (const sl of SLINGSHOTS) collideSegment(sl.x1, sl.y1, sl.x2, sl.y2, sl.e || 0.7, sl.side ? sl : null);

            // Orbit Spinner Gate trigger
            if (spinner.cd <= 0 && Math.abs(b.x - spinner.x) < 18 && Math.abs(b.y - spinner.y) < 10 && Math.abs(b.vy) > 90) {
                spinner.cd = 0.35;
                spinner.speed = Math.min(34, spinner.speed + Math.abs(b.vy) * 0.045);
                burst(spinner.x, spinner.y, '#38bdf8', 10, 130);
                Arcade.moment('flip');
            }

            // Pop Bumpers
            for (const bm of BUMPERS) {
                const dx = b.x - bm.x;
                const dy = b.y - bm.y;
                const dist = Math.hypot(dx, dy);
                const minDist = bm.r + BALL_R;
                if (dist < minDist && dist > 0.0001) {
                    const nx = dx / dist;
                    const ny = dy / dist;
                    b.x = bm.x + nx * (minDist + 0.5);
                    b.y = bm.y + ny * (minDist + 0.5);
                    const kick = Math.max(435, Math.hypot(b.vx, b.vy) * 1.12);
                    b.vx = nx * kick;
                    b.vy = ny * kick;
                    bm.flash = 1;
                    bm.scale = 1.28;
                    state.combo += 1;
                    state.comboTimer = 3.2;
                    const bonus = bm.pts + Math.min(state.combo, 8) * 15;
                    addScore(bonus, bm.x, bm.y - bm.r - 4, bm.color);
                    burst(bm.x + nx * bm.r, bm.y + ny * bm.r, bm.color, 20, 220);
                    ring(bm.x, bm.y, bm.color, bm.r * 2.8);
                    kickShake(0.18);
                    Arcade.moment('hit');
                }
            }

            // Drop Targets
            for (const tg of TARGETS) {
                const dx = b.x - tg.x;
                const dy = b.y - tg.y;
                const dist = Math.hypot(dx, dy);
                const minDist = tg.r + BALL_R;
                if (dist < minDist && dist > 0.0001) {
                    const nx = dx / dist;
                    const ny = dy / dist;
                    b.x = tg.x + nx * (minDist + 0.4);
                    b.y = tg.y + ny * (minDist + 0.4);
                    const vn = b.vx * nx + b.vy * ny;
                    if (vn < 0) {
                        b.vx -= 1.8 * vn * nx;
                        b.vy -= 1.8 * vn * ny;
                    }
                    if (!tg.hit) {
                        tg.hit = true;
                        tg.flash = 1;
                        addScore(125, tg.x + (tg.bank === 'L' ? 28 : -28), tg.y, tg.color);
                        burst(tg.x, tg.y, tg.color, 14, 160);
                        ring(tg.x, tg.y, tg.color, 36);
                        Arcade.moment('right');
                        const bank = TARGETS.filter((item) => item.bank === tg.bank);
                        if (bank.every((item) => item.hit)) {
                            bank.forEach((item) => { item.hit = false; item.flash = 1; });
                            state.ballSaver = Math.max(state.ballSaver, 6);
                            state.flash = 0.45;
                            addScore(500, W * 0.47, 320, '#facc15', COPY[getLang()].bankBonus);
                            burst(W * 0.47, 320, '#facc15', 28, 240);
                            Arcade.moment('power');
                        }
                    }
                }
            }

            // Top Rollover Lanes (A / B / C)
            for (const lane of LANES) {
                if (lane.cd <= 0 && Math.abs(b.x - lane.x) < 16 && Math.abs(b.y - lane.y) < 16) {
                    lane.cd = 0.65;
                    const wasFresh = state.ballSaver > 6 && !lane.lit;
                    lane.lit = true;
                    addScore(wasFresh ? 400 : 120, lane.x, lane.y - 12, '#34d399', wasFresh ? COPY[getLang()].skillShot : null);
                    burst(lane.x, lane.y, '#34d399', 14, 140);
                    Arcade.moment('flip');
                    if (LANES.every((l) => l.lit)) {
                        LANES.forEach((l) => { l.lit = false; });
                        state.mult = Math.min(8, state.mult + 1);
                        state.peakMult = Math.max(state.peakMult, state.mult);
                        state.flash = 0.55;
                        addScore(350, W * 0.47, 155, '#38bdf8', COPY[getLang()].multUp(state.mult));
                        burst(W * 0.47, 155, '#38bdf8', 30, 250);
                        Arcade.moment('line');
                    }
                }
            }

            collideFlipper(flippers.left);
            collideFlipper(flippers.right);
        }

        if (b.y > H + 18) {
            if (state.ballSaver > 0 || Arcade.absorb()) {
                state.ballSaver = 0;
                state.popups.push({ text: COPY[getLang()].ballSaved, x: W * 0.47, y: 410, vy: -32, color: '#34d399', life: 1.2, maxLife: 1.2 });
                burst(W * 0.47, 460, '#34d399', 22, 180);
                Arcade.moment('power');
                spawnBall(true);
                launchBall(0.88);
            } else {
                state.balls -= 1;
                kickShake(0.32);
                Arcade.moment('hurt');
                updateHud();
                if (state.balls > 0) spawnBall(false);
                else endGame();
            }
        }
    }

    function autopilot(dt) {
        const b = state.ball;
        if (state.inLane) {
            state.plungerHeld = true;
            state.clankyHold += dt;
            if (state.clankyHold > 0.65) {
                state.plungerHeld = false;
                state.clankyHold = 0;
                launchBall(0.84 + Math.random() * 0.16);
            }
            return;
        }
        flippers.left.pressed = b.y > 426 && b.y < 504 && b.x > 86 && b.x < 182 && b.vy > -40;
        flippers.right.pressed = b.y > 426 && b.y < 504 && b.x >= 178 && b.x < 276 && b.vy > -40;
    }

    function update(dt) {
        state.clock += dt;
        state.shake = Math.max(0, state.shake - dt);
        state.flash = Math.max(0, state.flash - dt);
        state.nudgeCd = Math.max(0, state.nudgeCd - dt);
        if (!state.inLane && state.ballSaver > 0) state.ballSaver = Math.max(0, state.ballSaver - dt);
        if (state.comboTimer > 0 && (state.comboTimer -= dt) <= 0) state.combo = 0;

        if (state.inLane && state.plungerHeld) {
            state.plungerCharge = Math.min(1, state.plungerCharge + dt * 1.35);
        }

        // Spinner decay & tick scoring
        if (spinner.cd > 0) spinner.cd = Math.max(0, spinner.cd - dt);
        if (spinner.speed > 0.2) {
            const delta = spinner.speed * dt;
            spinner.phase += delta;
            spinner.accum += delta;
            spinner.speed *= Math.max(0, 1 - dt * 1.6);
            if (spinner.accum >= Math.PI) {
                spinner.accum -= Math.PI;
                addScore(35, spinner.x + 12, spinner.y - 10, '#38bdf8');
                Arcade.moment('flip');
            }
        } else {
            spinner.speed = 0;
        }

        BUMPERS.forEach((bm) => {
            bm.flash = Math.max(0, bm.flash - dt * 3.2);
            bm.scale += (1 - bm.scale) * Math.min(1, dt * 16);
        });
        SLINGSHOTS.forEach((sl) => { if (sl.flash) sl.flash = Math.max(0, sl.flash - dt * 4); });
        LANES.forEach((l) => { if (l.cd > 0) l.cd = Math.max(0, l.cd - dt); });
        TARGETS.forEach((t) => { if (t.flash) t.flash = Math.max(0, t.flash - dt * 3.5); });

        stepPhysics(dt);

        if (!still.matches && Math.hypot(state.ball.vx, state.ball.vy) > 45) {
            state.trail.push({ x: state.ball.x, y: state.ball.y });
            if (state.trail.length > 20) state.trail.shift();
        } else if (state.trail.length) {
            state.trail.shift();
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
            const p = state.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 320 * dt;
            p.life -= dt;
            if (p.life <= 0) state.particles.splice(i, 1);
        }
        for (let i = state.rings.length - 1; i >= 0; i--) {
            const r = state.rings[i];
            r.life -= dt;
            r.r = 10 + (1 - r.life / r.maxLife) * r.maxR;
            if (r.life <= 0) state.rings.splice(i, 1);
        }
        for (let i = state.popups.length - 1; i >= 0; i--) {
            const p = state.popups[i];
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) state.popups.splice(i, 1);
        }
    }

    const locate = ({ x, y }) => {
        const rect = canvas.getBoundingClientRect();
        const ratio = rect.width / canvas.width;
        return {
            x: rect.left + (state.view.x + x * state.view.scale) * ratio,
            y: rect.top + (state.view.y + y * state.view.scale) * ratio,
        };
    };

    // Tapered classic pinball bat with shadow, neon rubber band & brushed chrome body
    function drawFlipper(f) {
        const ex = f.px + Math.cos(f.angle) * FLIPPER_LEN;
        const ey = f.py + Math.sin(f.angle) * FLIPPER_LEN;
        const baseR = FLIPPER_R + 2;
        const tipR = FLIPPER_R - 1.5;

        ctx.save();
        ctx.translate(f.px, f.py);
        ctx.rotate(f.angle);

        // Drop shadow on playfield
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.arc(0, 4, baseR + 1, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(FLIPPER_LEN, 4, tipR + 1, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();

        // Outer neon rubber rim
        ctx.fillStyle = f.pressed ? '#38bdf8' : '#2563eb';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = f.pressed ? 16 : 6;
        ctx.beginPath();
        ctx.arc(0, 0, baseR + 1.4, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(FLIPPER_LEN, 0, tipR + 1.2, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        // Inner brushed white/silver bat
        const batGrad = ctx.createLinearGradient(0, -baseR, FLIPPER_LEN, baseR);
        batGrad.addColorStop(0, '#ffffff');
        batGrad.addColorStop(0.55, '#cbd5e1');
        batGrad.addColorStop(1, '#94a3b8');
        ctx.fillStyle = batGrad;
        ctx.beginPath();
        ctx.arc(0, 0, baseR - 1.4, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(FLIPPER_LEN, 0, tipR - 1.2, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();

        // Center groove & pivot screw
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(FLIPPER_LEN - 6, 0);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawChevron(x, y, angle, lit, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillStyle = lit ? color : 'rgba(148, 163, 184, 0.14)';
        if (lit) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(6, 5);
        ctx.lineTo(0, 2);
        ctx.lineTo(-6, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function draw() {
        if (!tableArt) paintTableArt();

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = '#04060b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.setTransform(state.view.scale, 0, 0, state.view.scale, state.view.x, state.view.y);
        ctx.save();
        if (state.shake > 0) {
            ctx.translate(
                Math.sin(state.clock * 90) * 6 * state.shake,
                Math.cos(state.clock * 75) * 5 * state.shake,
            );
        }

        // Baked rich playfield art
        ctx.drawImage(tableArt, 0, 0, W, H);

        // Animated chasing arch LED bulbs
        const chaseStep = Math.floor(state.clock * (5 + state.mult * 1.5));
        ARCH_BULBS.forEach((bulb, i) => {
            const on = (i + chaseStep) % 3 === 0;
            if (on) Arcade.glow(ctx, state.mult >= 3 ? '244, 114, 182' : '56, 189, 248', bulb.x, bulb.y, 11, 0.65);
            ctx.fillStyle = on ? (state.mult >= 3 ? '#fbcfe8' : '#bae6fd') : 'rgba(148, 163, 184, 0.2)';
            ctx.beginPath();
            ctx.arc(bulb.x, bulb.y, on ? 2.8 : 2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Chasing floor chevrons leading up left & right orbits
        const chevIdx = Math.floor(state.clock * 4) % 3;
        [0, 1, 2].forEach((i) => {
            drawChevron(54, 248 - i * 16, 0, chevIdx === i, '#38bdf8');
            drawChevron(308, 248 - i * 16, 0, chevIdx === i, '#f472b6');
        });

        // Center multiplier LED medallion
        const cx = 180;
        const cy = 352;
        ctx.save();
        const activeMult = state.mult > 1;
        if (activeMult) Arcade.glow(ctx, '56, 189, 248', cx, cy, 56, 0.22 + Math.sin(state.clock * 6) * 0.08);
        ctx.fillStyle = activeMult ? 'rgba(14, 165, 233, 0.14)' : 'rgba(15, 23, 42, 0.65)';
        ctx.strokeStyle = activeMult ? '#38bdf8' : 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Combo progress arc around medallion
        if (state.combo > 0 && state.comboTimer > 0) {
            ctx.strokeStyle = '#f472b6';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(cx, cy, 39, -Math.PI / 2, -Math.PI / 2 + (state.comboTimer / 3.2) * Math.PI * 2);
            ctx.stroke();
        }

        ctx.font = '800 22px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = activeMult ? '#7dd3fc' : 'rgba(255, 255, 255, 0.28)';
        ctx.fillText(`${state.mult}X`, cx, cy - 3);
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.fillStyle = state.combo > 1 ? '#f472b6' : 'rgba(148, 163, 184, 0.45)';
        ctx.fillText(state.combo > 1 ? `COMBO ${state.combo}` : 'BONUS', cx, cy + 15);

        // Illuminated Ball Saver triangle between flippers
        if (state.ballSaver > 0) {
            const pulse = 0.5 + Math.sin(state.clock * 12) * 0.5;
            Arcade.glow(ctx, '52, 211, 153', cx, 448, 28, 0.35 * pulse);
            ctx.fillStyle = `rgba(52, 211, 153, ${0.25 + pulse * 0.55})`;
            ctx.strokeStyle = '#6ee7b7';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cx, 434);
            ctx.lineTo(cx + 16, 460);
            ctx.lineTo(cx - 16, 460);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ecfdf5';
            ctx.font = '700 7.5px "JetBrains Mono", monospace';
            ctx.fillText('SAVE', cx, 453);
        }
        ctx.restore();

        // Orbit Spinner Gate
        ctx.save();
        const spinH = Math.max(2, Math.abs(Math.cos(spinner.phase)) * 10);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(spinner.x - spinner.w / 2, spinner.y);
        ctx.lineTo(spinner.x + spinner.w / 2, spinner.y);
        ctx.stroke();
        ctx.fillStyle = spinner.speed > 1 ? '#38bdf8' : '#cbd5e1';
        ctx.fillRect(spinner.x - 11, spinner.y - spinH / 2, 22, spinH);
        ctx.restore();

        // Rollover lanes A / B / C
        LANES.forEach((lane) => {
            ctx.save();
            if (lane.lit) Arcade.glow(ctx, '52, 211, 153', lane.x, lane.y, 26, 0.65);
            ctx.fillStyle = lane.lit ? '#10b981' : '#111827';
            ctx.strokeStyle = lane.lit ? '#a7f3d0' : 'rgba(255, 255, 255, 0.22)';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(lane.x, lane.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = lane.lit ? '#022c22' : '#94a3b8';
            ctx.font = '800 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(lane.label, lane.x, lane.y + 0.5);
            ctx.restore();
        });

        // Metallic Chrome Guide Rails with double-pass specular highlight
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        WALLS.forEach((w) => { ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); });
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        WALLS.forEach((w) => { ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); });
        ctx.stroke();

        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        WALLS.forEach((w) => { ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); });
        ctx.stroke();
        ctx.restore();

        // One-way gate indicator
        if (state.gateClosed) {
            ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(LANE_X, 34);
            ctx.lineTo(LANE_X, 132);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Slingshots with inner acrylic glow
        [0, 3].forEach((idx) => {
            const s = SLINGSHOTS[idx];
            const b1 = SLINGSHOTS[idx + 1];
            ctx.save();
            if (s.flash > 0) Arcade.glow(ctx, '244, 114, 182', (s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2, 42, s.flash * 0.7);
            const grad = ctx.createLinearGradient(s.x1, s.y1, s.x2, s.y2);
            grad.addColorStop(0, s.flash > 0 ? '#fbcfe8' : 'rgba(244, 114, 182, 0.28)');
            grad.addColorStop(1, 'rgba(139, 92, 246, 0.16)');
            ctx.fillStyle = grad;
            ctx.strokeStyle = s.flash > 0 ? '#ffffff' : '#f472b6';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(s.x1, s.y1);
            ctx.lineTo(s.x2, s.y2);
            ctx.lineTo(b1.x2, b1.y2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        });

        // Drop Targets (3D neon discs)
        TARGETS.forEach((tg) => {
            ctx.save();
            const lit = tg.hit || tg.flash > 0;
            if (lit) Arcade.glow(ctx, tg.bank === 'L' ? '251, 191, 36' : '34, 211, 238', tg.x, tg.y, 22, 0.6);
            ctx.fillStyle = tg.hit ? tg.color : '#111827';
            ctx.strokeStyle = tg.color;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.beginPath();
            ctx.arc(tg.x - 2.5, tg.y - 2.5, 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // 3D Acrylic Pop Bumpers
        BUMPERS.forEach((bm) => {
            ctx.save();
            const r = bm.r * bm.scale;
            Arcade.glow(ctx, bm.rgb, bm.x, bm.y, r * (2.3 + bm.flash * 1.1), 0.36 + bm.flash * 0.6);

            // Drop shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.beginPath();
            ctx.arc(bm.x, bm.y + 4, r, 0, Math.PI * 2);
            ctx.fill();

            // Outer translucent acrylic skirt
            const dome = ctx.createRadialGradient(bm.x - r * 0.3, bm.y - r * 0.3, r * 0.1, bm.x, bm.y, r);
            dome.addColorStop(0, bm.flash > 0.2 ? '#ffffff' : bm.hi);
            dome.addColorStop(0.45, bm.color);
            dome.addColorStop(1, '#0f172a');
            ctx.fillStyle = dome;
            ctx.strokeStyle = bm.flash > 0.2 ? '#ffffff' : bm.hi;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(bm.x, bm.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Inner chrome ring & dark cap
            ctx.fillStyle = bm.flash > 0.2 ? '#ffffff' : '#0f172a';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(bm.x, bm.y, r * 0.64, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Score text on bumper cap
            ctx.fillStyle = bm.flash > 0.2 ? '#0a0b0d' : bm.hi;
            ctx.font = '800 9.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(bm.pts), bm.x, bm.y + 0.5);
            ctx.restore();
        });

        // Spring Plunger & Graduated LED Power Meter
        const plungerTop = 515 + state.plungerCharge * 18;
        ctx.save();
        for (let i = 0; i < 6; i++) {
            const lit = state.plungerCharge > i / 6;
            const segColor = i < 2 ? '#34d399' : i < 4 ? '#fbbf24' : '#f43f5e';
            ctx.fillStyle = lit ? segColor : 'rgba(255, 255, 255, 0.08)';
            ctx.fillRect(334, 520 - i * 8, 5, 5);
        }
        ctx.strokeStyle = state.plungerCharge > 0.7 ? '#f43f5e' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const coils = 6;
        for (let i = 0; i <= coils; i++) {
            const cySpring = plungerTop + ((534 - plungerTop) * i) / coils;
            const cxSpring = 355 + (i % 2 ? -6 : 6);
            ctx[i ? 'lineTo' : 'moveTo'](cxSpring, cySpring);
        }
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(346, plungerTop - 3, 18, 4);
        ctx.restore();

        if (state.running && state.inLane && state.plungerCharge === 0) {
            const blink = 0.45 + Math.sin(state.clock * 6) * 0.45;
            ctx.fillStyle = `rgba(148, 163, 184, ${blink})`;
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(COPY[getLang()].launchHint, 180, 405);
        }

        // Flippers
        drawFlipper(flippers.left);
        drawFlipper(flippers.right);

        // Shockwave rings, Smooth Glowing Comet Ribbon & Sparks
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        state.rings.forEach((r) => {
            ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.8;
            ctx.strokeStyle = r.color;
            ctx.lineWidth = 2.8 * (r.life / r.maxLife);
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.stroke();
        });

        const trailRgb = Arcade.left('double') ? '251, 191, 36' : Arcade.left('slow') ? '120, 205, 255' : '56, 189, 248';
        if (state.trail.length > 2) {
            ctx.lineCap = 'round';
            for (let i = 1; i < state.trail.length; i++) {
                const k = i / state.trail.length;
                ctx.globalAlpha = k * 0.45;
                ctx.strokeStyle = `rgb(${trailRgb})`;
                ctx.lineWidth = BALL_R * 1.45 * k;
                ctx.beginPath();
                ctx.moveTo(state.trail[i - 1].x, state.trail[i - 1].y);
                ctx.lineTo(state.trail[i].x, state.trail[i].y);
                ctx.stroke();
            }
        }

        state.particles.forEach((p) => {
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        });
        ctx.restore();

        // Chrome Steel Pinball with Contact Shadow
        const b = state.ball;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.arc(b.x + 2.5, b.y + 4, BALL_R * 0.95, 0, Math.PI * 2);
        ctx.fill();

        Arcade.glow(ctx, trailRgb, b.x, b.y, 20, 0.44);
        const ballGrad = ctx.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, BALL_R);
        ballGrad.addColorStop(0, '#ffffff');
        ballGrad.addColorStop(0.35, '#e2e8f0');
        ballGrad.addColorStop(0.75, '#64748b');
        ballGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = ballGrad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
        ctx.fill();

        if (state.running) {
            Arcade.aura(ctx, { x: b.x, y: b.y, r: BALL_R * 2 });
            Arcade.locate = locate;
        }

        // Subtle diagonal cabinet glass reflection sheen
        const glass = ctx.createLinearGradient(0, 0, W, H * 0.65);
        glass.addColorStop(0, 'rgba(255, 255, 255, 0.045)');
        glass.addColorStop(0.32, 'rgba(255, 255, 255, 0.01)');
        glass.addColorStop(0.36, 'rgba(255, 255, 255, 0)');
        glass.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glass;
        ctx.fillRect(0, 0, W, H);

        if (state.flash > 0) {
            ctx.fillStyle = `rgba(56, 189, 248, ${state.flash * 0.22})`;
            ctx.fillRect(0, 0, W, H);
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        state.popups.forEach((p) => {
            ctx.globalAlpha = Math.min(1, (p.life / p.maxLife) * 1.4);
            ctx.font = '800 12px "JetBrains Mono", monospace';
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, p.x, p.y);
        });
        ctx.globalAlpha = 1;

        ctx.restore();
    }

    function loop(now) {
        if (!state.running) {
            draw();
            return;
        }
        const dt = Math.max(0, Math.min(0.035, (now - state.last) / 1000));
        state.last = now;
        if (Arcade.pilot === 'pinball') autopilot(dt);
        update(dt * Arcade.speed());
        draw();
        if (state.running) requestAnimationFrame(loop);
    }

    function resize() {
        const { clientWidth: width, clientHeight: height } = canvas.parentElement;
        if (!width || !height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        const scale = Math.min(width / W, height / H) * dpr;
        state.view = { scale, x: (canvas.width - W * scale) / 2, y: (canvas.height - H * scale) / 2 };
        draw();
    }

    function startGame() {
        window.dispatchEvent(new CustomEvent('arcade:focus', { detail: 'pinball' }));
        resetGame();
        state.running = true;
        state.active = true;
        overlay.hidden = true;
        canvas.focus({ preventScroll: true });
        state.last = performance.now();
        requestAnimationFrame(loop);
    }

    function syncCopy() {
        if (state.running) return;
        const t = COPY[getLang()];
        overlayTitle.textContent = t.title;
        overlaySub.textContent = t.help;
        startBtn.textContent = t.start;
    }

    window.addEventListener('keydown', (e) => {
        if (!state.running || !state.active) return;
        if (e.target instanceof Element && e.target.closest('a, button, input')) return;
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a' || k === 'z') {
            e.preventDefault();
            if (!flippers.left.pressed) Arcade.moment('flip');
            flippers.left.pressed = true;
        } else if (k === 'arrowright' || k === 'd' || k === 'm' || k === '/') {
            e.preventDefault();
            if (!flippers.right.pressed) Arcade.moment('flip');
            flippers.right.pressed = true;
        } else if (e.code === 'Space' || k === 'arrowdown' || k === 's') {
            e.preventDefault();
            if (state.inLane) state.plungerHeld = true;
        } else if (k === 'arrowup' || k === 'w') {
            e.preventDefault();
            nudge();
        }
    });

    window.addEventListener('keyup', (e) => {
        if (!state.running || !state.active) return;
        const k = e.key.toLowerCase();
        if (k === 'arrowleft' || k === 'a' || k === 'z') flippers.left.pressed = false;
        else if (k === 'arrowright' || k === 'd' || k === 'm' || k === '/') flippers.right.pressed = false;
        else if ((e.code === 'Space' || k === 'arrowdown' || k === 's') && state.plungerHeld) {
            state.plungerHeld = false;
            launchBall(Math.max(0.45, state.plungerCharge));
        }
    });

    const bindHold = (btn, onDown, onUp) => {
        if (!btn) return;
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); onDown(); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, onUp));
    };
    bindHold(leftBtn, () => { flippers.left.pressed = true; Arcade.moment('flip'); }, () => { flippers.left.pressed = false; });
    bindHold(rightBtn, () => { flippers.right.pressed = true; Arcade.moment('flip'); }, () => { flippers.right.pressed = false; });
    bindHold(
        launchBtn,
        () => { if (state.inLane) state.plungerHeld = true; else nudge(); },
        () => { if (state.plungerHeld) { state.plungerHeld = false; launchBall(Math.max(0.55, state.plungerCharge)); } },
    );

    canvas.addEventListener('pointerdown', (e) => {
        if (!state.running) return;
        const rect = canvas.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        if (state.inLane && relX > 0.72) state.plungerHeld = true;
        else if (relX < 0.5) { flippers.left.pressed = true; Arcade.moment('flip'); }
        else { flippers.right.pressed = true; Arcade.moment('flip'); }
    });
    ['pointerup', 'pointercancel'].forEach((ev) => canvas.addEventListener(ev, () => {
        flippers.left.pressed = false;
        flippers.right.pressed = false;
        if (state.plungerHeld) {
            state.plungerHeld = false;
            launchBall(Math.max(0.55, state.plungerCharge));
        }
    }));

    startBtn.addEventListener('click', startGame);

    window.addEventListener('arcade:focus', (e) => {
        if (e.detail === 'pinball') {
            state.active = true;
            resize();
        } else {
            state.active = false;
            if (state.running) {
                state.running = false;
                overlay.hidden = false;
            }
        }
    });

    new MutationObserver(syncCopy).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    new ResizeObserver(resize).observe(canvas.parentElement);
    resetGame();
    syncCopy();
    resize();
})();
