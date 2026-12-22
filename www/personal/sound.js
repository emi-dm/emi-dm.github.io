// 8-bit music and sounds made in the browser, without files. Browsers allow them only after
// the first click or key, so nothing sounds on arrival. The visitor's choice is saved.
const KEY = 'arcade_sound';
// Each sound is a list of notes: frequency, final frequency, start and length in seconds, and wave
const SOUNDS = {
    coin: [[988, 988, 0, 0.06], [1319, 1319, 0.06, 0.12]],
    hit: [[520, 180, 0, 0.09]],
    hurt: [[320, 60, 0, 0.35, 'sawtooth']],
    power: [[392, 392, 0, 0.07], [523, 523, 0.07, 0.07], [659, 659, 0.14, 0.07], [784, 784, 0.21, 0.14]],
    drop: [[150, 80, 0, 0.07, 'triangle']],
    line: [[523, 523, 0, 0.07], [784, 784, 0.07, 0.07], [1047, 1047, 0.14, 0.16]],
    flip: [[620, 760, 0, 0.05, 'triangle']],
    right: [[660, 660, 0, 0.07], [880, 880, 0.07, 0.12]],
    wrong: [[220, 220, 0, 0.1], [165, 165, 0.12, 0.2]],
    slow: [[880, 110, 0, 0.7, 'sine'], [660, 82, 0.06, 0.8, 'triangle']],
    shield: [[180, 720, 0, 0.35, 'triangle'], [1440, 1440, 0.28, 0.4, 'sine'], [2160, 2160, 0.32, 0.3, 'sine']],
    double: [[110, 440, 0, 0.3, 'sawtooth'], [659, 659, 0.3, 0.08], [988, 988, 0.38, 0.2]],
    shatter: [[2600, 1900, 0, 0.12, 'triangle'], [3300, 2100, 0.03, 0.16, 'triangle'], [1700, 900, 0.07, 0.22, 'triangle'], [140, 50, 0, 0.25, 'sawtooth']],
    ship: [[300, 1200, 0, 0.4, 'triangle']],
    boom: [[200, 30, 0, 0.7, 'sawtooth'], [90, 25, 0.05, 0.8, 'square']],
    over: [[392, 392, 0, 0.14], [330, 330, 0.15, 0.14], [262, 262, 0.3, 0.3]],
    win: [[523, 523, 0, 0.1], [659, 659, 0.11, 0.1], [784, 784, 0.22, 0.1], [1047, 1047, 0.33, 0.3]],
};
let on = true;
try {
    on = localStorage.getItem(KEY) !== 'off';
} catch (_) {
    // Storage is blocked: the choice lasts until the page is closed
}
const lastTime = {};
let context = null;
let output = null;
let noise = null;

