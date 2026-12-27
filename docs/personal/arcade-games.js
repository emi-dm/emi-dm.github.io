/**
 * Classic Pac-Man — Arcade Machine
 * Announces final score with `arcade:over` so arcade.js awards tokens.
 */
(function () {
    const getLang = () => (document.documentElement.lang === 'es' ? 'es' : 'en');
    const { Arcade } = window;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const byId = (id) => document.getElementById(id);
    const finish = (game, score, story) => window.dispatchEvent(new CustomEvent('arcade:over', { detail: { game, score, story } }));

    function readBest(id) {
        try {
            return Number(localStorage.getItem(`arcade_best_${id}`)) || 0;
        } catch (_) {
            return 0;
        }
    }

    function hud(id) {
        let best = readBest(id);
        const show = (score) => {
            if (score > best && !Arcade.assisted) {
                best = score;
                try {
                    localStorage.setItem(`arcade_best_${id}`, String(best));
                } catch (_) {
                    // Record lasts until the page is closed
                }
            }
            byId(`${id}-score`).textContent = String(score);
            byId(`${id}-best`).textContent = String(best);
        };
        show(0);
        return show;
    }

    const onLanguage = (callback) => new MutationObserver(callback).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang'],
    });

    const FIELD_W = 480;
    const FIELD_H = 300;

    function canvasMachine(id, copy, game) {
        const canvas = byId(`${id}-canvas`);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const overlay = byId(`${id}-overlay`);
        const title = byId(`${id}-overlay-title`);
        const sub = byId(`${id}-overlay-sub`);
        const start = byId(`${id}-start-btn`);
        const showScore = hud(id);
        let running = false;
        let last = 0;
        let view = { scale: 1, x: 0, y: 0 };
        let finalScore = null;
        let bits = [];
        let quake = 0;
        let gain = 0;
        let gainAt = 0;

        const machine = {
            score: 0,
            add(points) {
                machine.score += Arcade.points(points);
                showScore(machine.score);
                if (!Arcade.left('double')) return;
                gain += Arcade.points(points);
                const now = performance.now();
                const hero = game.hero?.();
                if (now - gainAt < 420 || !hero) return;
                machine.pop(`+${gain}`, hero.x, hero.y - hero.r, '#ffe08a');
                gain = 0;
                gainAt = now;
            },
            burst(x, y, color, count = 12) {
                for (let i = 0; i < count; i++) {
                    const angle = (i / count) * Math.PI * 2 + Math.random();
                    const speed = 42 + Math.random() * 115;
                    bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color, size: 2 + Math.floor(Math.random() * 3), left: 0.5 });
                }
            },
            pop(text, x, y, color = '#ffffff') {
                bits.push({ x, y, vx: 0, vy: -34, color, text, left: 0.85 });
            },
            shake() {
                Arcade.moment('hurt');
                quake = still.matches ? 0 : 0.35;
            },
            over() {
                running = false;
                finalScore = machine.score;
                canvas.style.touchAction = '';
                texts();
                overlay.hidden = false;
                finish(id, finalScore);
                if (document.activeElement === canvas) start.focus({ preventScroll: true });
            },
        };

        function texts() {
            const t = copy[getLang()];
            const ended = finalScore !== null;
            title.textContent = ended ? t.over : t.title;
            sub.textContent = ended ? `${t.score}: ${finalScore}` : t.help;
            start.textContent = ended ? t.again : t.start;
        }

        function draw() {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.fillStyle = '#06080f';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
            ctx.fillStyle = '#080c17';
            ctx.fillRect(0, 0, FIELD_W, FIELD_H);
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, FIELD_W, FIELD_H);
            ctx.clip();
            if (quake > 0) ctx.translate(Math.round(Math.sin(quake * 90) * 5 * quake), Math.round(Math.cos(quake * 70) * 4 * quake));
            game.draw(ctx);
            Arcade.aura(ctx, running && game.hero ? game.hero() : null);
            if (running) Arcade.locate = locate;
            bits.forEach((bit) => {
                ctx.fillStyle = bit.color;
                ctx.globalAlpha = Math.min(1, bit.left * 4);
                if (bit.text) {
                    ctx.font = '700 13px "JetBrains Mono", monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText(bit.text, bit.x, bit.y);
                } else {
                    ctx.fillRect(Math.round(bit.x), Math.round(bit.y), bit.size, bit.size);
                }
            });
            ctx.globalAlpha = 1;
            ctx.restore();
        }

        const locate = ({ x, y }) => {
            const rect = canvas.getBoundingClientRect();
            const ratio = rect.width / canvas.width;
            return { x: rect.left + (view.x + x * view.scale) * ratio, y: rect.top + (view.y + y * view.scale) * ratio };
        };

        function resize() {
            const { clientWidth: width, clientHeight: height } = canvas.parentElement;
            if (!width) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            const scale = Math.min(width / FIELD_W, height / FIELD_H) * dpr;
            view = { scale, x: (canvas.width - FIELD_W * scale) / 2, y: (canvas.height - FIELD_H * scale) / 2 };
            draw();
        }

        function loop(now) {
            if (!running) return;
            const dt = Math.max(0, Math.min((now - last) / 1000, 0.04));
            last = now;
            if (Arcade.pilot === id) game.pilot(dt);
            quake = Math.max(0, quake - dt);
            bits.forEach((bit) => {
                bit.x += bit.vx * dt;
                bit.y += bit.vy * dt;
                if (!bit.text) bit.vy += 240 * dt;
                bit.left -= dt;
            });
            bits = bits.filter((bit) => bit.left > 0);
            game.update(dt * Arcade.speed(), machine);
            draw();
            if (running) requestAnimationFrame(loop);
        }

        start.addEventListener('click', () => {
            machine.score = 0;
            showScore(0);
            bits = [];
            quake = 0;
            game.reset();
            running = true;
            overlay.hidden = true;
            canvas.style.touchAction = 'none';
            canvas.focus({ preventScroll: true });
            last = performance.now();
            requestAnimationFrame(loop);
        });

        const keys = (down) => (event) => {
            if (!running || (event.target instanceof Element && event.target.closest('a, button'))) return;
            if (game.key(event.key, down)) event.preventDefault();
        };
        window.addEventListener('keydown', keys(true));
        window.addEventListener('keyup', keys(false));

        const toField = (event) => {
            const rect = canvas.getBoundingClientRect();
            const ratio = canvas.width / rect.width;
            return {
                x: ((event.clientX - rect.left) * ratio - view.x) / view.scale,
                y: ((event.clientY - rect.top) * ratio - view.y) / view.scale,
            };
        };
        canvas.addEventListener('pointerdown', (event) => running && game.pointer('down', toField(event)));
        canvas.addEventListener('pointermove', (event) => running && game.pointer('move', toField(event)));

        document.querySelectorAll(`[data-game="${id}"][data-key]`).forEach((button) => {
            const press = (down) => () => game.key(button.dataset.key, down);
            button.addEventListener('pointerdown', press(true));
            ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => button.addEventListener(type, press(false)));
            button.addEventListener('click', (event) => {
                if (event.detail === 0) {
                    game.key(button.dataset.key, true);
                    setTimeout(press(false), 120);
                }
            });
        });

        window.addEventListener('arcade:focus', (event) => {
            if (event.detail === id) {
                resize();
            } else if (running) {
                running = false;
                overlay.hidden = false;
            }
        });
        onLanguage(texts);
        game.reset();
        texts();
        new ResizeObserver(resize).observe(canvas.parentElement);
    }

    /* Classic Pac-Man ------------------------------------------------------ */
    (function pacmanGame() {
        const CELL = 20;
        const LEFT = 10;
        // Left half of the maze; the right half mirrors it. "." dot, "o" power pellet.
        const MAZE = [
            '############',
            '#..........#',
            '#.##.#####.#',
            '#o##.#####.#',
            '#...........',
            '#.##.#.#####',
            '#....#......',
            '####.##.##  ',
            '#....#......',
            '#.##.#.#####',
            '#..........#',
            '#o##.#####.#',
            '#.##.#####.#',
            '#..........P',
            '############',
        ].map((row) => row + [...row.slice(0, -1)].reverse().join(''));
        const HOME = [11, 7];
        const GHOSTS = [
            { name: 'Blinky', color: '#ff4b55', corner: [21, 1] },
            { name: 'Pinky', color: '#ff8ad4', corner: [1, 1] },
            { name: 'Inky', color: '#38e8ff', corner: [1, 13] },
            { name: 'Clyde', color: '#ffaa3b', corner: [21, 13] },
        ];
        const WAYS = [[0, -1], [-1, 0], [0, 1], [1, 0]];
        const KEYS = {
            arrowup: WAYS[0], w: WAYS[0], arrowleft: WAYS[1], a: WAYS[1],
            arrowdown: WAYS[2], s: WAYS[2], arrowright: WAYS[3], d: WAYS[3],
        };
        const open = (x, y) => MAZE[y]?.[x] !== undefined && MAZE[y][x] !== '#';
        const at = (one) => [one.x + one.dir[0] * one.t, one.y + one.dir[1] * one.t];
        let food;
        let player;
        let ghosts;
        let wanted;
        let lives;
        let level;
        let wait;
        let power;
        let chain;
        let clock;
        let popup;
        let from;

        function fill() {
            food = new Map();
            MAZE.forEach((row, y) => [...row].forEach((cell, x) => {
                if (cell === '.' || cell === 'o') food.set(y * 100 + x, cell);
            }));
        }

        function place() {
            player = { x: 11, y: 13, dir: [0, 0], face: 0, t: 0 };
            ghosts = GHOSTS.map((ghost, i) => ({ ...ghost, x: HOME[0] + (i % 3) - 1, y: HOME[1], dir: [0, 0], t: 0, delay: i * 2.2, scared: false }));
            wanted = null;
            power = 0;
            wait = 0.9;
        }

        function advance(one, distance, choose) {
            let rest = distance;
            while (rest > 0) {
                if (one.t === 0) {
                    one.dir = choose(one);
                    if (!one.dir[0] && !one.dir[1]) return;
                }
                const step = Math.min(rest, 1 - one.t);
                one.t += step;
                rest -= step;
                if (one.t > 0.9999) {
                    one.x += one.dir[0];
                    one.y += one.dir[1];
                    one.t = 0;
                }
            }
        }

        function steer(one) {
            if (wanted && open(one.x + wanted[0], one.y + wanted[1])) return wanted;
            return open(one.x + one.dir[0], one.y + one.dir[1]) ? one.dir : [0, 0];
        }

        function target(ghost, i) {
            const [x, y] = [player.x, player.y];
            if (clock % 26 < 6) return ghost.corner;
            if (i === 1) return [x + player.dir[0] * 4, y + player.dir[1] * 4];
            if (i === 2) return Math.hypot(ghost.x - x, ghost.y - y) > 6 ? [x, y] : ghost.corner;
            if (i === 3 && Math.random() < 0.4) return [Math.random() * 22, Math.random() * 14];
            return [x, y];
        }

        const hunt = (i) => (ghost) => {
            const ways = WAYS.filter(([dx, dy]) => open(ghost.x + dx, ghost.y + dy));
            const ahead = ways.filter(([dx, dy]) => dx !== -ghost.dir[0] || dy !== -ghost.dir[1] || (!dx && !dy));
            const options = ahead.length ? ahead : ways;
            if (ghost.scared) return options[Math.floor(Math.random() * options.length)];
            const [tx, ty] = target(ghost, i);
            const far = ([dx, dy]) => Math.hypot(ghost.x + dx - tx, ghost.y + dy - ty);
            return options.reduce((best, way) => (far(way) < far(best) ? way : best));
        };

        let neon = null;
        function paintMaze() {
            neon = document.createElement('canvas');
            neon.width = FIELD_W * 3;
            neon.height = FIELD_H * 3;
            const pen = neon.getContext('2d');
            pen.scale(3, 3);
            const edges = new Path2D();
            MAZE.forEach((row, y) => [...row].forEach((cell, x) => {
                if (cell !== '#') return;
                pen.fillStyle = '#0d1838';
                pen.fillRect(LEFT + x * CELL, y * CELL, CELL + 0.4, CELL + 0.4);
                const [left, top] = [LEFT + x * CELL, y * CELL];
                const atEdge = 3;
                const wall = (dx, dy) => MAZE[y + dy]?.[x + dx] === '#';
                const [w, e, n, s] = [wall(-1, 0), wall(1, 0), wall(0, -1), wall(0, 1)];
                const tube = (x1, y1, x2, y2) => {
                    edges.moveTo(left + x1, top + y1);
                    edges.lineTo(left + x2, top + y2);
                };
                if (open(x, y - 1)) tube(w ? 0 : atEdge, atEdge, e ? CELL : CELL - atEdge, atEdge);
                if (open(x, y + 1)) tube(w ? 0 : atEdge, CELL - atEdge, e ? CELL : CELL - atEdge, CELL - atEdge);
                if (open(x - 1, y)) tube(atEdge, n ? 0 : atEdge, atEdge, s ? CELL : CELL - atEdge);
                if (open(x + 1, y)) tube(CELL - atEdge, n ? 0 : atEdge, CELL - atEdge, s ? CELL : CELL - atEdge);
                [[-1, -1, w && n, 0, 0], [1, -1, e && n, CELL, 0], [-1, 1, w && s, 0, CELL], [1, 1, e && s, CELL, CELL]].forEach(([dx, dy, both, cx, cy]) => {
                    if (!both || !open(x + dx, y + dy)) return;
                    edges.moveTo(left + cx, top + cy - dy * atEdge);
                    edges.lineTo(left + cx - dx * atEdge, top + cy - dy * atEdge);
                    edges.lineTo(left + cx - dx * atEdge, top + cy);
                });
            }));
            pen.lineCap = 'round';
            pen.lineJoin = 'round';
            [['#1d4ed8', 5, 0.4, 28], ['#3b82f6', 2.2, 1, 14], ['#dbeafe', 0.8, 0.9, 0]].forEach(([color, width, alpha, blur]) => {
                pen.globalAlpha = alpha;
                pen.strokeStyle = color;
                pen.lineWidth = width;
                pen.shadowColor = '#3b82f6';
                pen.shadowBlur = blur;
                pen.stroke(edges);
            });
        }

        function drawGhost(ctx, ghost, x, y) {
            const ending = power < 1.8 && Math.floor(power * 7) % 2;
            const body = ghost.scared ? (ending ? '#e2e8f0' : '#2563eb') : ghost.color;
            const r = 8.2;
            const wiggle = Math.floor(clock * 9) % 2;

            ctx.save();
            ctx.translate(x, y);
            ctx.fillStyle = body;
            ctx.beginPath();
            ctx.arc(0, -1.5, r, Math.PI, 0, false);
            ctx.lineTo(r, 7.2);
            // Animated wavy ghost skirt
            const waves = 3;
            const step = (r * 2) / waves;
            for (let i = 0; i < waves; i++) {
                const sx = r - i * step;
                const mid = sx - step * 0.5;
                const ex = sx - step;
                const dip = (i + wiggle) % 2 ? 4.4 : 8.2;
                ctx.quadraticCurveTo(mid, dip, ex, 7.2);
            }
            ctx.closePath();
            ctx.fill();

            if (ghost.scared) {
                const face = ending ? '#dc2626' : '#f8fafc';
                ctx.fillStyle = face;
                ctx.fillRect(-3.8, -3, 2.2, 2.2);
                ctx.fillRect(1.6, -3, 2.2, 2.2);
                ctx.strokeStyle = face;
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(-4.5, 2.5);
                for (let i = 0; i < 4; i++) ctx.lineTo(-4.5 + (i + 0.5) * 2.25, i % 2 ? 1.4 : 3.2);
                ctx.stroke();
            } else {
                const dx = ghost.dir[0] * 1.4;
                const dy = ghost.dir[1] * 1.4;
                [-3.2, 3.2].forEach((ex) => {
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.ellipse(ex, -2, 2.5, 3.1, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#0f172a';
                    ctx.beginPath();
                    ctx.arc(ex + dx, -2 + dy, 1.35, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
            ctx.restore();
        }

        function drawPacman(ctx, x, y, radius, angle, mouth) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.fillStyle = power > 0 ? '#fde047' : '#facc15';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, radius, mouth, Math.PI * 2 - mouth);
            ctx.closePath();
            ctx.fill();
            // Subtle specular highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.beginPath();
            ctx.arc(-radius * 0.2, -radius * 0.42, radius * 0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        canvasMachine('pacman', {
            en: { title: 'Pac-Man', help: 'Clear the maze, dodge the four ghosts, and grab power pellets to turn the tables. Arrows, W A S D or swipe.', start: 'Play', again: 'Play again', over: 'Game Over', score: 'Score' },
            es: { title: 'Pac-Man', help: 'Limpia el laberinto, esquiva a los cuatro fantasmas y coge las bolas de energía para comértelos. Flechas, W A S D o desliza.', start: 'Jugar', again: 'Jugar otra vez', over: 'Fin de partida', score: 'Puntos' },
        }, {
            reset() {
                lives = 3;
                level = 1;
                clock = 0;
                popup = null;
                from = null;
                fill();
                place();
            },
            key(key, down) {
                const way = KEYS[key.toLowerCase()];
                if (way && down) wanted = way;
                return Boolean(way);
            },
            hero() {
                const [x, y] = at(player);
                return { x: LEFT + (x + 0.5) * CELL, y: (y + 0.5) * CELL, r: 16 };
            },
            pilot() {
                const moving = player.t > 0;
                const start = moving ? [player.x + player.dir[0], player.y + player.dir[1]] : [player.x, player.y];
                const threats = ghosts.filter((g) => !g.scared && g.delay <= 0).map(at);
                const risky = (x, y) => threats.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) < 2.6);
                if (moving && risky(...start) && !risky(player.x, player.y)) {
                    wanted = [-player.dir[0], -player.dir[1]];
                    return;
                }
                const prey = power > 2 ? ghosts.filter((g) => g.scared && g.delay <= 0).map((g) => g.y * 100 + g.x) : [];
                const seen = new Set([start[1] * 100 + start[0]]);
                const queue = [[...start, null]];
                while (queue.length) {
                    const [x, y, first] = queue.shift();
                    if (first && (food.has(y * 100 + x) || prey.includes(y * 100 + x))) {
                        wanted = first;
                        return;
                    }
                    WAYS.forEach((way) => {
                        const [nx, ny] = [x + way[0], y + way[1]];
                        const spot = ny * 100 + nx;
                        if (!open(nx, ny) || seen.has(spot) || risky(nx, ny)) return;
                        seen.add(spot);
                        queue.push([nx, ny, first || way]);
                    });
                }
                const distance = ([dx, dy]) => Math.min(99, ...threats.map(([bx, by]) => Math.hypot(bx - start[0] - dx, by - start[1] - dy)));
                const ways = WAYS.filter(([dx, dy]) => open(start[0] + dx, start[1] + dy));
                wanted = ways.reduce((best, way) => (distance(way) > distance(best) ? way : best));
            },
            pointer(type, point) {
                if (type === 'down') from = point;
                if (type !== 'move' || !from) return;
                const dx = point.x - from.x;
                const dy = point.y - from.y;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
                wanted = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
                from = point;
            },
            update(dt, machine) {
                if (popup && (popup.left -= dt) <= 0) popup = null;
                if (wait > 0) {
                    wait -= dt;
                    return;
                }
                clock += dt;
                if (power > 0 && (power -= dt) <= 0) ghosts.forEach((g) => { g.scared = false; });

                if (wanted && player.t > 0 && wanted[0] === -player.dir[0] && wanted[1] === -player.dir[1]) {
                    player.x += player.dir[0];
                    player.y += player.dir[1];
                    player.dir = wanted;
                    player.t = 1 - player.t;
                }
                advance(player, 6.8 * dt, steer);
                if (player.dir[0] || player.dir[1]) player.face = Math.atan2(player.dir[1], player.dir[0]);

                const [px, py] = at(player);
                const spot = Math.round(py) * 100 + Math.round(px);
                const eaten = food.get(spot);
                if (eaten) {
                    food.delete(spot);
                    machine.add(eaten === 'o' ? 50 : 10);
                    Arcade.moment(eaten === 'o' ? 'power' : 'flip');
                    if (eaten === 'o') {
                        machine.burst(LEFT + (px + 0.5) * CELL, (py + 0.5) * CELL, '#fef08a', 16);
                        power = Math.max(3.2, 7.2 - level * 0.6);
                        chain = 0;
                        ghosts.forEach((g) => { g.scared = true; });
                    }
                    if (!food.size) {
                        level += 1;
                        fill();
                        place();
                        return;
                    }
                }

                const speed = Math.min(6.6, 4.9 + level * 0.35);
                for (const [i, ghost] of ghosts.entries()) {
                    if (ghost.delay > 0) {
                        ghost.delay -= dt;
                        continue;
                    }
                    advance(ghost, (ghost.scared ? 3.2 : speed) * dt, hunt(i));
                    const [bx, by] = at(ghost);
                    if (Math.hypot(bx - px, by - py) > 0.75) continue;
                    if (ghost.scared) {
                        chain += 1;
                        const points = 200 * 2 ** (chain - 1);
                        machine.add(points);
                        popup = { x: bx, y: by, text: `+${points}`, left: 0.9 };
                        machine.burst(LEFT + (bx + 0.5) * CELL, (by + 0.5) * CELL, ghost.color, 18);
                        Arcade.moment('hit');
                        if (chain === 4) Arcade.egg('ghostsweep');
                        Object.assign(ghost, { x: HOME[0], y: HOME[1], dir: [0, 0], t: 0, delay: 2, scared: false });
                    } else if (Arcade.absorb()) {
                        Object.assign(ghost, { x: HOME[0], y: HOME[1], dir: [0, 0], t: 0, delay: 3 });
                    } else {
                        lives -= 1;
                        machine.burst(LEFT + (px + 0.5) * CELL, (py + 0.5) * CELL, '#facc15', 22);
                        machine.shake();
                        if (lives) place();
                        else machine.over();
                        return;
                    }
                }
            },
            draw(ctx) {
                const px = (x) => LEFT + (x + 0.5) * CELL;
                const py = (y) => (y + 0.5) * CELL;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                if (!neon) paintMaze();
                ctx.fillStyle = '#060914';
                ctx.fillRect(0, 0, FIELD_W, FIELD_H);
                ctx.drawImage(neon, 0, 0, FIELD_W, FIELD_H);

                food.forEach((kind, spot) => {
                    const x = px(spot % 100);
                    const y = py(Math.floor(spot / 100));
                    if (kind === 'o') {
                        const pulse = 4.6 + Math.sin(clock * 8) * 1.1;
                        Arcade.glow(ctx, '254, 240, 138', x, y, 16, 0.55);
                        ctx.fillStyle = '#fef08a';
                        ctx.beginPath();
                        ctx.arc(x, y, pulse, 0, Math.PI * 2);
                        ctx.fill();
                    } else {
                        Arcade.glow(ctx, '253, 224, 71', x, y, 6, 0.35);
                        ctx.fillStyle = '#fde68a';
                        ctx.beginPath();
                        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                });

                ghosts.forEach((ghost) => {
                    const [x, y] = at(ghost);
                    Arcade.glow(ctx, ghost.scared ? '59, 130, 246' : '255, 110, 110', px(x), py(y), 20, 0.28);
                    drawGhost(ctx, ghost, px(x), py(y));
                });

                const [x, y] = at(player);
                Arcade.glow(ctx, '250, 204, 21', px(x), py(y), 24, 0.32);
                const mouth = wait > 0 ? 0.35 : 0.08 + Math.abs(Math.sin(clock * 14)) * 0.58;
                drawPacman(ctx, px(x), py(y), 8.8, player.face, mouth);

                if (popup) {
                    ctx.fillStyle = '#ffffff';
                    ctx.font = '700 13px "JetBrains Mono", monospace';
                    ctx.fillText(popup.text, px(popup.x), py(popup.y));
                }
                for (let i = 0; i < lives; i++) {
                    drawPacman(ctx, LEFT + 12 + i * 16, 10, 5.5, 0, 0.45);
                }
            },
        });
    })();
})();
