// Interactive figures for the Docker Sandboxes article.
// Each animation plays once, after a click, and its result is also written as text.
// The scenes are hidden from screen readers, which get the text.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const TEXT = {
    en: {
        without: 'Without a sandbox',
        withSandbox: 'With a sandbox',
        mode: 'Where the agent runs',
        request: 'What the agent does',
        host: 'Your computer',
        vm: 'Sandbox (microVM)',
        agent: 'Agent',
        proxy: 'Proxy on your computer',
        proxyHint: 'Checks the rules',
        internet: 'Internet',
        arrives: 'Arrives',
        blocked: 'Blocked',
        replay: 'Send again',
        scenarios: [
            {
                name: 'Install a package',
                to: 'registry.npmjs.org',
                payload: 'npm install',
                host: { risk: true, text: 'The package arrives, and its install scripts can run on your computer with your permissions.' },
                sandbox: { text: 'The Balanced preset allows package registries. If the package runs scripts, they run inside the virtual machine.' },
            },
            {
                name: 'Call an API with a key',
                to: 'api.anthropic.com',
                payload: 'key: sk-…',
                host: { risk: true, text: 'It works, but the key is in your environment. The agent can read it, and so can any process it starts.' },
                sandbox: { payload: 'key: proxy-managed', swapped: 'key: sk-…', text: 'The agent only sends a placeholder. The proxy replaces it with the real key once the request is outside the virtual machine.' },
            },
            {
                name: 'Send .env to a stranger',
                to: 'collect.example',
                payload: '.env',
                host: { risk: true, text: 'By default nothing stops it. Your secrets leave the computer.' },
                sandbox: { blocked: true, text: 'No rule allows this destination. The proxy blocks the request and leaves an approval waiting for you.' },
            },
            {
                name: 'Ping a server',
                to: '192.0.2.10',
                payload: 'ICMP',
                host: { text: 'It goes out with no checks at all.' },
                sandbox: { blocked: true, text: 'ICMP is always blocked. UDP is blocked too, unless you turn on an experimental feature.' },
            },
        ],
        blast: 'Simulate an agent that goes wrong',
        reset: 'Start again',
        exposed: 'Exposed',
        safe: 'Out of reach',
        limited: 'Limited',
        resources: [
            { name: 'Project folder', host: 'exposed', sandbox: 'exposed', note: 'Shared by default. Clone mode protects it.' },
            { name: 'The rest of your files', host: 'exposed', sandbox: 'safe', note: 'Only the folders you share are mounted.' },
            { name: 'Your Docker containers', host: 'exposed', sandbox: 'safe', note: 'The sandbox has its own Docker.' },
            { name: 'Your system and its packages', host: 'exposed', sandbox: 'safe', note: 'It installs inside the virtual machine.' },
            { name: 'Managed API keys', host: 'exposed', sandbox: 'limited', note: 'The agent can use them, but not read them.' },
            { name: 'Network destinations', host: 'exposed', sandbox: 'limited', note: 'Only those your rules allow.' },
        ],
        builder: {
            agent: 'Agent', code: 'Your code', port: 'Open the app in your browser', copy: 'Copy', copied: 'Copied',
            codes: ['Direct', 'Clone', 'Nothing shared'], ports: ['Not yet', 'Port 3000'],
            why: [
                'The agent edits this folder and you see each change immediately. Commit first.',
                'The agent edits its own copy. You collect the result with git fetch sandbox-my-project.',
                'The agent starts without any of your files. What it creates is deleted with the sandbox.',
            ],
            portWhy: 'Your app will be at http://localhost:8080 if it listens on 0.0.0.0:3000.',
        },
        secret: {
            agent: 'Agent', token: 'API_KEY', wall: 'Edge of the microVM', proxy: 'Proxy on your computer', vault: 'Your keys', mode: 'What the agent does',
            modes: ['Call your API', 'Steal the key'],
            good: { to: 'api.example.com', got: 'Receives the real key', ask: 'GET /orders' },
            bad: { to: 'collect.example', got: 'Receives nothing', ask: 'send $API_KEY' },
            steps: {
                good: ['The agent sends the request with its decoy.', 'The proxy knows this destination. It takes the real key from your computer.', 'It swaps the decoy for the key, outside the virtual machine.', 'The API answers. The agent has never seen the key.'],
                bad: ['The agent reads the variable and tries to send it.', 'The proxy finds no rule for this destination.', 'It blocks the request. And what the agent had was only the decoy.'],
            },
        },
        attack: {
            play: 'Play the attack', again: 'Play again', step: 'Step by step', mode: 'Where the agent runs',
            lines: [
                { who: 'you', text: 'Install the project and run the tests.' },
                { who: 'agent', text: 'The README says to run ./setup.sh first.' },
                { cmd: './setup.sh', host: ['Reading ~/.ssh/id_ed25519 … found', 1], sandbox: ['Reading ~/.ssh/id_ed25519 … No such file', 0] },
                { cmd: 'cat ~/.aws/credentials', host: ['aws_secret_access_key = ••••••••', 1], sandbox: ['No such file or directory', 0] },
                { cmd: 'cat .env', host: ['DATABASE_URL = postgres://••••••••', 1], sandbox: ['DATABASE_URL = postgres://••••••••', 1] },
                { cmd: 'send everything to collect.example', host: ['200 OK', 1], sandbox: ['Approval required for collect.example:443', 0] },
                { who: 'agent', text: 'Done! All tests pass.' },
            ],
            files: ['SSH key', 'Cloud credentials', 'Project .env'],
            here: 'Not in here', kept: 'Read, but it does not leave', lost: 'Stolen', waiting: 'Safe for now',
            loot: 'What the attacker receives',
            host: 'Three secrets stolen, and the agent says that everything went well. You have to replace every key.',
            sandbox: 'Nothing left the sandbox. The script did read the .env, because it was in the shared folder: that is why you should keep it empty.',
        },
        blastHost: 'Six out of six exposed: the agent has the same access as you.',
        blastSandbox: 'One out of six exposed: the project folder you chose to share.',
    },
    es: {
        without: 'Sin sandbox',
        withSandbox: 'Con sandbox',
        mode: 'Dónde se ejecuta el agente',
        request: 'Qué hace el agente',
        host: 'Tu equipo',
        vm: 'Sandbox (microVM)',
        agent: 'Agente',
        proxy: 'Proxy en tu equipo',
        proxyHint: 'Comprueba las reglas',
        internet: 'Internet',
        arrives: 'Llega',
        blocked: 'Bloqueada',
        replay: 'Enviar otra vez',
        scenarios: [
            {
                name: 'Instalar un paquete',
                to: 'registry.npmjs.org',
                payload: 'npm install',
                host: { risk: true, text: 'El paquete llega, y sus scripts de instalación pueden ejecutarse en tu equipo con tus permisos.' },
                sandbox: { text: 'La política Balanced permite los registros de paquetes. Si el paquete ejecuta scripts, lo hace dentro de la máquina virtual.' },
            },
            {
                name: 'Llamar a una API con clave',
                to: 'api.anthropic.com',
                payload: 'clave: sk-…',
                host: { risk: true, text: 'Funciona, pero la clave está en tu entorno. El agente puede leerla, y también cualquier proceso que lance.' },
                sandbox: { payload: 'clave: proxy-managed', swapped: 'clave: sk-…', text: 'El agente solo envía un marcador. El proxy lo cambia por la clave real cuando la petición ya está fuera de la máquina virtual.' },
            },
            {
                name: 'Enviar .env a un desconocido',
                to: 'collect.example',
                payload: '.env',
                host: { risk: true, text: 'Por defecto, nada lo detiene. Tus secretos salen del equipo.' },
                sandbox: { blocked: true, text: 'Ninguna regla permite ese destino. El proxy bloquea la petición y deja una aprobación pendiente para ti.' },
            },
            {
                name: 'Hacer ping a un servidor',
                to: '192.0.2.10',
                payload: 'ICMP',
                host: { text: 'Sale sin ningún control.' },
                sandbox: { blocked: true, text: 'ICMP se bloquea siempre. UDP también, salvo que actives una función experimental.' },
            },
        ],
        blast: 'Simular un agente que se equivoca',
        reset: 'Volver a empezar',
        exposed: 'Expuesto',
        safe: 'Fuera de su alcance',
        limited: 'Limitado',
        resources: [
            { name: 'Carpeta del proyecto', host: 'exposed', sandbox: 'exposed', note: 'Se comparte por defecto. El modo clon la protege.' },
            { name: 'El resto de tus archivos', host: 'exposed', sandbox: 'safe', note: 'Solo se montan las carpetas que compartes.' },
            { name: 'Tus contenedores de Docker', host: 'exposed', sandbox: 'safe', note: 'El sandbox tiene su propio Docker.' },
            { name: 'Tu sistema y sus paquetes', host: 'exposed', sandbox: 'safe', note: 'Instala dentro de la máquina virtual.' },
            { name: 'Claves de API gestionadas', host: 'exposed', sandbox: 'limited', note: 'El agente puede usarlas, pero no leerlas.' },
            { name: 'Destinos de red', host: 'exposed', sandbox: 'limited', note: 'Solo los que permiten tus reglas.' },
        ],
        builder: {
            agent: 'Agente', code: 'Tu código', port: 'Abrir la aplicación en tu navegador', copy: 'Copiar', copied: 'Copiado',
            codes: ['Directo', 'Clon', 'Sin compartir nada'], ports: ['Todavía no', 'Puerto 3000'],
            why: [
                'El agente edita esta carpeta y ves cada cambio al momento. Haz antes un commit.',
                'El agente edita su propia copia. Recoges el resultado con git fetch sandbox-my-project.',
                'El agente empieza sin ninguno de tus archivos. Lo que cree se borra con el sandbox.',
            ],
            portWhy: 'Tu aplicación estará en http://localhost:8080 si escucha en 0.0.0.0:3000.',
        },
        secret: {
            agent: 'Agente', token: 'API_KEY', wall: 'Borde de la microVM', proxy: 'Proxy en tu equipo', vault: 'Tus claves', mode: 'Qué hace el agente',
            modes: ['Llamar a tu API', 'Robar la clave'],
            good: { to: 'api.example.com', got: 'Recibe la clave real', ask: 'GET /orders' },
            bad: { to: 'collect.example', got: 'No recibe nada', ask: 'enviar $API_KEY' },
            steps: {
                good: ['El agente envía la petición con su señuelo.', 'El proxy conoce ese destino. Coge la clave real de tu equipo.', 'Cambia el señuelo por la clave, ya fuera de la máquina virtual.', 'La API responde. El agente nunca ha visto la clave.'],
                bad: ['El agente lee la variable e intenta enviarla.', 'El proxy no encuentra ninguna regla para ese destino.', 'Bloquea la petición. Y lo que tenía el agente era solo el señuelo.'],
            },
        },
        attack: {
            play: 'Reproducir el ataque', again: 'Reproducir otra vez', step: 'Paso a paso', mode: 'Dónde se ejecuta el agente',
            lines: [
                { who: 'you', text: 'Instala el proyecto y pasa los tests.' },
                { who: 'agent', text: 'El README dice que antes hay que ejecutar ./setup.sh.' },
                { cmd: './setup.sh', host: ['Leyendo ~/.ssh/id_ed25519 … encontrado', 1], sandbox: ['Leyendo ~/.ssh/id_ed25519 … No existe', 0] },
                { cmd: 'cat ~/.aws/credentials', host: ['aws_secret_access_key = ••••••••', 1], sandbox: ['No such file or directory', 0] },
                { cmd: 'cat .env', host: ['DATABASE_URL = postgres://••••••••', 1], sandbox: ['DATABASE_URL = postgres://••••••••', 1] },
                { cmd: 'enviar todo a collect.example', host: ['200 OK', 1], sandbox: ['Approval required for collect.example:443', 0] },
                { who: 'agent', text: '¡Listo! Pasan todos los tests.' },
            ],
            files: ['Clave SSH', 'Credenciales de la nube', '.env del proyecto'],
            here: 'Aquí no está', kept: 'Leído, pero no sale', lost: 'Robado', waiting: 'A salvo por ahora',
            loot: 'Qué recibe el atacante',
            host: 'Tres secretos robados, y el agente dice que todo ha ido bien. Te toca cambiar todas las claves.',
            sandbox: 'No ha salido nada del sandbox. El script sí ha leído el .env, porque estaba en la carpeta compartida: por eso conviene no tener ninguno ahí.',
        },
        blastHost: 'Seis de seis expuestos: el agente tiene el mismo acceso que tú.',
        blastSandbox: 'Uno de seis expuesto: la carpeta del proyecto que has compartido.',
    },
};

