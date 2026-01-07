/**
 * Computes 1D Elementary Cellular Automaton
 * @param {number} rule - Rule number (0-255)
 * @param {Uint8Array} initial - Initial row state (0s and 1s)
 * @param {number} steps - Number of steps to evolve
 * @returns {Uint8Array} Flattened array of size width * (steps + 1)
 */
export function computeECA(rule, initial, steps) {
    const width = initial.length;
    const height = steps + 1;
    const grid = new Uint8Array(width * height);

    // Set initial row
    grid.set(initial, 0);

    // Precompute rule set (8 binary states)
    // rule is typically given as: 111 110 101 100 011 010 001 000
    //                           128 64  32  16  8   4   2   1
    // We want an array where patterns[left][center][right] gives the new state
    // Or simpler: ruleSet[left*4 + center*2 + right]
    const ruleSet = new Uint8Array(8);
    for (let i = 0; i < 8; i++) {
        ruleSet[i] = (rule >> i) & 1;
    }

    // Iterate rows
    for (let y = 0; y < steps; y++) {
        const currentRowOffset = y * width;
        const nextRowOffset = (y + 1) * width;

        for (let x = 0; x < width; x++) {
            // Periodic boundary conditions (wrapping) or 0-padded?
            // Wolfram definitions usually assume infinite background 0.
            // For finite grid, wrapping is common, or assume 0 boundary.
            // We will implement wrapping for now as it's cleaner visually.

            const left = grid[currentRowOffset + ((x - 1 + width) % width)];
            const center = grid[currentRowOffset + x];
            const right = grid[currentRowOffset + ((x + 1) % width)];

            const patternIndex = (left << 2) | (center << 1) | right;
            grid[nextRowOffset + x] = ruleSet[patternIndex];
        }
    }

    return grid;
}

export function createInitialCondition(type, width, extras = {}) {
    const arr = new Uint8Array(width);
    if (type === 'random') {
        const prob = extras.probability !== undefined ? extras.probability : 0.5;
        for (let i = 0; i < width; i++) {
            arr[i] = Math.random() < prob ? 1 : 0;
        }
    } else if (type === 'deterministic') {
        // Default to center 1 if no sequence provided
        const seq = extras.sequence || '1';
        const start = Math.floor((width - seq.length) / 2);
        for (let i = 0; i < seq.length; i++) {
            const t = start + i;
            if (t >= 0 && t < width) {
                arr[t] = seq[i] === '1' ? 1 : 0;
            }
        }
    }
    return arr;
}
