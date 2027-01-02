// Loads the Blood engine (tools/reader) and passes lists to it.
let loading;

export function openReader() {
    loading ??= fetch(new URL('reader.wasm', import.meta.url)).then(async (response) => {
        if (!response.ok) throw new Error(`reader.wasm: ${response.status}`);
        const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
        instance.exports.__wasm_call_ctors?.();
        return wrap(instance.exports);
    });
    return loading;
}

/**
 * call(name, ...args): a typed array becomes a pointer and a length, and gets
 * back what the engine writes in it.
 */
export function wrap(engine) {
    function call(name, ...args) {
        const lists = [];
        const flat = args.flatMap((arg) => {
            if (!ArrayBuffer.isView(arg)) return [arg];
            const bytes = Math.max(arg.byteLength, 4);
            const pointer = engine.blood_alloc(bytes, 16) >>> 0;
            new arg.constructor(engine.memory.buffer, pointer, arg.length).set(arg);
            lists.push([arg, pointer, bytes]);
            return [pointer, arg.length];
        });
        const result = engine[name](...flat);
        lists.forEach(([list, pointer, bytes]) => {
            list.set(new list.constructor(engine.memory.buffer, pointer, list.length));
            engine.blood_free(pointer, bytes);
        });
        return result;
    }
    return { call };
}

/** The posts in one language: { posts, related(i), shared(i, j), similarity(i, j), layout(...) }. */
export function openBlog({ call }, data, lang) {
    const { names, counts, topics } = data.terms[lang];
    const post = [];
    const term = [];
    const count = [];
    counts.forEach((list, i) => {
        for (let k = 0; k < list.length; k += 2) {
            post.push(i);
            term.push(list[k]);
            count.push(list[k + 1]);
        }
    });
    const handle = call('blog_open', counts.length, names.length, Uint32Array.from(post), Uint32Array.from(term), Float32Array.from(count));
    return {
        posts: data.posts,
        related(i, limit = 3) {
            const out = new Uint32Array(limit);
            return [...out.subarray(0, call('blog_related', handle, i, out))];
        },
        /** Only words that name a topic: the rest count, but say little. */
        shared(i, j, limit = 3) {
            const out = new Uint32Array(30);
            const found = call('blog_shared', handle, i, j, out);
            return [...out.subarray(0, found)].filter((t) => topics.includes(t)).slice(0, limit).map((t) => names[t]);
        },
        similarity: (i, j) => call('blog_similarity', handle, i, j),
        layout(width, height, half) {
            const out = new Float32Array(half.length);
            call('blog_layout', handle, width, height, half, out);
            return out;
        },
    };
}

let posts;
export function loadPosts() {
    posts ??= fetch(new URL('posts.json', import.meta.url)).then((response) => {
        if (!response.ok) throw new Error(`posts.json: ${response.status}`);
        return response.json();
    });
    return posts;
}
