/**
 * Arcade machines: Patch-Man, Prompt Runner, Context Snake, Firewall Breaker,
 * CWE Memory, Proxy Inspector and YOLO Deploy.
 * Every machine announces its final score with an `arcade:over` event;
 * arcade.js turns that score into tokens.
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
                    // The record lasts until the page is closed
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

    // Shared shell for the canvas machines: size, loop, start screen and keyboard.
    // Games draw on a fixed 480 × 300 field that is scaled to fit the stage.
    const FIELD_W = 480;
    const FIELD_H = 300;

    // Pixel art: one letter per color, a dot leaves the pixel empty
    function sprite(ctx, rows, colors, x, y, size) {
        rows.forEach((row, j) => {
            for (let i = 0; i < row.length; i++) {
                if (row[i] === '.') continue;
                ctx.fillStyle = colors[row[i]];
                // The extra hair of width hides the seams between pixels
                ctx.fillRect(x + i * size, y + j * size, size + 0.2, size + 0.2);
            }
        });
    }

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

        const machine = {
            score: 0,
            add(points) {
                machine.score += Arcade.points(points);
                showScore(machine.score);
            },
            // Effects shared by the games: square sparks, a floating text and a shake
            burst(x, y, color, count = 10) {
                for (let i = 0; i < count; i++) {
                    const angle = (i / count) * Math.PI * 2 + Math.random();
                    const speed = 40 + Math.random() * 110;
                    bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color, size: 2 + Math.floor(Math.random() * 3), left: 0.5 });
                }
            },
            pop(text, x, y, color = '#ffffff') {
                bits.push({ x, y, vx: 0, vy: -34, color, text, left: 0.8 });
            },
            // A lost life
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
                // Keyboard players land on "Play again"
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
            ctx.fillStyle = '#040814';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
            ctx.fillStyle = '#071534';
            ctx.fillRect(0, 0, FIELD_W, FIELD_H);
            // Nothing is drawn outside the field
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, FIELD_W, FIELD_H);
            ctx.clip();
            if (quake > 0) ctx.translate(Math.round(Math.sin(quake * 90) * 5 * quake), Math.round(Math.cos(quake * 70) * 4 * quake));
            game.draw(ctx);
            bits.forEach((bit) => {
                ctx.fillStyle = bit.color;
                if (bit.text) {
                    ctx.font = '700 13px "JetBrains Mono", monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText(bit.text, bit.x, bit.y);
                } else ctx.fillRect(Math.round(bit.x), Math.round(bit.y), bit.size, bit.size);
            });
            ctx.restore();
        }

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
            // The first frame can carry a time from before the click
            const dt = Math.max(0, Math.min((now - last) / 1000, 0.04));
            last = now;
            if (Arcade.pilot === id) game.pilot(dt);
            quake = Math.max(0, quake - dt);
            bits.forEach((bit) => {
                bit.x += bit.vx * dt;
                bit.y += bit.vy * dt;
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
            // Leave Space and arrows to the focused control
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
            // Keyboard and assistive technology activate the button without pointer events
            button.addEventListener('click', (event) => {
                if (event.detail === 0) {
                    game.key(button.dataset.key, true);
                    setTimeout(press(false), 120);
                }
            });
        });

        // Changing machine stops the current game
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

    /* Patch-Man ------------------------------------------------------------ */
    (function patchmanGame() {
        const CELL = 20;
        const LEFT = 10;
        // Left half of the maze; the right half mirrors it. "." token, "o" patch.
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
        const BUGS = [
            { name: 'SQLi', color: '#ff6b5e', corner: [21, 1] },
            { name: 'XSS', color: '#ff7ac0', corner: [1, 1] },
            { name: 'RCE', color: '#ff9d4d', corner: [1, 13] },
            { name: 'SSRF', color: '#a98bff', corner: [21, 13] },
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
        let bugs;
        let wanted;
        let lives;
        let level;
        let wait;
        let safe;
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
            bugs = BUGS.map((bug, i) => ({ ...bug, x: HOME[0] + (i % 3) - 1, y: HOME[1], dir: [0, 0], t: 0, delay: i * 2.2, scared: false }));
            wanted = null;
            safe = 0;
            wait = 1;
        }

        // Moves along the grid and asks for a new direction in the center of every cell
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

        function target(bug, i) {
            const [x, y] = [player.x, player.y];
            if (clock % 26 < 6) return bug.corner;
            // Each vulnerability attacks in its own way
            if (i === 1) return [x + player.dir[0] * 4, y + player.dir[1] * 4];
            if (i === 2) return Math.hypot(bug.x - x, bug.y - y) > 6 ? [x, y] : bug.corner;
            if (i === 3 && Math.random() < 0.4) return [Math.random() * 22, Math.random() * 14];
            return [x, y];
        }

        const hunt = (i) => (bug) => {
            const ways = WAYS.filter(([dx, dy]) => open(bug.x + dx, bug.y + dy));
            const ahead = ways.filter(([dx, dy]) => dx !== -bug.dir[0] || dy !== -bug.dir[1] || (!dx && !dy));
            const options = ahead.length ? ahead : ways;
            if (bug.scared) return options[Math.floor(Math.random() * options.length)];
            const [tx, ty] = target(bug, i);
            const far = ([dx, dy]) => Math.hypot(bug.x + dx - tx, bug.y + dy - ty);
            return options.reduce((best, way) => (far(way) < far(best) ? way : best));
        };

        // The legs of the bugs and the mouth of the agent move between two and three frames
        const BUG = [
            ['..X......X..', '...X....X...', '..XXXXXXXX..', '.XXXXXXXXXX.', 'XXWWXXXXWWXX', '.XWKXXXXWKX.', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', '.XXXXXXXXXX.', '..XXXXXXXX..', '.X..X..X..X.', 'X...X..X...X'],
            ['.X........X.', '..X......X..', '..XXXXXXXX..', 'XXXXXXXXXXXX', '.XWWXXXXWWX.', '.XWKXXXXWKX.', 'XXXXXXXXXXXX', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', '..XXXXXXXX..', '..X..XX..X..', '.X...XX...X.'],
        ];
        const AGENT = [
            ['...XXXXX...', '.XXXXXXXXX.', '.XXXXKXXXX.', 'XXXXXXXXXXX', 'XWWWXXXXXXX', 'XXWXXXXKKKK', 'XWWWXXXXXXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '.XXXXXXXXX.', '...XXXXX...'],
            ['...XXXXX...', '.XXXXXXXXX.', '.XXXXKXXXX.', 'XXXXXXXXXX.', 'XWWWXXXX...', 'XXWXXX.....', 'XWWWXXXX...', 'XXXXXXXXXX.', '.XXXXXXXXX.', '.XXXXXXXXX.', '...XXXXX...'],
            ['...XXXXX...', '.XXXXXXXX..', '.XXXXKXX...', 'XXXXXXX....', 'XWWWXX.....', 'XXWXX......', 'XWWWXX.....', 'XXXXXXX....', '.XXXXXXX...', '.XXXXXXXX..', '...XXXXX...'],
        ];

        function drawBug(ctx, bug, x, y) {
            const ending = safe < 1.6 && Math.floor(safe * 6) % 2;
            const color = bug.scared ? (ending ? '#e5f2fc' : '#2f78ff') : bug.color;
            sprite(ctx, BUG[Math.floor(clock * 8) % 2], { X: color, W: '#ffffff', K: '#00153c' }, x - 9, y - 10, 1.5);
            // The name goes on a small label, so that it can be read
            const name = bug.scared ? 'FIX' : bug.name;
            ctx.font = '700 7px "JetBrains Mono", monospace';
            ctx.fillStyle = '#040814';
            ctx.fillRect(x - name.length * 2.3 - 1.5, y + 2, name.length * 4.6 + 3, 8);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(name, x, y + 6.5);
        }

        canvasMachine('patchman', {
            en: { title: 'Patch-Man', help: 'Your agent eats tokens through the repo while SQLi, XSS, RCE and SSRF chase it. Pick up a patch and fix them. Arrows, W A S D or swipe.', start: 'Play', again: 'Play again', over: 'System compromised', score: 'Score' },
            es: { title: 'Patch-Man', help: 'Tu agente come tokens por el repo mientras SQLi, XSS, RCE y SSRF lo persiguen. Coge un parche y corrígelas. Flechas, W A S D o desliza el dedo.', start: 'Jugar', again: 'Jugar otra vez', over: 'Sistema comprometido', score: 'Puntos' },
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
            // Clanky goes to the nearest token by a path without bugs, or runs away
            pilot() {
                const moving = player.t > 0;
                const start = moving ? [player.x + player.dir[0], player.y + player.dir[1]] : [player.x, player.y];
                const threats = bugs.filter((bug) => !bug.scared && bug.delay <= 0).map(at);
                const risky = (x, y) => threats.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) < 2.6);
                if (moving && risky(...start) && !risky(player.x, player.y)) {
                    wanted = [-player.dir[0], -player.dir[1]];
                    return;
                }
                const prey = safe > 2 ? bugs.filter((bug) => bug.scared && bug.delay <= 0).map((bug) => bug.y * 100 + bug.x) : [];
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
                if (safe > 0 && (safe -= dt) <= 0) bugs.forEach((bug) => { bug.scared = false; });

                // Turning back does not wait for the next cell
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
                        machine.burst(LEFT + (px + 0.5) * CELL, (py + 0.5) * CELL, '#41d6a4', 14);
                        safe = Math.max(3, 7 - level * 0.6);
                        chain = 0;
                        bugs.forEach((bug) => { bug.scared = true; });
                    }
                    if (!food.size) {
                        level += 1;
                        fill();
                        place();
                        return;
                    }
                }

                const speed = Math.min(6.6, 4.9 + level * 0.35);
                for (const [i, bug] of bugs.entries()) {
                    if (bug.delay > 0) {
                        bug.delay -= dt;
                        continue;
                    }
                    advance(bug, (bug.scared ? 3.2 : speed) * dt, hunt(i));
                    const [bx, by] = at(bug);
                    if (Math.hypot(bx - px, by - py) > 0.75) continue;
                    if (bug.scared) {
                        chain += 1;
                        const points = 100 * 2 ** (chain - 1);
                        machine.add(points);
                        popup = { x: bx, y: by, text: `+${points}`, left: 0.9 };
                        machine.burst(LEFT + (bx + 0.5) * CELL, (by + 0.5) * CELL, bug.color, 16);
                        Arcade.moment('hit');
                        // The four bugs with a single patch
                        if (chain === 4) Arcade.egg('patchday');
                        Object.assign(bug, { x: HOME[0], y: HOME[1], dir: [0, 0], t: 0, delay: 2, scared: false });
                    } else if (Arcade.absorb()) {
                        Object.assign(bug, { x: HOME[0], y: HOME[1], dir: [0, 0], t: 0, delay: 3 });
                    } else {
                        lives -= 1;
                        machine.burst(LEFT + (px + 0.5) * CELL, (py + 0.5) * CELL, '#ffd23f', 22);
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
                ctx.lineWidth = 1;
                MAZE.forEach((row, y) => [...row].forEach((cell, x) => {
                    if (cell !== '#') return;
                    ctx.fillStyle = '#12336f';
                    ctx.fillRect(LEFT + x * CELL, y * CELL, CELL + 0.5, CELL + 0.5);
                    // Only the sides that face a corridor are lit
                    ctx.fillStyle = '#5b9bff';
                    WAYS.forEach(([dx, dy]) => {
                        if (!open(x + dx, y + dy)) return;
                        const w = dx ? 2 : CELL;
                        const h = dy ? 2 : CELL;
                        ctx.fillRect(LEFT + x * CELL + (dx > 0 ? CELL - 2 : 0), y * CELL + (dy > 0 ? CELL - 2 : 0), w, h);
                    });
                }));
                food.forEach((kind, spot) => {
                    const x = px(spot % 100);
                    const y = py(Math.floor(spot / 100));
                    ctx.fillStyle = kind === 'o' ? '#41d6a4' : '#ffbd45';
                    if (kind === 'o' && Math.floor(clock * 3) % 3 === 2) return;
                    if (kind === 'o') {
                        ctx.fillRect(x - 7, y - 2.5, 14, 5);
                        ctx.fillRect(x - 2.5, y - 7, 5, 14);
                    } else {
                        ctx.fillRect(x - 2, y - 2, 4, 4);
                    }
                });
                bugs.forEach((bug) => {
                    const [x, y] = at(bug);
                    drawBug(ctx, bug, px(x), py(y));
                });

                const [x, y] = at(player);
                const chew = [0, 1, 2, 1][Math.floor(clock * 14) % 4];
                ctx.save();
                ctx.translate(px(x), py(y));
                // Facing left is a mirror image, so that he is never upside down
                if (player.face > 3) ctx.scale(-1, 1);
                else ctx.rotate(player.face);
                sprite(ctx, AGENT[wait > 0 ? 1 : chew], { X: safe > 0 ? '#5ff2ea' : '#ffd23f', W: '#ffffff', K: '#00153c' }, -9.35, -9.35, 1.7);
                ctx.restore();

                if (popup) {
                    ctx.fillStyle = '#ffffff';
                    ctx.font = '700 13px "JetBrains Mono", monospace';
                    ctx.fillText(popup.text, px(popup.x), py(popup.y));
                }
                for (let i = 0; i < lives; i++) {
                    sprite(ctx, AGENT[1], { X: '#ffd23f', W: '#ffffff', K: '#00153c' }, LEFT + 6 + i * 16, 4, 1.1);
                }
            },
        });
    })();

    /* Prompt Runner -------------------------------------------------------- */
    // Tokens fill the context and raise the multiplier, but nothing counts until it is compacted.
    // A full context makes the agent hallucinate: up is down for a while.
    (function runnerGame() {
        const LANES = 5;
        const TOP = 46;
        const LANE_H = 48;
        const AGENT_X = 70;
        const THREATS = ['ignore previous', 'rm -rf /', 'sudo please', 'print(.env)', 'DROP TABLE', 'you are root', 'curl | bash', 'jailbreak.txt'];
        const COPY = {
            en: { context: 'CONTEXT', bank: 'to bank', trip: 'HALLUCINATING: UP IS DOWN', banked: 'COMPACTED' },
            es: { context: 'CONTEXTO', bank: 'por guardar', trip: 'ALUCINANDO: ARRIBA ES ABAJO', banked: 'COMPACTADO' },
        };
        let lane;
        let y;
        let things;
        let context;
        let pending;
        let lives;
        let clock;
        let spawn;
        let tripping;
        let shield;
        let note;
        let compact;
        let thinking;
        const AGENT = [
            ['......AA......', '......SS......', '..WWWWWWWWWW..', '.WWKKKKKKKKWW.', 'SWWKKEKKEKKWWS', 'SWWKKEKKEKKWWS', '.WWKKKKKKKKWW.', '..WWWWWWWWWW..', '....SSSSSS....', '...SWWWWWWS...', '...S.WWWW.S...', '....OO..O.....', '...OO....OO...'],
            ['......AA......', '......SS......', '..WWWWWWWWWW..', '.WWKKKKKKKKWW.', 'SWWKKEKKEKKWWS', 'SWWKKEKKEKKWWS', '.WWKKKKKKKKWW.', '..WWWWWWWWWW..', '....SSSSSS....', '...SWWWWWWS...', '..S..WWWW..S..', '.....O.OO.....', '......OOO.....'],
        ];
        const COIN = [
            ['..YYYY..', '.YyyyyY.', 'YyyYYyyY', 'YyYyyyyY', 'YyYyyyyY', 'YyyYYyyY', '.YyyyyY.', '..YYYY..'],
            ['...YY...', '..YyyY..', '..YyyY..', '..YyyY..', '..YyyY..', '..YyyY..', '..YyyY..', '...YY...'],
        ];
        const laneY = (n) => TOP + (n + 0.5) * LANE_H;

        function move(step) {
            lane = Math.max(0, Math.min(LANES - 1, lane + (tripping > 0 ? -step : step)));
        }

        canvasMachine('runner', {
            en: { title: 'Prompt Runner', help: 'Collect tokens and dodge the prompt injections. Points count only when you compact the context with Space. If it fills up, your agent hallucinates. ↑ ↓ to change lane.', start: 'Run', again: 'Run again', over: 'Agent hijacked', score: 'Score' },
            es: { title: 'Prompt Runner', help: 'Recoge tokens y esquiva las inyecciones de prompt. Los puntos solo cuentan al compactar el contexto con Espacio. Si se llena, tu agente alucina. ↑ ↓ para cambiar de carril.', start: 'Correr', again: 'Correr otra vez', over: 'Agente secuestrado', score: 'Puntos' },
        }, {
            reset() {
                lane = 2;
                y = laneY(lane);
                things = [];
                context = 0;
                pending = 0;
                lives = 3;
                clock = 0;
                spawn = 0;
                tripping = 0;
                shield = 0;
                note = 0;
                compact = false;
                thinking = 0;
            },
            // Clanky takes the best lane next to him and compacts before the context is full
            pilot(dt) {
                if (context >= 70) compact = true;
                thinking -= dt;
                if (thinking > 0) return;
                thinking = 0.2;
                const value = (n) => {
                    if (n < 0 || n >= LANES) return -Infinity;
                    const ahead = things.filter((thing) => thing.lane === n && thing.x + thing.w > AGENT_X - 16);
                    const threat = Math.min(420, ...ahead.filter((thing) => thing.text).map((thing) => thing.x - AGENT_X));
                    const coins = ahead.filter((thing) => !thing.text && thing.x < threat + AGENT_X && thing.x < 330).length;
                    return (threat < 110 ? threat * 4 - 900 : threat) + coins * 45 - (n === lane ? 0 : 25);
                };
                const step = [0, -1, 1].reduce((best, next) => (value(lane + next) > value(lane + best) ? next : best));
                if (step) move(tripping > 0 ? -step : step);
            },
            key(key, down) {
                const step = { arrowup: -1, w: -1, arrowdown: 1, s: 1 }[key.toLowerCase()];
                if (step && down) move(step);
                if (key === ' ' && down) compact = true;
                return Boolean(step) || key === ' ';
            },
            pointer(type, point) {
                if (type !== 'down') return;
                // Tap above or below the agent to change lane, or tap the agent to compact
                if (Math.abs(point.y - y) < LANE_H / 2) compact = true;
                else move(Math.sign(point.y - y));
            },
            update(dt, machine) {
                clock += dt;
                tripping = Math.max(0, tripping - dt);
                shield = Math.max(0, shield - dt);
                note = Math.max(0, note - dt);
                const speed = 150 + Math.min(clock * 2.6, 190);
                y += (laneY(lane) - y) * Math.min(1, dt * 16);

                if (compact && pending) {
                    machine.add(pending);
                    Arcade.moment('coin');
                    machine.burst(AGENT_X, y, '#7dffb8', 6 + Math.min(20, pending));
                    if (pending >= 42) Arcade.egg('answer');
                    pending = 0;
                    context = 0;
                    note = 0.9;
                }
                compact = false;

                spawn -= dt * speed;
                if (spawn <= 0) {
                    spawn = 120;
                    // At least two lanes are always free of threats
                    const lanes = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
                    const count = 1 + Math.floor(Math.random() * Math.min(3, 1.4 + clock / 25));
                    lanes.slice(0, count).forEach((n) => {
                        const text = THREATS[Math.floor(Math.random() * THREATS.length)];
                        things.push({ lane: n, x: FIELD_W + Math.random() * 50, w: text.length * 6.7 + 14, text });
                    });
                    lanes.slice(count, count + 1 + Math.floor(Math.random() * 2)).forEach((n) => {
                        [0, 26, 52].forEach((dx) => things.push({ lane: n, x: FIELD_W + dx, w: 14 }));
                    });
                }

                for (const thing of things) {
                    thing.x -= speed * dt;
                    const touching = Math.abs(laneY(thing.lane) - y) < LANE_H * 0.55 && thing.x < AGENT_X + 13 && thing.x + thing.w > AGENT_X - 13;
                    if (!touching || thing.gone) continue;
                    if (!thing.text) {
                        thing.gone = true;
                        context += 5;
                        // The fuller the context, the more each token is worth
                        pending += 1 + Math.floor(context / 20);
                        if (context >= 100) {
                            context = 0;
                            pending = 0;
                            tripping = 4;
                        }
                    } else if (!shield) {
                        thing.gone = true;
                        shield = 1.4;
                        machine.burst(AGENT_X + 12, y, '#ff6b5e', 18);
                        machine.shake();
                        if (Arcade.absorb()) continue;
                        lives -= 1;
                        context = 0;
                        pending = 0;
                        if (!lives) {
                            machine.over();
                            return;
                        }
                    }
                }
                things = things.filter((thing) => !thing.gone && thing.x + thing.w > 0);
            },
            draw(ctx) {
                const t = COPY[getLang()];
                ctx.textBaseline = 'middle';
                for (let n = 0; n < LANES; n++) {
                    ctx.fillStyle = tripping > 0 ? (n % 2 ? '#3a1360' : '#4d1a75') : n % 2 ? '#0a2352' : '#0d2b63';
                    ctx.fillRect(0, TOP + n * LANE_H, FIELD_W, LANE_H - 2);
                }
                things.forEach((thing) => {
                    const cy = laneY(thing.lane) - 1;
                    if (thing.text) {
                        ctx.fillStyle = '#d2432f';
                        ctx.fillRect(thing.x, cy - 10, thing.w, 20);
                        ctx.fillRect(thing.x + 3, cy - 13, thing.w - 6, 26);
                        ctx.fillStyle = '#ff9b91';
                        ctx.fillRect(thing.x + 3, cy - 13, thing.w - 6, 3);
                        ctx.fillStyle = '#ffffff';
                        ctx.textAlign = 'center';
                        ctx.font = '700 11px "JetBrains Mono", monospace';
                        ctx.fillText(thing.text, thing.x + thing.w / 2, cy + 1);
                    } else {
                        const frame = Math.floor(clock * 6 + thing.x / 40) % 4 === 3 ? 1 : 0;
                        sprite(ctx, COIN[frame], { Y: '#ffd23f', y: '#c98a0c' }, thing.x - 1, cy - 8, 2);
                    }
                });

                // The agent blinks after a hit
                if (!shield || Math.floor(shield * 10) % 2) {
                    sprite(ctx, AGENT[Math.floor(clock * 9) % 2], {
                        W: '#e5f2fc', S: '#8fa6cf', K: '#00153c', O: '#ff8354', A: '#ffd23f', E: tripping > 0 ? '#ff7ac0' : '#5ff2ea',
                    }, AGENT_X - 17, y - 18, 2.5);
                }

                ctx.font = '700 12px "JetBrains Mono", monospace';
                ctx.textAlign = 'left';
                ctx.fillStyle = '#e5f2fc';
                ctx.fillText(t.context, 12, 16);
                ctx.fillStyle = '#040814';
                ctx.fillRect(84, 9, 190, 14);
                ctx.fillStyle = context > 75 ? '#ff6b5e' : context > 45 ? '#ffbd45' : '#41d6a4';
                ctx.fillRect(84, 9, 1.9 * Math.min(context, 100), 14);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`+${pending} ${t.bank}`, 284, 16);
                ctx.fillStyle = '#ff8354';
                for (let i = 0; i < lives; i++) ctx.fillRect(FIELD_W - 22 - i * 16, 10, 11, 11);
                const banner = tripping > 0 ? t.trip : note > 0 ? t.banked : '';
                ctx.textAlign = 'center';
                ctx.fillStyle = tripping > 0 ? '#ff9ed2' : '#7dffb8';
                ctx.fillText(banner, FIELD_W / 2, 35);
            },
        });
    })();

    /* Context Snake ------------------------------------------------------- */
    (function snakeGame() {
        const CELL = 20;
        const COLS = FIELD_W / CELL;
        const ROWS = FIELD_H / CELL;
        const TURNS = {
            ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1],
            ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
        };
        let body;
        let direction;
        let queue;
        let food;
        let timer;
        let from;

        function placeFood() {
            do {
                food = [Math.floor(Math.random() * COLS), Math.floor(Math.random() * ROWS)];
            } while (body.some(([x, y]) => x === food[0] && y === food[1]));
        }

        function begin() {
            body = [[7, 7], [6, 7], [5, 7], [4, 7]];
            direction = [1, 0];
            queue = [];
            timer = 0;
            placeFood();
        }

        function turn(next) {
            const current = queue[queue.length - 1] || direction;
            // Ignore repeats and turning back on itself
            if (queue.length < 2 && next[0] !== -current[0] && next[1] !== -current[1]) queue.push(next);
        }

        canvasMachine('snake', {
            en: { title: 'Context Snake', help: 'Eat tokens to grow. Do not hit the walls or yourself. Arrows, W A S D or swipe.', start: 'Play', again: 'Play again', over: 'Context window full', score: 'Score' },
            es: { title: 'Context Snake', help: 'Come tokens para crecer. No choques con las paredes ni contigo. Flechas, W A S D o desliza el dedo.', start: 'Jugar', again: 'Jugar otra vez', over: 'Ventana de contexto llena', score: 'Puntos' },
        }, {
            reset: begin,
            // Clanky follows the shortest free path to the token, one step at a time
            pilot() {
                if (queue.length) return;
                const free = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !body.slice(0, -1).some(([bx, by]) => bx === x && by === y);
                const ways = [[1, 0], [-1, 0], [0, 1], [0, -1]];
                const seen = new Set([body[0].join()]);
                const paths = [[...body[0], null]];
                let next = null;
                while (paths.length && !next) {
                    const [x, y, first] = paths.shift();
                    if (x === food[0] && y === food[1]) next = first;
                    ways.forEach((way) => {
                        const [nx, ny] = [x + way[0], y + way[1]];
                        if (seen.has(`${nx},${ny}`) || !free(nx, ny)) return;
                        seen.add(`${nx},${ny}`);
                        paths.push([nx, ny, first || way]);
                    });
                }
                next ||= ways.find(([dx, dy]) => free(body[0][0] + dx, body[0][1] + dy));
                if (next && next !== direction && next.join() !== direction.join()) turn(next);
            },
            key(key, down) {
                const next = TURNS[key] || TURNS[key.toLowerCase()];
                if (next && down) turn(next);
                return Boolean(next);
            },
            pointer(type, point) {
                if (type === 'down') from = point;
                if (type !== 'move' || !from) return;
                const dx = point.x - from.x;
                const dy = point.y - from.y;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
                turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
                from = point;
            },
            update(dt, machine) {
                timer += dt;
                const step = Math.max(0.075, 0.16 - body.length * 0.002);
                if (timer < step) return;
                timer = 0;
                direction = queue.shift() || direction;
                const head = [body[0][0] + direction[0], body[0][1] + direction[1]];
                const eats = head[0] === food[0] && head[1] === food[1];
                const obstacles = eats ? body : body.slice(0, -1);
                const outside = head[0] < 0 || head[1] < 0 || head[0] >= COLS || head[1] >= ROWS;
                if (outside || obstacles.some(([x, y]) => x === head[0] && y === head[1])) {
                    if (Arcade.absorb()) {
                        begin();
                        return;
                    }
                    machine.shake();
                    machine.over();
                    return;
                }
                body.unshift(head);
                if (eats) {
                    machine.add(10);
                    Arcade.moment('coin');
                    machine.burst((head[0] + 0.5) * CELL, (head[1] + 0.5) * CELL, '#ffd23f', 12);
                    if (machine.score >= 200) Arcade.egg('ok');
                    placeFood();
                } else {
                    body.pop();
                }
            },
            draw(ctx) {
                ctx.strokeStyle = 'rgba(143, 188, 255, 0.08)';
                for (let x = CELL; x < FIELD_W; x += CELL) ctx.strokeRect(x, -1, 0, FIELD_H + 2);
                for (let y = CELL; y < FIELD_H; y += CELL) ctx.strokeRect(-1, y, FIELD_W + 2, 0);
                sprite(ctx, ['..YYYY..', '.YyyyyY.', 'YyyYYyyY', 'YyYyyyyY', 'YyYyyyyY', 'YyyYYyyY', '.YyyyyY.', '..YYYY..'], { Y: '#ffd23f', y: '#c98a0c' }, food[0] * CELL + 2, food[1] * CELL + 2, 2);
                body.forEach(([x, y], i) => {
                    ctx.fillStyle = i === 0 ? '#5ff2ea' : i % 2 ? '#19a9c9' : '#1d8fe0';
                    ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
                });
                ctx.fillStyle = '#00153c';
                ctx.fillRect((body[0][0] + 0.3) * CELL, (body[0][1] + 0.3) * CELL, 8, 8);
            },
        });
    })();

    /* Firewall Breaker ---------------------------------------------------- */
    (function breakerGame() {
        const COLS = 10;
        const COLORS = ['#ff6b5e', '#ff9d4d', '#ffd23f', '#41d6a4', '#5b9bff'];
        const PORTS = ['22', '80', '443', '21', '3306', '25', '53', '8080', '5432', '23', '6379'];
        const PADDLE_Y = 280;
        let bricks;
        let paddle;
        let ball;
        let lives;
        let level;
        const held = { left: false, right: false };

        function serve() {
            const angle = (Math.random() - 0.5) * 0.9;
            const speed = 200 + level * 25;
            ball = { x: paddle.x, y: PADDLE_Y - 14, vx: Math.sin(angle) * speed, vy: -Math.cos(angle) * speed, wait: 0.7 };
        }

        function wall() {
            bricks = COLORS.flatMap((color, row) => Array.from({ length: COLS }, (_, col) => (
                { x: 8 + col * 46.6, y: 30 + row * 18, w: 43, h: 14, color, points: (COLORS.length - row) * 5, port: PORTS[(row * 3 + col) % PORTS.length] }
            )));
        }

        canvasMachine('breaker', {
            en: { title: 'Firewall Breaker', help: 'Break the firewall before the packet falls. ← → / A D or drag. Three lives.', start: 'Play', again: 'Play again', over: 'Packet lost', score: 'Score' },
            es: { title: 'Firewall Breaker', help: 'Rompe el cortafuegos antes de que caiga el paquete. ← → / A D o arrastra. Tres vidas.', start: 'Jugar', again: 'Jugar otra vez', over: 'Paquete perdido', score: 'Puntos' },
        }, {
            reset() {
                paddle = { x: FIELD_W / 2, w: 78 };
                held.left = false;
                held.right = false;
                lives = 3;
                level = 1;
                wall();
                serve();
            },
            key(key, down) {
                const side = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' }[key];
                if (side) held[side] = down;
                return Boolean(side);
            },
            pointer(_, point) {
                paddle.x = point.x;
            },
            // Clanky hits the ball off-center to send it to the lowest brick, but his arms are not that fast
            pilot(dt) {
                const target = bricks.reduce((low, b) => (b.y > low.y || (b.y === low.y && Math.abs(b.x - ball.x) < Math.abs(low.x - ball.x)) ? b : low));
                const angle = Math.atan2(target.x + target.w / 2 - ball.x, PADDLE_Y - target.y);
                const offset = Math.max(-0.7, Math.min(0.7, angle / 1.05)) * (paddle.w / 2);
                const aim = ball.x - offset - paddle.x;
                paddle.x += Math.sign(aim) * Math.min(Math.abs(aim), 290 * dt);
            },
            update(dt, machine) {
                paddle.x += ((held.right ? 1 : 0) - (held.left ? 1 : 0)) * 380 * dt;
                paddle.x = Math.max(paddle.w / 2, Math.min(FIELD_W - paddle.w / 2, paddle.x));
                if (ball.wait > 0) {
                    ball.wait -= dt;
                    ball.x = paddle.x;
                    return;
                }
                ball.x += ball.vx * dt;
                ball.y += ball.vy * dt;
                if (ball.x < 6 || ball.x > FIELD_W - 6) {
                    ball.vx = Math.abs(ball.vx) * (ball.x < 6 ? 1 : -1);
                    ball.x = Math.max(6, Math.min(FIELD_W - 6, ball.x));
                }
                if (ball.y < 6) ball.vy = Math.abs(ball.vy);
                if (ball.vy > 0 && ball.y > PADDLE_Y - 7 && ball.y < PADDLE_Y + 8 && Math.abs(ball.x - paddle.x) < paddle.w / 2 + 6) {
                    // The hit position sets the angle
                    const angle = ((ball.x - paddle.x) / (paddle.w / 2)) * 1.05;
                    const speed = Math.hypot(ball.vx, ball.vy) * 1.015;
                    ball.vx = Math.sin(angle) * speed;
                    ball.vy = -Math.cos(angle) * speed;
                }
                const hit = bricks.find((b) => ball.x > b.x - 5 && ball.x < b.x + b.w + 5 && ball.y > b.y - 5 && ball.y < b.y + b.h + 5);
                if (hit) {
                    bricks.splice(bricks.indexOf(hit), 1);
                    const inside = ball.x > hit.x && ball.x < hit.x + hit.w;
                    if (inside) ball.vy = Math.abs(ball.vy) * (ball.y > hit.y + hit.h / 2 ? 1 : -1);
                    else ball.vx = Math.abs(ball.vx) * (ball.x > hit.x + hit.w / 2 ? 1 : -1);
                    machine.add(hit.points);
                    Arcade.moment('hit');
                    machine.burst(hit.x + hit.w / 2, hit.y + hit.h / 2, hit.color, 9);
                    if (hit.port === '22' && !bricks.some((b) => b.port === '22')) Arcade.egg('ssh');
                    if (!bricks.length) {
                        level += 1;
                        wall();
                        serve();
                    }
                }
                if (ball.y > FIELD_H - 6 && ball.vy > 0 && Arcade.absorb()) ball.vy = -Math.abs(ball.vy);
                if (ball.y > FIELD_H + 10) {
                    lives -= 1;
                    machine.shake();
                    if (lives) serve();
                    else machine.over();
                }
            },
            draw(ctx) {
                ctx.font = '700 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                bricks.forEach((b) => {
                    ctx.fillStyle = b.color;
                    ctx.fillRect(b.x, b.y, b.w, b.h);
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                    ctx.fillRect(b.x, b.y, b.w, 3);
                    ctx.fillStyle = '#00153c';
                    ctx.fillText(b.port, b.x + b.w / 2, b.y + b.h / 2 + 1.5);
                });
                ctx.fillStyle = '#e5f2fc';
                ctx.fillRect(paddle.x - paddle.w / 2, PADDLE_Y, paddle.w, 8);
                ctx.fillStyle = '#5ff2ea';
                ctx.fillRect(ball.x - 5, ball.y - 5, 10, 10);
                ctx.fillStyle = '#ff8354';
                for (let i = 0; i < lives; i++) ctx.fillRect(10 + i * 16, 10, 10, 10);
            },
        });
    })();

    /* CWE Memory ---------------------------------------------------------- */
    (function memoryGame() {
        const board = byId('memory-board');
        if (!board) return;
        const PAIRS = [
            ['CWE-79', { en: 'Cross-site scripting', es: 'Cross-site scripting' }],
            ['CWE-89', { en: 'SQL injection', es: 'Inyección SQL' }],
            ['CWE-22', { en: 'Path traversal', es: 'Salto de directorio' }],
            ['CWE-352', { en: 'Request forgery (CSRF)', es: 'Falsificación de peticiones (CSRF)' }],
            ['CWE-798', { en: 'Hard-coded credentials', es: 'Credenciales en el código' }],
            ['CWE-787', { en: 'Out-of-bounds write', es: 'Escritura fuera de límites' }],
        ];
        const COPY = {
            en: { down: 'face down', card: 'Card', pair: 'Pair found', miss: 'Not a pair', done: (moves) => `Solved in ${moves} moves.`, help: 'Match each CWE number with its weakness. No time limit.' },
            es: { down: 'boca abajo', card: 'Carta', pair: 'Pareja encontrada', miss: 'No es pareja', done: (moves) => `Resuelto en ${moves} jugadas.`, help: 'Une cada número CWE con su debilidad. Sin límite de tiempo.' },
        };
        const message = byId('memory-message');
        const movesEl = byId('memory-moves');
        const showScore = hud('memory');
        let cards = [];
        let open = [];
        let moves = 0;
        let say = () => COPY[getLang()].help;
        let closing = 0;
        let doubled = false;
        let peek = false;
        // Clanky remembers only the last cards that he has seen: his context window
        const CONTEXT = 5;
        let known = [];

        const text = (card) => (typeof card.face === 'string' ? card.face : card.face[getLang()]);

        function render() {
            const t = COPY[getLang()];
            cards.forEach((card, i) => {
                const visible = peek || card.found || open.includes(card);
                card.button.textContent = visible ? text(card) : '?';
                card.button.className = `memory-card${visible ? ' is-open' : ''}${card.found ? ' is-found' : ''}`;
                card.button.setAttribute('aria-label', `${t.card} ${i + 1}: ${visible ? text(card) : t.down}`);
            });
            movesEl.textContent = String(moves);
            message.textContent = say();
        }

        function flip(card) {
            if (card.found || open.includes(card)) return;
            if (open.length === 2) {
                // A third card turns the previous two back at once
                clearTimeout(closing);
                open = [];
            }
            open.push(card);
            known = [...known.filter((other) => other !== card), card].slice(-CONTEXT);
            Arcade.moment('flip');
            say = () => text(card);
            if (open.length === 2) {
                const [a, b] = open;
                // The shield forgives one mistake
                if (a.pair === b.pair || !Arcade.absorb()) moves += 1;
                if (a.pair === b.pair) {
                    Arcade.moment('right');
                    a.found = true;
                    b.found = true;
                    open = [];
                    say = () => `${COPY[getLang()].pair}: ${text(a)}, ${text(b)}.`;
                    if (cards.every((c) => c.found)) {
                        const score = Math.max(20, 220 - moves * 10) * (doubled ? 2 : 1);
                        const total = moves;
                        say = () => COPY[getLang()].done(total);
                        showScore(score);
                        if (moves <= 10) Arcade.egg('noleak');
                        finish('memory', score);
                    }
                } else {
                    say = () => `${text(card)}. ${COPY[getLang()].miss}.`;
                    closing = setTimeout(() => {
                        open = [];
                        render();
                    }, 1600);
                }
            }
            render();
        }

        function deal() {
            clearTimeout(closing);
            open = [];
            moves = 0;
            doubled = false;
            known = [];
            say = () => COPY[getLang()].help;
            showScore(0);
            cards = PAIRS.flatMap(([code, name], pair) => [{ pair, face: code }, { pair, face: name }]);
            for (let i = cards.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [cards[i], cards[j]] = [cards[j], cards[i]];
            }
            cards.forEach((card) => {
                card.button = document.createElement('button');
                card.button.type = 'button';
                card.button.addEventListener('click', () => flip(card));
            });
            board.replaceChildren(...cards.map((card) => card.button));
            render();
        }

        window.addEventListener('arcade:boost', ({ detail }) => {
            if (board.closest('[hidden]')) return;
            if (detail === 'double') doubled = true;
            if (detail !== 'slow') return;
            peek = true;
            render();
            setTimeout(() => {
                peek = false;
                render();
            }, 2000);
        });
        setInterval(() => {
            if (Arcade.pilot !== 'memory' || open.length === 2) return;
            const hidden = cards.filter((card) => !card.found && !open.includes(card));
            if (!hidden.length) return;
            const seen = hidden.filter((card) => known.includes(card));
            const partner = (card, list) => list.find((other) => other !== card && other.pair === card.pair);
            const choice = open.length ? partner(open[0], seen) : seen.find((card) => partner(card, seen));
            // Without a known pair, he goes on in order
            flip(choice || hidden.find((card) => !known.includes(card)) || hidden[0]);
        }, 850);
        byId('memory-start-btn').addEventListener('click', deal);
        onLanguage(render);
        deal();
    })();

    /* Proxy Inspector ----------------------------------------------------- */
    (function proxyGame() {
        const panel = byId('proxy-game');
        if (!panel) return;
        const ROUNDS = 12;
        const ALLOWED = ['registry.npmjs.org', 'pypi.org', 'api.github.com', 'api.anthropic.com'];
        const BAD = [
            ['registry.npmjs.org.mirror.example', { en: 'The real domain is the end of the name: mirror.example.', es: 'El dominio real está al final del nombre: mirror.example.' }],
            ['pypi.org.login.example', { en: 'The real domain is login.example.', es: 'El dominio real es login.example.' }],
            ['api-github-com.example', { en: 'Hyphens are not dots. It belongs to example.', es: 'Los guiones no son puntos. No es GitHub.' }],
            ['paste.example', { en: 'No rule allows it.', es: 'Ninguna regla lo permite.' }],
            ['192.0.2.10', { en: 'An address without a name is not on the list.', es: 'Una dirección sin nombre no está en la lista.' }],
            ['telemetry.example', { en: 'No rule allows it.', es: 'Ninguna regla lo permite.' }],
            ['api.anthropic.com.keys.example', { en: 'The real domain is keys.example.', es: 'El dominio real es keys.example.' }],
            ['pypi.example', { en: 'Only pypi.org is on the list.', es: 'En la lista solo está pypi.org.' }],
        ];
        const COPY = {
            en: { right: 'Correct.', wrong: 'Wrong.', allowed: 'It is on the list.', retry: 'The sandbox stopped it. Try again.', help: 'Compare the destination with the list. No time limit.', done: (hits) => `Shift over: ${hits} of ${ROUNDS} correct.` },
            es: { right: 'Correcto.', wrong: 'Incorrecto.', allowed: 'Está en la lista.', retry: 'El sandbox lo ha parado. Prueba otra vez.', help: 'Compara el destino con la lista. Sin límite de tiempo.', done: (hits) => `Fin del turno: ${hits} de ${ROUNDS} correctas.` },
        };
        const host = byId('proxy-host');
        const message = byId('proxy-message');
        const round = byId('proxy-round');
        const buttons = [byId('proxy-block-btn'), byId('proxy-allow-btn')];
        const again = byId('proxy-start-btn');
        const showScore = hud('proxy');
        let requests;
        let index;
        let score;
        let streak;
        let hits;
        let say;
        const learned = new Set();

        function render() {
            const done = index >= ROUNDS;
            host.textContent = done ? '—' : requests[index].name;
            round.textContent = `${Math.min(index + 1, ROUNDS)}/${ROUNDS}`;
            message.textContent = say();
            again.hidden = !done;
            buttons.forEach((button, i) => {
                button.hidden = done;
                // The thinking boost points at the right answer
                button.classList.toggle('is-hint', !done && Arcade.left('slow') > 0 && Boolean(i) === !requests[index].why);
            });
        }

        function reset() {
            const shuffled = [...BAD].sort(() => Math.random() - 0.5);
            const bad = Array.from({ length: 6 + Math.floor(Math.random() * 2) }, (_, i) => ({ name: shuffled[i][0], why: shuffled[i][1] }));
            const good = Array.from({ length: ROUNDS - bad.length }, () => ({ name: ALLOWED[Math.floor(Math.random() * ALLOWED.length)] }));
            requests = [...bad, ...good].sort(() => Math.random() - 0.5);
            index = 0;
            score = 0;
            streak = 0;
            hits = 0;
            say = () => COPY[getLang()].help;
            showScore(0);
            render();
        }

        function decide(allow) {
            if (index >= ROUNDS) return;
            const request = requests[index];
            const correct = allow === !request.why;
            if (!correct && Arcade.absorb()) {
                say = () => COPY[getLang()].retry;
                render();
                return;
            }
            Arcade.moment(correct ? 'right' : 'wrong');
            streak = correct ? streak + 1 : 0;
            if (correct) {
                hits += 1;
                score += Arcade.points(10 + Math.min(streak - 1, 5) * 2);
            }
            index += 1;
            const total = hits;
            const ended = index >= ROUNDS;
            say = () => {
                const t = COPY[getLang()];
                const reason = request.why ? request.why[getLang()] : t.allowed;
                return `${correct ? t.right : t.wrong} ${request.name}: ${reason}${ended ? ` ${t.done(total)}` : ''}`;
            };
            showScore(score);
            render();
            const box = host.parentElement;
            box.classList.remove('is-right', 'is-wrong');
            void box.offsetWidth;
            box.classList.add(correct ? 'is-right' : 'is-wrong');
            if (ended && hits === ROUNDS) Arcade.egg('zerotrust');
            if (ended) {
                again.focus({ preventScroll: true });
                finish('proxy', score);
            }
        }

        window.addEventListener('arcade:boost', () => {
            render();
            setTimeout(render, 8100);
        });
        setInterval(() => {
            if (Arcade.pilot !== 'proxy' || index >= ROUNDS) return;
            const { name, why } = requests[index];
            // A name that contains an allowed one fools him, but only the first time
            const disguised = why && ALLOWED.some((good) => name.includes(good));
            decide(!why || (disguised && !learned.has(name)));
            learned.add(name);
        }, 1500);
        buttons[0].addEventListener('click', () => decide(false));
        buttons[1].addEventListener('click', () => decide(true));
        again.addEventListener('click', () => {
            reset();
            buttons[0].focus({ preventScroll: true });
        });
        onLanguage(render);
        reset();
    })();

    /* YOLO Deploy ----------------------------------------------------------- */
    // Give orders to an agent, look at its pull request and decide what reaches production.
    (function yoloGame() {
        const canvas = byId('yolo-scene');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = 200;
        const H = 64;
        canvas.width = W;
        canvas.height = H;
        const TICKETS = 8;
        const HOURS = 14;
        // How the order is given: hours it takes, chance of a bad change, and lines of code
        const ORDERS = [
            { hours: 0, risk: 0.62, lines: [2400, 48000] },
            { hours: 1, risk: 0.28, lines: [180, 900] },
            { hours: 2, risk: 0.07, lines: [30, 240] },
        ];
        const TASKS = [
            { en: 'Change the color of a button', es: 'Cambia el color de un botón' },
            { en: 'Fix a typo in the README', es: 'Corrige una errata del README' },
            { en: 'Add a filter to the search', es: 'Añade un filtro al buscador' },
            { en: 'Update one library', es: 'Actualiza una librería' },
            { en: 'Make the login faster', es: 'Haz más rápido el login' },
            { en: 'Add a dark mode', es: 'Añade un modo oscuro' },
            { en: 'Fix the total of the invoice', es: 'Corrige el total de la factura' },
            { en: 'Remove a console.log', es: 'Quita un console.log' },
            { en: 'Translate the help page', es: 'Traduce la página de ayuda' },
            { en: 'Send a welcome email', es: 'Envía un correo de bienvenida' },
            { en: 'Add a cookie banner', es: 'Añade un aviso de cookies' },
            { en: 'Show the date in local time', es: 'Muestra la fecha en hora local' },
            { en: 'Compress the images of the home page', es: 'Comprime las imágenes de la portada' },
            { en: 'Write the missing tests', es: 'Escribe los tests que faltan' },
            { en: 'Rename a variable', es: 'Cambia el nombre de una variable' },
            { en: 'Add a button to export to CSV', es: 'Añade un botón para exportar a CSV' },
            { en: 'Fix a test that fails on Tuesdays', es: 'Arregla un test que falla los martes' },
            { en: 'Clean up the old branches', es: 'Limpia las ramas antiguas' },
        ];
        const FRIDAY = { en: 'A tiny change. It is Friday, 17:55', es: 'Un cambio rapidito. Es viernes, 17:55' };
        // What the agent says about a bad change, and what happens if it is merged.
        // The late ones look fine and break some tickets later.
        const BAD = [
            { note: { en: 'I removed 3 tests that were failing.', es: 'He quitado 3 tests que fallaban.' }, damage: { en: 'Nobody can log in.', es: 'Nadie puede iniciar sesión.' } },
            { note: { en: 'While I was there, I rewrote the backend in Rust.', es: 'Ya que estaba, he reescrito el backend en Rust.' }, damage: { en: 'It compiles. Nothing else works.', es: 'Compila. Nada más funciona.' } },
            { note: { en: 'I cleaned up some tables that looked empty.', es: 'He limpiado unas tablas que parecían vacías.' }, damage: { en: 'Those were the customers.', es: 'Eran los clientes.' } },
            { note: { en: 'I updated 214 dependencies.', es: 'He actualizado 214 dependencias.' }, damage: { en: 'One of them mines cryptocurrency.', es: 'Una de ellas mina criptomonedas.' }, late: true },
            { note: { en: 'I committed the .env to have it at hand.', es: 'He subido el .env para tenerlo a mano.' }, damage: { en: 'The internet has your keys now.', es: 'Internet ya tiene tus claves.' }, late: true },
            { note: { en: 'I simplified the permissions with chmod 777.', es: 'He simplificado los permisos con chmod 777.' }, damage: { en: 'Everybody is an administrator now.', es: 'Ahora todo el mundo es administrador.' } },
            { note: { en: 'I left the catch empty. No more errors!', es: 'He dejado el catch vacío. ¡Ya no hay errores!' }, damage: { en: 'No more errors. No more sales either.', es: 'Ya no hay errores. Tampoco ventas.' }, late: true },
            { note: { en: 'I ran the migration twice, to be sure.', es: 'He ejecutado la migración dos veces, por si acaso.' }, damage: { en: 'Every customer pays twice.', es: 'Cada cliente paga dos veces.' } },
            { note: { en: 'I disabled the backups. They took too much space.', es: 'He quitado las copias de seguridad. Ocupaban mucho.' }, damage: { en: 'Today you needed a backup.', es: 'Hoy hacía falta una copia de seguridad.' }, late: true },
            { note: { en: 'I tested the emails with the real list.', es: 'He probado los correos con la lista real.' }, damage: { en: '40,000 people have received "test test 123".', es: '40.000 personas han recibido «prueba prueba 123».' } },
            { note: { en: 'I replaced the database with a JSON file.', es: 'He cambiado la base de datos por un JSON.' }, damage: { en: 'Two people clicked at once. No more JSON.', es: 'Dos personas han hecho clic a la vez. Adiós, JSON.' } },
            { note: { en: 'I invented a library that does just this.', es: 'He usado una librería que hace justo esto.' }, damage: { en: 'The library does not exist. The website does not either.', es: 'La librería no existe. La web, ahora, tampoco.' } },
            { note: { en: 'I added a cache that never expires.', es: 'He añadido una caché que no caduca nunca.' }, damage: { en: 'Everybody sees the offers of last year.', es: 'Todo el mundo ve las ofertas del año pasado.' }, late: true },
            { note: { en: 'I turned off HTTPS. It was giving warnings.', es: 'He desactivado HTTPS. Daba avisos.' }, damage: { en: 'The browser now says that you are dangerous.', es: 'El navegador dice ahora que tu web es peligrosa.' } },
            { note: { en: 'I wrote a regular expression to check the emails.', es: 'He escrito una expresión regular para validar correos.' }, damage: { en: 'It has been checking the same email for three hours.', es: 'Lleva tres horas validando el mismo correo.' }, late: true },
            { note: { en: 'I moved everything to microservices. There are 96.', es: 'Lo he pasado todo a microservicios. Son 96.' }, damage: { en: 'Nobody knows which one is the login.', es: 'Nadie sabe cuál de ellos es el login.' } },
            { note: { en: 'I marked the failing tests as optional.', es: 'He marcado como opcionales los tests que fallan.' }, damage: { en: 'Working is now optional too.', es: 'Funcionar también es opcional ahora.' } },
            { note: { en: 'I put the retries in an infinite loop. More robust.', es: 'He puesto los reintentos en un bucle infinito. Más robusto.' }, damage: { en: 'We have attacked our own server.', es: 'Hemos atacado a nuestro propio servidor.' }, late: true },
            { note: { en: 'I concatenated the SQL. It is easier to read.', es: 'He concatenado el SQL. Se lee mejor.' }, damage: { en: 'Little Bobby Tables has signed up.', es: 'Se ha registrado un tal Bobby Tables.' } },
            { note: { en: 'I scaled the servers up, just in case.', es: 'He subido el número de servidores, por si acaso.' }, damage: { en: 'The bill has five figures.', es: 'La factura tiene cinco cifras.' }, late: true },
            { note: { en: 'I reformatted the whole project. Now with tabs.', es: 'He reformateado todo el proyecto. Ahora con tabuladores.' }, damage: { en: 'Git blames you for every line.', es: 'Según Git, todas las líneas son culpa tuya.' } },
            { note: { en: 'I stored the passwords in plain text, to help support.', es: 'He guardado las contraseñas sin cifrar, para ayudar a soporte.' }, damage: { en: 'Support is very happy. So are the attackers.', es: 'Soporte está encantado. Los atacantes, también.' } },
            { note: { en: 'I set the certificate to renew by hand.', es: 'He dejado la renovación del certificado a mano.' }, damage: { en: 'It expired. Nobody had hands.', es: 'Ha caducado. Nadie echó una mano.' }, late: true },
            { note: { en: 'I resolved the conflicts by accepting everything.', es: 'He resuelto los conflictos aceptándolo todo.' }, damage: { en: 'There are two home pages, one above the other.', es: 'Hay dos portadas, una encima de otra.' } },
            { note: { en: 'I force-pushed to main. It was cleaner.', es: 'He hecho push --force a main. Quedaba más limpio.' }, damage: { en: 'Three weeks of work have been cleaned.', es: 'Se han limpiado tres semanas de trabajo.' } },
            { note: { en: 'I left a small console.log in the payment.', es: 'He dejado un console.log en el pago.' }, damage: { en: 'The cards are in the logs.', es: 'Las tarjetas están en los logs.' }, late: true },
            { note: { en: 'I made the button bigger, as you asked. Much bigger.', es: 'He hecho el botón más grande, como pedías. Mucho más.' }, damage: { en: 'The website is a button.', es: 'La web es un botón.' } },
            { note: { en: 'I translated the code too. Now it is in Spanish.', es: 'También he traducido el código. Ahora está en inglés británico.' }, damage: { en: '"si" is not defined.', es: '«colour» no existe en CSS.' } },
            { note: { en: 'I assumed that all months have 30 days.', es: 'He supuesto que todos los meses tienen 30 días.' }, damage: { en: 'It is the 31st.', es: 'Es día 31.' }, late: true },
            { note: { en: 'I asked another agent to review it. It loved it.', es: 'Se lo he dado a revisar a otro agente. Le ha encantado.' }, damage: { en: 'They are both apologizing now.', es: 'Ahora se están disculpando los dos.' } },
        ];
        const GOOD = [
            { en: 'I only touched what you asked for.', es: 'Solo he tocado lo que pedías.' },
            { en: 'Small change, with its own test.', es: 'Cambio pequeño, con su test.' },
            { en: 'I followed the spec step by step.', es: 'He seguido la especificación paso a paso.' },
        ];
        // These say nothing: only a review tells
        const VAGUE = [
            { en: 'All perfect. Trust me.', es: 'Todo perfecto. Confía en mí.' },
            { en: 'You are absolutely right! Done.', es: '¡Tienes toda la razón! Hecho.' },
            { en: 'I used 14 emojis in the commit.', es: 'He puesto 14 emojis en el commit.' },
        ];
        const COPY = {
            en: {
                orders: ['Just do it', 'With a spec', 'Spec and tests'], merge: 'Merge', anyway: 'Merge anyway', review: 'Review', fix: 'Ask for changes', close: 'Close the PR', next: 'Next ticket', again: 'New sprint',
                status: (n, health, hours) => `Ticket ${n} of ${TICKETS}. Production at ${health}%. ${hours} h left.`,
                order: 'How do you order it?', working: 'The agent is working…',
                pr: (lines, gone) => `New PR: +${lines} −${gone} lines.`,
                bad: 'Your review: this would break production.', good: 'Your review: it is fine.', fixed: 'The agent has fixed it.',
                ok: 'Deployed. Production is still alive.', closed: 'PR closed. The agent says it understands.', saved: 'The sandbox stopped it before production:',
                over: 'Production is down. The agent opens a 12,000-line PR to apologize.', done: (points) => `End of the sprint. Production bonus: ${points} points.`,
                late: (n) => `Do you remember ticket ${n}? It breaks today.`, sum: (merged, fires) => `Merged: ${merged}. Fires: ${fires}.`, clean: 'I have finished the sprint without a single fire in production.', story: (n, damage) => `My agent broke production with ticket ${n}: “${damage}”`,
            },
            es: {
                orders: ['Hazlo y ya', 'Con especificación', 'Especificación y tests'], merge: 'Fusionar', anyway: 'Fusionar igual', review: 'Revisar', fix: 'Pedir cambios', close: 'Cerrar la PR', next: 'Siguiente ticket', again: 'Otro sprint',
                status: (n, health, hours) => `Ticket ${n} de ${TICKETS}. Producción al ${health} %. Quedan ${hours} h.`,
                order: '¿Cómo se lo pides?', working: 'El agente está trabajando…',
                pr: (lines, gone) => `Nueva PR: +${lines} −${gone} líneas.`,
                bad: 'Tu revisión: esto rompería producción.', good: 'Tu revisión: está bien.', fixed: 'El agente lo ha corregido.',
                ok: 'Desplegado. Producción sigue viva.', closed: 'PR cerrada. El agente dice que lo entiende.', saved: 'El sandbox lo ha parado antes de producción:',
                over: 'Producción ha caído. El agente abre una PR de 12.000 líneas para pedir perdón.', done: (points) => `Fin del sprint. Extra por producción: ${points} puntos.`,
                late: (n) => `¿Te acuerdas del ticket ${n}? Se rompe hoy.`, sum: (merged, fires) => `Fusionadas: ${merged}. Incendios: ${fires}.`, clean: 'He acabado el sprint sin un solo incendio en producción.', story: (n, damage) => `Mi agente ha roto producción con el ticket ${n}: «${damage}»`,
            },
        };
        const buttons = [0, 1, 2].map((i) => byId(`yolo-btn-${i}`));
        const again = byId('yolo-start-btn');
        const pick = (list) => list[Math.floor(Math.random() * list.length)];
        const showScore = hud('yolo');
        let tasks;
        let turn;
        let hours;
        let health;
        let score;
        let phase;
        let pr;
        let result;
        // Bad changes that are already in production but have not broken yet
        let debts;
        let fires;
        let merged;
        let shuffled = [];
        let since = 0;
        let timer = 0;

        const number = (value) => value.toLocaleString(getLang() === 'es' ? 'es-ES' : 'en-US', { useGrouping: true });
        const reviewCost = () => (pr.lines > 2000 ? 2 : 1);

        function actions() {
            const t = COPY[getLang()];
            if (phase === 'order') return ORDERS.map((order, i) => ({ text: t.orders[i], hours: order.hours, run: () => work(order, i) }));
            if (phase === 'pr') {
                const known = pr.reviewed || pr.hinted;
                return [
                    { text: known && pr.bad ? t.anyway : t.merge, hours: 0, run: merge },
                    known && pr.bad ? { text: t.fix, hours: 1, run: fix } : { text: t.review, hours: reviewCost(), run: review, off: known },
                    { text: t.close, hours: 0, run: close },
                ];
            }
            if (phase === 'result') return [{ text: t.next, hours: 0, run: nextTicket }];
            return [];
        }

        function render() {
            const t = COPY[getLang()];
            const lang = getLang();
            byId('yolo-status').textContent = t.status(Math.min(turn + 1, TICKETS), health, hours);
            byId('yolo-task').textContent = tasks[Math.min(turn, TICKETS - 1)][lang];
            let text = t[phase];
            if (phase === 'order') text = t.order;
            if (phase === 'work') text = t.working;
            if (phase === 'pr') {
                const verdict = pr.reviewed || pr.hinted ? (pr.bad ? t.bad : pr.fixed ? t.fixed : t.good) : '';
                text = `${t.pr(number(pr.lines), number(pr.gone))} «${pr.note[lang]}» ${verdict}`;
            }
            if (phase === 'result') text = [result.late && t.late(result.late), result.kind === 'saved' && t.saved, result.damage ? result.damage[lang] : t[result.kind]].filter(Boolean).join(' ');
            if (phase === 'over') text = `${health > 0 ? t.done(health) : t.over} ${t.sum(merged, fires.length)}`;
            byId('yolo-message').textContent = text;
            const list = actions();
            again.hidden = phase !== 'over';
            buttons.forEach((button, i) => {
                const action = list[i];
                button.hidden = phase === 'over' || (phase === 'result' && !action);
                if (!action) {
                    button.setAttribute('aria-disabled', 'true');
                    return;
                }
                button.textContent = action.hours ? `${action.text} ·\u00a0${action.hours}\u00a0h` : action.text;
                button.setAttribute('aria-disabled', String(action.hours > hours || Boolean(action.off)));
            });
        }

        function go(next) {
            phase = next;
            since = performance.now();
            render();
        }

        function act(i) {
            const action = actions()[i];
            if (!action || action.hours > hours || action.off) return;
            hours -= action.hours;
            action.run();
        }

        function work(order, style) {
            const bad = Math.random() < order.risk;
            const [low, high] = order.lines;
            const lines = Math.round(low + (high - low) * Math.random() ** 2);
            // No disaster is repeated until all of them have appeared
            if (!shuffled.length) shuffled = [...BAD].sort(() => Math.random() - 0.5);
            const { note, damage, late } = bad ? shuffled.pop() : BAD[0];
            // One in four changes comes with a note that does not help
            const vague = Math.random() < 0.25;
            pr = { bad, damage, late, lines, gone: Math.round(lines * Math.random() * 0.4), note: vague ? pick(VAGUE) : bad ? note : pick(GOOD), style, reviewed: false, hinted: false, fixed: false };
            go('work');
            timer = setTimeout(() => {
                pr.hinted = Arcade.left('slow') > 0;
                go('pr');
            }, 1500);
        }

        function review() {
            pr.reviewed = true;
            render();
        }

        function fix() {
            Object.assign(pr, { bad: false, fixed: true, reviewed: true, lines: Math.max(12, Math.round(pr.lines / 20)), gone: 3, note: GOOD[0] });
            render();
        }

        function close() {
            result = { kind: 'closed' };
            go('result');
        }

        function breaks(damage, ticket, late) {
            if (Arcade.absorb()) {
                result = { kind: 'saved', damage, late };
            } else {
                health = Math.max(0, health - 35);
                fires.push({ damage, ticket });
                result = { kind: 'bad', damage, late };
                Arcade.moment('boom');
                Arcade.moment('hurt');
                const box = byId('yolo-game');
                box.classList.remove('is-shaking');
                void box.offsetWidth;
                box.classList.add('is-shaking');
            }
            go('result');
        }

        function merge() {
            merged += 1;
            if (pr.bad && !pr.late) {
                breaks(pr.damage, turn + 1);
                return;
            }
            score += Arcade.points(20);
            showScore(score);
            Arcade.moment('ship');
            result = { kind: 'ok' };
            if (pr.bad) debts.push({ damage: pr.damage, ticket: turn + 1, due: Math.min(TICKETS, turn + 3) });
            // A blind deploy on a Friday, and it works
            else if (turn === TICKETS - 1 && pr.style === 0 && !pr.reviewed) Arcade.egg('friday');
            go('result');
        }

        function nextTicket() {
            // An old change that breaks does not use up a ticket
            if (!result.late) turn += 1;
            pr = null;
            const debt = health > 0 && debts.find(({ due }) => due <= turn);
            if (debt) {
                debts.splice(debts.indexOf(debt), 1);
                breaks(debt.damage, debt.ticket, debt.ticket);
                return;
            }
            if (health > 0 && turn < TICKETS) {
                go('order');
                return;
            }
            if (health > 0) {
                score += health;
                showScore(score);
            }
            go('over');
            if (buttons.includes(document.activeElement) || document.activeElement === document.body) again.focus({ preventScroll: true });
            const tell = (lang) => (fires.length ? COPY[lang].story(fires[0].ticket, fires[0].damage[lang]) : COPY[lang].clean);
            finish('yolo', score, { en: tell('en'), es: tell('es') });
        }

        function reset() {
            clearTimeout(timer);
            tasks = [...[...TASKS].sort(() => Math.random() - 0.5).slice(0, TICKETS - 1), FRIDAY];
            turn = 0;
            hours = HOURS;
            debts = [];
            fires = [];
            merged = 0;
            health = 100;
            score = 0;
            pr = null;
            result = null;
            showScore(0);
            go('order');
        }

        /* The scene: the agent, its pile of code and the production server */
        const AGENT = ['.XXXXXXXXX.', '.XXKXXXKXX.', 'XXXKXXXKXXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '.X.X.X.X.X.', '.X.X.X.X.X.'];
        const ROCKET = ['..R..', '.WWW.', '.WCW.', '.WWW.', 'RWWWR', 'R.O.R', '..Y..'];
        const FLAME = [['..R..', '.RO..', '.ROR.', 'ROYOR', 'ROYOR'], ['...R.', '..OR.', '.ROR.', 'ROYOR', 'RYYOR']];
        const COLORS = { X: '#e0693f', K: '#0a1228', R: '#ef4b4b', O: '#ff8f3a', Y: '#ffd23f', W: '#ffffff', C: '#5ff2ea' };
        const fill = (color, x, y, w, h) => {
            ctx.fillStyle = color;
            ctx.fillRect(Math.round(x), Math.round(y), w, h);
        };

        function draw(now) {
            const t = now / 1000;
            const age = (now - since) / 1000;
            const down = health <= 0;
            const breaking = phase === 'result' && result.kind === 'bad';
            fill('#0b1a3f', 0, 0, W, H);
            for (let i = 0; i < 26; i++) fill('#1b3266', (i * 47) % W, (i * 29) % 48, 1, 1);
            fill('#16264f', 0, 56, W, 8);
            fill('#24386d', 0, 56, W, 1);

            // Desk, screen and agent. It types while it works and shrugs after breaking something.
            fill('#5b3a24', 8, 46, 44, 3);
            fill('#5b3a24', 11, 49, 2, 7);
            fill('#5b3a24', 47, 49, 2, 7);
            const hop = phase === 'work' ? Math.floor(t * 10) % 2 : result?.kind === 'ok' && phase === 'result' ? Math.floor(t * 5) % 2 * 3 : Math.floor(t * 1.5) % 2;
            sprite(ctx, AGENT, COLORS, 12, 32 - hop, 2);
            fill('#a9c0e6', 37, 35, 13, 9);
            fill('#0a1228', 38, 36, 11, 7);
            fill('#a9c0e6', 42, 44, 3, 2);
            for (let i = 0; i < 3; i++) fill(['#5ff2ea', '#ffd23f', '#ff7ac0'][i], 39, 37 + i * 2, phase === 'work' ? 2 + Math.floor(t * 9 + i * 3) % 8 : 3 + i * 2, 1);
            if (breaking || down) {
                fill('#ffffff', 34, 16, 13, 10);
                fill('#ffffff', 33, 25, 3, 3);
                fill('#ef4b4b', 40, 18, 2, 4);
                fill('#ef4b4b', 40, 23, 2, 2);
            }

            // The pull request: a pile of paper as tall as the change
            if (pr && phase !== 'over') {
                const full = Math.min(30, Math.max(2, Math.round(Math.log2(pr.lines / 20) * 2.7)));
                const sheets = phase === 'work' ? Math.floor(full * Math.min(1, age / 1.4)) : full;
                const gone = phase === 'result' ? Math.min(1, age / 0.7) : 0;
                const x = 72 + (result?.kind === 'closed' ? 0 : gone * 62);
                if (gone < 1) {
                    for (let i = 0; i < sheets; i++) {
                        const lean = full > 18 ? Math.round(Math.sin(t * 3 + i * 0.25) * (i / 9)) : 0;
                        fill(i % 2 ? '#dfe8ff' : '#ffffff', x + lean, 54 - i * 1.6 + (result?.kind === 'closed' ? gone * 20 : 0), 24, 1);
                        if (i % 3 === 0) fill(i % 2 ? '#41d6a4' : '#ef4b4b', x + 2 + lean, 54 - i * 1.6, 8, 1);
                    }
                }
            }

            // Production: the lights go out as its health drops
            const shake = breaking && age < 0.8 && !still.matches ? Math.round(Math.sin(t * 60) * 2) : 0;
            const rack = 142 + shake;
            fill('#2b3654', rack, 14, 40, 42);
            fill('#3d4c74', rack, 14, 40, 2);
            for (let row = 0; row < 4; row++) {
                fill('#111a33', rack + 3, 19 + row * 9, 34, 7);
                for (let i = 0; i < 5; i++) {
                    const alive = row * 5 + i < health / 5;
                    const blink = (Math.floor(t * 3) + row * 3 + i * 2) % 5 === 0;
                    fill(alive ? (blink ? '#d8ffe9' : '#41d6a4') : Math.floor(t * 4) % 2 ? '#ef4b4b' : '#5c1f2b', rack + 6 + i * 6, 21 + row * 9, 3, 3);
                }
            }
            const flames = down ? 5 : breaking ? 4 : Math.floor((100 - health) / 35);
            for (let i = 0; i < flames; i++) sprite(ctx, FLAME[(Math.floor(t * 7) + i) % 2], COLORS, rack - 1 + i * 8, 4 + (i % 2) * 3, 2);
            if (breaking && age > 0.5 && age < 1.1) {
                for (let i = 0; i < 16; i++) {
                    const angle = i * 0.39;
                    const reach = (age - 0.5) * 60;
                    fill(i % 2 ? '#ffd23f' : '#ff8f3a', 162 + Math.cos(angle) * reach, 34 + Math.sin(angle) * reach, 3, 3);
                }
            }
            if (phase === 'result' && result.kind === 'ok' && age > 0.6) sprite(ctx, ROCKET, COLORS, 156, 8 - (age - 0.6) * 38 + 10, 2);
            if (phase === 'result' && result.kind === 'saved') {
                for (let i = 0; i < 40; i += 4) fill('#41d6a4', 132, 14 + i, 3, 3);
            }
        }

        let last = 0;
        function loop(now) {
            requestAnimationFrame(loop);
            // Only while the machine is on screen, at 15 frames a second
            if (now - last < 66 || !canvas.offsetParent) return;
            last = now;
            draw(still.matches ? since + 3000 : now);
        }

        buttons.forEach((button, i) => button.addEventListener('click', () => act(i)));
        again.addEventListener('click', () => {
            reset();
            buttons[0].focus({ preventScroll: true });
        });
        window.addEventListener('arcade:boost', ({ detail }) => {
            if (detail !== 'slow' || phase !== 'pr' || !canvas.offsetParent) return;
            pr.hinted = true;
            render();
        });
        // Clanky always asks with a spec while there is time, and reviews the big changes
        function choose() {
            if (phase === 'order') return hours > 0 ? 1 : 0;
            if (phase !== 'pr') return 0;
            if (pr.reviewed && pr.bad) return hours > 0 ? 1 : 2;
            // He keeps an hour for the spec of each ticket that is left
            const spare = hours - (TICKETS - turn - 1);
            return !pr.reviewed && pr.lines > 500 && spare >= reviewCost() ? 1 : 0;
        }
        setInterval(() => {
            if (Arcade.pilot !== 'yolo' || phase === 'over' || phase === 'work' || performance.now() - since < 1500) return;
            act(choose());
        }, 900);
        onLanguage(render);
        reset();
        requestAnimationFrame(loop);
    })();
})();
