// 8-bit sounds made in the browser, without files. They are off until the visitor turns them on.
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
    ship: [[300, 1200, 0, 0.4, 'triangle']],
    boom: [[200, 30, 0, 0.7, 'sawtooth'], [90, 25, 0.05, 0.8, 'square']],
    over: [[392, 392, 0, 0.14], [330, 330, 0.15, 0.14], [262, 262, 0.3, 0.3]],
    win: [[523, 523, 0, 0.1], [659, 659, 0.11, 0.1], [784, 784, 0.22, 0.1], [1047, 1047, 0.33, 0.3]],
};
let context = null;
let on = false;
try {
    on = localStorage.getItem(KEY) === 'on';
} catch (_) {
    // Storage is blocked: the choice lasts until the page is closed
}
const lastTime = {};

export function sound(name) {
    const notes = SOUNDS[name];
    if (!on || !notes || document.hidden) return;
    // The browser allows sound only after the first click or key
    if (!context) {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    const now = context.currentTime;
    // The same sound many times in a row is only noise
    if (now - (lastTime[name] ?? -1) < 0.05) return;
    lastTime[name] = now;
    notes.forEach(([from, to, start, length, wave = 'square']) => {
        const tone = context.createOscillator();
        const volume = context.createGain();
        tone.type = wave;
        tone.frequency.setValueAtTime(from, now + start);
        tone.frequency.exponentialRampToValueAtTime(to, now + start + length);
        volume.gain.setValueAtTime(0.05, now + start);
        volume.gain.exponentialRampToValueAtTime(0.0005, now + start + length);
        tone.connect(volume).connect(context.destination);
        tone.start(now + start);
        tone.stop(now + start + length);
    });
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
        render();
        sound('coin');
    }));
    render();
    window.addEventListener('arcade:moment', ({ detail }) => sound(detail));
}
