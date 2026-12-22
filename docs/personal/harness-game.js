/**
 * Agent Invaders: CWE Bug Defense
 * Retro-modern Space Invaders mini-game:
 * - Atmospheric starfield + cyber-grid arcade backdrop
 * - In-canvas arcade SCORE / HI-SCORE / WAVE / LIVES HUD
 * - Pilot an AI Agent firing SPEC patches at marching CWE bugs
 */
(function () {
    const canvas = document.getElementById('harness-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('harness-start-btn');
    const overlay = document.getElementById('harness-overlay');
    const overlayTitle = document.getElementById('harness-overlay-title');
    const overlaySub = document.getElementById('harness-overlay-sub');
    const scoreEl = document.getElementById('harness-score');
    const bestEl = document.getElementById('harness-best');
    const waveEl = document.getElementById('harness-wave');
    const integrityEl = document.getElementById('harness-integrity');
    const mobileLeftBtn = document.getElementById('harness-left-btn');
    const mobileRightBtn = document.getElementById('harness-right-btn');
    const mobileFireBtn = document.getElementById('harness-fire-btn');

    const BUG_SPRITES = {
        // Top row (30 pts): Critical Red Cyber-Beetle (Injection CWEs)
        beetle: {
            palette: {
                A: '#fda4af',
                S: '#ef4444',
                D: '#991b1b',
                E: '#fef08a',
                L: '#f87171',
            },
            cwes: ['CWE-89', 'CWE-78', 'CWE-94', 'CWE-77'],
            frames: [
                [
                    '..A.......A..',
                    '...A.....A...',
                    '...SSSSSSS...',
                    '..SSESSSESS..',
                    '.SSSSSDSSSSS.',
                    'L.SSSSDSSSS.L',
                    'L.SSSSSDSSS.L',
                    '.L.SSSDSSS.L.',
                    'L...L...L...L',
                ],
                [
                    '.A.........A.',
                    '..A.......A..',
                    '...SSSSSSS...',
                    '..SSESSSESS..',
                    'L.SSSSSDSSS.L',
                    '.LSSSSDSSSSL.',
                    '..SSSSSDSSS..',
                    '.L.SSSDSSS.L.',
                    '..L..L.L..L..',
                ],
            ],
        },

        // Middle row (20 pts): Winged Amber CWE Wasp (Web/Auth CWEs)
        wasp: {
            palette: {
                W: '#e0f2fe',
                B: '#f59e0b',
                D: '#451a03',
                E: '#fef08a',
                T: '#fb7185',
            },
            cwes: ['CWE-79', 'CWE-352', 'CWE-287', 'CWE-862'],
            frames: [
                [
                    '.WWW.....WWW.',
                    'WWWWW.B.WWWWW',
                    '.WWWBEBEBWWW.',
                    '....BBBBB....',
                    '...DDDDDDD...',
                    '..BBBBBBBBB..',
                    '...DDDDDDD...',
                    '....BBBBB....',
                    '......T......',
                ],
                [
                    '.............',
                    '....B...B....',
                    '..WWBEBEBWW..',
                    '.WWWWBBBWWWW.',
                    'WW.DDDDDDD.WW',
                    '..BBBBBBBBB..',
                    '...DDDDDDD...',
                    '....BBBBB....',
                    '......T......',
                ],
            ],
        },

        // Bottom row (10 pts): Purple Glitch Crawler (Input/Path CWEs)
        crawler: {
            palette: {
                A: '#c4b5fd',
                S: '#8b5cf6',
                D: '#4c1d95',
                E: '#2dd4bf',
                L: '#a78bfa',
            },
            cwes: ['CWE-22', 'CWE-20', 'CWE-476', 'CWE-125'],
            frames: [
                [
                    '..A.....A..',
                    '...A...A...',
                    '..SSSSSSS..',
                    '.SSEESSEES.',
                    'SSSDSSSDSSS',
                    'L.SSSSSSS.L',
                    '.L.SDDDS.L.',
                    'L..L...L..L',
                ],
                [
                    '.A.......A.',
                    '..A.....A..',
                    '..SSSSSSS..',
                    '.SSEESSEES.',
                    'SSSDSSSDSSS',
                    '.LSSSSSSSL.',
                    'L..SDDDS..L',
                    '.L..L.L..L.',
                ],
            ],
        },

        // Mystery Bonus (100 pts): Golden 0-Day Moth Bug
        moth: {
            palette: {
                W: '#2dd4bf',
                G: '#facc15',
                E: '#ef4444',
                H: '#ccfbf1',
            },
            frames: [
                [
                    '.HHW.....WHH.',
                    'HWWWW.G.WWWWH',
                    'WWWWGEGEGWWWW',
                    '.WWGGGGGGGWW.',
                    '..WW.GGG.WW..',
                    '......G......',
                ],
                [
                    '.............',
                    '..HHW.G.WHH..',
                    '.WWWWGEGWWWW.',
                    'HWWWGGGGGWWH.',
                    '.WWWWGGGWWWW.',
                    '......G......',
                ],
            ],
        },
    };

    // AI Agent Player Sprite
    const AGENT_SPRITE = {
        palette: {
            T: '#2dd4bf',
            B: '#3b82f6',
            H: '#93c5fd',
            D: '#0f172a',
            E: '#38bdf8',
            S: '#64748b',
            F: '#f59e0b',
        },
        frames: [
            [
                '......T......',
                '......H......',
                '...HBBBBBH...',
                '..HBBBBBBBH..',
                '..BDDDDDDDB..',
                '..BDEEDDEEB..',
                '..BDDDDDDDB..',
                '.SBBBBTBBBBS.',
                'SSBBBBBBBBBSS',
                '.S.BB...BB.S.',
                '...F.....F...',
            ],
            [
                '......T......',
                '......H......',
                '...HBBBBBH...',
                '..HBBBBBBBH..',
                '..BDDDDDDDB..',
                '..BDEEDDEEB..',
                '..BDDDDDDDB..',
                '.SBBBBTBBBBS.',
                'SSBBBBBBBBBSS',
                '.S.BB...BB.S.',
                '....F...F....',
            ],
        ],
    };

    const COPY = {
        en: {
            readyTitle: 'Agent Invaders',
            readySub: 'Pilot the AI Agent: move with ← → / A D (or drag) and fire SPEC patches with Space / click to squash CWE bugs.',
            start: 'Start Wave 1',
            restart: 'Play Again',
            overTitle: 'CWEs Breached Main',
            overSub: (score, wave) => `Score: ${score} · Reached Wave ${wave}`,
            waveClear: (wave) => `WAVE ${wave} · NEW CWE SWARM!`,
            ufoHit: '0-DAY +100',
        },
        es: {
            readyTitle: 'Agent Invaders',
            readySub: 'Pilota al Agente IA: muévete con ← → / A D (o arrastra) y dispara parches SPEC con Espacio o clic para eliminar los CWEs.',
            start: 'Iniciar Oleada 1',
            restart: 'Jugar de nuevo',
            overTitle: 'Los CWEs Comprometieron Main',
            overSub: (score, wave) => `Puntuación: ${score} · Oleada ${wave}`,
            waveClear: (wave) => `¡OLEADA ${wave} · NUEVO ENJAMBRE CWE!`,
            ufoHit: '0-DAY +100',
        },
    };

    const getLang = () => (document.documentElement.getAttribute('lang') === 'es' ? 'es' : 'en');
    const keys = { left: false, right: false, fire: false };

    const state = {
        running: false,
        score: 0,
        best: Number(localStorage.getItem('agent_invaders_best') || 0),
        wave: 1,
        lives: 3,
        maxLives: 3,
        width: 820,
        height: 430,
        dpr: 1,
        lastTime: 0,
        elapsed: 0,
        shake: 0,
        player: { x: 410, y: 386, w: 42, h: 32, speed: 360, cooldown: 0, invuln: 0 },
        invaders: [],
        invDir: 1,
        invStepTimer: 0,
        invFrame: 0,
        enemyFireTimer: 1.0,
        ufo: null,
        ufoTimer: 9,
        bullets: [],
        enemyBullets: [],
        shields: [],
        stars: [],
        particles: [],
        popups: [],
        pointerActive: false,
    };

    if (bestEl) bestEl.textContent = String(state.best);

    function buildStars() {
        state.stars = [];
        for (let i = 0; i < 68; i++) {
            const layer = i % 3;
            state.stars.push({
                x: Math.random() * state.width,
                y: Math.random() * state.height,
                size: layer === 0 ? 1.1 : layer === 1 ? 1.6 : 2.1,
                speed: layer === 0 ? 10 : layer === 1 ? 22 : 36,
                alpha: 0.25 + Math.random() * 0.6,
                twinkle: Math.random() * Math.PI * 2,
                tint: layer === 2 ? '#93c5fd' : layer === 1 ? '#5eead4' : '#e2e8f0',
            });
        }
    }

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        state.width = Math.max(320, Math.floor(rect.width));
        state.height = Math.max(370, Math.floor(rect.height));
        state.dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = state.width * state.dpr;
        canvas.height = state.height * state.dpr;
        ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
        state.player.y = state.height - 36;
        state.player.x = Math.min(state.width - 30, Math.max(30, state.player.x));
        buildStars();
        if (!state.running) {
            buildDemoScene();
            drawFrame();
        }
    }

    function updateHud() {
        if (scoreEl) scoreEl.textContent = String(state.score);
        if (bestEl) bestEl.textContent = String(state.best);
        if (waveEl) waveEl.textContent = String(state.wave);
        if (integrityEl) {
            integrityEl.textContent = '●'.repeat(state.lives) + '○'.repeat(Math.max(0, state.maxLives - state.lives));
        }
    }

    function buildShields() {
        state.shields = [];
        const labels = ['SDD', 'CWE', 'TEST'];
        const count = 3;
        const block = state.width < 520 ? 5 : 6;
        const cols = 10;
        const rows = 4;
        const shieldW = cols * block;
        const yBase = state.height - 102;

        for (let s = 0; s < count; s++) {
            const cx = (state.width / (count + 1)) * (s + 1);
            const sx = cx - shieldW / 2;
            const blocks = [];
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (r === 0 && (c === 0 || c === cols - 1)) continue;
                    if (r === rows - 1 && c >= 3 && c <= 6) continue;
                    blocks.push({ x: sx + c * block, y: yBase + r * block, size: block, alive: true });
                }
            }
            state.shields.push({ cx, y: yBase + rows * block + 12, label: labels[s], blocks });
        }
    }

    function buildWave(waveNum) {
        state.invaders = [];
        state.invDir = 1;
        state.invFrame = 0;
        state.invStepTimer = Math.max(0.22, 0.58 - (waveNum - 1) * 0.06);

        const cols = state.width < 520 ? 5 : 7;
        const rows = 3;
        const cellW = Math.min(76, (state.width - 84) / cols);
        const cellH = 48;
        const startX = (state.width - (cols - 1) * cellW) / 2;
        const startY = 74;

        const rowConfigs = [
            { type: 'beetle', points: 30, burst: '#ef4444', labelColor: '#fca5a5' },
            { type: 'wasp', points: 20, burst: '#f59e0b', labelColor: '#fcd34d' },
            { type: 'crawler', points: 10, burst: '#8b5cf6', labelColor: '#c4b5fd' },
        ];

        for (let r = 0; r < rows; r++) {
            const cfg = rowConfigs[r];
            const cwePool = BUG_SPRITES[cfg.type].cwes;
            for (let c = 0; c < cols; c++) {
                state.invaders.push({
                    x: startX + c * cellW,
                    y: startY + r * cellH,
                    w: 36,
                    h: 26,
                    type: cfg.type,
                    points: cfg.points,
                    burst: cfg.burst,
                    labelColor: cfg.labelColor,
                    cwe: cwePool[(c + waveNum - 1) % cwePool.length],
                    alive: true,
                });
            }
        }
    }

    function buildDemoScene() {
        state.player.x = state.width / 2;
        state.player.y = state.height - 36;
        buildShields();
        buildWave(1);
    }

    function spawnParticles(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.45;
            const speed = 55 + Math.random() * 125;
            state.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.35 + Math.random() * 0.25,
                maxLife: 0.6,
                size: 2.6 + Math.random() * 2.2,
                color,
            });
        }
    }

    function addPopup(x, y, text, color) {
        state.popups.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
    }

    function firePlayerBullet() {
        if (!state.running || state.player.cooldown > 0) return;
        state.bullets.push({
            x: state.player.x,
            y: state.player.y - 20,
            vy: -500,
        });
        state.player.cooldown = 0.22;
    }

    function startGame() {
        window.dispatchEvent(new CustomEvent('arcade:focus', { detail: 'invaders' }));
        state.running = true;
        state.score = 0;
        state.wave = 1;
        state.lives = state.maxLives;
        state.elapsed = 0;
        state.shake = 0;
        state.bullets = [];
        state.enemyBullets = [];
        state.particles = [];
        state.popups = [];
        state.ufo = null;
        state.ufoTimer = 8;
        state.enemyFireTimer = 0.9;
        state.player.x = state.width / 2;
        state.player.y = state.height - 36;
        state.player.cooldown = 0;
        state.player.invuln = 0;

        buildShields();
        buildWave(1);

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
        if (overlaySub) overlaySub.textContent = t.overSub(state.score, state.wave);
        if (startBtn) startBtn.textContent = t.restart;
        if (overlay) overlay.hidden = false;
        updateHud();
        window.dispatchEvent(new CustomEvent('arcade:over', { detail: { game: 'invaders', score: state.score } }));
    }

    function addScore(pts) {
        state.score += window.Arcade.points(pts);
        if (state.score > state.best && !window.Arcade.assisted) {
            state.best = state.score;
            localStorage.setItem('agent_invaders_best', String(state.best));
        }
        updateHud();
    }

    function damagePlayer() {
        if (state.player.invuln > 0) return;
        if (window.Arcade.absorb()) {
            state.player.invuln = 1.25;
            return;
        }
        state.lives = Math.max(0, state.lives - 1);
        state.player.invuln = 1.25;
        state.shake = 0.3;
        window.Arcade.moment('hurt');
        spawnParticles(state.player.x, state.player.y, '#ef4444', 18);
        updateHud();
        if (state.lives <= 0) endGame();
    }

    function update(dt) {
        state.elapsed += dt;
        const p = state.player;
        p.cooldown = Math.max(0, p.cooldown - dt);
        p.invuln = Math.max(0, p.invuln - dt);
        state.shake = Math.max(0, state.shake - dt);

        // Drift parallax stars
        for (const st of state.stars) {
            st.y += st.speed * dt;
            st.twinkle += dt * 3;
            if (st.y > state.height) {
                st.y = -2;
                st.x = Math.random() * state.width;
            }
        }

        if (keys.left) p.x -= p.speed * dt;
        if (keys.right) p.x += p.speed * dt;
        p.x = Math.min(state.width - 28, Math.max(28, p.x));
        if (keys.fire) firePlayerBullet();

        // Mystery 0-Day Moth Bug
        state.ufoTimer -= dt;
        if (!state.ufo && state.ufoTimer <= 0) {
            const fromLeft = Math.random() < 0.5;
            state.ufo = {
                x: fromLeft ? -40 : state.width + 40,
                y: 44,
                vx: (fromLeft ? 1 : -1) * (118 + state.wave * 10),
                w: 42,
                h: 20,
            };
            state.ufoTimer = 14 + Math.random() * 8;
        }
        if (state.ufo) {
            state.ufo.x += state.ufo.vx * dt;
            if (state.ufo.x < -55 || state.ufo.x > state.width + 55) {
                state.ufo = null;
            }
        }

        // Marching CWE bugs cadence
        const aliveInvaders = state.invaders.filter((inv) => inv.alive);
        if (aliveInvaders.length === 0) {
            state.wave++;
            window.Arcade.moment('line');
            state.bullets = [];
            state.enemyBullets = [];
            buildWave(state.wave);
            buildShields();
            addPopup(state.width / 2, state.height * 0.44, COPY[getLang()].waveClear(state.wave), '#2dd4bf');
            updateHud();
            return;
        }

        const ratio = aliveInvaders.length / state.invaders.length;
        const stepInterval = Math.max(0.08, (0.5 - (state.wave - 1) * 0.05) * (0.25 + ratio * 0.75));
        state.invStepTimer -= dt;
        if (state.invStepTimer <= 0) {
            state.invStepTimer = stepInterval;
            state.invFrame = 1 - state.invFrame;

            const stepX = (13 + state.wave * 1.5) * state.invDir;
            let hitEdge = false;
            for (const inv of aliveInvaders) {
                if (inv.x + stepX < 32 || inv.x + stepX > state.width - 32) {
                    hitEdge = true;
                    break;
                }
            }

            if (hitEdge) {
                state.invDir *= -1;
                for (const inv of aliveInvaders) {
                    inv.y += 15;
                    if (inv.y >= p.y - 34) {
                        state.lives = 0;
                        endGame();
                        return;
                    }
                }
            } else {
                for (const inv of aliveInvaders) {
                    inv.x += stepX;
                }
            }
        }

        // CWE bugs fire glitch sparks
        state.enemyFireTimer -= dt;
        if (state.enemyFireTimer <= 0 && aliveInvaders.length) {
            const shooter = aliveInvaders[Math.floor(Math.random() * aliveInvaders.length)];
            state.enemyBullets.push({
                x: shooter.x,
                y: shooter.y + 16,
                vy: 195 + state.wave * 18,
                phase: Math.random() * Math.PI * 2,
            });
            state.enemyFireTimer = Math.max(0.36, 1.12 - state.wave * 0.1) + Math.random() * 0.35;
        }

        // Player SPEC bolts
        for (let i = state.bullets.length - 1; i >= 0; i--) {
            const b = state.bullets[i];
            b.y += b.vy * dt;
            if (b.y < 24) {
                state.bullets.splice(i, 1);
                continue;
            }

            let hit = false;
            for (const shield of state.shields) {
                for (const blk of shield.blocks) {
                    if (blk.alive && b.x >= blk.x - 2 && b.x <= blk.x + blk.size + 2 && b.y >= blk.y && b.y <= blk.y + blk.size) {
                        blk.alive = false;
                        hit = true;
                        break;
                    }
                }
                if (hit) break;
            }
            if (hit) {
                state.bullets.splice(i, 1);
                continue;
            }

            if (
                state.ufo &&
                Math.abs(b.x - state.ufo.x) < state.ufo.w * 0.55 &&
                Math.abs(b.y - state.ufo.y) < state.ufo.h * 0.75
            ) {
                spawnParticles(state.ufo.x, state.ufo.y, '#facc15', 20);
                addPopup(state.ufo.x, state.ufo.y + 18, COPY[getLang()].ufoHit, '#facc15');
                addScore(100);
                window.Arcade.moment('power');
                window.Arcade.egg('zeroday');
                state.ufo = null;
                state.bullets.splice(i, 1);
                continue;
            }

            for (const inv of aliveInvaders) {
                if (Math.abs(b.x - inv.x) < inv.w * 0.54 && Math.abs(b.y - inv.y) < inv.h * 0.68) {
                    inv.alive = false;
                    window.Arcade.moment('hit');
                    spawnParticles(inv.x, inv.y, inv.burst, 14);
                    addPopup(inv.x, inv.y - 12, `${inv.cwe} +${inv.points}`, inv.labelColor);
                    addScore(inv.points);
                    state.bullets.splice(i, 1);
                    break;
                }
            }
        }

        // Enemy glitch sparks
        for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
            const eb = state.enemyBullets[i];
            eb.y += eb.vy * dt;
            eb.phase += dt * 16;
            if (eb.y > state.height + 14) {
                state.enemyBullets.splice(i, 1);
                continue;
            }

            let hit = false;
            for (const shield of state.shields) {
                for (const blk of shield.blocks) {
                    if (blk.alive && eb.x >= blk.x - 2 && eb.x <= blk.x + blk.size + 2 && eb.y >= blk.y && eb.y <= blk.y + blk.size) {
                        blk.alive = false;
                        spawnParticles(eb.x, eb.y, '#ef4444', 6);
                        hit = true;
                        break;
                    }
                }
                if (hit) break;
            }
            if (hit) {
                state.enemyBullets.splice(i, 1);
                continue;
            }

            if (Math.abs(eb.x - p.x) < p.w * 0.48 && Math.abs(eb.y - p.y) < p.h * 0.55) {
                state.enemyBullets.splice(i, 1);
                damagePlayer();
            }
        }

        for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.life -= dt;
            if (pt.life <= 0) state.particles.splice(i, 1);
        }
        for (let i = state.popups.length - 1; i >= 0; i--) {
            const pop = state.popups[i];
            pop.y -= 26 * dt;
            pop.life -= dt;
            if (pop.life <= 0) state.popups.splice(i, 1);
        }
    }

    function drawColorMatrix(matrix, palette, cx, cy, px) {
        const rows = matrix.length;
        const cols = matrix[0].length;
        const ox = cx - (cols * px) / 2;
        const oy = cy - (rows * px) / 2;
        for (let r = 0; r < rows; r++) {
            const row = matrix[r];
            for (let c = 0; c < cols; c++) {
                const ch = row[c];
                if (ch === '.') continue;
                const color = palette[ch];
                if (!color) continue;
                ctx.fillStyle = color;
                ctx.fillRect(Math.round(ox + c * px), Math.round(oy + r * px), Math.ceil(px), Math.ceil(px));
            }
        }
    }

    function drawBackdrop() {
        const w = state.width;
        const h = state.height;

        // Deep space / cyber-arcade sky gradient
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#040814');
        sky.addColorStop(0.58, '#081226');
        sky.addColorStop(1, '#0d1d3a');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Soft upper cobalt & teal nebula glow
        const neb1 = ctx.createRadialGradient(w * 0.25, h * 0.28, 10, w * 0.25, h * 0.28, w * 0.36);
        neb1.addColorStop(0, 'rgba(37, 99, 235, 0.16)');
        neb1.addColorStop(1, 'rgba(37, 99, 235, 0)');
        ctx.fillStyle = neb1;
        ctx.fillRect(0, 0, w, h);

        const neb2 = ctx.createRadialGradient(w * 0.78, h * 0.22, 10, w * 0.78, h * 0.22, w * 0.32);
        neb2.addColorStop(0, 'rgba(13, 148, 136, 0.14)');
        neb2.addColorStop(1, 'rgba(13, 148, 136, 0)');
        ctx.fillStyle = neb2;
        ctx.fillRect(0, 0, w, h);

        // Twinkling parallax stars
        for (const st of state.stars) {
            const a = st.alpha * (0.65 + Math.sin(st.twinkle) * 0.35);
            ctx.globalAlpha = a;
            ctx.fillStyle = st.tint;
            ctx.fillRect(st.x, st.y, st.size, st.size);
        }
        ctx.globalAlpha = 1;

        // Subtle perspective cyber-grid floor at the bottom
        const horizonY = h - 74;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
        ctx.lineWidth = 1;
        for (let gy = horizonY; gy <= h; gy += 16) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(w, gy);
            ctx.stroke();
        }
        const vanishX = w / 2;
        for (let i = -8; i <= 8; i++) {
            ctx.beginPath();
            ctx.moveTo(vanishX + i * 38, horizonY);
            ctx.lineTo(vanishX + i * 96, h);
            ctx.stroke();
        }

        // Subtle CRT scanlines
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let sy = 0; sy < h; sy += 4) {
            ctx.fillRect(0, sy, w, 1);
        }
    }

    function drawInCanvasHud() {
        const w = state.width;
        ctx.fillStyle = 'rgba(4, 8, 20, 0.72)';
        ctx.fillRect(0, 0, w, 28);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 28.5);
        ctx.lineTo(w, 28.5);
        ctx.stroke();

        const padScore = String(state.score).padStart(6, '0');
        const padBest = String(state.best).padStart(6, '0');
        const padWave = String(state.wave).padStart(2, '0');

        ctx.font = '700 11.5px "JetBrains Mono", monospace';
        ctx.textBaseline = 'middle';

        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('SCORE', 14, 14);
        ctx.fillStyle = '#5eead4';
        ctx.fillText(padScore, 60, 14);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`HI-SCORE ${padBest}`, w * 0.5, 14);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#93c5fd';
        ctx.fillText(`WAVE ${padWave}`, w - 14, 14);
    }

    const locate = ({ x, y }) => {
        const rect = canvas.getBoundingClientRect();
        return { x: rect.left + (x * rect.width) / state.width, y: rect.top + (y * rect.height) / state.height };
    };

    function drawFrame() {
        ctx.save();
        if (state.shake > 0) {
            const mag = state.shake * 14;
            ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
        }

        drawBackdrop();

        // Harness Shields (SDD, CWE, TEST)
        for (const shield of state.shields) {
            for (const blk of shield.blocks) {
                if (!blk.alive) continue;
                ctx.fillStyle = 'rgba(45, 212, 191, 0.85)';
                ctx.fillRect(blk.x, blk.y, blk.size - 0.8, blk.size - 0.8);
            }
            ctx.fillStyle = '#94a3b8';
            ctx.font = '600 9.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(shield.label, shield.cx, shield.y);
        }

        // Mystery 0-Day Moth Bug
        if (state.ufo) {
            const mothFrame = Math.floor(state.elapsed * 8) % 2;
            drawColorMatrix(BUG_SPRITES.moth.frames[mothFrame], BUG_SPRITES.moth.palette, state.ufo.x, state.ufo.y, 2.8);
            ctx.fillStyle = '#facc15';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('0-DAY', state.ufo.x, state.ufo.y + 16);
        }

        // Marching Pixel-Art CWE Bugs + their CWE IDs
        const pxSize = state.width < 520 ? 2.2 : 2.6;
        ctx.font = '600 8.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        for (const inv of state.invaders) {
            if (!inv.alive) continue;
            const def = BUG_SPRITES[inv.type];
            drawColorMatrix(def.frames[state.invFrame], def.palette, inv.x, inv.y - 3, pxSize);
            ctx.fillStyle = inv.labelColor;
            ctx.fillText(inv.cwe, inv.x, inv.y + 18);
        }

        // Player AI Agent Sprite
        const p = state.player;
        const blinkSkip = p.invuln > 0 && Math.floor(p.invuln * 16) % 2 === 0;
        if (!blinkSkip) {
            const agentFrame = Math.floor(state.elapsed * 10) % 2;
            const agentPx = state.width < 520 ? 2.6 : 2.9;
            drawColorMatrix(AGENT_SPRITE.frames[agentFrame], AGENT_SPRITE.palette, p.x, p.y - 2, agentPx);

            ctx.fillStyle = '#93c5fd';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('AGENT', p.x, p.y + 23);
        }

        window.Arcade.aura(ctx, state.running ? { x: p.x, y: p.y, r: 32 } : null);
        if (state.running) window.Arcade.locate = locate;

        // Player SPEC Energy Bolts
        for (const b of state.bullets) {
            window.Arcade.glow(ctx, '45, 212, 191', b.x, b.y, 26, 0.55);
            ctx.fillStyle = '#5eead4';
            ctx.fillRect(b.x - 1.75, b.y - 9, 3.5, 16);
        }

        // Bug Glitch Zig-Zag Sparks
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2.2;
        for (const eb of state.enemyBullets) {
            window.Arcade.glow(ctx, '248, 90, 90', eb.x, eb.y, 20, 0.5);
            const zig = Math.sin(eb.phase) > 0 ? 3 : -3;
            ctx.beginPath();
            ctx.moveTo(eb.x - zig, eb.y - 7);
            ctx.lineTo(eb.x + zig, eb.y - 2);
            ctx.lineTo(eb.x - zig, eb.y + 3);
            ctx.lineTo(eb.x + zig, eb.y + 8);
            ctx.stroke();
        }

        // Particles
        for (const pt of state.particles) {
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            window.Arcade.glow(ctx, '255, 170, 90', pt.x, pt.y, pt.size * 3, 0.35 * Math.max(0, pt.life / pt.maxLife));
            ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }
        ctx.globalAlpha = 1;

        // Popups
        for (const pop of state.popups) {
            ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
            ctx.fillStyle = pop.color;
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(pop.text, pop.x, pop.y);
        }
        ctx.globalAlpha = 1;

        drawInCanvasHud();
        ctx.restore();
    }

    // Clanky dodges the sparks that fall near him and otherwise lines up with the closest bug
    function autopilot() {
        const p = state.player;
        const spark = state.enemyBullets.find((b) => Math.abs(b.x - p.x) < 30 && b.y > p.y - 150 && b.y < p.y + 10);
        const bugs = state.invaders.filter((inv) => inv.alive);
        const near = bugs.reduce((best, inv) => (!best || Math.abs(inv.x - p.x) - inv.y * 0.4 < Math.abs(best.x - p.x) - best.y * 0.4 ? inv : best), null);
        let step = near ? near.x + state.invDir * 14 - p.x : 0;
        if (spark) step = p.x < 60 ? 1 : p.x > state.width - 60 ? -1 : p.x - spark.x || 1;
        else if (Math.abs(step) < 10) step = 0;
        keys.left = step < 0;
        keys.right = step > 0;
        if (near && Math.abs(near.x - p.x) < 34) firePlayerBullet();
    }
    window.addEventListener('arcade:pilot', () => {
        keys.left = false;
        keys.right = false;
        keys.fire = false;
    });

    function loop(now) {
        if (!state.running) {
            drawFrame();
            return;
        }
        const dt = Math.max(0, Math.min(0.05, (now - state.lastTime) / 1000));
        state.lastTime = now;
        if (window.Arcade.pilot === 'invaders') autopilot();
        update(dt * window.Arcade.speed());
        drawFrame();
        if (state.running) requestAnimationFrame(loop);
    }

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
        if (!state.running) return;
        // Leave Space and arrows to the focused control, or the page cannot be used mid-game
        if (e.target instanceof Element && e.target.closest('a, button, input, textarea, [tabindex="0"]')) return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            keys.left = true;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            keys.right = true;
        } else if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            e.preventDefault();
            keys.fire = true;
            firePlayerBullet();
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
        else if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.fire = false;
    });

    function moveToPointer(e) {
        const rect = canvas.getBoundingClientRect();
        state.player.x = Math.min(state.width - 28, Math.max(28, e.clientX - rect.left));
    }

    canvas.addEventListener('pointerdown', (e) => {
        if (!state.running) return;
        state.pointerActive = true;
        moveToPointer(e);
        firePlayerBullet();
    });

    canvas.addEventListener('pointermove', (e) => {
        if (!state.running) return;
        if (state.pointerActive || e.pointerType === 'mouse') {
            moveToPointer(e);
        }
    });

    window.addEventListener('pointerup', () => {
        state.pointerActive = false;
    });

    function bindHold(btn, prop) {
        if (!btn) return;
        btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            keys[prop] = true;
            if (prop === 'fire') firePlayerBullet();
        });
        const release = () => {
            keys[prop] = false;
        };
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointerleave', release);
        btn.addEventListener('pointercancel', release);
    }

    bindHold(mobileLeftBtn, 'left');
    bindHold(mobileRightBtn, 'right');
    bindHold(mobileFireBtn, 'fire');

    if (startBtn) startBtn.addEventListener('click', startGame);

    window.addEventListener('arcade:focus', (e) => {
        if (e.detail === 'invaders') {
            resize();
        } else if (state.running) {
            state.running = false;
            if (overlay) overlay.hidden = false;
        }
    });

    const docObserver = new MutationObserver(() => {
        if (!state.running && state.score === 0) {
            const t = COPY[getLang()];
            if (overlayTitle) overlayTitle.textContent = t.readyTitle;
            if (overlaySub) overlaySub.textContent = t.readySub;
            if (startBtn) startBtn.textContent = t.start;
        }
        if (!state.running) drawFrame();
    });
    docObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-theme'] });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    updateHud();
})();
