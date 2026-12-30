// The round garden court on the rock Sörhallsberget, above the brick house by the quay: a ring of paving with a paved cross in it, a parapet towards the river with white brackets outside,
// and the footbridge to the house's stair and lift. The map has none of it: read off the city's aerial photos of 2017 to 2025 (CC0); how high it lies is measured (its ground model, 16 m above the sea).
// Guesses: the heights of parapet, evergreens and shelter, what the brackets look like from the side, the door in the tower. The bridge's door is shut, so its mouth stops the bike.
// Drawn with the sculptor of landmarks-river.js, u east, v north, y up from the court. No three.js or ctx here.

const SETTS = '#a8917f', BED = '#7b7557', WALL = '#b9b4a8', COPING = '#cbc7bd', WHITE = '#e6e6e0', FLOOR = '#5c6365', DOOR = '#3c4447', SHEET = '#8d949a', GREEN = ['#3f5a2c', '#4a6733', '#36502a'];
const DEG = Math.PI / 180, polar = (r, deg) => [r * Math.cos(deg * DEG), r * Math.sin(deg * DEG)];
const INNER = 5.9, OUTER = 7.3, EDGE = [7.75, 8.05], RIM = 1.05; // m: the ring of paving, the parapet and its height
const PARAPET = [[157, 236.5], [254, 334]]; // degrees from east to north; the bridge is between the two
const CROSS = [ // convex pieces of the paved cross
  [[-6.8, 2.2], [-6.8, 0.1], [-4, -0.9], [-3.3, 2.6]], [[-3.3, 2.6], [-4, -0.9], [-1, -3.2], [0.6, -2.6], [0.3, 1]],
  [[0.3, 1], [0.6, -2.6], [5.6, -3.4], [6.9, -2.2], [1.9, -0.7]], [[0.3, 1], [1.9, -0.7], [3.1, 4], [2.3, 6.2], [0.6, 3.7]], [[-3.7, -4], [-3.3, -7.3], [-0.7, -5.5], [0.1, -2.7], [-1, -2.9]],
];
const EVERGREENS = [[-5.1, 0], [-3.6, 3], [-1.2, -2], [0.7, -3.4], [4.5, -4.2], [6, -0.4]];
const SHELTER = { at: [2.9, -2.2], turn: -0.2, half: [1.5, 1.15], high: 2.3 };
const BRIDGE = { from: [-3.25, -7.1], to: [-6.2, -15.1], half: 1.05 };

export const LOOKOUT = { name: 'Lookout on Sörhallsberget', e: -2606.4, n: -512.1, build };

function build(s, _, ground) {
  const [e, n] = [LOOKOUT.e, LOOKOUT.n], low = (u, v) => Math.min(-0.3, ground(e + u, n + v) - 0.3), solids = [];
  s.at(e, n, 0);
  const world = (ring) => ring.map(([u, v]) => [e + u, n + v]);

  const disc = Array.from({ length: 48 }, (_, i) => polar(EDGE[0], i * 7.5));
  s.cap(disc, 0.05, BED);
  for (let i = 0; i < 48; i++) { const [a, b] = [i * 7.5, i * 7.5 + 7.5]; s.poly([[...polar(INNER, a), 0.1], [...polar(OUTER, a), 0.1], [...polar(OUTER, b), 0.1], [...polar(INNER, b), 0.1]], SETTS); }
  for (const p of CROSS) s.cap(p, 0.09, SETTS);

  for (const [from, to] of PARAPET) {
    const steps = Math.round((to - from) / 5), degs = Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);
    const inside = degs.map((d) => polar(EDGE[0], d)), out = degs.map((d) => polar(EDGE[1], d));
    solids.push(world([...out, ...[...inside].reverse()]));
    for (let i = 0; i < steps; i++) {
      const foot = Math.min(low(...out[i]), low(...out[i + 1])), piece = [inside[i], out[i], out[i + 1], inside[i + 1]];
      s.prism(piece, foot, RIM, WALL, COPING);
    }
    const many = Math.round((to - from) / 12.5); // brackets
    for (let i = 0; i <= many; i++) {
      const d = from + ((to - from) * i) / many, a = polar(EDGE[1] - 0.05, d), b = polar(9.2, d);
      s.beam([...a, RIM - 0.2], [...b, RIM - 0.1], 0.06, 0.05, WHITE, 4, true); s.beam([...a, -0.3], [...b, RIM - 0.1], 0.05, 0.05, WHITE, 4, true);
      const [p, q] = [polar(9.2, d - 2.6), polar(9.2, d + 2.6)]; s.beam([...p, RIM - 0.1], [...q, RIM - 0.1], 0.05, 0.05, WHITE, 4, true);
    }
  }

  EVERGREENS.forEach(([u, v], i) => { shrub(s, u, v, 2.3 + 0.35 * ((i * 7) % 3), i); solids.push(world([0, 1, 2, 3, 4, 5].map((k) => { const [x, y] = polar(0.55, k * 60); return [u + x, v + y]; }))); });
  shelter(s, e, n, solids);
  s.at(e, n, 0);
  bridge(s, solids, world);
  return solids;
}