function ready() {
    if (!on || document.hidden) return false;
    if (!context) {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
        context = new AudioContext();
        // Keeps music and effects together from distorting
        output = context.createDynamicsCompressor();
        const volume = context.createGain();
        volume.gain.value = 0.6;
        output.connect(volume).connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate * 0.2, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (context.state === 'suspended') context.resume();
    return true;
}

function tone(from, to, start, length, wave, loud) {
    const source = context.createOscillator();
    const volume = context.createGain();
    source.type = wave;
    source.frequency.setValueAtTime(from, start);
    if (to !== from) source.frequency.exponentialRampToValueAtTime(to, start + length);
    volume.gain.setValueAtTime(loud, start);
    volume.gain.exponentialRampToValueAtTime(0.0005, start + length);
    source.connect(volume).connect(output);
    source.start(start);
    source.stop(start + length);
}

export function sound(name) {
    const notes = SOUNDS[name];
    if (!notes || !ready()) return;
    const now = context.currentTime;
    // The same sound many times in a row is only noise
    if (now - (lastTime[name] ?? -1) < 0.05) return;
    lastTime[name] = now;
    notes.forEach(([from, to, start, length, wave = 'square']) => tone(from, to, now + start, length, wave, 0.17));
}

/* Music ---------------------------------------------------------------------- */
// Eight bars in a loop. The melody has one note per eighth and `-` is a rest; the bass,
// the arpeggio and the drums come from the chord of each bar.
const TUNES = {
    hall: {
        tempo: 104,
        chords: 'C Am F G C Am Dm G',
        lead: 'E5 - G5 - E5 D5 C5 - | A4 - C5 - E5 - D5 C5 | F5 - A5 - G5 F5 E5 - | D5 - - B4 D5 - G5 - | E5 - G5 - C6 - G5 E5 | E5 - C5 - A4 - B4 C5 | D5 - F5 - A5 - F5 D5 | D5 - B4 - G4 - - -',
    },
    action: {
        tempo: 142,
        chords: 'Am F C G Dm Am E Am',
        lead: 'A4 - C5 E5 - D5 C5 B4 | A4 - F4 A4 C5 - A4 - | G4 - C5 E5 - D5 C5 E5 | D5 - B4 G4 - A4 B4 - | D5 - F5 A5 - G5 F5 E5 | E5 - C5 A4 - B4 C5 - | B4 - E5 G#5 - F#5 E5 - | A5 - E5 C5 A4 - - -',
    },
    calm: {
        tempo: 92,
        chords: 'Dm G C Am Dm G C C',
        lead: 'F5 - - - D5 - - - | B4 - - D5 - - G4 - | E5 - - - G5 - E5 - | C5 - - - A4 - - - | D5 - F5 - A5 - - - | G5 - - F5 - - D5 - | E5 - - - C5 - - - | - - - - - - - -',
    },
};
// Each machine plays its tune in its own key and at its own speed: semitones and tempo
const STYLE = {
    patchman: ['action', 0, 1], invaders: ['action', -4, 0.92], tetris: ['action', 5, 1],
    sqli: ['calm', 0, 1.12], proxy: ['calm', 2, 1.08], yolo: ['calm', -3, 1.2],
};
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (name) => NAMES[name[0]] + (name[1] === '#' ? 1 : 0);
const midi = (note) => pitch(note) + 12 * (Number(note.at(-1)) + 1);
const hertz = (key) => 440 * 2 ** ((key - 69) / 12);
let tune = 'hall';
let step = 0;
let next = 0;

function drum(start, length, loud) {
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = noise;
    volume.gain.setValueAtTime(loud, start);
    volume.gain.exponentialRampToValueAtTime(0.0005, start + length);
    source.connect(volume).connect(output);
    source.start(start);
    source.stop(start + length);
}

function playStep(at, length) {
    const [name, shift] = STYLE[tune] || ['hall', 0, 1];
    const { chords, lead } = TUNES[name];
    const bar = Math.floor(step / 16) % 8;
    const sixteenth = step % 16;
    const chord = chords.split(' ')[bar];
    const root = pitch(chord) + shift;
    const third = chord.endsWith('m') ? 3 : 4;
    if (sixteenth % 2 === 0) {
        const note = lead.split(' | ')[bar].split(' ')[sixteenth / 2];
        if (note !== '-') tone(hertz(midi(note) + shift), hertz(midi(note) + shift), at, length * 3.4, 'square', 0.085);
        const low = hertz(36 + root + (sixteenth % 8 === 4 ? 12 : 0));
        tone(low, low, at, length * 1.9, 'triangle', 0.26);
    }
    const arpeggio = hertz(60 + root + [0, third, 7, 12][sixteenth % 4]);
    tone(arpeggio, arpeggio, at, length * 0.9, 'square', name === 'calm' ? 0.018 : 0.028);
    if (name === 'calm' ? sixteenth === 0 : sixteenth % 8 === 0) tone(150, 45, at, 0.12, 'sine', 0.4);
    if (name !== 'calm' && sixteenth % 8 === 4) drum(at, 0.12, 0.13);
    if (sixteenth % 4 === 2) drum(at, 0.03, 0.06);
}

export function setTune(game) {
    if (tune === (game || 'hall')) return;
    tune = game || 'hall';
    step = 0;
}

function schedule() {
    if (!ready() || context.state !== 'running') return;
    const [name, , speed] = STYLE[tune] || ['hall', 0, 1];
    // In slow motion the music slows down too
    const length = 15 / (TUNES[name].tempo * speed * (window.Arcade.left('slow') ? 0.6 : 1));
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
            // Not saved, but it works for now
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
