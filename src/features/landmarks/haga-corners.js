// Four corner houses at Haga Kyrkoplan and Vasagatan, 1870s to about 1900: the ochre one with the bracketed cornice, the white one under a
// red mansard, the red brick one with a domed round tower, and the grey-brown brick one with dark eaves and iron balconies.
// Plans follow the map outlines, a little simplified in the yards. Street fronts and colours are read off photographs, heights scaled
// from the width of each front on the map. Side streets that no photo shows repeat the front, and yards are guesses. Signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { edges, threshold } from './facade.js';
import { strip } from './old-town.js';
import { at, balcony, round } from './school-jarntorget.js';

const metal = (hex) => paint(hex, 'copper'), plaster = (hex) => paint(hex, 'ochre'), stone = (hex) => paint(hex, 'step'), wood = (hex) => paint(hex, 'wood'), brick = (hex) => paint(hex, 'brick');
const IRON = paint('#2c2b2d', 0);

export default [
  { name: 'Haga Kyrkogata, ochre corner house', at: [-219, 965], origin: [-225, 951], heading: 0, door: [-2.8, 13], build: ochre },
  { name: 'Haga Kyrkogata, white corner house', at: [-223, 1010], origin: [-229, 1022], heading: 0, door: [-1.8, -14], build: white },
  { name: 'Vasagatan, corner house with the dome', at: [-225, 1035], origin: [-230, 1043], heading: 0, door: [-2.2, -10], build: domed },
  { name: 'Vasagatan, brick corner house with dark eaves', at: [-228, 1103], origin: [-235, 1093], heading: 0, door: [-1.4, 10], build: eaves },
];

/** `n` places evenly between a and b. */
export const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** One street front. Distances `t` run from left to right as seen from the street. */
export function front(f, e) {
  const n = e.n, taken = [], P = (t, y, d) => { const [x, z] = at(e, t); return [x + n[0] * d, y, z + n[1] * d]; };
  const F = {
    e,
    block(t, w, y0, y1, d, hex) { f.block(...at(e, t), ...n, w, y0, y1, d, hex); },
    window(t, y, w, h, o = {}) { taken.push([t - w / 2 - (o.fw ?? 0.1), t + w / 2 + (o.fw ?? 0.1), y - 0.05, y + h + 0.12]); f.window(...at(e, t), ...n, y, w, h, { fw: 0.1, out: 0.04, bars: [1, 1], lit: 0.4, depth: 0.18, ...o }); },
    /** Keep horizontal joints out of this stretch of wall. */
    keep(t0, t1, y0, y1) { taken.push([t0, t1, y0, y1]); },
    /** Thin horizontal lines at the heights `ys`, broken by whatever is in the wall. */
    lines(ys, thick, hex, t0 = 0, t1 = e.len, d = 0.012) {
      for (const y of ys) {
        let s = t0;
        for (const [a, b] of [...taken.filter((q) => y + thick > q[2] && y < q[3]).sort((q, r) => q[0] - r[0]), [t1, t1]]) { if (Math.min(a, t1) - s > 0.12) f.quad(hex, P(s, y, d), P(Math.min(a, t1), y, d), P(Math.min(a, t1), y + thick, d), P(s, y + thick, d), [n[0], 0, n[1]]); s = Math.max(s, b); }
      }
    },
    /** Upright cover strips every `pitch` metres between y0 and y1, broken by whatever is in the wall. */
    strips(pitch, w, y0, y1, hex, d = 0.03) {
      const n = Math.round(e.len / pitch);
      for (let i = 1; i < n; i++) {
        const t = (e.len * i) / n; let s = y0;
        for (const [a, b] of [...taken.filter((q) => t + w / 2 > q[0] && t - w / 2 < q[1]).map((q) => [q[2], q[3]]).sort((q, r) => q[0] - r[0]), [y1, y1]]) { if (Math.min(a, y1) - s > 0.12) f.quad(hex, P(t - w / 2, s, d), P(t + w / 2, s, d), P(t + w / 2, Math.min(a, y1), d), P(t - w / 2, Math.min(a, y1), d), [e.n[0], 0, e.n[1]]); s = Math.max(s, b); }
      }
    },
    /** Hood over a window: a slab, with a triangle ('tri') or a segment ('arc') on it. */
    hood(t, y, w, hex, kind, h = 0.5) {
      F.block(t, w, y, y + 0.13, 0.26, hex); if (!kind) return;
      const N = [n[0], 0, n[1]], k = kind === 'arc' ? 8 : 2, q = Array.from({ length: k + 1 }, (_, i) => { const u = (i / k) * 2 - 1; return [(u * w) / 2, kind === 'arc' ? h * (1 - u * u) : h * (1 - Math.abs(u))]; });
      for (let i = 0; i < k; i++) {
        const [a, b] = [q[i], q[i + 1]], Q = (v, d, up = 0) => P(t + v[0], y + 0.13 + v[1] + up, d), up = [0, 1, 0];
        f.quad(hex, P(t + a[0], y + 0.13, 0.08), P(t + b[0], y + 0.13, 0.08), Q(b, 0.08), Q(a, 0.08), N); f.quad(hex, Q(a, 0.3, 0.12), Q(b, 0.3, 0.12), Q(b, 0, 0.12), Q(a, 0, 0.12), up);
        f.quad(hex, Q(a, 0.3), Q(b, 0.3), Q(b, 0.3, 0.12), Q(a, 0.3, 0.12), N); f.quad(hex, Q(a, 0.3), Q(b, 0.3), Q(b, 0.08), Q(a, 0.08), [0, -1, 0]);
      }
    },
    /** Cornice brackets. */
    brackets(y0, y1, pitch, w, d, hex) { const k = Math.max(1, Math.round((e.len - 0.3) / pitch)); for (let i = 0; i <= k; i++) F.block(0.15 + ((e.len - 0.3) * i) / k, w, y0, y1, d, hex); },
    corners(ts, y0, y1, w, hex) { for (const t of ts) for (let y = y0, i = 0; y < y1 - 0.2; y += 0.42, i++) strip(f, ...at(e, t), ...n, i % 2 ? w : w * 0.62, y, y + 0.34, 0.035, hex); },
    drain(t, y0, y1, hex, out = 0.05) { f.drain(e, t, y0, y1, { out, hex }); },
  };
  return F;
}

