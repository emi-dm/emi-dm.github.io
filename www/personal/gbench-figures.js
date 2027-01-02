// Interactive figures for the Google DeepMind gBench & unified benchmarking article.
// Supports EN and ES, respects prefers-reduced-motion, and exposes live status text.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const TEXT = {
    en: {
        replay: 'Replay',
        copy: 'Copy',
        copied: 'Copied',
        frag: {
            modeLabel: 'Benchmarking setup',
            modes: ['Fragmented scripts (5 tools)', 'Unified standard (gBench)'],
            leftTitle: 'Evaluation harnesses',
            rightTitle: 'Reported verdict',
            fragmented: {
                tools: [
                    { name: 'throughput.py', tag: 'vLLM only', issue: 'No accuracy check' },
                    { name: 'lm-eval fork', tag: 'custom prompt', issue: 'Template mismatch' },
                    { name: 'code_runner.sh', tag: 'host python', issue: 'Timeout → 0.0%' },
                    { name: 'agent_eval.py', tag: 'ad-hoc JSON', issue: 'Unpinned budget' },
                ],
                outputTitle: 'Uncomparable scores',
                badges: ['4 schemas', 'No provenance', 'Silent 0 on error'],
                verdict: 'Apples to oranges.',
                text: 'Each tool uses its own prompt template, token cap, serving flags, and error policy. Two runs of the "same" benchmark cannot be reliably compared.',
            },
            unified: {
                tools: [
                    { name: 'Tier 1: Academic (9 pillars)', tag: 'canonical', issue: 'Pinned prompts' },
                    { name: 'Tier 2: Golden Set (49)', tag: 'deterministic', issue: 'Chat-template check' },
                    { name: 'Tier 3: Agentic QA', tag: 'sandboxed', issue: 'No-net container' },
                    { name: 'Serving + SpecDec', tag: 'Poisson SLO', issue: 'Same /v1 server' },
                ],
                outputTitle: 'Canonical artifact bundle',
                badges: ['scaffold_id: 9f3c…', 'leaderboard_comparable: true', 'withheld ≠ 0'],
                verdict: 'Reproducible & comparable.',
                text: 'One OpenAI-compatible /v1 contract drives both serving speed and capability checks, stamping every run with scaffold versioning and honest withheld errors.',
            },
        },
        tiers: {
            label: 'gBench evaluation layer',
            endpoint: 'OpenAI-compatible /v1 server (vLLM · Ollama · remote)',
            items: [
                {
                    tab: 'Tier 1: Academic',
                    badge: '9 capability pillars',
                    flag: '--evals',
                    metrics: [
                        { label: 'Reasoning & Math', val: 'GPQA · AIME · MATH', pct: 86 },
                        { label: 'Coding & Long Context', val: 'LCB · Codeforces · RULER', pct: 78 },
                        { label: 'Tools, Vision, Audio & Safety', val: 'BFCL · MMMU-Pro · CoVoST', pct: 92 },
                    ],
                    command: 'gbench --evals-only --remote-endpoint http://127.0.0.1:8000/v1 --tokenizer MODEL --evals gpqa mmlu --thinking',
                    text: 'Canonical Python suites across 9 pillars with --thinking / --no-thinking budgets, custom plugins (--eval-plugins-dir), distributed --shard / --merge, and --rescore-only.',
                },
                {
                    tab: 'Tier 2: Golden Set',
                    badge: '49 deterministic checks',
                    flag: '--golden-only',
                    metrics: [
                        { label: 'Capability track', val: '33 cases (code, tools, vision, audio)', pct: 96 },
                        { label: 'API contract track', val: '16 cases (SSE, 34K canary, Jinja)', pct: 100 },
                        { label: 'Chat-template pairs', val: '4 paired sensitivity checks', pct: 88 },
                    ],
                    command: 'gbench --golden-only --models google/gemma-4-12B-it --num-gpus 1 --tool-call-parser gemma4',
                    text: 'Fast pre-release smoke suite split into capability and api_contract tracks—including paired tests that tell a broken chat template apart from a weak model.',
                },
                {
                    tab: 'Tier 3: Agentic QA',
                    badge: 'GemmaClaw / OpenClaw',
                    flag: '--quality-only',
                    metrics: [
                        { label: 'Multi-turn scenarios', val: '60 pinned QA scenarios', pct: 84 },
                        { label: 'Container isolation', val: '0 network · unix-socket key relay', pct: 100 },
                        { label: 'Honest scoring', val: 'Harness error → withheld (never 0)', pct: 95 },
                    ],
                    command: 'gbench --quality-only --models MODEL --remote-endpoint http://127.0.0.1:8000/v1 --tokenizer MODEL',
                    text: 'Exercises multi-turn tool calling, session memory, and plugin routing inside gBench\'s isolated Docker container without exposing API keys to the model under test.',
                },
                {
                    tab: 'Serving & SpecDec',
                    badge: 'Poisson stress + tau',
                    flag: '--stress-test / --specdec',
                    metrics: [
                        { label: 'Open-loop stress sweep', val: 'P99 TTFT & ITL certified SLOs', pct: 90 },
                        { label: 'Repeatability gate', val: 'CV% <= --max-cv-percent (5%)', pct: 94 },
                        { label: 'Speculative decoding', val: 'MTP · Eagle3 · draft speedup (tau)', pct: 82 },
                    ],
                    command: 'gbench --models google/gemma-4-12B-it --num-gpus 1 --campaign agentic --stress-test',
                    text: 'Measures TTFT, TPOT, inter-token latency, GPU tier fit, repeatability, and speculative decoding acceptance length on the exact same server tested for quality.',
                },
            ],
        },
        tui: {
            viewLabel: 'gbench-tui (gbt) view',
            lockLabel: 'Process lock simulation',
            locks: ['Owner mode (read/write)', 'Shared lock (read-only inspect)'],
            lockStatusOwner: 'LOCK: owner (.gbench_web.scheduler.lock)',
            lockStatusReadonly: 'READ-ONLY: gbench-web owns lock — mutations disabled',
            preflightBtn: 'Run Preflight check',
            preflightRunning: 'Checking endpoint & Docker…',
            preflightDone: 'Preflight passed',
            footerHint: '1-5 Views · / Search · f Zoom · Ctrl+K Palette · t Theme · q Quit',
            views: [
                {
                    key: '1',
                    name: 'Dashboard',
                    title: '1 · Dashboard — Recent runs & host summary',
                    lines: [
                        { cols: ['RUN ID', 'MODEL', 'PILLAR / SUITE', 'SCORE', 'STATUS'], head: true },
                        { cols: ['01-01-1952', 'gemma-4-12B-it', 'golden_set (49)', '98.0%', 'PASS'] },
                        { cols: ['01-01-1740', 'gemma-4-12B-it', 'gpqa_diamond', '64.2%', 'PASS'] },
                        { cols: ['12-31-2215', 'qwen3-8b-q8', 'serving (batch 8)', '142 tok/s', 'PASS'] },
                    ],
                    callout: 'Host: 1x GPU · Docker: ready · Lazy import verified: textual loaded only inside gbt.',
                    note: 'The Dashboard summarizes recent canonical runs from summary.json, host/Docker readiness, and saved models without leaving your SSH session.',
                },
                {
                    key: '2',
                    name: 'New Run',
                    title: '2 · New Run — JobSpec builder & Preflight',
                    form: [
                        ['Model', 'google/gemma-4-12B-it'],
                        ['Endpoint', 'http://127.0.0.1:8000/v1 (saved)'],
                        ['Mode', 'evals: gpqa_diamond, lcb  ·  --thinking'],
                        ['Canonical CLI', 'gbench --evals-only --remote-endpoint http://127.0.0.1:8000/v1 --evals gpqa_diamond lcb --thinking'],
                    ],
                    preflightSteps: [
                        '[OK] JobSpec.to_cli_argv() valid (canonical)',
                        '[OK] GET /v1/models → google/gemma-4-12B-it',
                        '[OK] Docker daemon ready (ARM64 amd64-platform hint checked)',
                    ],
                    note: 'Backed by the exact same JobSpec validator as gbench-web, with saved configs (~/.config/gbench-tui/configs.json), live CLI preview, Preflight, and local docker build guidance.',
                },
                {
                    key: '3',
                    name: 'Queue',
                    title: '3 · Queue — Live QueueManager (.gbench_web.sqlite3)',
                    jobs: [
                        { id: '#14', label: 'gemma-4-12B-it · gpqa_diamond', pct: 74, state: 'RUNNING' },
                        { id: '#15', label: 'gemma-4-12B-it · golden_set', pct: 100, state: 'DONE' },
                        { id: '#16', label: 'local-slm · agent_qa', pct: 0, state: 'QUEUED' },
                    ],
                    log: '[19:52:14] [redacted] GET /v1/models 200 OK\n[19:52:18] gpqa_diamond: 147/198 samples scored (scaffold_id=a91f…)',
                    note: 'Shares .gbench_web.sqlite3 with gbench-web, streams searchable redacted logs, surfaces failure causes from summary.json, and falls back safely to read-only mode if another process owns the lock.',
                },
                {
                    key: '4',
                    name: 'Results',
                    title: '4 · Results & Compare — Side-by-side canonical diff',
                    lines: [
                        { cols: ['SUITE / METRIC', 'RUN A (base)', 'RUN B (tuned)', 'DELTA', 'COMPARABLE'], head: true },
                        { cols: ['gpqa_diamond (↑)', '61.1%', '64.2%', '+3.1 pp', 'YES'] },
                        { cols: ['golden_set (↑)', '95.9%', '98.0%', '+2.1 pp', 'YES'] },
                        { cols: ['serving:batch 8 (↑)', '128 tok/s', '142 tok/s', '+10.9%', 'YES'] },
                        { cols: ['librispeech_asr (↓)', '4.8% WER', '3.9% WER', '-0.9 pp', 'YES'] },
                    ],
                    callout: 'Keys: Enter inspect trace · c toggle compare · m export Markdown · e Edit in New Run',
                    note: 'Inspects per-suite traces and runs side-by-side diffs through gbench.compare, respecting each metric\'s higher_is_better flag and scaffold comparability.',
                },
                {
                    key: '5',
                    name: 'Suites',
                    title: '5 · Suites — Searchable 9-pillar catalog & endpoints',
                    lines: [
                        { cols: ['SUITE', 'PILLAR', 'METRIC', 'REQUIRES'], head: true },
                        { cols: ['gpqa_diamond', 'Scientific Reasoning', 'accuracy (↑)', '—'] },
                        { cols: ['lcb', 'Coding & Algorithms', 'pass@1 (↑)', 'docker / seatbelt'] },
                        { cols: ['bfcl', 'Tool Use & Agentic', 'accuracy (↑)', 'tool_calling'] },
                        { cols: ['mmmu_pro', 'Multimodal Vision', 'accuracy (↑)', 'vision endpoint'] },
                    ],
                    callout: 'Filter by pillar, capability, or prerequisites · Probe saved /v1 endpoints live.',
                    note: 'Browse every canonical suite, its scoring metric, and prerequisites (Docker, gated datasets, tool calling) before queueing a multi-hour sweep.',
                },
            ],
        },
        hub: {
            label: 'Select interface',
            coreTitle: 'Canonical gBench core',
            coreItems: ['JobSpec + CLI argv', '.gbench_web.sqlite3 + lock', 'summary.json + scaffold_id'],
            nodes: [
                {
                    name: 'gbench CLI',
                    role: 'Automation & CI/CD',
                    access: 'Read / Write',
                    packet: 'gbench --evals-only --shard 1/4',
                    text: 'Scriptable, headless, and ideal for CI pipelines, GKE clusters, distributed --shard sweeps, and reproducible shell scripts.',
                },
                {
                    name: 'gbench-web',
                    role: 'Team browser UI',
                    access: 'Read / Write (lock)',
                    packet: 'HTTP queue + charts',
                    text: 'Visual dashboard for sharing results across a team locally or on Cloud Run, backed by the exact same SQLite queue and scheduler lock.',
                },
                {
                    name: 'gbench-tui (gbt)',
                    role: 'SSH & GPU terminal',
                    access: 'Read / Write or Read-only',
                    packet: 'Textual UI → JobSpec',
                    text: 'Keyboard-first terminal cockpit for remote GPU boxes over SSH: configure runs, watch live logs, compare scores, and export Markdown without opening a port.',
                },
                {
                    name: 'gbench-mcp',
                    role: 'AI coding agents',
                    access: 'Strict Read-only',
                    packet: 'compare_runs(runA, runB)',
                    text: 'Exposes the benchmark catalog and saved runs over MCP so Claude Code, Cursor, or Codex can analyze regressions safely with zero mutation risk.',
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
            leftTitle: 'Arneses de evaluación',
            rightTitle: 'Resultado reportado',
            fragmented: {
                tools: [
                    { name: 'throughput.py', tag: 'solo vLLM', issue: 'Sin medir calidad' },
                    { name: 'fork de lm-eval', tag: 'prompt propio', issue: 'Plantilla distinta' },
                    { name: 'code_runner.sh', tag: 'python local', issue: 'Timeout → 0.0%' },
                    { name: 'agent_eval.py', tag: 'JSON ad-hoc', issue: 'Presupuesto libre' },
                ],
                outputTitle: 'Cifras incomparables',
                badges: ['4 formatos', 'Sin trazabilidad', '0 silencioso al fallar'],
                verdict: 'Peras con manzanas.',
                text: 'Cada herramienta usa su propia plantilla de chat, límite de tokens, flags de servidor y gestión de errores. Dos ejecuciones del «mismo» benchmark no se pueden comparar con rigor.',
            },
            unified: {
                tools: [
                    { name: 'Nivel 1: Académicos (9 pilares)', tag: 'canónico', issue: 'Prompts fijados' },
                    { name: 'Nivel 2: Golden Set (49)', tag: 'determinista', issue: 'Test de chat template' },
                    { name: 'Nivel 3: QA agéntica', tag: 'aislado', issue: 'Contenedor sin red' },
                    { name: 'Serving + SpecDec', tag: 'SLO Poisson', issue: 'Mismo servidor /v1' },
                ],
                outputTitle: 'Paquete de artefactos canónico',
                badges: ['scaffold_id: 9f3c…', 'leaderboard_comparable: true', 'withheld ≠ 0'],
                verdict: 'Reproducible y comparable.',
                text: 'Un único contrato OpenAI /v1 mide a la vez rendimiento de servicio y capacidades, sellando cada ejecución con versionado de scaffold y errores honestos (withheld).',
            },
        },
        tiers: {
            label: 'Capa de evaluación de gBench',
            endpoint: 'Servidor OpenAI-compatible /v1 (vLLM · Ollama · remoto)',
            items: [
                {
                    tab: 'Nivel 1: Académicos',
                    badge: '9 pilares de capacidad',
                    flag: '--evals',
                    metrics: [
                        { label: 'Razonamiento y mates', val: 'GPQA · AIME · MATH', pct: 86 },
                        { label: 'Código y contexto largo', val: 'LCB · Codeforces · RULER', pct: 78 },
                        { label: 'Tools, visión, audio y seguridad', val: 'BFCL · MMMU-Pro · CoVoST', pct: 92 },
                    ],
                    command: 'gbench --evals-only --remote-endpoint http://127.0.0.1:8000/v1 --tokenizer MODEL --evals gpqa mmlu --thinking',
                    text: 'Suites canónicas en Python repartidas en 9 pilares con modos --thinking / --no-thinking, plugins propios (--eval-plugins-dir), --shard / --merge distribuido y --rescore-only.',
                },
                {
                    tab: 'Nivel 2: Golden Set',
                    badge: '49 pruebas deterministas',
                    flag: '--golden-only',
                    metrics: [
                        { label: 'Pista capability', val: '33 casos (código, tools, visión, audio)', pct: 96 },
                        { label: 'Pista api_contract', val: '16 casos (SSE, canario 34K, Jinja)', pct: 100 },
                        { label: 'Pares de chat template', val: '4 pares de sensibilidad', pct: 88 },
                    ],
                    command: 'gbench --golden-only --models google/gemma-4-12B-it --num-gpus 1 --tool-call-parser gemma4',
                    text: 'Pruebas de humo rápidas divididas en capability y api_contract, con pares diseñados para distinguir una plantilla de chat rota de un modelo débil.',
                },
                {
                    tab: 'Nivel 3: QA agéntica',
                    badge: 'GemmaClaw / OpenClaw',
                    flag: '--quality-only',
                    metrics: [
                        { label: 'Escenarios multiturno', val: '60 escenarios QA fijados', pct: 84 },
                        { label: 'Aislamiento en contenedor', val: 'Sin red · relay por socket Unix', pct: 100 },
                        { label: 'Puntuación honesta', val: 'Fallo de arnés → withheld (nunca 0)', pct: 95 },
                    ],
                    command: 'gbench --quality-only --models MODEL --remote-endpoint http://127.0.0.1:8000/v1 --tokenizer MODEL',
                    text: 'Evalúa llamadas a herramientas multiturno, memoria de sesión y enrutado de plugins dentro del contenedor aislado de gBench sin exponer claves API al modelo.',
                },
                {
                    tab: 'Serving y SpecDec',
                    badge: 'Estrés Poisson + tau',
                    flag: '--stress-test / --specdec',
                    metrics: [
                        { label: 'Barrido de estrés abierto', val: 'SLOs P99 TTFT e ITL certificados', pct: 90 },
                        { label: 'Puerta de repetibilidad', val: 'CV% <= --max-cv-percent (5%)', pct: 94 },
                        { label: 'Decodificación especulativa', val: 'MTP · Eagle3 · aceleración (tau)', pct: 82 },
                    ],
                    command: 'gbench --models google/gemma-4-12B-it --num-gpus 1 --campaign agentic --stress-test',
                    text: 'Mide TTFT, TPOT, latencia entre tokens, ajuste a GPU, repetibilidad y longitud media de aceptación especulativa sobre el mismo servidor que evalúa calidad.',
                },
            ],
        },
        tui: {
            viewLabel: 'Vista de gbench-tui (gbt)',
            lockLabel: 'Simulación de bloqueo entre procesos',
            locks: ['Modo propietario (lectura/escritura)', 'Lock ocupado (solo lectura)'],
            lockStatusOwner: 'LOCK: propietario (.gbench_web.scheduler.lock)',
            lockStatusReadonly: 'SOLO LECTURA: gbench-web tiene el lock — cola bloqueada',
            preflightBtn: 'Ejecutar Preflight',
            preflightRunning: 'Comprobando endpoint y Docker…',
            preflightDone: 'Preflight superado',
            footerHint: '1-5 Vistas · / Buscar · f Zoom · Ctrl+K Paleta · t Tema · q Salir',
            views: [
                {
                    key: '1',
                    name: 'Dashboard',
                    title: '1 · Dashboard — Ejecuciones recientes y estado del host',
                    lines: [
                        { cols: ['RUN ID', 'MODELO', 'PILAR / SUITE', 'SCORE', 'ESTADO'], head: true },
                        { cols: ['01-01-1952', 'gemma-4-12B-it', 'golden_set (49)', '98.0%', 'PASS'] },
                        { cols: ['01-01-1740', 'gemma-4-12B-it', 'gpqa_diamond', '64.2%', 'PASS'] },
                        { cols: ['12-31-2215', 'qwen3-8b-q8', 'serving (batch 8)', '142 tok/s', 'PASS'] },
                    ],
                    callout: 'Host: 1x GPU · Docker: listo · Importación perezosa: textual solo se carga dentro de gbt.',
                    note: 'El Dashboard resume las ejecuciones canónicas desde summary.json, el estado del host/Docker y los modelos guardados sin salir de tu sesión SSH.',
                },
                {
                    key: '2',
                    name: 'New Run',
                    title: '2 · New Run — Constructor JobSpec y Preflight',
                    form: [
                        ['Modelo', 'google/gemma-4-12B-it'],
                        ['Endpoint', 'http://127.0.0.1:8000/v1 (guardado)'],
                        ['Modo', 'evals: gpqa_diamond, lcb  ·  --thinking'],
                        ['CLI canónica', 'gbench --evals-only --remote-endpoint http://127.0.0.1:8000/v1 --evals gpqa_diamond lcb --thinking'],
                    ],
                    preflightSteps: [
                        '[OK] JobSpec.to_cli_argv() válido (canónico)',
                        '[OK] GET /v1/models → google/gemma-4-12B-it',
                        '[OK] Docker listo (detección ARM64 --platform linux/amd64 comprobada)',
                    ],
                    note: 'Respaldado por el mismo validador JobSpec que gbench-web, con configuraciones guardadas (~/.config/gbench-tui/configs.json), vista previa CLI en vivo, Preflight y guía de docker build.',
                },
                {
                    key: '3',
                    name: 'Queue',
                    title: '3 · Queue — Monitor QueueManager (.gbench_web.sqlite3)',
                    jobs: [
                        { id: '#14', label: 'gemma-4-12B-it · gpqa_diamond', pct: 74, state: 'EJECUTANDO' },
                        { id: '#15', label: 'gemma-4-12B-it · golden_set', pct: 100, state: 'LISTO' },
                        { id: '#16', label: 'local-slm · agent_qa', pct: 0, state: 'EN COLA' },
                    ],
                    log: '[19:52:14] [censurado] GET /v1/models 200 OK\n[19:52:18] gpqa_diamond: 147/198 muestras puntuadas (scaffold_id=a91f…)',
                    note: 'Comparte .gbench_web.sqlite3 con gbench-web, muestra logs buscables con secretos redactados, explica fallos desde summary.json y pasa a solo lectura si otro proceso posee el lock.',
                },
                {
                    key: '4',
                    name: 'Results',
                    title: '4 · Results y Compare — Comparación canónica lado a lado',
                    lines: [
                        { cols: ['SUITE / MÉTRICA', 'RUN A (base)', 'RUN B (ajuste)', 'DELTA', 'COMPARABLE'], head: true },
                        { cols: ['gpqa_diamond (↑)', '61.1%', '64.2%', '+3.1 pp', 'SÍ'] },
                        { cols: ['golden_set (↑)', '95.9%', '98.0%', '+2.1 pp', 'SÍ'] },
                        { cols: ['serving:batch 8 (↑)', '128 tok/s', '142 tok/s', '+10.9%', 'SÍ'] },
                        { cols: ['librispeech_asr (↓)', '4.8% WER', '3.9% WER', '-0.9 pp', 'SÍ'] },
                    ],
                    callout: 'Atajos: Enter ver trazas · c comparar · m exportar Markdown · e Editar en New Run',
                    note: 'Inspecciona trazas por suite y compara ejecuciones con gbench.compare respetando el sentido higher_is_better de cada métrica y la comparabilidad del scaffold.',
                },
                {
                    key: '5',
                    name: 'Suites',
                    title: '5 · Suites — Catálogo buscable de 9 pilares y endpoints',
                    lines: [
                        { cols: ['SUITE', 'PILAR', 'MÉTRICA', 'REQUISITOS'], head: true },
                        { cols: ['gpqa_diamond', 'Razonamiento científico', 'accuracy (↑)', '—'] },
                        { cols: ['lcb', 'Código y algoritmos', 'pass@1 (↑)', 'docker / seatbelt'] },
                        { cols: ['bfcl', 'Tool Use y agentes', 'accuracy (↑)', 'tool_calling'] },
                        { cols: ['mmmu_pro', 'Visión multimodal', 'accuracy (↑)', 'endpoint visión'] },
                    ],
                    callout: 'Filtra por pilar, capacidad o requisitos · Comprueba endpoints /v1 guardados en vivo.',
                    note: 'Explora el catálogo completo de suites canónicas, sus métricas y requisitos previos (Docker, datasets con acceso restringido, tool calling) antes de lanzar un barrido largo.',
                },
            ],
        },
        hub: {
            label: 'Selecciona una interfaz',
            coreTitle: 'Núcleo canónico de gBench',
            coreItems: ['JobSpec + argv CLI', '.gbench_web.sqlite3 + lock', 'summary.json + scaffold_id'],
            nodes: [
                {
                    name: 'gbench CLI',
                    role: 'Automatización y CI/CD',
                    access: 'Lectura / Escritura',
                    packet: 'gbench --evals-only --shard 1/4',
                    text: 'Pensada para pipelines de CI, clústeres GKE, barridos distribuidos con --shard y scripts reproducibles sin interfaz gráfica.',
                },
                {
                    name: 'gbench-web',
                    role: 'Web local y equipo',
                    access: 'Lectura / Escritura (lock)',
                    packet: 'Cola HTTP + gráficas',
                    text: 'Panel visual para revisar resultados en equipo en local o en Cloud Run, apoyado exactamente en la misma cola SQLite y el mismo bloqueo.',
                },
                {
                    name: 'gbench-tui (gbt)',
                    role: 'Terminal y servidores GPU',
                    access: 'Lectura/Escritura o Solo lectura',
                    packet: 'Textual UI → JobSpec',
                    text: 'Cabina de control pensada para teclado y sesiones SSH en servidores con GPU: configura ejecuciones, vigila logs, compara métricas y exporta Markdown sin abrir puertos.',
                },
                {
                    name: 'gbench-mcp',
                    role: 'Agentes de código IA',
                    access: 'Solo lectura estricto',
                    packet: 'compare_runs(runA, runB)',
                    text: 'Expone el catálogo y los resultados guardados por MCP para que Claude Code, Cursor o Codex analicen regresiones sin riesgo de modificar nada.',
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

async function decode(node, text, alive = () => true) {
    const from = node.textContent;
    const signs = '0123456789abcdef#%';
    const steps = reducedMotion.matches ? 0 : 14;
    for (let i = 0; i < steps; i += 1) {
        const done = Math.floor((i / steps) * text.length);
        node.textContent = [...text].map((letter, k) => (k < done ? letter : k < Math.max(from.length, i) ? signs[(k * 5 + i * 3) % signs.length] : '')).join('');
        await wait(26);
        if (!alive()) return;
    }
    node.textContent = text;
}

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
        bridge.querySelector('code').textContent = unified ? '/v1 + JobSpec' : '4× custom APIs';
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

        const badgeEls = data.badges.map((b) => {
            const badge = el('span', 'gb-frag__badge', b);
            outBadges.append(badge);
            return badge;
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
            await wait(320);
            if (!alive()) return;
            if (unified && badgeEls[0]) {
                decode(badgeEls[0], data.badges[0], alive);
            }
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

// 3. Interactive gbench-tui (gbt) live terminal cockpit simulator (PR #230)
function buildTui(figure, t) {
    const tu = t.tui;
    let viewIdx = 0;
    let readonly = false;
    let run = 0;

    const lockPicker = choice(tu.lockLabel, tu.locks, (idx) => {
        readonly = idx === 1;
        renderView(false);
    });
    lockPicker.classList.add('fig-choice--mode');

    const tabButtons = tu.views.map((v, idx) => {
        const btn = el('button', 'tui-tab', el('kbd', '', v.key), ` ${v.name}`);
        btn.type = 'button';
        btn.addEventListener('click', () => {
            viewIdx = idx;
            renderView(true);
        });
        return btn;
    });
    const tabBar = el('div', 'tui-tabs', ...tabButtons);
    tabBar.setAttribute('role', 'tablist');
    tabBar.setAttribute('aria-label', tu.viewLabel);

    const lockBanner = el('div', 'tui-lock');
    const screenTitle = el('div', 'tui-screen__title');
    const screenBody = el('div', 'tui-screen__body');
    const screenFooter = el('div', 'tui-footer', tu.footerHint);
    const frame = el('div', 'tui-frame',
        el('div', 'attack-bar tui-chrome', el('i', ''), el('i', ''), el('i', ''), el('span', '', 'gbt --results-dir ./results')),
        tabBar,
        lockBanner,
        screenTitle,
        screenBody,
        screenFooter,
    );

    const note = el('p', 'flow-result is-fine');
    note.setAttribute('role', 'status');

    figure.prepend(lockPicker, frame, note);

    function renderTable(rows) {
        const table = el('div', 'tui-table');
        rows.forEach((row) => {
            const tr = el('div', `tui-row${row.head ? ' is-head' : ''}`, ...row.cols.map((c) => el('span', '', c)));
            table.append(tr);
        });
        return table;
    }

    function renderView(animate) {
        const id = ++run;
        const alive = () => id === run;
        const v = tu.views[viewIdx];

        tabButtons.forEach((b, i) => {
            b.classList.toggle('is-active', i === viewIdx);
            b.setAttribute('aria-selected', String(i === viewIdx));
        });

        frame.classList.toggle('is-readonly', readonly);
        lockBanner.textContent = readonly ? tu.lockStatusReadonly : tu.lockStatusOwner;
        screenTitle.textContent = v.title;
        note.textContent = v.note;
        screenBody.replaceChildren();

        if (v.lines) {
            screenBody.append(renderTable(v.lines));
            if (v.callout) screenBody.append(el('p', 'tui-callout', v.callout));
        } else if (v.form) {
            const formGrid = el('div', 'tui-form', ...v.form.map(([k, val]) =>
                el('div', 'tui-field', el('span', 'tui-field__k', k), el('code', 'tui-field__v', val)),
            ));
            const probeOut = el('pre', 'pipe-term__out tui-probe');
            probeOut.textContent = v.preflightSteps.join('\n');
            const probeBtn = el('button', 'fig-button fig-button--main', tu.preflightBtn);
            probeBtn.type = 'button';
            probeBtn.disabled = readonly;
            probeBtn.addEventListener('click', async () => {
                const pid = ++run;
                probeBtn.textContent = tu.preflightRunning;
                probeOut.textContent = '';
                for (const line of v.preflightSteps) {
                    if (pid !== run) return;
                    probeOut.textContent += (probeOut.textContent ? '\n' : '') + line;
                    await wait(320);
                }
                if (pid === run) probeBtn.textContent = tu.preflightDone;
            });
            screenBody.append(formGrid, el('div', 'tui-actions', probeBtn), probeOut);
        } else if (v.jobs) {
            const jobsWrap = el('div', 'tui-jobs');
            v.jobs.forEach((job) => {
                const fill = el('i', 'gb-bar__fill');
                fill.style.width = `${job.pct}%`;
                jobsWrap.append(el('div', 'tui-job',
                    el('div', 'tui-job__head', el('strong', '', `${job.id} ${job.label}`), el('span', 'tui-job__state', job.state)),
                    el('div', 'gb-bar__track', fill),
                ));
                if (animate && !reducedMotion.matches && job.pct > 0) {
                    fill.animate([{ width: '0%' }, { width: `${job.pct}%` }], { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
                }
            });
            const logEl = el('pre', 'pipe-term__out', v.log);
            screenBody.append(jobsWrap, logEl);
        }

        if (animate && !reducedMotion.matches && alive()) {
            screenBody.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], {
                duration: 240,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            });
        }
    }

    renderView(false);
}

// 4. One Canonical Engine -> Four Interfaces Hub (CLI, Web, TUI, MCP)
function buildHub(figure, t) {
    const h = t.hub;
    let selected = 2; // Highlight gbench-tui (gbt) by default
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
    else if (kind === 'gbench-tui') buildTui(figure, t);
    else if (kind === 'gbench-hub') buildHub(figure, t);
});
