// Pixel art: the drawing helpers, the icon of every prize, and the scene with mini Emi and Clanky.
// mascot.js moves the scene. Emi's own coordinates start at the top left corner of his hair.
// One letter per color; a dot leaves the pixel empty
const INK = {
    H: '#2f1c18', h: '#6b4332', S: '#eeb68a', s: '#cf8d62', b: '#1c100e', B: '#7a4f3a', M: '#c4604f', E: '#3b1f16',
    W: '#ffffff', N: '#aab4c8', T: '#262a42', t: '#424a70', J: '#3f66b5', j: '#2c4a8a', K: '#0a1228', k: '#2b3654',
    Y: '#ffd23f', y: '#d99a12', O: '#ff8354', R: '#ef4b4b', r: '#a82a3a', P: '#ff4fa3', p: '#b0206a',
    V: '#8a63ff', v: '#5f38d6', C: '#5ff2ea', c: '#19a9c9', G: '#41d6a4', g: '#148a63', L: '#2f78ff', l: '#1450c4',
    D: '#a9c0e6', d: '#5b7fc4', I: '#f3ead3', i: '#cfc3a3',
    m: '#4b2c21', A: '#573626', F: '#fbd3ae', x: '#c9552f', X: '#ffab86',
};

const DUCK = [
    '...YYY...',
    '..YYYYY..',
    '..YYYKYOO',
    '..YYYYYO.',
    'Y.YYYYY..',
    'YYYYYYYY.',
    'YYYyyYYY.',
    '.YYYYYY..',
];

const CAT = [
    'O...O.......',
    'OO.OO......O',
    'OOOOO......O',
    'OKOKO.....OO',
    'OOPOO....OO.',
    '.OOOOOOOOO..',
    '.OIOyOyOOO..',
    '.OOOOOOOOO..',
    '.OO.....OO..',
    '.II.....II..',
];

const WHALE = [
    '....C.C.......',
    '.....C........',
    '...LLLLL....LL',
    '..LLLLLLL..LL.',
    '.LLLLLLLLLLLL.',
    '.LKLLLLLLLLL..',
    '.LLLLLLLLLL...',
    '..WWWWWLLL....',
];

const WIZARD = [
    '............VV.......',
    '..........VVVv.......',
    '.........VVVv........',
    '........VVVVv........',
    '........VYVVvv.......',
    '.......VVVVVVv.......',
    '.......VVVVYVvv......',
    '......VVVVVVVVv......',
    '......VVYVVVVVvv.....',
    '.....YYYYYYYYYyyy....',
    '..VVVVVVVVVVVVVVvvv..',
    'VVVVVVVVVVVVVVVVVVvvv',
];

const PROPELLER = [
    'CCCCCC...cccccc',
    '.CCCCCCkcccccc.',
    '.......k.......',
    '....RRRYLLL....',
    '..RRRRYYYLLLL..',
    '.RRRRRYYYLLLLL.',
    'RRRRRYYYYYLLLLL',
    'RRRRRYYYYYLLLLL',
    'kkkkkkkkkkkkkkk',
];

const CROWN = [
    'P......P......P',
    'Y.....YYY.....Y',
    'YY...YYYYY...YY',
    'YYY.YYYYYYY.YYY',
    'YYYYYYYYYYYYYYY',
    'YCYYYYPPPYYYYCY',
    'yyyyyyyyyyyyyyy',
];

const GRADCAP = [
    '...........kk...........',
    '.......kkkkkkkkkk.......',
    '...kkkkkkkkkkkkkkkkkk...',
    'kkkkkkkkkkkYYkkkkkkkkkkk',
    '...KKKKKKKKKKKYYYYYYY...',
    '.....KKKKKKKKKKKKKKKY...',
    '.....kkkkkkkkkkkkkk.Y...',
    '.....kkkkkkkkkkkkkk.Y...',
    '...................YYY..',
];

const SHADES = [
    'KKKKKKKKKKKKKKKKKKK',
    '..KWKKKKK.KWKKKKK..',
    '..KKWKKKK.KKWKKKK..',
    '...KKKKK...KKKKK...',
];

const VISOR = [
    '.IIIIIIIIIIIIIIIII.',
    'IIKKKKKKKKKKKKKKKII',
    'kIKCCcKKKKKKKCcKKIk',
    'kIKKCCcKKKKKKKCcKIk',
    'IIKKKKKKKKKKKKKKKII',
    '.iiiiiiiiiiiiiiiii.',
];

const MONOCLE = [
    '..YYY..',
    '.Y...Y.',
    'Y.....Y',
    'Y.....Y',
    'Y.....Y',
    '.Y...Y.',
    '..YYYy.',
    '.....y.',
    '......y',
    '......y',
    '......y',
];

const BOWTIE = [
    'VV.....VV',
    'VVVvvvVVV',
    'VVVvvvVVV',
    'VV.....VV',
];

const MEDAL = [
    'R.......R',
    'RR.....RR',
    '.RR...RR.',
    '..RR.RR..',
    '...YYY...',
    '..YYWYY..',
    '..YWWYY..',
    '..YYWYy..',
    '...yyy...',
];

const COFFEE = [
    '..D..D.',
    '.D..D..',
    'EEEEE..',
    'WWWWWW.',
    'WWWWW.W',
    'WWWWW.W',
    'WWWWWW.',
    '.DDDD..',
];

const BALLOON = [
    '...RRRR...',
    '..RRRRRR..',
    '.RWWRRRRR.',
    '.RWRRRRRR.',
    '.RRRRRRRr.',
    '.RRRRRRRr.',
    '..RRRRRr..',
    '...RRrr...',
    '....rr....',
];

const CONTAINERS = {
    plain: ['#232834', '#394154', '#38bdf8'],
    neon: ['#2a1629', '#ff4fa3', '#ff85c0'],
    goldbox: ['#2b210d', '#f5b82e', '#fde047'],
};

