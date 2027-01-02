// The reading guide of every post: progress in the table of contents, where you
// left off, and what to read next. script.js loads it; posts do nothing special.
import { loadPosts, openBlog, openReader } from './engine.js';
import { banner, relatedCard } from './cards.js';
import { watchCover } from '../covers/covers.js';

const TEXT = {
    en: {
        left: (m) => `${m} min left`, done: 'Finished', read: 'read', resume: 'You were here:',
        go: 'Keep reading', dismiss: 'Close', related: 'Keep exploring', map: 'See all posts on the map',
    },
    es: {
        left: (m) => `Quedan ${m} min`, done: 'Terminado', read: 'leída', resume: 'Te quedaste en:',
        go: 'Seguir leyendo', dismiss: 'Cerrar', related: 'Para seguir leyendo', map: 'Ver todos los posts en el mapa',
    },
};
const WORDS_PER_SECOND = 230 / 60;
const article = document.querySelector('article.post-page__inner');
const slug = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop();

function add(parent, tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    parent.append(element);
    return element;
}

/** Seconds that a block takes. Code is skimmed, and figures are played with. */
function seconds(block) {
    const count = block.textContent.trim().split(/\s+/).length;
    if (block.matches('figure, .fig')) return 15;
    if (block.matches('.code-block, pre, .table-scroll, table')) return Math.min(count / WORDS_PER_SECOND / 1.5, 40);
    return Math.max(count / WORDS_PER_SECOND, 1);
}

const storage = {
    key: (lang) => `reading:${slug}:${lang}`,
    get(lang) {
        try {
            return JSON.parse(localStorage.getItem(this.key(lang)));
        } catch {
            return null;
        }
    },
    set(lang, value) {
        try {
            localStorage.setItem(this.key(lang), JSON.stringify(value));
        } catch { /* Private mode: the guide works, but forgets */ }
    },
};

