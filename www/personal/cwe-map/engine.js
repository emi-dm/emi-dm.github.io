// Loads the Blood engine and the CWE data. The map and the cwex terminal share
// the download; each one opens its own instance.
export const NONE = 0xffffffff;
export const LEVELS = ['Pillar', 'Class', 'Base', 'Variant', 'Compound'];
export const COLORS = ['#ffffff', '#cde45f', '#86b0ff', '#f0a3c4', '#f3c67a'];

async function fetchOk(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response;
}

let downloads;
function download() {
    downloads ??= Promise.all([
        fetchOk('/personal/cwe-map/cwe.wasm').then((r) => r.arrayBuffer()).then((bytes) => WebAssembly.compile(bytes)),
        fetchOk('/personal/cwe-map/cwe.json').then((r) => r.json()),
    ]);
    return downloads;
}

export async function openEngine() {
    const [module, data] = await download();
    const engine = (await WebAssembly.instantiate(module, {})).exports;
    engine.__wasm_call_ctors?.();

    const nodes = data.nodes.map(([id, name, level, parent, search, description, others, status, mark, year]) => ({
        id, name, level, parent, search, description, status, mark, year, children: [], allChildren: [],
        parents: parent < 0 ? [] : [parent, ...others],
        // "… ('SQL Injection')" is better known by the name in brackets
        short: name.match(/\('(.+?)'\)$/)?.[1] || name,
    }));
    nodes.forEach((node, i) => {
        if (node.parent >= 0) nodes[node.parent].children.push(i);
        node.parents.forEach((p) => nodes[p].allChildren.push(i));
    });
    nodes.forEach((node) => node.allChildren.sort((a, b) => nodes[a].id - nodes[b].id));

    const alloc = (bytes) => {
        const pointer = engine.blood_alloc(bytes, 16) >>> 0;
        if (!pointer) throw new Error('out of memory');
        return pointer;
    };
    /** Calls `fn` with each list copied into the engine's memory as (pointer, length). */
    const withLists = (lists, fn) => {
        const copies = lists.map(([Type, values]) => {
            const bytes = Math.max(1, values.length) * Type.BYTES_PER_ELEMENT;
            const pointer = alloc(bytes);
            new Type(engine.memory.buffer, pointer, values.length).set(values);
            return [pointer, values.length, bytes];
        });
        const result = fn(...copies.flatMap(([pointer, length]) => [pointer, length]));
        copies.forEach(([pointer, , bytes]) => engine.blood_free(pointer, bytes));
        return result;
    };
    const flatten = (lists) => {
        const offsets = [0];
        lists.forEach((list) => offsets.push(offsets[offsets.length - 1] + list.length));
        return [[Uint32Array, lists.flat()], [Uint32Array, offsets]];
    };

    const encoder = new TextEncoder();
    const names = [];
    const offsets = [0];
    nodes.forEach((node) => {
        for (const byte of encoder.encode(node.search)) names.push(byte);
        offsets.push(names.length);
    });
    const handle = withLists([
        [Uint32Array, nodes.map((node) => node.parent >>> 0)],
        [Uint32Array, nodes.map((node) => node.id)],
        [Uint8Array, names],
        [Uint32Array, offsets],
    ], engine.cwe_open);
    withLists(
        [...flatten(nodes.map((node) => node.parents)), ...flatten(nodes.map((node) => node.allChildren))],
        (...args) => engine.cwe_links(handle, ...args),
    );
    return { engine, handle, nodes, alloc, withLists, encoder, version: data.version };
}

/** CVEs by weakness and year, from the NVD. */
export async function loadCves() {
    return (await fetchOk('/personal/cwe-map/cve.json')).json();
}
