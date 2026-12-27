// Warm Lo-Fi Beats & cozy SFX synthesized in Web Audio API (zero audio files).
// Tape lowpass filter, gentle vinyl crackle, jazzy Rhodes 7th/9th chords, and swung boom-bap drums.
const KEY = 'arcade_sound';

const SOUNDS = {
    coin: [[784, 784, 0, 0.06, 'triangle'], [1047, 1047, 0.06, 0.14, 'sine']],
    hit: [[440, 220, 0, 0.09, 'triangle']],
    hurt: [[240, 82, 0, 0.32, 'triangle']],
    power: [[392, 392, 0, 0.08, 'sine'], [494, 494, 0.08, 0.08, 'sine'], [587, 587, 0.16, 0.08, 'sine'], [784, 784, 0.24, 0.18, 'triangle']],
    drop: [[145, 72, 0, 0.08, 'sine']],
    line: [[523, 523, 0, 0.08, 'triangle'], [659, 659, 0.08, 0.08, 'triangle'], [784, 784, 0.16, 0.2, 'sine']],
    flip: [[520, 660, 0, 0.05, 'sine']],
    right: [[587, 587, 0, 0.07, 'triangle'], [880, 880, 0.07, 0.14, 'sine']],
    wrong: [[220, 200, 0, 0.11, 'triangle'], [165, 155, 0.12, 0.2, 'triangle']],
    slow: [[660, 140, 0, 0.65, 'sine'], [440, 110, 0.06, 0.72, 'triangle']],
    shield: [[220, 587, 0, 0.34, 'sine'], [880, 880, 0.28, 0.36, 'sine']],
    double: [[220, 440, 0, 0.28, 'triangle'], [659, 659, 0.28, 0.09, 'sine'], [988, 988, 0.37, 0.22, 'sine']],
    shatter: [[1400, 900, 0, 0.12, 'triangle'], [980, 620, 0.05, 0.16, 'sine'], [160, 65, 0, 0.22, 'triangle']],
    ship: [[260, 880, 0, 0.35, 'triangle']],
    boom: [[160, 40, 0, 0.55, 'triangle'], [95, 35, 0.05, 0.65, 'sine']],
    over: [[392, 392, 0, 0.16, 'triangle'], [330, 330, 0.17, 0.16, 'triangle'], [262, 247, 0.34, 0.38, 'sine']],
    win: [[523, 523, 0, 0.1, 'triangle'], [659, 659, 0.11, 0.1, 'triangle'], [784, 784, 0.22, 0.1, 'triangle'], [1047, 1047, 0.33, 0.34, 'sine']],
};

let on = true;
try {
    on = localStorage.getItem(KEY) !== 'off';
} catch (_) {
    // Storage blocked
}

const lastTime = {};
let context = null;
let output = null;
let lofiBus = null;
let noise = null;
let vinylNode = null;

function ready() {
    if (!on || document.hidden) return false;
    if (!context) {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
        context = new AudioContext();
        output = context.createDynamicsCompressor();
        output.threshold.value = -16;
        output.knee.value = 24;
        output.ratio.value = 4;
        const master = context.createGain();
        master.gain.value = 0.62;
        output.connect(master).connect(context.destination);

        // Warm Lo-Fi tape master filter (softens highs & adds subtle warmth)
        const warmFilter = context.createBiquadFilter();
        warmFilter.type = 'lowpass';
        warmFilter.frequency.value = 1950;
        warmFilter.Q.value = 0.7;

        const warmthShelf = context.createBiquadFilter();
        warmthShelf.type = 'lowshelf';
        warmthShelf.frequency.value = 240;
        warmthShelf.gain.value = 3.5;

        warmFilter.connect(warmthShelf).connect(output);
        lofiBus = warmFilter;

        // Drum & vinyl noise buffer (2 seconds of subtle dusty tape noise + occasional warm crackles)
        const sampleRate = context.sampleRate;
        noise = context.createBuffer(1, sampleRate * 0.25, sampleRate);
        const drumData = noise.getChannelData(0);
        for (let i = 0; i < drumData.length; i += 1) drumData[i] = Math.random() * 2 - 1;

        const vinylBuf = context.createBuffer(1, sampleRate * 3, sampleRate);
        const vData = vinylBuf.getChannelData(0);
        for (let i = 0; i < vData.length; i += 1) {
            // Very soft hiss + rare gentle vinyl dust pops
            const pop = Math.random() < 0.00045 ? (Math.random() * 2 - 1) * 0.55 : 0;
            vData[i] = (Math.random() * 2 - 1) * 0.025 + pop;
        }
        const vinylSrc = context.createBufferSource();
        vinylSrc.buffer = vinylBuf;
        vinylSrc.loop = true;
        const vinylBp = context.createBiquadFilter();
        vinylBp.type = 'bandpass';
        vinylBp.frequency.value = 2200;
        vinylBp.Q.value = 0.9;
        const vinylGain = context.createGain();
        vinylGain.gain.value = 0.14;
        vinylSrc.connect(vinylBp).connect(vinylGain).connect(output);
        vinylSrc.start();
        vinylNode = vinylSrc;
    }
    if (context.state === 'suspended') context.resume();
    return true;
}

