/**
 * Classic Tetris — Arcade Mini-Game
 * 10x20 retro tetrominoes, ghost piece, next preview, hard drop,
 * particle effects, and score milestones.
 */
(function () {
    const canvas = document.getElementById('tetris-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('tetris-start-btn');
    const overlay = document.getElementById('tetris-overlay');
    const overlayTitle = document.getElementById('tetris-overlay-title');
    const overlaySub = document.getElementById('tetris-overlay-sub');
    const scoreEl = document.getElementById('tetris-score');
    const bestEl = document.getElementById('tetris-best');
    const linesEl = document.getElementById('tetris-lines');
    const levelEl = document.getElementById('tetris-level');
    const toastEl = document.getElementById('tetris-egg-toast');
    const cabinetEl = document.getElementById('tetris-cabinet');

    const leftBtn = document.getElementById('tetris-left-btn');
    const rightBtn = document.getElementById('tetris-right-btn');
    const rotateBtn = document.getElementById('tetris-rotate-btn');
    const dropBtn = document.getElementById('tetris-drop-btn');

    const COLS = 10;
    const ROWS = 20;

    const SHAPES = [
        { id: 'I', color: '#22d3ee', hi: '#a5f3fc', matrix: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]] },
        { id: 'O', color: '#facc15', hi: '#fef08a', matrix: [[1, 1], [1, 1]] },
        { id: 'T', color: '#a855f7', hi: '#e9d5ff', matrix: [[0, 1, 0], [1, 1, 1], [0, 0, 0]] },
        { id: 'S', color: '#10b981', hi: '#a7f3d0', matrix: [[0, 1, 1], [1, 1, 0], [0, 0, 0]] },
        { id: 'Z', color: '#f43f5e', hi: '#fda4af', matrix: [[1, 1, 0], [0, 1, 1], [0, 0, 0]] },
        { id: 'J', color: '#3b82f6', hi: '#bfdbfe', matrix: [[1, 0, 0], [1, 1, 1], [0, 0, 0]] },
        { id: 'L', color: '#f97316', hi: '#fed7aa', matrix: [[0, 0, 1], [1, 1, 1], [0, 0, 0]] },
    ];

    const MILESTONES = [
        { id: 'm1', threshold: 200, en: '★ NICE STACK · 200+ pts', es: '★ BUEN RITMO · 200+ pts', effect: 'egg-overdrive' },
        { id: 'm2', threshold: 600, en: '🔥 ON FIRE · 600+ pts!', es: '🔥 EN RACHA · ¡600+ pts!', effect: 'egg-gold' },
        { id: 'leet', threshold: 1337, en: '👑 1337 GRANDMASTER · Rainbow Glow!', es: '👑 1337 MAESTRO · ¡Brillo Arcoíris!', effect: 'egg-leet' },
    ];

    const COPY = {
        en: {
            readyTitle: 'Tetris',
            readySub: 'Stack blocks and clear lines! Move ← →, rotate ↑, soft drop ↓, hard drop Space.',
            start: 'Play Tetris',
            restart: 'Play Again',
            overTitle: 'Game Over',
            overSub: (score, lines, level) => `Score: ${score} · Lines: ${lines} · Level: ${level}`,
            tetrisClear: '⚡ TETRIS! (+800)',
        },
        es: {
            readyTitle: 'Tetris',
            readySub: '¡Encaja piezas y completa líneas! Mueve ← →, gira ↑, baja ↓, caída rápida Espacio.',
            start: 'Jugar Tetris',
            restart: 'Jugar de nuevo',
            overTitle: 'Fin de partida',
            overSub: (score, lines, level) => `Puntos: ${score} · Líneas: ${lines} · Nivel: ${level}`,
            tetrisClear: '⚡ ¡TETRIS! (+800)',
        },
    };

    const getLang = () => (document.documentElement.getAttribute('lang') === 'es' ? 'es' : 'en');

    const state = {
        running: false,
        active: false,
        score: 0,
        best: Number(localStorage.getItem('retro_tetris_best') || 0),
        lines: 0,
        level: 1,
        board: [],
        current: null,
        next: null,
        dropTimer: 0,
        lastTime: 0,
        width: 340,
        height: 430,
        dpr: 1,
        unlocked: new Set(),
        toastTimer: null,
        flashTimer: 0,
        particles: [],
        beams: [],
    };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (bestEl) bestEl.textContent = String(state.best);

    function emptyBoard() {
        return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    }

    function randomPiece() {
        const s = SHAPES[Math.floor(Math.random() * SHAPES.length)];
        return {
            id: s.id,
            color: s.color,
            hi: s.hi,
            matrix: s.matrix.map((r) => [...r]),
            x: Math.floor((COLS - s.matrix[0].length) / 2),
            y: 0,
        };
    }

    function rotateMatrix(m) {
        const N = m.length;
        return m.map((row, r) => row.map((_, c) => m[N - 1 - c][r]));
    }

    function collides(piece, dx = 0, dy = 0, testMatrix = piece.matrix) {
        for (let r = 0; r < testMatrix.length; r++) {
            for (let c = 0; c < testMatrix[r].length; c++) {
                if (!testMatrix[r][c]) continue;
                const nx = piece.x + c + dx;
                const ny = piece.y + r + dy;
                if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
                if (ny >= 0 && state.board[ny][nx]) return true;
            }
        }
        return false;
    }

    function showToast(msg) {
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.add('is-visible');
        if (state.toastTimer) clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(() => {
            toastEl.classList.remove('is-visible');
        }, 2800);
    }

    function checkMilestones() {
        const lang = getLang();
        for (const m of MILESTONES) {
            if (state.score >= m.threshold && !state.unlocked.has(m.id)) {
                state.unlocked.add(m.id);
                showToast(m[lang]);
                state.flashTimer = 0.4;
                if (cabinetEl) cabinetEl.classList.add(m.effect);
                spawnCelebration();
                if (m.id === 'leet') window.Arcade.egg('leet');
            }
        }
    }

    function spawnCelebration() {
        const colors = ['#22d3ee', '#60a5fa', '#facc15', '#a855f7', '#fb7185'];
        for (let i = 0; i < 24; i++) {
            state.particles.push({
                x: state.width * 0.5 + (Math.random() - 0.5) * 140,
                y: state.height * 0.35 + (Math.random() - 0.5) * 60,
                vx: (Math.random() - 0.5) * 190,
                vy: -60 - Math.random() * 115,
                life: 0.7 + Math.random() * 0.4,
                maxLife: 1.1,
                size: 3 + Math.random() * 2.5,
                color: colors[i % colors.length],
            });
        }
    }

    function addScore(pts) {
        state.score += window.Arcade.points(pts);
        if (state.score > state.best && !window.Arcade.assisted) {
            state.best = state.score;
            localStorage.setItem('retro_tetris_best', String(state.best));
        }
        checkMilestones();
        updateHud();
    }

    function updateHud() {
        if (scoreEl) scoreEl.textContent = String(state.score);
        if (bestEl) bestEl.textContent = String(state.best);
        if (linesEl) linesEl.textContent = String(state.lines);
        if (levelEl) levelEl.textContent = String(state.level);
    }

    function mergePiece() {
        const p = state.current;
        for (let r = 0; r < p.matrix.length; r++) {
            for (let c = 0; c < p.matrix[r].length; c++) {
                if (!p.matrix[r][c]) continue;
                const ny = p.y + r;
                const nx = p.x + c;
                if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
                    state.board[ny][nx] = { color: p.color, hi: p.hi };
                }
            }
        }

        let cleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (state.board[r].every((cell) => cell !== null)) {
                if (!still.matches) state.beams.push({ row: r - cleared, at: performance.now(), length: 380 });
                state.board.splice(r, 1);
                state.board.unshift(Array(COLS).fill(null));
                cleared++;
                r++;
            }
        }

        window.Arcade.moment(cleared ? 'line' : 'drop');
        if (cleared > 0) {
            state.lines += cleared;
            state.level = 1 + Math.floor(state.lines / 8);
            const table = [0, 100, 300, 500, 800];
            addScore(table[cleared] || cleared * 200);
            if (cleared === 4) {
                showToast(COPY[getLang()].tetrisClear);
                state.flashTimer = 0.4;
                spawnCelebration();
            }
        } else {
            addScore(10);
        }

        state.current = state.next || randomPiece();
        state.next = randomPiece();
        if (collides(state.current) && window.Arcade.absorb()) {
            for (let r = 0; r < ROWS / 2; r++) state.board[r] = Array(COLS).fill(null);
        }
        if (collides(state.current)) {
            endGame();
        }
    }

    function move(dx) {
        if (!state.running || !state.current) return;
        if (!collides(state.current, dx, 0)) state.current.x += dx;
    }

    function softDrop() {
        if (!state.running || !state.current) return;
        if (!collides(state.current, 0, 1)) {
            state.current.y++;
            state.dropTimer = 0;
        } else {
            mergePiece();
        }
    }

    function hardDrop() {
        if (!state.running || !state.current) return;
        let dropped = 0;
        const top = state.current.y;
        while (!collides(state.current, 0, 1)) {
            state.current.y++;
            dropped++;
        }
        const m = state.current.matrix;
        const columns = m[0].map((_, c) => c).filter((c) => m.some((row) => row[c])).map((c) => c + state.current.x);
        if (dropped > 1 && !still.matches) state.beams.push({ columns, top: Math.max(0, top), bottom: state.current.y + 1, at: performance.now(), length: 260 });
        if (dropped > 0) addScore(dropped * 2);
        mergePiece();
    }

    function rotate() {
        if (!state.running || !state.current) return;
        const rotated = rotateMatrix(state.current.matrix);
        for (const kick of [0, -1, 1, -2, 2]) {
            if (!collides(state.current, kick, 0, rotated)) {
                state.current.matrix = rotated;
                state.current.x += kick;
                return;
            }
        }
    }

    function startGame() {
        window.dispatchEvent(new CustomEvent('arcade:focus', { detail: 'tetris' }));
        state.running = true;
        state.active = true;
        state.score = 0;
        state.lines = 0;
        state.level = 1;
        state.board = emptyBoard();
        state.current = randomPiece();
        state.next = randomPiece();
        state.dropTimer = 0;
        state.flashTimer = 0;
        state.particles = [];
        state.beams = [];
        state.unlocked.clear();

        if (cabinetEl) MILESTONES.forEach((m) => cabinetEl.classList.remove(m.effect));
        if (overlay) overlay.hidden = true;
        canvas.focus({ preventScroll: true });
        updateHud();
        state.lastTime = performance.now();
        requestAnimationFrame(loop);
    }

    function endGame() {
        state.running = false;
        const t = COPY[getLang()];
        if (overlayTitle) overlayTitle.textContent = t.overTitle;
        if (overlaySub) overlaySub.textContent = t.overSub(state.score, state.lines, state.level);
        if (startBtn) startBtn.textContent = t.restart;
        if (overlay) overlay.hidden = false;
        updateHud();
        window.dispatchEvent(new CustomEvent('arcade:over', { detail: { game: 'tetris', score: state.score } }));
    }

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        state.width = Math.max(260, Math.floor(rect.width));
        state.height = Math.max(370, Math.floor(rect.height));
        state.dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = state.width * state.dpr;
        canvas.height = state.height * state.dpr;
        ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
        if (!state.running) drawFrame();
    }

    function drawBlock(x, y, size, color, hi, alpha = 1) {
        const edge = Math.max(2, size * 0.16);
        const [l, t, r, b] = [x + 0.5, y + 0.5, x + size - 0.5, y + size - 0.5];
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fillRect(l, t, r - l, b - t);
        const side = (fill, ...points) => {
            ctx.fillStyle = fill;
            ctx.beginPath();
            points.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py));
            ctx.fill();
        };
        side('rgba(255, 255, 255, 0.55)', [l, t], [r, t], [r - edge, t + edge], [l + edge, t + edge]);
        side('rgba(255, 255, 255, 0.22)', [l, t], [l + edge, t + edge], [l + edge, b - edge], [l, b]);
        side('rgba(0, 8, 24, 0.24)', [r, t], [r, b], [r - edge, b - edge], [r - edge, t + edge]);
        side('rgba(0, 8, 24, 0.45)', [l, b], [l + edge, b - edge], [r - edge, b - edge], [r, b]);
        ctx.globalAlpha = alpha * 0.45;
        side(hi, [l + edge, t + edge], [r - edge, t + edge], [l + edge, b - edge]);
        ctx.restore();
    }

    const locate = ({ x, y }) => {
        const rect = canvas.getBoundingClientRect();
        return { x: rect.left + (x * rect.width) / state.width, y: rect.top + (y * rect.height) / state.height };
    };

    function drawFrame() {
        const w = state.width;
        const h = state.height;

        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#07090f');
        bg.addColorStop(1, '#0d111a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const topBarH = 28;
        const pad = 12;
        const availH = h - topBarH - pad * 2;
        const availW = w - 92 - pad * 2;
        const cell = Math.max(12, Math.floor(Math.min(availH / ROWS, availW / COLS)));
        const boardW = cell * COLS;
        const boardH = cell * ROWS;
        const boardX = Math.max(pad, Math.floor((w - 82 - boardW) / 2));
        const boardY = topBarH + Math.floor((h - topBarH - boardH) / 2);

        ctx.fillStyle = '#090c14';
        ctx.fillRect(boardX, boardY, boardW, boardH);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
        ctx.lineWidth = 1;
        for (let c = 1; c < COLS; c++) {
            ctx.beginPath();
            ctx.moveTo(boardX + c * cell + 0.5, boardY);
            ctx.lineTo(boardX + c * cell + 0.5, boardY + boardH);
            ctx.stroke();
        }
        for (let r = 1; r < ROWS; r++) {
            ctx.beginPath();
            ctx.moveTo(boardX, boardY + r * cell + 0.5);
            ctx.lineTo(boardX + boardW, boardY + r * cell + 0.5);
            ctx.stroke();
        }

        ctx.strokeStyle = state.unlocked.has('leet')
            ? '#facc15'
            : state.unlocked.has('m2')
              ? '#a855f7'
              : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(boardX - 1, boardY - 1, boardW + 2, boardH + 2);

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cellData = state.board[r]?.[c];
                if (cellData) drawBlock(boardX + c * cell, boardY + r * cell, cell, cellData.color, cellData.hi);
            }
        }

        if (state.current) {
            let ghostY = state.current.y;
            while (!collides(state.current, 0, ghostY - state.current.y + 1)) ghostY++;
            const m = state.current.matrix;
            for (let r = 0; r < m.length; r++) {
                for (let c = 0; c < m[r].length; c++) {
                    if (!m[r][c]) continue;
                    if (ghostY + r >= 0) {
                        drawBlock(boardX + (state.current.x + c) * cell, boardY + (ghostY + r) * cell, cell, state.current.color, state.current.hi, 0.18);
                    }
                    if (state.current.y + r >= 0) {
                        drawBlock(boardX + (state.current.x + c) * cell, boardY + (state.current.y + r) * cell, cell, state.current.color, state.current.hi, 1);
                    }
                }
            }
        }

        state.beams = state.beams.filter((beam) => {
            const age = (performance.now() - beam.at) / beam.length;
            if (age >= 1) return false;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            if (beam.row === undefined) {
                const light = ctx.createLinearGradient(0, boardY + beam.top * cell, 0, boardY + beam.bottom * cell);
                light.addColorStop(0, 'rgba(160, 200, 255, 0)');
                light.addColorStop(1, `rgba(190, 220, 255, ${0.4 * (1 - age)})`);
                ctx.fillStyle = light;
                beam.columns.forEach((c) => ctx.fillRect(boardX + c * cell, boardY + beam.top * cell, cell, (beam.bottom - beam.top) * cell));
            } else {
                const open = 1 - (1 - age) ** 3;
                const y = boardY + (beam.row + 0.5) * cell;
                ctx.globalAlpha = 1 - age;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(boardX + (boardW / 2) * (1 - open), y - (cell / 2) * (1 - age), boardW * open, cell * (1 - age));
                window.Arcade.glow(ctx, '150, 210, 255', boardX + boardW / 2, y, boardW * open * 0.8, 0.8 * (1 - age));
            }
            ctx.restore();
            return true;
        });

        if (state.running && state.current) {
            const m = state.current.matrix;
            window.Arcade.aura(ctx, { x: boardX + (state.current.x + m[0].length / 2) * cell, y: boardY + (state.current.y + m.length / 2) * cell, r: cell * 2.3 });
            window.Arcade.locate = locate;
        }

        // Side panel: NEXT piece & Level
        const sideX = boardX + boardW + 12;
        const sideW = Math.min(72, w - sideX - 8);
        if (sideW >= 48) {
            ctx.fillStyle = '#111520';
            ctx.fillRect(sideX, boardY, sideW, 74);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.lineWidth = 1;
            ctx.strokeRect(sideX, boardY, sideW, 74);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '700 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('NEXT', sideX + sideW / 2, boardY + 13);

            if (state.next) {
                const nm = state.next.matrix;
                const pSize = Math.min(11, Math.floor((sideW - 14) / nm[0].length));
                const ox = sideX + (sideW - nm[0].length * pSize) / 2;
                const oy = boardY + 24 + (40 - nm.length * pSize) / 2;
                for (let r = 0; r < nm.length; r++) {
                    for (let c = 0; c < nm[r].length; c++) {
                        if (nm[r][c]) drawBlock(ox + c * pSize, oy + r * pSize, pSize, state.next.color, state.next.hi);
                    }
                }
            }

            const statY = boardY + 86;
            ctx.fillStyle = '#111520';
            ctx.fillRect(sideX, statY, sideW, 66);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.strokeRect(sideX, statY, sideW, 66);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.fillText('LINES', sideX + sideW / 2, statY + 16);
            ctx.fillStyle = '#f8fafc';
            ctx.font = '700 13px "JetBrains Mono", monospace';
            ctx.fillText(String(state.lines), sideX + sideW / 2, statY + 34);
            ctx.fillStyle = '#60a5fa';
            ctx.font = '600 8.5px "JetBrains Mono", monospace';
            ctx.fillText(`LVL ${state.level}`, sideX + sideW / 2, statY + 53);
        }

        if (state.flashTimer > 0) {
            ctx.fillStyle = `rgba(96, 165, 250, ${state.flashTimer * 0.25})`;
            ctx.fillRect(0, topBarH, w, h - topBarH);
        }

        for (const pt of state.particles) {
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }
        ctx.globalAlpha = 1;

        // Top Bar
        ctx.fillStyle = 'rgba(7, 9, 15, 0.88)';
        ctx.fillRect(0, 0, w, topBarH);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, topBarH + 0.5);
        ctx.lineTo(w, topBarH + 0.5);
        ctx.stroke();

        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('SCORE', 12, 14);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(String(state.score).padStart(6, '0'), 56, 14);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`LVL ${String(state.level).padStart(2, '0')}`, w - 12, 14);
    }

    function update(dt) {
        state.flashTimer = Math.max(0, state.flashTimer - dt);
        const interval = Math.max(0.11, 0.68 - (state.level - 1) * 0.065);
        state.dropTimer += dt;
        if (state.dropTimer >= interval) {
            state.dropTimer = 0;
            softDrop();
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.vy += 220 * dt;
            pt.life -= dt;
            if (pt.life <= 0) state.particles.splice(i, 1);
        }
    }

    let plan = null;
    let patience = 0;

    function planPiece() {
        let best = null;
        let matrix = state.current.matrix;
        for (let turns = 0; turns < 4; turns++) {
            for (let x = -2; x < COLS; x++) {
                const piece = { matrix, x, y: 0 };
                if (collides(piece)) continue;
                while (!collides(piece, 0, 1)) piece.y++;
                const filled = state.board.map((row) => row.map(Boolean));
                matrix.forEach((row, r) => row.forEach((cell, c) => {
                    if (cell) filled[piece.y + r][x + c] = true;
                }));
                const rest = filled.filter((row) => !row.every(Boolean));
                const lines = ROWS - rest.length;
                const heights = [];
                let holes = 0;
                for (let c = 0; c < COLS; c++) {
                    const top = rest.findIndex((row) => row[c]);
                    heights.push(top < 0 ? 0 : rest.length - top);
                    if (top >= 0) holes += rest.slice(top).filter((row) => !row[c]).length;
                }
                const bumps = heights.slice(1).reduce((sum, h, i) => sum + Math.abs(h - heights[i]), 0);
                const total = heights.reduce((sum, h) => sum + h, 0);
                const value = lines * 8 - total * 0.5 - holes * 4 - bumps * 0.4;
                if (!best || value > best.value) best = { value, x, turns, piece: state.current };
            }
            matrix = rotateMatrix(matrix);
        }
        return best;
    }

    function autopilot(dt) {
        patience -= dt;
        if (patience > 0 || !state.current) return;
        patience = 0.14;
        if (plan?.piece !== state.current) {
            plan = planPiece();
            if (plan) plan.tries = 0;
            return;
        }
        plan.tries += 1;
        if (plan.turns) {
            plan.turns -= 1;
            rotate();
        } else if (state.current.x !== plan.x && plan.tries < 14) {
            move(Math.sign(plan.x - state.current.x));
        } else {
            hardDrop();
        }
    }

    function loop(now) {
        if (!state.running) {
            drawFrame();
            return;
        }
        const dt = Math.max(0, Math.min(0.05, (now - state.lastTime) / 1000));
        state.lastTime = now;
        if (window.Arcade.pilot === 'tetris') autopilot(dt);
        update(dt * window.Arcade.speed());
        drawFrame();
        if (state.running) requestAnimationFrame(loop);
    }

    window.addEventListener('keydown', (e) => {
        if (!state.running || !state.active) return;
        if (e.target instanceof Element && e.target.closest('a, button, input, textarea, [tabindex="0"]')) return;

        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            e.preventDefault();
            move(-1);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            e.preventDefault();
            move(1);
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            e.preventDefault();
            softDrop();
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            e.preventDefault();
            rotate();
        } else if (e.code === 'Space') {
            e.preventDefault();
            hardDrop();
        }
    });

    window.addEventListener('arcade:focus', (e) => {
        if (e.detail === 'tetris') {
            resize();
            state.active = true;
        } else {
            state.active = false;
            if (state.running) {
                state.running = false;
                if (overlay) overlay.hidden = false;
            }
        }
    });

    canvas.addEventListener('pointerdown', () => {
        if (state.running) {
            state.active = true;
            window.dispatchEvent(new CustomEvent('arcade:focus', { detail: 'tetris' }));
        }
    });

    if (leftBtn) leftBtn.addEventListener('click', () => move(-1));
    if (rightBtn) rightBtn.addEventListener('click', () => move(1));
    if (rotateBtn) rotateBtn.addEventListener('click', rotate);
    if (dropBtn) dropBtn.addEventListener('click', hardDrop);
    if (startBtn) startBtn.addEventListener('click', startGame);

    const docObserver = new MutationObserver(() => {
        if (!state.running && state.score === 0) {
            const t = COPY[getLang()];
            if (overlayTitle) overlayTitle.textContent = t.readyTitle;
            if (overlaySub) overlaySub.textContent = t.readySub;
            if (startBtn) startBtn.textContent = t.start;
        }
    });
    docObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    window.addEventListener('resize', resize, { passive: true });
    state.board = emptyBoard();
    resize();
    updateHud();
})();
