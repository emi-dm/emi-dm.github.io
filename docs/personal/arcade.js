// The arcade: opens the machines, pays tokens and swaps them for prizes at the stand.
// Everything is stored in this browser only. The mascot reads the same data to know what to wear.
import { startCabinets } from './cabinets.js';
import { clankyLine } from './clanky.js';
import { drawPrize } from './pixel-art.js';
import { setTune, sound, startSound } from './sound.js';

const KEY = 'arcade';
const WELCOME = 15;
// On top of the tokens for points
// `clankyWin`: once a day, when Clanky reaches the end of a machine that has one
const BONUS = { daily: 10, first: 10, record: 5, clanky: 5, clankyWin: 5 };
// Points needed for each token, paid during the game. They come from measuring Clanky's points
// per minute: the action games give some sixteen tokens. Tetris, sqli and proxy give him more, because people play them more slowly.
const RATE = { patchman: 90, sqli: 11, invaders: 90, tetris: 120, proxy: 13, yolo: 10 };
// Prizes with the same slot replace each other. Their icons, and how Emi and Clanky wear them, are in pixel-art.js.
const PRIZES = {
    coffee: { cost: 5, slot: 'hand', en: 'Endless coffee', es: 'Café infinito' },
    bowtie: { cost: 10, slot: 'neck', en: 'Bow tie', es: 'Pajarita' },
    headphones: { cost: 12, slot: 'head', en: 'Focus headphones', es: 'Cascos de concentración' },
    balloon: { cost: 15, slot: 'hand', en: 'Deploy day balloon', es: 'Globo de deploy' },
    monocle: { cost: 15, slot: 'eye', en: 'Code review monocle', es: 'Monóculo de code review' },
    shades: { cost: 20, slot: 'eye', en: 'Pixel shades', es: 'Gafas pixeladas' },
    hoodie: { cost: 22, slot: 'body', en: 'Red team hoodie', es: 'Sudadera red team' },
    propeller: { cost: 25, slot: 'head', en: 'Propeller cap', es: 'Gorra de hélice' },
    wizard: { cost: 30, slot: 'head', en: 'Prompt wizard hat', es: 'Gorro de mago del prompt' },
    labcoat: { cost: 35, slot: 'body', en: 'Lab coat', es: 'Bata de laboratorio' },
    neon: { cost: 35, slot: 'container', en: 'Pink container', es: 'Contenedor rosa' },
    medal: { cost: 40, slot: 'neck', en: 'Bug bounty medal', es: 'Medalla bug bounty' },
    cat: { cost: 42, slot: 'pet', en: 'Office cat', es: 'Gato de oficina' },
    vr: { cost: 45, slot: 'eye', en: 'VR headset', es: 'Gafas de VR' },
    bigduck: { cost: 50, slot: 'duck', en: 'Giant debug duck', es: 'Patito de debug gigante' },
    cape: { cost: 55, slot: 'back', en: 'Maintainer cape', es: 'Capa de maintainer' },
    gradcap: { cost: 60, slot: 'head', en: 'PhD cap', es: 'Birrete de doctor' },
    lasersword: { cost: 65, slot: 'hand', en: 'Laser sword', es: 'Espada láser' },
    whale: { cost: 70, slot: 'sky', en: 'Flying whale', es: 'Ballena voladora' },
    crown: { cost: 80, slot: 'head', en: 'Zero-day crown', es: 'Corona zero-day' },
    goldbox: { cost: 90, slot: 'container', en: 'Golden container', es: 'Contenedor de oro' },
    jetpack: { cost: 100, slot: 'back', en: 'Jetpack', es: 'Jetpack' },
    matrix: { cost: 137, slot: 'room', en: 'Code rain', es: 'Lluvia de código' },
    // For Clanky, the octopus
    'clanky-glasses': { cost: 8, slot: 'clanky-eye', en: 'Reasoning glasses', es: 'Gafas de razonar' },
    'clanky-headset': { cost: 10, slot: 'clanky-head', en: 'Gamer headset', es: 'Cascos de gamer' },
    'clanky-santa': { cost: 12, slot: 'clanky-head', en: 'Christmas deploy hat', es: 'Gorro de deploy navideño' },
    'clanky-patch': { cost: 14, slot: 'clanky-eye', en: 'Security patch', es: 'Parche de seguridad' },
    'clanky-scarf': { cost: 15, slot: 'clanky-neck', en: 'Cold start scarf', es: 'Bufanda de cold start' },
    'clanky-ninja': { cost: 16, slot: 'clanky-head', en: 'Bug ninja band', es: 'Cinta de ninja de los bugs' },
    'clanky-tie': { cost: 18, slot: 'clanky-neck', en: 'Senior agent tie', es: 'Corbata de agente senior' },
    'clanky-wrench': { cost: 22, slot: 'clanky-hand', en: 'Tool use wrench', es: 'Llave de tool use' },
    'clanky-gloves': { cost: 24, slot: 'clanky-hand', en: 'Gloves to fight the linter', es: 'Guantes para pelear con el linter' },
    'clanky-chef': { cost: 25, slot: 'clanky-head', en: 'Prompt chef hat', es: 'Gorro de chef de prompts' },
    'clanky-float': { cost: 28, slot: 'clanky-waist', en: 'Data lake float', es: 'Flotador para el data lake' },
    'clanky-coffees': { cost: 30, slot: 'clanky-desk', en: 'One coffee per arm', es: 'Un café por brazo' },
    'clanky-laptop': { cost: 32, slot: 'clanky-desk', en: 'Tiny laptop', es: 'Portátil diminuto' },
    'clanky-cape': { cost: 36, slot: 'clanky-back', en: 'Super agent cape', es: 'Capa de superagente' },
    'clanky-pirate': { cost: 38, slot: 'clanky-head', en: 'Pirate hat', es: 'Sombrero pirata' },
    'clanky-viking': { cost: 42, slot: 'clanky-head', en: 'Viking helmet', es: 'Casco vikingo' },
    'clanky-halo': { cost: 45, slot: 'clanky-head', en: 'Alignment halo', es: 'Halo de alineamiento' },
    'clanky-saber': { cost: 48, slot: 'clanky-hand', en: 'Refactoring saber', es: 'Sable de refactorizar' },
    'clanky-skate': { cost: 55, slot: 'clanky-feet', en: 'Continuous deployment skateboard', es: 'Monopatín de deploy continuo' },
    'clanky-brain': { cost: 65, slot: 'clanky-head', en: 'Brain with more parameters', es: 'Cerebro con más parámetros' },
    'clanky-team': { cost: 75, slot: 'clanky-team', en: 'Two subagents', es: 'Dos subagentes' },
    'clanky-terminal': { cost: 80, slot: 'clanky-skin', en: 'Terminal mode Clanky', es: 'Clanky en modo terminal' },
    'clanky-gold': { cost: 90, slot: 'clanky-skin', en: 'Solid gold Clanky', es: 'Clanky de oro' },
    'clanky-rainbow': { cost: 128, slot: 'clanky-skin', en: 'RGB Clanky', es: 'Clanky RGB' },
};
// Boosts work only during a game. Their effects are in boosts.js and in each game.
const BOOSTS = {
    slow: { cost: 2, en: 'Slow motion', es: 'Cámara lenta' },
    shield: { cost: 3, en: 'Shield', es: 'Escudo' },
    double: { cost: 3, en: 'Points x2', es: 'Puntos x2' },
};
// While Clanky plays, he spends one token in this many seconds. His games return
// at most half of what he spent, so that he always runs out in the end. Only his first
// win of the day returns everything, plus a bonus.
const CLANKY_SECONDS = 10;
// Secrets. Each one pays once. The hint does not say how to get it.
const EGG_REWARD = 5;
const EGGS = {
    konami: { en: 'Konami code: party in the arcade!', es: 'Código Konami: ¡fiesta en el salón!' },
    poke: { en: 'Ten pokes: mini Emi files an issue', es: 'Diez toques: mini Emi abre una issue' },
    patchday: { en: 'Patch Tuesday: four bugs, one patch', es: 'Martes de parches: cuatro bugs, un parche' },
    zeroday: { en: '0-day hunter', es: 'Cazador de 0-days' },
    leet: { en: '1337: speaks fluent leet', es: '1337: habla leet con fluidez' },
    bobby: { en: 'Little Bobby Tables: no misses, no hints', es: 'El pequeño Bobby Tables: sin errores ni pistas' },
    zerotrust: { en: 'Zero trust: twelve out of twelve', es: 'Zero trust: doce de doce' },
    friday: { en: 'Friday deploy, and nobody was called', es: 'Deploy de viernes y nadie llamó' },
};
const COPY = {
    en: {
        daily: (n) => `Tokens of the day! +${n}`,
        dailyMore: 'Come back tomorrow for more.',
        pay: { points: 'Points', byClanky: 'From Clanky', first: 'New machine', record: 'New record', clanky: 'You beat Clanky' },
        goal: (n, name) => `${n} more for: ${name}`,
        ready: (n) => `You can already get ${n} ${n === 1 ? 'prize' : 'prizes'}`,
        egg: `Easter egg! +${EGG_REWARD} tokens`,
        eggs: (n, total) => `${n} of ${total} secrets found`,
        slow: 'Ultrathink: more time to think for 8 seconds.',
        shield: 'Sandbox on: it takes the next mistake for you.',
        double: 'Double context: every point counts twice.',
        boost: (name, cost) => `${name}, ${cost} tokens`,
        on: 'on',
        clanky: 'Clanky, play!',
        clankyStop: 'Stop Clanky',
        clankyLeft: (seconds) => `about ${seconds} s left`,
        clankyPrice: '1 token every 10 s',
        dare: (score, name) => `I have scored ${score} points in ${name}. Could you do it?`,
        copied: 'Challenge copied. Paste it wherever you like.',
        clankyHint: `Clanky plays for you and spends 1 token every ${CLANKY_SECONDS} seconds`,
        clankyPlays: 'Clanky is playing. Press any game key to take over.',
        clankyPoor: 'Clanky needs at least 1 token to play.',
        clankyOut: 'Clanky has run out of tokens. Your turn!',
        clankyOver: (n, spent) => (n ? `Clanky spent ${spent} and brings back ${n}.` : 'Clanky brings nothing back. He is sorry.'),
        clankyWon: (n, spent) => `Clanky has won! He spent ${spent} and brings back ${n}: his first win of the day pays more.`,
        earned: (n) => `You won ${n} ${n === 1 ? 'token' : 'tokens'}!`,
        none: 'No points, no tokens. Try again.',
        buy: (cost) => `Get it for ${cost} tokens`,
        missing: (n) => `${n} more ${n === 1 ? 'token' : 'tokens'} needed`,
        wear: 'Put it on',
        remove: 'Take it off',
        bought: (name, who) => `${name}: it is yours. You can already see it on ${who}.`,
        count: (n, total) => `${n} of ${total} prizes`,
    },
    es: {
        daily: (n) => `¡Fichas del día! +${n}`,
        dailyMore: 'Mañana hay más.',
        pay: { points: 'Puntos', byClanky: 'De Clanky', first: 'Máquina nueva', record: 'Récord nuevo', clanky: 'Has ganado a Clanky' },
        goal: (n, name) => `Te ${n === 1 ? 'falta' : 'faltan'} ${n} para: ${name}`,
        ready: (n) => `Ya puedes canjear ${n} ${n === 1 ? 'premio' : 'premios'}`,
        egg: `¡Easter egg! +${EGG_REWARD} fichas`,
        eggs: (n, total) => `${n} de ${total} secretos encontrados`,
        slow: 'Ultrathink: más tiempo para pensar durante 8 segundos.',
        shield: 'Sandbox activado: parará tu próximo error.',
        double: 'Contexto doble: cada punto vale por dos.',
        boost: (name, cost) => `${name}, ${cost} fichas`,
        on: 'activo',
        clanky: '¡Juega, Clanky!',
        clankyStop: 'Parar a Clanky',
        clankyLeft: (seconds) => `quedan unos ${seconds} s`,
        clankyPrice: '1 ficha cada 10 s',
        dare: (score, name) => `He hecho ${score} puntos en ${name}. ¿Tú serías capaz?`,
        copied: 'Reto copiado. Pégalo donde quieras.',
        clankyHint: `Clanky juega por ti y gasta 1 ficha cada ${CLANKY_SECONDS} segundos`,
        clankyPlays: 'Clanky está jugando. Pulsa una tecla del juego para tomar el relevo.',
        clankyPoor: 'Clanky necesita al menos 1 ficha para jugar.',
        clankyOut: 'Clanky se ha quedado sin fichas. ¡Te toca!',
        clankyOver: (n, spent) => (n ? `Clanky ha gastado ${spent} y trae ${n}.` : 'Clanky vuelve con las manos vacías. Lo siente.'),
        clankyWon: (n, spent) => `¡Clanky ha ganado! Ha gastado ${spent} y trae ${n}: su primera victoria del día paga más.`,
        earned: (n) => `¡Has ganado ${n} ${n === 1 ? 'ficha' : 'fichas'}!`,
        none: 'Sin puntos no hay fichas. Inténtalo otra vez.',
        buy: (cost) => `Canjear por ${cost} fichas`,
        missing: (n) => `Te ${n === 1 ? 'falta' : 'faltan'} ${n} ${n === 1 ? 'ficha' : 'fichas'}`,
        wear: 'Ponérselo',
        remove: 'Quitárselo',
        bought: (name, who) => `Ya tienes: ${name}. ${who} lo está estrenando.`,
        count: (n, total) => `${n} de ${total} premios`,
    },
};
const lang = () => (document.documentElement.lang === 'es' ? 'es' : 'en');