function tone(from, to, start, length, wave, loud, dest = lofiBus) {
    const source = context.createOscillator();
    const volume = context.createGain();
    source.type = wave;
    source.frequency.setValueAtTime(from, start);
    if (to !== from) source.frequency.exponentialRampToValueAtTime(to, start + length);
    volume.gain.setValueAtTime(0.0005, start);
    volume.gain.linearRampToValueAtTime(loud, start + Math.min(0.014, length * 0.2));
    volume.gain.exponentialRampToValueAtTime(0.0005, start + length);
    source.connect(volume).connect(dest);
    source.start(start);
    source.stop(start + length + 0.02);
}

// Warm Rhodes-style electric piano chord with subtle tape wow/flutter
function rhodesChord(midis, start, length) {
    const wobble = Math.sin(start * 2.1) * 0.003; // Gentle tape pitch drift
    midis.forEach((m, idx) => {
        const freq = hertz(m) * (1 + wobble);
        const t0 = start + idx * 0.016; // Soft human strum stagger
        const osc = context.createOscillator();
        const overtone = context.createOscillator();
        const gain = context.createGain();
        const bellGain = context.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 2, t0);

        gain.gain.setValueAtTime(0.0005, t0);
        gain.gain.linearRampToValueAtTime(0.075, t0 + 0.028);
        gain.gain.exponentialRampToValueAtTime(0.018, t0 + length * 0.65);
        gain.gain.exponentialRampToValueAtTime(0.0005, t0 + length);

        bellGain.gain.setValueAtTime(0.0005, t0);
        bellGain.gain.linearRampToValueAtTime(0.022, t0 + 0.012);
        bellGain.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.28);

        osc.connect(gain).connect(lofiBus);
        overtone.connect(bellGain).connect(lofiBus);
        osc.start(t0);
        overtone.start(t0);
        osc.stop(t0 + length + 0.03);
        overtone.stop(t0 + 0.32);
    });
}

// Mellow dreamy pluck melody
function lofiLead(noteMidi, start, length) {
    const wobble = Math.sin(start * 3.1) * 0.0028;
    const f = hertz(noteMidi) * (1 + wobble);
    tone(f, f * 0.998, start, length, 'sine', 0.095, lofiBus);
    tone(f, f, start, length * 0.65, 'triangle', 0.035, lofiBus);
}

function drumNoise(start, length, loud, filterType, freq, q = 1) {
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const volume = context.createGain();
    source.buffer = noise;
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    volume.gain.setValueAtTime(loud, start);
    volume.gain.exponentialRampToValueAtTime(0.0005, start + length);
    source.connect(filter).connect(volume).connect(lofiBus);
    source.start(start);
    source.stop(start + length + 0.02);
}

export function sound(name) {
    const notes = SOUNDS[name];
    if (!notes || !ready()) return;
    const now = context.currentTime;
    if (now - (lastTime[name] ?? -1) < 0.05) return;
    lastTime[name] = now;
    notes.forEach(([from, to, start, length, wave = 'triangle']) => tone(from, to, now + start, length, wave, 0.14, output));
}

/* Lo-Fi Beats Engine ------------------------------------------------------- */
// Warm jazz-hop progressions (each chord is an array of MIDI note names).
const CHORDS = {
    Fmaj7: ['F3', 'A3', 'C4', 'E4'],
    Em7: ['E3', 'G3', 'B3', 'D4'],
    Dm9: ['D3', 'F3', 'A3', 'C4', 'E4'],
    Cmaj7: ['C3', 'E3', 'G3', 'B3'],
    Am9: ['A2', 'C3', 'E3', 'G3', 'B3'],
    G13: ['G2', 'F3', 'B3', 'E4'],
    G6: ['G2', 'B3', 'D4', 'E4'],
    A7: ['A2', 'G3', 'C#4', 'E4'],
    E7: ['E3', 'G#3', 'B3', 'D4'],
};

const TUNES = {
    hall: {
        tempo: 78,
        chords: ['Fmaj7', 'Em7', 'Dm9', 'Cmaj7', 'Fmaj7', 'Em7', 'Dm9', 'G13'],
        kick: '1000000100100000',
        snare: '0000100000001000',
        hat: '1010101010101011',
        lead: 'E5 - - D5 C5 - - - | B4 - - A4 G4 - - - | A4 - C5 - E5 - D5 - | C5 - - - - - - - | A5 - - G5 E5 - - - | D5 - - C5 B4 - - - | C5 - E5 - G5 - F5 - | E5 - - D5 - - - -',
    },
    groove: {
        tempo: 86,
        chords: ['Dm9', 'G13', 'Cmaj7', 'A7', 'Dm9', 'G13', 'Cmaj7', 'Am9'],
        kick: '1000001000100100',
        snare: '0000100000001001',
        hat: '1011101010111010',
        lead: 'F5 - E5 - C5 - A4 - | B4 - D5 - F5 - E5 - | E5 - - C5 G4 - B4 - | C#5 - - E5 G5 - - - | F5 - A5 - G5 - E5 - | D5 - B4 - G4 - A4 - | B4 - C5 - E5 - G5 - | E5 - - - - - - -',
    },
    dreamy: {
        tempo: 82,
        chords: ['Am9', 'Fmaj7', 'Dm9', 'Em7', 'Am9', 'Fmaj7', 'Dm9', 'E7'],
        kick: '1000000000100010',
        snare: '0000100000001000',
        hat: '1010101110101010',
        lead: 'C5 - E5 - B5 - A5 - | A5 - - G5 E5 - - - | F5 - E5 - D5 - C5 - | B4 - - - G4 - - - | C5 - E5 - G5 - E5 - | A5 - - E5 C5 - - - | D5 - F5 - A5 - F5 - | G#5 - - E5 - - - -',
    },
};

