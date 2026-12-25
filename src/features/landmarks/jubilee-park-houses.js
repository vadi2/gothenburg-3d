// The two houses by the harbour pool in Frihamnen: long, bent, each under two saddle roofs side by side with a valley between them.
// Outlines and heights from the city's base map; shingles, sheet roofs, small windows and the hatch in the south from photos of 2023 (goteborg.com), used for reference only.
// Where the flush doors sit on the long sides is a guess, except the one towards the pool.
import { paint } from '../../core/landmark-kit.js';
import { along, DOWN, field, ledge, range, UP } from './boards.js';
import { edges } from './facade.js';

const SHINGLE = paint('#a2a19f', 0), GAP = paint('#8a8987', 0), SEAMED = paint('#98a6b1', 0), SEAM = paint('#c6ced3', 0), EDGE = paint('#dfe3e2', 0), DOOR = paint('#8f8d8a', 0), JOINT = paint('#54534e', 0), HATCH = paint('#22282b', 0), SCREEN = paint('#b3b7b8', 0), FOOT = paint('#8b8b86', 'step');
const E = -609, N = 1086, PITCH = 0.7, OVER = 0.2, LIFT = 0.1;
// Cross sections from south to north: west wall, east wall (metres east and north of the square), height of the eaves.
const SOUTH = [[[-616.7, 1063], [-611.5, 1063.9], 2.5], [[-619.9, 1074.1], [-612, 1074.3], 3.1], [[-618.4, 1080.8], [-611.4, 1077.1], 3.1], [[-613.8, 1085.7], [-608.7, 1082], 2.9]];
const NORTH = [[[-614.1, 1089.7], [-609.1, 1087.1], 2.9], [[-610.4, 1098.7], [-602.9, 1097.3], 3.1], [[-610.3, 1108.6], [-604.7, 1109], 2.7]];
const local = ([e, n]) => [e - E, N - n];
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
const away = (a, b, d) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + ((a[0] - b[0]) * d) / l, a[1] + ((a[1] - b[1]) * d) / l]; };
const ringOf = (house) => [...house.map((s) => local(s[1])), ...house.map((s) => local(s[0])).reverse()];
/** Middle, radius and the way (a tenth of a turn each) to the opening of the round screens. */
const SHOWERS = [[-602.6, 1105.9, 1.6, 0], [-616.2, 1084.4, 1.7, 6]].map(([e, n, r, gate]) => [...local([e, n]), r, gate]);
const round = ([x, z, r], i) => [x + r * Math.cos((i * Math.PI) / 10), z + r * Math.sin((i * Math.PI) / 10)];

export default [
  { name: 'Frihamnen, park houses', at: [-615.1, -1078.6], also: [[-606.1, -1101.9]], gone: [[-606.6, -1084.3]], origin: [E, -N], heading: 0, door: [0, 2], gates: false,
    solids: [ringOf(SOUTH), ringOf(NORTH), ...SHOWERS.map((s) => range(10).map((i) => round(s, i * 2)))], fine: true, build },
];

function build(p, f) {
  house(f, SOUTH, { hatch: true });
  house(f, NORTH, {});
  box(f, ...local([-607.8, 1093.3]), 0.5, 3.7, 5.1, EDGE);
  box(f, ...local([-609.2, 1095]), 0.25, 3.7, 4.9, JOINT);
  for (const s of SHOWERS) shower(f, s);
}