// Code on the container: each line is [indent, [length, color], ...]
const SYNTAX = [INK.C, INK.Y, '#b79bff', '#e5f2fc'];
const PROGRAM = [
    [0, [4, 2], [7, 0]],
    [2, [5, 3], [8, 1]],
    [2, [3, 2], [10, 3]],
    [4, [8, 0], [4, 1]],
    [4, [5, 2], [4, 3]],
    [2, [10, 3]],
    [2, [4, 2], [5, 0], [4, 1]],
    [4, [9, 3]],
    [0, [3, 2]],
    [0, [7, 0], [8, 1]],
    [2, [6, 3], [4, 0]],
    [2, [8, 2], [5, 1]],
];
const CODE_ROWS = 4;
const lineLength = (row) => row.slice(1).reduce((sum, [length]) => sum + length, 0);

export function rect(ctx, color, x, y, w, h) {
    ctx.fillStyle = INK[color] || color;
    ctx.fillRect(x, y, w, h);
}

export function stamp(ctx, rows, x, y, scale = 1) {
    rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i += 1) {
            if (row[i] !== '.') rect(ctx, row[i], x + i * scale, y + j * scale, scale, scale);
        }
    });
}

const HAND = [25, 28];
const HELD = {
    coffee: (ctx) => stamp(ctx, COFFEE, HAND[0] - 1, HAND[1] - 6),
    balloon: (ctx, s) => {
        const sway = Math.round(Math.sin(s.time * 1.6));
        rect(ctx, 'D', HAND[0] + 1, HAND[1] - 19, 1, 20);
        stamp(ctx, BALLOON, HAND[0] - 4 + sway, HAND[1] - 28);
    },
    lasersword: (ctx) => {
        rect(ctx, '#1c8f5a', HAND[0] - 1, HAND[1] - 25, 4, 25);
        rect(ctx, '#7dffb8', HAND[0], HAND[1] - 26, 2, 26);
        rect(ctx, 'W', HAND[0], HAND[1] - 24, 1, 22);
        rect(ctx, 'D', HAND[0] - 1, HAND[1], 4, 1);
        rect(ctx, 'k', HAND[0], HAND[1] + 1, 2, 5);
    },
};

const WORN = {
    bowtie: (ctx) => stamp(ctx, BOWTIE, 7, 22),
    medal: (ctx) => stamp(ctx, MEDAL, 7, 22),
    monocle: (ctx) => stamp(ctx, MONOCLE, 12, 10),
    shades: (ctx) => stamp(ctx, SHADES, 2, 12),
    vr: (ctx) => stamp(ctx, VISOR, 2, 11),
    propeller: (ctx, s) => {
        stamp(ctx, PROPELLER.slice(2), 4, 0);
        // The blades turn while Emi is busy
        const wide = Math.abs(Math.cos(s.time * 9)) * 6 + 1;
        rect(ctx, 'C', Math.round(11 - wide), -2, Math.round(wide), 2);
        rect(ctx, 'c', 12, -2, Math.round(wide), 2);
        rect(ctx, 'k', 11, -2, 1, 2);
    },
    crown: (ctx) => stamp(ctx, CROWN, 4, -3),
    wizard: (ctx) => stamp(ctx, WIZARD, 1, -7),
    gradcap: (ctx) => stamp(ctx, GRADCAP, 0, -3),
    headphones: (ctx) => {
        rect(ctx, 'O', 4, -2, 15, 2);
        [[2, -1], [19, -1]].forEach(([x, y]) => rect(ctx, 'O', x, y, 2, 2));
        [0, 21].forEach((x) => rect(ctx, 'O', x, 1, 2, 9));
        [[-2, 'O', 'k'], [20, 'O', 'k']].forEach(([x, shell]) => {
            rect(ctx, shell, x, 10, 5, 7);
            rect(ctx, 'k', x + 1, 11, 3, 5);
        });
    },
};

const BACK = {
    cape: (ctx, s) => {
        const sway = Math.round(Math.sin(s.time * 3));
        for (let row = 0; row < 16; row += 1) {
            const spread = Math.round(row * 0.32);
            rect(ctx, row > 13 ? 'r' : 'R', 1 - spread + (row > 8 ? sway : 0), 23 + row, 21 + spread * 2, 1);
        }
    },
    jetpack: (ctx, s) => {
        [-3, 21].forEach((x) => {
            rect(ctx, 'D', x + 1, 20, 3, 1);
            rect(ctx, 'D', x, 21, 5, 12);
            rect(ctx, 'R', x, 24, 5, 2);
            rect(ctx, 'd', x + 4, 21, 1, 12);
            rect(ctx, 'k', x + 1, 33, 3, 2);
            const flame = 4 + (Math.floor(s.time * 12) % 2) * 2;
            rect(ctx, 'O', x + 1, 35, 3, flame);
            rect(ctx, 'Y', x + 2, 35, 1, flame - 2);
        });
    },
};

const SHIRTS = {
    hoodie: { main: 'R', light: 'r' },
    labcoat: { main: 'W', light: 'D' },
};

function drawTorso(ctx, shirt) {
    const { main, light } = SHIRTS[shirt];
    rect(ctx, main, 6, 22, 11, 1);
    rect(ctx, main, 4, 23, 15, 11);
    if (shirt === 'hoodie') {
        rect(ctx, light, 5, 21, 13, 2);
        rect(ctx, 's', 9, 21, 5, 1);
        rect(ctx, 'W', 9, 23, 1, 4);
        rect(ctx, 'W', 13, 23, 1, 3);
        rect(ctx, light, 7, 29, 9, 4);
        rect(ctx, main, 8, 30, 7, 3);
    } else {
        rect(ctx, main, 4, 34, 15, 4);
        rect(ctx, 'T', 9, 22, 5, 11);
        rect(ctx, 's', 9, 22, 5, 1);
        rect(ctx, light, 8, 23, 1, 15);
        rect(ctx, light, 14, 23, 1, 15);
        rect(ctx, 'J', 9, 33, 5, 5);
        rect(ctx, light, 16, 27, 2, 3);
        rect(ctx, 'L', 16, 25, 1, 3);
    }
}

