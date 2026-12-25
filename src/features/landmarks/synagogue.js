// Göteborgs synagoga on Stora Nygatan, 1855, by August Krüger: a brick box with a dome on each of its four corners, behind an iron fence.
// Eaves and plan from the city's base map, roof, domes and the bays of the long sides from its aerial photos; its place from the map's outline. The heritage register
// (raa.se) describes the yellow brick, the three doors, the plinth and the fence. The front was measured in a photo of 1902.
// Guesses: the back, heights within the long sides, the roof's ridge, the colour of the metal, everything the hedge hid in 1902.
import { paint } from '../../core/landmark-kit.js';
import { at, edges, rect } from './facade.js';

const BRICK = paint('#a3977b', 'brick'), BAND = paint('#887c64', 'brick'), MOULD = paint('#aea189', 0), STONE = paint('#b6ad9a', 'step');
const SHEET = paint('#8f9a97', 'copper'), PATINA = paint('#8a9b98', 'copper'), OAK = paint('#5b4430', 'wood'), LEAD = paint('#5d6058', 0), IRON = paint('#1d1f20', 0);

const L = 14.6, W = 6.7, EAVE = 12.5; // half length, half width, height of the gutter
const BAY = 3.1, SIDE_BAY = 4.4; // width of a corner bay on the front and on the long sides
const BELT = 4.4, CORNICE = EAVE - 1.35; // string course; lower edge of the cornice
const FENCE = 17.4, NORTH = -14.7, SOUTH = 13.45; // the fence stands just behind the neighbours' fronts, from wall to wall

export default [
  {
    name: 'Göteborgs synagoga', at: [324.7, 177.2], origin: [324.7, 177.2], heading: -22.3, door: [17, 0], hall: true, fine: true, build,
    fences: [rect(FENCE - 0.15, FENCE + 0.15, NORTH, SOUTH)],
  },
];

/** Part of a wall, from t0 to t1 metres along it. */
const part = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });

/** Round moulding over arches of radius r and `step` apart, side by side: where two meet, both stop. */
function hoods(f, e, t, step, count, y, r, w, d, lift = 0) {
  const [nx, nz] = e.n, n = 9;
  for (let k = 0; k < count; k++) {
    const mid = t + (k - (count - 1) / 2) * step, top = y + (k === 1 ? lift : 0), R = r + w, tilt = Math.atan(lift / step);
    const meet = Math.max(0, Math.acos(Math.min(1, Math.hypot(step, lift) / 2 / R)) + (k === 1 ? -tilt : tilt));
    const from = k > 0 ? meet : 0, to = k < count - 1 ? meet : 0; // angles left free on the side of a neighbour
    const P = (q, s, o) => { const [x, z] = at(e, mid - Math.cos(q) * s, o); return [x, top + Math.sin(q) * s, z]; };
    for (let i = 0; i < n; i++) {
      const a = from + ((Math.PI - from - to) * i) / n, b = from + ((Math.PI - from - to) * (i + 1)) / n, m = (a + b) / 2;
      const up = [(e.b[0] - e.a[0]) / e.len * -Math.cos(m), Math.sin(m), (e.b[1] - e.a[1]) / e.len * -Math.cos(m)];
      f.quad(MOULD, P(a, r, d), P(b, r, d), P(b, R, d), P(a, R, d), [nx, 0, nz]);
      f.quad(MOULD, P(a, R, 0), P(b, R, 0), P(b, R, d), P(a, R, d), up);
      f.quad(MOULD, P(a, r, 0), P(b, r, 0), P(b, r, d), P(a, r, d), up.map((v) => -v));
    }
    for (const [q, s] of [[from, -1], [Math.PI - to, 1]]) { // the two ends
      const ux = ((e.b[0] - e.a[0]) / e.len) * Math.sin(q) * s, uz = ((e.b[1] - e.a[1]) / e.len) * Math.sin(q) * s;
      f.quad(MOULD, P(q, r, 0), P(q, R, 0), P(q, R, d), P(q, r, d), [ux, Math.cos(q) * s, uz]);
    }
  }
}

