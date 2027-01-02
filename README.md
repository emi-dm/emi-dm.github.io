# emi-dm.github.io

Personal site and blog for **Emilio Delgado**, published on GitHub Pages from the `docs/` folder.

Agents: start with [AGENTS.md](AGENTS.md).

## Structure

- **`www/`** — static source (HTML, CSS, JS, assets). Edit this folder.
- **`docs/`** — publishing root for GitHub Pages. On each push to `main`, [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs `rsync` from `www/` into `docs/` and commits if there are changes.
- **`tools/cwe-map/`** — source of the interactive CWE map on the home page: a Blood engine compiled to WebAssembly. See its [README](tools/cwe-map/README.md).
- **`tools/hero-name/`** — source of the particles of the name in the header, also in Blood. See its [README](tools/hero-name/README.md).
- **`tools/covers/`** — source of the generated post covers, also in Blood. See its [README](tools/covers/README.md).
- **`tools/reader/`** — source of the reading guide, the related posts and the map of the blog, also in Blood. See its [README](tools/reader/README.md).
- **`content/`** — optional Markdown copies of blog posts and the intro doc (reference only; the live site uses the HTML under `www/`).

## Local preview

Serve the site from the repo root (paths like `/personal/` resolve correctly):

```bash
python3 -m http.server 8080 --directory www
```

Then open `http://localhost:8080/`.

## Styles

`www/personal/style.css` imports modular stylesheets under `www/personal/css/` (`tokens.css`, `base.css`, `layout.css`, `home.css`, `cwe-map.css`, `covers.css`, `blog.css`, `figures.css`, and `reader.css`).

## Logo

`www/personal/logo.svg` is the source, also used as the favicon. `logo-180.png` is the version for home screens.

## New blog posts

Add a folder under `www/blog/<slug>/` with `index.html`, link it from `www/blog/index.html`, and keep a `.md` copy in `content/blog/` if you want a simple text source alongside.

See [BLOG_AUTHORING.md](BLOG_AUTHORING.md) for the complete bilingual authoring guide, reusable HTML patterns, editorial conventions, validation checklist, and publishing flow.