// The local date, to give the tokens of the day once
const today = () => new Date().toLocaleDateString('sv');

function load() {
    const empty = { tokens: WELCOME, owned: [], worn: [], eggs: [], marks: {}, played: [], day: today() };
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (!saved || !Number.isFinite(saved.tokens)) return empty;
        const known = (list, all = PRIZES) => (Array.isArray(list) ? list.filter((id) => id in all) : []);
        return { tokens: Math.max(0, Math.floor(saved.tokens)), owned: known(saved.owned), worn: known(saved.worn), eggs: known(saved.eggs, EGGS), marks: Object.fromEntries(Object.keys(RATE).map((id) => [id, Math.max(0, Math.floor(Number(saved.marks?.[id]) || 0))])), played: known(saved.played, RATE), day: String(saved.day || ''), clankyWin: String(saved.clankyWin || '') };
    } catch (_) {
        return empty;
    }
}

const { Arcade } = window;
const clanky = { spent: 0, points: 0, next: 0, clock: 0 };
let data = load();
// Id of the machine on screen, or null in the hall
let playing = null;
// A challenge from a link such as /arcade/#sqli=150
let dare = null;
const hall = document.getElementById('hall');
const counters = document.querySelectorAll('[data-tokens]');
const award = document.getElementById('arcade-award');
const message = document.getElementById('prize-message');
const progress = document.getElementById('prize-progress');
const eggCount = document.getElementById('egg-count');

