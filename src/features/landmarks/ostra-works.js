// What stands in the works yard of Östra kyrkogården: the red-roofed store by the road, two rows of bays for soil, gravel and sand between walls of concrete blocks, a lean-to and open
// containers, each where the city's aerial photo of 2025 has it (the second row of walls: 2021, when they threw clear shadows). Heights are guesses, but for the store's eaves. Local frame: +x east, +z south, metres from a point between the bays and the lean-to.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, rect } from './facade.js';

const PLASTER = paint('#d6cdbc', 'ochre'), SHEET = paint('#8f4d40', 'copper'), BOARDS = paint('#5b4a3c', 'wood');
const CONCRETE = paint('#a9a69d', 'granite'), ROOF = paint('#3f484b', 'copper'), POST = paint('#5a4a3b', 'wood'), DARK = paint('#33302b', 0);
const SOIL = paint('#4d3d2e', 0), SAND = paint('#c2ab80', 0), GRAVEL = paint('#94928d', 0), GREEN = paint('#3f7a5f', 0), RED = paint('#9c3f33', 0);
const BACK = [[-21.5, -13], [-9.5, -2.5]], DEEP = 5.4, HIGH = 1.5, THICK = 0.3;
const L = Math.hypot(BACK[1][0] - BACK[0][0], BACK[1][1] - BACK[0][1]), U = [(BACK[1][0] - BACK[0][0]) / L, (BACK[1][1] - BACK[0][1]) / L];
/** `u` metres along the back wall of the bays, `v` out of it into the yard. */
const bay = (u, v) => [BACK[0][0] + U[0] * u - U[1] * v, BACK[0][1] + U[1] * u + U[0] * v];
const slab = (u0, u1, v0, v1) => [bay(u0, v0), bay(u1, v0), bay(u1, v1), bay(u0, v1)];
const SLABS = [slab(0, L, -THICK, 0), ...[0, L / 3, (2 * L) / 3, L].map((u) => slab(u - THICK / 2, u + THICK / 2, 0, DEEP))];
/** The walls between the bays beside the lean-to, from the back to the front: two blocks high, then one. */
const WALLS = [[[-9.3, -1.6], [-11.3, 4.3]], [[-6, -1.1], [-7.7, 6]], [[-0.8, -1.2], [-0.2, 6.6]], [[3.6, -1.2], [3.9, 6.3]], [[7.2, -1.3], [7.7, 5.9]]];
const between = ([ax, az], [bx, bz], t) => [ax + (bx - ax) * t, az + (bz - az) * t];
const plank = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [((a[1] - b[1]) / l) * 0.25, ((b[0] - a[0]) / l) * 0.25]; return [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]; };
const HEAPS = [[...bay(L / 6, 2.4), 2, 1.3, SOIL], [...bay(L / 2, 2.2), 1.9, 1.1, GRAVEL], [...bay((5 * L) / 6, 2.3), 2, 1.4, SOIL], [-8.5, 1.6, 1.3, 0.9, SOIL], [-3.6, 2.4, 2.3, 1.5, GRAVEL], [1.6, 1.6, 1.8, 1.4, SAND], [5.6, 1.4, 1.5, 1.2, SAND]];
const STORE = [[-71, -4.4], [-57.2, -10.3], [-55.1, -5.4], [-68.9, 0.6]]; // the map's outline, its long side to the yard third
const SHED = rect(10.8, 22.8, -4, 2);
/** Middle, length, width, degrees from east towards south, colour. */
const BOXES = [[26.5, 7.45, 5, 2.3, 52, GREEN], [27.5, 13.75, 5, 2.3, 52, RED], [-11.8, 18, 5, 2.2, 66, RED], [-9.3, 17, 5, 2.2, 66, DARK]];
const ringOf = ([x, z, l, w, deg]) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return rect(-l / 2, l / 2, -w / 2, w / 2).map(([a, b]) => [x + a * c - b * s, z + a * s + b * c]); };
const round = ([x, z, r]) => Array.from({ length: 8 }, (_, i) => [x + Math.cos((i * Math.PI) / 4) * r * 0.8, z + Math.sin((i * Math.PI) / 4) * r * 0.8]);

export default [{
  name: 'Östra kyrkogården, works yard', at: [2277, -861], origin: [2340, -856], heading: 0, door: [0, 8], gates: false,
  solids: [SHED, ...BOXES.map(ringOf)], fences: [...SLABS, ...WALLS.map((w) => plank(...w)), ...HEAPS.map(round)], build,
}];

