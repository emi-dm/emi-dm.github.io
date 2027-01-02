# Instructions for agents

Personal site and blog of Emilio Delgado: static HTML, CSS and JavaScript, with a few engines in Blood compiled to WebAssembly. There is no framework, no bundler and no `package.json`. Read [README.md](README.md) for the structure and [BLOG_AUTHORING.md](BLOG_AUTHORING.md) before you write or change a post.

## Rules

- Edit `www/`. Never edit `docs/`: the deployment overwrites it on each push to `main`.
- A push to `main` publishes the site. Do it only when Emilio asks for it.
- Everything visible exists in English and Spanish. Use `data-lang="en|es"` blocks, or `data-i18n` keys with both dictionaries in `www/personal/script.js`.
- Use the variables of `www/personal/css/tokens.css` for colours, type and radii. Check light and dark themes.
- When you change a stylesheet, raise the `?v=` number of all the imports in `www/personal/style.css`.
- Do not add dependencies, trackers or external scripts.

## Posts

- Tone: casual, first person, with some humour, and a thank you at the end. Jokes never change a fact.
- Do not invent figures, results, quotes or experiences. Measure or cite, and say which machine or source a figure comes from.
- Write both languages with the same content. Adapt the jokes instead of translating them word by word.
- Keep the slug once it is published.
- A post only has to be listed in `www/blog/index.html`, in both languages. It then gets its reading progress, "keep reading", related posts, place on the map and banner.
- Give it a banner of its topic: use `data-cover` with the English title and `data-emblem` with an emblem of `www/personal/covers/emblems.js`. Draw a new one there, with flat shapes, if none fits. Use the same pair in the post, the blog index and the home page.
- Put the three newest posts in `#writing` of `www/index.html`, and update the English copy in `content/blog/`.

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
