// Two purposeful interactive experiments for the Google DeepMind gBench article:
// 1) gbench-drift: shows how unstandardized setups distort the SAME model's score.
// 2) gbench-tradeoff: shows why measuring serving speed alone hides SLO knees & quality drops.

const TEXT = {
    en: {
        drift: {
            trueLabel: 'Actual model capability',
            reportedLabel: 'Reported score',
            fixBtn: 'Apply gBench standard',
            breakBtn: 'Simulate messy setup',
            comparable: 'Comparable',
            distorted: 'Distorted',
            switches: [
                {
                    label: 'Chat template',
                    good: 'Verified',
                    bad: 'Mismatched',
                    loss: 9,
                    color: '#f59e0b',
                    pill: 'Template bug (−9%)',
                },
                {
                    label: 'Thinking budget',
                    good: 'Pinned (32k)',
                    bad: 'Cut off (2k)',
                    loss: 7,
                    color: '#e86f49',
                    pill: 'Truncated (−7%)',
                },
                {
                    label: 'Server timeouts',
                    good: 'Withheld',
                    bad: 'Scored as 0%',
                    loss: 5,
                    color: '#f87171',
                    pill: '504 → 0% (−5%)',
                },
            ],
            okText: 'Same model, honest 72% — protocol pinned, chat template verified, errors kept separate.',
            badText: (score, lost) => `Exact same model, reported as ${score}% (−${lost} pts lost to harness noise, not the model).`,
        },
        tradeoff: {
            loadLabel: 'Traffic load',
            loads: ['Low (2 req/s)', 'Target (8 req/s)', 'Overload (24 req/s)'],
            cfgLabel: 'Serving setup',
            cfgs: ['Standard (BF16)', 'Aggressive Quant'],
            queueTitle: '/v1 server queue',
            speedLabel: 'Throughput',
            ttftLabel: 'P99 Latency',
            qualLabel: 'Accuracy',
            sloOk: 'SLO OK',
            sloFail: 'SLO FAIL',
            verdicts: {
                good: 'Healthy sweet spot: fast serving, latency within SLO, and full model accuracy.',
                quant: 'Speed-only benchmarks celebrate +55% tok/s here—missing a 14-point accuracy drop.',
                overload: 'Queue builds up past the knee: latency breaches the P99 SLO even if throughput looks high.',
                both: 'Worst case: overloaded queue breaches latency SLO while aggressive quantization degrades answers.',
            },
        },
    },
    es: {
        drift: {
            trueLabel: 'Capacidad real del modelo',
            reportedLabel: 'Puntuación reportada',
            fixBtn: 'Aplicar estándar gBench',
            breakBtn: 'Simular entorno caótico',
            comparable: 'Comparable',
            distorted: 'Distorsionado',
            switches: [
                {
                    label: 'Plantilla de chat',
                    good: 'Verificada',
                    bad: 'Desajustada',
                    loss: 9,
                    color: '#f59e0b',
                    pill: 'Template roto (−9 %)',
                },
                {
                    label: 'Límite de razonamiento',
                    good: 'Fijado (32k)',
                    bad: 'Recortado (2k)',
                    loss: 7,
                    color: '#e86f49',
                    pill: 'Respuesta cortada (−7 %)',
                },
                {
                    label: 'Timeouts del servidor',
                    good: 'Retenidos',
                    bad: 'Contados como 0 %',
                    loss: 5,
                    color: '#f87171',
                    pill: '504 → 0 % (−5 %)',
                },
            ],
            okText: 'Mismo modelo, 72 % real: protocolo fijado, plantilla verificada y fallos separados.',
            badText: (score, lost) => `Exactamente el mismo modelo reportado como ${score} % (−${lost} pts por ruido del arnés, no del modelo).`,
        },
        tradeoff: {
            loadLabel: 'Carga de tráfico',
            loads: ['Baja (2 req/s)', 'Objetivo (8 req/s)', 'Saturada (24 req/s)'],
            cfgLabel: 'Configuración del servidor',
            cfgs: ['Estándar (BF16)', 'Cuantización agresiva'],
            queueTitle: 'Cola del servidor /v1',
            speedLabel: 'Throughput',
            ttftLabel: 'Latencia P99',
            qualLabel: 'Precisión',
            sloOk: 'SLO OK',
            sloFail: 'SLO ROTO',
            verdicts: {
                good: 'Punto óptimo: buena velocidad, latencia dentro de SLO y precisión intacta.',
                quant: 'Un benchmark de solo velocidad celebraría +55 % tok/s sin detectar la caída de 14 puntos en precisión.',
                overload: 'La cola se satura al pasar la rodilla: la latencia rompe el SLO P99 aunque el throughput parezca alto.',
                both: 'Peor escenario: la cola saturada rompe la latencia mientras la cuantización degrada las respuestas.',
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

function choice(label, options, onChange, initial = 0) {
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
    select(initial);
    group.append(...buttons);
    return { group, select };
}

// ============================================================================
// Experiment 1: "Same model, different score" (Benchmark Drift Simulator)
// ============================================================================
function buildDrift(figure, t) {
    const d = t.drift;
    const BASE = 72;
    // Start in messy state so the reader immediately sees the distortion & clicks to standardize!
    const broken = [true, true, true];

    const scoreNum = el('strong', 'drift-score__num');
    const scoreBadge = el('span', 'drift-score__badge');
    const barReported = el('i', 'drift-bar__fill');
    const barGhost = el('div', 'drift-bar__losses');
    const barRef = el('span', 'drift-bar__ref', `${BASE}%`);
    barRef.style.left = `${BASE}%`;

    const barTrack = el('div', 'drift-bar', barReported, barGhost, barRef);
    const pillsWrap = el('div', 'drift-pills');

    const readout = el('div', 'drift-readout',
        el('div', 'drift-readout__top',
            el('div', 'drift-readout__label', el('span', '', d.reportedLabel), scoreNum),
            scoreBadge,
        ),
        barTrack,
        el('div', 'drift-readout__foot', el('span', '', `${d.trueLabel}: ${BASE}%`), pillsWrap),
    );

    const toggleRows = d.switches.map((sw, idx) => {
        const btn = el('button', 'drift-toggle');
        btn.type = 'button';
        btn.addEventListener('click', () => {
            broken[idx] = !broken[idx];
            update();
        });
        return { sw, btn };
    });

    const controls = el('div', 'drift-controls', ...toggleRows.map(({ btn }) => btn));
    const actionBtn = el('button', 'fig-button fig-button--main');
    actionBtn.type = 'button';
    actionBtn.addEventListener('click', () => {
        const anyBroken = broken.some(Boolean);
        broken.fill(!anyBroken);
        update();
    });

    const note = el('p', 'flow-result');
    note.setAttribute('role', 'status');

    figure.prepend(
        readout,
        controls,
        el('div', 'flow-footer', note, actionBtn),
    );

    function update() {
        const lost = d.switches.reduce((acc, sw, i) => acc + (broken[i] ? sw.loss : 0), 0);
        const reported = BASE - lost;
        const clean = lost === 0;

        readout.classList.toggle('is-clean', clean);
        readout.classList.toggle('is-dirty', !clean);

        scoreNum.textContent = `${reported}%`;
        scoreBadge.textContent = clean ? `✓ ${d.comparable}` : `✕ ${d.distorted}`;
        barReported.style.width = `${reported}%`;

        // Render stacked error segments showing exactly where the missing points went
        barGhost.style.left = `${reported}%`;
        barGhost.style.width = `${lost}%`;
        barGhost.replaceChildren();
        pillsWrap.replaceChildren();

        d.switches.forEach((sw, i) => {
            if (!broken[i]) return;
            const seg = el('i', 'drift-bar__seg');
            seg.style.flexGrow = String(sw.loss);
            seg.style.background = sw.color;
            barGhost.append(seg);
            const pill = el('span', 'drift-pill', sw.pill);
            pill.style.setProperty('--c', sw.color);
            pillsWrap.append(pill);
        });

        toggleRows.forEach(({ sw, btn }, i) => {
            const isBad = broken[i];
            btn.className = `drift-toggle ${isBad ? 'is-bad' : 'is-good'}`;
            btn.setAttribute('aria-pressed', String(!isBad));
            btn.replaceChildren(
                el('span', 'drift-toggle__name', sw.label),
                el('strong', 'drift-toggle__val', isBad ? sw.bad : sw.good),
            );
        });

        actionBtn.textContent = clean ? d.breakBtn : d.fixBtn;
        note.className = `flow-result ${clean ? 'is-fine' : 'is-risk'}`;
        note.textContent = clean ? d.okText : d.badText(reported, lost);
    }

    update();
}

// ============================================================================
// Experiment 2: "Speed vs. Quality under load" (/v1 Serving + Accuracy Tradeoff)
// ============================================================================
function buildTradeoff(figure, t) {
    const tr = t.tradeoff;
    let loadIdx = 1; // Target load
    let quant = false;

    const loadChoice = choice(tr.loadLabel, tr.loads, (i) => {
        loadIdx = i;
        update();
    }, loadIdx);
    loadChoice.group.classList.add('fig-choice--mode');

    const cfgChoice = choice(tr.cfgLabel, tr.cfgs, (i) => {
        quant = i === 1;
        update();
    }, 0);
    cfgChoice.group.classList.add('fig-choice--mode');

    // Visual live queue lane
    const laneOrbs = el('div', 'to-lane__orbs');
    const sloTag = el('span', 'to-slo');
    const lane = el('div', 'to-lane',
        el('div', 'to-lane__head', el('span', '', tr.queueTitle), sloTag),
        laneOrbs,
    );
    lane.setAttribute('aria-hidden', 'true');

    // 3 live metric gauges (Throughput, P99 Latency, Accuracy)
    function makeMeter(label) {
        const val = el('strong', 'to-meter__val');
        const fill = el('i', 'to-meter__fill');
        const box = el('div', 'to-meter',
            el('div', 'to-meter__top', el('span', '', label), val),
            el('div', 'to-meter__track', fill),
        );
        return { box, val, fill };
    }

    const mSpeed = makeMeter(tr.speedLabel);
    const mLat = makeMeter(tr.ttftLabel);
    const mQual = makeMeter(tr.qualLabel);
    const meters = el('div', 'to-meters', mSpeed.box, mLat.box, mQual.box);

    const stage = el('div', 'to-stage', lane, meters);
    const note = el('p', 'flow-result');
    note.setAttribute('role', 'status');

    figure.prepend(loadChoice.group, cfgChoice.group, stage, note);

    // Realistic representative profiles for BF16 vs Aggressive Quant across 3 load tiers
    const DATA = {
        std: [
            { tok: 68, tokPct: 30, ttft: '110 ms', latPct: 16, latBad: false, acc: 96, orbs: 3, jammed: false },
            { tok: 142, tokPct: 62, ttft: '340 ms', latPct: 38, latBad: false, acc: 96, orbs: 6, jammed: false },
            { tok: 158, tokPct: 70, ttft: '6 400 ms', latPct: 96, latBad: true, acc: 95, orbs: 13, jammed: true },
        ],
        quant: [
            { tok: 105, tokPct: 48, ttft: '85 ms', latPct: 12, latBad: false, acc: 82, orbs: 3, jammed: false },
            { tok: 220, tokPct: 95, ttft: '240 ms', latPct: 28, latBad: false, acc: 82, orbs: 5, jammed: false },
            { tok: 235, tokPct: 100, ttft: '5 200 ms', latPct: 90, latBad: true, acc: 80, orbs: 12, jammed: true },
        ],
    };

    function update() {
        const d = (quant ? DATA.quant : DATA.std)[loadIdx];
        const qualBad = d.acc < 90;

        stage.className = `to-stage${d.latBad ? ' is-jammed' : ''}${qualBad ? ' is-degraded' : ''}`;
        sloTag.textContent = d.latBad ? `✕ ${tr.sloFail}` : `✓ ${tr.sloOk}`;
        sloTag.className = `to-slo ${d.latBad ? 'is-bad' : 'is-ok'}`;

        // Render animated request dots in queue lane
        laneOrbs.style.setProperty('--n', String(d.orbs));
        laneOrbs.replaceChildren();
        for (let i = 0; i < d.orbs; i += 1) {
            const orb = el('span', `to-orb${d.jammed ? ' is-jammed' : ''}`);
            orb.style.setProperty('--i', String(i));
            laneOrbs.append(orb);
        }

        mSpeed.val.textContent = `${d.tok} tok/s`;
        mSpeed.fill.style.width = `${d.tokPct}%`;
        mSpeed.box.className = 'to-meter is-blue';

        mLat.val.textContent = d.ttft;
        mLat.fill.style.width = `${d.latPct}%`;
        mLat.box.className = `to-meter ${d.latBad ? 'is-bad' : 'is-ok'}`;

        mQual.val.textContent = `${d.acc}%`;
        mQual.fill.style.width = `${d.acc}%`;
        mQual.box.className = `to-meter ${qualBad ? 'is-bad' : 'is-ok'}`;

        const key = d.latBad && qualBad ? 'both' : d.latBad ? 'overload' : qualBad ? 'quant' : 'good';
        note.className = `flow-result ${key === 'good' ? 'is-fine' : 'is-risk'}`;
        note.textContent = tr.verdicts[key];
    }

    update();
}

document.querySelectorAll('figure[data-figure]').forEach((figure) => {
    const lang = figure.closest('[data-lang]')?.dataset.lang;
    const t = TEXT[lang] || TEXT.en;
    const kind = figure.dataset.figure;
    if (kind === 'gbench-drift') buildDrift(figure, t);
    else if (kind === 'gbench-tradeoff') buildTradeoff(figure, t);
});
