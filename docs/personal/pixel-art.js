// Pixel art for the arcade: the drawing helpers and the icon of every prize.
// The prizes that mini Emi wears are modelled in 3D in mascot.js.
// One letter per color; a dot leaves the pixel empty
const INK = {
    H: '#2f1c18', h: '#6b4332', S: '#eeb68a', s: '#cf8d62', b: '#1c100e', B: '#7a4f3a', M: '#c4604f', E: '#3b1f16',
    W: '#ffffff', N: '#aab4c8', T: '#262a42', t: '#424a70', J: '#3f66b5', j: '#2c4a8a', K: '#0a1228', k: '#2b3654',
    Y: '#ffd23f', y: '#d99a12', O: '#ff8354', R: '#ef4b4b', r: '#a82a3a', P: '#ff4fa3', p: '#b0206a',
    V: '#8a63ff', v: '#5f38d6', C: '#5ff2ea', c: '#19a9c9', G: '#41d6a4', g: '#148a63', L: '#2f78ff', l: '#1450c4',
    D: '#a9c0e6', d: '#5b7fc4', I: '#f3ead3', i: '#cfc3a3',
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
    neon: ['#ff4fa3', '#b0206a'],
    goldbox: ['#ffc933', '#c98a0c'],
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
const CODE_ROWS = 6;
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

function drawContainer(ctx, paint, typed) {
    const [main, dark] = CONTAINERS[paint];
    rect(ctx, main, 37, 30, 39, 26);
    rect(ctx, dark, 37, 30, 39, 2);
    rect(ctx, dark, 37, 54, 39, 2);
    [39, 41, 71, 73].forEach((x) => rect(ctx, dark, x, 33, 1, 20));
    rect(ctx, 'K', 43, 33, 27, 20);
    drawCode(ctx, typed, 45, 34);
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