const announce = () => window.dispatchEvent(new CustomEvent('arcade:prizes', { detail: [...data.worn] }));

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(data));
    } catch (_) {
        // Storage is blocked: tokens last until the page is closed
    }
    render();
}

const coin = document.querySelector('.token-count .coin');

/* Prize stand ------------------------------------------------------------- */
const ownerOf = (id) => (id.startsWith('clanky-') ? 'clanky' : 'emi');
const cards = Object.keys(PRIZES).map((id) => {
    const card = document.createElement('li');
    card.className = 'prize';
    const icon = document.createElement('canvas');
    icon.className = 'prize__icon';
    icon.width = 48;
    icon.height = 48;
    icon.setAttribute('aria-hidden', 'true');
    drawPrize(icon, id);
    const name = document.createElement('h3');
    name.className = 'prize__name';
    name.id = `prize-${id}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'prize__button';
    button.setAttribute('aria-describedby', name.id);
    button.addEventListener('click', () => trade(id));
    card.append(icon, name, button);
    return { id, card, name, button };
});
// One wardrobe on the shelves at a time
const shelves = document.querySelectorAll('[data-shelf]');
const switches = document.querySelectorAll('[data-wardrobe]');
shelves.forEach((shelf) => shelf.append(...cards.filter(({ id }) => ownerOf(id) === shelf.dataset.shelf).map(({ card }) => card)));
switches.forEach((button) => button.addEventListener('click', () => {
    switches.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    shelves.forEach((shelf) => shelf.classList.toggle('is-away', shelf.dataset.shelf !== button.dataset.wardrobe));
}));

function render() {
    const t = COPY[lang()];
    counters.forEach((counter) => {
        counter.textContent = String(data.tokens);
    });
    renderControls();
    renderTalk();
    renderAfter();
    eggCount.textContent = t.eggs(data.eggs.length, Object.keys(EGGS).length);
    progress.textContent = t.count(data.owned.length, cards.length);
    cards.forEach(({ id, card, name, button }) => {
        const { cost } = PRIZES[id];
        const owned = data.owned.includes(id);
        const short = !owned && data.tokens < cost;
        name.textContent = PRIZES[id][lang()];
        card.classList.toggle('is-owned', owned);
        button.classList.toggle('is-secondary', owned);
        button.disabled = short;
        card.classList.toggle('is-worn', data.worn.includes(id));
        const action = data.worn.includes(id) ? t.remove : t.wear;
        if (owned) button.textContent = action;
        else button.replaceChildren(coin.cloneNode(true), String(cost));
        // On screen the price is enough; screen readers get the full sentence
        const buying = short ? t.missing(cost - data.tokens) : t.buy(cost);
        button.setAttribute('aria-label', owned ? action : buying);
        card.title = owned ? '' : buying;
    });
}

function wear(id) {
    data.worn = data.worn.filter((other) => PRIZES[other].slot !== PRIZES[id].slot);
    data.worn.push(id);
}

function trade(id) {
    message.textContent = '';
    if (!data.owned.includes(id)) {
        if (data.tokens < PRIZES[id].cost) return;
        data.tokens -= PRIZES[id].cost;
        data.owned.push(id);
        wear(id);
        message.textContent = COPY[lang()].bought(PRIZES[id][lang()], ownerOf(id) === 'clanky' ? 'Clanky' : 'Mini Emi');
    } else if (data.worn.includes(id)) {
        data.worn = data.worn.filter((other) => other !== id);
    } else {
        wear(id);
    }
    save();
    announce();
}

function announceAward(text, pop) {
    award.textContent = text;
    // Restart the pop animation
    award.classList.remove('is-new');
    void award.offsetWidth;
    award.classList.toggle('is-new', pop);
}

const reward = (score, game) => Math.ceil(score / RATE[game]);

// Coins jump from the score to the counter
function flyCoins(count) {
    const control = current();
    const target = document.querySelector('.machine-bar .token-count');
    if (!control || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = control.score.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    for (let i = 0; i < Math.min(count, 8); i += 1) {
        const piece = coin.cloneNode(true);
        piece.classList.add('flying-coin');
        document.body.append(piece);
        const [x, y] = [to.left + 8 - from.left, to.top + 8 - from.top];
        piece.style.left = `${from.left}px`;
        piece.style.top = `${from.top}px`;
        piece.animate([
            { transform: 'translate(0, 0) scale(0.6)' },
            { transform: `translate(${x * 0.45}px, ${Math.min(0, y) - 50 - i * 9}px) scale(1.15)`, offset: 0.5 },
            { transform: `translate(${x}px, ${y}px) scale(0.8)` },
        ], { duration: 620, delay: i * 70, easing: 'ease-in-out', fill: 'backwards' }).finished.then(() => {
            piece.remove();
            target.classList.remove('is-paid');
            void target.offsetWidth;
            target.classList.add('is-paid');
        });
    }
}

// Tokens arrive while the person plays, not only at the end. Mixed games are settled at the end.
function payLive(control) {
    const score = Number(control.score.textContent) || 0;
    if (control !== current() || Arcade.assisted || !isRunning(control)) return;
    const due = Math.floor(score / RATE[control.id]) - control.paid;
    if (due <= 0) return;
    control.paid += due;
    data.tokens += due;
    flyCoins(due);
    sound('coin');
    save();
}

window.addEventListener('arcade:over', ({ detail: { game, score, story, won } }) => {
    const t = COPY[lang()];
    const best = Number(current()?.best.textContent) || 0;
    const mark = data.marks[game] || 0;
    // Clanky's points and the player's are paid separately
    const byClanky = Arcade.pilot ? score : Math.min(score, clanky.points);
    const control = current();
    const total = reward(score - byClanky, game);
    const mine = Math.max(0, total - control.paid);
    control.paid = total;
    const triumph = Boolean(won && Arcade.pilot && data.clankyWin !== today());
    if (triumph) data.clankyWin = today();
    const his = triumph ? clanky.spent + BONUS.clankyWin : Math.min(Math.floor(clanky.spent / 2), reward(byClanky, game));
    let mood = 'human';
    let gap = 0;
    if (Arcade.pilot) {
        keepMark(game, score);
        gap = Math.abs(best - score);
        mood = !best ? 'first' : score > best ? 'ahead' : 'short';
    } else if (Arcade.assisted) {
        // Finished between both: nobody's record
        mood = '';
    } else if (dare?.game === game) {
        gap = Math.max(0, dare.score - score);
        mood = score > dare.score ? 'dareWon' : 'dareLost';
        if (!gap) gap = 1;
    } else if (!score) {
        mood = 'zero';
    } else if (score >= best) {
        mood = mark && score > mark ? 'beaten' : 'record';
    } else if (mark > score) {
        mood = 'behind';
        gap = mark - score;
    }
    if (mood) say(mood, { score, gap });
    if (mood === 'dareWon') dare = null;
    Arcade.clear();
    const pay = [];
    if (total) pay.push(['points', total]);
    if (his) pay.push(['byClanky', his]);
    if (!Arcade.assisted && score) {
        if (!data.played.includes(game)) {
            data.played.push(game);
            pay.push(['first', BONUS.first]);
        }
        if (control.before && score > control.before) pay.push(['record', BONUS.record]);
        // Only when passing his mark, not on every later game
        if (mark && score > mark && control.before <= mark) pay.push(['clanky', BONUS.clanky]);
    }
    const all = pay.reduce((sum, [, n]) => sum + n, 0);
    const now = all - (total - mine);
    data.tokens += now;
    if (Arcade.pilot || (!total && byClanky)) announceAward((triumph ? t.clankyWon : t.clankyOver)(his, clanky.spent), his > 0);
    else announceAward(all ? t.earned(all) : t.none, all > 0);
    flyCoins(now);
    sound(mood === 'record' || mood === 'beaten' || mood === 'dareWon' ? 'win' : 'over');
    clanky.spent = 0;
    clanky.points = 0;
    last = Arcade.assisted ? null : { game, score, story, pay };
    renderAfter();
    save();
    if (Arcade.pilot) clanky.next = setTimeout(newGame, 3200);
});

// Another tab won or spent tokens
window.addEventListener('storage', (event) => {
    if (event.key !== KEY) return;
    data = load();
    render();
    announce();
});

startCabinets();
startSound();

/* Secrets -------------------------------------------------------------------- */
const toast = document.getElementById('egg-toast');
let toastTimer = 0;

window.addEventListener('arcade:egg', ({ detail: id }) => {
    if (!(id in EGGS) || data.eggs.includes(id)) return;
    data.eggs.push(id);
    data.tokens += EGG_REWARD;
    save();
    sound('win');
    showToast('egg', COPY[lang()].egg, EGGS[id][lang()]);
});

function showToast(icon, title, text) {
    drawPrize(toast.querySelector('canvas'), icon);
    toast.querySelector('strong').textContent = title;
    toast.querySelector('span').textContent = text;
    toast.classList.remove('is-on');
    void toast.offsetWidth;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 4500);
}

const KONAMI = 'arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a'.split(' ');
let typedKeys = [];
window.addEventListener('keydown', (event) => {
    typedKeys = [...typedKeys, event.key.toLowerCase()].slice(-KONAMI.length);
    if (playing || typedKeys.join() !== KONAMI.join()) return;
    window.dispatchEvent(new CustomEvent('arcade:egg', { detail: 'konami' }));
    // The party can be repeated, although it pays only once
    hall.classList.add('is-party');
    setTimeout(() => hall.classList.remove('is-party'), 9000);
});

/* What Clanky says ----------------------------------------------------------- */
const talk = { mood: '', game: '', turn: 0, values: {}, at: 0 };

function renderTalk() {
    const control = current();
    if (control && talk.mood) control.bubble.textContent = clankyLine(lang(), talk.mood, talk.game, talk.turn, talk.values);
}

function say(mood, extra = {}) {
    const control = current();
    if (!control) return;
    const score = Number(control.score.textContent) || 0;
    const best = Number(control.best.textContent) || 0;
    const mark = data.marks[control.id] || 0;
    Object.assign(talk, { mood, game: control.id, turn: talk.turn + 1, at: performance.now() });
    talk.values = { score, best, mark, gap: Math.abs(best - mark), tokens: data.tokens, dare: dare?.score, ...extra };
    renderTalk();
    control.bubble.classList.remove('is-new');
    void control.bubble.offsetWidth;
    control.bubble.classList.add('is-new');
}

// On arriving at a machine he talks about the challenge, or about who leads there
function greet() {
    const { id, best } = current();
    const mark = data.marks[id] || 0;
    const yours = Number(best.textContent) || 0;
    if (dare?.game === id) say('dared');
    else if (mark > yours && yours) say('iLead');
    else if (mark > yours) say('iLead', { best: 0 });
    else if (mark) say('youLead');
    else say('intro');
}

function keepMark(game, score) {
    data.marks[game] = Math.max(data.marks[game] || 0, score);
}

window.addEventListener('arcade:moment', ({ detail }) => {
    if (detail !== 'hurt' && detail !== 'wrong') return;
    // While a person plays he speaks less
    if (!Arcade.pilot && performance.now() - talk.at < 5000) return;
    const mood = Arcade.pilot ? 'mine' : 'yours';
    if (clankyLine(lang(), mood, playing, 0, {})) say(mood);
});
window.addEventListener('arcade:boost', ({ detail }) => {
    sound(detail);
    if (!Arcade.pilot) say('boost');
});
window.addEventListener('arcade:absorb', () => sound('shatter'));

/* After a game: something to read, and a challenge for a friend --------------- */
const SDD = '/blog/2026-02-04-sdd-didactico/';
const SANDBOX = '/blog/2026-12-22-docker-sandboxes-local-development/';
const SECURITY = '/blog/2026-09-02-security-knowledge-code-generation/';
const TOPICS = {
    spec: { href: SDD, en: ['With a good spec, an agent has less to guess.', 'What SDD is'], es: ['Con una buena especificación, el agente adivina menos.', 'Qué es SDD'] },
    network: { href: SANDBOX, en: ['A sandbox also decides where your agent can connect.', 'Docker Sandboxes'], es: ['Un sandbox también decide adónde puede conectarse tu agente.', 'Docker Sandboxes'] },
    cwe: { href: SECURITY, en: ['Does more detail about CWEs give safer code? We study it.', 'Our paper'], es: ['¿Más detalle sobre los CWE da código más seguro? Lo investigamos.', 'Nuestro artículo'] },
};
const TOPIC = { yolo: 'spec', tetris: 'spec', proxy: 'network', patchman: 'cwe', invaders: 'cwe', sqli: 'cwe' };
const after = document.getElementById('arcade-after');
const [afterText, afterLink, afterShare, payList, goalBox, readyLink] = ['.after-topic', '.after-link', 'button', '.payout', '.goal', '.after-ready'].map((name) => after.querySelector(name));
let last = null;

function renderAfter() {
    after.hidden = !last;
    if (!last) return;
    const t = COPY[lang()];
    payList.replaceChildren(...last.pay.map(([kind, n]) => {
        const row = document.createElement('li');
        const amount = document.createElement('b');
        amount.textContent = `+${n}`;
        row.append(t.pay[kind], amount);
        return row;
    }));
    // The next goal, and what is already within reach
    const missing = Object.keys(PRIZES).filter((id) => !data.owned.includes(id)).sort((a, b) => PRIZES[a].cost - PRIZES[b].cost);
    const goal = missing.find((id) => PRIZES[id].cost > data.tokens);
    const ready = missing.filter((id) => PRIZES[id].cost <= data.tokens).length;
    goalBox.hidden = !goal;
    if (goal) {
        goalBox.querySelector('p').textContent = t.goal(PRIZES[goal].cost - data.tokens, PRIZES[goal][lang()]);
        goalBox.querySelector('progress').value = data.tokens / PRIZES[goal].cost;
        drawPrize(goalBox.querySelector('canvas'), goal);
    }
    readyLink.hidden = !ready;
    readyLink.textContent = t.ready(ready);
    const { href, [lang()]: [text, link] } = TOPICS[TOPIC[last.game]];
    afterText.textContent = text;
    afterLink.textContent = link;
    afterLink.href = href;
    afterShare.hidden = !last.score;
}

afterShare.addEventListener('click', async () => {
    const t = COPY[lang()];
    const name = document.getElementById(`${last.game}-title`).textContent;
    const url = `${window.location.origin}/arcade/#${last.game}=${last.score}`;
    const text = `${last.story ? `${last.story[lang()]} ` : ''}${t.dare(last.score, name)}`;
    try {
        if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
            await navigator.share({ text, url });
            return;
        }
        await navigator.clipboard.writeText(`${text} ${url}`);
        announceAward(t.copied, true);
    } catch (error) {
        // Closing the share menu is not an error. Without a clipboard, the link is shown to copy it by hand.
        if (error.name !== 'AbortError') announceAward(url, false);
    }
});

