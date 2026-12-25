// Botaniska Paviljongen, the café in the middle of the Botanical Garden: a hall bent round its yard under one roof of pale sheet, low over the glass front in the south and high in the north, a flat-roofed wing of
// kitchens behind it, and a white awning on posts at the western end. In the yard red gravel with green folding tables.
// Outlines and heights of all three roofs are the city's survey (Baskarta), 3.7 and 6.2 m over the yard; the ground, the awning's colour and where tables stand are its aerial photos of 2015 to 2025, the tables themselves
// and the red gravel a photo from the yard. No photo of the walls was found: the glass front, the band of windows under the high edge, all colours of walls and every door are guesses. docs/reference/anggarden.md
import { paint } from '../../core/landmark-kit.js';
import { at, beam, edges, lid, wall } from './facade.js';

const SHEET = paint('#93a39f', 'copper'), LOW_SHEET = paint('#87939a', 'roofing'), RIM = paint('#d5d8d8', 0), CEILING = paint('#b99a72', 'wood'), WALL = paint('#c8c4b5', 'wood'), WING_WALL = paint('#a9a79c', 'wood'), POST = paint('#e4e2da', 0);
const FOOT = paint('#8d8a82', 'step'), DOOR = paint('#5d6f64', 'wood'), CLOTH = paint('#e9e8e2', 0), GREEN = paint('#1f5a4a', 0), TOP = paint('#8fb0a6', 0), PIPE = paint('#6b7072', 0);
const UP = [0, 1, 0], DOWN = [0, -1, 0];

// The metres of the map, x east and z south, less this point.
export const FROM = [-660, 2935];
const local = (ring) => ring.map(([x, z]) => [x - FROM[0], z - FROM[1]]);
/** Points between those of an arc, so that it bends evenly. */
const bent = (line) => line.flatMap((b, i) => {
  const c = line[i + 1];
  if (!c) return [b];
  const a = line[i - 1] ?? b, d = line[i + 2] ?? c;
  return [b, [0, 1].map((k) => (9 * (b[k] + c[k]) - a[k] - d[k]) / 16)];
});
const SOUTH = bent(local([[-670.7, 2929.7], [-665.5, 2931.2], [-661, 2933], [-657.4, 2935.8], [-654.3, 2939], [-651, 2943.6]])), LOW = 3.7; // the roof's edge over the yard
const NORTH = bent(local([[-669.1, 2920.8], [-662.4, 2922.5], [-656.4, 2925.3], [-651.4, 2929.1], [-647.8, 2932.6], [-642.9, 2939.2]])), HIGH = 6.2;
const WING = { inner: local([[-660.2, 2923.5], [-656.4, 2925.3], [-651.4, 2929.1], [-647.1, 2933.4]]), outer: local([[-657.8, 2917.5], [-653.9, 2919.35], [-650, 2921.2], [-641.8, 2929.4]]), high: 4.6, low: 3.9 };
const AWNING = local([[-675.1, 2920.4], [-669.3, 2921.4], [-670.6, 2928.9], [-676.3, 2927.8]]), CLOTH_AT = 2.6;
const THICK = 0.22, FRONT_IN = 0.09, BACK_IN = 0.965, GLASS = 1.25; // how far across the roof the two long walls stand; m of a pane

const across = (i, t) => SOUTH[i].map((v, k) => v + (NORTH[i][k] - v) * t), roofAt = (t) => LOW + (HIGH - LOW) * t;
const inset = (i) => (i === 0 ? 1 : i === SOUTH.length - 1 ? -1 : 0) * 0.35; // the end walls stand back from the roof's ends
const spot = (i, t) => { const p = across(i, t), s = inset(i); if (!s) return p; const q = across(i + Math.sign(s), t), l = Math.hypot(q[0] - p[0], q[1] - p[1]); return p.map((v, k) => v + ((q[k] - v) * Math.abs(s)) / l); };
const front = SOUTH.map((_, i) => spot(i, FRONT_IN)), rear = NORTH.map((_, i) => spot(i, BACK_IN));
const HALL = [...front, ...[...rear].reverse()], KITCHEN = [...WING.inner, ...[...WING.outer].reverse()];

