# Generated covers

Turns the title of a post into its cover. Each letter is a geometric piece, each word has a colour, and vowels are drawn in negative. The title repeats until the cover is full. It is written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly.

- `src/piece.blood`: the 26 letters, as distance functions.
- `src/cover.blood`: the layout, the palettes, the movement and the pixels.
- `src/main.blood`: the functions that the browser calls.
- `www/personal/covers/covers.js`: mounts a cover on each `[data-cover]` element.
- `www/personal/covers/emblems.js`: the picture of each topic, drawn by hand in SVG.

Build it with Blood 0.0.30, which also checks the code and runs the tests:

```bash
BLOOD=/path/to/blood tools/covers/build.sh
```

## Use it in a post

```html
<figure class="post-art" data-emblem="shield" data-cover="Title in English" aria-hidden="true"></figure>
```

Use the same English title in both languages and in the lists, so that the cover is always the same. Emblems available: `drop`, `gauge`, `kits`, `sandbox`, `shield`, `pilot`, `spec` and `search`. Without `data-emblem`, the letters fill the whole cover.