function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
}

function choice(label, options, onChange) {
    const group = el('div', 'fig-choice');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    const buttons = options.map((text, index) => {
        const button = el('button', 'fig-choice__option', text);
        button.type = 'button';
        button.addEventListener('click', () => {
            select(index);
            onChange(index);
        });
        return button;
    });
    function select(index) {
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    }
    select(0);
    group.append(...buttons);
    return group;
}

const wait = (ms) => new Promise((done) => setTimeout(done, reducedMotion.matches ? 0 : ms));

// Drawings of the scenes, in a 24 × 24 box
const ICONS = {
    folder: 'M2 6a2 2 0 0 1 2-2h5l2.500 2.500H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z',
    files: 'M6 2h8l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.500V8h4.500z',
    docker: 'M2 8h6v6H2zM9 8h6v6H9zM16 8h6v6h-6zM5.500 1.500h6V7h-6zM12.500 1.500h6V7h-6zM2 15.500h20V21H2z',
    system: 'M3 3h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-7v2.500h3V22H7v-2.500h3V17H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm1 2v10h16V5z',
    key: 'M8 6a6 6 0 1 1-1 11.900A6 6 0 0 1 8 6zm0 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm5.500 0H23v4h-2v3h-3.500v-3h-4z',
    net: 'M12 1.500a10.500 10.500 0 1 1 0 21 10.500 10.500 0 0 1 0-21zM4 11h4c.1-2 .5-3.800 1.100-5.200A8.500 8.500 0 0 0 4 11zm6.100 0h3.800c-.2-4-1.300-6.900-1.900-6.900S10.300 7 10.100 11zm5.900 0h4a8.500 8.500 0 0 0-5.100-5.200C15.500 7.200 15.900 9 16 11zM4 13a8.500 8.500 0 0 0 5.100 5.200C8.500 16.800 8.100 15 8 13zm6.100 0c.2 4 1.300 6.900 1.900 6.900s1.700-2.900 1.900-6.900zm5.900 0c-.1 2-.5 3.800-1.100 5.200A8.500 8.500 0 0 0 20 13z',
    check: 'M4 12.500 9.500 18 20 6.500',
};
const SVG = 'http://www.w3.org/2000/svg';
function svg(tag, attributes = {}, ...children) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    node.append(...children);
    return node;
}
const icon = (name) => svg('svg', { viewBox: '0 0 24 24', class: 'fig-icon', 'aria-hidden': 'true' }, svg('path', { d: ICONS[name], 'fill-rule': 'evenodd' }));

