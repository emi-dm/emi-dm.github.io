# Instructions for agents

Personal site and blog of Emilio Delgado: static HTML, CSS and JavaScript, with a few engines in Blood compiled to WebAssembly. There is no framework, no bundler and no `package.json`. Read [README.md](README.md) for the structure and [BLOG_AUTHORING.md](BLOG_AUTHORING.md) before you write or change a post.

## Rules

- Edit `www/`. Never edit `docs/`: the deployment overwrites it on each push to `main`.
- A push to `main` publishes the site. Do it only when Emilio asks for it.
- Everything visible exists in English and Spanish. Use `data-lang="en|es"` blocks, or `data-i18n` keys with both dictionaries in `www/personal/script.js`.
- Use the variables of `www/personal/css/tokens.css` for colours, type and radii. Check light and dark themes.
- In the dark theme, never fill a large area with lime, amber or pink: it hurts the eyes. Use dark surfaces, and keep those colours for text, buttons and small details.
- When you change a stylesheet, raise the `?v=` number of all the imports in `www/personal/style.css`.
- Do not add dependencies, trackers or external scripts.

## Add a new post

1. **Create the folder** `www/blog/YYYY-MM-DD-short-slug/`, in lowercase, with hyphens and without accents. The slug never changes after it is published.
2. **Copy the `index.html`** of a simple post, such as `2026-02-04-sdd-didactico`. Replace everything that belongs to it: `<title>`, `<meta name="description">`, the four `data-page-*` attributes, date, title, description, `.post-brand` and tags. Delete `.post-brand` if the topic has no brand.
3. **Write both versions**, in `<section data-lang="en">` and `<section data-lang="es">`, with the same sections:
   - a first paragraph that starts with `<strong>TL;DR:</strong>`;
   - sections with `<h2>`, which also make the table of contents;
   - code in `<pre><code class="language-...">`, which gets its copy button;
   - a thank you, and then the sources.
4. **Add the banner** at the end of each `.post-header`. Use the same English title in both languages:

   ```html
   <figure class="post-art" data-emblem="shield" data-cover="Title in English" aria-hidden="true"></figure>
   ```

   The emblems are in `www/personal/covers/emblems.js`: `drop`, `gauge`, `kits`, `sandbox`, `shield`, `pilot`, `spec` and `search`. If none fits the topic, draw one there with flat shapes. The letters of the title make the rest.
5. **List it first** in both `<ul class="blog-list">` of `www/blog/index.html`, with the same banner. The badge is the name of the post on the map:

   ```html
   <li data-tone="aqua">
       <span class="blog-list__icon" data-emblem="shield" data-cover="Title in English"></span>
       <span class="blog-list__meta">YYYY-MM-DD · Emi <span class="blog-list__badge">Topic · Detail</span></span>
       <a href="/blog/YYYY-MM-DD-short-slug/">Title in the language of the section</a>
       <span class="blog-list__desc">One sentence.</span>
       <span class="blog-list__arrow" aria-hidden="true">→</span>
   </li>
   ```

6. **Update the home page**: put it first in `.latest-posts` of `www/index.html`, and remove the last one so that three remain.
7. **Add the English copy** in `content/blog/<slug>.md`, with the same front matter as the others.
8. **Refresh the topics** with `python3 tools/reader/build_posts.py`.
9. **Check it** as described in "Before you finish".

The reading progress, "keep reading", the related posts and the map need nothing else. Reuse the tags of earlier posts on the same topic, because they decide what the posts have in common.

### Tone and facts

- Casual, in first person, with some humour. Jokes never change a fact.
- Do not invent figures, results, quotes or experiences. Measure or cite, and say which machine or source a figure comes from.
- Adapt the jokes to each language instead of translating them word by word.
- Emilio signs the posts, so show him the text before it is published.

## Blood engines

| Source | Output | What it does |
| --- | --- | --- |
| `tools/cwe-map/` | `www/personal/cwe-map/cwe.wasm` | CWE map and `cwex` terminal |
| `tools/hero-name/` | `www/personal/hero-name/name.wasm` | Name made of particles |
| `tools/covers/` | `www/personal/covers/covers.wasm` | Post banners |
| `tools/reader/` | `www/personal/reader/reader.wasm` | Reading guide, related posts, map of the blog |

- Use Blood 0.0.30. Run `BLOOD=/path/to/blood tools/<name>/build.sh`: it checks, tests and builds. Commit the `.wasm` with its source, because the deployment does not compile Blood.
- Blood is not Rust: pass `mut` at the call site, write one statement per line, and use `a.wrapping_mul(b)` for arithmetic that wraps. The compiler says what to write when it rejects something.
- Functions in `main.blood` marked with `@export` are the interface with the browser. A list travels as a pointer and a length, and a handle as a `BigInt`.
- After an allocation, create the views of `memory.buffer` again.

## Every interactive piece

- Works without WebAssembly: the page shows a simpler version, never a gap or an error.
- Respects `prefers-reduced-motion`.
- Stops asking for frames when nothing moves.
- Works with the keyboard and on a 320 px screen, without horizontal scrolling.
- Keeps visitor data only in `localStorage`.

## Before you finish

```bash
python3 tools/reader/build_posts.py              # if you changed a post
python3 -m http.server 8080 --directory www      # then open http://localhost:8080/
```

Look at the page in both languages, both themes, and desktop and mobile widths. Check that the console has no errors. Say what you checked and what you did not.