/* Boosts and Clanky at the controls ---------------------------------------- */
const pixelButton = (className) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    return button;
};
const START = { invaders: 'harness-start-btn' };
const SCORE = { invaders: 'harness-score' };
const controls = [...document.querySelectorAll('[data-machine]')].map((machine) => {
    const id = machine.dataset.machine;
    const bar = document.createElement('div');
    bar.className = 'boosts';
    const boosts = Object.keys(BOOSTS).map((kind, i) => {
        const button = pixelButton('boost');
        const label = document.createElement('span');
        const price = document.createElement('b');
        button.dataset.boost = kind;
        const icon = document.createElement('i');
        icon.className = 'boost__icon';
        icon.setAttribute('aria-hidden', 'true');
        button.append(icon, label, price);
        button.addEventListener('click', () => buyBoost(kind));
        button.setAttribute('aria-keyshortcuts', String(i + 1));
        bar.append(button);
        return { kind, button, label, price };
    });
    machine.querySelector('.harness-hud').append(bar);

    const call = pixelButton('clanky-call');
    const art = document.createElement('canvas');
    art.width = 33;
    art.height = 33;
    art.setAttribute('aria-hidden', 'true');
    drawPrize(art, 'clanky');
    const label = document.createElement('span');
    const text = document.createElement('span');
    const cost = document.createElement('small');
    label.append(text, cost);
    call.append(art, label);
    call.addEventListener('click', () => (Arcade.pilot ? stopClanky() : startClanky()));
    // Not announced to screen readers: he never stops talking
    const bubble = document.createElement('p');
    bubble.className = 'clanky-says';
    machine.querySelector('.machine__deck').append(call, bubble);

    const overlay = machine.querySelector('.harness-overlay');
    if (overlay) new MutationObserver(renderControls).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
    return { id, machine, overlay, boosts, call, text, cost, bubble, start: document.getElementById(START[id] || `${id}-start-btn`), paid: 0, before: 0, score: document.getElementById(SCORE[id] || `${id}-score`), best: document.getElementById(id === 'invaders' ? 'harness-best' : `${id}-best`) };
});
controls.forEach((control) => new MutationObserver(() => payLive(control)).observe(control.score, { childList: true, characterData: true, subtree: true }));
const current = () => controls.find(({ id }) => id === playing);