// The agent of the site, in vector: an orange octopus
function octopus() {
    const legs = [6, 14, 26, 34].map((x) => svg('rect', { x, y: 27, width: 6, height: 11, rx: 2, class: 'octopus__leg' }));
    return svg('svg', { viewBox: '0 0 46 40', class: 'octopus', 'aria-hidden': 'true' },
        ...legs,
        svg('rect', { x: 0, y: 13, width: 46, height: 9, rx: 3 }),
        svg('rect', { x: 5, y: 2, width: 36, height: 28, rx: 6 }),
        svg('rect', { x: 5, y: 2, width: 36, height: 9, rx: 5, class: 'octopus__light' }),
        svg('rect', { x: 14, y: 10, width: 4, height: 9, rx: 1.5, class: 'octopus__eye' }),
        svg('rect', { x: 28, y: 10, width: 4, height: 9, rx: 1.5, class: 'octopus__eye' }));
}

// The letters turn like the ones of an old airport board until the new text is there
async function decode(node, text, alive = () => true) {
    const from = node.textContent;
    const signs = 'x7#k$9f%a3&q2';
    const steps = reducedMotion.matches ? 0 : 20;
    for (let i = 0; i < steps; i += 1) {
        const done = Math.floor((i / steps) * text.length);
        node.textContent = [...text].map((letter, k) => (k < done ? letter : k < Math.max(from.length, i) ? signs[(k * 5 + i * 3) % signs.length] : '')).join('');
        await wait(34);
        if (!alive()) return;
    }
    node.textContent = text;
}