function house(f, sections, { hatch }) {
  const last = sections.length - 1;
  // Five lines along the house: eaves, ridge, valley, ridge, eaves.
  const lines = sections.map(([w, e, eave]) => {
    const a = local(w), b = local(e), quarter = Math.hypot(a[0] - b[0], a[1] - b[1]) / 4;
    return range(5).map((k) => { const [x, z] = mix(a, b, k / 4); return [x, eave + (k % 2) * quarter * PITCH, z]; });
  });
  const wall = edges(ringOf(sections)), sides = wall.filter((_, i) => i !== last && i !== 2 * last + 1), ends = [[0, wall[2 * last + 1]], [last, wall[last]]];
  const eaveAt = ([x, z]) => lines.flatMap((l) => [l[0], l[4]]).find((q) => Math.hypot(q[0] - x, q[2] - z) < 0.01)[1];
  for (const e of sides) {
    f.quad(SHINGLE, [e.a[0], -0.3, e.a[1]], [e.b[0], -0.3, e.b[1]], [e.b[0], eaveAt(e.b), e.b[1]], [e.a[0], eaveAt(e.a), e.a[1]], [e.n[0], 0, e.n[1]]);
    shingles(f, along(e), [[0, 0.16], [e.len, 0.16], [e.len, eaveAt(e.b)], [0, eaveAt(e.a)]]);
  }
  f.band(ringOf(sections), -0.3, 0.16, 0.05, FOOT);
  for (const [i, e] of ends) {
    const out = [e.n[0], 0, e.n[1]], l = lines[i];
    for (let k = 0; k < 4; k++) f.quad(SHINGLE, [l[k][0], -0.3, l[k][2]], [l[k + 1][0], -0.3, l[k + 1][2]], l[k + 1], l[k], out);
    const P = along(e), open = hatch && i === 0;
    // On the south end the west one of the two gables has the wide hatch of the kiosk.
    for (const t of [e.len * 0.27, e.len * 0.73]) {
      const [x, , z] = P(t, 0);
      if (open && t < e.len / 2) { f.window(x, z, ...e.n, 0.95, 1.9, 1.25, { glass: HATCH, frame: EDGE, fw: 0.07, out: 0.04, bars: [0, 0], depth: 0.35 }); ledge(f, P, EDGE, t - 1.05, t + 1.05, 0.8, 0.86, 0.35); } else f.window(x, z, ...e.n, 1.5, 0.62, 0.72, { frame: DOOR, fw: 0.06, out: 0.04, bars: [0, 0], depth: 0.12 });
    }
    const holes = f.holes(e).map(([t, w, sill, h]) => [[t - w / 2, sill], [t + w / 2, sill], [t + w / 2, sill + h], [t - w / 2, sill + h]]);
    for (let k = 0; k < 4; k++) { // which way round the wall runs differs between the two ends
      const c = [l[k], l[k + 1]].map((q) => [Math.hypot(q[0] - e.a[0], q[2] - e.a[1]), q[1]]).sort((a, b) => a[0] - b[0]);
      shingles(f, P, [[c[0][0], 0.16], [c[1][0], 0.16], c[1], c[0]], holes);
    }
    f.drain(e, e.len / 2, 0, l[2][1] + 0.1, { hex: EDGE, out: 0.06 });
  }
  const screened = (e) => SHOWERS.some(([x, z]) => Math.hypot((e.a[0] + e.b[0]) / 2 - x, (e.a[1] + e.b[1]) / 2 - z) < 2.5); // no door behind a shower
  for (const e of sides) if (e.len > 6.5 && !screened(e)) for (const t of e.len > 10 ? [0.3, 0.62] : [0.5]) door(f, along(e), e.len * t);
  roof(f, lines);
}

/** The part of the line u = c + s * v that lies in a convex polygon of (u, v) points in counter-clockwise order, as [v0, v1]. */
function within(c, s, ring) {
  let v0 = -Infinity, v1 = Infinity;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], du = b[0] - a[0], dv = b[1] - a[1], k = du - dv * s, m = dv * (c - a[0]) + du * a[1]; // inside: k * v >= m
    if (k > 1e-9) v0 = Math.max(v0, m / k); else if (k < -1e-9) v1 = Math.min(v1, m / k); else if (m > 0) v1 = -Infinity;
  });
  return [v0, v1];
}

/** Diamond shingles of grey sheet: the seams between them, slanting both ways, left out over the windows. */
function shingles(f, P, ring, holes = []) {
  const w = 0.009, us = ring.map((q) => q[0]), top = Math.max(...ring.map((q) => q[1])), lo = Math.min(...us), hi = Math.max(...us);
  for (const s of [-0.6, 0.6]) for (let c = Math.ceil((lo - (s > 0 ? top * s : 0)) / 0.3) * 0.3; c < hi + (s < 0 ? -top * s : 0); c += 0.3) {
    let runs = [within(c, s, ring)];
    for (const h of holes) { const [a, b] = within(c, s, h); if (b > a) runs = runs.flatMap(([v0, v1]) => [[v0, Math.min(v1, a)], [Math.max(v0, b), v1]]); }
    for (const [v0, v1] of runs) if (v1 - v0 > 0.05) f.fine.quad(GAP, P(c + s * v0 - w, v0, 0.004), P(c + s * v0 + w, v0, 0.004), P(c + s * v1 + w, v1, 0.004), P(c + s * v1 - w, v1, 0.004), P.n);
  }
}