// A game is on when its start screen is gone. The games without one are always on until they end.
function isRunning({ overlay, start }) {
    return overlay ? overlay.hidden : start.hidden;
}

function renderControls() {
    const control = current();
    if (!control) return;
    const t = COPY[lang()];
    const running = isRunning(control);
    control.boosts.forEach(({ kind, button, label, price }) => {
        const left = Arcade.left(kind);
        const { cost } = BOOSTS[kind];
        label.textContent = BOOSTS[kind][lang()];
        if (!left) price.replaceChildren(coin.cloneNode(true), String(cost));
        else price.textContent = kind === 'shield' ? t.on : `${Math.ceil(left / 1000)} s`;
        button.disabled = !running || Boolean(left) || data.tokens < cost;
        button.classList.toggle('is-on', Boolean(left));
        // The time that remains empties the button; the shield stays full until the hit
        button.style.setProperty('--left', Arcade.share(kind));
        button.classList.toggle('is-ending', kind !== 'shield' && left > 0 && left < 2500);
        button.setAttribute('aria-label', t.boost(BOOSTS[kind][lang()], cost));
        button.title = t[kind];
        control.machine.classList.toggle(`has-${kind}`, Boolean(left));
    });
    const busy = Arcade.pilot === control.id;
    control.text.textContent = busy ? t.clankyStop : t.clanky;
    control.cost.textContent = busy ? t.clankyLeft(Math.max(0, Math.ceil(data.tokens * CLANKY_SECONDS - clanky.clock))) : t.clankyPrice;
    control.call.title = t.clankyHint;
    control.call.classList.toggle('is-on', busy);
}