function drawSleeve(ctx, side, shirt) {
    const { main } = SHIRTS[shirt];
    const x = side < 0 ? 1 : 19;
    rect(ctx, main, x, 23, 3, 9);
    rect(ctx, 'S', x, 32, 3, 2);
}

function drawCode(ctx, typed, x, y) {
    // Find the line being written, then show it with the ones above it
    let line = 0;
    let rest = typed;
    while (rest >= lineLength(PROGRAM[line % PROGRAM.length])) {
        rest -= lineLength(PROGRAM[line % PROGRAM.length]);
        line += 1;
    }
    const first = Math.max(0, line - CODE_ROWS + 1);
    for (let i = 0; i < CODE_ROWS && first + i <= line; i += 1) {
        const [indent, ...tokens] = PROGRAM[(first + i) % PROGRAM.length];
        let left = first + i < line ? Infinity : rest;
        let at = x + indent;
        tokens.forEach(([length, color]) => {
            const shown = Math.floor(Math.min(length, left));
            if (shown <= 0) return;
            rect(ctx, SYNTAX[color], at, y + i * 3, shown, 2);
            left -= shown;
            at += shown + 1;
        });
        if (first + i === line) rect(ctx, 'W', at, y + i * 3, 1, 2);
    }
}

function drawContainer(ctx, paint, typed, time = 0) {
    const [body, rim, led] = CONTAINERS[paint];
    // Sleek widescreen dev monitor bezel
    rect(ctx, rim, 38, 30, 36, 21);
    rect(ctx, body, 39, 31, 34, 19);
    // Dark OLED screen with subtle window dots
    rect(ctx, '#080b12', 40, 32, 32, 16);
    rect(ctx, '#ef4444', 41, 33, 1, 1);
    rect(ctx, '#f59e0b', 43, 33, 1, 1);
    rect(ctx, '#22c55e', 45, 33, 1, 1);
    // Live syntax-highlighted code
    drawCode(ctx, typed, 42, 35);
    // Bottom bezel LED softly pulsing
    const pulse = Math.floor(time * 2.5) % 4 !== 0;
    rect(ctx, pulse ? led : '#1e293b', 55, 49, 2, 1);
    // Minimalist brushed stand & foot resting on floor (y=55)
    rect(ctx, '#2b3140', 53, 51, 6, 3);
    rect(ctx, rim, 54, 51, 4, 2);
    rect(ctx, rim, 46, 54, 20, 1);
    rect(ctx, '#151821', 45, 55, 22, 1);
}

function drawRain(ctx, s, width, height) {
    for (let col = 0; col < width; col += 4) {
        const seed = (col * 37) % 23;
        const top = Math.floor((s.time * (7 + (seed % 5)) + seed * 4) % (height + 16)) - 14;
        for (let i = 0; i < 6; i += 1) {
            const y = top + i * 3;
            if (y < 0 || y > height - 2) continue;
            const odd = (seed + i + Math.floor(s.time * 3)) % 2;
            rect(ctx, i === 5 ? '#d8ffe9' : i > 2 ? 'G' : 'g', col + odd, y, 1, 2);
            rect(ctx, i > 2 ? 'G' : 'g', col + 1 - odd, y + odd, 1, 1);
        }
    }
}

// Things that live next to Emi, in scene coordinates
const AROUND = {
    bigduck: (ctx) => stamp(ctx, DUCK, 56, 14, 2),
    cat: (ctx) => stamp(ctx, CAT, 0, 0),
    whale: (ctx, s) => stamp(ctx, WHALE, 41, 13 + Math.round(Math.sin(s.time * 2) * 1.4)),
    neon: (ctx) => drawContainer(ctx, 'neon', 40),
    goldbox: (ctx) => drawContainer(ctx, 'goldbox', 40),
    matrix: (ctx) => drawRain(ctx, { time: 3 }, 26, 26),
    hoodie: (ctx) => {
        drawSleeve(ctx, -1, 'hoodie');
        drawSleeve(ctx, 1, 'hoodie');
        drawTorso(ctx, 'hoodie');
    },
    labcoat: (ctx) => {
        drawSleeve(ctx, -1, 'labcoat');
        drawSleeve(ctx, 1, 'labcoat');
        drawTorso(ctx, 'labcoat');
    },
};