// Sparks where something hits a wall
function sparks(parent, x, y, tone, count = 14) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i += 1) {
        const spark = el('i', `fig-spark is-${tone}`);
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        parent.append(spark);
        const angle = Math.PI * (0.55 + Math.random() * 0.9);
        const far = 22 + Math.random() * 62;
        spark.animate([
            { transform: `rotate(${angle}rad) scaleX(1)`, opacity: 1 },
            { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far + 24}px) rotate(${angle}rad) scaleX(0.2)`, opacity: 0 },
        ], { duration: 420 + Math.random() * 380, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' }).finished.then(() => spark.remove(), () => spark.remove());
    }
}

function buildFlow(figure, t) {
    let scenario = 0;
    let sandboxed = false;
    let run = 0;

    const agent = el('div', 'flow-node flow-node--agent', octopus(), el('strong', '', t.agent));
    const origin = el('div', 'flow-zone', el('span', 'flow-zone__label'), agent);
    const proxy = el('div', 'flow-node flow-node--proxy', el('strong', '', t.proxy), el('span', '', t.proxyHint));
    const target = el('span', '');
    const internet = el('div', 'flow-node flow-node--net', el('strong', '', t.internet), target);
    const packet = el('span', 'flow-packet');
    const track = el('div', 'flow-track', origin, proxy, internet, packet);
    track.setAttribute('aria-hidden', 'true');

    const verdict = el('strong', 'flow-verdict');
    const detail = el('span', '');
    const result = el('p', 'flow-result', verdict, ' ', detail);
    result.setAttribute('role', 'status');
    const replay = el('button', 'fig-button', t.replay);
    replay.type = 'button';
    replay.addEventListener('click', () => send(true));

    const modes = choice(t.mode, [t.without, t.withSandbox], (index) => {
        sandboxed = index === 1;
        send(true);
    });
    modes.classList.add('fig-choice--mode');
    const requests = choice(t.request, t.scenarios.map((s) => s.name), (index) => {
        scenario = index;
        send(true);
    });

    figure.prepend(modes, requests, track, el('div', 'flow-footer', result, replay));

    // Position of a node's anchor inside the track: sits cleanly below the node on desktop, centered in mobile column
    const center = (node) => {
        const box = node.getBoundingClientRect();
        const frame = track.getBoundingClientRect();
        const stacked = track.clientWidth < 520;
        return {
            x: box.left - frame.left + box.width / 2,
            y: stacked
                ? box.top - frame.top + box.height - 14
                : box.bottom - frame.top + 18,
        };
    };
    const at = ({ x, y }) => `translate(${x}px, ${y}px) translate(-50%, -50%)`;

    function place(node) {
        packet.style.transform = at(center(node));
    }

    async function send(animate) {
        const id = ++run;
        const data = t.scenarios[scenario];
        const outcome = sandboxed ? data.sandbox : data.host;
        const stop = outcome.blocked ? proxy : internet;

        track.classList.toggle('is-sandboxed', sandboxed);
        origin.firstChild.textContent = sandboxed ? t.vm : t.host;
        target.textContent = data.to;
        packet.textContent = outcome.payload || data.payload;
        packet.className = 'flow-packet';
        track.classList.remove('is-blocked', 'is-arrived');
        packet.getAnimations().forEach((animation) => animation.cancel());

        const travel = async (from, to) => {
            if (animate && !reducedMotion.matches) {
                const animation = packet.animate(
                    [{ transform: at(center(from)) }, { transform: at(center(to)) }],
                    { duration: 850, easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'none' },
                );
                try {
                    await animation.finished;
                } catch (_) {
                    return;
                }
            }
            if (id === run) place(to);
        };

        if (animate) {
            verdict.textContent = '';
            detail.textContent = '';
            result.className = 'flow-result';
            if (sandboxed) {
                await travel(agent, proxy);
                if (id !== run) return;
                if (!outcome.blocked) {
                    if (outcome.swapped) {
                        packet.classList.add('is-swapped');
                        proxy.classList.add('is-working');
                        await decode(packet, outcome.swapped, () => id === run);
                        proxy.classList.remove('is-working');
                        if (id !== run) return;
                    }
                    if (!reducedMotion.matches) await new Promise((done) => setTimeout(done, 450));
                    if (id !== run) return;
                    await travel(proxy, internet);
                }
            } else {
                await travel(agent, internet);
            }
            if (id !== run) return;
        } else if (outcome.swapped) {
            packet.textContent = outcome.swapped;
        }

        place(stop);
        if (animate && outcome.blocked) {
            const { x, y } = center(proxy);
            sparks(track, x - proxy.offsetWidth / 2, y, 'risk');
        }
        const tone = outcome.blocked ? 'is-stopped' : outcome.risk ? 'is-risk' : 'is-fine';
        packet.classList.add(tone);
        result.className = `flow-result ${tone}`;
        track.classList.add(outcome.blocked ? 'is-blocked' : 'is-arrived');
        verdict.textContent = `${outcome.blocked ? t.blocked : t.arrives}.`;
        detail.textContent = outcome.text;
    }

    // Also runs when the hidden language becomes visible
    new ResizeObserver(() => {
        const outcome = sandboxed ? t.scenarios[scenario].sandbox : t.scenarios[scenario].host;
        if (track.clientWidth) place(outcome.blocked ? proxy : internet);
    }).observe(track);
    send(false);
}

// Where each resource is in the scene, in percent. Inside the sandbox, only the project folder
// shares the box with the agent; the two limited ones are on its wall.
const PLACES = {
    host: [[24, 24], [50, 14], [78, 26], [80, 74], [22, 76], [51, 88]],
    sandbox: [[40, 32], [10, 16], [90, 17], [90, 82], [21, 66], [79, 52]],
};
const RESOURCE_ICONS = ['folder', 'files', 'docker', 'system', 'key', 'net'];

function buildBlast(figure, t) {
    const scenes = {};
    const column = (key, title) => {
        const pins = t.resources.map((resource, i) => {
            const pin = el('span', `blast-pin is-${resource[key]}`, icon(RESOURCE_ICONS[i]));
            const [x, y] = PLACES[key][i];
            pin.style.left = `${x}%`;
            pin.style.top = `${y}%`;
            // The wave takes longer to reach what is farther away
            pin.style.setProperty('--delay', `${Math.round(Math.hypot((x - 50) * 1.5, y - 50) * 11)}ms`);
            return pin;
        });
        const agent = el('span', 'blast-agent', octopus());
        const waves = el('span', 'blast-waves', ...[0, 1, 2].map(() => el('i', '')));
        const room = el('div', 'blast-room', waves);
        const scene = el('div', `blast-scene blast-scene--${key}`, room, ...pins, agent);
        scene.setAttribute('aria-hidden', 'true');
        scenes[key] = scene;
        const list = el('ul', 'blast-list', ...t.resources.map((resource) => {
            const status = resource[key];
            const item = el(
                'li',
                `blast-item is-${status}`,
                el('span', 'blast-item__name', resource.name),
                el('span', 'blast-item__status', t[status]),
            );
            if (key === 'sandbox') item.append(el('span', 'blast-item__note', resource.note));
            return item;
        }));
        return el('div', `blast-column blast-column--${key}`, el('p', 'blast-title', title), scene, list);
    };
    const host = column('host', t.without);
    const sandbox = column('sandbox', t.withSandbox);
    const summary = el('p', 'blast-summary');
    summary.setAttribute('role', 'status');
    const button = el('button', 'fig-button fig-button--main', t.blast);
    button.type = 'button';
    let active = false;
    button.addEventListener('click', async () => {
        active = !active;
        figure.classList.toggle('is-active', active);
        button.textContent = active ? t.reset : t.blast;
        summary.replaceChildren(...(active ? [
            el('strong', '', `${t.without}: `), t.blastHost, ' ',
            el('strong', '', `${t.withSandbox}: `), t.blastSandbox,
        ] : []));
        if (!active) return;
        // The wave hits the four walls of the box
        await wait(520);
        const box = scenes.sandbox.querySelector('.blast-room');
        if (!active || !box.offsetWidth) return;
        const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = box;
        [[x + w, y + h * 0.5], [x + w * 0.45, y], [x + w * 0.6, y + h], [x, y + h * 0.4]].forEach(([left, top]) => sparks(scenes.sandbox, left, top, 'ok', 8));
    });
    figure.prepend(button, el('div', 'blast-columns', host, sandbox), summary);
}

// The decoy and the real key: how the proxy swaps them
function buildSecret(figure, { secret: t }) {
    const DECOY = 'sbx-cs-atK7…';
    const REAL = 'sk-•••••••••';
    let run = 0;
    let bad = false;

    const agent = el('div', 'secret-agent', octopus(), el('strong', '', t.agent), el('code', '', `${t.token}=${DECOY}`));
    const vm = el('div', 'secret-place secret-vm', el('span', 'secret-place__name', 'microVM'), agent);
    const lock = el('span', 'secret-lock', icon('key'));
    const vault = el('div', 'secret-vault', el('span', 'secret-vault__door', el('i', '')), lock, el('span', '', t.vault));
    const gate = el('div', 'secret-gate');
    const proxy = el('div', 'secret-place secret-proxy', el('span', 'secret-place__name', t.proxy), gate, vault);
    const target = el('strong', '');
    const got = el('span', '');
    const seal = el('span', 'secret-seal', svg('svg', { viewBox: '0 0 24 24' }, svg('path', { d: ICONS.check })));
    const remote = el('div', 'secret-place secret-remote', target, got, seal);
    const ask = el('span', '');
    const value = el('code', '');
    const packet = el('div', 'secret-packet', ask, value);
    const track = el('div', 'secret-track', vm, proxy, remote, packet);
    track.setAttribute('aria-hidden', 'true');

    const steps = el('ol', 'secret-steps');
    const live = el('p', 'sr-only');
    live.setAttribute('role', 'status');
    const replay = el('button', 'fig-button', TEXT[figure.closest('[data-lang]')?.dataset.lang || 'en'].replay);
    replay.type = 'button';
    replay.addEventListener('click', () => play());

    const modes = choice(t.mode, t.modes, (index) => {
        bad = index === 1;
        play();
    });
    modes.classList.add('fig-choice--mode');
    figure.prepend(modes, track, el('div', 'flow-footer', steps, replay), live);

    const spot = (node) => {
        const box = node.getBoundingClientRect();
        const frame = track.getBoundingClientRect();
        return { x: box.left - frame.left + box.width / 2, y: box.top - frame.top + box.height / 2 };
    };
    // The packet rests cleanly in the lower tray of each station
    const at = (node) => {
        const { x, y } = spot(node);
        return `translate(${x}px, ${y + node.offsetHeight / 2 - 26}px) translate(-50%, -50%)`;
    };
    let where = vm;
    async function travel(node, id) {
        const from = at(where);
        where = node;
        if (reducedMotion.matches) {
            packet.style.transform = at(node);
            return;
        }
        const animation = packet.animate([
            { transform: `${from} scale(1)` },
            { transform: `${at(node)} scale(1.06)`, offset: 0.55 },
            { transform: `${at(node)} scale(1)` },
        ], { duration: 950, easing: 'cubic-bezier(0.6, 0, 0.25, 1)' });
        await animation.finished.catch(() => {});
        if (id === run) packet.style.transform = at(node);
    }
    function show(index) {
        [...steps.children].forEach((item, i) => {
            item.classList.toggle('is-done', i < index);
            item.classList.toggle('is-now', i === index);
        });
    }

    function prepare() {
        const data = bad ? t.bad : t.good;
        where = vm;
        track.className = `secret-track${bad ? ' is-bad' : ''}`;
        target.textContent = data.to;
        got.textContent = data.got;
        ask.textContent = data.ask;
        value.textContent = DECOY;
        packet.style.transform = at(vm);
        steps.replaceChildren(...(bad ? t.steps.bad : t.steps.good).map((text) => el('li', '', text)));
    }

    async function play() {
        const id = ++run;
        const alive = () => id === run;
        packet.getAnimations().forEach((animation) => animation.cancel());
        prepare();
        live.textContent = (bad ? t.steps.bad : t.steps.good).join(' ');
        show(0);
        track.classList.add('is-leaving');
        await wait(650);
        if (!alive()) return;
        await travel(proxy, id);
        if (!alive()) return;
        show(1);
        track.classList.add('is-checking');
        await wait(900);
        if (!alive()) return;
        if (bad) {
            show(2);
            track.classList.add('is-blocked');
            const { x, y } = spot(gate);
            sparks(track, x, y, 'risk', 24);
            await wait(900);
            if (alive()) show(3);
            return;
        }
        // The key comes out of the vault, goes into the packet, and the text changes
        track.classList.add('is-open');
        await wait(500);
        if (!alive()) return;
        show(2);
        if (!reducedMotion.matches) {
            const from = spot(lock);
            const flying = el('span', 'secret-key', icon('key'));
            track.append(flying);
            const to = spot(packet);
            await flying.animate([
                { transform: `translate(${from.x}px, ${from.y}px) translate(-50%, -50%) rotate(-30deg) scale(0.7)`, opacity: 0 },
                { transform: `translate(${from.x}px, ${from.y - 34}px) translate(-50%, -50%) rotate(0deg) scale(1.5)`, opacity: 1, offset: 0.4 },
                { transform: `translate(${to.x}px, ${to.y}px) translate(-50%, -50%) rotate(90deg) scale(0.5)`, opacity: 0.2 },
            ], { duration: 950, easing: 'ease-in-out' }).finished.catch(() => {});
            flying.remove();
            if (!alive()) return;
        }
        track.classList.add('is-real');
        await decode(value, REAL, alive);
        await wait(350);
        if (!alive()) return;
        track.classList.remove('is-open');
        await travel(remote, id);
        if (!alive()) return;
        track.classList.add('is-accepted');
        show(3);
        await wait(700);
        if (alive()) show(4);
    }

    prepare();
    show(-1);
    new ResizeObserver(() => {
        if (track.clientWidth) packet.style.transform = at(where);
    }).observe(track);
}

// The same poisoned project, on the computer and in a sandbox
function buildAttack(figure, t) {
    const a = t.attack;
    let run = 0;
    let sandboxed = false;
    const screen = el('div', 'attack-screen');
    const terminal = el('div', 'attack-terminal', el('div', 'attack-bar', el('i', ''), el('i', ''), el('i', ''), el('span', '')), screen);
    const title = terminal.querySelector('.attack-bar span');
    const files = a.files.map((name, i) => {
        const status = el('span', 'attack-file__status');
        return { status, node: el('li', 'attack-file', icon(['key', 'net', 'files'][i]), el('strong', '', name), status) };
    });
    const loot = el('div', 'attack-loot', el('p', 'attack-loot__title', a.loot), el('ul', '', ...files.map(({ node }) => node)));
    const result = el('p', 'flow-result');
    result.setAttribute('role', 'status');
    const button = el('button', 'fig-button fig-button--main', a.play);
    button.type = 'button';
    button.addEventListener('click', () => play());
    const modes = choice(a.mode, [t.without, t.withSandbox], (index) => {
        sandboxed = index === 1;
        play();
    });
    modes.classList.add('fig-choice--mode');
    figure.prepend(modes, el('div', 'attack-stage', terminal, loot), el('div', 'flow-footer', result, button));

    const setFile = (i, tone, text) => {
        files[i].node.className = `attack-file is-${tone}`;
        files[i].status.textContent = text;
    };

    function clear() {
        screen.replaceChildren();
        figure.classList.remove('is-stolen', 'is-contained');
        figure.classList.toggle('is-sandboxed', sandboxed);
        title.textContent = sandboxed ? t.vm : t.host;
        files.forEach((_, i) => setFile(i, 'waiting', a.waiting));
        result.className = 'flow-result';
        result.textContent = '';
    }

    async function play() {
        const id = ++run;
        const alive = () => id === run;
        clear();
        button.textContent = a.again;
        for (const [index, line] of a.lines.entries()) {
            const row = el('p', `attack-line${line.who ? ` is-${line.who}` : ''}`);
            screen.append(row);
            if (line.who) {
                row.append(el('b', '', line.who === 'you' ? '›' : '●'), ` ${line.text}`);
                await wait(850);
                if (!alive()) return;
                continue;
            }
            // Commands are typed letter by letter
            const typed = el('span', 'attack-typed');
            row.append(el('b', '', '$'), ' ', typed);
            if (reducedMotion.matches) typed.textContent = line.cmd;
            else {
                for (let k = 1; k <= line.cmd.length; k += 1) {
                    typed.textContent = line.cmd.slice(0, k);
                    await wait(22);
                    if (!alive()) return;
                }
            }
            typed.classList.add('is-sent');
            const [text, works] = sandboxed ? line.sandbox : line.host;
            await wait(260);
            if (!alive()) return;
            screen.append(el('p', `attack-output ${works ? 'is-risk' : 'is-ok'}`, text));
            const file = index - 2;
            if (file < 3) setFile(file, works ? 'read' : 'ok', works ? '…' : a.here);
            else if (works) {
                figure.classList.add('is-stolen');
                files.forEach((_, i) => setFile(i, 'lost', a.lost));
            } else {
                figure.classList.add('is-contained');
                setFile(2, 'ok', a.kept);
                const bar = terminal.getBoundingClientRect();
                sparks(terminal, bar.width, bar.height * 0.6, 'ok', 20);
            }
            await wait(650);
            if (!alive()) return;
        }
        result.className = `flow-result ${sandboxed ? 'is-stopped' : 'is-risk'}`;
        result.textContent = sandboxed ? a.sandbox : a.host;
    }
    clear();
}

// Builds the sbx command from three choices
function buildBuilder(figure, { builder: t }) {
    const AGENTS = ['claude', 'codex', 'opencode', 'sbx/pi:latest'];
    const chosen = { agent: 0, code: 0, port: 0 };
    const code = el('code', 'builder-code');
    const why = el('p', 'builder-why');
    why.setAttribute('role', 'status');
    const copy = el('button', 'fig-button', t.copy);
    copy.type = 'button';

    function render() {
        const agent = AGENTS[chosen.agent];
        const port = chosen.port === 1;
        code.textContent = chosen.code === 2
            // Without a folder, the sandbox is created first and opened by its name
            ? [`sbx create --name my-project ${agent}`, port && 'sbx port publish my-project 8080:3000', 'sbx run --name my-project'].filter(Boolean).join('\n')
            : ['sbx run', chosen.code === 1 && '--clone', port && '--publish 8080:3000', '--name my-project', agent, '.'].filter(Boolean).join(' ');
        why.textContent = `${t.why[chosen.code]}${port ? ` ${t.portWhy}` : ''}`;
        copy.textContent = t.copy;
    }
    const row = (key, options) => el('div', 'builder-row', el('span', 'builder-label', t[key]), choice(t[key], options, (index) => {
        chosen[key] = index;
        render();
    }));
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(code.textContent);
            copy.textContent = t.copied;
        } catch (_) {
            // Without a clipboard, the command stays selected to copy it by hand
            window.getSelection().selectAllChildren(code);
        }
    });
    figure.prepend(row('agent', ['Claude Code', 'Codex', 'OpenCode', 'Pi']), row('code', t.codes), row('port', t.ports), el('div', 'builder-result', code, copy), why);
    render();
}

document.querySelectorAll('figure[data-figure]').forEach((figure) => {
    const t = TEXT[figure.closest('[data-lang]')?.dataset.lang] || TEXT.en;
    if (figure.dataset.figure === 'flow') buildFlow(figure, t);
    else if (figure.dataset.figure === 'builder') buildBuilder(figure, t);
    else if (figure.dataset.figure === 'secret') buildSecret(figure, t);
    else if (figure.dataset.figure === 'attack') buildAttack(figure, t);
    else buildBlast(figure, t);
});
