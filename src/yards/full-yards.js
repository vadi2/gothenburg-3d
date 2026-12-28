// What a yard for goods is full of, as BLOCKS, STONES and TANKS of src/yards/far.js: walls, open containers, rows of anything, pallets. Places and sizes in m, turn in degrees as in BLOCKS.
const luck = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const tidy = (v) => +v.toFixed(2);
/** Degrees, as in BLOCKS, of what points from the first place to the second. */
export const heading = (x0, z0, x1, z1) => +((Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI).toFixed(1);

/** A wall from point to point, `high` m. */
export const wall = (points, high, wide = 0.8, colour = '#a29d92') => points.slice(1).map(([x, z], i) => { const [u, v] = points[i]; return [(x + u) / 2, (z + v) / 2, Math.hypot(x - u, z - v) + wide, wide, high, heading(u, v, x, z), colour]; });
/** Something straight from one place to the other, at `lift` m. */
export const beam = (x0, z0, x1, z1, wide, tall, colour, lift) => [(x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), wide, tall, heading(x0, z0, x1, z1), colour, lift];
/** An open container, `turn` 0 for one that lies from west to east: dark inside, or with what fills it. */
export const skip = (x, z, turn = 0, colour = '#8a4a3a', long = 6, wide = 2.45, filled = '#3a3532') => [[x, z, long, wide, 2, turn, colour], [x, z, long - 0.3, wide - 0.3, 0.03, turn, filled, 2]];
/** `n` places from one to the other, both included. */
export const between = (x0, z0, x1, z1, n) => Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) : 0; return [tidy(x0 + (x1 - x0) * t), tidy(z0 + (z1 - z0) * t)]; });
/** Pallets side by side in `rows` rows: the first from x0, z0 to x1, z1 with `n` of them, the others behind it, each moved by [dx, dz]. Of a hundred `full` are there; no two are quite alike. For STONES. */
export const pallets = ([x0, z0, x1, z1], n, rows, [dx, dz], colours, full = 90) => Array.from({ length: rows }, (_, k) => between(x0 + dx * k, z0 + dz * k, x1 + dx * k, z1 + dz * k, n)).flat().flatMap(([x, z]) => {
  const l = luck(x, z), m = luck(z, x);
  return l * 100 > full ? [] : [[x, z, 1.15, 0.95, tidy(0.6 + 0.5 * m), heading(x0, z0, x1, z1) + tidy(8 * m - 4), colours[Math.floor(m * 97) % colours.length]]];
});