const CLANKY = [
    '.XXXXXXXXX.',
    '.XXKXXXKXX.',
    'XXXKXXXKXXX',
    'XXXXXXXXXXX',
    '.XXXXXXXXX.',
    '.X.X.X.X.X.',
    '.X.X.X.X.X.',
];
const clanky = (color) => CLANKY.map((row) => row.replaceAll('X', color));
const FOR_CLANKY = {
    glasses: ['.KKK...KKK.', 'KWWWKKKWWWK', 'KWWWK.KWWWK', 'KWWWK.KWWWK', '.KKK...KKK.'],
    santa: ['....RRR...', '...RRRRR..', '..RRRRRRR.', '..RRRRR.WW', '.RRRRRR.WW', 'WWWWWWWW..', 'WWWWWWWW..'],
    patch: ['kk.........', '..kkKKKKk..', '...KKKKKKkk', '...KKKKKK..', '...KKKKKK..', '....KKKK...'],
    tie: ['WW.LLL.WW', '.WWLLLWW.', '...lLl...', '...LLL...', '..LLLLL..', '..LLLLL..', '..LLLLL..', '...LLL...', '....L....'],
    wrench: ['DD...DD.', 'DD...DD.', 'DDDDDDD.', '.DDDDD..', '..DDD...', '..DdD...', '..DdD...', '..DdD...', '..DdD...', '..DDD...'],
    chef: ['..WWW.WWW..', '.WWWWWWWWW.', 'WWWWWWWWWWW', 'WWWWWWWWWWW', '.WWWWWWWWW.', '..WWWWWWW..', '..iiiiiii..', '..WWWWWWW..'],
    float: ['.......YYY.', '.......YKYO', '.......YYY.', '.YYYYYYYYY.', 'YYYYYYYYYYY', 'YYy.....yYY', 'YYYYYYYYYYY', '.yyyyyyyyy.'],
    laptop: ['.DDDDDDDDD.', '.DKKKKKKKD.', '.DKCCKYYKD.', '.DKKGGGKKD.', '.DKKKKKKKD.', '.DDDDDDDDD.', 'WWWWWWWWWWW'],
    pirate: ['....KKKKK....', '..KKKKKKKKK..', '.KKKWWWWWKKK.', 'KKKKWKWKWKKKK', 'KKKKWWWWWKKKK', 'KKKKKWWWKKKKK', '.KKKKKKKKKKK.'],
    headset: ['..kkkkkkk..', '.kk.....kk.', 'kk.......kk', 'CC.......CC', 'CC.......CC', 'CC.......CC', '........kk.', '.....RRk...'],
    scarf: ['.LLLLLLLLL.', 'LLWLLWLLWLL', '.LLLLLLLLL.', '......LLL..', '......WWW..', '......LLL..', '......WWW..', '......L.L..'],
    ninja: ['.........R..R', 'RRRRRRRRRRRR.', 'RRRRDDDRRRRR.', 'RRRRDDDRRRRRR', '.........R...', '..........RR.'],
    gloves: ['.RRR....RRR.', 'RRRRR..RRRRR', 'RRRRRRRRRRRR', 'RRRRR..RRRRR', '.RRRR..RRRR.', '.WWW....WWW.', '.RRR....RRR.'],
    coffees: ['..D..D.....', '...D..D....', 'WWWWWWWWW..', 'WKKKKKKKWWW', 'WWWWWWWWW.W', 'WWWWWWWWWWW', 'WWWWWWWWW..', '.WWWWWWW...'],
    cape: ['..YY...YY..', '..RRRRRRR..', '.RRRRRRRRR.', '.RRrRRRrRR.', '.RRrRRRrRR.', 'RRRrRRRrRRR', 'RRRrRRRrRRR', 'RRR.RRR.RRR'],
    viking: ['W.........W', 'WW.......WW', '.WW.DDD.WW.', '..WDDDDDW..', '..DDDYDDD..', '.DDDDYDDDD.', '.YYYYYYYYY.'],
    saber: ['.........GG', '........GWG', '.......GWG.', '......GWG..', '.....GWG...', '....GWG....', '...GWG.....', '.DDGG......', '.kDD.......', 'kk.D.......'],
    skate: ['P.........P', 'PPPPPPPPPPP', '.PPPPPPPPP.', '..DD...DD..', '.YYY...YYY.', '.YKY...YKY.', '.YYY...YYY.'],
    brain: ['...PPP.PP...', '.PPLPPPLPPP.', 'PPLPPLPPPLPP', 'PLPPPLPPLPPP', 'PPPLPPPLPPLP', '.PPPPLPPPPP.', '...PPPPP....'],
    halo: ['..YYYYYYY..', 'YYWWW...yYY', 'Y.........Y', 'YYy.....yYY', '..YYYYYYY..'],
};
Object.entries(FOR_CLANKY).forEach(([id, rows]) => {
    AROUND[`clanky-${id}`] = (ctx) => stamp(ctx, rows, 0, 0);
});
AROUND.egg = (ctx) => stamp(ctx, ['....WWW....', '..WWWWWWW..', '.WWCWWWCWW.', '.WWWWWWWWW.', 'PPPPPPPPPPP', 'WWWWWWWWWWW', 'WYWWYWWYWWY', 'WWWWWWWWWWW', '.LLLLLLLLL.', '.WWWWWWWWW.', '..WWWWWWW..', '....WWW....'], 0, 0);
AROUND.coin = (ctx) => stamp(ctx, ['...YYYYY...', '..YYYYYYY..', '.YYWYYYYYY.', 'YYWYYkYkYYY', 'YYWYkYYYkYY', 'YYYkYYYYYkY', 'YYYYkYYYkYY', 'YYYYYkYkYYy', '.YYYYYYYyy.', '..YYYYYyy..', '...YYyyy...'], 0, 0);
AROUND.clanky = (ctx) => stamp(ctx, clanky('O'), 0, 0);
AROUND['clanky-gold'] = (ctx) => stamp(ctx, clanky('Y'), 0, 0);
AROUND['clanky-terminal'] = (ctx) => {
    stamp(ctx, clanky('k'), 0, 0);
    [[3, 1], [7, 1]].forEach(([x, y]) => stamp(ctx, ['G', 'G'], x, y));
    stamp(ctx, ['GGG.G'], 3, 4);
};
AROUND['clanky-team'] = (ctx) => [0, 12].forEach((x) => stamp(ctx, clanky('O'), x, 0));
AROUND['clanky-rainbow'] = (ctx) => clanky('X').forEach((row, y) => stamp(ctx, [row.replaceAll('X', 'ROYGCLV'[y])], 0, y));

function layer(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return [canvas, canvas.getContext('2d', { willReadFrequently: true })];
}

const REST = { time: 0 };
// Draws one prize alone, cropped and enlarged by a whole number so that it stays sharp
export function drawPrize(canvas, id) {
    const size = canvas.width;
    const [art, brush] = layer(140, 110);
    brush.translate(30, 40);
    const piece = AROUND[id] || HELD[id] || BACK[id] || WORN[id];
    piece(brush, REST);
    const { data } = brush.getImageData(0, 0, art.width, art.height);
    let [left, top, right, bottom] = [art.width, art.height, 0, 0];
    for (let i = 3; i < data.length; i += 4) {
        if (!data[i]) continue;
        const x = ((i - 3) / 4) % art.width;
        const y = Math.floor((i - 3) / 4 / art.width);
        left = Math.min(left, x);
        right = Math.max(right, x + 1);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y + 1);
    }
    const [w, h] = [right - left, bottom - top];
    const scale = Math.max(1, Math.floor(size / Math.max(w, h)));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(art, left, top, w, h, Math.floor((size - w * scale) / 2), Math.floor((size - h * scale) / 2), w * scale, h * scale);
}

/* The scene ------------------------------------------------------------------ */
export const SCENE = { width: 76, height: 56 };
const EMI = [5, 12];
const TOP = 30;