// Tables: x, z on the map and how they are turned. The survey has none; they stand about where the photos have them.
const TABLES = [
  [-673.8, 2922.6, 0.2], [-672, 2923, 0.2], [-674.3, 2925.6, 0.2], [-672.3, 2926, 0.2], [-679.5, 2921.6, 0.3], [-680, 2925, 0.1], // under the awning and west of it
  [-680.3, 2937.6, 0.5], [-677.8, 2939.2, 1.1], // on the round place
  [-664.6, 2933.3, 0.35], [-660.4, 2935.5, 0.5], [-657.3, 2938.2, 0.75], [-654.4, 2941.1, 0.9], // along the front
  [-664, 2947.6, 0.3], [-664.3, 2951.2, 1.2], [-658.4, 2949, 0.9], [-658.7, 2952.9, 0.4], [-663.4, 2956.7, 0.7], [-651.2, 2947.2, 0.2], [-647.8, 2945.4, 0.9], [-646.6, 2949, 0.5], // south of it, clear of the paths
].map(([x, z, turn]) => [x - FROM[0], z - FROM[1], turn]);
const square = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];

// The ground for BESIDE in features/pitches.js, on the map, as the photo of 2025 has it (in 2015 there were dark slabs along the front): red gravel round a lawn, and the grey gravel of the working yard, which reaches the wing.
const round = (x, z, r) => Array.from({ length: 16 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 8), z + r * Math.sin((k * Math.PI) / 8)]);
export const PAVILION_GROUND = [
  ['redgravel', [[-682.5, 2918.8], [-675.3, 2919.7], [-669, 2920.8], [-670.7, 2929.4], [-665.5, 2930.8], [-660, 2932.6], [-656, 2935.8], [-652.5, 2939.6], [-650.6, 2943], [-643.6, 2939.6], [-642.6, 2944.2], [-643.4, 2951.6], [-650.6, 2952], [-654.6, 2951.2],
    [-655.8, 2954], [-657.6, 2957.6], [-661.6, 2959.6], [-665.4, 2957.6], [-666.8, 2951.4], [-665.8, 2945.6], [-661.2, 2944.8], [-658.4, 2942.4], [-661.2, 2938.6], [-666.2, 2935.4], [-671, 2935.6], [-676, 2934], [-683.6, 2933.6], [-683.3, 2927]]],
  ['redgravel', round(-678.6, 2939.4, 4.7)],
  ['gravel', [[-660.8, 2913.2], [-657.6, 2909.6], [-648, 2908.6], [-640, 2912], [-626, 2918], [-624, 2923], [-624.5, 2930.5], [-621, 2936.5], [-621, 2966], [-627.5, 2967.5], [-637.5, 2970], [-637.5, 2985], [-636, 3000], [-638, 3012], [-642, 3010],
    [-645, 3005], [-657, 3015.5], [-670, 3020], [-673.5, 3011], [-676, 3003.5], [-671, 2996.2], [-664.5, 2992], [-646.5, 2979.2], [-643, 2984], [-641.2, 2980], [-641, 2962.5], [-643.5, 2959.5], [-643, 2948], [-642.5, 2941], [-643.2, 2938.6],
    [-647.4, 2932.6], [-642.2, 2929.2], [-650.3, 2921.6], [-657.9, 2917.9]]],
];
/** Rows of shrubs, as GARDEN_ROWS in yards/plots.js: middle, direction, length; they stand round the lawn and the tables, as in the photo. */
export const PAVILION_ROWS = [[-674.6, 2943.6, 0.71, -0.71, 3], [-683.2, 2943.4, 0.71, 0.71, 3.4], [-668.6, 2948.6, 0.1, 1, 6], [-653.6, 2955.4, 0.35, -0.94, 5], [-672.6, 2938.2, 0.3, 0.95, 2.4], [-646.2, 2953.2, 1, 0, 6]];

export default [{
  name: 'Botaniska Paviljongen', at: [-659, 2928], origin: FROM, heading: 0, sea: 33.6, door: [2, 2], open: true, tall: LOW, unplanted: true,
  solids: [HALL, KITCHEN, ...AWNING.map((c) => square(c, 0.1))], fences: TABLES.map((t) => square(t, 0.45)), build,
}];

function build(p, f, drop) {
  roof(f);
  hall(f, drop);
  wing(f, drop);
  awning(p, f);
  for (const t of TABLES) table(p, f, ...t);
}