/** Sloping roof all round and a flat top, on any outline: from `out` beyond the wall at y0 to `inset` within it at y1. */
export function roof(p, f, ring, out, inset, y0, y1, hex, topHex = hex) {
  const top = p.grow(ring, -inset); f.slope(p.grow(ring, out), top, y0, y1, hex);
  p.prism(top, y1 - 0.05, y1, hex, topHex);
}
/** Plain yard side: rows of windows in the walls numbered `list`. */
export const yard = (f, all, list, ys, o) => { for (const i of list) if (all[i].len > 3.4) for (const y of ys) f.row(all[i], Math.max(1, Math.round(all[i].len / 2.9)), y, 1.05, 1.7, { fw: 0.08, out: 0.03, bars: [1, 1], lit: 0.4, depth: 0, ...o }); };

/** Ochre ground floor, cream above, a heavy cornice on brackets: 2 + 5 + 2 windows, the pairs at the ends in quoins. */
function ochre(p, f, drop) {
  const LOW = plaster('#cbb084'), UP = plaster('#ddd3b8'), TRIM = plaster('#c4a97e'), JOINT = plaster('#94805f'), FAINT = plaster('#b9ad90'), FOOT = stone('#c9c3b4'), SASH = wood('#7d413c'), RED = metal('#9c544c');
  const ring = [[-0.2, 0.1], [-1.7, 25.7], [1.2, 28.2], [30.1, 19.5], [26.6, 8.5], [12.7, 12.8], [12, 3.4], [20.6, 1.1], [21.6, 4.4], [25.4, 3.4], [22.5, -6.7]], all = edges(ring), B = 1.45, MID = 5, EAVE = 14.3, SILL = [2.3, 6.3, 10.1];
  f.walls(ring, -drop, B, FOOT); f.walls(ring, B, MID, LOW); f.walls(ring, MID, EAVE, UP); f.band(ring, B, B + 0.14, 0.07, LOW);
  const o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.14, out: 0.06 };
  const street = (e, singles, pairs, doorAt) => {
    const F = front(f, e), L = e.len;
    f.block(...at(e, L / 2), ...e.n, L, MID - 0.12, MID + 0.1, 0.2, TRIM); F.block(L / 2, L, MID + 0.1, MID + 0.5, 0.06, TRIM); F.block(L / 2, L, 9.42, 9.6, 0.14, TRIM);
    const low = (t) => { if (t === doorAt) return; F.window(t, SILL[0], 1.05, 1.85, { ...o, arch: 0.18, frame: LOW, fw: 0.12 }); F.hood(t, SILL[0] + 2.08, 1.3, TRIM); F.block(t, 1.3, SILL[0] - 0.16, SILL[0] - 0.03, 0.12, TRIM); f.window(...at(e, t), ...e.n, 0.45, 0.75, 0.55, { frame: FOOT, fw: 0.06, out: 0.02, bars: [0, 0], glass: IRON }); };
    singles.forEach((t) => {
      low(t); const mid = t === doorAt;
      F.block(t, 1.62, SILL[1] - 0.75, SILL[1] + 2.35, 0.05, TRIM); F.keep(t - 0.85, t + 0.85, 5, 9.4); F.window(t, SILL[1], 1.05, 2.05, { ...o, proud: 0.05 }); F.hood(t, SILL[1] + 2.35, 1.85, TRIM, mid ? 'arc' : 'tri', 0.48);
      F.block(t, 1.42, SILL[2] - 0.12, SILL[2] + 2.3, 0.05, TRIM); F.keep(t - 0.75, t + 0.75, 9.4, 12.6); F.window(t, SILL[2], 1.05, 2, { ...o, proud: 0.05 }); F.block(t, 1.6, SILL[2] + 2.3, SILL[2] + 2.42, 0.16, TRIM);
    });
    for (const t of pairs) {
      for (const s of [-0.88, 0.88]) { low(t + s); for (const k of [1, 2]) F.keep(t - 1.9, t + 1.9, SILL[k] - 0.7, SILL[k] + 2.5); }
      for (const [k, h] of [[1, 2.05], [2, 2]]) { F.block(t, 3.5, SILL[k] - (k === 1 ? 0.75 : 0.12), SILL[k] + 2.35, 0.05, TRIM); for (const s of [-0.88, 0.88]) F.window(t + s, SILL[k], 1.05, h, { ...o, proud: 0.05 }); F.hood(t, SILL[k] + 2.35, 3.75, TRIM); }
      F.corners([t - 2.35, t + 2.35], MID + 0.6, 12.1, 0.62, UP);
    }
    if (doorAt !== undefined) { // arched doorway under a panel on consoles
      F.block(doorAt, 2.7, B - 0.4, 4.55, 0.08, TRIM); F.keep(doorAt - 1.4, doorAt + 1.4, 0, 4.9); const sill = threshold(p, ...at(e, doorAt), ...e.n, 1.5); F.window(doorAt, sill, 1.5, 3.62 - sill, { frame: LOW, fw: 0.22, out: 0.1, arch: true, glass: wood('#5d4a45'), bar: wood('#4a3a37'), bars: [1, 3], door: true, proud: 0.08 }); F.block(doorAt, 2.9, 4.55, 4.75, 0.35, TRIM); F.block(doorAt, 1.9, -drop, sill, 0.4, FOOT);
    }
    F.lines([2.05, 2.55, 3.05, 3.55, 4.05, 4.5], 0.045, JOINT); F.lines([5.9, 6.5, 7.1, 7.7, 8.3, 8.9, 10, 10.6, 11.2, 11.8], 0.03, FAINT);
    F.block(L / 2, L, 12.72, 12.86, 0.14, TRIM); F.brackets(13, 13.75, 0.66, 0.24, 0.5, TRIM);
  };
  const [w, c, s] = all, W = w.len, cx = c.len / 2;
  street(w, spread(5.4, W - 5.4, 5), [2.75, W - 2.75], spread(5.4, W - 5.4, 5)[2]); street(c, [cx], []); street(s, spread(5.4, s.len - 5.4, 7), [2.75, s.len - 2.75]);
  f.band(ring, 13.75, 14.05, 0.62, TRIM); f.band(ring, 14.05, EAVE, 0.78, UP);
  for (const [e, ts] of [[w, [5.25, W - 5.25]], [s, [5.25, s.len - 5.25]]]) for (const t of ts) f.drain(e, t, -drop, 13.7, { out: 0.12, hex: JOINT });
  roof(p, f, ring, 0.8, 2.4, EAVE, EAVE + 0.85, RED); yard(f, all, [4, 5, 6, 7, 8, 9], SILL, { frame: UP, bar: SASH });
  for (const [x, z] of [[4, 4], [3.5, 10], [3, 17], [7, 21], [15, 19], [24, 15]]) f.chimney(x, z, EAVE + 0.7, EAVE + 2, 1.1, 0.7, brick('#b87a6c'));
}