/** Two or three round-arched lights close together, with slim columns between them and one moulding over all. */
function lights(f, e, t, count, y, w, h, gap, o = {}) {
  const step = w + gap, tall = o.lift ?? 0, d = 0.12;
  for (let k = 0; k < count; k++) {
    const [x, z] = at(e, t + (k - (count - 1) / 2) * step);
    f.window(x, z, ...e.n, y, w, h + (k === 1 ? tall : 0), { arch: true, frame: MOULD, fw: 0.06, out: 0.05, depth: 0.28, lit: o.lit ?? 0.5, bars: o.bars ?? [1, 3], bar: LEAD, thick: 0.02 });
  }
  hoods(f, e, t, step, count, y + h - w / 2, w / 2 + gap * 0.42, Math.min(0.24, gap * 0.5), d, tall);
  for (let k = 1; k < count; k++) {
    const c = at(e, t + (k - count / 2) * step), top = y + h - w / 2;
    f.fine.block(...c, ...e.n, gap * 0.55, y, top - 0.12, 0.1, MOULD); f.fine.block(...c, ...e.n, gap * 0.95, top - 0.12, top + 0.04, 0.16, STONE);
  }
  f.block(...at(e, t), ...e.n, count * step + 0.15, y - 0.16, y, 0.16, MOULD);
}

/** Row of small blocks, a brick frieze. */
function teeth(f, e, y0, y1, pitch, w, d, hex) {
  const n = Math.round(e.len / pitch);
  for (let i = 0; i < n; i++) f.fine.block(...at(e, (e.len * (i + 0.5)) / n), ...e.n, w, y0, y1, d, hex);
}

/** Shallow pilaster strips from the plinth to the cornice, at each of `ts` metres along a wall. */
function strips(f, e, ts, w) { for (const t of ts) f.block(...at(e, t), ...e.n, w, 0.8, CORNICE + 0.36, 0.13, BRICK); }

/** Portal: arched opening in a square stone frame, two leaves and a leaded lunette. */
function door(f, e, t, w, h, frame, top) {
  const [x, z] = at(e, t), n = e.n;
  for (const s of [-1, 1]) f.block(...at(e, t + s * (w / 2 + frame / 2 + 0.12)), ...n, frame, 0, top, 0.24, STONE);
  f.block(x, z, ...n, w + frame * 2 + 0.24, top, top + 0.16, 0.3, STONE); f.block(x, z, ...n, w + frame * 2 + 0.5, top + 0.16, top + 0.26, 0.4, MOULD);
  f.window(x, z, ...n, 0.32, w, h, { arch: true, glass: OAK, frame: STONE, fw: 0.12, out: 0.1, bars: [1, 2], bar: LEAD, fan: true, depth: 0.45 });
}

/** The upper part of a corner bay `t` metres along a wall: two lights, three above them, and darker upright stripes. */
function corner(f, e, t) {
  lights(f, e, t, 2, 5.7, 0.42, 1.35, 0.2); lights(f, e, t, 3, 8.5, 0.36, 1.5, 0.17, { lift: 0.2 });
  for (const s of [-1, 0, 1]) f.block(...at(e, t + s * 0.45), ...e.n, 0.13, s ? 10.35 : 10.55, CORNICE, 0.012, BAND);
}

