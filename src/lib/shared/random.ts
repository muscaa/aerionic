/** FNV-1a — turns any string into a stable 32-bit seed. */
export function hash(value: string | number) {
    const s = String(value);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/**
 * Mulberry32. Same seed, same sequence — used wherever generated output has to
 * render identically on every request (demo data, site plans).
 */
export function seeded(seed: number) {
    let a = seed | 0;
    return function next() {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export type Random = ReturnType<typeof seeded>;

/** Picks from `[value, weight]` pairs in proportion to their weights. */
export function weighted<T>(random: Random, options: readonly (readonly [T, number])[]) {
    const total = options.reduce((sum, [, weight]) => sum + weight, 0);
    let roll = random() * total;
    for (const [value, weight] of options) {
        if ((roll -= weight) < 0) return value;
    }
    return options[0][0];
}

export function pick<T>(random: Random, options: readonly T[]) {
    return options[Math.floor(random() * options.length)];
}