/** White plaster, four floors, a red sheet mansard with dormers over every second window. */
function white(p, f, drop) {
  const WALL = plaster('#ebe3d3'), TRIM = plaster('#d9cfba'), JOINT = plaster('#aaa08e'), FOOT = stone('#b9b2a4'), SASH = wood('#5f5049'), RED = metal('#93504c');
  const ring = [[22.5, -35.7], [3.4, -30], [1.1, -27.2], [-0.6, -0.8], [12.2, -4.5], [13.3, -17.9], [15.3, -20.2], [25.9, -24.2]], all = edges(ring), EAVE = 16.4, TOP = 19, SILL = [2, 5.6, 9.1, 12.7], B = 1.3;
  f.walls(ring, -drop, B, FOOT); f.walls(ring, B, EAVE, WALL); f.band(ring, B, B + 0.12, 0.06, FOOT);
  const o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.15, out: 0.06 };
  const street = (e, ts, bold, doorAt, pipes) => {
    const F = front(f, e), L = e.len;
    for (const [y, d] of [[4.75, 0.2], [8.5, 0.1], [12.1, 0.1]]) F.block(L / 2, L, y, y + 0.2, d, TRIM);
    ts.forEach((t, i) => {
      const rich = bold.includes(i);
      if (i === doorAt) { const sill = threshold(p, ...at(e, t), ...e.n, 1.5); F.window(t, sill, 1.5, 3.8 - sill, { ...o, fw: 0.3, out: 0.12, glass: wood('#4a3a35'), bar: wood('#3a2d2a'), bars: [1, 3], door: true }); F.hood(t, 4.1, 2.3, TRIM); F.block(t, 1.9, -drop, sill, 0.4, FOOT); }
      else { F.window(t, SILL[0], 1.05, 1.8, { ...o, arch: 0.22 }); F.block(t, 1.4, SILL[0] - 0.16, SILL[0], 0.12, TRIM); f.window(...at(e, t), ...e.n, 0.4, 0.8, 0.5, { frame: FOOT, fw: 0.05, out: 0.02, bars: [0, 0], glass: IRON }); }
      SILL.slice(1).forEach((y, k) => { F.window(t, y, 1.05, 2.05, o); F.block(t, 1.45, y - 0.18, y - 0.02, 0.14, TRIM); if (k < 2) { F.block(t, 1.3, y + 2.2, y + 2.42, 0.06, TRIM); F.hood(t, y + 2.42, 1.7, TRIM, rich ? 'tri' : null, 0.42); } });
    });
    F.lines([1.75, 2.2, 2.65, 3.1, 3.55, 4, 4.4], 0.04, JOINT); F.brackets(15.35, 15.8, 0.55, 0.2, 0.32, TRIM); F.block(L / 2, L, 15.05, 15.17, 0.1, TRIM);
    for (const t of pipes) F.drain(t, -drop, 15.8, JOINT, 0.1);
    ts.forEach((t, i) => { if (i % 2 === (ts.length > 1 ? 1 : 0)) { const [x, z] = at(e, t); f.dormer(x - e.n[0] * 0.15, z - e.n[1] * 0.15, ...e.n, EAVE + 0.55, 1.5, 1.35, 1.6, RED, RED, { rise: 0.12, sill: 0.15, trim: 0.3, bar: paint('#e8e4da', 0), frame: RED, bars: [1, 0] }); } });
  };
  const [n, c, w] = all;
  street(n, [...spread(0.4, n.len - 3.2, 6), n.len - 1.75], [6], -1, [n.len - 3.2]); street(c, [c.len / 2], [0], -1, []); street(w, [1.9, ...spread(3.5, w.len - 0.4, 9)], [0], 1, [3.4]);
  f.band(ring, 15.8, 16.05, 0.42, TRIM); f.band(ring, 16.05, EAVE, 0.55, WALL);
  roof(p, f, ring, 0.5, 1.25, EAVE, TOP, RED); yard(f, all, [4, 5, 6], SILL, { frame: TRIM, bar: SASH });
  for (const [x, z] of [[6, -6], [6.5, -14], [8, -24], [18, -29]]) f.chimney(x, z, TOP - 0.2, TOP + 1.3, 1.1, 0.7, brick('#b87a6c'));
}

