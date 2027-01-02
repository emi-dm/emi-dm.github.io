// Blood against JavaScript, on the reader's own machine.
import { newSwarm, paintCover, stepSwarm } from './twins.js';

const PARTICLES = 20000;
const WIDTH = 1200;
const HEIGHT = 600;
const TITLE = 'i put blood in my website';
const ROUNDS = 90;
const WARM_UP = 30;

async function open(path) {
    const { instance } = await WebAssembly.instantiate(await (await fetch(path)).arrayBuffer(), {});
    instance.exports.__wasm_call_ctors?.();
    return instance.exports;
}

const median = (list) => list.sort((a, b) => a - b)[list.length >> 1];

/** Alternates both versions, so heat and other tabs affect them alike. Batches beat the coarse clock of browsers. */
async function duel(blood, js, batch) {
    const times = { blood: [], js: [] };
    for (let round = 0; round < ROUNDS + WARM_UP; round++) {
        for (const [name, run] of round % 2 ? [['js', js], ['blood', blood]] : [['blood', blood], ['js', js]]) {
            const start = performance.now();
            for (let i = 0; i < batch; i++) run();
            if (round >= WARM_UP) times[name].push((performance.now() - start) / batch);
        }
        if (round % 6 === 5) await new Promise((resolve) => setTimeout(resolve));
    }
    return { blood: median(times.blood), js: median(times.js) };
}

export async function bench(onResult) {
    const [name, covers] = await Promise.all([open('/personal/hero-name/name.wasm'), open('/personal/covers/covers.wasm')]);

    const points = Float32Array.from({ length: PARTICLES * 2 }, (_, i) => (i % 2 ? (i * 31) % 300 : (i * 17) % 1100));
    const pointer = name.blood_alloc(points.byteLength, 16) >>> 0;
    new Float32Array(name.memory.buffer, pointer, points.length).set(points);
    const swarm = name.name_open(pointer, points.length);
    const out = name.blood_alloc(PARTICLES * 12, 16) >>> 0;
    const twin = newSwarm(points);
    const twinOut = new Float32Array(PARTICLES * 3);
    onResult('particles', await duel(
        () => name.name_step(swarm, 1 / 60, 500, 150, 900, out, PARTICLES * 3),
        () => stepSwarm(twin, 1 / 60, 500, 150, 900, twinOut),
        4,
    ));

    const title = new TextEncoder().encode(TITLE);
    const text = covers.blood_alloc(title.length, 16) >>> 0;
    new Uint8Array(covers.memory.buffer, text, title.length).set(title);
    const cover = covers.cover_open(text, title.length, WIDTH, HEIGHT, 0);
    const image = covers.blood_alloc(WIDTH * HEIGHT * 4, 16) >>> 0;
    const twinImage = new Uint32Array(WIDTH * HEIGHT);
    onResult('cover', await duel(
        () => {
            covers.cover_settle(cover); // Marks every tile as changed
            covers.cover_paint(cover, image, WIDTH * HEIGHT);
        },
        () => paintCover(title, WIDTH, HEIGHT, twinImage),
        1,
    ));
}
