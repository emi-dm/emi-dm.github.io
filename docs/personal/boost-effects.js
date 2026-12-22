// What the boosts look like. There are two layers:
// - Arcade.aura(ctx, hero) draws around the character. Each game calls it at the end of its drawing.
// - A canvas over the whole screen shows the start of a boost, the light on the glass and the broken shield.
// The effects imitate light: they add up ('lighter') and nothing is a flat color.
(function () {
    const { Arcade } = window;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const TAU = Math.PI * 2;
    const COLORS = { slow: '120, 205, 255', shield: '95, 255, 205', double: '255, 176, 58' };
    const random = (from, to) => from + Math.random() * (to - from);
    const clamp = (value) => Math.max(0, Math.min(1, value));
    // Fast start and soft end, with a small overshoot in the second one
    const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
    const spring = (t) => 1 + 2.7 * (clamp(t) - 1) ** 3 + 1.7 * (clamp(t) - 1) ** 2;

    // A soft dot of light, painted once per color and then copied: much cheaper than a gradient per spark
    const dots = {};
    function dot(rgb) {
        if (dots[rgb]) return dots[rgb];
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const light = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        light.addColorStop(0, `rgba(${rgb}, 1)`);
        light.addColorStop(0.25, `rgba(${rgb}, 0.55)`);
        light.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, 64, 64);
        dots[rgb] = canvas;
        return canvas;
    }
    function glow(ctx, rgb, x, y, radius, alpha, stretch = 1) {
        if (alpha <= 0 || radius <= 0) return;
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.drawImage(dot(rgb), x - radius, y - radius * stretch, radius * 2, radius * 2 * stretch);
    }

    // Fire goes from white to yellow, orange and dark red while it cools down
    const FIRE = ['255, 250, 225', '255, 214, 110', '255, 150, 40', '225, 70, 20', '110, 25, 12'];
    const heat = (age) => FIRE[Math.min(FIRE.length - 1, Math.floor(age * FIRE.length))];

    /* Around the character ----------------------------------------------------- */
    // The cells of the dome: hexagons on a flat net that are bent to look like a sphere
    const CELLS = [];
    for (let row = -3; row <= 3; row += 1) {
        for (let col = -3; col <= 3; col += 1) {
            const x = (col + (Math.abs(row) % 2) / 2) * 0.36;
            const y = row * 0.312;
            if (Math.hypot(x, y) > 1.02) continue;
            CELLS.push({ x, y, delay: Math.random(), corners: Array.from({ length: 6 }, (_, i) => [x + Math.sin((i * TAU) / 6) * 0.195, y + Math.cos((i * TAU) / 6) * 0.195]) });
        }
    }
    function bend([x, y]) {
        const distance = Math.hypot(x, y);
        if (!distance) return [0, 0];
        const k = Math.sin(Math.min(distance, 1) * (Math.PI / 2)) / distance;
        return [x * k, y * k];
    }
    CELLS.forEach((cell) => { cell.bent = cell.corners.map(bend); });

    const started = { slow: 0, shield: 0, double: 0 };
    let hero = null;
    let sparks = [];
    let shards = [];
    let trail = [];
    let burst = 0;
    let before = 0;

    function dome(ctx, { x, y, r }, now) {
        const age = (now - started.shield) / 1000;
        const radius = r * (still.matches ? 1 : spring(age / 0.5));
        if (radius <= 0) return;
        const time = still.matches ? 0 : now / 1000;
        // Thin glass: clear in the center and bright where the eye meets it at an angle
        const glass = ctx.createRadialGradient(x, y, radius * 0.45, x, y, radius);
        glass.addColorStop(0, 'rgba(95, 255, 205, 0)');
        glass.addColorStop(0.72, 'rgba(70, 220, 200, 0.12)');
        glass.addColorStop(0.94, 'rgba(120, 255, 220, 0.5)');
        glass.addColorStop(1, 'rgba(220, 255, 245, 0.85)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = glass;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();

        // A band of light crosses the cells
        const band = ((time * 0.55) % 1) * 3.4 - 1.7;
        ctx.lineWidth = Math.max(0.5, r * 0.028);
        CELLS.forEach((cell) => {
            const near = Math.max(0, 1 - Math.abs(cell.x * 0.8 + cell.y * 0.6 - band) * 2.4);
            const edge = Math.hypot(cell.x, cell.y);
            ctx.globalAlpha = clamp(0.08 + edge * 0.24 + near * 0.6) * clamp(age * 3 - cell.delay);
            ctx.strokeStyle = '#b9ffe9';
            ctx.beginPath();
            cell.bent.forEach(([cx, cy], i) => ctx[i ? 'lineTo' : 'moveTo'](x + cx * radius, y + cy * radius));
            ctx.closePath();
            ctx.stroke();
        });

        // Reflections of the room: a window at the top and a bounce at the bottom
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = r * 0.075;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.86, Math.PI * 1.14, Math.PI * 1.36);
        ctx.stroke();
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(x, y, radius * 0.88, Math.PI * 0.12, Math.PI * 0.38);
        ctx.stroke();
        glow(ctx, COLORS.shield, x, y, radius * 1.5, 0.22);
    }

    function clock(ctx, { x, y, r }, now) {
        const age = (now - started.slow) / 1000;
        const time = still.matches ? 0 : now / 1000;
        const ending = clamp(Arcade.left('slow') / 700);
        const size = r * 1.28 * easeOut(age / 0.6);
        // Echoes of where the character was a moment ago
        // The near ones are weaker: together they would paint the character white.
        trail.forEach((echo, i) => {
            const away = clamp((Math.hypot(echo.x - x, echo.y - y) - r * 0.35) / r);
            glow(ctx, COLORS.slow, echo.x, echo.y, r * 0.85, (i / trail.length) * 0.3 * away * ending);
        });
        // Waves that close in slowly, as if time went through thick water
        for (let i = 0; i < 3; i += 1) {
            const t = (time * 0.32 + i / 3) % 1;
            ctx.globalAlpha = Math.sin(t * Math.PI) * 0.42 * ending;
            ctx.strokeStyle = `rgb(${COLORS.slow})`;
            ctx.lineWidth = r * 0.05;
            ctx.beginPath();
            ctx.arc(x, y, size * (1.75 - t * 0.85), 0, TAU);
            ctx.stroke();
        }
        // A dial of light. Its arc is the time that remains.
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#e6f7ff';
        for (let i = 0; i < 12; i += 1) {
            const angle = (i * TAU) / 12;
            const long = i % 3 ? 0.07 : 0.15;
            ctx.globalAlpha = (i % 3 ? 0.4 : 0.85) * ending;
            ctx.lineWidth = r * 0.045;
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size);
            ctx.lineTo(x + Math.cos(angle) * size * (1 - long), y + Math.sin(angle) * size * (1 - long));
            ctx.stroke();
        }
        ctx.globalAlpha = 0.9 * ending;
        ctx.lineWidth = r * 0.07;
        ctx.strokeStyle = `rgb(${COLORS.slow})`;
        ctx.beginPath();
        ctx.arc(x, y, size * 1.1, -Math.PI / 2, -Math.PI / 2 + TAU * Arcade.share('slow'));
        ctx.stroke();
        const tip = -Math.PI / 2 + TAU * Arcade.share('slow');
        glow(ctx, '230, 247, 255', x + Math.cos(tip) * size * 1.1, y + Math.sin(tip) * size * 1.1, r * 0.3, ending);
    }

    function fire(ctx, { x, y, r }, now, dt) {
        const ending = clamp(Arcade.left('double') / 900);
        glow(ctx, '255, 120, 30', x, y - r * 0.15, r * 1.9, 0.16 * ending);
        if (still.matches) return;
        // Tongues of fire are born under the feet; some become embers that fly away
        const births = Math.min(5, dt * 95 * ending + Math.random());
        for (let i = 0; i < Math.floor(births); i += 1) {
            const side = random(-1, 1);
            const ember = Math.random() < 0.16;
            sparks.push({
                x: x + side * r * 0.72, y: y + r * random(0.35, 0.75) * (1 - Math.abs(side) * 0.45),
                vx: -side * r * 0.5, vy: -r * random(1.7, 3.1), size: ember ? r * 0.09 : r * random(0.26, 0.46),
                life: 0, length: ember ? random(0.7, 1.2) : random(0.28, 0.55), phase: Math.random() * TAU, ember,
            });
        }
    }

    function shatter() {
        if (!hero || still.matches) return;
        const now = performance.now();
        burst = now;
        CELLS.forEach((cell) => {
            const angle = Math.atan2(cell.y, cell.x) + random(-0.3, 0.3);
            const speed = hero.r * random(3, 8);
            shards.push({
                corners: cell.corners.map(([cx, cy]) => [(cx - cell.x) * hero.r, (cy - cell.y) * hero.r]),
                x: hero.x + cell.x * hero.r, y: hero.y + cell.y * hero.r,
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - hero.r * 1.5,
                turn: Math.random() * TAU, spin: random(-9, 9), flip: Math.random() * TAU, life: 0, length: random(0.5, 1.05), at: { ...hero },
            });
        });
    }

    function leftovers(ctx, now, dt) {
        sparks = sparks.filter((spark) => {
            spark.life += dt;
            const age = spark.life / spark.length;
            if (age >= 1) return false;
            const swirl = Math.sin(now / 90 + spark.phase) * spark.size * (spark.ember ? 9 : 2.4);
            spark.x += (spark.vx + swirl) * dt;
            spark.y += spark.vy * dt;
            // Flames open a gap in front of the character, so that the face can be seen
            const veil = hero && !spark.ember ? 0.22 + 0.78 * clamp(Math.hypot(spark.x - hero.x, spark.y - hero.y) / hero.r - 0.35) : 1;
            glow(ctx, heat(age), spark.x, spark.y, spark.size * (spark.ember ? 1.6 : 1.15 - age * 0.65), (1 - age) * (spark.ember ? 1 : 0.62) * veil, spark.ember ? 1 : 1.55);
            return true;
        });
        shards = shards.filter((shard) => {
            shard.life += dt;
            const age = shard.life / shard.length;
            if (age >= 1) return false;
            shard.vx *= 1 - 1.8 * dt;
            shard.vy += shard.at.r * 13 * dt;
            shard.x += shard.vx * dt;
            shard.y += shard.vy * dt;
            shard.turn += shard.spin * dt;
            // A piece of glass flashes when it turns towards the light
            const facing = Math.cos(shard.flip + shard.life * shard.spin * 1.4);
            ctx.save();
            ctx.translate(shard.x, shard.y);
            ctx.rotate(shard.turn);
            ctx.scale(1, 0.2 + Math.abs(facing) * 0.8);
            ctx.beginPath();
            shard.corners.forEach(([cx, cy], i) => ctx[i ? 'lineTo' : 'moveTo'](cx, cy));
            ctx.closePath();
            ctx.globalAlpha = (1 - age) * (0.22 + Math.max(0, facing) ** 6 * 0.7);
            ctx.fillStyle = '#9dffe2';
            ctx.fill();
            ctx.globalAlpha = (1 - age) * 0.9;
            ctx.lineWidth = 0.7;
            ctx.strokeStyle = '#eafff8';
            ctx.stroke();
            ctx.restore();
            return true;
        });
        const wave = (now - burst) / 480;
        if (burst && wave < 1 && hero) {
            ctx.globalAlpha = (1 - wave) * 0.9;
            ctx.lineWidth = hero.r * 0.22 * (1 - wave);
            ctx.strokeStyle = '#d8fff3';
            ctx.beginPath();
            ctx.arc(hero.x, hero.y, hero.r * (1 + easeOut(wave) * 2.4), 0, TAU);
            ctx.stroke();
            glow(ctx, '235, 255, 250', hero.x, hero.y, hero.r * 2.6, (1 - wave * 2.2));
        }
    }

    // Light for the games: a soft dot that adds to what is behind it
    Arcade.glow = (ctx, rgb, x, y, radius, alpha) => {
        const { globalAlpha, globalCompositeOperation } = ctx;
        ctx.globalCompositeOperation = 'lighter';
        glow(ctx, rgb, x, y, radius, alpha);
        Object.assign(ctx, { globalAlpha, globalCompositeOperation });
    };

    Arcade.aura = (ctx, spot) => {
        const now = performance.now();
        const dt = Math.min(0.05, (now - before) / 1000);
        before = now;
        // Without a spot the character is not on screen, but the pieces go on falling
        if (spot) hero = { ...spot };
        const on = spot && ['slow', 'shield', 'double'].filter((kind) => Arcade.left(kind));
        if (!on?.length && !sparks.length && !shards.length) {
            trail = [];
            return;
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (on?.includes('slow')) {
            trail = [...trail, { x: hero.x, y: hero.y }].slice(-16);
            clock(ctx, hero, now);
        }
        if (on?.includes('double')) fire(ctx, hero, now, dt);
        leftovers(ctx, now, dt);
        if (on?.includes('shield')) dome(ctx, hero, now);
        ctx.restore();
    };

    /* Over the whole screen ----------------------------------------------------- */
    let layer = null;
    const flights = [];
    const pulses = [];
    let cracks = null;
    let embers = [];
    let motes = [];
    let echo = null;
    let frameId = 0;
    let previous = 0;

    function attach() {
        const machine = document.querySelector('[data-machine]:not([hidden])');
        const screen = machine?.querySelector('.machine__screen');
        if (!screen) return null;
        if (layer?.screen === screen) return layer;
        layer?.canvas.remove();
        const canvas = document.createElement('canvas');
        canvas.className = 'boost-layer';
        canvas.setAttribute('aria-hidden', 'true');
        screen.append(canvas);
        layer = { screen, machine, canvas, ctx: canvas.getContext('2d') };
        return layer;
    }

    // Where the game is inside the layer, and the point from which the effects start
    function measure() {
        const frame = layer.canvas.getBoundingClientRect();
        const stage = layer.machine.querySelector('.harness-stage, .table-stage, .yolo') || layer.screen;
        const box = stage.getBoundingClientRect();
        const game = layer.machine.querySelector('.harness-stage canvas');
        return { width: frame.width, height: frame.height, game, x: box.left - frame.left, y: box.top - frame.top, w: box.width, h: box.height, left: frame.left, top: frame.top };
    }

    // Bends the picture of the game along a ring, like a drop of water on the glass
    function lens(ctx, area, x, y, radius, width, power) {
        if (!area.game?.width) return;
        const steps = 7;
        for (let i = 0; i < steps; i += 1) {
            const part = (i + 0.5) / steps;
            const scale = 1 + Math.sin(part * Math.PI) * power;
            const inner = Math.max(0, radius - width / 2 + (i * width) / steps);
            ctx.save();
            ctx.beginPath();
            ctx.rect(area.x, area.y, area.w, area.h);
            ctx.clip();
            ctx.beginPath();
            ctx.arc(x, y, inner + width / steps + 0.6, 0, TAU);
            ctx.arc(x, y, inner, 0, TAU, true);
            ctx.clip();
            ctx.translate(x, y);
            ctx.scale(scale, scale);
            ctx.translate(-x, -y);
            ctx.drawImage(area.game, area.x, area.y, area.w, area.h);
            ctx.restore();
        }
    }

    function edgeLight(ctx, area, rgb, alpha) {
        const depth = Math.min(area.w, area.h) * 0.2;
        [[area.x, area.y, 0, depth, area.w, depth], [area.x, area.y + area.h, 0, -depth, area.w, -depth], [area.x, area.y, depth, 0, depth, area.h], [area.x + area.w, area.y, -depth, 0, -depth, area.h]].forEach(([x, y, dx, dy, w, h]) => {
            const light = ctx.createLinearGradient(x, y, x + dx, y + dy);
            light.addColorStop(0, `rgba(${rgb}, ${alpha})`);
            light.addColorStop(0.3, `rgba(${rgb}, ${alpha * 0.32})`);
            light.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = light;
            ctx.fillRect(x, y, w, h);
        });
    }

    // Slow motion: everything bright leaves a trail, and dust floats in front of the glass
    function slowGlass(ctx, area, now, dt) {
        const share = clamp(Arcade.left('slow') / 600) * easeOut((now - started.slow) / 500);
        if (area.game?.width) {
            const [w, h] = [Math.max(1, Math.round(area.w / 2)), Math.max(1, Math.round(area.h / 2))];
            if (!echo || echo.canvas.width !== w || echo.canvas.height !== h) {
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                echo = { canvas, ctx: canvas.getContext('2d') };
            }
            echo.ctx.globalAlpha = Math.min(1, dt * 9);
            echo.ctx.drawImage(area.game, 0, 0, w, h);
            ctx.save();
            ctx.globalCompositeOperation = 'lighten';
            ctx.globalAlpha = 0.55 * share;
            ctx.drawImage(echo.canvas, area.x, area.y, area.w, area.h);
            ctx.restore();
        }
        edgeLight(ctx, area, '70, 150, 255', 0.5 * share);
        while (motes.length < 26) motes.push({ x: Math.random(), y: Math.random(), z: random(0.3, 1), phase: Math.random() * TAU });
        motes.forEach((mote) => {
            mote.y = (mote.y - dt * 0.018 * mote.z + 1) % 1;
            glow(ctx, '205, 235, 255', area.x + (mote.x + Math.sin(now / 2600 + mote.phase) * 0.02) * area.w, area.y + mote.y * area.h, 2 + mote.z * 5, (0.25 + Math.sin(now / 700 + mote.phase) * 0.18) * share);
        });
    }

    // Double points: hot metal at the bottom of the screen, with embers that rise
    function hotGlass(ctx, area, now, dt) {
        const share = clamp(Arcade.left('double') / 900) * easeOut((now - started.double) / 600);
        const breath = 0.85 + Math.sin(now / 170) * 0.07 + Math.sin(now / 61) * 0.05;
        const bed = ctx.createLinearGradient(0, area.y + area.h, 0, area.y + area.h * 0.72);
        bed.addColorStop(0, `rgba(255, 128, 24, ${0.62 * share * breath})`);
        bed.addColorStop(0.35, `rgba(255, 84, 16, ${0.2 * share * breath})`);
        bed.addColorStop(1, 'rgba(255, 60, 10, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = bed;
        ctx.fillRect(area.x, area.y, area.w, area.h);
        if (Math.random() < dt * 34 * share) {
            embers.push({ x: area.x + Math.random() * area.w, y: area.y + area.h + 4, vy: random(50, 165), size: random(1.6, 4.4), life: 0, length: random(1, 2.6), phase: Math.random() * TAU });
        }
    }

    function flyEmbers(ctx, now, dt) {
        embers = embers.filter((ember) => {
            ember.life += dt;
            const age = ember.life / ember.length;
            if (age >= 1) return false;
            ember.x += ((ember.vx || 0) + Math.sin(now / 260 + ember.phase) * 26) * dt;
            ember.y -= ember.vy * dt;
            ember.vy += (ember.pull || 0) * dt;
            glow(ctx, heat(age * 0.8), ember.x, ember.y, ember.size * 2.4, (1 - age) * 0.5);
            glow(ctx, FIRE[0], ember.x, ember.y, ember.size * 0.7, 1 - age);
            return true;
        });
    }

    // The shield covers the glass with cells that light up from the center
    function shieldGlass(ctx, area, now) {
        const age = (now - started.shield) / 1000;
        edgeLight(ctx, area, COLORS.shield, 0.3 + Math.sin(now / 600) * 0.06);
        if (age < 0 || age > 1.1) return;
        const size = Math.max(20, area.w / 24);
        const front = easeOut(age / 1.1) * Math.hypot(area.w, area.h) * 0.62;
        ctx.strokeStyle = '#a8ffe4';
        ctx.lineWidth = 1.3;
        for (let row = 0; row * size * 1.5 < area.h + size; row += 1) {
            for (let col = 0; col * size * 1.732 < area.w + size * 2; col += 1) {
                const x = area.x + (col + (row % 2) / 2) * size * 1.732;
                const y = area.y + row * size * 1.5;
                const distance = Math.abs(Math.hypot(x - area.x - area.w / 2, y - area.y - area.h / 2) - front);
                if (distance > 90) continue;
                ctx.globalAlpha = (1 - distance / 90) * 0.85 * (1.1 - age);
                ctx.beginPath();
                for (let i = 0; i < 6; i += 1) ctx[i ? 'lineTo' : 'moveTo'](x + Math.sin((i * TAU) / 6) * size * 0.94, y + Math.cos((i * TAU) / 6) * size * 0.94);
                ctx.closePath();
                ctx.stroke();
            }
        }
    }

    // The hit leaves cracks in the glass: rays that branch, joined by broken rings
    function crack(area) {
        const [x, y] = heroOnGlass(area);
        const reach = Math.min(area.w, area.h) * 0.62;
        const rays = Array.from({ length: 13 }, (_, i) => {
            const angle = (i / 13) * TAU + random(-0.16, 0.16);
            const length = reach * random(0.45, 1);
            return Array.from({ length: 7 }, (_, k) => {
                const distance = (k / 6) * length;
                const drift = k ? random(-0.07, 0.07) : 0;
                return [x + Math.cos(angle + drift) * distance, y + Math.sin(angle + drift) * distance];
            });
        });
        const rings = [1, 2, 3].flatMap((level) => rays.map((ray, i) => (Math.random() < 0.72 ? [ray[level + 1], rays[(i + 1) % rays.length][level + (Math.random() < 0.5 ? 0 : 1)]] : null))).filter(Boolean);
        cracks = { at: performance.now(), rays, rings, x, y };
    }
    function drawCracks(ctx, now) {
        const age = (now - cracks.at) / 850;
        if (age >= 1) {
            cracks = null;
            return;
        }
        const fade = 1 - clamp((age - 0.25) / 0.75);
        const grow = clamp(age * 9);
        glow(ctx, '235, 255, 250', cracks.x, cracks.y, 190, (1 - age * 5) * 0.9);
        // Dark edge and bright edge, one pixel apart: that is how a crack in glass looks
        [['rgba(0, 20, 30, 0.75)', 1.2, 'source-over'], ['rgba(225, 255, 246, 0.95)', 0, 'lighter']].forEach(([color, shift, mode]) => {
            ctx.globalCompositeOperation = mode;
            ctx.strokeStyle = color;
            ctx.globalAlpha = fade;
            cracks.rays.forEach((ray) => {
                for (let i = 1; i < ray.length * grow; i += 1) {
                    ctx.lineWidth = Math.max(0.4, 2.1 - i * 0.3);
                    ctx.beginPath();
                    ctx.moveTo(ray[i - 1][0] + shift, ray[i - 1][1] + shift);
                    ctx.lineTo(ray[i][0] + shift, ray[i][1] + shift);
                    ctx.stroke();
                }
            });
            if (grow < 1) return;
            ctx.lineWidth = 0.8;
            ctx.globalAlpha = fade * 0.7;
            cracks.rings.forEach(([from, to]) => {
                ctx.beginPath();
                ctx.moveTo(from[0] + shift, from[1] + shift);
                ctx.lineTo(to[0] + shift, to[1] + shift);
                ctx.stroke();
            });
        });
        ctx.globalCompositeOperation = 'lighter';
    }

    // The games tell where the character is with Arcade.locate; without it, effects start in the center
    function heroOnGlass(area) {
        const spot = area.game && hero && Arcade.locate?.(hero);
        if (!spot) return [area.x + area.w / 2, area.y + area.h / 2];
        return [spot.x - area.left, spot.y - area.top];
    }

    // From the button to the character: a comet with a tail
    function drawFlights(ctx, area, now) {
        for (let i = flights.length - 1; i >= 0; i -= 1) {
            const flight = flights[i];
            const t = clamp((now - flight.at) / 420);
            const [endX, endY] = heroOnGlass(area);
            for (let k = 0; k < 14; k += 1) {
                const step = clamp(t - k * 0.022);
                const eased = step * step * (3 - 2 * step);
                const x = flight.x + (endX - flight.x) * eased;
                const y = flight.y + (endY - flight.y) * eased - Math.sin(eased * Math.PI) * 46;
                glow(ctx, k ? COLORS[flight.kind] : '255, 255, 255', x, y, 20 - k * 1.1, (1 - k / 14) * 0.8);
            }
            if (t < 1) continue;
            flights.splice(i, 1);
            pulses.push({ kind: flight.kind, at: now, x: endX, y: endY });
            if (flight.kind !== 'double') continue;
            // Hot metal splashes when the comet lands
            for (let k = 0; k < 46; k += 1) {
                const angle = Math.random() * TAU;
                const speed = random(60, 340);
                embers.push({ x: endX, y: endY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed + 90, pull: -420, size: random(1.4, 3.8), life: 0, length: random(0.5, 1.3), phase: Math.random() * TAU });
            }
        }
    }

    function drawPulses(ctx, area, now) {
        for (let i = pulses.length - 1; i >= 0; i -= 1) {
            const { kind, at, x, y } = pulses[i];
            const t = (now - at) / (kind === 'slow' ? 1250 : 700);
            if (t >= 1) {
                pulses.splice(i, 1);
                continue;
            }
            const radius = easeOut(t) * Math.hypot(area.w, area.h) * (kind === 'slow' ? 0.8 : 0.45);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            lens(ctx, area, x, y, radius, 90 * (1 - t * 0.5), (kind === 'slow' ? 0.2 : 0.09) * (1 - t));
            ctx.globalCompositeOperation = 'lighter';
            // Two thin rings: glass separates the colors a little
            [[COLORS[kind], 0], ['255, 255, 255', 5]].forEach(([rgb, shift]) => {
                ctx.globalAlpha = (1 - t) * 0.75;
                ctx.strokeStyle = `rgb(${rgb})`;
                ctx.lineWidth = 5 * (1 - t) + 0.5;
                ctx.beginPath();
                ctx.arc(x, y, Math.max(0, radius - shift), 0, TAU);
                ctx.stroke();
            });
            glow(ctx, COLORS[kind], x, y, 170, 1 - t * 2.4);
        }
    }

    function loop(now) {
        frameId = 0;
        if (!layer?.canvas.isConnected || layer.machine.hidden) return;
        const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
        previous = now;
        const { canvas, ctx } = layer;
        const area = measure();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const [w, h] = [Math.round(area.width * dpr), Math.round(area.height * dpr)];
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, area.width, area.height);
        ctx.save();
        const slow = Arcade.left('slow') && !flights.some(({ kind }) => kind === 'slow');
        if (slow) slowGlass(ctx, area, now, dt);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 1;
        if (Arcade.left('shield')) shieldGlass(ctx, area, now);
        ctx.globalAlpha = 1;
        if (Arcade.left('double')) hotGlass(ctx, area, now, dt);
        drawPulses(ctx, area, now);
        flyEmbers(ctx, now, dt);
        drawFlights(ctx, area, now);
        if (cracks) drawCracks(ctx, now);
        ctx.restore();
        const active = ['slow', 'shield', 'double'].some((kind) => Arcade.left(kind));
        if (active || flights.length || pulses.length || embers.length || cracks) frameId = requestAnimationFrame(loop);
        else {
            ctx.clearRect(0, 0, area.width, area.height);
            motes = [];
            echo = null;
        }
    }
    function run() {
        if (frameId || still.matches || !attach()) return;
        previous = performance.now();
        frameId = requestAnimationFrame(loop);
    }

    window.addEventListener('arcade:boost', ({ detail: kind }) => {
        const now = performance.now();
        started[kind] = now + (still.matches ? 0 : 380);
        if (kind === 'slow') echo = null;
        if (still.matches || !attach()) return;
        const button = layer.machine.querySelector(`.boost[data-boost="${kind}"]`)?.getBoundingClientRect();
        const frame = layer.canvas.getBoundingClientRect();
        if (button) flights.push({ kind, at: now, x: button.left + button.width / 2 - frame.left, y: button.top + button.height / 2 - frame.top });
        run();
    });
    window.addEventListener('arcade:absorb', () => {
        shatter();
        if (still.matches || !attach()) return;
        crack(measure());
        run();
    });
    // Another machine or another game: nothing from the previous one stays on the glass
    window.addEventListener('arcade:focus', () => {
        [flights, pulses].forEach((list) => list.splice(0));
        hero = null;
        cracks = null;
        [sparks, shards, trail, embers] = [[], [], [], []];
        Arcade.locate = null;
    });
})();