/** Red brick between white window surrounds over a white ground floor; a round tower with a lead-grey dome on the corner. */
function domed(p, f, drop) {
  const WALL = plaster('#efe6d2'), TRIM = plaster('#e8dcc4'), JOINT = plaster('#b3a78f'), BRICK = brick('#ab8174'), SASH = wood('#453b39'), DOME = metal('#8c9ca3'), ROOF = metal('#56585a');
  const ring = [[0.4, -21.8], [-1, 0.2], [2.3, 6.2], [29.4, -1.9], [24.6, -18.3], [22, -16.3], [11.7, -12.8], [12, -17.6], [15.6, -19.5], [14.1, -25.7]], all = edges(ring), MID = 6.7, HIGH = 14.75, EAVE = 16.5, SILL = [3.35, 7.45, 11.3];
  const wall = (e, y0, y1, hex) => f.quad(hex, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]);
  const [w, , s] = all; for (const e of all) { const st = e === w || e === s; wall(e, -drop, MID, WALL); wall(e, MID, HIGH, st ? BRICK : WALL); wall(e, HIGH, EAVE, WALL); }
  const o = { frame: TRIM, bar: SASH, bars: [1, 1], fw: 0.1, out: 0.05 };
  /** The two upper windows of a bay in their plaster frames. `F` is a front, `t` the middle. */
  const upper = (F, t, w0) => {
    F.block(t, w0 + 0.75, MID + 0.1, SILL[1] + 2.45, 0.07, TRIM); F.window(t, SILL[1], w0, 2.15, { ...o, proud: 0.07 }); for (const k of [-1, 1]) F.block(t + k * (w0 / 2 + 0.26), 0.2, SILL[1] - 0.05, SILL[1] + 2.45, 0.15, WALL); F.hood(t, SILL[1] + 2.45, w0 + 0.95, WALL, 'arc', 0.32);
    F.block(t, w0 + 0.75, SILL[2] - 0.35, SILL[2] + 2.5, 0.07, TRIM); F.window(t, SILL[2], w0, 2.15, { ...o, proud: 0.07 }); for (const k of [-1, 1]) F.block(t + k * (w0 / 2 + 0.26), 0.2, SILL[2] - 0.05, SILL[2] + 2.4, 0.15, WALL); F.hood(t, SILL[2] + 2.4, w0 + 0.85, WALL, 'arc', 0.62);
  };
  const street = (e, ts, a, b, gate, doors) => { // white pilasters at a and b
    const F = front(f, e), L = e.len;
    for (const [y0, y1, d] of [[MID - 0.2, MID + 0.1, 0.16], [10.72, 10.95, 0.14], [2.75, 2.87, 0.05]]) F.block(L / 2, L, y0, y1, d, WALL);
    for (const t of [a, b]) { F.block(t, 0.95, MID, HIGH, 0.09, WALL); F.keep(t - 0.5, t + 0.5, MID, HIGH); }
    ts.forEach((t, i) => {
      upper(F, t, 1.1); F.window(t, SILL[0] + (i === gate ? 1 : 0), 1.1, i === gate ? 1.35 : 2.25, o); F.block(t, 1.4, SILL[0] - 0.14, SILL[0], 0.1, TRIM);
      const low = (width) => threshold(p, ...at(e, t), ...e.n, width);
      if (i === gate) F.window(t, low(2.3), 2.3, 2.6 - low(2.3), { ...o, glass: wood('#4a322e'), bar: wood('#3b2825'), bars: [3, 0], door: true });
      else if (doors.includes(i)) F.window(t, low(1.2), 1.2, 2.5 - low(1.2), { ...o, glass: wood('#7a5a44'), bar: wood('#634835'), bars: [0, 2], door: true });
      else F.window(t, 0.75, 1.7, 1.6, { ...o, bars: [0, 0], lit: 0.8 });
    });
    F.lines([1.2, 1.9, 3.6, 4.3, 5, 5.7], 0.045, JOINT); F.lines([7.4, 8.1, 8.8, 9.5, 10.2, 11.5, 12.2, 12.9, 13.6], 0.03, JOINT, a - 0.47, a + 0.47, 0.1);
    F.block(L / 2, L, HIGH, HIGH + 0.16, 0.12, WALL); F.brackets(15.35, 15.75, 0.5, 0.18, 0.3, TRIM);
  };
  street(w, spread(1, w.len - 0.9, 8), 0.5, w.len - 0.5, 0, [2, 6]); street(s, spread(1.7, s.len - 1, 10), 1.1, s.len - 0.5, 9, [3, 7]);
  for (const e of [w, s]) { f.block(...at(e, e.len / 2), ...e.n, e.len, 15.75, 16, 0.42, WALL); f.block(...at(e, e.len / 2), ...e.n, e.len, 16, EAVE + 0.05, 0.58, TRIM); }
  f.drain(w, w.len - 0.12, -drop, 15.6, { out: 0.12, hex: JOINT }); roof(p, f, ring, 0.05, 2, EAVE, EAVE + 0.6, ROOF); yard(f, all, [4, 5, 6, 7, 8], SILL, { frame: TRIM, bar: SASH });
  for (const [x, z] of [[4, -7], [5, -16], [14, -5], [22, -8]]) f.chimney(x, z, EAVE + 0.5, EAVE + 1.8, 1.1, 0.7, BRICK);

  // Tower.
  const cx = 2.6, cz = 2.3, R = 3.9, l = Math.hypot(w.n[0] + s.n[0], w.n[1] + s.n[1]), n = [(w.n[0] + s.n[0]) / l, (w.n[1] + s.n[1]) / l], ringOf = (r) => round(cx, cz, n, r, 16), drum = ringOf(R), out = (e) => e.n[0] * n[0] + e.n[1] * n[1];
  f.walls(drum, -drop, MID, WALL); f.walls(drum, MID, HIGH, BRICK); f.walls(drum, HIGH, EAVE + 0.1, WALL);
  for (const [y0, y1, d] of [[MID - 0.2, MID + 0.1, 0.16], [10.72, 10.95, 0.14], [HIGH, HIGH + 0.16, 0.12], [15.75, 16, 0.42], [16, 16.6, 0.58]]) f.band(drum, y0, y1, d, d === 0.58 ? TRIM : WALL);
  for (const e of edges(drum)) {
    const q = out(e), F = front(f, e); if (q < 0.1) continue;
    if (Math.abs(q - 1) < 0.01 || Math.abs(q - Math.SQRT1_2) < 0.01) { upper(F, e.len / 2, 0.98); F.window(e.len / 2, SILL[0], 1.05, 2.25, o); if (q < 0.9) F.window(e.len / 2, 0.75, 1.1, 1.6, { ...o, bars: [0, 0], lit: 0.8 }); else { const sill = threshold(p, ...at(e, e.len / 2), ...e.n, 1.1); F.window(e.len / 2, sill, 1.1, 2.53 - sill, { ...o, glass: wood('#4a322e'), bar: wood('#3b2825'), bars: [1, 2], door: true }); } }
    F.lines([1.2, 1.9, 3.6, 4.3, 5, 5.7], 0.045, JOINT); F.brackets(15.35, 15.75, 0.61, 0.18, 0.3, TRIM);
  }
  const Y = 16.6, att = ringOf(3.62); f.walls(att, Y, Y + 1.05, WALL); f.band(att, Y + 1.05, Y + 1.25, 0.12, TRIM); p.prism(ringOf(3.7), Y + 1.2, Y + 1.25, TRIM, TRIM);
  edges(att).forEach((e, i) => { // round-headed attic windows standing up in front of the dome, small posts between them
    const [mx, mz] = at(e, e.len / 2), N = [e.n[0], 0, e.n[1]], Q = (u, y, d) => [mx + e.n[1] * u + e.n[0] * d, y, mz - e.n[0] * u + e.n[1] * d];
    if (i % 2 === 0) { p.box(0.34, 0.75, 0.34, TRIM, ...Q(0, Y + 1.55, -0.2)); return; }
    const c = 0.68, K = 8, arc = Array.from({ length: K + 1 }, (_, k) => [Math.cos((k * Math.PI) / K) * c, Y + 1.75 + Math.sin((k * Math.PI) / K) * c]), d0 = 0.14;
    f.quad(TRIM, Q(-c, Y, d0), Q(c, Y, d0), Q(c, Y + 1.75, d0), Q(-c, Y + 1.75, d0), N); for (const k of [-1, 1]) f.quad(TRIM, Q(k * c, Y, d0), Q(k * c, Y + 1.75, d0), Q(k * c, Y + 1.75, -1.2), Q(k * c, Y, -1.2), [e.n[1] * k, 0, -e.n[0] * k]);
    for (let k = 0; k < K; k++) { const [a, b] = [arc[k], arc[k + 1]]; f.tri(TRIM, Q(0, Y + 1.75, d0), Q(...a, d0), Q(...b, d0), N); f.quad(DOME, Q(...a, d0 + 0.08), Q(...b, d0 + 0.08), Q(...b, -1.6), Q(...a, -1.6), [e.n[1] * a[0], 0.6, -e.n[0] * a[0]]); }
    const [wx, , wz] = Q(0, 0, d0); f.window(wx, wz, ...e.n, Y + 0.5, 0.78, 1.55, { frame: WALL, fw: 0.1, out: 0.06, bar: SASH, bars: [1, 1], arch: true, lit: 0.4, depth: 0 });
  });
  const D = [[3.3, 0], [3.35, 0.6], [3.2, 1.35], [2.75, 2.1], [2.05, 2.75], [1.2, 3.15], [0.75, 3.3], [0.85, 3.42], [0.5, 3.62], [0.32, 4], [0.16, 4.3], [0.22, 4.45], [0.06, 4.7]]; p.lathe(D, 20, DOME, cx, Y + 1.2, cz);
  for (let i = 0; i < 16; i++) { const a = Math.atan2(n[1], n[0]) + ((i + 0.5) * Math.PI) / 8, V = ([r, y]) => [cx + Math.cos(a) * r, Y + 1.2 + y, cz + Math.sin(a) * r]; for (let k = 1; k < 5; k++) p.limb(V(D[k]), V(D[k + 1]), 0.06, 0.06, DOME, 4); }
  p.limb([cx, Y + 5.8, cz], [cx, Y + 8, cz], 0.05, 0.02, IRON, 5); p.ball(0.13, IRON, cx, Y + 6.7, cz);
}

