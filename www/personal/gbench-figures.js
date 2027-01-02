// Interactive figures for the Google DeepMind gBench & unified benchmarking article.
// Supports EN and ES, respects prefers-reduced-motion, and exposes live status text.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const TEXT = {
    en: {
        replay: 'Replay',
        copy: 'Copy',
        copied: 'Copied',
        frag: {
            modeLabel: 'Benchmarking approach',
            modes: ['Fragmented scripts (5 tools)', 'Unified standard (gBench)'],
            leftTitle: 'Evaluation tools',
            rightTitle: 'Final verdict',
            fragmented: {
                tools: [
                    { name: 'Speed script', tag: 'One server', issue: 'No quality check' },
                    { name: 'Academic harness', tag: 'Custom prompts', issue: 'Different chat template' },
                    { name: 'Code runner', tag: 'Local Python', issue: 'Timeout counted as 0%' },
                    { name: 'Agent script', tag: 'Ad-hoc JSON', issue: 'Different token limits' },
                ],
                outputTitle: 'Scores you cannot compare',
                badges: ['Different formats', 'Hidden settings', 'Errors become 0%'],
                verdict: 'Apples to oranges.',
                text: 'Each tool uses its own prompts, token limits, serving settings, and error handling. Running "the same benchmark" twice produces numbers you cannot reliably compare.',
            },
            unified: {
                tools: [
                    { name: 'Tier 1: Academic (9 pillars)', tag: 'Standardized', issue: 'Fixed prompts & scoring' },
                    { name: 'Tier 2: Golden Set (49)', tag: 'Deterministic', issue: 'Catches broken templates' },
                    { name: 'Tier 3: Agentic QA', tag: 'Isolated', issue: 'Safe container, no network' },
                    { name: 'Serving performance', tag: 'Under load', issue: 'Tested on the same /v1 API' },
                ],
                outputTitle: 'Comparable results bundle',
                badges: ['Same /v1 server', 'Comparable: yes', 'Errors withheld (not 0)'],
                verdict: 'Reproducible and comparable.',
                text: 'One OpenAI-compatible /v1 interface measures both serving speed and model quality under the exact same setup, recording how each score was produced.',
            },
        },
        tiers: {
            label: 'What gBench measures',
            endpoint: 'Any OpenAI-compatible /v1 server (vLLM · Ollama · remote API)',
            items: [
                {
                    tab: 'Tier 1: Academic',
                    badge: '9 capability pillars',
                    flag: 'Reasoning, code, vision & more',
                    metrics: [
                        { label: 'Reasoning & Math', val: 'GPQA · AIME · MATH', pct: 86 },
                        { label: 'Coding & Long Context', val: 'LiveCodeBench · Codeforces · RULER', pct: 78 },
                        { label: 'Tools, Vision, Audio & Safety', val: 'BFCL · MMMU-Pro · CoVoST', pct: 92 },
                    ],
                    command: 'gbench --evals-only --remote-endpoint http://127.0.0.1:8000/v1 --evals gpqa mmlu --thinking',
                    text: 'Covers nine core capability pillars with reasoning on or off, plus support for custom plugins and private datasets so domain benchmarks live inside the same standard.',
                },
                {
                    tab: 'Tier 2: Golden Set',
                    badge: '49 quick smoke checks',
                    flag: 'Fast pre-release sanity test',
                    metrics: [
                        { label: 'Core capabilities', val: '33 checks (code, tools, vision, audio)', pct: 96 },
                        { label: 'API contract', val: '16 checks (streaming, long context, flags)', pct: 100 },
                        { label: 'Chat-template pairs', val: 'Separates template bugs from model quality', pct: 88 },
                    ],
                    command: 'gbench --golden-only --models google/gemma-4-12B-it --num-gpus 1',
                    text: 'A fast, deterministic sanity suite before committing to multi-hour runs—including paired tests that catch broken chat templates immediately.',
                },
                {
                    tab: 'Tier 3: Agentic QA',
                    badge: 'Multi-turn agent scenarios',
                    flag: 'Isolated container',
                    metrics: [
                        { label: 'Real agent workflows', val: 'Tool calling, memory & plugin routing', pct: 84 },
                        { label: 'Safe execution', val: 'Isolated Docker container, no internet', pct: 100 },
                        { label: 'Honest reporting', val: 'Infrastructure errors withheld, never 0', pct: 95 },
                    ],
                    command: 'gbench --quality-only --models MODEL --remote-endpoint http://127.0.0.1:8000/v1',
                    text: 'Tests how well a model behaves across multi-turn agent sessions with tools and memory, running safely inside an isolated container.',
                },
                {
                    tab: 'Serving Speed',
                    badge: 'Latency & throughput under load',
                    flag: 'Same endpoint, real traffic',
                    metrics: [
                        { label: 'Load & latency limits', val: 'Time to first token & per-token latency', pct: 90 },
                        { label: 'Repeatability checks', val: 'Verifies runs stay stable across repeats', pct: 94 },
                        { label: 'Speculative decoding', val: 'Measures real speedup vs. baseline', pct: 82 },
                    ],
                    command: 'gbench --models google/gemma-4-12B-it --num-gpus 1 --campaign agentic --stress-test',
                    text: 'Measures latency, throughput under rising traffic, repeatability, and speculative decoding on the exact same server setup tested for accuracy.',
                },
            ],
        },
        hub: {
            label: 'Choose how to work with the standard',
            coreTitle: 'One shared benchmark standard',
            coreItems: ['Same /v1 contract', 'Same scoring & provenance', 'Plugins + private suites'],
            nodes: [
                {
                    name: 'CLI & CI/CD',
                    role: 'Automated pipelines',
                    access: 'Reproducible scripts',
                    packet: 'One command per model release',
                    text: 'Run nightly regressions, compare checkpoints in CI, or distribute large sweeps across multiple GPUs using the exact same rules.',
                },
                {
                    name: 'Web dashboard',
                    role: 'Team reviews',
                    access: 'Visual comparison',
                    packet: 'Side-by-side charts & logs',
                    text: 'Inspect runs, compare models visually, and share results with teammates without exporting spreadsheets between incompatible tools.',
                },
                {
                    name: 'Custom plugins',
                    role: 'Private & domain evals',
                    access: 'Anti-benchmaxxing',
                    packet: 'Security, CWE or internal tasks',
                    text: 'Plug your own private datasets or research suites (such as security or code-quality benchmarks) into the same runner instead of building a new harness from scratch.',
                },
                {
                    name: 'MCP for AI agents',
                    role: 'Assistant analysis',
                    access: 'Read-only access',
                    packet: 'Ask an agent to compare runs',
                    text: 'Let coding assistants query the benchmark catalog and compare saved runs safely without touching or modifying any results.',
                },
            ],
        },
    },
    es: {
        replay: 'Repetir',
        copy: 'Copiar',
        copied: 'Copiado',
        frag: {
            modeLabel: 'Enfoque de benchmarking',
            modes: ['Scripts fragmentados (5 herramientas)', 'Estándar unificado (gBench)'],
            leftTitle: 'Herramientas de evaluación',
            rightTitle: 'Veredicto final',
            fragmented: {
                tools: [
                    { name: 'Script de velocidad', tag: 'Un solo servidor', issue: 'No comprueba la calidad' },
                    { name: 'Arnés académico', tag: 'Prompts propios', issue: 'Plantilla de chat distinta' },
                    { name: 'Runner de código', tag: 'Python local', issue: 'Un timeout cuenta como 0 %' },
                    { name: 'Script de agentes', tag: 'JSON ad-hoc', issue: 'Límites de tokens distintos' },
                ],
                outputTitle: 'Cifras que no se pueden comparar',
                badges: ['Formatos distintos', 'Ajustes ocultos', 'Los errores son 0 %'],
                verdict: 'Peras con manzanas.',
                text: 'Cada herramienta usa sus propios prompts, límites de tokens, configuración del servidor y gestión de fallos. Ejecutar «el mismo benchmark» dos veces da números difíciles de comparar.',
            },
            unified: {
                tools: [
                    { name: 'Nivel 1: Académicos (9 pilares)', tag: 'Estandarizado', issue: 'Prompts y métricas fijadas' },
                    { name: 'Nivel 2: Golden Set (49)', tag: 'Determinista', issue: 'Detecta plantillas rotas' },
                    { name: 'Nivel 3: QA agéntica', tag: 'Aislado', issue: 'Contenedor seguro sin red' },
                    { name: 'Rendimiento en servicio', tag: 'Bajo carga', issue: 'Sobre la misma API /v1' },
                ],
                outputTitle: 'Resultados realmente comparables',
                badges: ['Mismo servidor /v1', 'Comparable: sí', 'Errores aparte (no 0)'],
                verdict: 'Reproducible y comparable.',
                text: 'Una única interfaz OpenAI /v1 mide tanto la velocidad en producción como la calidad del modelo bajo exactamente la misma configuración, guardando cómo se obtuvo cada cifra.',
            },
        },
        tiers: {
            label: 'Qué mide gBench',
            endpoint: 'Cualquier servidor OpenAI-compatible /v1 (vLLM · Ollama · API remota)',
            items: [
                {
                    tab: 'Nivel 1: Académicos',
                    badge: '9 pilares de capacidad',
                    flag: 'Razonamiento, código, visión y más',
                    metrics: [
                        { label: 'Razonamiento y mates', val: 'GPQA · AIME · MATH', pct: 86 },
                        { label: 'Código y contexto largo', val: 'LiveCodeBench · Codeforces · RULER', pct: 78 },
                        { label: 'Tools, visión, audio y seguridad', val: 'BFCL · MMMU-Pro · CoVoST', pct: 92 },
                    ],
                    command: 'gbench --evals-only --remote-endpoint http://127.0.0.1:8000/v1 --evals gpqa mmlu --thinking',
                    text: 'Cubre nueve pilares de capacidad con o sin modo de razonamiento, además de admitir plugins y datasets propios para integrar benchmarks privados bajo el mismo estándar.',
                },
                {
                    tab: 'Nivel 2: Golden Set',
                    badge: '49 pruebas rápidas',
                    flag: 'Chequeo previo al lanzamiento',
                    metrics: [
                        { label: 'Capacidades básicas', val: '33 pruebas (código, tools, visión, audio)', pct: 96 },
                        { label: 'Contrato de la API', val: '16 pruebas (streaming, contexto largo, flags)', pct: 100 },
                        { label: 'Pares de chat template', val: 'Separa plantillas rotas de modelos flojos', pct: 88 },
                    ],
                    command: 'gbench --golden-only --models google/gemma-4-12B-it --num-gpus 1',
                    text: 'Una batería rápida y determinista antes de lanzar barridos de horas, con pares diseñados para detectar al instante una plantilla de chat mal configurada.',
                },
                {
                    tab: 'Nivel 3: QA agéntica',
                    badge: 'Escenarios multiturno',
                    flag: 'Contenedor aislado',
                    metrics: [
                        { label: 'Flujos de agente reales', val: 'Uso de herramientas, memoria y plugins', pct: 84 },
                        { label: 'Ejecución segura', val: 'Contenedor Docker aislado sin internet', pct: 100 },
                        { label: 'Resultados honestos', val: 'Los fallos de infraestructura no puntúan 0', pct: 95 },
                    ],
                    command: 'gbench --quality-only --models MODEL --remote-endpoint http://127.0.0.1:8000/v1',
                    text: 'Comprueba cómo responde un modelo en sesiones multiturno con herramientas y memoria, ejecutándose de forma segura dentro de un contenedor aislado.',
                },
                {
                    tab: 'Velocidad en servicio',
                    badge: 'Latencia y carga real',
                    flag: 'Mismo servidor, tráfico real',
                    metrics: [
                        { label: 'Límites de carga y latencia', val: 'Tiempo al primer token y latencia por token', pct: 90 },
                        { label: 'Repetibilidad', val: 'Comprueba estabilidad entre repeticiones', pct: 94 },
                        { label: 'Decodificación especulativa', val: 'Mide la ganancia real frente a la base', pct: 82 },
                    ],
                    command: 'gbench --models google/gemma-4-12B-it --num-gpus 1 --campaign agentic --stress-test',
                    text: 'Mide latencia, throughput bajo carga creciente, estabilidad y decodificación especulativa sobre exactamente la misma configuración que evalúa precisión.',
                },
            ],
        },
        hub: {
            label: 'Elige cómo trabajar sobre el estándar',
            coreTitle: 'Un único estándar compartido de benchmarks',
            coreItems: ['Mismo contrato /v1', 'Mismas reglas y trazabilidad', 'Plugins + suites privadas'],
            nodes: [
                {
                    name: 'CLI y CI/CD',
                    role: 'Pipelines automáticos',
                    access: 'Scripts reproducibles',
                    packet: 'Un comando por cada nueva versión',
                    text: 'Lanza regresiones nocturnas, compara checkpoints en CI o reparte evaluaciones largas entre varias GPU siguiendo exactamente las mismas reglas.',
                },
                {
                    name: 'Panel web',
                    role: 'Revisión en equipo',
                    access: 'Comparativa visual',
                    packet: 'Gráficas y logs lado a lado',
                    text: 'Explora ejecuciones, compara modelos visualmente y comparte resultados con tu equipo sin convertir hojas de cálculo entre herramientas incompatibles.',
                },
                {
                    name: 'Plugins propios',
                    role: 'Evals privadas y de dominio',
                    access: 'Contra el benchmaxxing',
                    packet: 'Seguridad, CWE o tareas internas',
                    text: 'Enchufa tus propios datasets privados o suites de investigación (como benchmarks de seguridad o calidad de código) al mismo motor sin rehacer toda la infraestructura.',
                },
                {
                    name: 'MCP para agentes IA',
                    role: 'Análisis asistido',
                    access: 'Solo lectura',
                    packet: 'Pide a un agente comparar ejecuciones',
                    text: 'Permite que asistentes de código consulten el catálogo de benchmarks y comparen resultados guardados de forma segura, sin modificar nada.',
                },
            ],
        },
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

function sparks(parent, x, y, tone, count = 14) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i += 1) {
        const spark = el('i', `fig-spark is-${tone}`);
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        parent.append(spark);
        const angle = Math.PI * (0.2 + Math.random() * 1.6);
        const far = 18 + Math.random() * 52;
        spark.animate([
            { transform: `rotate(${angle}rad) scaleX(1)`, opacity: 1 },
            { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far + 18}px) rotate(${angle}rad) scaleX(0.2)`, opacity: 0 },
        ], { duration: 400 + Math.random() * 300, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' }).finished.then(() => spark.remove(), () => spark.remove());
    }
}

function makeCopyButton(getText, t) {
    const btn = el('button', 'fig-button', t.copy);
    btn.type = 'button';
    btn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(getText());
            btn.textContent = t.copied;
            setTimeout(() => { btn.textContent = t.copy; }, 1600);
        } catch (_) {
            // Clipboard unavailable
        }
    });
    return btn;
}

// 1. Fragmented scripts vs Unified gBench standard
function buildFragmentation(figure, t) {
    const f = t.frag;
    let unified = false;
    let run = 0;

    const leftList = el('div', 'gb-frag__list');
    const leftCol = el('div', 'gb-frag__col', el('span', 'secret-place__name', f.leftTitle), leftList);
    const bridge = el('div', 'gb-frag__bridge', el('span', 'gb-frag__beam'), el('code', 'gb-frag__proto', '/v1'));
    const outTitle = el('strong', 'gb-frag__out-title');
    const outBadges = el('div', 'gb-frag__badges');
    const rightCol = el('div', 'gb-frag__col gb-frag__out', el('span', 'secret-place__name', f.rightTitle), outTitle, outBadges);
    const stage = el('div', 'gb-frag__stage', leftCol, bridge, rightCol);
    stage.setAttribute('aria-hidden', 'true');

    const verdict = el('strong', 'flow-verdict');
    const detail = el('span', '');
    const result = el('p', 'flow-result', verdict, ' ', detail);
    result.setAttribute('role', 'status');
    const replayBtn = el('button', 'fig-button', t.replay);
    replayBtn.type = 'button';
    replayBtn.addEventListener('click', () => render(true));

    const modePicker = choice(f.modeLabel, f.modes, (idx) => {
        unified = idx === 1;
        render(true);
    });
    modePicker.classList.add('fig-choice--mode');

    figure.prepend(modePicker, stage, el('div', 'flow-footer', result, replayBtn));

    async function render(animate) {
        const id = ++run;
        const alive = () => id === run;
        const data = unified ? f.unified : f.fragmented;

        stage.className = `gb-frag__stage ${unified ? 'is-unified' : 'is-fragmented'}`;
        bridge.querySelector('code').textContent = unified ? '1× /v1 API' : '4× scripts';
        outTitle.textContent = data.outputTitle;
        leftList.replaceChildren();
        outBadges.replaceChildren();

        const cards = data.tools.map((tool) => {
            const card = el('div', 'gb-frag__card',
                el('div', 'gb-frag__card-top', el('strong', '', tool.name), el('span', 'gb-frag__tag', tool.tag)),
                el('span', 'gb-frag__issue', tool.issue),
            );
            leftList.append(card);
            return card;
        });

        data.badges.forEach((b) => {
            outBadges.append(el('span', 'gb-frag__badge', b));
        });

        result.className = `flow-result ${unified ? 'is-fine' : 'is-risk'}`;
        verdict.textContent = data.verdict;
        detail.textContent = data.text;

        if (animate && !reducedMotion.matches) {
            cards.forEach((card, idx) => {
                card.animate([
                    { opacity: 0, transform: `translateX(${unified ? -14 : (idx % 2 ? 10 : -10)}px)` },
                    { opacity: 1, transform: 'translateX(0)' },
                ], { duration: 300, delay: idx * 80, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
            });
            await wait(300);
            if (!alive()) return;
            const box = stage.getBoundingClientRect();
            if (box.width) {
                sparks(stage, box.width * 0.68, box.height * 0.5, unified ? 'ok' : 'risk', 12);
            }
        }
    }

    render(false);
}

// 2. Three capability tiers + Serving performance interactive explorer
function buildTiers(figure, t) {
    const ti = t.tiers;
    let active = 0;

    const badge = el('span', 'kit-pill kit-pill--kind');
    const flagPill = el('span', 'kit-pill kit-pill--meta');
    const head = el('div', 'kit-stage__head', badge, flagPill);
    const barsWrap = el('div', 'gb-bars');
    const endpointBar = el('div', 'gb-endpoint', el('span', 'gb-endpoint__dot'), el('code', '', ti.endpoint));
    const stage = el('div', 'kit-stage is-sealed', head, barsWrap, endpointBar);
    stage.setAttribute('aria-hidden', 'true');

    const cmdCode = el('code', 'builder-code');
    const copyBtn = makeCopyButton(() => cmdCode.textContent, t);
    const result = el('p', 'flow-result is-fine');
    result.setAttribute('role', 'status');

    const picker = choice(ti.label, ti.items.map((x) => x.tab), (idx) => {
        active = idx;
        render(true);
    });
    picker.classList.add('fig-choice--mode');

    figure.prepend(picker, stage, el('div', 'builder-result', cmdCode, copyBtn), result);

    function render(animate) {
        const item = ti.items[active];
        badge.textContent = item.badge;
        flagPill.textContent = item.flag;
        cmdCode.textContent = item.command;
        result.textContent = item.text;

        barsWrap.replaceChildren();
        item.metrics.forEach((m, idx) => {
            const fill = el('i', 'gb-bar__fill');
            fill.style.width = `${m.pct}%`;
            const row = el('div', 'gb-bar',
                el('div', 'gb-bar__meta', el('strong', '', m.label), el('span', '', m.val)),
                el('div', 'gb-bar__track', fill),
            );
            barsWrap.append(row);
            if (animate && !reducedMotion.matches) {
                fill.animate([{ width: '0%' }, { width: `${m.pct}%` }], {
                    duration: 520,
                    delay: idx * 90,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    fill: 'backwards',
                });
            }
        });
    }

    render(false);
}

// 3. One Shared Standard -> Multiple Ways to Use It (CLI, Web, Plugins, MCP)
function buildHub(figure, t) {
    const h = t.hub;
    let selected = 0;
    let run = 0;

    const core = el('div', 'gb-hub__core',
        el('strong', '', h.coreTitle),
        el('div', 'gb-hub__core-list', ...h.coreItems.map((item) => el('code', '', item))),
    );
    const packet = el('span', 'gb-hub__packet');
    const satellites = h.nodes.map((node, idx) => {
        const card = el('button', 'gb-hub__node',
            el('strong', '', node.name),
            el('span', 'gb-hub__role', node.role),
            el('em', 'gb-hub__access', node.access),
        );
        card.type = 'button';
        card.addEventListener('click', () => select(idx, true));
        return card;
    });
    const grid = el('div', 'gb-hub__grid', ...satellites);
    const stage = el('div', 'gb-hub__stage', grid, packet, core);

    const result = el('p', 'flow-result is-fine');
    result.setAttribute('role', 'status');

    figure.prepend(stage, result);

    async function select(idx, animate) {
        const id = ++run;
        selected = idx;
        const node = h.nodes[idx];

        satellites.forEach((btn, i) => {
            btn.classList.toggle('is-active', i === idx);
            btn.setAttribute('aria-pressed', String(i === idx));
        });

        packet.textContent = node.packet;
        packet.className = `gb-hub__packet${idx === 3 ? ' is-ro' : ''}`;
        result.textContent = `${node.name} (${node.access}): ${node.text}`;

        if (animate && !reducedMotion.matches) {
            packet.animate([
                { opacity: 0.2, transform: 'translateY(-10px) scale(0.95)' },
                { opacity: 1, transform: 'translateY(0) scale(1.03)' },
                { opacity: 1, transform: 'translateY(0) scale(1)' },
            ], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
            await wait(240);
            if (id !== run) return;
            const box = stage.getBoundingClientRect();
            if (box.width) sparks(stage, box.width * 0.5, box.height * 0.72, 'ok', 8);
        }
    }

    select(selected, false);
}

document.querySelectorAll('figure[data-figure]').forEach((figure) => {
    const lang = figure.closest('[data-lang]')?.dataset.lang;
    const t = TEXT[lang] || TEXT.en;
    const kind = figure.dataset.figure;
    if (kind === 'gbench-fragmentation') buildFragmentation(figure, t);
    else if (kind === 'gbench-tiers') buildTiers(figure, t);
    else if (kind === 'gbench-hub') buildHub(figure, t);
});