// A row of hair that starts at x = -1
const HAIR = [
    '...........mm...m........',
    '.....mm.mmmhhmmmmm.m.....',
    '....mmmmmhhmmmmhhmmmm....',
    '..mmmhhhmmmmmhhmmmmmmmm..',
    '..mhhmmmmmHmmmmmmhhmmmm..',
    '.mmmmmmHHmmmhhhmmmmhhmmm.',
    'mmhmmmHmmmhhmmmmHmmmmhmmm',
    '.mmmmHmmhhmmmmHHmmhmmmmm.',
    '.mmmHmmhmmmmHHmmhmmmHmmmm',
    'mmmHmmmmmmHHmmmhmmmmmHmm.',
    '..mHmmHmmmF.HmmmF.mmHHmm.',
    '..mmH.FHF....Hm....FHmm..',
    '...mH................Hm..',
    '...mH................Hm..',
    '....H................H...',
];
const FACE = [
    '.SSSSSSSSSSSSSSS.',
    'SSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSSSSSSS',
    'SSSSSSSsSSSSSSSSS',
    'sSSSSSSSsSSSSSSSs',
    'BSSSSSSFssSSSSSSB',
    'BBSSSAAAAAAASSSBB',
    'BBBBAAMMMMMAABBBB',
    '.BBBBBSMMMSBBBBB.',
    '..BBBBBAAABBBBB..',
    '....BBBBBBBBB....',
];

const HATS = ['propeller', 'wizard', 'gradcap', 'crown'];
const HOLDS = Object.keys(HELD);

function drawHead(ctx, s) {
    // Ears, with his earring
    [[1, 'S'], [20, 's']].forEach(([x, color]) => rect(ctx, color, x, 12, 2, 4));
    rect(ctx, 's', 2, 13, 1, 2);
    rect(ctx, 'D', 1, 16, 1, 2);
    rect(ctx, 's', 4, 7, 15, 2);
    stamp(ctx, FACE, 3, 9);
    // Thick eyebrows; they go up when he greets, reacts, or celebrates
    const brow = s.wave || s.dance || s.excited || s.surprised ? 9 : 10;
    [[5, 5], [13, 17]].forEach(([x, end]) => {
        rect(ctx, 'b', x, brow, 5, 1);
        rect(ctx, 'b', end, brow + 1, 1, 1);
    });
    [6, 14].forEach((x) => {
        if (s.blink) {
            rect(ctx, 'b', x, 14, 3, 1);
            return;
        }
        rect(ctx, 'b', x, 12, 3, 1);
        rect(ctx, 'W', x, 13, 3, 2);
        rect(ctx, 'E', x + (s.look < 0 ? 0 : 1), 13, 2, 2);
        rect(ctx, 'W', x + (s.look < 0 ? 0 : 1), 13, 1, 1);
    });
    // Under a hat, only the hair at the sides
    const from = HATS.some((id) => s.worn.includes(id)) ? 5 : 0;
    stamp(ctx, HAIR.slice(from), -1, from - 2);
}

function drawArm(ctx, side, s) {
    const id = ['hoodie', 'labcoat'].find((item) => s.worn.includes(item));
    const sleeve = id ? SHIRTS[id].main : 'T';
    const x = side < 0 ? 1 : 19;
    if ((side < 0 && s.wave) || s.dance || (side > 0 && s.reach)) {
        // Raised waving / dancing / reaching (high-five / catch) arm
        const sway = s.reach ? 0 : Math.floor(s.time * (s.dance ? 10 : 7) + (side > 0 ? 1 : 0)) % 2;
        if (side < 0) {
            rect(ctx, sleeve, 0, 23, 5, 4);
            rect(ctx, sleeve, -3, 21, 4, 5);
            rect(ctx, id ? sleeve : 'S', -4, 17, 3, 6);
            rect(ctx, 'S', -4 - sway, 13, 4, 4);
            rect(ctx, 'S', -4 - sway, 11, 1, 2);
            rect(ctx, 'S', -2 - sway, 11, 1, 2);
            rect(ctx, 's', -1 - sway, 15, 1, 2);
        } else {
            rect(ctx, sleeve, 18, 23, 5, 4);
            rect(ctx, sleeve, 21, 20, 4, 5);
            rect(ctx, id ? sleeve : 'S', 23, 16, 3, 5);
            rect(ctx, 'S', 23 + sway, 12, 4, 4);
            rect(ctx, 'S', 24 + sway, 10, 1, 2);
            rect(ctx, 'S', 26 + sway, 10, 1, 2);
        }
        return;
    }
    if (side > 0 && HOLDS.some((item) => s.worn.includes(item))) {
        rect(ctx, sleeve, x, 23, 3, 5);
        rect(ctx, id ? sleeve : 's', x, 28, 3, 2);
        rect(ctx, id ? sleeve : 'S', x + 2, 28, 3, 3);
        return;
    }
    const swing = s.walk ? (Math.floor(s.time * 8) % 2 ? side : -side) : 0;
    rect(ctx, sleeve, x, 23, 3, id ? 9 : 5);
    if (!id) rect(ctx, side < 0 ? 'S' : 's', x + swing, 28, 3, 4);
    rect(ctx, 'S', x + swing, 32, 3, 2);
}