function door(f, P, t) {
  field(f, P, JOINT, t - 0.52, t + 0.52, 0.16, 2.2, 0.02);
  field(f, P, DOOR, t - 0.48, t + 0.48, 0.18, 2.16, 0.035);
  ledge(f, P, EDGE, t + 0.34, t + 0.38, 0.95, 1.2, 0.08, 0.035);
}

/** Sheet with standing seams on both saddles, a pale edge all round and a boarded underside. */
function roof(f, lines) {
  const last = lines.length - 1, xz = (q) => [q[0], q[2]];
  const lip = lines.map((l, i) => {
    const near = i === 0 ? lines[1] : i === last ? lines[last - 1] : null;
    return l.map((q, k) => {
      let at = near ? away(xz(q), xz(near[k]), OVER) : xz(q), y = q[1] + LIFT;
      if (k === 0 || k === 4) { const m = l[2], d = [q[0] - m[0], q[2] - m[2]], s = Math.hypot(...d); at = [at[0] + (d[0] / s) * OVER, at[1] + (d[1] / s) * OVER]; y -= OVER * PITCH; }
      return [at[0], y, at[1]];
    });
  });
  const low = (q) => [q[0], q[1] - 0.2, q[2]];
  for (let i = 0; i < last; i++) for (let k = 0; k < 4; k++) {
    const [a, b, c, d] = [lip[i][k], lip[i + 1][k], lip[i + 1][k + 1], lip[i][k + 1]];
    f.quad(SEAMED, a, b, c, d, UP);
    const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.6), w = 0.02 / n;
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, up = (q) => [q[0], q[1] + 0.035, q[2]];
      f.fine.quad(SEAM, up(mix(a, b, t - w)), up(mix(a, b, t + w)), up(mix(d, c, t + w)), up(mix(d, c, t - w)), UP);
    }
  }
  for (let i = 0; i < last; i++) for (const [k, m] of [[0, 1], [4, 3]]) {
    const a = lip[i][k], b = lip[i + 1][k], out = [a[0] - lip[i][m][0], 0, a[2] - lip[i][m][2]];
    f.quad(EDGE, low(a), low(b), b, a, out);
    const wa = lines[i][k], wb = lines[i + 1][k];
    f.quad(EDGE, low(a), low(b), [wb[0], low(b)[1], wb[2]], [wa[0], low(a)[1], wa[2]], DOWN);
  }
  for (const [i, j] of [[0, 1], [last, last - 1]]) for (let k = 0; k < 4; k++) {
    const a = lip[i][k], b = lip[i][k + 1], out = [a[0] - lip[j][k][0], 0, a[2] - lip[j][k][2]], wa = lines[i][k], wb = lines[i][k + 1];
    f.quad(EDGE, low(a), low(b), b, a, out);
    f.quad(EDGE, low(a), low(b), [wb[0], low(b)[1], wb[2]], [wa[0], low(a)[1], wa[2]], DOWN);
  }
}

function box(f, x, z, r, y0, y1, hex) {
  const ring = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
  f.walls(ring, y0, y1, hex); f.quad(hex, ...ring.map(([a, b]) => [a, y1, b]), UP);
}

/** A round screen of grey sheet round the open-air showers, open on one side. */
function shower(f, [x, z, r, gate]) {
  const at = (q, i, y) => { const [a, b] = round([x, z, q], i); return [a, y, b]; }, inn = r - 0.08, first = gate * 2 + 1, last = first + 18;
  for (let i = first; i < last; i++) {
    const [c, , s] = at(1, i + 0.5, 0), out = [c - x, 0, s - z];
    f.quad(SCREEN, at(r, i, 0.12), at(r, i + 1, 0.12), at(r, i + 1, 2.1), at(r, i, 2.1), out);
    f.quad(SCREEN, at(inn, i, 0.12), at(inn, i + 1, 0.12), at(inn, i + 1, 2.1), at(inn, i, 2.1), out.map((v) => -v));
    f.quad(EDGE, at(r, i, 2.1), at(r, i + 1, 2.1), at(inn, i + 1, 2.1), at(inn, i, 2.1), UP);
  }
  for (const [i, way] of [[first, -1], [last, 1]]) { const [c, , s] = at(1, i, 0); f.quad(EDGE, at(r, i, 0.12), at(inn, i, 0.12), at(inn, i, 2.1), at(r, i, 2.1), [-(s - z) * way, 0, (c - x) * way]); }
}
