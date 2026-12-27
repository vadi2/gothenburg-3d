// The quays by the halls on the river, x 1985 to 2120, z -3770 to -3435 (T74): docs/reference/marieholm.md. See ../far.js.
// Places, sizes and colours are read off the city's aerial photo of 2025 (CC0), metres, x east and z south. How high the conveyors, their towers and the crane rails are is a guess.
const CONCRETE = '#918b81', KERB = '#857f75', TIMBER = '#6a5d4d', STEEL = '#8d9496', BELT = '#8fa9b3', RUST = '#8a6a50', SKIP = '#2a9a80';
const DEPTH = 3; // m: how far walls and posts reach below the ground, into the water

/** A block along the line from one point to the other. */
const beam = (x0, z0, x1, z1, wide, tall, colour, lift) => [(x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), wide, tall, (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI, colour, lift];
/** Points every `step` m along that line. */
const along = (x0, z0, x1, z1, step) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / step); return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n]); };

/** Concrete from its edge, seen from the north with the river on the right, `deep` m inland; a kerb and fenders of timber along the edge. */
function quay(x0, z0, x1, z1, deep) {
  const l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = -(x1 - x0) / l, from = (d) => [x0 + nx * d, z0 + nz * d, x1 + nx * d, z1 + nz * d];
  const [ax, az, bx, bz] = from(0.5), [ex, ez, fx, fz] = from(0.2), [cx, cz, dx, dz] = from(deep);
  return {
    ring: [[ax, az], [bx, bz], [dx, dz], [cx, cz]],
    top: ['#9a9184', [[ex, ez], [fx, fz], [dx, dz], [cx, cz]]],
    blocks: [beam(...from(deep / 2), deep, DEPTH, CONCRETE, -DEPTH), beam(...from(0.2), 0.4, 0.3, KERB, 0.05), ...along(...from(-0.15), 2.4).map(([x, z]) => [x, z, 0.3, 0.3, DEPTH + 0.2, 0, TIMBER, -DEPTH])],
  };
}
const QUAY_LIST = [quay(2096.5, -3739, 2078, -3681, 9.5), quay(2068.5, -3654.5, 2060.5, -3629, 10), quay(2005.8, -3487, 1998, -3461, 25)];

/** Where the river of the map lies over them: here one may ride. */
export const QUAYS = QUAY_LIST.map((q) => q.ring);

/** What one sees of them from above: with it nothing grows there. */
export const COURTS = QUAY_LIST.map((q) => q.top);

const LEG = 0.28; // m: thinner than what far-yards.js takes for a wall, so a post
const TURN = 17, COS = Math.cos((TURN * Math.PI) / 180), SIN = Math.sin((TURN * Math.PI) / 180); // how the quays and the hall lie
/** A tower over the shed at x, z, and its covered conveyor into the wall of the hall. */
const loader = (x, z, x1, z1) => [
  ...[[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].map(([i, j]) => [x + i * COS + j * SIN, z - i * SIN + j * COS, LEG, LEG, 7, TURN, STEEL]),
  [x, z, 3.6, 3.6, 2.6, TURN, '#c9ccc8', 6.8], beam(x, z, x1, z1, 1.5, 1.6, BELT, 7),
  ...[0.4, 0.7].map((t) => [x + (x1 - x) * t, z + (z1 - z) * t, 0.3, 1.3, 7.1, (Math.atan2(z - z1, x1 - x) * 180) / Math.PI, STEEL]),
];
/** Two rails side by side from a post by the river into the wall of the hall; wet: the posts stand in the water. */
const rails = (x0, z0, x1, z1, wet) => [-0.6, 0.6].flatMap((d) => [beam(x0, z0 + d, x1, z1 + d, 0.3, 0.5, RUST, 6), wet ? [x0, z0 + d, LEG, LEG, DEPTH + 6.1, 0, RUST, -DEPTH] : [x0, z0 + d, LEG, LEG, 6.1, 0, RUST]]);

export const BLOCKS = [
  ...QUAY_LIST.flatMap((q) => q.blocks),
  // Between the two northern ones the deck is gone: the timbers that bore it
  ...along(2077.6, -3678, 2069.8, -3656.5, 2.3).flatMap(([x, z]) => [beam(x, z, x + 7.6, z + 2.4, 0.35, 0.4, TIMBER, -0.5), [x + 0.3, z + 0.1, 0.35, 0.35, DEPTH - 0.4, 0, TIMBER, -DEPTH]]),
  // Walkways round the basins north and south of the conveyors
  beam(2014, -3510, 2005.8, -3487, 1.7, DEPTH + 0.05, CONCRETE, -DEPTH), beam(2016, -3508, 2032, -3502, 1.3, 0.5, CONCRETE, -0.45), [2015.4, -3507.8, 4, 4, DEPTH + 0.08, 17, CONCRETE, -DEPTH],
  beam(1998, -3461, 1990.5, -3440, 1.7, DEPTH + 0.05, CONCRETE, -DEPTH), [1992, -3439, 4, 4, DEPTH + 0.08, 17, CONCRETE, -DEPTH],
  ...loader(2007.8, -3482.1, 2039.8, -3468.9), ...loader(2003.9, -3468.1, 2035.4, -3456.5),
  ...rails(2071, -3642.6, 2092.6, -3636.6), ...rails(2074, -3630.6, 2088, -3626.3), ...rails(2068.4, -3616.4, 2083, -3612.1, true),
  [2093.2, -3716.2, 6.1, 2.4, 2.4, 27, SKIP], [2092.4, -3711.6, 6.1, 2.4, 2.4, 27, SKIP], // turned as in the photo
];

const STONES = ['#6f6b65', '#7c776f', '#625e58', '#87827a'], BED = ['#575552', '#63605c', '#6b6863'];
const luck = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
const LONG = 6.5, HIGH = 1.7, FOOT = -1.5; // m: half the length of a bed, its height, and what it stands on: the water
/** Boulders tipped down the bank, along a line by the water: dark beds one after the other, `half` m to either side, and stones on them. */
const stones = (half, ...line) => line.slice(1).flatMap(([x1, z1], i) => {
  const [x0, z0] = line[i], turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI, l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = -(x1 - x0) / l, beds = along(x0, z0, x1, z1, 7);
  const lying = along(x0, z0, x1, z1, 0.4).map(([x, z], k) => {
    const n = x0 + k * 3.1, off = luck(n) * 1.7 - 0.85, r = 0.4 + 0.4 * luck(n + 1), away = Math.min(...beds.map(([a, b]) => Math.hypot(a - x, b - z))) / LONG;
    return [x + nx * off * half, z + nz * off * half, r, r * (0.6 + 0.3 * luck(n + 2)), r * 0.8, 360 * luck(n + 3), STONES[Math.floor(4 * luck(n + 4))], FOOT + HIGH * Math.max(0, 1 - off ** 2 - away ** 2) - 0.15];
  });
  return [...beds.map(([x, z]) => [x, z, LONG, half, HIGH, turn, BED, FOOT]), ...lying];
});
export const HEAPS = [
  ...stones(3.4, [2111, -3740], [2116.5, -3756.5]), ...stones(2.8, [2067.5, -3616], [2063, -3601], [2060, -3588], [2044, -3538], [2030, -3496]),
  [2083, -3682.4, 2.4, 1.5, 0.9, -30, ['#c9ad7c', '#b89a68', '#d6bd90']], [2080.4, -3647.2, 1.2, 2.8, 1.3, 0, '#1f8a5c'], // planks thrown down, and something under a green sheet
];