// Back to the game, or its keys would go to the button
const focusGame = () => current()?.machine.querySelector('.harness-stage canvas')?.focus({ preventScroll: true });

function buyBoost(kind) {
    const control = current();
    if (!control || !isRunning(control) || Arcade.left(kind) || data.tokens < BOOSTS[kind].cost) return;
    data.tokens -= BOOSTS[kind].cost;
    Arcade.use(kind);
    announceAward(COPY[lang()][kind], true);
    save();
    focusGame();
}

function newGame() {
    Arcade.clear();
    current()?.start.click();
}

function startClanky() {
    if (data.tokens < 1) {
        announceAward(COPY[lang()].clankyPoor, false);
        say('poor');
        return;
    }
    const control = current();
    Arcade.pilot = control.id;
    Arcade.assisted = true;
    clanky.clock = 0;
    if (!isRunning(control)) newGame();
    else focusGame();
    last = null;
    renderAfter();
    announceAward(COPY[lang()].clankyPlays, false);
    clanky.passed = false;
    say('plan');
    renderControls();
}

function stopClanky(text = '') {
    if (!Arcade.pilot) return;
    clearTimeout(clanky.next);
    clanky.points = Number(current()?.score.textContent) || 0;
    keepMark(Arcade.pilot, clanky.points);
    save();
    Arcade.pilot = null;
    window.dispatchEvent(new CustomEvent('arcade:pilot'));
    announceAward(text, Boolean(text));
    say(text ? 'out' : 'taken');
    renderControls();
}