/** Grey-brown brick with dark bands, five floors over shops, iron balconies and wide dark eaves. */
function eaves(p, f, drop) {
  const WALL = brick('#cfbda6'), BAND = brick('#836a60'), FOOT = brick('#8f8379'), LIGHT = stone('#d5cab4'), SASH = wood('#4c4440'), EAVES = wood('#3f3634'), ROOF = metal('#5a5452'), DOOR = wood('#6a2f30'), PLASTER = plaster('#cdbb95');
  const ring = [[26.6, -6.8], [0.7, 0.2], [-0.9, 20.5], [13.1, 21.4], [14, 14], [16, 12], [24.1, 9.4], [27, 18.9], [27.9, 22.1], [34.8, 22.5]], all = edges(ring), B = 2.3, SILL = [2.75, 5.95, 9.2, 12.45, 15.7], EAVE = 19.2;
  f.walls(ring, -drop, B, FOOT); f.walls(ring, B, EAVE, WALL); f.band(ring, B, B + 0.14, 0.08, LIGHT); f.band(ring, 5.2, 5.34, 0.06, LIGHT); f.band(ring, 15.05, 15.17, 0.06, WALL);
  const o = { frame: LIGHT, bar: SASH, bars: [1, 1], fw: 0.13, out: 0.04 };
  const street = (e, wins, bal, arches, gate, shops, pipes) => { // wins: [t, width]
    const F = front(f, e), L = e.len;
    SILL.forEach((y, k) => wins.forEach(([t, w], i) => {
      const door = k && t > bal[0] && t < bal[1], arch = arches && door && (k === 1 || k === 2);
      if (gate?.[1] && k === 0 && Math.abs(t - gate[0]) < 1) return;
      F.window(t, door ? y - 0.55 : y, w, (door ? 0.55 : 0) + (k ? 2.05 : 1.85), { ...o, bars: [w > 1.6 ? 2 : 1, 1], arch });
      if (!door) F.block(t, w + 0.3, y - 0.14, y, 0.09, LIGHT);
      if (k) for (let u = -w / 2; u <= w / 2 + 0.01; u += w / (w > 1.6 ? 6 : 4)) f.block(...at(e, t + u), ...e.n, 0.1, y + 2.36, y + 2.5, 0.025, BAND); // dotted course over the window
    }));
    if (gate) { const y = threshold(p, ...at(e, gate[0]), ...e.n, 1.7); F.keep(gate[0] - 1.2, gate[0] + 1.2, 0, gate[1] ? 3.7 : 3); F.window(gate[0], y, 1.7, gate[1] ? 3.2 - y : 2.1, { ...o, frame: LIGHT, fw: gate[1] ? 0.4 : 0.1, out: 0.1, arch: !!gate[1], glass: DOOR, bar: DOOR, bars: [1, 3], door: true }); }
    for (const [t, w] of shops) F.window(t, 0.45, w, 1.7, { ...o, frame: SASH, fw: 0.08, bars: [w > 2 ? 1 : 0, 0], lit: 0.9 });
    F.lines([2.85, 3.3, 3.75, 4.2, 4.65], 0.17, BAND); for (const y of SILL.slice(1)) F.lines([y + 0.02, y + 1.72], 0.16, BAND); F.lines([1, 1.6], 0.03, BAND);
    F.brackets(18.35, 18.95, 0.85, 0.16, 0.75, EAVES); F.block(L / 2, L, 18.2, 18.32, 0.08, BAND);
    if (bal[1] > bal[0]) for (const y of SILL.slice(1)) balcony(f, ...at(e, (bal[0] + bal[1]) / 2), e.n, y - 0.6, (bal[1] - bal[0]) / 2, 1.1, PLASTER, IRON);
    for (const t of pipes) F.drain(t, -drop, 18.9, SASH, 0.1);
  };
  const [n, w] = all, N = n.len;
  street(n, [[N - 24.4, 1.15], [N - 21, 1.05], [N - 18.8, 0.95], [N - 16.6, 1.1], [N - 14.8, 1.1], [N - 13, 1.1], [N - 9.5, 1.15], [N - 7, 1.15], [N - 2.9, 2]], [N - 19.6, N - 12.1], true, [N - 9.6, 1], [[N - 24, 2.4], [N - 20.4, 2.4], [N - 16.6, 2.6], [N - 13, 2.4], [N - 6.4, 2.2], [N - 2.9, 2.4]], [N - 22.7, N - 5.2]);
  street(w, [[2.6, 1.95], [7, 1.15], [9.6, 1.1], [12, 1.1], [14.3, 1.1], [17.9, 1.15]], [8.6, 15.3], false, [18, 0], [[2.8, 2.5], [7.2, 2.4], [11, 2.4], [14.4, 2]], [5.3, 16.2]);
  f.band(ring, 18.95, EAVE, 0.95, EAVES); roof(p, f, ring, 1.0, 1.9, EAVE, EAVE + 1.1, ROOF); yard(f, all, [2, 3, 4, 5, 6], SILL, { frame: LIGHT, bar: SASH });
  for (const [x, z] of [[5, 8], [6, 16], [14, 3], [22, 1], [29, 8]]) f.chimney(x, z, EAVE + 0.9, EAVE + 2.3, 1.2, 0.7, WALL);
}
