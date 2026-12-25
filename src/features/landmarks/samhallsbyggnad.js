// The way in to the school of civil engineering, Sven Hultins gata 6 (1968): low links of dark brick round a court, two lecture halls whose copper roofs climb towards it, bronze doors under a broad edge of copper, and steps and a ramp
// up to them between the tall house and the western hall.
// Outlines and the low edges of the roofs: the city's survey. The doors, the steps and the wall beside them: the owner's photo. How far the hall roofs climb: that photo, and their shadows in the aerial photo of 2025.
// Guesses: the walls towards the court, the street and the east. See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { ROOM, UNLIT, at, edges, lid, wall } from './facade.js';
import { capitals } from './stroke-letters.js';

const BRICK = paint('#63504a', 'brick'), ROOF = paint('#86ab9a', 0), GREEN = paint('#6f9484', 0), BRONZE = paint('#5f4039', 0), RUST = paint('#4f3a34', 0), SOFFIT = paint('#b9ab98', 0), METAL = paint('#b9bbb6', 0), COLUMN = paint('#35363a', 0), FELT = paint('#565b60', 'roofing');
const STONE = paint('#a39d90', 'step'), ASPHALT = paint('#8f8d89', 'step'), SIGN = paint('#2f5f9e', 0), PIPE = paint('#6b453b', 0);
const AT = [570, 2205], local = (ring) => ring.map(([x, z]) => [x - AT[0], z - AT[1]]);
const ZERO = 48.1, LINK_TOP = 3.4; // ZERO: the floor behind the doors, in metres above the sea
const LINK = local([[569, 2198.8], [565.5, 2190.8], [612.6, 2170.3], [616.2, 2178.5], [609.8, 2181.3], [620.8, 2205], [614.2, 2207.8], [604.1, 2184.7], [581.6, 2194.5], [591.3, 2217.7], [585.1, 2220.4], [574.1, 2196.6]]);
// A hall: its outline, a point that sees all of it, where its roof is lowest, which way it climbs, how high it is there.
const HALLS = [
  { ring: local([[558.9, 2203.2], [574.1, 2196.6], [585.1, 2220.4], [573, 2225.6], [567.7, 2213.2], [564, 2214.9]]), eye: local([[573, 2209]])[0], from: local([[558.9, 2203.2]])[0], way: [0.917, -0.4], low: 3.3 },
  { ring: local([[609.8, 2181.3], [622.2, 2175.9], [632.5, 2199.9], [620.8, 2205]]), eye: local([[621, 2190.5]])[0], from: local([[622.2, 2175.9]])[0], way: [-0.917, 0.4], low: 2.6 },
];
const CLIMB = 0.265, SHED = local([[566.6, 2214.9], [567.7, 2213.4], [572.6, 2224.6], [570.2, 2225.6]]), SHED_TOP = 1.7;
const DOORS = edges(LINK)[0], T = (t) => DOORS.len - t; // `t` below: metres from the northern end of the wall with the doors
const FLIGHT = 6.1, RAMP = [[FLIGHT + 0.1, 0], [8.6, 0], [8.6, 8], [FLIGHT + 0.1, 8]].map(([t, d]) => at(DOORS, T(t), d));

export default [{ name: 'Samhällsbyggnad', at: AT, origin: AT, heading: 0, sea: ZERO, solids: [SHED], fences: [RAMP], build }];

