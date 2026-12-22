// The site mascot: a mini Emi, modelled in 3D like a toy, who codes next to his container, with Clanky, his octopus agent, and recommends the blog.
// He moves for a few seconds when he arrives, and then only when someone points at him
// or clicks him, so nothing on the page keeps moving on its own.
const root = document.getElementById('mascot');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Add new recommendations here. The first one appears when he arrives.
const SANDBOX = '/blog/2026-12-22-docker-sandboxes-local-development/';
const SDD = '/blog/2026-02-04-sdd-didactico/';
const SECURITY = '/blog/2026-09-02-security-knowledge-code-generation/';
const LINES = {
    en: [
        { text: 'Hi! I am Emi, but tiny.', link: 'Read my blog', href: '/blog/' },
        { text: 'I put my agents in a sandbox. Just in case.', link: 'Read about Docker Sandboxes', href: SANDBOX },
        { text: 'Without a spec, agents improvise. A lot.', link: 'Read about SDD', href: SDD },
        { text: 'Does your model know what CWE-89 is?', link: 'Read about the research', href: SECURITY },
        { text: 'The octopus is Clanky, my agent. Eight arms, zero coffee breaks.' },
        { text: 'Clanky asks: «Could you do it?» Ignore him.' },
        { text: 'My whole wardrobe comes from the arcade.', link: 'Enter the arcade', href: '/arcade/' },
    ],
    es: [
        { text: '¡Hola! Soy Emi, pero en miniatura.', link: 'Leer mi blog', href: '/blog/' },
        { text: 'Meto a mis agentes en un sandbox. Por si acaso.', link: 'Leer sobre Docker Sandboxes', href: SANDBOX },
        { text: 'Sin especificación, los agentes improvisan. Mucho.', link: 'Leer sobre SDD', href: SDD },
        { text: '¿Sabe tu modelo qué es CWE-89?', link: 'Leer sobre la investigación', href: SECURITY },
        { text: 'El pulpo es Clanky, mi agente. Ocho brazos y ni una pausa para el café.' },
        { text: 'Clanky pregunta: «¿Tú serías capaz de hacerlo?» Ni caso.' },
        { text: 'Toda mi ropa sale del salón arcade.', link: 'Entrar en el salón', href: '/arcade/' },
    ],
};
// What he says at the prize stand
const ARCADE_LINES = {
    en: [
        { text: 'You play, I get the outfits. Fair deal.' },
        { text: 'Clanky says he wants a hat too.' },
        { text: 'Clanky says he would beat you with one arm.' },
        { text: 'The crown is not cheap. Neither are zero-days.' },
        { text: 'My tip: CWE Memory has no time limit.' },
        { text: 'A jetpack for a PhD student? Yes, please.' },
    ],
    es: [
        { text: 'Tú juegas, yo estreno ropa. Trato justo.' },
        { text: 'Dice Clanky que él también quiere un sombrero.' },
        { text: 'Clanky dice que te gana con un solo brazo.' },
        { text: 'La corona no es barata. Los zero-days tampoco.' },
        { text: 'Un consejo: CWE Memory no tiene límite de tiempo.' },
        { text: '¿Un jetpack para un doctorando? Sí, por favor.' },
    ],
};

if (root) {
    const load = () => import('/personal/vendor/three.min.js').then(start).catch(() => {
        // Without WebGL the mascot stays hidden; nothing else depends on it
        root.hidden = true;
    });
    const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 2500 }) : setTimeout(load, 600));
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
}

