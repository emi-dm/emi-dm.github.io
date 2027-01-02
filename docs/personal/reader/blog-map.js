// The map of the blog: every post in posts.json, closer the more they share.
// Blood (tools/reader) compares the posts and places the cards.
import { loadPosts, openBlog, openReader } from './engine.js';
import { banner } from './cards.js';
import { watchCover } from '../covers/covers.js';

const TEXT = {
    en: {
        title: 'How the posts connect', hint: 'The closer two posts are, the more they have in common. Choose one to see its connections.',
        common: (a, b, topics) => `${a} and ${b} share: ${topics}`,
    },
    es: {
        title: 'Cómo se conectan los posts', hint: 'Cuanto más cerca están dos posts, más tienen en común. Elige uno para ver sus conexiones.',
        common: (a, b, topics) => `${a} y ${b} comparten: ${topics}`,
    },
};
const SVG = 'http://www.w3.org/2000/svg';

function build(host, reader, data, lang) {
    const t = TEXT[lang];
    const blog = openBlog(reader, data, lang);
    const title = document.createElement('h2');
    title.textContent = t.title;
    const hint = document.createElement('p');
    hint.className = 'blog-map__hint';
    hint.setAttribute('role', 'status');
    hint.textContent = t.hint;
    const stage = document.createElement('div');
    stage.className = 'blog-map__stage';
    const lines = document.createElementNS(SVG, 'svg');
    lines.setAttribute('aria-hidden', 'true');
    const list = document.createElement('ul');
    stage.append(lines, list);
    host.append(title, hint, stage);

    const cards = blog.posts.map((post) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `/blog/${post.slug}/`;
        link.title = post.title[lang];
        link.append(banner(post), Object.assign(document.createElement('span'), { className: 'blog-map__name', textContent: post.topic }));
        link.append(Object.assign(document.createElement('span'), { className: 'sr-only', textContent: `: ${post.title[lang]}` }));
        item.append(link);
        list.append(item);
        watchCover(item.querySelector('[data-cover]'));
        return link;
    });

    // Each post is tied to the two it resembles most
    const pairs = new Map();
    blog.posts.forEach((_, i) => blog.related(i, 2).forEach((j) => {
        const [a, b] = [Math.min(i, j), Math.max(i, j)];
        const topics = blog.shared(a, b);
        if (topics.length) pairs.set(`${a}-${b}`, { a, b, topics, strength: blog.similarity(a, b) });
    }));
    const ties = [...pairs.values()].map((pair) => {
        const line = document.createElementNS(SVG, 'line');
        line.style.strokeWidth = `${Math.min(1.5 + pair.strength * 30, 7)}px`;
        lines.append(line);
        return { ...pair, line };
    });

    function choose(i) {
        const mine = ties.filter((tie) => tie.a === i || tie.b === i);
        stage.classList.toggle('has-choice', i !== null);
        ties.forEach((tie) => tie.line.classList.toggle('is-on', mine.includes(tie)));
        cards.forEach((card, k) => card.classList.toggle('is-on', k === i || mine.some((tie) => tie.a === k || tie.b === k)));
        const best = mine.sort((x, y) => y.strength - x.strength)[0];
        const other = best && (best.a === i ? best.b : best.a);
        hint.textContent = best ? t.common(blog.posts[i].topic, blog.posts[other].topic, best.topics.join(', ')) : t.hint;
    }
    cards.forEach((card, i) => {
        card.addEventListener('pointerenter', () => choose(i));
        card.addEventListener('focus', () => choose(i));
        card.addEventListener('blur', () => choose(null));
    });
    stage.addEventListener('pointerleave', () => choose(null));

    let last = 0;
    new ResizeObserver(() => {
        const width = stage.clientWidth;
        if (!width || width === last) return;
        last = width;
        const half = Float32Array.from(cards.flatMap((card) => [card.offsetWidth / 2, card.offsetHeight / 2]));
        // Room for the cards to spread, whatever their number
        const area = cards.reduce((sum, card) => sum + (card.offsetWidth + 18) * (card.offsetHeight + 18), 0);
        const height = Math.max((area * (width < 560 ? 1.45 : 2.1)) / width, 300);
        stage.style.height = `${height}px`;
        const place = blog.layout(width, height, half);
        cards.forEach((card, i) => {
            card.style.left = `${place[i * 2] - half[i * 2]}px`;
            card.style.top = `${place[i * 2 + 1] - half[i * 2 + 1]}px`;
        });
        lines.setAttribute('viewBox', `0 0 ${width} ${height}`);
        ties.forEach(({ a, b, line }) => {
            line.setAttribute('x1', place[a * 2]);
            line.setAttribute('y1', place[a * 2 + 1]);
            line.setAttribute('x2', place[b * 2]);
            line.setAttribute('y2', place[b * 2 + 1]);
        });
    }).observe(stage);
}

const hosts = document.querySelectorAll('[data-blog-map]');
if (hosts.length) {
    try {
        const [reader, data] = await Promise.all([openReader(), loadPosts()]);
        // An entry of the list that comes without a picture gets its banner
        document.querySelectorAll('.blog-list li:not(:has(.blog-list__icon))').forEach((item) => {
            const post = data.posts.find(({ slug }) => item.querySelector(`a[href="/blog/${slug}/"]`));
            if (!post) return;
            item.prepend(banner(post, 'blog-list__icon'));
            watchCover(item.firstElementChild);
        });
        hosts.forEach((host) => build(host, reader, data, host.closest('[data-lang]').dataset.lang));
        if (location.hash === '#map') document.querySelector('section:not([hidden]) [data-blog-map]')?.scrollIntoView();
    } catch (error) {
        console.warn('Blog map:', error);
    }
}