function build(p, f, drop, ground) {
  const low = (ring) => Math.min(...ring.map((v) => ground(...v)));
  store(f, low(STORE), Math.max(...STORE.map((v) => ground(...v))));
  for (const ring of SLABS) { const y = low(ring); p.prism(ring, y - 0.4, y + HIGH, CONCRETE, CONCRETE); }
  for (const [a, b] of WALLS) for (const [from, to, high] of [[0, 1, 0.8], [0, 0.55, 1.6]]) {
    const n = Math.round(5 * (to - from));
    for (let i = 0; i < n; i++) { // block by block: the joints show
      const at = (k) => between(a, b, from + ((to - from) * k) / n), ring = plank(at(i + 0.01), at(i + 0.99)), y = Math.min(...plank(a, b).map((v) => ground(...v)));
      p.prism(ring, high > 1 ? y + 0.8 : y - 0.5, y + high - 0.015, CONCRETE, CONCRETE);
    }
  }
  for (const heap of HEAPS) pile(f, heap, ground);
  // The lean-to: posts along the open side, a back wall of boards, one slope towards the yard.
  const y = low(SHED), [x0, x1, z0, z1] = [SHED[0][0], SHED[1][0], SHED[0][1], SHED[2][1]], T = y + 3.4, B = y + 2.7;
  p.box(x1 - x0 - 0.04, T - y + 0.5, 0.15, POST, (x0 + x1) / 2, (T + y - 0.3) / 2, z0 + 0.1);
  for (let i = 0; i <= 4; i++) p.box(0.18, B - y + 0.4, 0.18, POST, x0 + 0.2 + ((x1 - x0 - 0.4) * i) / 4, (B + y - 0.4) / 2, z1 - 0.3);
  const top = [[x0, T + 0.15, z0], [x1, T + 0.15, z0], [x1, B + 0.15, z1], [x0, B + 0.15, z1]], under = top.map(([a, b, c]) => [a, b - 0.15, c]);
  f.quad(ROOF, ...top, [0, 1, 0.1]); f.quad(POST, ...under, [0, -1, -0.1]);
  for (const [i, j, n] of [[0, 1, [0, 0, -1]], [1, 2, [1, 0, 0]], [2, 3, [0, 0, 1]], [3, 0, [-1, 0, 0]]]) f.quad(ROOF, top[i], top[j], under[j], under[i], n);
  for (const b of BOXES) { // open tipping containers: filled to just under the rim
    const ring = ringOf(b), g = low(ring), hex = b[5];
    p.prism(ring, g + 0.15, g + 1.5, hex, DARK); f.band(ring, g + 1.45, g + 1.75, 0.08, hex); f.band(ring, g + 0.2, g + 0.35, 0.06, hex);
  }
}

/** A tipped heap: a cone with a soft top and an uneven slope. */
function pile(f, [x, z, r, h, hex], ground) {
  const y = ground(x, z), N = 18, LEVELS = [[1.12, -0.25], [0.95, 0.04], [0.72, 0.34], [0.48, 0.66], [0.24, 0.91], [0.08, 1]];
  const at = (i, k) => {
    const a = ((i % N) / N) * Math.PI * 2, [out, up] = LEVELS[k], rough = 1 + 0.09 * Math.sin(a * 3 + x) + 0.05 * Math.sin(a * 7 + k * 1.7 + z);
    return [x + Math.cos(a) * r * out * rough, y + h * up * (1 + 0.07 * Math.sin(a * 5 + k * 2.3)), z + Math.sin(a) * r * out * rough];
  };
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2, n = [Math.cos(a) * h, r, Math.sin(a) * h];
    for (let k = 0; k + 1 < LEVELS.length; k++) { f.tri(hex, at(i, k), at(i + 1, k), at(i + 1, k + 1), n); f.tri(hex, at(i, k), at(i + 1, k + 1), at(i, k + 1), n); }
    f.tri(hex, at(i, LEVELS.length - 1), at(i + 1, LEVELS.length - 1), [x, y + h * 1.02, z], [0, 1, 0]);
  }
}

/** A long low house with a flat gable roof and three pairs of boarded doors towards the yard. */
function store(f, foot, floor) {
  const T = floor + 2.6, R = T + 0.75, [north, east, south, west] = edges(STORE), M = [west, east].map((e) => at(e, e.len / 2, 0.3));
  f.walls(STORE, foot - 0.3, T, PLASTER);
  for (const e of [east, west]) { const [x, z] = at(e, e.len / 2); f.tri(PLASTER, [e.a[0], T, e.a[1]], [e.b[0], T, e.b[1]], [x, R, z], [e.n[0], 0, e.n[1]]); }
  for (const e of [north, south]) {
    const a = at(e, -0.3, 0.35), b = at(e, e.len + 0.3, 0.35), up = ([x, z], y) => [x, y, z], n = [e.n[0] * 0.27, 1, e.n[1] * 0.27];
    const near = (q) => M.reduce((m, v) => (Math.hypot(v[0] - q[0], v[1] - q[1]) < Math.hypot(m[0] - q[0], m[1] - q[1]) ? v : m));
    f.quad(SHEET, up(a, T - 0.08), up(b, T - 0.08), up(near(b), R + 0.1), up(near(a), R + 0.1), n);
    f.quad(SHEET, up(a, T - 0.08), up(b, T - 0.08), up(b, T - 0.24), up(a, T - 0.24), [e.n[0], 0, e.n[1]]);
  }
  for (const t of [0.2, 0.5, 0.8]) f.window(...at(south, south.len * t), ...south.n, floor, 2.4, 2.2, { door: true, glass: BOARDS, frame: SHEET, fw: 0.1, out: 0.05, depth: 0.1, planks: true });
}
