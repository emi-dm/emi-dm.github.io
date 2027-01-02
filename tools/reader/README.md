# Reading guide, related posts and map of the blog

A new post gets all of this without any extra markup. It only has to be in `www/blog/index.html`.

- `src/reading.blood`: which blocks have been read, by time on screen, and the time left.
- `src/related.blood`: how much two posts have in common (TF-IDF and cosine), and the layout of the map.
- `src/main.blood`: the functions that the browser calls.
- `build_posts.py`: collects the posts and their words in `www/personal/reader/posts.json`. The deployment runs it too.
- `www/personal/reader/`: the browser side. `reader.js` works in posts, and `blog-map.js` in the blog index.

The progress of each visitor stays in the `localStorage` of their browser. If a post changes its number of blocks, its progress starts again.

Build it with Blood 0.0.30, which also checks the code and runs the tests:

```bash
BLOOD=/path/to/blood tools/reader/build.sh
```