function roof(f) {
  const S = (i, d) => [SOUTH[i][0], LOW + d, SOUTH[i][1]], N = (i, d) => [NORTH[i][0], HIGH + d, NORTH[i][1]], last = SOUTH.length - 1;
  for (let i = 0; i < last; i++) {
    const [j, out] = [i + 1, edges([SOUTH[i], SOUTH[i + 1], NORTH[i + 1], NORTH[i]])];
    f.quad(SHEET, S(i, 0), S(j, 0), N(j, 0), N(i, 0), UP);
    f.quad(CEILING, S(i, -THICK), S(j, -THICK), N(j, -THICK), N(i, -THICK), DOWN);
    f.quad(RIM, S(i, -THICK), S(j, -THICK), S(j, 0), S(i, 0), [out[0].n[0], 0, out[0].n[1]]);
    f.quad(RIM, N(i, -THICK), N(j, -THICK), N(j, 0), N(i, 0), [out[2].n[0], 0, out[2].n[1]]);
  }
  for (const [i, k] of [[0, 1], [last, last - 1]]) f.quad(RIM, S(i, -THICK), N(i, -THICK), N(i, 0), S(i, 0), [SOUTH[i][0] - SOUTH[k][0], 0, SOUTH[i][1] - SOUTH[k][1]]);
}

function hall(f, drop) {
  const n = front.length, walls = edges(HALL), top = roofAt(FRONT_IN) - THICK, back = roofAt(BACK_IN) - THICK, over = 2.35;
  walls.slice(0, n - 1).forEach((e, i) => { // the front, all glass
    wall(f, e, -drop, 0.05, FOOT); wall(f, e, 0.05, top, WALL);
    const bays = Math.max(1, Math.round(e.len / GLASS)), wide = e.len / bays;
    for (let k = 0; k < bays; k++) {
      const c = at(e, (k + 0.5) * wide), door = k === 0 && (i === 2 || i === 7), w = wide - 0.16;
      f.window(...c, ...e.n, 0.12, w, over - 0.12, door ? { glass: DOOR, bars: [1, 0], panes: true, door: true, frame: POST, fw: 0.07 } : { frame: POST, fw: 0.07, out: 0.05, depth: 0.08, bars: [0, 1], lit: 0.7 });
      f.window(...c, ...e.n, over + 0.16, w, top - over - 0.32, { frame: POST, fw: 0.07, out: 0.05, depth: 0.08, bars: [0, 0], lit: 0.7 });
    }
  });
  walls.slice(n, 2 * n - 1).forEach((e) => { // the high side: windows over the roof of the wing
    wall(f, e, -drop, back, WALL);
    f.row(e, Math.max(1, Math.round(e.len / 1.6)), WING.high + 0.35, 1.3, back - WING.high - 0.6, { frame: POST, fw: 0.07, out: 0.05, depth: 0.08, bars: [0, 0], lit: 0.7 });
  });
  for (const e of [walls[n - 1], walls[2 * n - 1]]) { // the ends, under the slope
    const up = ([a, c], q) => (a === q[0] && c === q[1] ? top : back), low = e === walls[n - 1] ? e.a : e.b;
    f.quad(WALL, [e.a[0], -drop, e.a[1]], [e.b[0], -drop, e.b[1]], [e.b[0], up(e.b, low), e.b[1]], [e.a[0], up(e.a, low), e.a[1]], [e.n[0], 0, e.n[1]]);
    const from = low === e.a ? 1.5 : e.len - 1.5;
    for (const k of [0, 1, 2]) f.window(...at(e, from + (low === e.a ? 1 : -1) * k * 1.5), ...e.n, 0.12, 1.3, 2.2, { frame: POST, fw: 0.07, out: 0.05, depth: 0.08, bars: [0, 1], lit: 0.7 });
  }
  f.drain(walls[0], 0.2, -0.1, top, { hex: PIPE }); f.drain(walls[n - 2], walls[n - 2].len - 0.2, -0.1, top, { hex: PIPE });
}

