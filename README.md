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

## Mascot

`www/personal/mascot.js` moves mini Emi and holds his lines: add new posts to `LINES`. `drawScene` in `www/personal/pixel-art.js` draws him, Clanky and their prizes in pixel art, on a grid of 76 × 56.

He also wears the prizes from the arcade.

## Arcade

`www/arcade/index.html` is a hall with three classic machines and a prize stand. `/arcade/` shows the hall and `/arcade/#pinball` opens that machine.

- `cabinets.js` draws the cabinets in pixel art, with a demo of each game (`DEMOS`).
- `arcade-games.js` contains Pac-Man. `tetris-game.js` and `pinball-game.js` are the other two machines.
- Each game sends an `arcade:over` event with its score. `arcade.js` turns it into tokens and runs the stand; rates and prices are at the top of the file.
- `boost-effects.js` draws the boosts: `Arcade.aura` around the character/ball of each game, and a layer of light over the screen. A game sets `Arcade.locate` in every frame so that the layer knows where the character is.
- `boosts.js` holds the state that all games share: active boosts and whether Clanky is playing. Prices and Clanky's spending are in `arcade.js`; how he plays is in the `pilot` or `autopilot` function of each game.
- Secrets are listed in `EGGS` (`arcade.js`). A game unlocks one with `Arcade.egg(id)`.
- What Clanky says is in `clanky.js`. He only speaks when something happens in the game. A game reports it with `Arcade.moment(name)`, which also plays the sound of that name (`sound.js`).
- `/arcade/#pinball=1500` opens Neon Pinball with a challenge of 1500 points.
- People get tokens during the game, one for every `RATE` points (`arcade.js`), plus the extras in `BONUS`. `sound.js` holds the music and the effects.
- A new prize needs an entry in `PRIZES` (`arcade.js`) and an icon and a way to wear it in `pixel-art.js` (`WORN`, `HELD`, `BACK` or `SHIRTS` for Emi, `CLANKY_WEAR` for Clanky), all with the same id.

Tokens, prizes and records are stored in `localStorage`, only in the visitor's browser.

## Styles

`www/personal/style.css` imports modular stylesheets under `www/personal/css/` (`tokens.css`, `base.css`, `layout.css`, `home.css`, `cwe-map.css`, `covers.css`, `blog.css`, `figures.css`, `reader.css`, and `arcade.css`).

## Logo

`www/personal/logo.svg` is the source, also used as the favicon. `logo-180.png` is the version for home screens.

## New blog posts

Add a folder under `www/blog/<slug>/` with `index.html`, link it from `www/blog/index.html`, and keep a `.md` copy in `content/blog/` if you want a simple text source alongside.

See [BLOG_AUTHORING.md](BLOG_AUTHORING.md) for the complete bilingual authoring guide, reusable HTML patterns, editorial conventions, validation checklist, and publishing flow.