function build(p, f, drop) {
  const ring = rect(-L, L, -W, W), walls = edges(ring), [north, front, south, back] = walls;
  f.band(ring, -drop, 0.8, 0.14, STONE); f.walls(ring, 0.8, EAVE, BRICK);

  // Cornice: teeth, a band of raised squares, corbels, the gutter and a cast crest on it.
  for (const e of walls) {
    teeth(f, e, CORNICE, CORNICE + 0.26, 0.24, 0.12, 0.17, MOULD);
    teeth(f, e, CORNICE + 0.44, CORNICE + 0.72, 0.42, 0.28, 0.2, MOULD);
    teeth(f, e, CORNICE + 0.84, CORNICE + 1.14, 0.38, 0.17, 0.36, MOULD);
    const D = 0.42, n = Math.round((e.len + 2 * D) / 0.26), y = EAVE + 0.06;
    for (let i = 0; i <= n; i++) { // the crest: small leaves on short stalks, seen from both sides
      const t = -D + ((e.len + 2 * D) * i) / n, P = (u, v) => { const [x, z] = at(e, t + u, D); return [x, y + v, z]; };
      for (const s of [1, -1]) f.fine.quad(IRON, P(0, -0.02), P(0.085, 0.13), P(0, 0.27), P(-0.085, 0.13), [e.n[0] * s, 0, e.n[1] * s]);
    }
  }
  f.band(ring, CORNICE + 0.26, CORNICE + 0.36, 0.14, MOULD); f.band(ring, CORNICE + 0.36, CORNICE + 0.84, 0.13, BAND); f.band(ring, EAVE - 0.21, EAVE - 0.12, 0.44, MOULD); f.band(ring, EAVE - 0.12, EAVE + 0.06, 0.5, SHEET);
  f.hip(-L, L, -W, W, EAVE, EAVE + 3.1, SHEET, { over: 0.35, end: 5.2 });

  // Front: strips beside the corner bays, belt, three doors, one great window of three lights.
  const mid = front.len / 2, ends = [0.3, BAY - 0.32, BAY + 0.3];
  for (const e of [front, back]) {
    strips(f, e, [...ends, ...ends.map((t) => e.len - t)], 0.58);
    for (const t of [BAY / 2 + 0.03, e.len - BAY / 2 - 0.03]) corner(f, e, t);
    for (const [a, b] of [[0.59, BAY - 0.61], [BAY + 0.59, e.len - BAY - 0.59], [e.len - BAY + 0.61, e.len - 0.59]]) {
      const run = part(e, a, b), m = run.len / 2;
      f.block(...at(run, m), ...e.n, run.len, BELT, BELT + 0.14, 0.16, MOULD); teeth(f, run, BELT - 0.2, BELT, 0.2, 0.1, 0.1, MOULD);
    }
    lights(f, e, mid, 3, 6.5, 1.07, 3.25, 0.44, { bars: [3, 5], lit: 1 });
    f.drains(e, BAY, -drop, CORNICE + 0.5, { out: 0.13 });
    for (const y of [5.1, 7.15, 7.85, 8.55, 9.25, 9.95, 10.6]) { // darker courses, either side of the great window
      const w = y > 6.4 && y < 10.3 ? 0.72 : 5.6, c = w < 1 ? [mid - 2.8, mid + 2.8] : [mid];
      for (const t of c) f.block(...at(e, t), ...e.n, w, y, y + 0.14, 0.012, BAND);
    }
  }
  door(f, front, mid, 1.5, 3.3, 0.42, 4.05);
  for (const t of [BAY / 2, front.len - BAY / 2]) door(f, front, t, 0.9, 2.85, 0.2, 3.35);
  for (const y of [1.3, 1.95, 2.6, 3.25, 3.9]) for (const s of [-1, 1]) f.block(...at(front, mid + s * 2.2), ...front.n, 1.6, y, y + 0.14, 0.012, BAND);
  p.steps(L + 0.1, 0, 1, 0, 2.6, 0.32, 0.9);
  for (const c of [-1, 1]) p.steps(L + 0.1, c * (W - BAY / 2), 1, 0, 1.5, 0.32, 0.9);

  // Long sides: a corner bay at each end, four bays between them with three tall lights over two small ones.
  for (const e of [north, south]) {
    const m = e.len / 2;
    strips(f, e, [0.3, SIDE_BAY, e.len - SIDE_BAY, e.len - 0.3], 0.58); strips(f, e, [m - 4.9, m, m + 4.9], 0.5);
    for (const t of [SIDE_BAY / 2, e.len - SIDE_BAY / 2]) corner(f, e, t);
    for (const o of [-7.35, -2.45, 2.45, 7.35]) { lights(f, e, m + o, 3, 5.4, 0.95, 4.5, 0.32, { bars: [2, 6], lit: 0.9 }); lights(f, e, m + o, 2, 2, 0.6, 1.5, 0.24); }
    f.drains(e, SIDE_BAY + 0.45, -drop, CORNICE + 0.5, { out: 0.02 });
  }
  f.band(ring, BELT, BELT + 0.14, 0.1, MOULD);

  // The four domes: an eight-sided drum with two small lights a side, a low dome with ribs, a ball and a star.
  for (const a of [L - 1.75, 1.75 - L]) for (const c of [1.7 - W, W - 1.7]) dome(p, f, a, c);
  f.chimney(8.4, -1.9, EAVE + 1.6, EAVE + 3.5, 1, 0.7, BRICK);
  fence(p, f);
}

const octagon = (a, c, r) => Array.from({ length: 8 }, (_, i) => { const q = ((i + 0.5) * Math.PI) / 4; return [a + Math.cos(q) * r, c + Math.sin(q) * r]; });