function build(p, f, drop) {
  const foot = -drop - 0.5, up = [0, 1, 0];
  p.bare(...LINK.slice(0, 4)); p.bare(...HALLS[1].ring); p.bare(...HALLS[0].ring.slice(0, 4)); p.bare(...RAMP);
  p.prism(LINK, foot, LINK_TOP, BRICK, ROOF); f.band(LINK, LINK_TOP - 0.3, LINK_TOP + 0.08, 0.1, GREEN);
  // Towards the court: a row of broad panes on a low wall.
  for (const i of [6, 7, 8]) { const e = edges(LINK)[i], n = Math.round(e.len / 2.6), g = e.len / n; for (let k = 0; k < n; k++) f.window(...at(e, (k + 0.5) * g), ...e.n, 0.4, g - 0.5, 2.3, { frame: BRONZE, fw: 0.08, bars: [1, 0], lit: 0.5 }); }

  /** Copper fins before narrow panes, `wide` metres of them, from the plinth to the eaves: green above, where the rain washes them, brown below. */
  const fins = (e, t, top, wide = 2) => {
    const base = p.ground(...at(e, t, 0.4)) + 0.25, green = Math.max(base + 1, 1.2);
    f.block(...at(e, t), ...e.n, wide, base, top, 0.03, UNLIT);
    for (let k = 0; k <= 4; k++) { const m = at(e, t - wide / 2 + (wide * k) / 4); f.block(...m, ...e.n, 0.13, base, green, 0.27, RUST); f.block(...m, ...e.n, 0.13, green, top, 0.27, GREEN); }
    for (const k of [0, 3]) f.block(...at(e, t - wide / 2 + (wide * (k + 0.5)) / 4), ...e.n, wide / 4, green + (top - green) * 0.55, top, 0.12, GREEN);
  };
  for (const { ring, eye, from, way, low } of HALLS) {
    const h = (x, z) => low + Math.max(0, (x - from[0]) * way[0] + (z - from[1]) * way[1]) * CLIMB;
    edges(ring).forEach((e) => {
      wall(f, e, foot, h, BRICK);
      const o = { ...e, a: [e.a[0] + e.n[0] * 0.12, e.a[1] + e.n[1] * 0.12], b: [e.b[0] + e.n[0] * 0.12, e.b[1] + e.n[1] * 0.12] }, H = [h(...e.a), h(...e.b)]; // the copper edge, as steep as the roof
      const P = (v, y) => [v[0], y, v[1]];
      f.quad(GREEN, P(o.a, H[0] - 0.42), P(o.b, H[1] - 0.42), P(o.b, H[1] + 0.06), P(o.a, H[0] + 0.06), [e.n[0], 0, e.n[1]]);
      f.quad(ROOF, P(e.a, H[0] + 0.06), P(e.b, H[1] + 0.06), P(o.b, H[1] + 0.06), P(o.a, H[0] + 0.06), up); f.quad(GREEN, P(e.a, H[0] - 0.42), P(e.b, H[1] - 0.42), P(o.b, H[1] - 0.42), P(o.a, H[0] - 0.42), [0, -1, 0]);
    });
    lid(f, ring, eye, (x, z) => h(x, z) + 0.05, ROOF);
    // the seams of the sheet, which run down the slope
    const out = edges(ring), along = [-way[1], way[0]], span = ring.map(([x, z]) => (x - from[0]) * along[0] + (z - from[1]) * along[1]);
    for (let s = Math.min(...span) + 0.6; s < Math.max(...span); s += 1.2) {
      const hits = out.flatMap((e) => { const g = (v) => (v[0] - from[0]) * along[0] + (v[1] - from[1]) * along[1] - s, a = g(e.a), b = g(e.b); return a * b < 0 ? [[e.a[0] + ((e.b[0] - e.a[0]) * a) / (a - b), e.a[1] + ((e.b[1] - e.a[1]) * a) / (a - b)]] : []; });
      if (hits.length === 2) p.limb(...hits.map(([x, z]) => [x, h(x, z) + 0.06, z]), 0.03, 0.03, GREEN, 4);
    }
    if (low > 3) { // beside the steps, and towards the street
      fins(out[0], 5.3, h(...at(out[0], 4.3)) - 0.42); fins(out[5], 3, low - 0.42); fins(out[5], 8.6, low - 0.42);
      f.block(...at(out[0], 2.3), ...out[0].n, 1.1, 2, 2.75, 0.05, SIGN);
      const [x, z] = at(out[0], 8.4, 0.55); f.block(...at(out[0], 8.4), ...out[0].n, 0.08, 2.35, 2.45, 0.6, METAL); p.cyl(0.42, 0.42, 0.06, 14, METAL, x, 3.25, z); p.cyl(0.32, 0.1, 0.6, 12, SOFFIT, x, 2.8, z); // the lamp
    } else for (const t of [5, 13, 21]) fins(out[1], t, low - 0.42);
  }
  p.prism(SHED, foot, SHED_TOP, BRICK, FELT); f.band(SHED, SHED_TOP - 0.15, SHED_TOP + 0.06, 0.08, RUST);

  { // the doors: bronze with two panes each, glass between them, under a deep edge
    const e = DOORS, n = e.n, box = (t0, t1, y0, y1, d, hex) => f.block(...at(e, T((t0 + t1) / 2)), ...n, t1 - t0, y0, y1, d, hex);
    box(0.1, e.len - 0.1, 0, 2.6, 0.03, ROOM); box(0.1, e.len - 0.1, 0, 0.12, 0.08, BRONZE); box(0.1, e.len - 0.1, 2, 2.1, 0.08, BRONZE);
    for (const t of [0.15, 0.95, 1.95, 2.95, 4.05, 5.15, 6.25, 7.35, 8.55]) box(t - 0.05, t + 0.05, 0, 2.6, 0.1, BRONZE);
    for (const t of [0.95, 1.95, 5.15, 6.25]) {
      const w = t < 3 ? 1 : 1.1, a = t + 0.08, b = t + w - 0.08;
      box(a, b, 0.1, 2, 0.05, BRONZE); for (const y of [0.3, 1.25]) box(a + 0.16, b - 0.16, y, y + 0.55, 0.055, UNLIT);
      const h = t === 0.95 || t === 5.15 ? b - 0.05 : a + 0.05; box(h - 0.02, h + 0.02, 0.2, 1.8, 0.13, METAL);
    }
    const D = 1.5, Q = (t, d, y) => { const [x, z] = at(e, T(t), d); return [x, y, z]; };
    box(0, e.len - 0.05, 2.6, 3.12, D, BRONZE); box(-0.05, e.len, 3.12, LINK_TOP + 0.02, D + 0.08, GREEN); f.quad(SOFFIT, Q(0, 0, 2.59), Q(e.len - 0.05, 0, 2.59), Q(e.len - 0.05, D, 2.59), Q(0, D, 2.59), [0, -1, 0]);
    f.quad(ROOF, Q(-0.05, 0, LINK_TOP + 0.05), Q(e.len, 0, LINK_TOP + 0.05), Q(e.len, D + 0.1, LINK_TOP + 0.05), Q(-0.05, D + 0.1, LINK_TOP + 0.05), up);
    capitals(f, (u, v, d) => Q(4.25 + u, D + d, 2.68 + v), 'SAMHÄLLSBYGGNAD', 0.058, 0.05, METAL);
    for (const t of [0.85, 2.95, 5.15, 7.4]) { const [x, , z] = Q(t, 1.1, 0); p.cyl(0.09, 0.09, 0.3, 10, SOFFIT, x, 2.45, z); }
    { const [x, , z] = Q(7.95, 1, 0); p.cyl(0.15, 0.15, 2.7, 12, COLUMN, x, 1.25, z); } f.drain(e, T(8.6), -0.1, 3.1, { out: 0.06, hex: PIPE });
    p.steps(...at(e, T(FLIGHT / 2)), ...n, FLIGHT, 0, 3.2);
    // the ramp along the hall, with a white rail towards the steps
    const G = (t, d) => { const [x, z] = at(e, T(t), d); return p.ground(x, z) + 0.03; }, L = 8, y = (t, d) => (d < 1.6 ? 0 : (G(t, L) * (d - 1.6)) / (L - 1.6)), ends = [FLIGHT + 0.02, 8.65];
    for (const [d0, d1] of [[0, 1.6], [1.6, L]]) f.quad(ASPHALT, Q(ends[0], d0, y(ends[0], d0)), Q(ends[1], d0, y(ends[1], d0)), Q(ends[1], d1, y(ends[1], d1)), Q(ends[0], d1, y(ends[0], d1)), up);
    for (const [t, s] of [[ends[0], 1], [ends[1], -1]]) f.quad(STONE, Q(t, 0, -1.6), Q(t, L, -1.6), Q(t, L, y(t, L)), Q(t, 0, 0), [(e.b[0] - e.a[0]) * s, 0, (e.b[1] - e.a[1]) * s]);
    const r = ends[0] + 0.08; for (const h of [0.5, 0.95]) p.limb(Q(r, 1.6, h), Q(r, L - 0.3, y(r, L - 0.3) + h), 0.03, 0.03, METAL, 6); for (const d of [1.6, 3.7, 5.8, L - 0.3]) p.limb(Q(r, d, y(r, d) - 0.1), Q(r, d, y(r, d) + 0.95), 0.03, 0.03, METAL, 6);
  }
}