// The clock of the boosts, and the tokens that Clanky burns while he plays
setInterval(() => {
    if (!playing || document.hidden) return;
    if (Arcade.pilot && isRunning(current())) {
        clanky.clock += 0.25;
        if (clanky.clock >= CLANKY_SECONDS) {
            clanky.clock = 0;
            clanky.spent += 1;
            data.tokens = Math.max(0, data.tokens - 1);
            save();
            if (data.tokens === 2) say('low');
            if (!data.tokens) stopClanky(COPY[lang()].clankyOut);
        }
    }
    if (Arcade.pilot && !clanky.passed && isRunning(current())) {
        const { score, best } = current();
        clanky.passed = Number(best.textContent) > 0 && Number(score.textContent) > Number(best.textContent);
        if (clanky.passed) say('pass');
    }
    renderControls();
}, 250);

controls.forEach((control) => {
    const { machine, start } = control;
    // Whoever touches the game takes over from Clanky. His own clicks are not trusted events.
    machine.addEventListener('pointerdown', (event) => {
        if (event.isTrusted && !event.target.closest('.boosts, .clanky-call')) stopClanky();
    }, true);
    start.addEventListener('click', () => {
        Arcade.clear();
        clanky.spent = 0;
        clanky.points = 0;
        Arcade.assisted = Boolean(Arcade.pilot);
        clanky.passed = false;
        control.paid = 0;
        control.before = Number(control.best.textContent) || 0;
        last = null;
        renderAfter();
    }, true);
});
window.addEventListener('keydown', (event) => {
    if (!playing || event.ctrlKey || event.metaKey || event.altKey) return;
    // In a text box, the numbers are text and not boosts
    if (event.target.closest?.('input')) {
        if (Arcade.pilot) stopClanky();
        return;
    }
    const kind = Object.keys(BOOSTS)[Number(event.key) - 1];
    if (kind) buyBoost(kind);
    else if (Arcade.pilot && !event.target.closest('button, a') && (event.key === ' ' || event.key.toLowerCase() in DIRECTIONS)) stopClanky();
}, true);

