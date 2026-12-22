// Interactive figures for the Docker Sandboxes article.
// Each animation plays once, after a click, and its result is also written as text.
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

function buildFlow(figure, t) {
    let scenario = 0;
    let sandboxed = false;
    let run = 0;

    const agent = el('div', 'flow-node flow-node--agent', el('strong', '', t.agent));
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

    // Position of a node's center inside the track, in both layouts (row or column)
    const center = (node) => {
        const box = node.getBoundingClientRect();
        const frame = track.getBoundingClientRect();
        return { x: box.left - frame.left + box.width / 2, y: box.top - frame.top + box.height / 2 };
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
                    { duration: 850, easing: 'ease-in-out', fill: 'none' },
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
            if (sandboxed) {
                await travel(agent, proxy);
                if (id !== run) return;
                if (!outcome.blocked) {
                    if (outcome.swapped) {
                        packet.textContent = outcome.swapped;
                        packet.classList.add('is-swapped');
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

function buildBlast(figure, t) {
    const column = (key, title) => {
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
        return el('div', `blast-column blast-column--${key}`, el('p', 'blast-title', title), list);
    };
    const host = column('host', t.without);
    const sandbox = column('sandbox', t.withSandbox);
    const summary = el('p', 'blast-summary');
    summary.setAttribute('role', 'status');
    const button = el('button', 'fig-button', t.blast);
    button.type = 'button';
    let active = false;
    button.addEventListener('click', () => {
        active = !active;
        figure.classList.toggle('is-active', active);
        button.textContent = active ? t.reset : t.blast;
        summary.replaceChildren(...(active ? [
            el('strong', '', `${t.without}: `), t.blastHost, ' ',
            el('strong', '', `${t.withSandbox}: `), t.blastSandbox,
        ] : []));
    });
    figure.prepend(el('div', 'blast-columns', host, sandbox), button, summary);
}

// Builds the sbx command from three choices
function buildBuilder(figure, { builder: t }) {
    const AGENTS = ['claude', 'codex'];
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
    figure.prepend(row('agent', ['Claude Code', 'Codex']), row('code', t.codes), row('port', t.ports), el('div', 'builder-result', code, copy), why);
    render();
}

document.querySelectorAll('figure[data-figure]').forEach((figure) => {
    const t = TEXT[figure.closest('[data-lang]')?.dataset.lang] || TEXT.en;
    if (figure.dataset.figure === 'flow') buildFlow(figure, t);
    else if (figure.dataset.figure === 'builder') buildBuilder(figure, t);
    else buildBlast(figure, t);
});
