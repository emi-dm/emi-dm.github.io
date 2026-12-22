# emi-dm.github.io

Personal site and blog for **Emilio Delgado**, published on GitHub Pages from the `docs/` folder.

## Structure

- **`www/`** — static source (HTML, CSS, JS, assets). Edit this folder.
- **`docs/`** — publishing root for GitHub Pages. On each push to `main`, [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs `rsync` from `www/` into `docs/` and commits if there are changes.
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

`www/arcade/index.html` is a hall with six machines and a prize stand. `/arcade/` shows the hall and `/arcade/#sqli` opens that machine.

- `cabinets.js` draws the cabinets in pixel art, with a demo of each game (`DEMOS`).
- `arcade-games.js` contains Patch-Man, Proxy Inspector and YOLO Deploy. `harness-game.js`, `tetris-game.js` and `sqli-game.js` are the other three.
- In SQL Heist the player writes real injections. `tiny-sql.js` runs them on tables in memory, and a level checks the result, not the text. To add a level, add an entry to `LEVELS` (`sqli-game.js`).
- Each game sends an `arcade:over` event with its score. `arcade.js` turns it into tokens and runs the stand; rates and prices are at the top of the file.
- `boost-effects.js` draws the boosts: `Arcade.aura` around the character of each game, and a layer of light over the screen. A game sets `Arcade.locate` in every frame so that the layer knows where the character is.
- `boosts.js` holds the state that all games share: active boosts and whether Clanky is playing. Prices and Clanky's spending are in `arcade.js`; how he plays is in the `pilot` or `autopilot` function of each game.
- Secrets are listed in `EGGS` (`arcade.js`). A game unlocks one with `Arcade.egg(id)`.
- What Clanky says is in `clanky.js`. He only speaks when something happens in the game. A game reports it with `Arcade.moment(name)`, which also plays the sound of that name (`sound.js`).
- `/arcade/#sqli=150` opens SQL Heist with a challenge of 150 points.
- People get tokens during the game, one for every `RATE` points (`arcade.js`), plus the extras in `BONUS`. `sound.js` holds the music and the effects.
- `RATE` sets the points for each token. Measure the points per minute before changing it, so that all machines pay about the same.
- A new prize needs an entry in `PRIZES` (`arcade.js`) and an icon and a way to wear it in `pixel-art.js` (`WORN`, `HELD`, `BACK` or `SHIRTS` for Emi, `CLANKY_WEAR` for Clanky), all with the same id.

Tokens, prizes and records are stored in `localStorage`, only in the visitor's browser.

## Logo

`www/personal/logo.svg` is the source, also used as the favicon. `logo-180.png` is the version for home screens.

## New blog posts

Add a folder under `www/blog/<slug>/` with `index.html`, link it from `www/blog/index.html`, and keep a `.md` copy in `content/blog/` if you want a simple text source alongside.

See [BLOG_AUTHORING.md](BLOG_AUTHORING.md) for the complete bilingual authoring guide, reusable HTML patterns, editorial conventions, validation checklist, and publishing flow.
