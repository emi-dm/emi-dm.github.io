// A post as a card with its banner: in "keep exploring" and on the map.
const COMMON = { en: 'In common:', es: 'En común:' };

export function banner(post, className = 'card-banner') {
    const picture = document.createElement('span');
    picture.className = className;
    picture.setAttribute('aria-hidden', 'true');
    picture.dataset.cover = post.cover || post.title.en;
    if (post.emblem) picture.dataset.emblem = post.emblem;
    return picture;
}

export function relatedCard(post, lang, topics) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `/blog/${post.slug}/`;
    link.textContent = post.title[lang];
    item.append(banner(post), link);
    if (topics.length) {
        const common = document.createElement('span');
        common.className = 'related__topics';
        common.textContent = `${COMMON[lang]} ${topics.join(', ')}`;
        item.append(common);
    }
    return item;
}