function start(THREE) {
    const button = root.querySelector('button');
    const canvas = root.querySelector('canvas');
    const bubble = root.querySelector('.mascot__bubble');

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x35508a, 2.4));
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(-3, 5, 6);
    scene.add(sun);
    // From behind: draws the edge of the dark hair and T-shirt on the navy background
    const rim = new THREE.DirectionalLight(0x9cc4ff, 5);
    rim.position.set(2, 4, -5);
    scene.add(rim);

    const paint = (color, glow = 0) => new THREE.MeshStandardMaterial({
        color,
        roughness: 0.55,
        emissive: color,
        emissiveIntensity: glow,
    });
    const white = paint(0xf4f8ff);
    const ivory = paint(0xf3ead3);
    const steel = paint(0xa9c0e6);
    const iron = paint(0x5b7fc4);
    const ink = paint(0x00153c);
    const graphite = paint(0x2b3247);
    const coral = paint(0xff8354);
    const red = paint(0xe5463c);
    const redDark = paint(0x9d2530);
    const blue = paint(0x2f78ff);
    const violet = paint(0x8a63ff);
    const violetDark = paint(0x5f38d6);
    const aqua = paint(0x5ff2ea, 0.6);
    const gold = paint(0xffb820, 0.25);
    const pink = paint(0xff4fa3, 0.15);
    const yellow = paint(0xffd23f, 0.2);
    // Emi
    const skin = paint(0xe9a97c, 0.06);
    const skinDark = paint(0xc98459);
    const hair = [paint(0x3d241c), paint(0x4d2f24)];
    const beard = paint(0x54342a);
    const stubble = paint(0x8f6148);
    const brow = paint(0x23130e);
    const lips = paint(0xc56a58);
    const denim = paint(0x3f66b5);
    const tshirt = paint(0x262a42);

    function add(parent, geometry, material, [x, y, z], scale) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        if (scale) mesh.scale.set(...scale);
        parent.add(mesh);
        return mesh;
    }

    const box = (width, height, depth, radius) => new THREE.RoundedBoxGeometry(width, height, depth, 5, radius);
    const ball = new THREE.SphereGeometry(1, 24, 16);
    const cone = new THREE.CylinderGeometry(0, 1, 1, 24);
    const ring = (radius, tube, arc) => new THREE.TorusGeometry(radius, tube, 10, 36, arc);

    // A thin bar between two points
    const bar = new THREE.CylinderGeometry(1, 1, 1, 10);
    function strut(parent, material, from, to, radius) {
        const mesh = add(parent, bar, material, from);
        const end = mesh.position.clone().set(...to);
        const direction = end.clone().sub(mesh.position);
        mesh.scale.set(radius, direction.length(), radius);
        mesh.position.add(end).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(end.set(0, 1, 0), direction.normalize());
        return mesh;
    }

    // Container: ribbed walls around a dark panel where the code appears
    const wall = paint(0x2f78ff);
    const wallDark = paint(0x1450c4);
    const container = new THREE.Group();
    container.position.set(1.02, 0.77, -0.45);
    scene.add(container);
    add(container, box(2.5, 1.5, 0.95, 0.04), wall, [0, 0, 0]);
    [-1.15, -1, 1, 1.15].forEach((x) => add(container, box(0.08, 1.3, 0.1, 0.02), wallDark, [x, 0, 0.47]));
    [-0.73, 0.73].forEach((y) => add(container, box(2.6, 0.13, 1.05, 0.03), wallDark, [0, y, 0]));
    add(container, box(1.86, 1.24, 0.06, 0.02), ink, [0, 0, 0.47]);

    // Code: each line is [indent, [length, color], ...], drawn as colored bars
    const SYNTAX = [paint(0x5ff2ea, 0.7), paint(0xffbd45, 0.6), paint(0xb79bff, 0.7), paint(0xe5f2fc, 0.5)];
    const PROGRAM = [
        [0, [3, 2], [5, 0]],
        [1, [4, 3], [6, 1]],
        [1, [2, 2], [7, 3]],
        [2, [6, 0], [3, 1]],
        [2, [4, 2], [3, 3]],
        [1, [8, 3]],
        [1, [3, 2], [4, 0], [3, 1]],
        [2, [7, 3]],
        [0, [2, 2]],
        [0, [5, 0], [6, 1]],
        [1, [5, 3], [3, 0]],
        [1, [6, 2], [4, 1]],
    ];
    const lineLength = (row) => row.slice(1).reduce((sum, [length]) => sum + length, 0);
    const ROWS = 5;
    const CHAR = 0.092;
    const unit = box(1, 0.13, 0.03, 0.012);
    const rows = Array.from({ length: ROWS }, (_, i) => Array.from({ length: 3 }, () => (
        add(container, unit, SYNTAX[0], [0, 0.46 - i * 0.22, 0.52])
    )));
    const cursor = add(container, box(0.08, 0.19, 0.04, 0.01), white, [0, 0, 0.52]);
    let typed = 24;

    function drawCode() {
        // Find the line being written, then show it with the ones above it
        let line = 0;
        let rest = typed;
        while (rest >= lineLength(PROGRAM[line % PROGRAM.length])) {
            rest -= lineLength(PROGRAM[line % PROGRAM.length]);
            line += 1;
        }
        const first = Math.max(0, line - ROWS + 1);
        rows.forEach((bars, i) => {
            const index = first + i;
            const [indent, ...tokens] = PROGRAM[index % PROGRAM.length];
            let left = index < line ? Infinity : index === line ? rest : 0;
            let x = -0.82 + indent * 0.2;
            bars.forEach((bar, k) => {
                const shown = tokens[k] ? Math.min(tokens[k][0], left) : 0;
                bar.visible = shown > 0.2;
                if (!bar.visible) return;
                const width = shown * CHAR;
                bar.scale.x = width;
                bar.position.x = x + width / 2;
                bar.material = SYNTAX[tokens[k][1]];
                left -= shown;
                x += width + 0.08;
            });
            if (index === line) cursor.position.set(x + 0.03, bars[0].position.y, 0.52);
        });
    }

    const emi = new THREE.Group();
    const HOME_X = -1.18;
    scene.add(emi);

    // Legs, with white trainers
    const legs = [-1, 1].map((side) => {
        const leg = new THREE.Group();
        leg.position.set(side * 0.2, 0.55, 0);
        add(leg, bar, denim, [0, -0.2, 0], [0.165, 0.46, 0.165]);
        add(leg, box(0.33, 0.17, 0.46, 0.08), white, [side * 0.02, -0.46, 0.08]);
        add(leg, box(0.34, 0.05, 0.47, 0.02), coral, [side * 0.02, -0.52, 0.08]);
        emi.add(leg);
        return leg;
    });

    // Body. The clothes from the prize stand reuse the same T-shirt.
    const shirt = tshirt.clone();
    const forearmPaint = skin.clone();
    add(emi, box(0.84, 0.78, 0.54, 0.22), shirt, [0, 0.87, 0]);
    add(emi, bar, skinDark, [0, 1.24, 0], [0.17, 0.16, 0.17]);
    const collar = add(emi, ring(0.2, 0.035), shirt, [0, 1.22, 0.02]);
    collar.rotation.x = Math.PI / 2;

    // Arms turn from the shoulder
    const arms = [-1, 1].map((side) => {
        const arm = new THREE.Group();
        arm.position.set(side * 0.4, 1.12, 0);
        add(arm, ball, shirt, [side * 0.02, -0.02, 0], [0.16, 0.16, 0.16]);
        strut(arm, shirt, [side * 0.02, -0.02, 0], [side * 0.12, -0.24, 0.02], 0.145);
        strut(arm, forearmPaint, [side * 0.12, -0.2, 0.02], [side * 0.18, -0.48, 0.07], 0.1);
        add(arm, ball, skin, [side * 0.19, -0.55, 0.08], [0.13, 0.13, 0.13]);
        emi.add(arm);
        return arm;
    });
    // Whatever he holds sits in this hand and stays upright while the arm turns
    const hand = new THREE.Group();
    hand.position.set(0.19, -0.55, 0.08);
    arms[1].add(hand);

    // Head: big, like a toy
    const head = new THREE.Group();
    emi.add(head);
    add(head, box(1.02, 0.94, 0.86, 0.36), skin, [0, 0, 0]);
    [-1, 1].forEach((side) => {
        add(head, ball, skin, [side * 0.52, -0.04, -0.02], [0.09, 0.14, 0.1]);
        add(head, ball, skinDark, [side * 0.56, -0.04, 0.03], [0.04, 0.08, 0.06]);
    });
    add(head, ring(0.065, 0.02), steel, [-0.56, -0.23, 0.05]).rotation.y = 0.7;

    // Short beard: a shell around the jaw, sideburns and a moustache
    add(head, box(1.03, 0.36, 0.872, 0.17), stubble, [0, -0.305, 0.002]);
    [-1, 1].forEach((side) => {
        add(head, box(0.08, 0.3, 0.24, 0.04), stubble, [side * 0.482, -0.08, 0.12]);
        const half = add(head, ball, beard, [side * 0.1, -0.145, 0.425], [0.15, 0.05, 0.06]);
        half.rotation.z = side * -0.22;
    });
    add(head, ball, lips, [0, -0.225, 0.435], [0.13, 0.032, 0.035]);
    [-1, 1].forEach((side) => add(head, ball, lips, [side * 0.125, -0.21, 0.428], [0.03, 0.022, 0.025]));
    add(head, ball, skin, [0, -0.04, 0.45], [0.085, 0.075, 0.09]);

    const eyes = [-1, 1].map((side) => {
        const eye = new THREE.Group();
        eye.position.set(side * 0.225, 0.09, 0.41);
        add(eye, ball, paint(0xffffff, 0.3), [0, 0, 0], [0.125, 0.115, 0.05]);
        const pupil = new THREE.Group();
        add(pupil, ball, paint(0x5a3423, 0.1), [0, 0, 0.035], [0.075, 0.085, 0.03]);
        add(pupil, ball, ink, [0, 0, 0.055], [0.042, 0.05, 0.018]);
        add(pupil, ball, paint(0xffffff, 0.8), [0.028, 0.035, 0.065], [0.02, 0.02, 0.012]);
        eye.add(pupil);
        head.add(eye);
        const line = add(head, box(0.29, 0.085, 0.1, 0.04), brow, [side * 0.235, 0.265, 0.415]);
        line.rotation.z = side * -0.1;
        return { eye, pupil, line };
    });

    // Relaxed eyelids
    const lidShape = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.36);
    eyes.forEach(({ eye }) => add(eye, lidShape, skin, [0, 0.004, 0.004], [0.136, 0.126, 0.08]));

    // Curly hair: a cap covered with curls, longer on top and over the forehead
    add(head, ball, hair[0], [0, 0.24, -0.09], [0.54, 0.4, 0.46]);
    const curls = [];
    const curlRing = (count, radius, y, size, from, to) => {
        for (let i = 0; i < count; i += 1) {
            const angle = from + ((to - from) * i) / (count - 1);
            const wobble = Math.sin(i * 12.9) * 0.035;
            curls.push([Math.sin(angle) * radius, y + wobble, Math.cos(angle) * radius * 0.84 - 0.04, size + wobble * 0.7]);
        }
    };
    curlRing(9, 0.47, 0.45, 0.155, -1.5, 1.5);
    curlRing(9, 0.5, 0.38, 0.17, 1.6, 4.7);
    curlRing(8, 0.5, 0.14, 0.15, 1.75, 4.55);
    curlRing(9, 0.33, 0.6, 0.17, 0, Math.PI * 2 * 0.89);
    curlRing(4, 0.13, 0.7, 0.16, 0.4, 5.2);
    // The curls on top make room for the hats
    const crest = new THREE.Group();
    head.add(crest);
    curls.forEach(([x, y, z, size], i) => {
        const curl = add(y > 0.54 ? crest : head, ball, hair[i % 3 ? 0 : 1], [x, y, z], [size * 1.12, size * 0.92, size]);
        curl.rotation.set(i, i * 2, i * 0.7);
    });
    // A few loose locks
    [[-0.3, 0.4, 0.42, 0.6], [-0.05, 0.42, 0.45, -0.5], [0.2, 0.4, 0.44, 0.5], [0.4, 0.38, 0.34, -0.6]].forEach(([x, y, z, turn], i) => {
        add(head, ball, hair[i % 2], [x, y, z], [0.07, 0.13, 0.06]).rotation.z = turn;
    });

    // The rubber duck lives on the container
    const duck = new THREE.Group();
    duck.position.set(1.65, 1.56, -0.2);
    duck.rotation.y = -0.45;
    add(duck, ball, yellow, [0, 0.14, 0], [0.2, 0.15, 0.22]);
    add(duck, ball, yellow, [0, 0.35, 0.08], [0.13, 0.13, 0.13]);
    add(duck, ball, coral, [0, 0.33, 0.22], [0.07, 0.03, 0.07]);
    [-0.06, 0.06].forEach((x) => add(duck, ball, ink, [x, 0.39, 0.18], [0.022, 0.026, 0.02]));
    scene.add(duck);

    // Clanky, his agent: a small orange octopus that works on top of the container
    const agent = new THREE.Group();
    const agentBody = new THREE.Group();
    const terracotta = paint(0xd4562f, 0.22);
    const AGENT_Y = 1.56;
    agent.position.set(0.42, AGENT_Y, -0.1);
    agent.rotation.y = -0.12;
    agent.scale.setScalar(1.22);
    add(agentBody, box(0.58, 0.4, 0.36, 0.07), terracotta, [0, 0.36, 0]);
    [-1, 1].forEach((side) => add(agentBody, box(0.14, 0.13, 0.2, 0.03), terracotta, [side * 0.34, 0.34, 0]));
    const agentEyes = [-1, 1].map((side) => add(agentBody, box(0.06, 0.13, 0.03, 0.01), ink, [side * 0.14, 0.41, 0.18]));
    const tentacles = [];
    [0.1, -0.1].forEach((z) => [-0.22, -0.08, 0.08, 0.22].forEach((x) => {
        tentacles.push(add(agentBody, box(0.085, 0.24, 0.1, 0.025), terracotta, [x, 0.12, z]));
    }));
    // His subagents, for sale at the prize stand, are copies of him without accessories
    const copies = [0, 1].map(() => agentBody.clone());
    agent.add(agentBody);
    scene.add(agent);

    /* Prizes from the arcade. Each one is a group that is shown or hidden. */
    const prizes = {};
    const moving = {};
    function prize(id, parent, build) {
        const group = new THREE.Group();
        // A prize can return a function that animates it
        moving[id] = build(group);
        parent.add(group);
        prizes[id] = group;
    }

    // Hats
    prize('headphones', head, (group) => {
        add(group, ring(0.68, 0.05, Math.PI), coral, [0, 0.12, -0.02]).scale.y = 1.12;
        [-1, 1].forEach((side) => {
            strut(group, coral, [side * 0.52, 0, -0.02], [side * 0.7, 0, -0.02], 0.24);
            strut(group, graphite, [side * 0.5, 0, -0.02], [side * 0.6, 0, -0.02], 0.26);
        });
    });
    prize('propeller', head, (group) => {
        group.position.y = 0.06;
        group.scale.setScalar(1.12);
        const dome = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
        add(group, dome, red, [0, 0.5, -0.04], [0.52, 0.4, 0.48]);
        add(group, dome, yellow, [0, 0.505, -0.03], [0.24, 0.405, 0.49]);
        add(group, box(0.6, 0.05, 0.3, 0.02), blue, [0, 0.52, 0.5]);
        add(group, bar, iron, [0, 0.95, -0.04], [0.025, 0.14, 0.025]);
        const blades = new THREE.Group();
        blades.position.set(0, 1.03, -0.04);
        [-1, 1].forEach((side) => add(blades, ball, aqua, [side * 0.22, 0, 0], [0.22, 0.03, 0.08]));
        group.add(blades);
        return (now) => { blades.rotation.y = now / 90; };
    });
    prize('wizard', head, (group) => {
        group.position.y = 0.03;
        group.scale.setScalar(1.06);
        add(group, bar, violet, [0, 0.52, -0.04], [0.82, 0.05, 0.74]);
        add(group, new THREE.CylinderGeometry(0.22, 0.52, 0.5, 24), violet, [0, 0.78, -0.04]);
        add(group, bar, gold, [0, 0.59, -0.04], [0.525, 0.1, 0.525]);
        const tip = add(group, cone, violet, [0.07, 1.18, -0.04], [0.225, 0.44, 0.225]);
        tip.rotation.z = -0.32;
        [[-0.2, 0.78, 0.36], [0.17, 0.88, 0.27], [0, 1.08, 0.16]].forEach((at) => add(group, ball, yellow, at, [0.05, 0.05, 0.03]));
    });
    prize('gradcap', head, (group) => {
        group.position.y = 0.06;
        group.scale.setScalar(1.12);
        add(group, bar, graphite, [0, 0.6, -0.04], [0.5, 0.26, 0.47]);
        const plate = add(group, box(1.05, 0.06, 1.05, 0.02), graphite, [0, 0.78, -0.04]);
        plate.rotation.y = Math.PI / 4;
        add(group, ball, gold, [0, 0.83, -0.04], [0.06, 0.04, 0.06]);
        strut(group, gold, [0, 0.83, -0.04], [0.52, 0.83, 0.18], 0.018);
        strut(group, gold, [0.52, 0.83, 0.18], [0.54, 0.52, 0.2], 0.018);
        add(group, cone, gold, [0.54, 0.46, 0.2], [0.06, 0.16, 0.06]);
    });
    prize('crown', head, (group) => {
        group.position.y = 0.08;
        group.scale.setScalar(1.1);
        add(group, new THREE.CylinderGeometry(0.5, 0.46, 0.2, 32), gold, [0, 0.62, -0.04]);
        for (let i = 0; i < 8; i += 1) {
            const angle = (i * Math.PI) / 4;
            const [x, z] = [Math.sin(angle) * 0.45, Math.cos(angle) * 0.45 - 0.04];
            add(group, cone, gold, [x, 0.82, z], [0.12, 0.28, 0.12]);
            add(group, ball, pink, [x, 0.97, z], [0.05, 0.05, 0.05]);
        }
        add(group, ball, aqua, [0, 0.62, 0.46], [0.07, 0.07, 0.03]);
    });

    // In front of the eyes
    prize('monocle', head, (group) => {
        add(group, ring(0.18, 0.025), gold, [0.225, 0.09, 0.47]);
        strut(group, gold, [0.38, 0, 0.46], [0.46, -0.5, 0.4], 0.012);
    });
    prize('shades', head, (group) => {
        add(group, box(1.08, 0.07, 0.06, 0.01), ink, [0, 0.17, 0.48]);
        [-1, 1].forEach((side) => {
            // Stepped lenses and square glints, like the pixel meme
            add(group, box(0.4, 0.13, 0.07, 0.01), ink, [side * 0.235, 0.09, 0.48]);
            add(group, box(0.28, 0.08, 0.07, 0.01), ink, [side * 0.235, 0, 0.48]);
            add(group, box(0.06, 0.06, 0.02, 0.005), white, [side * 0.235 - 0.09, 0.12, 0.52]);
            add(group, box(0.06, 0.06, 0.02, 0.005), white, [side * 0.235 - 0.03, 0.06, 0.52]);
            add(group, box(0.05, 0.07, 0.56, 0.01), ink, [side * 0.53, 0.17, 0.23]);
        });
    });
    prize('vr', head, (group) => {
        add(group, box(0.94, 0.42, 0.26, 0.1), ivory, [0, 0.1, 0.49]);
        add(group, box(0.82, 0.3, 0.05, 0.06), ink, [0, 0.1, 0.61]);
        [-1, 1].forEach((side) => add(group, box(0.16, 0.05, 0.02, 0.01), aqua, [side * 0.2, 0.15, 0.64]));
        add(group, box(1.08, 0.13, 0.7, 0.05), graphite, [0, 0.1, 0.06]);
    });

    // Neck
    prize('bowtie', emi, (group) => {
        [-1, 1].forEach((side) => {
            const wing = add(group, new THREE.CylinderGeometry(0.15, 0.04, 0.22, 14), violet, [side * 0.13, 1.1, 0.33], [1, 1, 0.5]);
            wing.rotation.z = side * -Math.PI / 2;
        });
        add(group, ball, violetDark, [0, 1.1, 0.35], [0.065, 0.065, 0.065]);
    });
    prize('medal', emi, (group) => {
        [-1, 1].forEach((side) => strut(group, red, [side * 0.2, 1.2, 0.24], [0, 0.88, 0.31], 0.032));
        const disc = add(group, bar, gold, [0, 0.8, 0.32], [0.15, 0.05, 0.15]);
        disc.rotation.x = Math.PI / 2;
        // A small bug: the reason for the medal
        add(group, ball, redDark, [0, 0.8, 0.35], [0.05, 0.07, 0.02]);
        [-0.04, 0, 0.04].forEach((dy) => add(group, box(0.17, 0.014, 0.01, 0.004), redDark, [0, 0.8 + dy, 0.352]));
    });

    // Clothes: the color of the T-shirt and sleeves changes in dress()
    prize('hoodie', emi, (group) => {
        const hood = add(group, ring(0.3, 0.11), red, [0, 1.2, -0.06]);
        hood.rotation.x = Math.PI / 2 - 0.25;
        [-1, 1].forEach((side) => strut(group, white, [side * 0.1, 1.1, 0.3], [side * 0.11, 0.88, 0.3], 0.016));
        add(group, box(0.5, 0.24, 0.06, 0.03), redDark, [0, 0.66, 0.27]);
    });
    prize('labcoat', emi, (group) => {
        [-1, 1].forEach((side) => {
            add(group, box(0.3, 0.98, 0.62, 0.12), white, [side * 0.31, 0.77, 0]);
            const lapel = add(group, box(0.12, 0.36, 0.04, 0.02), ivory, [side * 0.18, 1.02, 0.31]);
            lapel.rotation.z = side * -0.25;
        });
        add(group, box(0.8, 0.98, 0.14, 0.06), white, [0, 0.77, -0.25]);
        add(group, box(0.16, 0.15, 0.03, 0.01), ivory, [0.31, 0.86, 0.315]);
        [[0.27, blue], [0.33, red]].forEach(([x, color]) => strut(group, color, [x, 0.88, 0.33], [x, 1, 0.33], 0.016));
    });

    // Back
    prize('cape', emi, (group) => {
        const cloth = new THREE.Group();
        cloth.position.set(0, 1.2, -0.3);
        add(cloth, new THREE.CylinderGeometry(0.4, 0.92, 1.05, 28), red, [0, -0.52, -0.08], [1, 1, 0.16]);
        group.add(cloth);
        const neck = add(group, ring(0.27, 0.05), red, [0, 1.2, 0]);
        neck.rotation.x = Math.PI / 2;
        return (now) => { cloth.rotation.x = 0.12 + Math.sin(now / 260) * 0.07; };
    });
    prize('jetpack', emi, (group) => {
        const flames = [-1, 1].map((side) => {
            const x = side * 0.62;
            add(group, bar, steel, [x, 0.98, -0.3], [0.19, 0.62, 0.19]);
            add(group, ball, red, [x, 1.29, -0.3], [0.19, 0.2, 0.19]);
            add(group, bar, red, [x, 0.9, -0.3], [0.195, 0.08, 0.195]);
            add(group, new THREE.CylinderGeometry(0.1, 0.17, 0.14, 18), graphite, [x, 0.61, -0.3]);
            const flame = new THREE.Group();
            flame.position.set(x, 0.54, -0.3);
            add(flame, cone, paint(0xff7a2f, 0.9), [0, -0.2, 0], [0.13, 0.4, 0.13]).rotation.x = Math.PI;
            add(flame, cone, paint(0xffe27a, 1), [0, -0.13, 0.05], [0.08, 0.26, 0.08]).rotation.x = Math.PI;
            group.add(flame);
            return flame;
        });
        add(group, box(1.1, 0.12, 0.12, 0.03), graphite, [0, 1.02, -0.32]);
        return (now) => flames.forEach((flame, i) => { flame.scale.y = 0.85 + Math.sin(now / 45 + i) * 0.25; });
    });

    // In the hand
    prize('coffee', hand, (group) => {
        add(group, bar, white, [0, 0.12, 0.1], [0.13, 0.26, 0.13]);
        add(group, bar, brow, [0, 0.247, 0.1], [0.108, 0.012, 0.108]);
        add(group, ring(0.075, 0.022), white, [0.15, 0.12, 0.1]);
    });
    prize('balloon', hand, (group) => {
        const float = new THREE.Group();
        strut(float, white, [0, 0, 0], [0.12, 1.05, -0.05], 0.009);
        add(float, ball, red, [0.12, 1.37, -0.05], [0.28, 0.33, 0.28]);
        add(float, cone, red, [0.12, 1.04, -0.05], [0.06, 0.08, 0.06]);
        add(float, ball, paint(0xffffff, 0.5), [0.02, 1.48, 0.2], [0.05, 0.08, 0.02]);
        group.add(float);
        return (now) => { float.rotation.z = Math.sin(now / 480) * 0.07; };
    });
    prize('lasersword', hand, (group) => {
        add(group, bar, steel, [0, 0.02, 0.06], [0.05, 0.3, 0.05]);
        add(group, bar, ink, [0, 0.14, 0.06], [0.062, 0.05, 0.062]);
        add(group, bar, paint(0x3dffa0, 1), [0, 0.8, 0.06], [0.05, 1.26, 0.05]);
        add(group, ball, paint(0x3dffa0, 1), [0, 1.43, 0.06], [0.05, 0.05, 0.05]);
    });

    // Company
    prize('cat', scene, (group) => {
        group.position.set(0.4, 0.08, 0.5);
        group.rotation.y = -0.25;
        const orange = paint(0xf28a3a);
        add(group, ball, orange, [0, 0.2, 0], [0.2, 0.22, 0.2]);
        add(group, ball, ivory, [0, 0.17, 0.11], [0.12, 0.15, 0.12]);
        add(group, ball, orange, [0, 0.5, 0.06], [0.2, 0.17, 0.17]);
        [-1, 1].forEach((side) => {
            add(group, cone, orange, [side * 0.12, 0.67, 0.05], [0.07, 0.14, 0.05]);
            add(group, ball, ink, [side * 0.075, 0.52, 0.215], [0.026, 0.034, 0.015]);
            add(group, ball, ivory, [side * 0.09, 0.04, 0.17], [0.07, 0.05, 0.09]);
        });
        add(group, ball, pink, [0, 0.47, 0.23], [0.022, 0.016, 0.015]);
        const tail = new THREE.Group();
        tail.position.set(0.15, 0.08, -0.08);
        strut(tail, orange, [0, 0, 0], [0.22, 0.08, 0], 0.045);
        strut(tail, orange, [0.22, 0.08, 0], [0.27, 0.34, 0], 0.045);
        add(tail, ball, ivory, [0.27, 0.36, 0], [0.055, 0.07, 0.055]);
        group.add(tail);
        return (now) => { tail.rotation.z = Math.sin(now / 300) * 0.16; };
    });
    prize('whale', scene, (group) => {
        group.position.set(1.3, 2.85, -0.5);
        group.rotation.y = 0.35;
        add(group, ball, blue, [0, 0, 0], [0.42, 0.25, 0.27]);
        add(group, ball, white, [-0.05, -0.08, 0], [0.36, 0.19, 0.25]);
        strut(group, blue, [0.3, 0.03, 0], [0.55, 0.2, 0], 0.075);
        [-1, 1].forEach((side) => {
            const fin = add(group, ball, blue, [0.6, 0.25, side * 0.09], [0.1, 0.035, 0.14]);
            fin.rotation.z = 0.5;
            add(group, ball, ink, [-0.25, 0.02, side * 0.225], [0.03, 0.035, 0.02]);
        });
        [-0.09, 0, 0.09].forEach((x) => add(group, ball, aqua, [-0.08 + x, 0.4 - Math.abs(x), 0], [0.032, 0.055, 0.032]));
        return (now) => {
            group.position.y = 2.85 + Math.sin(now / 420) * 0.07;
            group.rotation.z = Math.sin(now / 420 + 1) * 0.06;
        };
    });
    prize('matrix', scene, (group) => {
        const drops = [paint(0x41d6a4, 0.6), paint(0x148a63, 0.4), paint(0xd8ffe9, 0.8)];
        const glyph = box(0.07, 0.11, 0.03, 0.01);
        const columns = Array.from({ length: 15 }, (_, col) => {
            const column = new THREE.Group();
            column.position.set(-2.55 + col * 0.38, 0, -1.6);
            for (let i = 0; i < 6; i += 1) {
                add(column, glyph, drops[i === 0 ? 2 : i < 3 ? 0 : 1], [((col + i) % 2) * 0.05, i * 0.19, 0]);
            }
            group.add(column);
            return column;
        });
        return (now) => columns.forEach((column, i) => {
            const seed = (i * 37) % 23;
            column.position.y = 3.9 - ((now / 1000) * (0.7 + (seed % 5) * 0.17) + seed * 0.4) % 5;
        });
    });

    // Accessories for Clanky. His body is 0.58 wide, its top is at 0.56 and its front at 0.18.
    prize('clanky-santa', agentBody, (group) => {
        add(group, box(0.5, 0.09, 0.36, 0.04), white, [0, 0.59, 0]);
        add(group, new THREE.CylinderGeometry(0.09, 0.2, 0.2, 20), red, [0.01, 0.72, 0]);
        const tip = add(group, cone, red, [0.09, 0.85, 0], [0.095, 0.2, 0.095]);
        tip.rotation.z = -0.85;
        add(group, ball, white, [0.18, 0.89, 0], [0.055, 0.055, 0.055]);
    });
    prize('clanky-chef', agentBody, (group) => {
        add(group, bar, ivory, [0, 0.62, 0], [0.18, 0.14, 0.16]);
        [[-0.12, 0.76, 0.03], [0.12, 0.76, 0.03], [0, 0.82, 0], [0, 0.76, 0.1], [0, 0.76, -0.1]].forEach((at) => add(group, ball, white, at, [0.13, 0.12, 0.12]));
    });
    prize('clanky-pirate', agentBody, (group) => {
        add(group, box(0.74, 0.1, 0.34, 0.05), graphite, [0, 0.6, 0]);
        add(group, ball, graphite, [0, 0.64, 0], [0.24, 0.2, 0.17]);
        [-1, 1].forEach((side) => {
            const brim = add(group, box(0.26, 0.09, 0.3, 0.04), graphite, [side * 0.33, 0.65, 0]);
            brim.rotation.z = side * 0.55;
        });
        add(group, ball, white, [0, 0.72, 0.15], [0.065, 0.06, 0.04]);
        add(group, box(0.07, 0.05, 0.04, 0.01), white, [0, 0.665, 0.17]);
        [-1, 1].forEach((side) => add(group, ball, ink, [side * 0.024, 0.725, 0.187], [0.015, 0.018, 0.01]));
    });
    prize('clanky-headset', agentBody, (group) => {
        const band = add(group, ring(0.35, 0.028, Math.PI), graphite, [0, 0.4, 0]);
        band.scale.y = 0.75;
        [-1, 1].forEach((side) => {
            add(group, box(0.09, 0.2, 0.2, 0.04), graphite, [side * 0.35, 0.42, 0]);
            add(group, box(0.03, 0.13, 0.13, 0.015), aqua, [side * 0.4, 0.42, 0]);
        });
        strut(group, graphite, [0.35, 0.34, 0.08], [0.13, 0.25, 0.25], 0.014);
        add(group, ball, red, [0.12, 0.25, 0.25], [0.035, 0.03, 0.03]);
    });
    prize('clanky-ninja', agentBody, (group) => {
        add(group, box(0.62, 0.09, 0.4, 0.03), red, [0, 0.52, 0]);
        add(group, box(0.16, 0.07, 0.03, 0.01), steel, [0, 0.52, 0.2]);
        const tails = [0.15, -0.35].map((turn) => {
            const tail = add(group, box(0.26, 0.05, 0.025, 0.01), red, [0.42, 0.52 + turn * 0.12, -0.08]);
            tail.rotation.z = turn;
            return tail;
        });
        return (now) => tails.forEach((tail, i) => { tail.rotation.y = Math.sin(now / 240 + i) * 0.3; });
    });
    prize('clanky-viking', agentBody, (group) => {
        add(group, ball, steel, [0, 0.57, 0], [0.27, 0.23, 0.2]);
        add(group, box(0.58, 0.07, 0.4, 0.03), gold, [0, 0.57, 0]);
        add(group, box(0.05, 0.22, 0.05, 0.02), gold, [0, 0.68, 0.17]).rotation.x = -0.5;
        [-1, 1].forEach((side) => {
            strut(group, ivory, [side * 0.24, 0.66, 0], [side * 0.4, 0.72, 0], 0.055);
            const horn = add(group, cone, ivory, [side * 0.43, 0.84, 0], [0.055, 0.26, 0.055]);
            horn.rotation.z = side * -0.12;
        });
    });
    prize('clanky-brain', agentBody, (group) => {
        const lumps = [[-0.1, 0.66, 0.08], [0.1, 0.66, 0.08], [-0.17, 0.64, -0.02], [0.17, 0.64, -0.02], [-0.08, 0.74, 0], [0.08, 0.74, 0], [-0.1, 0.66, -0.1], [0.1, 0.66, -0.1]];
        lumps.forEach((at, i) => add(group, ball, i % 3 ? pink : paint(0xff86c0, 0.15), at, [0.12, 0.105, 0.115]));
        const sparks = [0, 1, 2].map(() => add(group, ball, aqua, [0, 0.8, 0], [0.022, 0.022, 0.022]));
        return (now) => {
            const beat = 1 + Math.sin(now / 260) * 0.03;
            group.scale.set(beat, 1, beat);
            sparks.forEach((spark, i) => {
                const angle = now / 500 + i * 2.1;
                spark.position.set(Math.cos(angle) * 0.3, 0.8 + Math.sin(angle * 1.7) * 0.05, Math.sin(angle) * 0.24);
            });
        };
    });
    prize('clanky-scarf', agentBody, (group) => {
        [[0.28, blue], [0.235, white]].forEach(([y, material]) => add(group, box(0.66, 0.06, 0.44, 0.03), material, [0, y, 0]));
        [0, 1, 2, 3].forEach((i) => add(group, box(0.13, 0.06, 0.04, 0.012), i % 2 ? white : blue, [0.17, 0.2 - i * 0.055, 0.23]));
    });
    prize('clanky-gloves', agentBody, (group) => {
        const gloves = [-1, 1].map((side) => {
            const glove = new THREE.Group();
            glove.position.set(side * 0.42, 0.33, 0.12);
            add(glove, ball, red, [0, 0, 0.06], [0.12, 0.12, 0.13]);
            add(glove, ball, red, [side * -0.09, 0.05, 0.08], [0.045, 0.05, 0.06]);
            add(glove, box(0.13, 0.13, 0.06, 0.02), white, [0, 0, -0.07]);
            group.add(glove);
            return glove;
        });
        return (now) => gloves.forEach((glove, i) => { glove.position.z = 0.12 + Math.max(0, Math.sin(now / 200 + i * Math.PI)) * 0.1; });
    });
    prize('clanky-saber', agentBody, (group) => {
        group.position.set(-0.42, 0.34, 0.1);
        group.rotation.z = 0.4;
        add(group, bar, graphite, [0, 0.02, 0], [0.035, 0.2, 0.035]);
        add(group, bar, steel, [0, 0.12, 0], [0.045, 0.03, 0.045]);
        add(group, bar, paint(0x41ff9a, 1.1), [0, 0.42, 0], [0.028, 0.58, 0.028]);
        return (now) => { group.rotation.z = 0.4 + Math.sin(now / 420) * 0.12; };
    });
    prize('clanky-coffees', agentBody, (group) => {
        const cups = [-0.42, -0.21, 0, 0.21, 0.42].map((x, i) => {
            const cup = new THREE.Group();
            cup.position.set(x, 0, 0.34 + (i % 2) * 0.05);
            add(cup, bar, [white, coral, aqua, yellow, white][i], [0, 0.06, 0], [0.062, 0.12, 0.062]);
            add(cup, bar, hair[0], [0, 0.121, 0], [0.05, 0.006, 0.05]);
            add(cup, ring(0.032, 0.011), [white, coral, aqua, yellow, white][i], [0.07, 0.06, 0]);
            group.add(cup);
            return cup;
        });
        return (now) => cups.forEach((cup, i) => { cup.position.y = Math.max(0, Math.sin(now / 300 - i)) * 0.03; });
    });
    prize('clanky-cape', agentBody, (group) => {
        // Seen from the front, the cape shows at both sides of the body
        const cloth = add(group, box(0.86, 0.52, 0.04, 0.02), red, [0, 0.27, -0.24]);
        add(group, box(0.6, 0.06, 0.42, 0.03), redDark, [0, 0.56, -0.02]);
        [-1, 1].forEach((side) => add(group, ball, gold, [side * 0.25, 0.54, 0.19], [0.04, 0.04, 0.025]));
        return (now) => { cloth.rotation.x = 0.14 + Math.sin(now / 380) * 0.07; };
    });
    prize('clanky-skate', agentBody, (group) => {
        add(group, box(0.8, 0.035, 0.3, 0.015), pink, [0, -0.005, 0]);
        [-1, 1].forEach((side) => {
            add(group, box(0.14, 0.03, 0.28, 0.012), pink, [side * 0.44, 0.03, 0]).rotation.z = side * 0.5;
            [-0.1, 0.1].forEach((z) => {
                const wheel = add(group, bar, yellow, [side * 0.26, -0.05, z], [0.045, 0.05, 0.045]);
                wheel.rotation.x = Math.PI / 2;
            });
        });
    });
    prize('clanky-terminal', agentBody, (group) => {
        const green = paint(0x41ff9a, 1);
        [-1, 1].forEach((side) => add(group, box(0.065, 0.135, 0.032, 0.01), green, [side * 0.14, 0.41, 0.181]));
        add(group, box(0.05, 0.022, 0.02, 0.005), green, [-0.2, 0.25, 0.18]).rotation.z = -0.6;
        const cursor = add(group, box(0.07, 0.025, 0.02, 0.005), green, [-0.1, 0.235, 0.18]);
        return (now) => { cursor.visible = Math.floor(now / 500) % 2 === 0; };
    });
    prize('clanky-halo', agentBody, (group) => {
        const halo = add(group, ring(0.19, 0.03), paint(0xffd968, 0.8), [0, 0.78, 0]);
        halo.rotation.x = Math.PI / 2 - 0.25;
        return (now) => { group.position.y = Math.sin(now / 330) * 0.025; };
    });
    prize('clanky-glasses', agentBody, (group) => {
        [-1, 1].forEach((side) => {
            add(group, ring(0.095, 0.02), ink, [side * 0.14, 0.41, 0.21]);
            strut(group, ink, [side * 0.235, 0.42, 0.2], [side * 0.3, 0.43, 0.02], 0.013);
        });
        add(group, box(0.1, 0.03, 0.03, 0.01), white, [0, 0.42, 0.215]);
    });
    prize('clanky-patch', agentBody, (group) => {
        add(group, box(0.17, 0.17, 0.03, 0.03), ink, [0.14, 0.41, 0.2]);
        strut(group, ink, [-0.29, 0.52, 0.185], [0.29, 0.42, 0.185], 0.014);
    });
    prize('clanky-tie', agentBody, (group) => {
        add(group, box(0.09, 0.06, 0.04, 0.015), blue, [0, 0.29, 0.2]);
        add(group, cone, blue, [0, 0.17, 0.2], [0.075, 0.2, 0.025]);
        [-1, 1].forEach((side) => {
            const collarTip = add(group, box(0.12, 0.05, 0.03, 0.01), white, [side * 0.08, 0.31, 0.195]);
            collarTip.rotation.z = side * 0.35;
        });
    });
    prize('clanky-wrench', agentBody, (group) => {
        group.position.set(-0.43, 0.34, 0.06);
        group.rotation.z = 0.35;
        add(group, box(0.055, 0.42, 0.04, 0.015), steel, [0, 0.14, 0]);
        const jaw = add(group, ring(0.075, 0.032, Math.PI * 1.45), steel, [0, 0.41, 0]);
        jaw.rotation.z = Math.PI * 0.77;
    });
    prize('clanky-laptop', agentBody, (group) => {
        add(group, box(0.4, 0.03, 0.22, 0.01), steel, [0, 0.03, 0.34]);
        const lid = add(group, box(0.4, 0.25, 0.025, 0.01), steel, [0, 0.14, 0.46]);
        lid.rotation.x = 0.25;
        add(group, box(0.09, 0.06, 0.02, 0.01), aqua, [0, 0.14, 0.475]).rotation.x = 0.25;
    });
    prize('clanky-float', agentBody, (group) => {
        const tube = add(group, ring(0.35, 0.085), yellow, [0, 0.22, 0]);
        tube.rotation.x = Math.PI / 2;
        tube.scale.y = 0.78;
        add(group, ball, yellow, [0.25, 0.37, 0.27], [0.09, 0.09, 0.09]);
        add(group, ball, coral, [0.26, 0.36, 0.37], [0.05, 0.022, 0.05]);
        [-1, 1].forEach((side) => add(group, ball, ink, [0.25 + side * 0.04, 0.4, 0.345], [0.014, 0.017, 0.012]));
    });
    prize('clanky-team', scene, (group) => {
        copies.forEach((copy, i) => {
            copy.position.set(1.05 + i * 0.5, 0, 0.45);
            copy.rotation.y = i ? -0.3 : 0.15;
            copy.scale.setScalar(0.62);
            group.add(copy);
        });
        return (now) => copies.forEach((copy, i) => {
            copy.position.y = 0.09 + Math.abs(Math.sin(now / 210 + i * 1.3)) * 0.06;
        });
    });
    prize('clanky-gold', agentBody, () => {});
    prize('clanky-rainbow', agentBody, () => (now) => {
        terracotta.color.setHSL((now / 5000) % 1, 0.75, 0.55);
        terracotta.emissive.copy(terracotta.color);
    });

    let worn = [];
    const has = (id) => worn.includes(id);
    function dress(next) {
        worn = Array.isArray(next) ? next : [];
        Object.entries(prizes).forEach(([id, group]) => {
            group.visible = has(id);
        });
        terracotta.color.setHex(has('clanky-gold') ? 0xffb820 : has('clanky-terminal') ? 0x2a4048 : 0xd4562f);
        terracotta.emissive.copy(terracotta.color);
        // Room for the wheels
        agent.position.y = AGENT_Y + (has('clanky-skate') ? 0.11 : 0);
        crest.visible = !['propeller', 'wizard', 'gradcap', 'crown'].some(has);
        duck.scale.setScalar(has('bigduck') ? 2 : 1);
        duck.position.x = has('bigduck') ? 1.5 : 1.65;
        const [light, dark] = has('goldbox') ? [0xffc02e, 0xb97900] : has('neon') ? [0xff4fa3, 0xb0206a] : [0x2f78ff, 0x1450c4];
        wall.color.setHex(light);
        wallDark.color.setHex(dark);
        const sleeve = has('hoodie') ? red : has('labcoat') ? white : null;
        shirt.color.copy((has('hoodie') ? red : tshirt).color);
        forearmPaint.color.copy((sleeve || skin).color);
        [shirt, forearmPaint].forEach((material) => material.emissive.copy(material.color));
        // Under the coat he keeps his black T-shirt
        arms.forEach((arm) => arm.children.slice(0, 2).forEach((mesh) => {
            mesh.material = has('labcoat') ? white : shirt;
        }));
    }

    const look = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let action = null;
    let busyUntil = 0;
    let pointedAt = false;
    let last = 0;
    let frameId = 0;

    const isBusy = (now) => !reducedMotion.matches && (pointedAt || now < busyUntil);

    function pose(now) {
        const t = action ? Math.min((now - action.start) / action.length, 1) : 1;
        const walk = action?.name === 'arrive' ? 1 - t : 0;
        const wave = action?.name === 'wave' ? Math.min(1, Math.sin(t * Math.PI) * 2.5) : 0;
        const busy = isBusy(now) && !walk;
        const beat = busy ? Math.sin(now / 170) : 0;
        const flying = has('jetpack');

        emi.position.set(HOME_X - 3 * walk ** 2, 0, 0.1);
        if (walk) emi.position.y = Math.abs(Math.sin(now / 75)) * 0.08;
        if (flying) emi.position.y += 0.2 + (busy ? Math.sin(now / 260) * 0.05 : 0);
        emi.rotation.y = 0.1 + look.x * 0.12 + (walk ? 0.6 * Math.min(1, walk * 3) : 0);
        legs.forEach((leg, i) => {
            leg.rotation.x = Math.sin(now / 75 + i * Math.PI) * 0.6 * Math.min(1, walk * 4) + (flying ? 0.18 : 0);
        });

        head.position.set(0, 1.68 + beat * 0.012, 0.04);
        head.rotation.set(look.y * 0.18 + beat * 0.03, look.x * 0.38, wave * 0.08);
        const blink = busy && now % 2700 < 120 ? 0.12 : 1;
        eyes.forEach(({ eye, pupil, line }) => {
            eye.scale.y = blink;
            pupil.position.set(look.x * 0.035, -look.y * 0.025, 0);
            line.position.y = 0.265 + wave * 0.035;
        });

        // One arm greets; the other one holds the prize or swings
        arms[0].rotation.set(walk ? Math.sin(now / 75) * 0.7 : beat * 0.05, 0, -wave * (2.35 + Math.sin(t * Math.PI * 7) * 0.22));
        const holds = has('coffee') || has('balloon') || has('lasersword');
        arms[1].rotation.set(holds ? -1 : walk ? -Math.sin(now / 75) * 0.7 : -beat * 0.05, 0, holds ? 0.12 : 0);
        hand.rotation.set(-arms[1].rotation.x, 0, has('lasersword') ? -0.32 : -arms[1].rotation.z);

        // The octopus taps its tentacles while it works and jumps when Emi waves
        agentBody.position.y = Math.abs(Math.sin(t * Math.PI * 3)) * wave * 0.28;
        agentBody.rotation.z = beat * 0.03;
        tentacles.forEach((tentacle, i) => {
            tentacle.position.y = 0.12 + (busy ? Math.max(0, Math.sin(now / 95 + i * 1.9)) * 0.05 : 0);
        });
        agentEyes.forEach((eye, i) => {
            eye.scale.y = busy && (now + 900) % 3100 < 130 ? 0.15 : 1;
            eye.position.x = (i ? 0.14 : -0.14) + look.x * 0.035;
        });

        worn.forEach((id) => moving[id]?.(reducedMotion.matches ? 900 : now));
        drawCode();
        if (action && t >= 1) action = null;
    }

    function render() {
        frameId = 0;
        look.x += (look.targetX - look.x) * 0.16;
        look.y += (look.targetY - look.y) * 0.16;
        const settling = Math.abs(look.targetX - look.x) + Math.abs(look.targetY - look.y) > 0.004;
        const now = performance.now();
        if (isBusy(now) && action?.name !== 'arrive') typed += Math.min((now - last) / 1000, 0.05) * 15;
        last = now;
        pose(now);
        renderer.render(scene, camera);
        if (action || settling || isBusy(now)) request();
    }

    function request() {
        if (!frameId) frameId = requestAnimationFrame(render);
    }

    function play(name, length) {
        if (!reducedMotion.matches) {
            action = { name, length, start: performance.now() };
            busyUntil = performance.now() + length + 3000;
        }
        request();
    }

    function resize() {
        const { clientWidth: width, clientHeight: height } = button;
        if (!width || !height) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        // The ground (y = 0) sits exactly on the lower edge of the canvas
        const distance = 7.3;
        const half = Math.tan((camera.fov * Math.PI) / 360) * distance;
        camera.position.set(0.18, half - 0.02, distance);
        camera.updateProjectionMatrix();
        request();
    }

    // He looks at the pointer while it is over the hero or the stand
    root.closest('.hero, .stand').addEventListener('pointermove', (event) => {
        if (reducedMotion.matches) return;
        const rect = button.getBoundingClientRect();
        const clamp = (value) => Math.max(-1, Math.min(1, value));
        look.targetX = clamp((event.clientX - rect.left - rect.width * 0.25) / 380);
        look.targetY = clamp((event.clientY - rect.top - rect.height * 0.45) / 280);
        request();
    }, { passive: true });

    // He keeps coding for as long as someone points at him
    button.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        pointedAt = true;
        request();
    });
    button.addEventListener('pointerleave', () => {
        pointedAt = false;
    });

    let line = 0;
    const say = () => {
        const all = root.dataset.lines === 'arcade' ? ARCADE_LINES : LINES;
        const lines = all[document.documentElement.lang] || all.en;
        const { text, link, href } = lines[line % lines.length];
        if (!href) {
            bubble.textContent = text;
            return;
        }
        const anchor = document.createElement('a');
        anchor.href = href;
        anchor.textContent = link;
        bubble.replaceChildren(`${text} `, anchor);
    };
    button.addEventListener('click', () => {
        // Announced to screen readers only when asked for, not on arrival
        bubble.setAttribute('role', 'status');
        line += 1;
        say();
        play('wave', 1300);
        // The arcade page listens to this one
        if (line === 10) window.dispatchEvent(new CustomEvent('arcade:egg', { detail: 'poke' }));
    });
    new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    say();
    // Same data as arcade.js; the event keeps him up to date while shopping
    try {
        dress(JSON.parse(localStorage.getItem('arcade'))?.worn);
    } catch (_) {
        // Storage is blocked: he wears his usual T-shirt
        dress([]);
    }
    window.addEventListener('arcade:prizes', (event) => {
        dress(event.detail);
        play('wave', 1300);
    });

    root.hidden = false;
    new ResizeObserver(resize).observe(button);
    resize();
    play('arrive', 1300);
}