/** A dense evergreen, a column that narrows to the top. */
function shrub(s, u, v, h, seed) {
  const rows = [[0, 0.42], [0.12, 0.62], [0.35, 0.72], [0.6, 0.6], [0.82, 0.36], [1, 0.02]].map(([t, r], i) => Array.from({ length: 11 }, (_, k) => {
    const a = ((k % 10) / 10) * 2 * Math.PI, q = r * (1 + 0.16 * Math.sin((k % 10) * 2.4 + i * 1.7 + seed));
    return [u + q * Math.cos(a), v + q * Math.sin(a), 0.03 + t * h];
  }));
  s.grid(rows, (r, c) => GREEN[(r * 5 + c * 3 + seed) % 3], true);
}

function shelter(s, e, n, solids) {
  const { at: [u, v], turn, half: [a, b], high } = SHELTER, c = Math.cos(turn), k = Math.sin(turn);
  s.at(e + u, n + v, turn);
  s.box(-a, a, -b, b, high, high + 0.1, SHEET);
  for (const x of [-a + 0.1, a - 0.1]) for (const y of [-b + 0.1, b - 0.1]) {
    s.box(x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0, high, WHITE);
    solids.push([[-0.1, -0.1], [0.1, -0.1], [0.1, 0.1], [-0.1, 0.1]].map(([p, q]) => [e + u + (x + p) * c - (y + q) * k, n + v + (x + p) * k + (y + q) * c]));
  }
}

function bridge(s, solids, world) {
  const { from, to, half } = BRIDGE, len = Math.hypot(to[0] - from[0], to[1] - from[1]), d = [(to[0] - from[0]) / len, (to[1] - from[1]) / len];
  const P = (t, o, y) => [from[0] + d[0] * t - d[1] * o, from[1] + d[1] * t + d[0] * o, y], flat = ([u, v]) => [u, v];
  const ring = [P(0, -half), P(len, -half), P(len, half), P(0, half)].map(flat);
  s.prism(ring, -0.1, 0.08, WHITE, FLOOR, WHITE);
  for (const o of [-half + 0.12, half - 0.12]) {
    s.beam(P(0, o, -0.28), P(len, o, -0.28), 0.17, 0.17, WHITE, 4);
    s.railing([flat(P(0, o)), flat(P(len, o))], 0.08, 1.15, WHITE, 1.4, true);
    s.bars(P(0, o, 0.12), P(len, o, 0.12), P(len, o, 1.2), P(0, o, 1.2), WHITE);
  }
  // The door stands a hand's width before the tower's wall, square to the bridge.
  s.prism([P(len - 0.35, -0.95), P(len + 0.3, -0.95), P(len + 0.3, 0.95), P(len - 0.35, 0.95)].map(flat), 0, 2.45, WHITE, SHEET);
  s.quad(P(len - 0.37, 0.7, 0.08), P(len - 0.37, -0.7, 0.08), P(len - 0.37, -0.7, 2.2), P(len - 0.37, 0.7, 2.2), DOOR, true);
  solids.push(world(ring));
}