function dome(p, f, a, c) {
  const R = 1.55, TOP = EAVE + 2.15, drum = octagon(a, c, R);
  f.walls(drum, EAVE - 0.1, TOP, BRICK);
  for (const e of edges(drum)) {
    for (const s of [-0.21, 0.21]) f.window(...at(e, e.len / 2 + s), ...e.n, EAVE + 0.75, 0.24, 0.85, { arch: true, frame: MOULD, fw: 0.04, out: 0.03, bars: [0, 0], lit: 0, depth: 0.1 });
    teeth(f, e, TOP - 0.36, TOP - 0.2, 0.2, 0.1, 0.06, MOULD);
  }
  f.band(drum, TOP - 0.2, TOP, 0.2, MOULD); f.band(drum, TOP - 0.02, TOP + 0.08, 0.3, PATINA);
  const rings = [[1.12, 0.06], [1.1, 0.42], [0.98, 0.8], [0.76, 1.1], [0.42, 1.3], [0.1, 1.38]].map(([k, y]) => [octagon(a, c, k * R), TOP + y]);
  for (let i = 0; i + 1 < rings.length; i++) f.slope(rings[i][0], rings[i + 1][0], rings[i][1], rings[i + 1][1], PATINA);
  for (let k = 0; k < 8; k++) for (let i = 0; i + 1 < rings.length; i++) { const [q, y] = rings[i], [r, z] = rings[i + 1]; p.limb([q[k][0], y, q[k][1]], [r[k][0], z, r[k][1]], 0.035, 0.035, PATINA, 4); }
  const y = TOP + 1.36;
  p.cyl(0.1, 0.24, 0.2, 8, LEAD, a, y + 0.1, c); p.ball(0.19, LEAD, a, y + 0.42, c); p.limb([a, y, c], [a, y + 1.65, c], 0.03, 0.015, LEAD, 5);
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) { // a six-pointed star facing the street
    const P = (k) => { const q = (k * 2 * Math.PI) / 3; return [a, y + 1.08 + Math.cos(q) * 0.3 * s, c + Math.sin(q) * 0.3 * s]; };
    p.limb(P(i), P(i + 1), 0.022, 0.022, LEAD, 4);
  }
}

/** Iron fence between the two neighbours: pickets with points on a stone kerb, stout posts, a gate in the middle. Each panel is level, stepping down with the street. */
function fence(p, f) {
  const g = f.fine, H = 2.75, x = FENCE, n = 11, step = (SOUTH - NORTH) / n, foot = []; // foot: top of the kerb under each panel
  for (let i = 0; i < n; i++) foot.push(Math.max(...[0, 0.25, 0.5, 0.75, 1].map((t) => p.ground(x, NORTH + (i + t) * step))) + 0.2);
  for (let i = 0; i < n; i++) {
    const a = NORTH + i * step, b = a + step, y = foot[i], gate = i === (n - 1) / 2;
    const bar = (y0, y1, c0, c1) => { for (const s of [1, -1]) g.quad(IRON, [x + s * 0.02, y0, c0], [x + s * 0.02, y0, c1], [x + s * 0.02, y1, c1], [x + s * 0.02, y1, c0], [s, 0, 0]); };
    if (!gate) { f.walls(rect(x - 0.16, x + 0.16, a, b), y - 0.7, y, STONE); f.quad(STONE, [x - 0.16, y, a], [x + 0.16, y, a], [x + 0.16, y, b], [x - 0.16, y, b], [0, 1, 0]); }
    for (const h of [0.12, H - 0.65, H - 0.4]) bar(y + h, y + h + 0.05, a, b);
    if (gate) bar(y + 0.17, y + H - 0.65, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05); // where its two leaves meet
    const m = Math.round(step / 0.17);
    for (let k = 1; k < m; k++) {
      const c = a + (step * k) / m;
      bar(y - (gate ? 0.1 : 0), y + H - 0.15, c - 0.016, c + 0.016);
      for (const s of [1, -1]) g.tri(IRON, [x, y + H - 0.17, c - 0.04], [x, y + H - 0.17, c + 0.04], [x, y + H, c], [s, 0, 0]);
    }
  }
  for (let i = 0; i <= n; i++) {
    const c = NORTH + i * step, y = Math.max(foot[Math.max(0, i - 1)], foot[Math.min(n - 1, i)]);
    f.walls(rect(x - 0.07, x + 0.07, c - 0.07, c + 0.07), y - 0.9, y + H - 0.05, IRON); p.cyl(0.02, 0.1, 0.24, 6, IRON, x, y + H + 0.07, c);
  }
}