/* Machines ----------------------------------------------------------------- */
// The address decides what is on screen: /arcade/ is the hall, /arcade/#sqli is that machine
const machines = document.querySelectorAll('[data-machine]');

function show() {
    const [, name, points] = window.location.hash.match(/^#([\w-]*)(?:=(\d{1,7}))?$/) || [];
    const id = name || '';
    const machine = [...machines].find((item) => item.dataset.machine === id);
    // Links to other parts of the page do not switch the machine off
    if (!machine && window.location.hash.length > 1 && id !== 'hall') return;
    if (machine && Number(points)) dare = { game: id, score: Number(points) };
    const before = playing;
    if ((machine ? id : null) === before) return;
    stopClanky();
    Arcade.clear();
    playing = machine ? id : null;
    last = null;
    renderAfter();
    if (playing) {
        current().before = Number(current().best.textContent) || 0;
        greet();
    }
    setTune(playing);
    award.textContent = '';
    hall.classList.toggle('is-playing', Boolean(machine));
    machines.forEach((item) => {
        item.hidden = item !== machine;
    });
    // The other games stop, and this one measures its screen
    window.dispatchEvent(new CustomEvent('arcade:focus', { detail: playing }));
    if (machine) {
        const start = machine.querySelector('.harness-overlay:not([hidden]) button');
        (start || machine).focus({ preventScroll: true });
        document.getElementById('machine-area').scrollIntoView({ behavior: 'instant', block: 'start' });
    } else {
        hall.scrollIntoView({ behavior: 'instant', block: 'start' });
        document.querySelector(`.cabinet[href="#${before}"]`)?.focus({ preventScroll: true });
    }
}
window.addEventListener('hashchange', show);

// The joystick follows the arrow keys and the buttons of the machine
const tilt = (x, y) => machines.forEach((item) => {
    item.style.setProperty('--tilt-x', x);
    item.style.setProperty('--tilt-y', y);
});
const DIRECTIONS = {
    arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
};
window.addEventListener('keydown', (event) => {
    const direction = playing && !event.target.closest?.('input') && DIRECTIONS[event.key.toLowerCase()];
    if (direction) tilt(...direction);
});
window.addEventListener('keyup', () => tilt(0, 0));

new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
render();
show();
renderControls();
if (data.day !== today()) {
    data.day = today();
    data.tokens += BONUS.daily;
    save();
    showToast('coin', COPY[lang()].daily(BONUS.daily), COPY[lang()].dailyMore);
} else {
    // A new visitor keeps the date of the first visit
    save();
}
