// The open dance pavilion in the harbour of the Liseberg park and the stage house grown into its south side: two circles of sixteen sides. Red
// posts carry a sheet canopy with bulbs along its edge and a lattice under it, above that a grey-green parapet with white piers, bent lamp arms
// and a mast with strings of bulbs. Outlines and roof heights from the city's base map, the roof from its aerial photo of 2025, everything else
// from four photos of 2018 to 2022 (looked at only). Guesses: the stage house's south side, what stands on the stage, the railings, and heights
// between floor and roof (read off people in the photos). The name of the hall is left out: the red letters only say what it is for.
// Local frame: the dance floor's middle, x east, z south; y = 0 on the paving round it, which is level but for the south.
import { paint } from '../../core/landmark-kit.js';

const PANEL = paint('#a3ab8f', 0), PANEL_LINE = paint('#8a927a', 0), WHITE = paint('#e6e6de', 0), CREAM = paint('#e0dbc4', 0), CREAM_DARK = paint('#c4bea6', 0), CEILING = paint('#eceeea', 0), LATTICE = paint('#b3ab8a', 0);
const RED = paint('#6b3a34', 0), SHEET = paint('#a9b2b2', 0), SEAMS = paint('#8b9595', 0), FLASHING = paint('#5d6468', 0), FELT = paint('#43474a', 'roofing'), BLACK = paint('#1b1b1e', 0), GREY = paint('#5c6062', 0);
const BOARDS = paint('#7d6a57', 'wood'), RIM = paint('#66705f', 0), STEP_STONE = paint('#8d8a84', 'granite'), BULB = paint('#f8e2ae', 42), LETTER = paint('#8f2e2c', 0), LEAF = ['#4f6b33', '#5d7a3c', '#6c8644'].map((h) => paint(h, 0)), TRELLIS = paint('#d8d3bd', 0);
const SPOTS = ['#6d8cff', '#ffcf5a', '#ff6a5a', '#7a5cff'].map((h) => paint(h, 42)), DRUM = paint('#8f2f35', 0), BRASS = paint('#c9a552', 12), CASE = paint('#2c2c30', 0), MURAL = ['#a98a68', '#7c878a', '#96705d', '#b5a887'].map((h) => paint(h, 0));

const STEP = Math.PI / 8, TURN = 0.098, R = 10.05, S = [-6.35, 12.1], EAVE = 12.25; // the first corner lies 5.6 degrees from due east; S: the stage house's middle
const FLOOR = 0.1, SOFFIT = 4.2, LIP = 4.4, FOLD = 4.85, ROOF = 5.8, TOP = 6.3, MAST = 14.2;
const D = (k, r = R) => [Math.cos(TURN + k * STEP) * r, Math.sin(TURN + k * STEP) * r];
const H = (k, r = 10) => [S[0] + Math.cos(TURN + k * STEP) * r, S[1] + Math.sin(TURN + k * STEP) * r];
const side = (a, b, c) => { // a wall from a to b that looks away from c
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
  const s = (m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0 ? -1 : 1;
  return { a, b, len, m, n: [n[0] * s, n[1] * s] };
};
const ALL = Array.from({ length: 16 }, (_, k) => k), OPEN = Array.from({ length: 12 }, (_, i) => i + 7); // sides 7 to 18 of the dance floor are open, 3 to 6 are the stage's
const RAILS = [7, 8, 10, 13, 15, 17, 18], HOUSE = [D(3), ...Array.from({ length: 11 }, (_, k) => H(k)), D(7)], RING = [...HOUSE, D(6), D(5), D(4)];
const strip = (a, b, w) => { const e = side(a, b, [0, 0]), [x, z] = [e.n[0] * w, e.n[1] * w]; return [[a[0] - x, a[1] - z], [b[0] - x, b[1] - z], [b[0] + x, b[1] + z], [a[0] + x, a[1] + z]]; };
const square = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];

