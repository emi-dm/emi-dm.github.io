// Interactive figures for the Docker Sandboxes Kits (v3) article.
// Each animation plays on click or selection, respects prefers-reduced-motion,
// and mirrors visual state as accessible live status text in EN and ES.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const TEXT = {
    en: {
        replay: 'Replay',
        copy: 'Copy',
        copied: 'Copied',
        anatomy: {
            kindLabel: 'Kit type to inspect',
            kinds: ['workload', 'mixin', 'set (with workload)', 'set (mixins only)'],
            assemble: 'Assemble sandbox',
            ingredients: 'Inputs',
            output: 'Published / Runtime',
            publishedAs: 'Published as',
            commandLabel: 'Usage',
            items: [
                {
                    published: 'kind: workload',
                    badge: '1 per sandbox',
                    layers: [
                        { tag: 'BASE', name: 'Hardened OS + Node/Python', tone: 'base' },
                        { tag: 'AGENT', name: 'Pi binary + entrypoint', tone: 'workload' },
                    ],
                    command: 'sbx run docker.io/my-org/pi-workload:1.2.0',
                    digests: false,
                    text: 'A workload packages the main environment, agent binary, and entrypoint. Every sandbox runs exactly one workload.',
                },
                {
                    published: 'kind: mixin',
                    badge: 'Composable overlay',
                    layers: [
                        { tag: 'WORKLOAD', name: 'Any agent (Pi, Codex, Claude…)', tone: 'ghost' },
                        { tag: 'MIXIN', name: '/opt/pi-skills/ + agent-context@1', tone: 'mixin' },
                    ],
                    command: 'sbx run sbx/pi:latest --kit docker.io/my-org/pi-skills:1.0.0',
                    digests: false,
                    text: 'A mixin adds portable tools, static skill files, network rules, or context instructions on top of any workload without coupling to a single agent.',
                },
                {
                    published: 'kind: workload (from set)',
                    badge: 'Digests pinned',
                    layers: [
                        { tag: 'WORKLOAD', name: 'pi-workload@sha256:a7f2…', tone: 'workload' },
                        { tag: 'MIXIN 1', name: 'pi-skills@sha256:3d91…', tone: 'mixin' },
                        { tag: 'MIXIN 2', name: 'bandit-linter@sha256:9c04…', tone: 'extra' },
                    ],
                    command: 'sbx run docker.io/my-org/pi-with-skills:1.0.0 --name my-project',
                    digests: true,
                    text: 'A set containing a workload compiles into a single self-contained workload with pinned component digests—ready to launch in one command.',
                },
                {
                    published: 'kind: mixin (from set)',
                    badge: 'Portable bundle',
                    layers: [
                        { tag: 'WORKLOAD', name: 'Agent chosen at runtime', tone: 'ghost' },
                        { tag: 'MIXIN 1', name: 'pi-skills@sha256:3d91…', tone: 'mixin' },
                        { tag: 'MIXIN 2', name: 'bandit-linter@sha256:9c04…', tone: 'extra' },
                    ],
                    command: 'sbx run sbx/pi:latest --kit docker.io/my-org/team-tools-set:1.0.0',
                    digests: true,
                    text: 'A set made only of mixins compiles into a single reusable mixin with pinned digests that teammates can attach to whichever agent they prefer.',
                },
            ],
        },
        collision: {
            modeLabel: 'Composition method',
            modes: ['Ad-hoc: sbx run --kit', 'Published: kind: set'],
            scenarioLabel: 'Scenario to simulate',
            scenarios: [
                {
                    name: 'Separate paths',
                    kitA: { name: 'pi-skills:1.0.0', detail: '/opt/pi-skills/SKILL.md' },
                    kitB: { name: 'linter-kit:1.0.0', detail: '/opt/linter/config.yaml' },
                    adhoc: {
                        status: 'ok',
                        verdict: 'Sandbox ready.',
                        badge: 'No conflicts',
                        text: 'Both mixins write to distinct directories. Ad-hoc composition works immediately with no build or push needed.',
                    },
                    set: {
                        status: 'ok',
                        verdict: 'Set built & pinned.',
                        badge: 'Digests locked',
                        text: 'Both layers merge cleanly into the set and every component digest is frozen at build time.',
                    },
                },
                {
                    name: 'File path collision',
                    kitA: { name: 'pi-skills:1.0.0', detail: '/etc/agent/rules.md' },
                    kitB: { name: 'team-rules:1.0.0', detail: '/etc/agent/rules.md' },
                    adhoc: {
                        status: 'blocked',
                        verdict: 'Creation rejected.',
                        badge: 'Strict conflict check',
                        text: 'sbx run refuses to create the sandbox because two kits write to the exact same path (/etc/agent/rules.md). Ideal for catching surprises early.',
                    },
                    set: {
                        status: 'override',
                        verdict: 'Layered override.',
                        badge: 'Layer 2 wins',
                        text: 'In a kit set, later layers overwrite earlier ones at the same path. Inspect collisions before publishing so nothing is silently shadowed.',
                    },
                },
                {
                    name: 'Upstream :latest updates',
                    kitA: { name: 'pi-skills:latest', detail: 'v1.0.0 → v1.1.0', drifted: 'v1.1.0 (changed!)', pinned: 'sha256:7c2a91… (pinned)' },
                    kitB: { name: 'linter-kit:1.0.0', detail: 'sha256:4e10b8…' },
                    adhoc: {
                        status: 'risk',
                        verdict: 'Environment drifted.',
                        badge: 'Tag moved',
                        text: 'Because :latest is mutable, two teammates running the same sbx run command on different days can end up with different skill versions.',
                    },
                    set: {
                        status: 'ok',
                        verdict: 'Reproducible build.',
                        badge: 'Digest frozen',
                        text: 'The kit set froze the exact image digest when it was built, so CI/CD and every developer get the exact same environment.',
                    },
                },
            ],
            targetTitle: 'Sandbox filesystem & resolver',
            gateAdhoc: 'sbx run validator',
            gateSet: 'buildx set composer',
        },
        pipeline: {
            play: 'Play full workflow',
            again: 'Play again',
            stepLabel: 'Workflow step',
            inspectorTitle: 'Image / Sandbox state',
            steps: [
                {
                    short: '1. SKILL.md',
                    title: 'Define the skill',
                    cmd: 'cat pi-skills-mixin/skills/code-review/SKILL.md',
                    out: 'name: code-review\n1. Check modified files for common CWEs and logic bugs.\n2. Flag unnecessary complexity or dead code.\n3. Propose concrete fixes before editing.',
                    chips: ['skills/code-review/SKILL.md'],
                    note: 'Keep instructions focused and actionable in a dedicated directory.',
                },
                {
                    short: '2. Dockerfile',
                    title: 'Package static files from scratch',
                    cmd: 'cat pi-skills-mixin/Dockerfile',
                    out: 'FROM scratch\nCOPY skills/ /opt/pi-skills/',
                    chips: ['FROM scratch', '/opt/pi-skills/code-review/SKILL.md'],
                    note: 'Using FROM scratch keeps a static-file mixin tiny and avoids colliding with the workload.',
                },
                {
                    short: '3. Build mixin',
                    title: 'Build with Sandboxes v3 frontend',
                    cmd: 'docker buildx build ./pi-skills-mixin -f ./pi-skills-mixin/pi-skills.yaml -t docker.io/NAMESPACE/pi-skills:1.0.0 --load',
                    out: '# syntax=docker/sandbox-kit:3\n[+] provides: pi-skills\n[+] capability: com.docker.sandbox/agent-context@1\n[+] built docker.io/NAMESPACE/pi-skills:1.0.0',
                    chips: ['kind: mixin', 'provides: pi-skills', 'agent-context@1'],
                    note: 'agent-context@1 injects instructions into Pi without hardcoding the agent instruction filename.',
                },
                {
                    short: '4. Test & Push',
                    title: 'Test live with Pi, then push',
                    cmd: 'sbx run WORKLOAD_REF --kit docker.io/NAMESPACE/pi-skills:1.0.0 --name test-pi-skills && docker push docker.io/NAMESPACE/pi-skills:1.0.0',
                    out: '[ok] mounted /opt/pi-skills/code-review/SKILL.md\n[ok] Pi loaded "code-review" context\n[ok] pushed sha256:3d91f4… to registry',
                    chips: ['Pi + code-review active', 'Pushed to registry'],
                    note: 'Verify locally with --kit first, then push to a registry so a kit set can reference it.',
                },
                {
                    short: '5. Kit Set',
                    title: 'Compose and ship one-command set',
                    cmd: 'docker buildx build ./pi-with-skills -f ./pi-with-skills/pi-with-skills.yaml -t docker.io/NAMESPACE/pi-with-skills:1.0.0 --load',
                    out: '[+] resolved WORKLOAD_REF@sha256:a7f2…\n[+] resolved pi-skills@sha256:3d91…\n[+] published kind: workload -> sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0',
                    chips: ['kind: workload (set)', 'Digests pinned', '1-command sbx run'],
                    note: 'Because the set includes a workload, it publishes as kind: workload with pinned digests.',
                },
            ],
        },
        args: {
            policyLabel: 'Set author configuration',
            policies: ['Option A: Fixed (mode: check)', 'Option B: Exposed (lint_mode)'],
            callLabel: 'User invocation',
            calls: ['Default (no --kit-arg)', '--kit-arg lint_mode=fix', '--kit-arg timeout=999'],
            cliTitle: 'CLI command',
            gateTitle: 'Set args: boundary',
            mixinTitle: 'linter-kit:1.0.0',
            lockedBadge: 'args: (none exposed)',
            openBadge: 'args: lint_mode [check, fix]',
            exprFixed: 'mode: check',
            exprDynamic: 'mode: ${{ kit.args.lint_mode }}',
            outcomes: {
                fixedDefault: {
                    blocked: false,
                    resolved: 'mode=check',
                    verdict: 'Fixed default applied.',
                    text: 'The set locks mode to check. The user runs the sandbox normally and the linter runs in check mode.',
                },
                fixedOverride: {
                    blocked: true,
                    resolved: 'Rejected at set gate',
                    verdict: 'Blocked: lint_mode is not exposed.',
                    text: 'Option A did not declare lint_mode under the root args: section, so --kit-arg cannot override the locked value.',
                },
                fixedUnknown: {
                    blocked: true,
                    resolved: 'Rejected at set gate',
                    verdict: 'Blocked: hidden component arg.',
                    text: 'Any component argument not declared in the set root args: stays hidden and cannot be modified with --kit-arg.',
                },
                openDefault: {
                    blocked: false,
                    resolved: 'mode=check',
                    verdict: 'Default enum value used.',
                    text: 'No --kit-arg was passed, so ${{ kit.args.lint_mode }} resolves to its declared default: check.',
                },
                openOverride: {
                    blocked: false,
                    resolved: 'mode=fix',
                    verdict: 'Override accepted.',
                    text: 'lint_mode is exposed with enum [check, fix]. The set passes fix through ${{ kit.args.lint_mode }} to linter-kit.',
                },
                openUnknown: {
                    blocked: true,
                    resolved: 'Rejected at set gate',
                    verdict: 'Blocked: timeout is hidden.',
                    text: 'Even when lint_mode is exposed, every other component argument (like timeout) remains hidden unless explicitly declared in args:.',
                },
            },
        },
    },
    es: {
        replay: 'Repetir',
        copy: 'Copiar',
        copied: 'Copiado',
        anatomy: {
            kindLabel: 'Tipo de kit a inspeccionar',
            kinds: ['workload', 'mixin', 'set (con workload)', 'set (solo mixins)'],
            assemble: 'Ensamblar sandbox',
            ingredients: 'Piezas',
            output: 'Resultado publicado / ejecución',
            publishedAs: 'Se publica como',
            commandLabel: 'Uso',
            items: [
                {
                    published: 'kind: workload',
                    badge: '1 por sandbox',
                    layers: [
                        { tag: 'BASE', name: 'SO endurecido + Node/Python', tone: 'base' },
                        { tag: 'AGENTE', name: 'Binario de Pi + entrypoint', tone: 'workload' },
                    ],
                    command: 'sbx run docker.io/mi-org/pi-workload:1.2.0',
                    digests: false,
                    text: 'Un workload empaqueta el entorno principal, el binario del agente y su comando de lanzamiento. Cada sandbox ejecuta solo uno.',
                },
                {
                    published: 'kind: mixin',
                    badge: 'Capa reutilizable',
                    layers: [
                        { tag: 'WORKLOAD', name: 'Cualquier agente (Pi, Codex, Claude…)', tone: 'ghost' },
                        { tag: 'MIXIN', name: '/opt/pi-skills/ + agent-context@1', tone: 'mixin' },
                    ],
                    command: 'sbx run sbx/pi:latest --kit docker.io/mi-org/pi-skills:1.0.0',
                    digests: false,
                    text: 'Un mixin añade herramientas portables, archivos de skills, reglas de red o contexto para el agente sobre cualquier workload sin atarse a uno solo.',
                },
                {
                    published: 'kind: workload (desde set)',
                    badge: 'Digests fijados',
                    layers: [
                        { tag: 'WORKLOAD', name: 'pi-workload@sha256:a7f2…', tone: 'workload' },
                        { tag: 'MIXIN 1', name: 'pi-skills@sha256:3d91…', tone: 'mixin' },
                        { tag: 'MIXIN 2', name: 'bandit-linter@sha256:9c04…', tone: 'extra' },
                    ],
                    command: 'sbx run docker.io/mi-org/pi-with-skills:1.0.0 --name my-project',
                    digests: true,
                    text: 'Un set que incluye un workload se compila como un único workload autocontenido con los digests congelados, listo para lanzar con un solo comando.',
                },
                {
                    published: 'kind: mixin (desde set)',
                    badge: 'Paquete portable',
                    layers: [
                        { tag: 'WORKLOAD', name: 'El agente que elijas al arrancar', tone: 'ghost' },
                        { tag: 'MIXIN 1', name: 'pi-skills@sha256:3d91…', tone: 'mixin' },
                        { tag: 'MIXIN 2', name: 'bandit-linter@sha256:9c04…', tone: 'extra' },
                    ],
                    command: 'sbx run sbx/pi:latest --kit docker.io/mi-org/equipo-tools-set:1.0.0',
                    digests: true,
                    text: 'Un set compuesto solo por mixins se publica como un mixin único con versiones congeladas que cualquiera puede añadir a su agente con --kit.',
                },
            ],
        },
        collision: {
            modeLabel: 'Forma de combinar kits',
            modes: ['Al vuelo: sbx run --kit', 'Publicado: kind: set'],
            scenarioLabel: 'Escenario a simular',
            scenarios: [
                {
                    name: 'Rutas separadas',
                    kitA: { name: 'pi-skills:1.0.0', detail: '/opt/pi-skills/SKILL.md' },
                    kitB: { name: 'linter-kit:1.0.0', detail: '/opt/linter/config.yaml' },
                    adhoc: {
                        status: 'ok',
                        verdict: 'Sandbox listo.',
                        badge: 'Sin colisiones',
                        text: 'Ambos mixins escriben en carpetas distintas. Combinar con --kit funciona al instante, sin necesidad de build ni push.',
                    },
                    set: {
                        status: 'ok',
                        verdict: 'Set compilado y fijado.',
                        badge: 'Digests congelados',
                        text: 'Ambas capas se integran sin solaparse y el build congela el digest exacto de cada componente.',
                    },
                },
                {
                    name: 'Colisión en la misma ruta',
                    kitA: { name: 'pi-skills:1.0.0', detail: '/etc/agent/rules.md' },
                    kitB: { name: 'team-rules:1.0.0', detail: '/etc/agent/rules.md' },
                    adhoc: {
                        status: 'blocked',
                        verdict: 'Creación rechazada.',
                        badge: 'Control estricto',
                        text: 'sbx run rechaza crear el sandbox porque dos kits colisionan en la misma ruta (/etc/agent/rules.md). Ideal para detectar conflictos antes de tiempo.',
                    },
                    set: {
                        status: 'override',
                        verdict: 'Sobrescritura por capas.',
                        badge: 'Gana la capa 2',
                        text: 'En un kit set, la capa posterior sobrescribe a la anterior. Conviene inspeccionar colisiones antes de publicar para no tapar archivos sin querer.',
                    },
                },
                {
                    name: 'Cambia la etiqueta :latest',
                    kitA: { name: 'pi-skills:latest', detail: 'v1.0.0 → v1.1.0', drifted: 'v1.1.0 (¡cambió!)', pinned: 'sha256:7c2a91… (fijado)' },
                    kitB: { name: 'linter-kit:1.0.0', detail: 'sha256:4e10b8…' },
                    adhoc: {
                        status: 'risk',
                        verdict: 'Entorno desincronizado.',
                        badge: 'La etiqueta cambió',
                        text: 'Como :latest es mutable, dos personas que ejecuten el mismo comando en días distintos pueden acabar con versiones diferentes de la skill.',
                    },
                    set: {
                        status: 'ok',
                        verdict: 'Entorno reproducible.',
                        badge: 'Digest bloqueado',
                        text: 'El kit set congeló el digest exacto durante el build, así que el equipo y el pipeline de CI/CD reciben exactamente la misma versión.',
                    },
                },
            ],
            targetTitle: 'Sistema de archivos y resolución',
            gateAdhoc: 'validador de sbx run',
            gateSet: 'compositor buildx set',
        },
        pipeline: {
            play: 'Reproducir flujo completo',
            again: 'Reproducir otra vez',
            stepLabel: 'Paso del flujo',
            inspectorTitle: 'Estado de la imagen / sandbox',
            steps: [
                {
                    short: '1. SKILL.md',
                    title: 'Define la skill',
                    cmd: 'cat pi-skills-mixin/skills/code-review/SKILL.md',
                    out: 'name: code-review\n1. Analiza archivos modificados buscando CWE comunes y errores lógicos.\n2. Señala complejidad innecesaria o código muerto.\n3. Propón mejoras concretas antes de editar.',
                    chips: ['skills/code-review/SKILL.md'],
                    note: 'Mantén instrucciones concretas y claras en su propia subcarpeta.',
                },
                {
                    short: '2. Dockerfile',
                    title: 'Empaqueta archivos estáticos desde scratch',
                    cmd: 'cat pi-skills-mixin/Dockerfile',
                    out: 'FROM scratch\nCOPY skills/ /opt/pi-skills/',
                    chips: ['FROM scratch', '/opt/pi-skills/code-review/SKILL.md'],
                    note: 'Partir de scratch mantiene el mixin mínimo y una ruta propia evita colisiones con el workload.',
                },
                {
                    short: '3. Build mixin',
                    title: 'Construye con el frontend Sandboxes v3',
                    cmd: 'docker buildx build ./pi-skills-mixin -f ./pi-skills-mixin/pi-skills.yaml -t docker.io/NAMESPACE/pi-skills:1.0.0 --load',
                    out: '# syntax=docker/sandbox-kit:3\n[+] provides: pi-skills\n[+] capability: com.docker.sandbox/agent-context@1\n[+] built docker.io/NAMESPACE/pi-skills:1.0.0',
                    chips: ['kind: mixin', 'provides: pi-skills', 'agent-context@1'],
                    note: 'agent-context@1 inyecta el contexto en Pi sin acoplarse a un nombre fijo de archivo de instrucciones.',
                },
                {
                    short: '4. Probar y subir',
                    title: 'Prueba al vuelo con Pi y publica',
                    cmd: 'sbx run WORKLOAD_REF --kit docker.io/NAMESPACE/pi-skills:1.0.0 --name test-pi-skills && docker push docker.io/NAMESPACE/pi-skills:1.0.0',
                    out: '[ok] montado /opt/pi-skills/code-review/SKILL.md\n[ok] Pi cargó el contexto de "code-review"\n[ok] subido sha256:3d91f4… al registry',
                    chips: ['Pi + code-review activo', 'Publicado en registry'],
                    note: 'Valida primero localmente con --kit y después publica en un registry para usarlo desde un set.',
                },
                {
                    short: '5. Kit Set',
                    title: 'Compón y distribuye el set cerrado',
                    cmd: 'docker buildx build ./pi-with-skills -f ./pi-with-skills/pi-with-skills.yaml -t docker.io/NAMESPACE/pi-with-skills:1.0.0 --load',
                    out: '[+] resuelto WORKLOAD_REF@sha256:a7f2…\n[+] resuelto pi-skills@sha256:3d91…\n[+] publicado kind: workload -> sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0',
                    chips: ['kind: workload (set)', 'Digests fijados', 'sbx run en 1 comando'],
                    note: 'Al incluir un workload, el set se publica como kind: workload con todos los digests congelados.',
                },
            ],
        },
        args: {
            policyLabel: 'Configuración del autor del set',
            policies: ['Opción A: Fijo (mode: check)', 'Opción B: Expuesto (lint_mode)'],
            callLabel: 'Comando del usuario',
            calls: ['Por defecto (sin --kit-arg)', '--kit-arg lint_mode=fix', '--kit-arg timeout=999'],
            cliTitle: 'Comando CLI',
            gateTitle: 'Frontera args: del set',
            mixinTitle: 'linter-kit:1.0.0',
            lockedBadge: 'args: (ninguno expuesto)',
            openBadge: 'args: lint_mode [check, fix]',
            exprFixed: 'mode: check',
            exprDynamic: 'mode: ${{ kit.args.lint_mode }}',
            outcomes: {
                fixedDefault: {
                    blocked: false,
                    resolved: 'mode=check',
                    verdict: 'Valor fijo aplicado.',
                    text: 'El set bloquea mode en check. El usuario arranca el sandbox con normalidad y el linter se ejecuta siempre en modo check.',
                },
                fixedOverride: {
                    blocked: true,
                    resolved: 'Rechazado en el set',
                    verdict: 'Bloqueado: lint_mode no está expuesto.',
                    text: 'La opción A no declara lint_mode en la sección args: de la raíz del set, así que --kit-arg no puede sobrescribir el valor.',
                },
                fixedUnknown: {
                    blocked: true,
                    resolved: 'Rechazado en el set',
                    verdict: 'Bloqueado: argumento interno oculto.',
                    text: 'Cualquier argumento de los componentes que no expongas explícitamente en args: queda oculto y no puede cambiarse con --kit-arg.',
                },
                openDefault: {
                    blocked: false,
                    resolved: 'mode=check',
                    verdict: 'Valor por defecto del enum.',
                    text: 'No se pasó --kit-arg, por lo que ${{ kit.args.lint_mode }} toma el valor por defecto declarado: check.',
                },
                openOverride: {
                    blocked: false,
                    resolved: 'mode=fix',
                    verdict: 'Sobrescritura aceptada.',
                    text: 'lint_mode está expuesto con enum [check, fix]. El set inyecta fix a través de ${{ kit.args.lint_mode }} hacia linter-kit.',
                },
                openUnknown: {
                    blocked: true,
                    resolved: 'Rechazado en el set',
                    verdict: 'Bloqueado: timeout sigue oculto.',
                    text: 'Aunque lint_mode esté expuesto, el resto de argumentos internos (como timeout) permanecen bloqueados si no se declaran en args:.',
                },
            },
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

const SVG = 'http://www.w3.org/2000/svg';
function svg(tag, attributes = {}, ...children) {
    const node = document.createElementNS(SVG, tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    node.append(...children);
    return node;
}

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

async function decode(node, text, alive = () => true) {
    const from = node.textContent;
    const signs = '0123456789abcdef#%';
    const steps = reducedMotion.matches ? 0 : 16;
    for (let i = 0; i < steps; i += 1) {
        const done = Math.floor((i / steps) * text.length);
        node.textContent = [...text].map((letter, k) => (k < done ? letter : k < Math.max(from.length, i) ? signs[(k * 5 + i * 3) % signs.length] : '')).join('');
        await wait(28);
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
        const far = 20 + Math.random() * 54;
        spark.animate([
            { transform: `rotate(${angle}rad) scaleX(1)`, opacity: 1 },
            { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far + 18}px) rotate(${angle}rad) scaleX(0.2)`, opacity: 0 },
        ], { duration: 400 + Math.random() * 320, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' }).finished.then(() => spark.remove(), () => spark.remove());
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

// 1. Kit Anatomy: workload, mixin, set (with workload / mixins only)
function buildAnatomy(figure, t) {
    const a = t.anatomy;
    let selected = 0;
    let run = 0;

    const stack = el('div', 'kit-stack');
    const publishedBadge = el('span', 'kit-pill kit-pill--kind');
    const statusBadge = el('span', 'kit-pill kit-pill--meta');
    const stageHeader = el('div', 'kit-stage__head', publishedBadge, statusBadge);
    const mascotWrap = el('div', 'kit-stage__mascot', octopus(), el('span', 'kit-stage__vm', 'microVM'));
    const stageBody = el('div', 'kit-stage__body', stack, mascotWrap);
    const stage = el('div', 'kit-stage', stageHeader, stageBody);
    stage.setAttribute('aria-hidden', 'true');

    const cmdCode = el('code', 'builder-code');
    const copyBtn = makeCopyButton(() => cmdCode.textContent, t);
    const replayBtn = el('button', 'fig-button', t.replay);
    replayBtn.type = 'button';
    replayBtn.addEventListener('click', () => render(true));

    const result = el('p', 'flow-result');
    result.setAttribute('role', 'status');

    const picker = choice(a.kindLabel, a.kinds, (idx) => {
        selected = idx;
        render(true);
    });
    picker.classList.add('fig-choice--mode');

    figure.prepend(
        picker,
        stage,
        el('div', 'builder-result', cmdCode, copyBtn, replayBtn),
        result,
    );

    async function render(animate) {
        const id = ++run;
        const alive = () => id === run;
        const item = a.items[selected];

        publishedBadge.textContent = item.published;
        statusBadge.textContent = item.badge;
        stage.classList.toggle('is-sealed', item.digests);
        cmdCode.textContent = item.command;
        result.className = 'flow-result is-fine';
        result.textContent = item.text;

        stack.replaceChildren();
        const nodes = item.layers.map((layer) => {
            const nameEl = el('span', 'kit-layer__name', layer.name);
            const node = el('div', `kit-layer kit-layer--${layer.tone}`, el('span', 'kit-layer__tag', layer.tag), nameEl);
            stack.append(node);
            return { node, nameEl, layer };
        });

        if (animate && !reducedMotion.matches) {
            for (let i = 0; i < nodes.length; i += 1) {
                const { node, nameEl, layer } = nodes[i];
                node.animate([
                    { opacity: 0, transform: 'translateY(-18px) scale(0.96)' },
                    { opacity: 1, transform: 'translateY(0) scale(1)' },
                ], { duration: 360, delay: i * 110, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
                if (item.digests && layer.name.includes('sha256:')) {
                    await wait(140);
                    if (!alive()) return;
                    decode(nameEl, layer.name, alive);
                }
            }
            if (item.digests) {
                await wait(320);
                if (!alive()) return;
                const box = stage.getBoundingClientRect();
                if (box.width) sparks(stage, box.width * 0.78, box.height * 0.45, 'ok', 10);
            }
        }
    }

    render(false);
}

// 2. Ad-hoc --kit vs Published kind: set collision & reproducibility simulator
function buildCollision(figure, t) {
    const c = t.collision;
    let mode = 0; // 0 = adhoc, 1 = set
    let scenario = 0;
    let run = 0;

    const cardAName = el('strong', '');
    const cardADetail = el('code', '');
    const cardA = el('div', 'col-card col-card--a', cardAName, cardADetail);

    const cardBName = el('strong', '');
    const cardBDetail = el('code', '');
    const cardB = el('div', 'col-card col-card--b', cardBName, cardBDetail);

    const sources = el('div', 'col-sources', cardA, cardB);
    const gateLabel = el('span', 'col-gate__label');
    const gate = el('div', 'col-gate', el('span', 'col-gate__bar'), gateLabel);

    const fsSlotA = el('div', 'col-slot col-slot--a');
    const fsSlotB = el('div', 'col-slot col-slot--b');
    const fsBadge = el('span', 'col-fs__badge');
    const fs = el('div', 'col-fs', el('span', 'col-fs__title', c.targetTitle), fsSlotA, fsSlotB, fsBadge);

    const stage = el('div', 'col-stage', sources, gate, fs);
    stage.setAttribute('aria-hidden', 'true');

    const verdict = el('strong', 'flow-verdict');
    const detail = el('span', '');
    const result = el('p', 'flow-result', verdict, ' ', detail);
    result.setAttribute('role', 'status');

    const replayBtn = el('button', 'fig-button', t.replay);
    replayBtn.type = 'button';
    replayBtn.addEventListener('click', () => play(true));

    const modePicker = choice(c.modeLabel, c.modes, (idx) => {
        mode = idx;
        play(true);
    });
    modePicker.classList.add('fig-choice--mode');

    const scenPicker = choice(c.scenarioLabel, c.scenarios.map((s) => s.name), (idx) => {
        scenario = idx;
        play(true);
    });

    figure.prepend(modePicker, scenPicker, stage, el('div', 'flow-footer', result, replayBtn));

    async function play(animate) {
        const id = ++run;
        const alive = () => id === run;
        const data = c.scenarios[scenario];
        const outcome = mode === 0 ? data.adhoc : data.set;

        stage.className = `col-stage is-mode-${mode === 0 ? 'adhoc' : 'set'}`;
        gateLabel.textContent = mode === 0 ? c.gateAdhoc : c.gateSet;

        cardAName.textContent = data.kitA.name;
        cardADetail.textContent = data.kitA.detail;
        cardBName.textContent = data.kitB.name;
        cardBDetail.textContent = data.kitB.detail;

        fsSlotA.className = 'col-slot col-slot--a';
        fsSlotB.className = 'col-slot col-slot--b';
        fsSlotA.textContent = '';
        fsSlotB.textContent = '';
        fsBadge.textContent = '';

        if (animate) {
            verdict.textContent = '';
            detail.textContent = '';
            result.className = 'flow-result';

            // Step 1: Kit A enters
            cardA.classList.add('is-sending');
            await wait(240);
            if (!alive()) return;
            fsSlotA.textContent = `${data.kitA.name} → ${data.kitA.detail}`;
            fsSlotA.classList.add('is-in');
            cardA.classList.remove('is-sending');
            await wait(340);
            if (!alive()) return;

            // Step 2: Kit B or Upstream update
            cardB.classList.add('is-sending');
            await wait(260);
            if (!alive()) return;
            cardB.classList.remove('is-sending');

            if (outcome.status === 'blocked') {
                stage.classList.add('is-blocked');
                fsSlotB.textContent = `✕ ${data.kitB.detail}`;
                fsSlotB.classList.add('is-in', 'is-rejected');
                const gateBox = gate.getBoundingClientRect();
                const stageBox = stage.getBoundingClientRect();
                if (stageBox.width) {
                    sparks(stage, gateBox.left - stageBox.left + gateBox.width / 2, gateBox.top - stageBox.top + gateBox.height / 2, 'risk', 18);
                }
            } else if (outcome.status === 'override') {
                stage.classList.add('is-override');
                fsSlotA.classList.add('is-shadowed');
                fsSlotB.textContent = `${data.kitB.name} → ${data.kitB.detail}`;
                fsSlotB.classList.add('is-in', 'is-winner');
            } else if (scenario === 2) {
                fsSlotB.textContent = `${data.kitB.name} → ${data.kitB.detail}`;
                fsSlotB.classList.add('is-in');
                const targetText = mode === 0 ? `${data.kitA.name} → ${data.kitA.drifted}` : `${data.kitA.name} → ${data.kitA.pinned}`;
                await decode(fsSlotA, targetText, alive);
                if (!alive()) return;
                if (mode === 0) {
                    stage.classList.add('is-drifted');
                    fsSlotA.classList.add('is-drifted');
                } else {
                    stage.classList.add('is-pinned');
                    fsSlotA.classList.add('is-pinned');
                    const stageBox = stage.getBoundingClientRect();
                    if (stageBox.width) sparks(stage, stageBox.width * 0.72, stageBox.height * 0.35, 'ok', 12);
                }
            } else {
                stage.classList.add('is-clean');
                fsSlotB.textContent = `${data.kitB.name} → ${data.kitB.detail}`;
                fsSlotB.classList.add('is-in');
            }
        } else {
            fsSlotA.textContent = scenario === 2
                ? `${data.kitA.name} → ${mode === 0 ? data.kitA.drifted : data.kitA.pinned}`
                : `${data.kitA.name} → ${data.kitA.detail}`;
            fsSlotA.classList.add('is-in');
            if (outcome.status === 'blocked') {
                stage.classList.add('is-blocked');
                fsSlotB.textContent = `✕ ${data.kitB.detail}`;
                fsSlotB.classList.add('is-in', 'is-rejected');
            } else if (outcome.status === 'override') {
                stage.classList.add('is-override');
                fsSlotA.classList.add('is-shadowed');
                fsSlotB.textContent = `${data.kitB.name} → ${data.kitB.detail}`;
                fsSlotB.classList.add('is-in', 'is-winner');
            } else {
                fsSlotB.textContent = `${data.kitB.name} → ${data.kitB.detail}`;
                fsSlotB.classList.add('is-in');
                if (scenario === 2 && mode === 0) {
                    stage.classList.add('is-drifted');
                    fsSlotA.classList.add('is-drifted');
                } else if (scenario === 2 && mode === 1) {
                    stage.classList.add('is-pinned');
                    fsSlotA.classList.add('is-pinned');
                } else {
                    stage.classList.add('is-clean');
                }
            }
        }

        fsBadge.textContent = outcome.badge;
        const tone = outcome.status === 'blocked' || outcome.status === 'risk'
            ? 'is-risk'
            : outcome.status === 'override'
                ? 'is-warn'
                : 'is-fine';
        result.className = `flow-result ${tone}`;
        verdict.textContent = `${outcome.verdict}`;
        detail.textContent = outcome.text;
    }

    play(false);
}

// 3. Step-by-step Pi Skill Mixin -> Kit Set animated pipeline
function buildPipeline(figure, t) {
    const p = t.pipeline;
    let activeStep = 0;
    let run = 0;

    const nodes = p.steps.map((step, index) => {
        const btn = el('button', 'pipe-node', el('span', 'pipe-node__num', String(index + 1)), el('span', 'pipe-node__label', step.short.replace(/^\d+\.\s*/, '')));
        btn.type = 'button';
        btn.addEventListener('click', () => showStep(index, true));
        return btn;
    });
    const rail = el('div', 'pipe-rail', ...nodes);

    const termTitle = el('span', '');
    const termCmd = el('p', 'pipe-term__cmd');
    const termOut = el('pre', 'pipe-term__out');
    const terminal = el('div', 'attack-terminal pipe-terminal', el('div', 'attack-bar', el('i', ''), el('i', ''), el('i', ''), termTitle), el('div', 'pipe-term__body', termCmd, termOut));

    const chipsBox = el('div', 'pipe-chips');
    const inspector = el('div', 'pipe-inspector',
        el('p', 'attack-loot__title', p.inspectorTitle),
        el('div', 'pipe-inspector__hero', octopus(), chipsBox),
    );
    const stage = el('div', 'pipe-stage', terminal, inspector);

    const note = el('p', 'flow-result is-fine');
    note.setAttribute('role', 'status');
    const playBtn = el('button', 'fig-button fig-button--main', p.play);
    playBtn.type = 'button';
    playBtn.addEventListener('click', () => playAll());

    figure.prepend(rail, stage, el('div', 'flow-footer', note, playBtn));

    async function showStep(index, typeCmd) {
        const id = ++run;
        const alive = () => id === run;
        activeStep = index;
        const step = p.steps[index];

        nodes.forEach((n, i) => {
            n.classList.toggle('is-active', i === index);
            n.classList.toggle('is-done', i < index);
            n.setAttribute('aria-current', i === index ? 'step' : 'false');
        });

        termTitle.textContent = step.title;
        note.textContent = step.note;
        chipsBox.replaceChildren(...step.chips.map((label) => el('span', 'pipe-chip', label)));
        inspector.classList.toggle('is-ready', index >= 3);

        if (typeCmd && !reducedMotion.matches) {
            termCmd.replaceChildren(el('b', '', '$'), ' ');
            const typed = el('span', 'attack-typed');
            termCmd.append(typed);
            termOut.textContent = '';
            const full = step.cmd;
            const stride = Math.max(1, Math.ceil(full.length / 28));
            for (let k = stride; k <= full.length; k += stride) {
                typed.textContent = full.slice(0, k);
                await wait(16);
                if (!alive()) return;
            }
            typed.textContent = full;
            typed.classList.add('is-sent');
            await wait(140);
            if (!alive()) return;
            termOut.textContent = step.out;
        } else {
            termCmd.replaceChildren(el('b', '', '$'), ' ', el('span', '', step.cmd));
            termOut.textContent = step.out;
        }
    }

    async function playAll() {
        playBtn.textContent = p.again;
        const session = ++run;
        for (let i = 0; i < p.steps.length; i += 1) {
            // showStep increments run, so call internal inline progression
            activeStep = i;
            const step = p.steps[i];
            nodes.forEach((n, idx) => {
                n.classList.toggle('is-active', idx === i);
                n.classList.toggle('is-done', idx < i);
                n.setAttribute('aria-current', idx === i ? 'step' : 'false');
            });
            termTitle.textContent = step.title;
            note.textContent = step.note;
            chipsBox.replaceChildren(...step.chips.map((label) => el('span', 'pipe-chip', label)));
            inspector.classList.toggle('is-ready', i >= 3);

            termCmd.replaceChildren(el('b', '', '$'), ' ');
            const typed = el('span', 'attack-typed');
            termCmd.append(typed);
            termOut.textContent = '';
            const full = step.cmd;
            if (reducedMotion.matches) {
                typed.textContent = full;
            } else {
                const stride = Math.max(1, Math.ceil(full.length / 26));
                for (let k = stride; k <= full.length; k += stride) {
                    if (run !== session) return;
                    typed.textContent = full.slice(0, k);
                    await wait(16);
                }
                typed.textContent = full;
            }
            if (run !== session) return;
            typed.classList.add('is-sent');
            await wait(140);
            if (run !== session) return;
            termOut.textContent = step.out;
            if (i === p.steps.length - 1) {
                const box = inspector.getBoundingClientRect();
                if (box.width) sparks(inspector, box.width * 0.5, box.height * 0.4, 'ok', 14);
            }
            await wait(1150);
            if (run !== session) return;
        }
    }

    showStep(0, false);
}

// 4. --kit-arg Gate & Command Builder
function buildArgs(figure, t) {
    const a = t.args;
    let policy = 1; // Default to Option B so users immediately see exposed arg power
    let call = 1;   // Default to --kit-arg lint_mode=fix
    let run = 0;

    const cliArg = el('code', 'arg-pill');
    const cliNode = el('div', 'arg-node arg-node--cli', el('span', 'secret-place__name', a.cliTitle), cliArg);

    const gatePolicy = el('code', 'arg-expr');
    const gateSpec = el('span', 'arg-gate__spec');
    const gateBar = el('div', 'secret-gate arg-gate__bar');
    const gateNode = el('div', 'arg-node arg-node--gate', el('span', 'secret-place__name', a.gateTitle), gateBar, gateSpec, gatePolicy);

    const mixinVal = el('code', 'arg-resolved');
    const mixinNode = el('div', 'arg-node arg-node--mixin', el('span', 'secret-place__name', a.mixinTitle), mixinVal);

    const packet = el('span', 'arg-packet');
    const track = el('div', 'arg-track', cliNode, gateNode, mixinNode, packet);
    track.setAttribute('aria-hidden', 'true');

    const cmdCode = el('code', 'builder-code');
    const copyBtn = makeCopyButton(() => cmdCode.textContent, t);
    const replayBtn = el('button', 'fig-button', t.replay);
    replayBtn.type = 'button';
    replayBtn.addEventListener('click', () => play(true));

    const verdict = el('strong', 'flow-verdict');
    const detail = el('span', '');
    const result = el('p', 'flow-result', verdict, ' ', detail);
    result.setAttribute('role', 'status');

    const policyPicker = choice(a.policyLabel, a.policies, (idx) => {
        policy = idx;
        play(true);
    });
    policyPicker.classList.add('fig-choice--mode');
    // Select Option B initially
    policyPicker.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === policy)));

    const callPicker = choice(a.callLabel, a.calls, (idx) => {
        call = idx;
        play(true);
    });
    callPicker.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === call)));

    figure.prepend(
        policyPicker,
        callPicker,
        track,
        el('div', 'builder-result', cmdCode, copyBtn, replayBtn),
        result,
    );

    const pos = (node) => {
        const box = node.getBoundingClientRect();
        const frame = track.getBoundingClientRect();
        return { x: box.left - frame.left + box.width / 2, y: box.bottom - frame.top - 18 };
    };
    const at = (node) => {
        const { x, y } = pos(node);
        return `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    };

    let currentAnchor = cliNode;

    function resolveOutcome() {
        if (policy === 0) {
            if (call === 0) return a.outcomes.fixedDefault;
            if (call === 1) return a.outcomes.fixedOverride;
            return a.outcomes.fixedUnknown;
        }
        if (call === 0) return a.outcomes.openDefault;
        if (call === 1) return a.outcomes.openOverride;
        return a.outcomes.openUnknown;
    }

    async function play(animate) {
        const id = ++run;
        const alive = () => id === run;
        const outcome = resolveOutcome();
        const flagText = call === 0 ? '(default)' : call === 1 ? '--kit-arg lint_mode=fix' : '--kit-arg timeout=999';

        cmdCode.textContent = call === 0
            ? 'sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0 --name my-project'
            : `sbx run docker.io/NAMESPACE/pi-with-skills:1.0.0 ${flagText} --name my-project`;

        cliArg.textContent = flagText;
        gateSpec.textContent = policy === 0 ? a.lockedBadge : a.openBadge;
        gatePolicy.textContent = policy === 0 ? a.exprFixed : a.exprDynamic;
        packet.textContent = call === 0 ? 'default' : call === 1 ? 'lint_mode=fix' : 'timeout=999';
        packet.className = 'arg-packet';
        track.className = `arg-track${policy === 1 ? ' is-open-policy' : ''}`;
        packet.getAnimations().forEach((anim) => anim.cancel());

        const travel = async (from, to) => {
            if (animate && !reducedMotion.matches && track.clientWidth) {
                const anim = packet.animate(
                    [{ transform: at(from) }, { transform: at(to) }],
                    { duration: 640, easing: 'cubic-bezier(0.55, 0, 0.25, 1)' },
                );
                await anim.finished.catch(() => {});
            }
            if (alive()) {
                currentAnchor = to;
                if (track.clientWidth) packet.style.transform = at(to);
            }
        };

        if (animate) {
            verdict.textContent = '';
            detail.textContent = '';
            result.className = 'flow-result';
            mixinVal.textContent = '…';
            currentAnchor = cliNode;
            if (track.clientWidth) packet.style.transform = at(cliNode);

            await travel(cliNode, gateNode);
            if (!alive()) return;

            if (outcome.blocked) {
                track.classList.add('is-blocked');
                packet.classList.add('is-stopped');
                mixinVal.textContent = outcome.resolved;
                const barBox = gateBar.getBoundingClientRect();
                const frame = track.getBoundingClientRect();
                if (frame.width) sparks(track, barBox.left - frame.left + 2, barBox.top - frame.top + barBox.height / 2, 'risk', 18);
            } else {
                await wait(240);
                if (!alive()) return;
                await travel(gateNode, mixinNode);
                if (!alive()) return;
                track.classList.add('is-accepted');
                packet.classList.add('is-fine');
                await decode(mixinVal, outcome.resolved, alive);
            }
        } else {
            currentAnchor = outcome.blocked ? gateNode : mixinNode;
            if (track.clientWidth) packet.style.transform = at(currentAnchor);
            track.classList.add(outcome.blocked ? 'is-blocked' : 'is-accepted');
            packet.classList.add(outcome.blocked ? 'is-stopped' : 'is-fine');
            mixinVal.textContent = outcome.resolved;
        }

        if (!alive()) return;
        result.className = `flow-result ${outcome.blocked ? 'is-risk' : 'is-fine'}`;
        verdict.textContent = outcome.verdict;
        detail.textContent = outcome.text;
    }

    new ResizeObserver(() => {
        if (track.clientWidth) packet.style.transform = at(currentAnchor);
    }).observe(track);

    play(false);
}

document.querySelectorAll('figure[data-figure]').forEach((figure) => {
    const lang = figure.closest('[data-lang]')?.dataset.lang;
    const t = TEXT[lang] || TEXT.en;
    const kind = figure.dataset.figure;
    if (kind === 'kit-anatomy') buildAnatomy(figure, t);
    else if (kind === 'kit-collision') buildCollision(figure, t);
    else if (kind === 'skill-pipeline') buildPipeline(figure, t);
    else if (kind === 'kit-args') buildArgs(figure, t);
});
