/**
 * Crisp Pixel-Art Icon & Sprite Library (SVG crispEdges — razor sharp on Retina).
 * Automatically hydrates any element with `data-px="<sprite>"`.
 */
(function () {
    const PALETTE = {
        W: '#f8fafc',
        S: '#cbd5e1',
        G: '#64748b',
        K: '#0f172a',
        B: '#60a5fa',
        C: '#38bdf8',
        D: '#2563eb',
        V: '#a78bfa',
        P: '#f472b6',
        E: '#34d399',
        Y: '#facc15',
        O: '#fb923c',
        R: '#f87171',
    };

    const SPRITES = {
        terminal: [
            '............',
            '.GGGGGGGGGG.',
            '.GKKKKKKKKG.',
            '.GKCKKKKKKG.',
            '.GKKCKKKKKG.',
            '.GKKKCKKKKG.',
            '.GKKCKKKKKG.',
            '.GKCKWWWKGG.',
            '.GKKKKKKKKG.',
            '.GGGGGGGGGG.',
            '............',
            '............',
        ],
        path: [
            '.......YYYY.',
            '.......YOOY.',
            '.......Y....',
            '.......Y....',
            '....CCCY....',
            '...CKKKC....',
            '...C...C....',
            '.BBB........',
            '.BKB........',
            '.BBBBBBBBBB.',
            '............',
            '............',
        ],
        flask: [
            '....SSSS....',
            '.....SS.....',
            '.....SS.....',
            '....SKKS....',
            '...SKKKKS...',
            '..SKCCCCKS..',
            '.SKCCWWCCKS.',
            '.SKCCCCCCKS.',
            '.SKVVCCVVKS.',
            '..SSSSSSSS..',
            '............',
            '............',
        ],
        rocket: [
            '.....RR.....',
            '....RRRR....',
            '...RWWWWR...',
            '...RWCCWR...',
            '...RWWWWR...',
            '..RRWWWWRR..',
            '.RRRWWWWRRR.',
            '.R..WWWW..R.',
            '....OYYO....',
            '.....OO.....',
            '.....Y......',
            '............',
        ],
        chip: [
            '...G..G..G..',
            '..SSSSSSSS..',
            '.GSKKKKKKSG.',
            '..SKCCCCKS..',
            '.GSKCWWCKSG.',
            '..SKCWWCKS..',
            '.GSKCCCCKSG.',
            '..SKKKKKKS..',
            '.GSSSSSSSSG.',
            '...G..G..G..',
            '............',
            '............',
        ],
        gamepad: [
            '............',
            '..SSSSSSSS..',
            '.SKKKKKKKKS.',
            '.SKWKKKKPKS.',
            '.SKWWKKPPKS.',
            '.SKWKKCCKKS.',
            '.SKKKKKKKKS.',
            '.SSKKKKKKSS.',
            '.SS..SS..SS.',
            '............',
            '............',
            '............',
        ],
        scroll: [
            '..YYYYYYYY..',
            '.YWWWWWWWWY.',
            '.YWBBBBBBWY.',
            '.YWWWWWWWWY.',
            '.YWGGGGGGWY.',
            '.YWWWWWWWWY.',
            '.YWGGGGGGWY.',
            '.YWWWWWWWWY.',
            '.YWWWWWWWWY.',
            '..YYYYYYYY..',
            '............',
            '............',
        ],
        code: [
            '............',
            '............',
            '...C....C...',
            '..CC....CC..',
            '.CC..VV..CC.',
            'CC...VV...CC',
            '.CC..VV..CC.',
            '..CC....CC..',
            '...C....C...',
            '............',
            '............',
            '............',
        ],
        brain: [
            '...PPPPPP...',
            '..PPWWWWPP..',
            '.PPWVVVVWPP.',
            '.PWVVCCVVWP.',
            '.PWVCCCCVWP.',
            '.PPVVVVVVPP.',
            '..PPVVVVPP..',
            '...PP..PP...',
            '.....YY.....',
            '....YYYY....',
            '............',
            '............',
        ],
        gradcap: [
            '............',
            '.....BB.....',
            '...BBBBBB...',
            '.BBBBBBBBBB.',
            'BBBBBBBBBBBB',
            '..BBBBBBBB.Y',
            '...BBKKBB..Y',
            '...BBBBBB..Y',
            '....BBBB..YY',
            '............',
            '............',
            '............',
        ],
        duck: [
            '............',
            '....YYYY....',
            '...YYYYYY...',
            '...YYYKYOO..',
            '...YYYYYO...',
            '.Y.YYYYY....',
            '.YYYYYYYY...',
            '.YYYYYYYY...',
            '..YYYYYY....',
            '............',
            '............',
            '............',
        ],
        star: [
            '.....Y......',
            '.....Y......',
            '....YYY.....',
            '..YYYYYYY...',
            '....YYY.....',
            '.....Y......',
            '.....Y......',
        ],
        quill: [
            '........CC..',
            '.......CCC..',
            '......CCWC..',
            '.....CCWW...',
            '....CCWW....',
            '...CCWW.....',
            '..CCW.......',
            '.CC.........',
            '.W..........',
            'SSSSSSS.....',
            '............',
            '............',
        ],
    };

    const NS = 'http://www.w3.org/2000/svg';

    function makeSprite(name) {
        const rows = SPRITES[name];
        if (!rows) return null;
        const h = rows.length;
        const w = rows[0].length;
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        svg.setAttribute('shape-rendering', 'crispEdges');
        svg.setAttribute('aria-hidden', 'true');
        svg.classList.add('px-sprite', `px-sprite--${name}`);

        rows.forEach((row, y) => {
            for (let x = 0; x < row.length; x++) {
                const ch = row[x];
                if (ch === '.' || !PALETTE[ch]) continue;
                const r = document.createElementNS(NS, 'rect');
                r.setAttribute('x', String(x));
                r.setAttribute('y', String(y));
                r.setAttribute('width', '1');
                r.setAttribute('height', '1');
                r.setAttribute('fill', PALETTE[ch]);
                svg.appendChild(r);
            }
        });
        return svg;
    }

    function hydrate() {
        document.querySelectorAll('[data-px]').forEach((el) => {
            if (el.dataset.pxReady) return;
            const sprite = makeSprite(el.dataset.px);
            if (!sprite) return;
            el.dataset.pxReady = '1';
            el.replaceChildren(sprite);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hydrate, { once: true });
    } else {
        hydrate();
    }
})();