function drawEmi(ctx, s) {
    const has = (id) => s.worn.includes(id);
    ['cape', 'jetpack'].filter(has).forEach((id) => BACK[id](ctx, s));
    // Legs: walking, dancing or idle foot tap
    [6, 12].forEach((x, i) => {
        const step = (s.walk || s.dance) && Math.floor(s.time * 8) % 2 === i ? 2 : 0;
        const tap = !s.walk && !s.dance && s.tap && i === 1 ? 1 : 0;
        rect(ctx, 'J', x, 33, 5, 9 - step);
        rect(ctx, 'j', x + 4, 34, 1, 8 - step);
        rect(ctx, 'W', x - 1, 42 - step - tap, 6, 2);
        rect(ctx, 'D', x - 1, 43 - step - tap, 6, 1);
    });
    rect(ctx, 's', 9, 20, 5, 3);
    if (!s.guitar) drawArm(ctx, -1, s);
    if (has('hoodie') || has('labcoat')) drawTorso(ctx, has('hoodie') ? 'hoodie' : 'labcoat');
    else {
        rect(ctx, 'T', 5, 22, 13, 1);
        rect(ctx, 'T', 4, 23, 15, 11);
        rect(ctx, 'S', 9, 22, 5, 1);
        rect(ctx, 's', 10, 23, 3, 1);
        // Folds of the T-shirt
        [[4, 24, 1, 6], [6, 30, 4, 1], [15, 26, 1, 4], [13, 31, 4, 1]].forEach(([x, y, w, h]) => rect(ctx, 't', x, y, w, h));
    }
    ctx.save();
    // He breathes with the head
    if (s.breath) ctx.translate(0, 1);
    drawHead(ctx, s);
    ['monocle', 'shades', 'vr', 'headphones', ...HATS].filter(has).forEach((id) => WORN[id](ctx, s));
    ctx.restore();
    ['bowtie', 'medal'].filter(has).forEach((id) => WORN[id](ctx, s));
    // Holds (skipped during guitar solo so both hands play)
    if (!s.guitar) {
        HOLDS.filter(has).forEach((id) => HELD[id](ctx, s));
        drawArm(ctx, 1, s);
        if (HOLDS.some(has)) rect(ctx, 'S', has('coffee') ? 22 : 24, 28, 3, 3);
    }
    // Guitar solo: electric guitar across torso, BOTH bent arms playing (left fretting, right strumming)
    if (s.guitar) {
        const shirtId = ['hoodie', 'labcoat'].find((item) => s.worn.includes(item));
        const sleeve = shirtId ? SHIRTS[shirtId].main : 'T';
        const beat = Math.floor(s.time * 10) % 2;
        const fret = Math.floor(s.time * 5) % 3;
        // Left upper arm from shoulder reaching toward neck (behind guitar neck)
        rect(ctx, sleeve, 1, 23, 4, 5);
        rect(ctx, shirtId ? sleeve : 'S', 2, 26, 4 + fret, 3);
        // Guitar strap across chest
        rect(ctx, 'K', 6, 23, 2, 3);
        rect(ctx, 'K', 8, 25, 2, 3);
        // Headstock & tuning pegs (top-left)
        rect(ctx, 'R', -1, 19, 4, 3);
        rect(ctx, 'Y', 0, 18, 1, 1);
        rect(ctx, 'Y', 2, 18, 1, 1);
        // Angled dark fretboard neck
        for (let i = 0; i < 11; i += 1) {
            const nx = 3 + i;
            const ny = 21 + Math.floor(i * 0.65);
            rect(ctx, 'K', nx, ny, 2, 2);
            if (i % 3 === 0) rect(ctx, 'D', nx, ny, 1, 1);
        }
        // Electric guitar body (crimson + white pickguard + metallic bridge)
        rect(ctx, 'r', 13, 27, 10, 7);
        rect(ctx, 'R', 13, 26, 9, 7);
        rect(ctx, 'R', 15, 25, 6, 9);
        rect(ctx, 'W', 15, 28, 4, 4);
        rect(ctx, 'D', 19, 29, 2, 3);
        // Left hand gripping fretboard (slides along neck)
        rect(ctx, 'S', 5 + fret * 2, 22 + fret, 3, 3);
        rect(ctx, 's', 5 + fret * 2, 24 + fret, 3, 1);
        // Right arm from shoulder bending across guitar body + strumming hand
        rect(ctx, sleeve, 19, 23, 4, 5);
        rect(ctx, shirtId ? sleeve : 's', 19, 27, 3, 3 + beat);
        rect(ctx, shirtId ? sleeve : 'S', 17, 28 + beat, 3, 3);
        rect(ctx, 'S', 15, 28 + beat * 2, 3, 3);
        rect(ctx, 's', 15, 30 + beat * 2, 2, 1);
    }
}

