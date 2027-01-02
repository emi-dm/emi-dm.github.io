// The emblem of each topic, in the same flat shapes as the letters. Colours come
// from the palette of the title: --c1 is the background, --c0 the main shape,
// --c3 the second one, and --c2 only goes on top of --c0.
export const EMBLEMS = {
    // Blood: a drop that breaks into pixels
    drop: `<path fill="var(--c0)" d="M60 6C76 32 94 48 94 70a34 34 0 0 1-68 0C26 48 44 32 60 6Z"/>
        <path fill="none" stroke="var(--c2)" stroke-width="8" stroke-linecap="round" d="M42 70a18 18 0 0 0 18 18"/>
        <path fill="var(--c3)" d="M88 88h14v14H88zM104 72h9v9h-9zM72 104h10v10H72zM106 106h8v8h-8z"/>`,
    // gBench: a gauge at full speed over its bars
    gauge: `<path fill="var(--c0)" d="M8 72a52 52 0 0 1 104 0H88a28 28 0 0 0-56 0Z"/>
        <path fill="var(--c3)" d="m55 66 36-37-25 45a7.500 7.500 0 1 1-11-8ZM8 84h20v28H8zM36 92h20v20H36zM64 98h20v14H64zM92 80h20v32H92z"/>`,
    // Kits: pieces that stack on the agent
    kits: `<path fill="var(--c0)" d="M10 76h100v36H10z"/><path fill="var(--c3)" d="M10 42h30a10 10 0 0 0 20 0h50v30H60a10 10 0 0 1-20 0H10z"/>
        <path fill="var(--c0)" d="M26 8h68v30H60a10 10 0 0 1-20 0H26z"/><path fill="var(--c2)" d="M24 88h12v12H24zM44 88h12v12H44zM64 88h32v12H64zM70 17h14v12H70z"/>`,
    // Sandbox: a robot inside its box
    sandbox: `<path fill="var(--c3)" d="M6 6h32v9H15v23H6zM82 6h32v32h-9V15H82zM6 82h9v23h23v9H6zM105 82h9v32H82v-9h23z"/>
        <path fill="var(--c0)" d="M56 24h8v12h22a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8V44a8 8 0 0 1 8-8h22zM38 92h12v8H38zM70 92h12v8H70z"/>
        <path fill="var(--c2)" d="M40 50h12v14H40zM68 50h12v14H68zM46 72h28v6H46z"/>`,
    // Security knowledge: a shield with the CWE tree
    shield: `<path fill="var(--c0)" d="M60 5 108 20v36c0 28-19 48-48 59C31 104 12 84 12 56V20Z"/>
        <path fill="none" stroke="var(--c2)" stroke-width="6" d="M60 36v20M36 74V56h48v18M60 56v24"/>
        <path fill="var(--c2)" d="M60 23a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM36 65a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM84 65a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM60 76a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z"/>`,
    // Copilot: a pilot with goggles
    pilot: `<path fill="var(--c0)" d="M60 10c30 0 46 20 46 48v22c0 16-22 30-46 30S14 96 14 80V58c0-28 16-48 46-48Z"/>
        <path fill="var(--c3)" d="M4 62h12v24H4zM104 62h12v24h-12z"/>
        <path fill="var(--c2)" d="M36 30h12a14 14 0 0 1 14 14v0h-4v0a14 14 0 0 1 14-14h12a14 14 0 0 1 14 14v6a14 14 0 0 1-14 14H74a14 14 0 0 1-14-10 14 14 0 0 1-14 10H36a14 14 0 0 1-14-14v-6a14 14 0 0 1 14-14ZM42 78h8v16h-8zM70 78h8v16h-8z"/>`,
    // Specification: the checked document that the code comes from
    spec: `<path fill="var(--c0)" d="M14 6h54l24 24v84H14z"/><path fill="var(--c2)" d="M68 6v24h24zM44 42h34v8H44zM44 62h34v8H44zM44 82h18v8H44zM23 44l5-5 4 4 7-8 5 5-12 13zM23 64l5-5 4 4 7-8 5 5-12 13zM23 84l5-5 4 4 7-8 5 5-12 13z"/>
        <path fill="var(--c3)" d="M84 70h32v44H84z"/><path fill="none" stroke="var(--c1)" stroke-width="5" d="m96 84-7 8 7 8M104 84l7 8-7 8"/>`,
    // Skills: looking for a new trick
    search: `<path fill="var(--c3)" d="m78 88 10-10 27 27-10 10z"/><path fill="var(--c0)" d="M50 6a44 44 0 1 1 0 88 44 44 0 0 1 0-88Z"/>
        <path fill="var(--c2)" d="M50 20c3 20 10 27 30 30-20 3-27 10-30 30-3-20-10-27-30-30 20-3 27-10 30-30Z"/>`,
};
