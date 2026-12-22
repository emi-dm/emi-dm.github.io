/**
 * Spec Tetris — Arcade Mini-Game with Score-Triggered Easter Eggs
 * Classic 10x20 retro tetrominoes, ghost piece, next preview, hard drop,
 * and hidden AI/CWE/hacker Easter eggs unlocked by score milestones.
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
    const eggsEl = document.getElementById('tetris-eggs');
    const toastEl = document.getElementById('tetris-egg-toast');
    const cabinetEl = document.getElementById('tetris-cabinet');

    const leftBtn = document.getElementById('tetris-left-btn');
    const rightBtn = document.getElementById('tetris-right-btn');
    const rotateBtn = document.getElementById('tetris-rotate-btn');
    const dropBtn = document.getElementById('tetris-drop-btn');

    const COLS = 10;
    const ROWS = 20;

    // Retro neon-blueprint tetrominoes
    const SHAPES = [
        { id: 'I', color: '#2dd4bf', hi: '#99f6e4', matrix: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]] },
        { id: 'O', color: '#facc15', hi: '#fef08a', matrix: [[1, 1], [1, 1]] },
        { id: 'T', color: '#a855f7', hi: '#d8b4fe', matrix: [[0, 1, 0], [1, 1, 1], [0, 0, 0]] },
        { id: 'S', color: '#10b981', hi: '#6ee7b7', matrix: [[0, 1, 1], [1, 1, 0], [0, 0, 0]] },
        { id: 'Z', color: '#ef4444', hi: '#fca5a5', matrix: [[1, 1, 0], [0, 1, 1], [0, 0, 0]] },
        { id: 'J', color: '#3b82f6', hi: '#93c5fd', matrix: [[1, 0, 0], [1, 1, 1], [0, 0, 0]] },
        { id: 'L', color: '#f97316', hi: '#fdba74', matrix: [[0, 0, 1], [1, 1, 1], [0, 0, 0]] },
    ];

    // Score-triggered Easter Eggs!
    const EASTER_EGGS = [
        {
            id: 'sqli',
            threshold: 100,
            en: "🥚 CWE-89 UNLOCKED: '); DROP TABLE blocks;--",
            es: "🥚 CWE-89 DESBLOQUEADO: '); DROP TABLE blocks;--",
            effect: 'egg-sqli',
        },
        {
            id: 'notfound',
            threshold: 300,
            en: '🥚 404 EASTER EGG: Bug Not Found · Overdrive Glow!',
            es: '🥚 404 EASTER EGG: Bug Not Found · ¡Brillo Overdrive!',
            effect: 'egg-overdrive',
        },
        {
            id: 'slm',
            threshold: 600,
            en: '🥚 SLM-7B MODE: Small Model, Massive Context!',
            es: '🥚 MODO SLM-7B: ¡Modelo pequeño, puntuación gigante!',
            effect: 'egg-slm',
        },
        {
            id: 'spec',
            threshold: 1000,
            en: '🏆 SPEC MASTER: Formally Verified 1000+ pts!',
            es: '🏆 SPEC MASTER: ¡Verificado formalmente con 1000+ pts!',
            effect: 'egg-gold',
        },
        {
            id: 'leet',
            threshold: 1337,
            en: '👑 1337 0-DAY GRANDMASTER: Retro Rainbow Mode!',
            es: '👑 1337 GRANDMASTER 0-DAY: ¡Modo Arcoíris Retro!',
            effect: 'egg-leet',
        },
    ];

    const COPY = {
        en: {
            readyTitle: 'Spec Tetris',
            readySub: 'Stack clean specs! Move ← →, rotate ↑, soft drop ↓, hard drop Space. Hit score milestones to unlock hidden Easter eggs.',
            start: 'Play Tetris',
            restart: 'Play Again',
            overTitle: 'Stack Overflow!',
            overSub: (score, lines, eggs) => `Score: ${score} · Lines: ${lines} · Eggs: ${eggs}/${EASTER_EGGS.length}`,
            tetrisClear: '⚡ SDD TETRIS! ZERO DRIFT (+800)',
            paused: 'Paused',
        },
        es: {
            readyTitle: 'Spec Tetris',
            readySub: '¡Apila especificaciones! Mueve ← →, gira ↑, baja ↓, caída rápida Espacio. Alcanza hitos de puntos para desbloquear Easter eggs.',
            start: 'Jugar Tetris',
            restart: 'Jugar de nuevo',
            overTitle: '¡Stack Overflow!',
            overSub: (score, lines, eggs) => `Puntos: ${score} · Líneas: ${lines} · Eggs: ${eggs}/${EASTER_EGGS.length}`,
            tetrisClear: '⚡ ¡TETRIS SDD! CERO DRIFT (+800)',
            paused: 'Pausado',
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
        unlockedEggs: new Set(),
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
        }, 3200);
    }

    function checkEasterEggs() {
        const lang = getLang();
        for (const egg of EASTER_EGGS) {
            if (state.score >= egg.threshold && !state.unlockedEggs.has(egg.id)) {
                state.unlockedEggs.add(egg.id);
                showToast(egg[lang]);
                state.flashTimer = 0.45;
                if (cabinetEl) cabinetEl.classList.add(egg.effect);
                spawnCelebration();
                if (egg.id === 'leet') window.Arcade.egg('leet');
            }
        }
        if (eggsEl) eggsEl.textContent = `${state.unlockedEggs.size}/${EASTER_EGGS.length}`;
    }

    function spawnCelebration() {
        const colors = ['#2dd4bf', '#60a5fa', '#facc15', '#a855f7', '#fb7185'];
        for (let i = 0; i < 22; i++) {
            state.particles.push({
                x: state.width * 0.5 + (Math.random() - 0.5) * 140,
                y: state.height * 0.35 + (Math.random() - 0.5) * 60,
                vx: (Math.random() - 0.5) * 180,
                vy: -60 - Math.random() * 110,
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
        checkEasterEggs();
        updateHud();
    }

    function updateHud() {
        if (scoreEl) scoreEl.textContent = String(state.score);
        if (bestEl) bestEl.textContent = String(state.best);
        if (linesEl) linesEl.textContent = String(state.lines);
        if (eggsEl) eggsEl.textContent = `${state.unlockedEggs.size}/${EASTER_EGGS.length}`;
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

        // Clear full lines
        let cleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (state.board[r].every((cell) => cell !== null)) {
                // The rows above have already moved down once for each line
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

        // Spawn next
        state.current = state.next || randomPiece();
        state.next = randomPiece();
        if (collides(state.current) && window.Arcade.absorb()) {
            // The shield clears the upper half of the board
            for (let r = 0; r < ROWS / 2; r++) state.board[r] = Array(COLS).fill(null);
        }
        if (collides(state.current)) {
            endGame();
        }
    }

    function move(dx) {
        if (!state.running || !state.current) return;
        if (!collides(state.current, dx, 0)) {
            state.current.x += dx;
        }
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
        // Basic wall-kick offsets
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
        state.unlockedEggs.clear();

        if (cabinetEl) {
            EASTER_EGGS.forEach((e) => cabinetEl.classList.remove(e.effect));
        }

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
        if (overlaySub) overlaySub.textContent = t.overSub(state.score, state.lines, state.unlockedEggs.size);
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

    // A block of polished resin: four bevels, a lighter face and a reflection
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
        side('rgba(0, 8, 30, 0.22)', [r, t], [r, b], [r - edge, b - edge], [r - edge, t + edge]);
        side('rgba(0, 8, 30, 0.42)', [l, b], [l + edge, b - edge], [r - edge, b - edge], [r, b]);
        ctx.globalAlpha = alpha * 0.5;
        side(hi, [l + edge, t + edge], [r - edge, t + edge], [l + edge, b - edge]);
        ctx.restore();
    }

    // From the window of the game to the page, for the effects over the glass
    const locate = ({ x, y }) => {
        const rect = canvas.getBoundingClientRect();
        return { x: rect.left + (x * rect.width) / state.width, y: rect.top + (y * rect.height) / state.height };
    };

    function drawFrame() {
        const w = state.width;
        const h = state.height;

        // Deep retro cabinet background
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#040814');
        bg.addColorStop(1, '#0b1830');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Compute centered 10x20 board geometry leaving room for top HUD and Next box
        const topBarH = 28;
        const pad = 12;
        const availH = h - topBarH - pad * 2;
        const availW = w - 92 - pad * 2;
        const cell = Math.max(12, Math.floor(Math.min(availH / ROWS, availW / COLS)));
        const boardW = cell * COLS;
        const boardH = cell * ROWS;
        const boardX = Math.max(pad, Math.floor((w - 82 - boardW) / 2));
        const boardY = topBarH + Math.floor((h - topBarH - boardH) / 2);

        // Board frame & grid
        ctx.fillStyle = 'rgba(8, 16, 34, 0.92)';
        ctx.fillRect(boardX, boardY, boardW, boardH);

        ctx.strokeStyle = 'rgba(96, 165, 250, 0.1)';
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

        // Border glow (turns gold/rainbow with Easter eggs!)
        ctx.strokeStyle = state.unlockedEggs.has('leet')
            ? '#facc15'
            : state.unlockedEggs.has('notfound')
              ? '#2dd4bf'
              : 'rgba(96, 165, 250, 0.42)';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(boardX - 1, boardY - 1, boardW + 2, boardH + 2);

        // Locked cells
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cellData = state.board[r]?.[c];
                if (cellData) {
                    drawBlock(boardX + c * cell, boardY + r * cell, cell, cellData.color, cellData.hi);
                }
            }
        }

        // Ghost piece & active piece
        if (state.current) {
            let ghostY = state.current.y;
            while (!collides(state.current, 0, ghostY - state.current.y + 1)) {
                ghostY++;
            }
            const m = state.current.matrix;
            for (let r = 0; r < m.length; r++) {
                for (let c = 0; c < m[r].length; c++) {
                    if (!m[r][c]) continue;
                    // Ghost
                    if (ghostY + r >= 0) {
                        drawBlock(
                            boardX + (state.current.x + c) * cell,
                            boardY + (ghostY + r) * cell,
                            cell,
                            state.current.color,
                            state.current.hi,
                            0.2,
                        );
                    }
                    // Current
                    if (state.current.y + r >= 0) {
                        drawBlock(
                            boardX + (state.current.x + c) * cell,
                            boardY + (state.current.y + r) * cell,
                            cell,
                            state.current.color,
                            state.current.hi,
                            1,
                        );
                    }
                }
            }
        }

        // Hard drop: a column of light that fades. Full lines: a flash that opens from the center.
        state.beams = state.beams.filter((beam) => {
            const age = (performance.now() - beam.at) / beam.length;
            if (age >= 1) return false;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            if (beam.row === undefined) {
                const light = ctx.createLinearGradient(0, boardY + beam.top * cell, 0, boardY + beam.bottom * cell);
                light.addColorStop(0, 'rgba(160, 200, 255, 0)');
                light.addColorStop(1, `rgba(190, 220, 255, ${0.42 * (1 - age)})`);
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

        // Side panel: NEXT piece + EGGS unlocked
        const sideX = boardX + boardW + 12;
        const sideW = Math.min(72, w - sideX - 8);
        if (sideW >= 48) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
            ctx.fillRect(sideX, boardY, sideW, 74);
            ctx.strokeStyle = 'rgba(96, 165, 250, 0.28)';
            ctx.lineWidth = 1;
            ctx.strokeRect(sideX, boardY, sideW, 74);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '700 9px "IBM Plex Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('NEXT', sideX + sideW / 2, boardY + 13);

            if (state.next) {
                const nm = state.next.matrix;
                const pSize = Math.min(11, Math.floor((sideW - 14) / nm[0].length));
                const ox = sideX + (sideW - nm[0].length * pSize) / 2;
                const oy = boardY + 24 + (40 - nm.length * pSize) / 2;
                for (let r = 0; r < nm.length; r++) {
                    for (let c = 0; c < nm[r].length; c++) {
                        if (nm[r][c]) {
                            drawBlock(ox + c * pSize, oy + r * pSize, pSize, state.next.color, state.next.hi);
                        }
                    }
                }
            }

            // Easter Egg milestone mini-tracker
            const eggY = boardY + 86;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
            ctx.fillRect(sideX, eggY, sideW, 114);
            ctx.strokeStyle = 'rgba(45, 212, 191, 0.25)';
            ctx.strokeRect(sideX, eggY, sideW, 114);

            ctx.fillStyle = '#5eead4';
            ctx.font = '700 8.5px "IBM Plex Mono", monospace';
            ctx.fillText('EGGS', sideX + sideW / 2, eggY + 14);

            EASTER_EGGS.forEach((egg, idx) => {
                const unlocked = state.unlockedEggs.has(egg.id);
                ctx.fillStyle = unlocked ? '#facc15' : '#475569';
                ctx.font = '600 8.5px "IBM Plex Mono", monospace';
                ctx.fillText(unlocked ? `★ ${egg.threshold}` : `· ${egg.threshold}`, sideX + sideW / 2, eggY + 32 + idx * 17);
            });
        }

        // Flash effect on Easter egg / Tetris
        if (state.flashTimer > 0) {
            ctx.fillStyle = `rgba(45, 212, 191, ${state.flashTimer * 0.28})`;
            ctx.fillRect(0, topBarH, w, h - topBarH);
        }

        // Particles
        for (const pt of state.particles) {
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }
        ctx.globalAlpha = 1;

        // Subtle CRT scanlines
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let sy = 0; sy < h; sy += 4) {
            ctx.fillRect(0, sy, w, 1);
        }

        // Top Arcade Score Bar
        ctx.fillStyle = 'rgba(4, 8, 20, 0.78)';
        ctx.fillRect(0, 0, w, topBarH);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.22)';
        ctx.beginPath();
        ctx.moveTo(0, topBarH + 0.5);
        ctx.lineTo(w, topBarH + 0.5);
        ctx.stroke();

        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('SCORE', 12, 14);
        ctx.fillStyle = '#5eead4';
        ctx.fillText(String(state.score).padStart(6, '0'), 56, 14);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#93c5fd';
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

    // Clanky tries every place for the piece and keeps the one that leaves the flattest board without holes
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

    // Keyboard controls (active only when Tetris is focused/running)
    window.addEventListener('keydown', (e) => {
        if (!state.running || !state.active) return;
        // Leave Space and arrows to the focused control, or the page cannot be used mid-game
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

    // Coordinate focus with Agent Invaders so keyboard never conflicts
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