/* Clanky: 15 x 12 pixels */
const SKINS = {
    plain: ['O', 'x', 'X'],
    'clanky-gold': ['Y', 'y', '#fff0a8'],
    'clanky-terminal': ['k', 'K', 't'],
};
const hat = (id, x, y) => (ctx) => stamp(ctx, FOR_CLANKY[id], x, y);
const CLANKY_WEAR = {
    'clanky-float': (ctx) => {
        rect(ctx, 'Y', -1, 7, 17, 3);
        rect(ctx, 'y', 0, 10, 15, 1);
        rect(ctx, 'W', 1, 7, 3, 1);
        stamp(ctx, ['YYY.', 'YKYO', 'YYY.', 'YYY.'], 13, 4);
    },
    'clanky-scarf': (ctx) => {
        for (let i = 0; i < 13; i += 1) rect(ctx, i % 4 < 2 ? 'L' : 'W', 1 + i, 7, 1, 2);
        ['L', 'W', 'L'].forEach((color, i) => rect(ctx, color, 10, 9 + i, 3, 1));
    },
    'clanky-tie': (ctx) => {
        stamp(ctx, ['WW.L.WW', '.WLLLW.', '..LlL..', '..LLL..', '...L...'], 4, 7);
    },
    'clanky-glasses': (ctx) => {
        [3, 8].forEach((x) => {
            rect(ctx, 'K', x, 2, 4, 1);
            rect(ctx, 'K', x, 6, 4, 1);
            rect(ctx, 'K', x, 2, 1, 5);
            rect(ctx, 'K', x + 3, 2, 1, 5);
            rect(ctx, 'W', x + 1, 3, 1, 1);
        });
        rect(ctx, 'K', 7, 4, 1, 1);
        rect(ctx, 'K', 1, 3, 2, 1);
        rect(ctx, 'K', 12, 3, 2, 1);
    },
    'clanky-patch': (ctx) => {
        [[1, 1, 3], [4, 2, 4], [12, 3, 2]].forEach(([x, y, w]) => rect(ctx, 'K', x, y, w, 1));
        rect(ctx, 'K', 8, 2, 4, 4);
        rect(ctx, 'K', 9, 6, 2, 1);
        rect(ctx, 'k', 9, 3, 1, 1);
    },
    'clanky-headset': (ctx) => {
        rect(ctx, 'N', 3, -2, 9, 1);
        rect(ctx, 'N', 1, -1, 2, 1);
        rect(ctx, 'N', 12, -1, 2, 1);
        [0, 14].forEach((x) => rect(ctx, 'N', x, 0, 1, 2));
        [-1, 13].forEach((x) => rect(ctx, 'C', x, 2, 3, 4));
        rect(ctx, 'k', 13, 6, 1, 2);
        rect(ctx, 'R', 11, 7, 2, 1);
    },
    'clanky-ninja': (ctx, s) => {
        const wind = Math.floor(s.time * 5) % 2;
        rect(ctx, 'R', 1, 0, 13, 2);
        rect(ctx, 'D', 5, 0, 5, 2);
        rect(ctx, 'R', 14, 1 - wind, 3, 1);
        rect(ctx, 'R', 14, 2 + wind, 2, 1);
    },
    'clanky-santa': hat('santa', 2, -6),
    'clanky-chef': hat('chef', 2, -7),
    'clanky-pirate': hat('pirate', 1, -6),
    'clanky-viking': hat('viking', 2, -6),
    'clanky-brain': (ctx, s) => {
        stamp(ctx, FOR_CLANKY.brain, 1, -6);
        [0, 1, 2].forEach((i) => {
            const angle = s.time * 2 + i * 2.1;
            rect(ctx, 'C', Math.round(7 + Math.cos(angle) * 8), Math.round(-5 + Math.sin(angle * 1.7) * 2), 1, 1);
        });
    },
    'clanky-halo': (ctx, s) => stamp(ctx, FOR_CLANKY.halo, 2, -7 + Math.round(Math.sin(s.time * 3) * 0.7)),
    'clanky-wrench': hat('wrench', 14, -1),
    'clanky-saber': (ctx, s) => stamp(ctx, FOR_CLANKY.saber, 14, -3 + Math.round(Math.sin(s.time * 2.4) * 0.8)),
    'clanky-gloves': (ctx, s) => [[-4, -1], [15, 1]].forEach(([x, side]) => {
        const punch = Math.sin(s.time * 5 + side) > 0.4 ? side : 0;
        rect(ctx, 'R', x + punch, 4, 4, 4);
        rect(ctx, 'W', x + punch + (side < 0 ? 3 : 0), 4, 1, 4);
        rect(ctx, 'r', x + punch, 7, 4, 1);
    }),
    'clanky-coffees': (ctx, s) => ['W', 'C', 'Y', 'P', 'W'].forEach((color, i) => {
        const y = 9 - (Math.sin(s.time * 3.3 - i) > 0.7 ? 1 : 0);
        rect(ctx, color, i * 3, y, 2, 3);
        rect(ctx, 'E', i * 3, y, 2, 1);
    }),
    'clanky-laptop': (ctx) => stamp(ctx, ['DDDDDDDDDDD', 'DKKKKKKKKKD', 'DKCCKYYKKKD', 'DKKGGGKKKKD', 'DDDDDDDDDDD', 'WWWWWWWWWWW'], 2, 6),
};

function drawClanky(ctx, s) {
    const has = (id) => s.worn.includes(id);
    const [main, dark, light] = SKINS[Object.keys(SKINS).find(has)] || SKINS.plain;
    if (has('clanky-cape')) {
        const sway = Math.round(Math.sin(s.time * 2.6));
        for (let y = 0; y < 11; y += 1) rect(ctx, y === 10 ? 'r' : 'R', Math.round(-y * 0.25) + (y > 5 ? sway : 0), y, 15 + Math.round(y * 0.5), 1);
    }
    const tone = (color, y) => (has('clanky-rainbow') ? `hsl(${(y * 26 + s.time * 60) % 360} 85% ${color === dark ? 48 : 62}%)` : color);
    // Subtle idle squash/bob, reaching tentacle (high-five/toss) & playful arm wave
    const bob = s.busy && Math.sin(s.time * 3.8) > 0.55 ? 1 : 0;
    const waveArm = s.clankyWave && Math.floor(s.time * 8) % 2 === 0;
    const reachLeft = Boolean(s.clankyReach);
    rect(ctx, tone(light, 0), 2, bob, 11, 1);
    for (let y = 1; y < 9; y += 1) {
        const arm = y === 5 || y === 6;
        const leftX = arm && (waveArm || reachLeft) ? 1 : arm ? 0 : 1;
        const width = arm && (waveArm || reachLeft) ? 14 : arm ? 15 : 13;
        rect(ctx, tone(y === 8 ? dark : main, y), leftX, y + bob, width, 1);
    }
    if (reachLeft) {
        // Stretches left tentacle out toward Mini Emi
        rect(ctx, tone(light, 4), -4, 5 + bob, 5, 2);
        rect(ctx, tone(main, 5), -5, 6 + bob, 2, 2);
    } else if (waveArm) {
        rect(ctx, tone(light, 2), -1, 2 + bob, 2, 3);
    }
    // Rhythmic undulating tentacles
    const waveSpeed = s.clankyTyping ? 16 : s.excited || s.dance ? 11 : 5.5;
    [[1, 2], [4, 2], [7, 1], [9, 2], [12, 2]].forEach(([x, w], i) => {
        const lift = s.busy && Math.sin(s.time * waveSpeed + i * 1.25) > 0.35 ? 1 : 0;
        rect(ctx, tone(i % 2 ? dark : main, 10), x, 9 + bob, w, 3 - lift);
    });
    const look = Math.sign(s.clankyLook ?? s.look);
    const eye = has('clanky-terminal') ? 'G' : 'K';
    [4, 9].forEach((x) => rect(ctx, eye, x + look, (s.nap ? 5 : 3) + bob, 2, s.nap ? 1 : 3));
    if (has('clanky-terminal') && Math.floor(s.time * 2) % 2 === 0) rect(ctx, 'G', 4, 7, 3, 1);
    if (has('clanky-cape')) {
        rect(ctx, 'r', 1, 7, 13, 1);
        [3, 11].forEach((x) => rect(ctx, 'Y', x, 7, 1, 1));
    }
    if (has('clanky-skate')) {
        rect(ctx, 'P', -1, 12, 17, 1);
        [-2, 16].forEach((x) => rect(ctx, 'P', x, 11, 1, 1));
        [2, 11].forEach((x) => rect(ctx, 'Y', x, 13, 2, 2));
    }
    Object.keys(CLANKY_WEAR).filter(has).forEach((id) => CLANKY_WEAR[id](ctx, s));
}