/** Follows the reading of one language. Returns how to stop. */
function follow({ call }, lang) {
    const t = TEXT[lang];
    const prose = article.querySelector(`section[data-lang="${lang}"] .post-prose`);
    const toc = article.querySelector(':scope > .post-toc');
    if (!prose) return () => {};
    const sections = [null];
    const blocks = [];
    const sectionOf = [];
    for (const child of prose.children) {
        if (child.matches('h2')) sections.push(child);
        else if (!child.matches('h3, hr, .related')) {
            blocks.push(child);
            sectionOf.push(sections.length - 1);
        }
    }
    if (!blocks.length) return () => {};
    const handle = call('read_open', Float32Array.from(blocks, seconds), Uint32Array.from(sectionOf));
    const shares = new Float32Array(sections.length);
    const saved = storage.get(lang);
    // An edited post starts again: its blocks are not the same
    const known = saved?.total === blocks.length ? saved : null;
    if (known) call('read_restore', handle, Uint32Array.from(known.read));

    const links = sections.map((heading) => (heading && toc ? toc.querySelector(`a[href="#${heading.id}"]`) : null));
    const time = toc ? add(toc.querySelector('summary'), 'span', 'post-toc__time') : null;
    const marked = new Set();
    let resume = null;
    let moved = false;
    let lastInput = performance.now();

    function place() {
        const tops = blocks.map((block) => block.getBoundingClientRect());
        call('read_place', handle, Float32Array.from(tops, (box) => box.top + scrollY), Float32Array.from(tops, (box) => box.bottom + scrollY));
        tick(0);
    }

    function tick(dt) {
        const line = scrollY + innerHeight * 0.45;
        const atEnd = scrollY + innerHeight >= blocks.at(-1).getBoundingClientRect().bottom + scrollY;
        const left = call('read_look', handle, scrollY + 70, scrollY + innerHeight * 0.9, line, dt, shares);
        if (time) time.textContent = atEnd || left < 5 ? t.done : t.left(Math.max(1, Math.round(left / 60)));
        links.forEach((link, i) => {
            if (!link || marked.has(i) || shares[i] < 0.6) return;
            marked.add(i);
            link.classList.add('is-read');
            add(link, 'span', 'sr-only', ` (${t.read})`);
        });
        if (dt && moved) save(atEnd);
    }

    function save(atEnd) {
        const flags = new Uint32Array(blocks.length);
        const at = call('read_blocks', handle, flags);
        const read = [];
        flags.forEach((flag, i) => flag && read.push(i));
        storage.set(lang, { total: blocks.length, read, at, done: atEnd || Boolean(known?.done) });
    }

    function offer() {
        const heading = sections[sectionOf[known.at]];
        if (!heading) return;
        resume = add(document.body, 'aside', 'resume');
        const label = add(resume, 'p', '', `${t.resume} `);
        add(label, 'strong', '', heading.textContent);
        const go = add(resume, 'button', 'btn-primary', t.go);
        const close = add(resume, 'button', 'resume__close', '×');
        go.type = 'button';
        close.type = 'button';
        close.setAttribute('aria-label', t.dismiss);
        go.addEventListener('click', () => {
            const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
            scrollTo({ top: blocks[known.at].getBoundingClientRect().top + scrollY - 110, behavior: calm ? 'auto' : 'smooth' });
            dismiss();
        });
        close.addEventListener('click', dismiss);
    }
    function dismiss() {
        resume?.remove();
        resume = null;
    }

    // On a small screen the table of contents covers the text it points to
    toc?.addEventListener('click', (event) => {
        if (event.target.closest('a') && matchMedia('(max-width: 920px)').matches) toc.querySelector('details').open = false;
    });
    place();
    if (known && !known.done && !location.hash && scrollY < innerHeight) offer();

    const wake = () => { lastInput = performance.now(); };
    const scrolled = () => {
        wake();
        moved = true;
        if (resume && scrollY > innerHeight * 1.5) dismiss();
    };
    // Four times a second is enough, and nothing runs in a hidden or forgotten tab
    const timer = setInterval(() => {
        if (!document.hidden && performance.now() - lastInput < 60000) tick(0.25);
    }, 250);
    const resized = new ResizeObserver(place);
    resized.observe(prose);
    addEventListener('scroll', scrolled, { passive: true });
    addEventListener('pointermove', wake, { passive: true });
    addEventListener('keydown', wake);
    return () => {
        clearInterval(timer);
        resized.disconnect();
        removeEventListener('scroll', scrolled);
        removeEventListener('pointermove', wake);
        removeEventListener('keydown', wake);
        dismiss();
        call('read_close', handle);
    };
}

/** What to read next, at the end of both languages. */
function suggest(reader, data) {
    const current = data.posts.findIndex((post) => post.slug === slug);
    if (current < 0) return;
    for (const lang of ['en', 'es']) {
        const section = article.querySelector(`section[data-lang="${lang}"]`);
        if (!section) continue;
        const blog = openBlog(reader, data, lang);
        const box = add(section, 'aside', 'related');
        add(box, 'h2', '', TEXT[lang].related);
        const list = add(box, 'ul');
        blog.related(current, 3).forEach((other) => {
            const card = relatedCard(data.posts[other], lang, blog.shared(current, other));
            list.append(card);
            watchCover(card.querySelector('[data-cover]'));
        });
        add(box, 'a', 'related__map', TEXT[lang].map).href = '/blog/#map';
    }
    // A post that comes without a picture gets its banner
    article.querySelectorAll('.post-header').forEach((header) => {
        if (header.querySelector('figure')) return;
        const picture = banner(data.posts[current], 'post-art');
        header.append(picture);
        watchCover(picture);
    });
}

const reader = await openReader();
const start = () => follow(reader, document.documentElement.lang === 'es' ? 'es' : 'en');
let stop = start();
// script.js rebuilds the table of contents when the language changes
new MutationObserver(() => {
    stop();
    stop = start();
}).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
loadPosts().then((data) => suggest(reader, data)).catch((error) => console.warn('Related posts:', error));