export default [
  { name: 'Dance pavilion', at: [1703.5, 1388], origin: [1703.5, 1387], heading: 0, door: [0, -8], open: true, hall: true, fine: true, build: pavilion,
    deck: { ring: ALL.map((k) => D(k, R + 0.25)), y: FLOOR },
    solids: [RING, ...ALL.filter((k) => k < 3 || k > 7).map((k) => square(D(k), 0.12)), ...[4, 6].map((k) => square(D(k, R - 0.2), 0.34)), ...RAILS.map((k) => strip(D(k), D(k + 1), 0.06))] },
];

function pavilion(p, f, drop, ground) {
  const flat = (hex, ring, c, y, up) => ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; f.tri(hex, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [0, up, 0]); });
  const at = (v, y) => [v[0], y, v[1]], pt = (e, u, y, d) => [e.m[0] + ((e.b[0] - e.a[0]) / e.len) * u + e.n[0] * d, y, e.m[1] + ((e.b[1] - e.a[1]) / e.len) * u + e.n[1] * d]; // a point on a side, measured from its middle
  const face = (g, hex, e, u0, u1, y0, y1, d) => g.quad(hex, pt(e, u0, y0, d), pt(e, u1, y0, d), pt(e, u1, y1, d), pt(e, u0, y1, d), [e.n[0], 0, e.n[1]]);
  const level = (g, hex, e, u0, u1, y, d, up) => g.quad(hex, pt(e, u0, y, -d), pt(e, u1, y, -d), pt(e, u1, y, d), pt(e, u0, y, d), [0, up, 0]);
  const both = (g, hex, e, u0, u1, y0, y1, d = 0.025) => { face(g, hex, e, u0, u1, y0, y1, d); face(g, hex, { ...e, n: [-e.n[0], -e.n[1]] }, u0, u1, y0, y1, d); };
  const centre = [0, 0], ring = ALL.map((k) => D(k)), low = Math.min(0, ...ALL.map((k) => ground(...D(k, R + 0.3))), ...HOUSE.map((v) => ground(...v))) - 0.3;

  // Dance floor: varnished boards inside a green edge, a low step down to the paving.
  flat(BOARDS, ALL.map((k) => D(k, R - 0.7)), centre, FLOOR + 0.012, 1);
  flat(RIM, ALL.map((k) => D(k, R + 0.25)), centre, FLOOR, 1);
  f.walls(ALL.map((k) => D(k, R + 0.25)), low, FLOOR, STEP_STONE);
  for (let k = 0; k < 16; k += 2) p.bare(D(k, R + 0.25), D(k + 1, R + 0.25), D(k + 2, R + 0.25), centre); // no weeds through the floor

  // Roof of the dance floor: ceiling, felt, parapet with piers.
  flat(CEILING, ring, centre, SOFFIT, -1);
  for (const k of ALL) { const a = D(k, 0.5), b = D(k, R - 0.1), t = TURN + k * STEP; f.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -Math.sin(t), Math.cos(t), R - 0.6, SOFFIT - 0.2, SOFFIT, 0.12, CREAM_DARK); f.fine.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.sin(t), -Math.cos(t), R - 0.6, SOFFIT - 0.2, SOFFIT, 0.02, CREAM_DARK); }
  for (const q of [3.4, 6.8]) for (const k of ALL) { // cross pieces between the beams, a lamp in every second field
    const e = side(D(k, q), D(k + 1, q), centre); f.fine.block(...e.m, ...e.n, e.len, SOFFIT - 0.14, SOFFIT, 0.08, CREAM_DARK); f.fine.block(...e.m, -e.n[0], -e.n[1], e.len, SOFFIT - 0.14, SOFFIT, 0.02, CREAM_DARK);
    if ((k + (q > 5)) % 2) { const [x, z] = D(k + 0.5, q + 1.4); p.cyl(0.2, 0.2, 0.1, 12, GREY, x, SOFFIT - 0.05, z); p.cyl(0.16, 0.16, 0.03, 12, BULB, x, SOFFIT - 0.11, z); }
  }
  flat(FELT, ring, centre, ROOF, 1);
  parapet(ALL.map((k) => side(D(k), D(k + 1), centre)), ring, centre);
  for (const k of OPEN) {
    const e = side(D(k), D(k + 1), centre), o = side(D(k, EAVE), D(k + 1, EAVE), centre), [a, b, c, d] = [e.a, e.b, o.b, o.a], N = [e.n[0], 0, e.n[1]];
    f.quad(SHEET, at(a, FOLD), at(b, FOLD), at(c, LIP + 0.18), at(d, LIP + 0.18), [0, 1, 0]);
    f.quad(CEILING, at(a, SOFFIT), at(b, SOFFIT), at(c, LIP), at(d, LIP), [0, -1, 0]);
    f.quad(CREAM, at(d, LIP - 0.04), at(c, LIP - 0.04), at(c, LIP + 0.13), at(d, LIP + 0.13), N); f.quad(FLASHING, at(d, LIP + 0.13), at(c, LIP + 0.13), at(c, LIP + 0.18), at(d, LIP + 0.18), N);
    f.quad(CREAM, at(d, LIP - 0.04), at(c, LIP - 0.04), at(c, LIP + 0.05), at(d, LIP + 0.05), [-N[0], 0, -N[2]]);
    const n = 10; // standing seams, and the joints of the boards under them
    for (let i = 0; i <= n; i++) {
      const t = i / n, q = (v, w, y) => [v[0] + (w[0] - v[0]) * t, y, v[1] + (w[1] - v[1]) * t], u = q(a, b, FOLD), v = q(d, c, LIP + 0.18), w = 0.018, x = [((b[0] - a[0]) / e.len) * w, ((b[1] - a[1]) / e.len) * w];
      f.fine.quad(SEAMS, [u[0] - x[0], u[1] + 0.03, u[2] - x[1]], [u[0] + x[0], u[1] + 0.03, u[2] + x[1]], [v[0] + x[0], v[1] + 0.03, v[2] + x[1]], [v[0] - x[0], v[1] + 0.03, v[2] - x[1]], [0, 1, 0]);
      f.fine.quad(CREAM_DARK, [u[0] - x[0], SOFFIT - 0.01, u[2] - x[1]], [u[0] + x[0], SOFFIT - 0.01, u[2] + x[1]], [v[0] + x[0], LIP - 0.01, v[2] + x[1]], [v[0] - x[0], LIP - 0.01, v[2] - x[1]], [0, -1, 0]);
    }
    for (let i = 0, m = 17; i < m; i++) { const u = (i + 0.5) * (o.len / m) - o.len / 2, x = o.m[0] + ((o.b[0] - o.a[0]) / o.len) * u - o.n[0] * 0.05, z = o.m[1] + ((o.b[1] - o.a[1]) / o.len) * u - o.n[1] * 0.05; f.fine.block(x, z, ...o.n, 0.075, LIP - 0.13, LIP - 0.05, 0.075, BULB); f.fine.block(x + o.n[0] * 0.075, z + o.n[1] * 0.075, -o.n[0], -o.n[1], 0.075, LIP - 0.13, LIP - 0.05, 0.075, BULB); }
    lattice(e);
    if (RAILS.includes(k)) {
      const h = e.len / 2 - 0.1;
      both(f, GREY, e, -h, h, FLOOR + 1, FLOOR + 1.07, 0.03); level(f, GREY, e, -h, h, FLOOR + 1.07, 0.03, 1); both(f.fine, GREY, e, -h, h, FLOOR + 0.12, FLOOR + 0.16);
      for (const u of [-h, -h / 3, h / 3, h]) both(f, GREY, e, u - 0.025, u + 0.025, FLOOR, FLOOR + 1.02, 0.02);
      for (let u = -h + 0.13; u < h; u += 0.13) both(f.fine, GREY, e, u - 0.007, u + 0.007, FLOOR + 0.14, FLOOR + 1.02, 0.007);
    }
  }
  for (const k of ALL) if (k < 4 || k > 6) p.cyl(0.075, 0.075, SOFFIT - FLOOR, 8, RED, D(k)[0], (SOFFIT + FLOOR) / 2, D(k)[1]);

  /** Frame of slats under the canopy: large squares with a small one inside, tied to each other and to the rails. */
  function lattice(e) {
    const y0 = 3.32, y1 = SOFFIT, t = 0.045, n = 4, h = e.len / 2 - 0.08, w = (2 * h) / n, m = (y0 + y1) / 2;
    both(f, LATTICE, e, -h, h, y0, y0 + 0.07, 0.035); level(f, LATTICE, e, -h, h, y0, 0.035, -1); both(f, LATTICE, e, -h, h, y1 - 0.07, y1, 0.035);
    const box = (u, r, s) => { for (const q of [-1, 1]) { both(f.fine, LATTICE, e, u - r, u + r, m + q * s - t / 2, m + q * s + t / 2); both(f.fine, LATTICE, e, u + q * r - t / 2, u + q * r + t / 2, m - s, m + s); } };
    for (let i = 0; i < n; i++) {
      const u = -h + w * (i + 0.5);
      box(u, 0.29, 0.27); box(u, 0.13, 0.12);
      for (const q of [-1, 1]) { both(f.fine, LATTICE, e, u - t / 2, u + t / 2, q > 0 ? m + 0.27 : y0, q > 0 ? y1 : m - 0.27); both(f.fine, LATTICE, e, q > 0 ? u + 0.29 : u - w / 2, q > 0 ? u + w / 2 : u - 0.29, m + q * 0.14 - t / 2, m + q * 0.14 + t / 2); }
      both(f.fine, LATTICE, e, u + w / 2 - t / 2, u + w / 2 + t / 2, m - 0.14, m + 0.14);
    }
  }

  /** Grey-green boards between white piers, with a white rail and dark flashing on top. */
  function parapet(sides, corners, c, from = FOLD - 0.05) {
    for (const e of sides) {
      const h = e.len / 2, back = { ...e, n: [-e.n[0], -e.n[1]] }, W = (v, q, y) => [v[0] + e.n[0] * q, y, v[1] + e.n[1] * q];
      face(f, PANEL, e, -h, h, from, TOP - 0.16, 0); face(f, WHITE, e, -h, h, TOP - 0.16, TOP, 0.05); face(f, GREY, back, -h, h, ROOF, TOP, 0.12);
      f.quad(FLASHING, W(e.a, 0.08, TOP), W(e.b, 0.08, TOP), W(e.b, -0.14, TOP), W(e.a, -0.14, TOP), [0, 1, 0]); f.quad(WHITE, W(e.a, 0.05, TOP - 0.16), W(e.b, 0.05, TOP - 0.16), W(e.b, 0, TOP - 0.16), W(e.a, 0, TOP - 0.16), [0, -1, 0]);
      for (const u of [-h / 3, h / 3]) face(f.fine, PANEL_LINE, e, u - 0.008, u + 0.008, from, TOP - 0.16, 0.006);
    }
    for (const [x, z] of corners) {
      const l = Math.hypot(x - c[0], z - c[1]), n = [(x - c[0]) / l, (z - c[1]) / l], at = [x - n[0] * 0.16, z - n[1] * 0.16];
      f.block(...at, ...n, 0.46, from, TOP + 0.12, 0.26, WHITE); f.block(...at, -n[0], -n[1], 0.46, ROOF, TOP + 0.12, 0.12, WHITE);
      f.fine.block(at[0] + n[0] * 0.26, at[1] + n[1] * 0.26, ...n, 0.26, from + 0.45, TOP - 0.15, 0.025, CREAM);
      f.block(at[0] - n[0] * 0.16, at[1] - n[1] * 0.16, ...n, 0.56, TOP + 0.12, TOP + 0.18, 0.47, FLASHING);
    }
  }

  // Lamp arms on the piers, and the mast with its strings.
  p.cyl(0.09, 0.14, MAST - ROOF, 10, GREY, 0, (MAST + ROOF) / 2, 0); p.cyl(0.62, 0.3, 0.14, 16, FLASHING, 0, MAST - 0.75, 0); p.cyl(0.02, 0.2, 0.45, 8, FLASHING, 0, MAST + 0.2, 0); p.cyl(0.7, 0.7, 0.05, 12, SHEET, 0, ROOF + 0.03, 0);
  for (const k of ALL) {
    const [c, s] = [Math.cos(TURN + k * STEP), Math.sin(TURN + k * STEP)], arm = (t) => { const q = t * 1.9; return [R - 0.1 + 1.05 * (1 - Math.cos(q)) * 0.75, TOP + 0.15 + 1.35 * Math.sin(q)]; }, P = ([r, y]) => [c * r, y, s * r];
    for (let i = 0; i < 6; i++) p.limb(P(arm(i / 6)), P(arm((i + 1) / 6)), 0.035, 0.032, WHITE, 4);
    for (let i = 1; i < 11; i++) { const [r, y] = arm(i / 10.5); lamp(P([r + 0.05, y - 0.05]), 0.075); }
    const string = (t) => P([0.5 + (R - 0.9) * t, MAST - 0.75 + (TOP + 0.15 - MAST + 0.75) * t - 1.5 * Math.sin(Math.PI * t) * (1 - t * 0.35)]);
    for (let i = 0; i < 7; i++) p.limb(string(i / 7), string((i + 1) / 7), 0.009, 0.009, FLASHING, 3);
    for (let i = 1; i < 15; i++) lamp(string(i / 15), 0.08);
  }
  function lamp([x, y, z], w) { const h = w / 2; f.fine.walls(square([x, z], h), y - h, y + h, BULB); f.fine.quad(BULB, [x - h, y - h, z - h], [x + h, y - h, z - h], [x + h, y - h, z + h], [x - h, y - h, z + h], [0, -1, 0]); }

  // Stage house: cream walls with arched green panels and climbers on trellis, the same parapet above.
  flat(FELT, RING, S, ROOF - 0.02, 1);
  const walls = HOUSE.slice(1).map((b, i) => side(HOUSE[i], b, S));
  parapet(walls, HOUSE.slice(1, -1), S, LIP + 0.1);
  walls.forEach((e, i) => {
    const h = e.len / 2;
    face(f, CREAM, e, -h, h, low, LIP + 0.1, 0);
    f.block(...e.m, ...e.n, e.len, LIP - 0.1, LIP + 0.1, 0.16, WHITE); f.block(...e.m, ...e.n, e.len, low, 0.35, 0.05, CREAM_DARK);
    if (e.len < 3.5) return;
    if (i >= 4 && i <= 7) { const y = ground(e.m[0] + e.n[0] * 0.4, e.m[1] + e.n[1] * 0.4) + 0.05; f.window(...e.m, ...e.n, y, i === 5 ? 1.9 : 1, 2.2 - y, { frame: WHITE, glass: PANEL, bar: PANEL, fw: 0.1, door: true, bars: [i === 5 ? 1 : 0, 0], fan: false, planks: false }); return; }
    const w = 1.32, spring = 2.6, P = (u, v, d) => pt(e, u, v, d), N = [e.n[0], 0, e.n[1]];
    face(f, PANEL, e, -w, w, 0.5, spring, 0.02);
    for (let j = 0; j < 10; j++) {
      const [a, b] = [(j * Math.PI) / 10, ((j + 1) * Math.PI) / 10], q = (g) => P(Math.cos(g) * w, spring + Math.sin(g) * w, 0.02), o = (g, r) => P(Math.cos(g) * r, spring + Math.sin(g) * r, 0.09);
      f.tri(PANEL, q(a), q(b), P(0, spring, 0.02), N); f.quad(WHITE, o(a, w - 0.04), o(b, w - 0.04), o(b, w + 0.14), o(a, w + 0.14), N);
    }
    for (const s of [-1, 1]) { const [x, , z] = P(s * (w + 0.12), 0, 0); f.block(x, z, ...e.n, 0.3, 0.35, spring, 0.09, WHITE); f.block(x, z, ...e.n, 0.42, spring - 0.12, spring + 0.04, 0.15, WHITE); }
    for (let u = -w + 0.12; u < w; u += 0.24) face(f.fine, TRELLIS, e, u - 0.02, u + 0.02, 0.4, 2.55, 0.07);
    for (let v = 0.5; v < 2.6; v += 0.24) face(f.fine, TRELLIS, e, -w, w, v - 0.02, v + 0.02, 0.075);
    climber(e, i, w);
  });
  /** Leaves on a trellis: small tilted quads, unevenly tall and with gaps. */
  function climber(e, seed, w) {
    const rnd = (j, k) => { const v = Math.sin(j * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); }, dx = (e.b[0] - e.a[0]) / e.len, dz = (e.b[1] - e.a[1]) / e.len;
    for (let j = 0; j < 700; j++) {
      const u = (rnd(j, 2) * 2 - 1) * (w + 0.12), high = 2.1 + 0.4 * Math.sin(u * 1.9 + seed * 2.1) + 0.5 * Math.sin(u * 4.3 + seed), v = 0.4 + Math.pow(rnd(j, 1), 0.8) * high;
      if (Math.sin(u * 5.1 + seed * 3.7) + Math.sin(v * 4.3 + u * 2 + seed) < -1.75 + rnd(j, 7) * 1.1) continue; // gaps, where the slats show
      const r = 0.07 + rnd(j, 3) * 0.07, d = 0.09 + rnd(j, 4) * 0.16, a = rnd(j, 5) * 3, q = 0.09 * (rnd(j, 6) - 0.5);
      const P = (g, k) => { const s = u + Math.cos(a + g) * r, y = v + Math.sin(a + g) * r; return [e.m[0] + dx * s + e.n[0] * (d + k), y, e.m[1] + dz * s + e.n[1] * (d + k)]; };
      f.fine.quad(LEAF[j % 3], P(0, q), P(1.4, -q), P(3.14, q), P(4.5, -q), [e.n[0], 0.3, e.n[1]]);
    }
  }

  // Service side: a low canopy on brackets over the doors at the back.
  for (let k = 3; k < 7; k++) {
    const [a, b, c, d] = [H(k), H(k + 1), H(k + 1, 12.2), H(k, 12.2)], e = side(d, c, S);
    f.quad(SHEET, at(a, 3.1), at(b, 3.1), at(c, 2.8), at(d, 2.8), [0, 1, 0]); f.quad(CREAM, at(a, 2.95), at(b, 2.95), at(c, 2.66), at(d, 2.66), [0, -1, 0]); face(f, CREAM, e, -e.len / 2, e.len / 2, 2.62, 2.8, 0);
  }
  for (const [k, s] of [[3, 1], [7, -1]]) { const [a, d] = [H(k), H(k, 12.2)], t = TURN + k * STEP; f.quad(CREAM, [a[0], 2.95, a[1]], [d[0], 2.62, d[1]], [d[0], 2.8, d[1]], [a[0], 3.1, a[1]], [Math.sin(t) * s, 0, -Math.cos(t) * s]); }
  for (let k = 3; k < 8; k++) p.limb([H(k, 10.02)[0], 1.9, H(k, 10.02)[1]], [H(k, 12)[0], 2.68, H(k, 12)[1]], 0.04, 0.04, WHITE, 6);

  // The stage: four sides of the dance floor. Painted boards on the outer two, the black box between them.
  const wing = [side(D(3), D(4), S), side(D(6), D(7), S)], G = 0.95;
  for (const e of wing) {
    const h = e.len / 2;
    face(f, PANEL, e, -h, h, FLOOR, SOFFIT, 0); face(f, CREAM_DARK, e, -h, h, FLOOR, 0.9, 0.03);
    face(f, CASE, e, -1.35, 1.35, 1.2, 3.5, 0.05); face(f, MURAL[3], e, -1.27, 1.27, 1.28, 3.42, 0.06);
    const P = (u, y, d = 0.084) => pt(e, u, y, d), N = [e.n[0], 0, e.n[1]], q = e === wing[0] ? 1 : -1;
    // A painted poster of the worn kind: sky, hills, a sun, a big wheel.
    face(f.fine, MURAL[1], e, -1.27, 1.27, 2.3, 3.42, 0.063);
    [[-1.27, 2.2, -0.5, 2.75, 0.4, 2.15], [-0.4, 2.15, 0.6, 2.95, 1.27, 2.1], [-1.27, 1.7, 0.1, 2.35, 1.27, 1.8]].forEach(([a, b, c, d, g, h], i) => { const o = 0.066 + i * 0.006, hex = MURAL[[2, 0, 3][i]]; f.fine.quad(hex, P(a * q, 1.28, o), P(g * q, 1.28, o), P(g * q, h, o), P(a * q, b, o), N); f.fine.tri(hex, P(a * q, b, o), P(c * q, d, o), P(g * q, h, o), N); });
    for (let j = 0; j < 16; j++) { const [a, b] = [(j * Math.PI) / 8, ((j + 1) * Math.PI) / 8], o = [-0.55 * q, 2.35]; const c = (t, r) => P(o[0] + Math.cos(t) * r, o[1] + Math.sin(t) * r); f.fine.quad(CREAM, c(a, 0.66), c(b, 0.66), c(b, 0.73), c(a, 0.73), N); if (j % 2) f.fine.quad(CREAM, c(a - 0.03, 0.05), c(a + 0.03, 0.05), c(a + 0.01, 0.66), c(a - 0.01, 0.66), N); f.fine.tri(MURAL[2], P(0.75 * q, 3), P(0.75 * q + Math.cos(a) * 0.2, 3 + Math.sin(a) * 0.2), P(0.75 * q + Math.cos(b) * 0.2, 3 + Math.sin(b) * 0.2), N); }
  }
  for (const k of [4, 6]) { const [x, z] = D(k, R - 0.2); p.cyl(0.34, 0.34, SOFFIT - FLOOR - 0.35, 12, CREAM, x, (SOFFIT + FLOOR - 0.35) / 2, z); p.cyl(0.5, 0.36, 0.35, 12, CREAM_DARK, x, SOFFIT - 0.175, z); for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6; f.fine.block(x + Math.cos(a) * 0.32, z + Math.sin(a) * 0.32, Math.cos(a), Math.sin(a), 0.07, FLOOR + 0.2, SOFFIT - 0.4, 0.05, CREAM_DARK); } }
  const [A, B, C] = [D(4), D(5), D(6)], back = [-Math.cos(TURN + 5 * STEP), -Math.sin(TURN + 5 * STEP)], far = ([x, z]) => [x - back[0] * 5.2, z - back[1] * 5.2], [A2, C2] = [far(A), far(C)];
  f.quad(BLACK, at(A2, G), at(C2, G), at(C2, SOFFIT), at(A2, SOFFIT), [back[0], 0, back[1]]);
  for (const [a, b] of [[A, A2], [C, C2]]) f.quad(BLACK, at(a, G), at(b, G), at(b, SOFFIT), at(a, SOFFIT), [(B[0] - a[0]) , 0, (B[1] - a[1])]);
  for (const [hex, y, up] of [[BOARDS, G, 1], [BLACK, SOFFIT, -1]]) { f.quad(hex, at(A, y), at(B, y), at(C2, y), at(A2, y), [0, up, 0]); f.tri(hex, at(B, y), at(C, y), at(C2, y), [0, up, 0]); }
  for (const e of [side(A, B, S), side(B, C, S)]) { face(f, BLACK, e, -e.len / 2, e.len / 2, FLOOR, G, 0); face(f, CREAM_DARK, e, -e.len / 2, e.len / 2, G - 0.07, G + 0.02, 0.03); }
  // On it: drums, two loudspeakers, amplifiers, three microphones, a row of coloured lamps.
  const cross = [-back[1], back[0]], on = (u, d) => [B[0] - back[0] * d + cross[0] * u, B[1] - back[1] * d + cross[1] * u]; // u across the stage, d into it
  const drum = (u, d, y, r, h) => p.cyl(r, r, h, 14, DRUM, on(u, d)[0], G + y, on(u, d)[1]);
  drum(0, 3.6, 0.3, 0.3, 0.55); drum(-0.45, 3.5, 0.6, 0.18, 0.24); drum(0.45, 3.5, 0.6, 0.18, 0.24); drum(0.75, 3.9, 0.35, 0.24, 0.5);
  for (const [u, d, y] of [[-0.85, 3.5, 1.15], [0.9, 3.4, 1.2]]) { const [x, z] = on(u, d); p.cyl(0.24, 0.24, 0.015, 14, BRASS, x, G + y, z); p.cyl(0.012, 0.012, y, 5, GREY, x, G + y / 2, z); }
  for (const [u, d, w, h] of [[-3, 1.6, 0.6, 1.5], [3, 1.6, 0.6, 1.5], [-1.9, 3.8, 0.7, 0.75], [1.9, 3.8, 0.7, 0.75]]) { const [x, z] = on(u, d); f.block(x - back[0] * 0.25, z - back[1] * 0.25, ...back, w, G, G + h, 0.5, CASE); }
  for (const u of [-1.5, 0, 1.5]) { const [x, z] = on(u, 1.4); p.cyl(0.013, 0.013, 1.5, 5, GREY, x, G + 0.75, z); p.cyl(0.14, 0.15, 0.03, 10, CASE, x, G + 0.015, z); p.cyl(0.035, 0.025, 0.14, 8, CASE, x, G + 1.55, z); }
  for (let j = 0; j < 8; j++) { const [x, z] = on(-2.9 + j * 0.83, 0.55); p.cyl(0.1, 0.13, 0.24, 8, CASE, x, SOFFIT - 0.2, z); p.cyl(0.09, 0.09, 0.02, 10, SPOTS[j % 4], x, SOFFIT - 0.335, z); }

  // Red letters above the canopy, towards the water in the north: 'dance'. Two rods hold them to the parapet.
  const e = side(D(12, R + 0.35), D(13, R + 0.35), centre), GLYPH = { D: [0, 0, 0, 4, 0, 4, 1.3, 4, 1.3, 4, 2, 3, 2, 3, 2, 1, 2, 1, 1.3, 0, 1.3, 0, 0, 0], A: [0, 0, 1, 4, 1, 4, 2, 0, 0.4, 1.4, 1.6, 1.4], N: [0, 0, 0, 4, 0, 4, 2, 0, 2, 0, 2, 4], S: [2, 4, 0, 4, 0, 4, 0, 2, 0, 2, 2, 2, 2, 2, 2, 0, 2, 0, 0, 0] };
  const word = 'DANS', g = 0.17, wide = word.length * 3 * g - g, ux = e.n[1], uz = -e.n[0];
  [...word].forEach((ch, i) => { const s = GLYPH[ch]; for (let j = 0; j < s.length; j += 4) {
    const Q = (u, v) => { const t = -wide / 2 + i * 3 * g + u * g; return [e.m[0] + ux * t, 5.02 + v * g, e.m[1] + uz * t]; };
    p.limb(Q(s[j], s[j + 1]), Q(s[j + 2], s[j + 3]), 0.055, 0.055, LETTER, 5);
  } });
  for (const v of [4.98, 5.74]) { p.limb(pt(e, -wide / 2, v, -0.05), pt(e, wide / 2, v, -0.05), 0.02, 0.02, GREY, 4); for (const u of [-wide / 2 + 0.1, wide / 2 - 0.1]) p.limb(pt(e, u, v, -0.05), pt(e, u, v, -0.36), 0.02, 0.02, GREY, 4); }
}