// Tiny pixel emote icons that pop above Mini Emi, Clanky or the monitor during skits
const EMOTES = {
    heart: ['.P.P.', 'PPPPP', 'PPPPP', '.PPP.', '..P..'],
    bang: ['Y', 'Y', 'Y', '.', 'Y'],
    question: ['.CC.', 'C..C', '..C.', '.C..', '....', '.C..'],
    check: ['....G', '...G.', 'G.G..', '.G...'],
    bug: ['R..R', '.RR.', 'RRRR', 'R..R'],
    note: ['..CC', '..C.', '..C.', 'CCC.', 'CCC.'],
    notePink: ['..PPP', '..P.P', '..P.P', 'PPP.P', 'PP..P'],
    noteGold: ['..YY', '..Y.', '..Y.', 'YYY.', 'YYY.'],
};

// `s`: time in seconds, worn, typed letters, look (-1, 0, 1), x (Emi's horizontal offset),
// jump (0 to 1), and interaction skit props
export function drawScene(ctx, s) {
    const has = (id) => s.worn.includes(id);
    const place = (x, y, draw) => {
        ctx.save();
        ctx.translate(x, y);
        draw(ctx, s);
        ctx.restore();
    };
    ctx.clearRect(0, 0, SCENE.width, SCENE.height);
    if (has('matrix')) drawRain(ctx, s, SCENE.width, SCENE.height);
    drawContainer(ctx, ['goldbox', 'neon'].find(has) || 'plain', s.typed, s.time);
    if (has('whale')) stamp(ctx, WHALE, 60, 2 + Math.round(Math.sin(s.time * 2)));
    const duckHop = s.busy && (s.jump > 0.25 || (s.time % 4.6 > 4.25 && Math.floor(s.time * 10) % 2 === 0)) ? 2 : 0;
    if (has('bigduck')) stamp(ctx, DUCK, 57, TOP - 16 - duckHop, 2);
    else stamp(ctx, DUCK, 66, TOP - 8 - duckHop);
    const clankyX = 41 + Math.round(s.clankyX || 0);
    const clankyY = TOP - 12 - (has('clanky-skate') ? 3 : 0) - Math.round(s.jump * 6);
    place(clankyX, clankyY, drawClanky);
    if (has('clanky-team')) {
        [46, 60].forEach((x, i) => stamp(ctx, clanky('O'), x, 49 - (s.busy && Math.floor(s.time * 5 + i) % 2 ? 1 : 0)));
    }
    if (has('cat')) stamp(ctx, CAT, 31, 46);
    const flying = has('jetpack') ? 4 + (s.busy ? Math.round(Math.sin(s.time * 4)) : 0) : 0;
    const step = (s.walk || s.dance) ? Math.floor(s.time * 8) % 2 : 0;
    const emiHop = Math.round((s.emiJump || 0) * 5);
    const emiX = EMI[0] - Math.round(s.x || 0);
    const emiY = EMI[1] - flying - step - emiHop;
    place(emiX, emiY, drawEmi);

    // Interactive props between Mini Emi & Clanky (laser zap, thrown coin, bug, emotes)
    if (s.prop) {
        const p = s.prop;
        if (p.type === 'bug') {
            stamp(ctx, EMOTES.bug, Math.round(p.x), Math.round(p.y));
        } else if (p.type === 'zap') {
            // Cyan pixel beam from Clanky to the bug
            const steps = 8;
            for (let i = 0; i <= steps; i += 1) {
                const bx = Math.round(p.x1 + ((p.x2 - p.x1) * i) / steps);
                const by = Math.round(p.y1 + ((p.y2 - p.y1) * i) / steps + (i % 2 ? 1 : 0));
                rect(ctx, i % 2 ? 'W' : 'C', bx, by, 2, 1);
            }
        } else if (p.type === 'coin') {
            const cx = Math.round(p.x);
            const cy = Math.round(p.y);
            rect(ctx, 'Y', cx, cy, 3, 3);
            rect(ctx, 'W', cx, cy, 1, 1);
        } else if (p.type === 'clap') {
            const cx = Math.round(p.x);
            const cy = Math.round(p.y);
            rect(ctx, 'W', cx, cy, 2, 2);
            [[-3, -2], [3, -2], [-3, 3], [3, 3], [0, -4], [0, 4]].forEach(([dx, dy]) => rect(ctx, 'Y', cx + dx, cy + dy, 1, 1));
        }
    }

    if (s.emote && EMOTES[s.emote.kind]) {
        stamp(ctx, EMOTES[s.emote.kind], Math.round(s.emote.x), Math.round(s.emote.y));
    }

    if (Array.isArray(s.notes)) {
        s.notes.forEach((n) => {
            if (EMOTES[n.kind]) stamp(ctx, EMOTES[n.kind], Math.round(n.x), Math.round(n.y));
        });
    }

    // Crisp floating pixel sparkles on reactions & prize unlocks
    if (Array.isArray(s.sparkles)) {
        s.sparkles.forEach((sp) => {
            const x = Math.round(sp.x);
            const y = Math.round(sp.y);
            rect(ctx, sp.color, x, y, 1, 1);
            if (sp.big) {
                rect(ctx, sp.color, x - 1, y, 3, 1);
                rect(ctx, sp.color, x, y - 1, 1, 3);
            }
        });
    }
}
