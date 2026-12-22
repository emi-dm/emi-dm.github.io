// Shared by all the machines: the active boosts and whether Clanky is at the controls.
// arcade.js sells the boosts and starts Clanky; each game asks here what applies to it.
// What the boosts look like is in boost-effects.js.
window.Arcade = (function () {
    const until = { slow: 0, double: 0 };
    const LENGTH = { slow: 8000, double: 15000 };
    let shield = false;

    const left = (kind) => (kind === 'shield' ? Number(shield) : Math.max(0, until[kind] - performance.now()));
    return {
        // Id of the machine Clanky is playing, or null
        pilot: null,
        // Clanky has played part of this game: it does not count as a record
        assisted: false,
        left,
        use(kind) {
            if (kind === 'shield') shield = true;
            else until[kind] = performance.now() + LENGTH[kind];
            // Games without a clock react to the event instead
            window.dispatchEvent(new CustomEvent('arcade:boost', { detail: kind }));
        },
        clear() {
            shield = false;
            until.slow = 0;
            until.double = 0;
        },
        // Something happened in the game: it has a sound, and Clanky may comment on it
        moment: (name) => window.dispatchEvent(new CustomEvent('arcade:moment', { detail: name })),
        // Secrets count only for people, not for Clanky
        egg(id) {
            if (!this.assisted) window.dispatchEvent(new CustomEvent('arcade:egg', { detail: id }));
        },
        // Multiplies the time that passes in the game
        speed: () => (left('slow') ? 0.5 : 1),
        points: (points) => (left('double') ? points * 2 : points),
        // True if the shield takes the hit; it works only once
        absorb() {
            const had = shield;
            shield = false;
            // boost-effects.js breaks the dome
            if (had) window.dispatchEvent(new CustomEvent('arcade:absorb'));
            return had;
        },
        // How much of the boost remains, from 1 to 0
        share: (kind) => (kind === 'shield' ? Number(shield) : left(kind) / LENGTH[kind]),
    };
})();