function wing(f, drop) {
  const { inner, outer, high, low } = WING, P = ([x, z], y) => [x, y, z];
  for (let i = 0; i + 1 < inner.length; i++) f.quad(LOW_SHEET, P(inner[i], high), P(inner[i + 1], high), P(outer[i + 1], low), P(outer[i], low), UP);
  const m = inner.length, isInner = (v) => inner.includes(v), walls = edges(KITCHEN);
  walls.forEach((e, i) => {
    if (i < m - 1) return; // against the hall
    const [ya, yb] = [e.a, e.b].map((v) => (isInner(v) ? high : low)), n = [e.n[0], 0, e.n[1]];
    f.quad(WING_WALL, P(e.a, -drop), P(e.b, -drop), P(e.b, yb), P(e.a, ya), n);
    const lip = (v, y) => [v[0] + e.n[0] * 0.08, y, v[1] + e.n[1] * 0.08];
    f.quad(RIM, lip(e.a, ya - 0.25), lip(e.b, yb - 0.25), lip(e.b, yb + 0.05), lip(e.a, ya + 0.05), n);
    f.quad(RIM, P(e.a, ya + 0.05), P(e.b, yb + 0.05), lip(e.b, yb + 0.05), lip(e.a, ya + 0.05), UP);
  });
  const [east, yard] = [walls[m - 1], walls[m]];
  f.window(...at(east, east.len / 2), ...east.n, -0.3, 1, 2.1, { glass: DOOR, bars: [1, 0], door: true, planks: true, frame: RIM, fw: 0.08 });
  f.window(...at(yard, yard.len * 0.3), ...yard.n, -0.5, 1.8, 2.3, { glass: DOOR, bars: [1, 0], door: true, planks: true, frame: RIM, fw: 0.08 });
  for (const t of [0.55, 0.72, 0.89]) f.window(...at(yard, yard.len * t), ...yard.n, 1.3, 1, 0.8, { frame: RIM, fw: 0.07, out: 0.05, depth: 0.08, bars: [1, 0], lit: 0.6 });
}

function awning(p, f) {
  const mid = [0, 1].map((k) => AWNING.reduce((s, v) => s + v[k], 0) / 4);
  lid(f, AWNING, mid, (x, z) => CLOTH_AT + (x === mid[0] && z === mid[1] ? 0.25 : 0), CLOTH);
  AWNING.forEach((a, i) => { const b = AWNING[(i + 1) % 4]; f.tri(CLOTH, [a[0], CLOTH_AT - 0.02, a[1]], [b[0], CLOTH_AT - 0.02, b[1]], [mid[0], CLOTH_AT + 0.23, mid[1]], DOWN); });
  for (const e of edges(AWNING)) { wall(f, e, CLOTH_AT - 0.22, CLOTH_AT, CLOTH); beam(p, [e.a[0], CLOTH_AT - 0.1, e.a[1]], [e.b[0], CLOTH_AT - 0.1, e.b[1]], 0.08, POST); }
  for (const [x, z] of AWNING) p.limb([x, p.ground(x, z) - 0.2, z], [x, CLOTH_AT - 0.05, z], 0.05, 0.05, POST, 6);
}

/** A folding table of steel with four chairs. */
function table(p, f, x, z, turn) {
  const y = p.ground(x, z), c = Math.cos(turn), s = Math.sin(turn), put = (u, v) => [x + u * c - v * s, z + u * s + v * c];
  const slab = (u, v, h, w, d, t, hex) => f.block(...put(u, v - d / 2), -s, c, w, y + h, y + h + t, d, hex);
  const rod = (u0, v0, h0, u1, v1, h1) => { const [a, b] = [put(u0, v0), put(u1, v1)]; p.limb([a[0], y + h0, a[1]], [b[0], y + h1, b[1]], 0.014, 0.014, GREEN, 3); };
  slab(0, 0, 0.72, 0.7, 0.7, 0.03, TOP);
  for (const v of [-0.3, 0.3]) { rod(-0.3, v, 0, 0.3, v, 0.72); rod(0.3, v, 0, -0.3, v, 0.72); }
  for (const [e, g] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // the chairs, their backs away from the table
    const q = (a, b) => [e * (0.68 + a) - g * b, g * (0.68 + a) + e * b];
    slab(...q(0, 0), 0.45, 0.38, 0.38, 0.025, GREEN);
    for (const b of [-0.18, 0.18]) { rod(...q(-0.2, b), 0, ...q(0.2, b), 0.86); rod(...q(0.22, b), 0, ...q(-0.18, b), 0.45); }
    for (const [a, h] of [[0.135, 0.68], [0.19, 0.79]]) slab(...q(a, 0), h, e ? 0.02 : 0.4, e ? 0.4 : 0.02, 0.07, GREEN);
  }
}