const STYLE = {
    hall: ['hall', 0, 1],
    pacman: ['groove', 0, 1],
    tetris: ['dreamy', 0, 1],
    pinball: ['groove', 2, 1.05],
};

const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (name) => NAMES[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0);
const midi = (note) => pitch(note) + 12 * (Number(note.at(-1)) + 1);
const hertz = (key) => 440 * 2 ** ((key - 69) / 12);

let tune = 'hall';
let step = 0;
let next = 0;

function playStep(at, length) {
    const [name, shift] = STYLE[tune] || STYLE.hall;
    const track = TUNES[name];
    const bar = Math.floor(step / 16) % 8;
    const sixteenth = step % 16;

    // Classic lo-fi swing: delay odd 16th notes slightly for a laid-back pocket
    const swungAt = at + (sixteenth % 2 === 1 ? length * 0.22 : 0);

    const chordName = track.chords[bar];
    const chordMidis = CHORDS[chordName].map((n) => midi(n) + shift);

    // 1. Warm Rhodes chord on downbeat (and gentle anticipation on beat 3.5 every other bar)
    if (sixteenth === 0) {
        rhodesChord(chordMidis, swungAt, length * 13);
        // Deep rounded sub-bass on root
        const bassMidi = chordMidis[0] - 12;
        tone(hertz(bassMidi), hertz(bassMidi), swungAt, length * 7.5, 'sine', 0.28, lofiBus);
    } else if (sixteenth === 10 && bar % 2 === 1) {
        rhodesChord(chordMidis, swungAt, length * 5.5);
        const bassMidi = chordMidis[0] - 12;
        tone(hertz(bassMidi), hertz(bassMidi), swungAt, length * 4.5, 'sine', 0.22, lofiBus);
    }

    // 2. Dreamy mellow lead melody on eighth notes
    if (sixteenth % 2 === 0) {
        const note = track.lead.split(' | ')[bar].split(' ')[sixteenth / 2];
        if (note && note !== '-') {
            lofiLead(midi(note) + shift, swungAt, length * 3.8);
        }
    }

    // 3. Soft thumpy Lo-Fi kick
    if (track.kick[sixteenth] === '1') {
        tone(108, 44, swungAt, 0.14, 'sine', 0.36, output);
    }

    // 4. Dusty rimshot / muffled snare on beats 2 & 4
    if (track.snare[sixteenth] === '1') {
        const soft = sixteenth === 15 ? 0.45 : 1;
        tone(185, 115, swungAt, 0.065, 'triangle', 0.12 * soft, lofiBus);
        drumNoise(swungAt, 0.11, 0.14 * soft, 'bandpass', 1250, 0.8);
    }

    // 5. Soft brushed hi-hat with subtle human velocity variation
    if (track.hat[sixteenth] === '1') {
        const vel = sixteenth % 4 === 0 ? 0.055 : 0.032;
        drumNoise(swungAt, 0.04, vel, 'highpass', 4800, 0.7);
    }
}

export function setTune(game) {
    if (tune === (game || 'hall')) return;
    tune = game || 'hall';
    step = 0;
}

function schedule() {
    if (!ready() || context.state !== 'running') return;
    const [name, , speed] = STYLE[tune] || STYLE.hall;
    const length = 15 / (TUNES[name].tempo * speed * (window.Arcade.left('slow') ? 0.65 : 1));
    if (next < context.currentTime) next = context.currentTime + 0.05;
    while (next < context.currentTime + 0.25) {
        playStep(next, length);
        next += length;
        step += 1;
    }
}

export function startSound() {
    const buttons = document.querySelectorAll('[data-sound]');
    const render = () => buttons.forEach((button) => button.setAttribute('aria-pressed', String(on)));
    buttons.forEach((button) => button.addEventListener('click', () => {
        on = !on;
        try {
            localStorage.setItem(KEY, on ? 'on' : 'off');
        } catch (_) {
            // Storage blocked
        }
        if (!on) context?.suspend();
        render();
        sound('coin');
    }));
    render();
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) context?.suspend();
    });
    window.addEventListener('arcade:moment', ({ detail }) => sound(detail));
    setInterval(schedule, 70);
}
