// Scandinavium, 1971: a round hall under a saddle roof of cables, hung in a concrete ring on 40 round columns and four pylons,
// with ribbed sheet between them, and the white entrance building of 1991 in front. Sizes measured in the drawings printed in the
// city's heritage report of 2024 (reference only). Colours after its photos; the inside, the poster and the small parts are guesses.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, wall, beam, ROOM, UNLIT, LIT } from './facade.js';
import { posterCase, slidingDoors } from './glass-doors.js';

const SHEET = paint('#9a9ea2', 37), PLINTH = paint('#aaadae', 37), PAINTED = paint('#c4c7c8', 'ochre'), ROOF = paint('#b4b8b8', 'copper'), LEDGE = paint('#96999b', 0), DARK = paint('#33373a', 0);
const WHITE = paint('#dcdedc', 0), JOINT = paint('#a4a8a8', 0), STEEL = paint('#857c70', 0), ALU = paint('#b9bfc1', 0), SOFFIT = paint('#7c2b28', 0);

const RAD = Math.PI / 180, R = 55.6, CX = -10.8; // the hall: angle 0 = north (+x), 90 = east (+z), -90 = west, Skånegatan
const at = (deg, r) => [CX + Math.cos(deg * RAD) * r, Math.sin(deg * RAD) * r];
const v3 = (deg, r, y) => { const [x, z] = at(deg, r); return [x, y, z]; };
const swell = (deg) => { const s = Math.sin(deg * RAD) ** 2; return 10.6 * s - 3.1 * (1 - s); };
/** The saddle: 27.9 m at the east and west of the ring, 14.2 m at its north and south, 17.3 m in the middle. */
const saddle = (deg, r) => 17.3 + swell(deg) * (r / R) ** 2;

// Twelve columns to the east and to the west, eight to the north and to the south, 7.5 degrees apart, and a pylon in each gap between.
const NODES = [];
for (const [mid, n] of [[0, 8], [90, 12], [180, 8], [270, 12]]) {
  for (let i = 0; i < n; i++) NODES.push({ deg: mid + (i - (n - 1) / 2) * 7.5, side: n === 12 });
  NODES.push({ deg: mid + (n === 8 ? 37.5 : 52.5), pylon: true });
}
const RING = { half: 1.75, deep: 1.4 }; // the ring beam, lying in the slope of the roof

export function arena(p, f, drop) {
  const next = (i) => { const n = NODES[(i + 1) % NODES.length]; return i + 1 < NODES.length ? n : { ...n, deg: n.deg + 360 }; };
  /** Corner of the ring's cross-section: `out` = -1 inside, 1 outside; `low` = its underside. */
  const corner = (deg, out, low) => {
    const r = R + out * RING.half, tilt = Math.atan((2 * swell(deg)) / R);
    return v3(deg, r + (low ? RING.deep * Math.sin(tilt) : 0), saddle(deg, r) - (low ? RING.deep * Math.cos(tilt) : 0));
  };
  const under = (deg) => saddle(deg, R) - RING.deep;
  NODES.forEach((node, i) => {
    const a = node.deg, b = next(i).deg, mid = (a + b) / 2, n = [Math.cos(mid * RAD), Math.sin(mid * RAD)];
    // Ring beam and roof.
    f.quad(PAINTED, corner(a, -1), corner(b, -1), corner(b, 1), corner(a, 1), [0, 1, 0]);
    f.quad(PAINTED, corner(a, 1), corner(b, 1), corner(b, 1, true), corner(a, 1, true), [n[0], 0, n[1]]);
    f.quad(PAINTED, corner(a, -1, true), corner(b, -1, true), corner(b, 1, true), corner(a, 1, true), [0, -1, 0]);
    const rs = [0, 12, 23, 33, 42, 49, R - RING.half], skin = (deg, r) => v3(deg, r, saddle(deg, r) - 0.22);
    for (let k = 0; k + 1 < rs.length; k++) if (k) f.quad(ROOF, skin(a, rs[k]), skin(b, rs[k]), skin(b, rs[k + 1]), skin(a, rs[k + 1]), [0, 1, 0]); else f.tri(ROOF, skin(a, 0), skin(b, rs[1]), skin(a, rs[1]), [0, 1, 0]);
    f.quad(PAINTED, skin(a, R - RING.half), skin(b, R - RING.half), corner(b, -1), corner(a, -1), [-n[0], 0, -n[1]]);
    // What carries it.
    const [x, z] = at(a, R + 0.12), top = under(a) + 0.35, out = [Math.cos(a * RAD), Math.sin(a * RAD)];
    if (node.pylon) f.block(...at(a, R - 0.4), ...out, 1.7, -drop, top + 0.1, 1.75, PAINTED);
    else p.limb([x, -drop, z], [x, top, z], 0.46, 0.46, PAINTED, 12);
    // The wall between: doors and glass on the ground, sheet, a band of windows to the east and west, sheet up to the ring.
    const e = { a: at(a, R - 0.12), b: at(b, R - 0.12), n, len: 2 * R * Math.sin(((b - a) * RAD) / 2) };
    const roofline = (deg) => under(deg) + 0.5, sheet = (y0, y1) => wall(f, e, y0, y1, SHEET);
    const upper = (y0) => f.quad(SHEET, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], roofline(b), e.b[1]], [e.a[0], roofline(a), e.a[1]], [n[0], 0, n[1]]);
    if (Math.abs(((mid + 180) % 360) - 180) < 40) { upper(-drop); return; } // behind the entrance building
    const on = (u, o = 0) => { const t = 0.5 + u / e.len; return [e.a[0] + (e.b[0] - e.a[0]) * t + n[0] * o, e.a[1] + (e.b[1] - e.a[1]) * t + n[1] * o]; };
    const w = e.len - 0.9, door = Math.min(3.4, w * 0.5), bar = (u, y0, y1, wide = 0.09, d = 0.1) => f.block(...on(u), ...n, wide, y0, y1, d, STEEL), rail = (u, len, y, h = 0.08, d = 0.1) => f.block(...on(u), ...n, len, y, y + h, d, STEEL);
    wall(f, e, -drop, 0.06, C.graniteDark);
    wall(f, e, 0.06, 2.5, i % 3 ? ROOM : UNLIT);
    for (const s of [-1, 1]) {
      const len = (w - door) / 2, c = s * (door / 2 + len / 2);
      f.block(...on(c), ...n, len, -drop, 1, 0.16, PLINTH); rail(c, len, 1, 0.07, 0.18); bar(s * door / 2, 0, 2.5, 0.12, 0.14); bar(s * (w / 2 - 0.04), 1, 2.5);
      bar(s * door / 4, 0, 2.05, 0.2); // where two leaves meet
      for (const u of [0.03, 0.47]) bar(s * door * u, 0, 2.05);
    }
    rail(0, w, 2.42, 0.1, 0.13); rail(0, door, 2.02, 0.09, 0.12); rail(0, door, 0.06, 0.24); rail(0, door, 0.95, 0.09);
    f.block(...on(0), ...n, e.len, 2.5, 2.64, 0.24, LEDGE);
    if (!node.side || !next(i).side) { upper(2.64); return; }
    sheet(2.64, 5.6);
    if (mid < 180) { sheet(5.6, 7.4); upper(7.4); } else { // to the west five windows in each bay, and a round awning box over them
      f.block(...on(0), ...n, e.len, 5.5, 5.64, 0.26, LEDGE);
      wall(f, e, 5.64, 7.3, i % 4 === 1 ? LIT : ROOM);
      for (let k = 0; k <= 5; k++) f.block(...on((k / 5 - 0.5) * (w - 0.1)), ...n, 0.1, 5.64, 7.3, 0.09, ALU);
      for (const y of [5.64, 7.22]) f.block(...on(0), ...n, w, y, y + 0.08, 0.09, ALU);
      upper(7.3);
      const [ax, az] = on(-w / 2 + 0.1, 0.42), [bx, bz] = on(w / 2 - 0.1, 0.42);
      p.limb([ax, 8.05, az], [bx, 8.05, bz], 0.27, 0.27, PAINTED, 10);
      for (const s of [-1, 1]) f.block(...on(s * (w / 2 - 0.5)), ...n, 0.12, 7.6, 8.05, 0.45, ALU);
      const k = Math.round((mid - 270) / 7.5);
      for (const [bay, y] of [[1, 11.3], [4, 8.9]]) if (Math.abs(k) === bay) { f.block(...on(0.6), ...n, 1.6, y, y + 1.6, 0.22, PAINTED); f.block(...on(0.6), ...n, 1.3, y + 0.15, y + 1.45, 0.24, DARK); }
      if (k === 2) posterCase(f, ...on(0, 0.12), ...n, { w: 4.6, h: 10.5, y: 9.3, metal: DARK, seed: 4 });
    }
  });
  p.box(3, 1.3, 3, ALU, CX, 17.4, 0); // on top of the roof
  restaurant(f);
  entrance(p, f, drop);
}

/** What a rider bumps into: the hall out to the front of its columns, and the posts under the terrace of the entrance building. */
export const ARENA_SOLIDS = [
  Array.from({ length: 48 }, (_, i) => at(i * 7.5, R + 0.55)),
  ...Array.from({ length: 8 }, (_, i) => { const [x, z] = at(-40 + (69 * (i + 1)) / 15, 77.9); return [[x - 0.15, z - 0.15], [x + 0.15, z - 0.15], [x + 0.15, z + 0.15], [x - 0.15, z + 0.15]]; }),
];

/** The glazed bay along the east side, 2001: a silver box hanging out over the drive. */
function restaurant(f) {
  const N = 10, A = 36, r = R + 3, lo = 3.9, hi = 9, deg = (i) => 90 - A + (2 * A * i) / N;
  for (let i = 0; i < N; i++) {
    const a = deg(i), b = deg(i + 1), e = edges([at(a, r), at(b, r), [CX, 0]])[0];
    wall(f, e, lo, 5.3, WHITE); wall(f, e, 5.3, 8.2, i % 3 ? ROOM : LIT); wall(f, e, 8.2, hi, WHITE);
    for (const y of [lo + 0.7, 5.3, 8.2]) f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len, y, y + 0.05, 0.04, JOINT);
    for (let k = 0; k < 4; k++) f.block(e.a[0] + ((e.b[0] - e.a[0]) * k) / 4, e.a[1] + ((e.b[1] - e.a[1]) * k) / 4, ...e.n, k ? 0.08 : 0.9, 5.3, 8.2, 0.07, k ? DARK : WHITE);
    f.quad(WHITE, v3(a, R - 0.3, hi), v3(b, R - 0.3, hi), v3(b, r, hi), v3(a, r, hi), [0, 1, 0]);
    f.quad(WHITE, v3(a, R - 0.3, lo), v3(b, R - 0.3, lo), v3(b, r, lo), v3(a, r, lo), [0, -1, 0]);
  }
  for (const s of [-1, 1]) { const d = 90 + s * A, t = [Math.cos((d + 90 * s) * RAD), 0, Math.sin((d + 90 * s) * RAD)]; f.quad(WHITE, v3(d, R - 0.3, lo), v3(d, r, lo), v3(d, r, hi), v3(d, R - 0.3, hi), t); }
}

/** The entrance building of 1991 follows the hall's curve: glass on the ground, white sheet, and a glazed lantern along the roof. */
function entrance(p, f, drop) {
  const W = -40, E = 29, N = 15, r = 76, EAVE = 7.4, deg = (i) => W + ((E - W) * i) / N, mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  const lantern = (i) => i >= 3 && i < 12, terrace = (i) => i >= 1 && i < 9;
  const quad = (hex, a, b, r0, y0, r1, y1, dir = [0, 1, 0]) => f.quad(hex, v3(a, r0, y0), v3(b, r0, y0), v3(b, r1, y1), v3(a, r1, y1), dir);
  const joints = (e, ...ys) => { for (const y of ys) f.block(...mid(e), ...e.n, e.len, y, y + 0.03, 0.012, JOINT); };
  for (let i = 0; i < N; i++) {
    const a = deg(i), b = deg(i + 1), e = edges([at(a, r), at(b, r), [CX, 0]])[0], n = [e.n[0], 0, e.n[1]], q = (t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
    wall(f, e, -drop, 0.3, C.graniteDark); wall(f, e, 0.3, 2.7, i % 4 === 2 ? LIT : ROOM); wall(f, e, 2.7, 3.9, WHITE);
    for (let k = 0; k < 4; k++) f.block(...q(k / 4), ...e.n, k ? 0.1 : 0.75, 0.3, 2.7, k ? 0.08 : 0.14, WHITE);
    f.block(...mid(e), ...e.n, e.len, 0.3, 0.55, 0.12, WHITE);
    if (i >= 6 && i < 8) slidingDoors(f, p, ...mid(e), ...e.n, { sets: 1, metal: STEEL, canopy: 0, out: 0.2, y: 0.06 });
    // Upstairs: glass from floor to ceiling behind the terrace, single windows in the white wall elsewhere.
    if (terrace(i)) {
      wall(f, e, 3.9, 5.9, i % 3 ? ROOM : LIT); for (let k = 0; k < 5; k++) f.block(...q(k / 5), ...e.n, k ? 0.07 : 0.2, 3.9, 5.9, 0.07, k ? DARK : WHITE); wall(f, e, 5.9, EAVE, WHITE); joints(e, 5.9, 6.7);
      quad(JOINT, a, b, r, 3.3, r + 2.6, 3.3); quad(SOFFIT, a, b, r, 3.02, r + 2.6, 3.02, [0, -1, 0]); quad(SOFFIT, a, b, r + 2.6, 3.02, r + 2.6, 3.3, n);
      const A = v3(a, r + 2.52, 4.35), B = v3(b, r + 2.52, 4.35); beam(p, A, B, 0.07, ALU); beam(p, [A[0], 3.45, A[2]], [B[0], 3.45, B[2]], 0.04, ALU);
      for (let k = 0; k < 12; k++) { const t = k / 12, x = A[0] + (B[0] - A[0]) * t, z = A[2] + (B[2] - A[2]) * t; f.block(x, z, ...e.n, k % 4 ? 0.02 : 0.06, 3.3, 4.35, k % 4 ? 0.02 : 0.06, ALU); }
      const [cx, cz] = at(a, r + 1.9); p.limb([cx, -drop, cz], [cx, 3.05, cz], 0.13, 0.13, WHITE, 8);
    } else {
      wall(f, e, 3.9, EAVE, WHITE); joints(e, 3.9, 5.55, 6.5);
      for (const t of [0.2, 0.5, 0.8]) { const [x, z] = q(t); f.block(x, z, ...e.n, 1.15, 3.95, 5.5, 0.05, ALU); f.block(x, z, ...e.n, 1, 4.03, 5.42, 0.06, t === 0.5 ? LIT : UNLIT); }
      for (const t of [0.35, 0.65]) f.block(...q(t), ...e.n, 0.03, 2.7, EAVE, 0.012, JOINT);
    }
    f.block(...q(0), ...e.n, 0.03, 5.9, EAVE, 0.012, JOINT);
    // Roofs: up from the eaves to the lantern, whose glass leans out at the front and falls away behind; sheet up to the hall.
    quad(WHITE, a, b, r + 0.15, EAVE, r + 0.15, EAVE - 0.3, n); quad(ROOF, a, b, r + 0.15, EAVE, 70.8, 9.1);
    if (!lantern(i)) { quad(ROOF, a, b, 70.8, 9.1, R, 11.4); continue; }
    quad(LIT, a, b, 70.8, 9.1, 71.3, 12, n); quad(UNLIT, a, b, 71.3, 12, 62, 9.6); quad(ROOF, a, b, 62, 9.6, R, 11.6);
    for (let k = 0; k < 4; k++) {
      const d = a + ((b - a) * k) / 4, foot = v3(d, 70.85, 9.1), tip = v3(d, 71.4, 12.05), w = k ? 0.09 : 0.16;
      beam(p, foot, tip, w, WHITE); beam(p, tip, v3(d, 62, 9.68), w, WHITE);
    }
    for (const [ra, y] of [[70.85, 9.12], [71.12, 10.5], [71.4, 12.05], [66.7, 10.88]]) beam(p, v3(a, ra, y), v3(b, ra, y), 0.1, WHITE);
  }
  for (const [i, s] of [[3, -1], [12, 1]]) { // the lantern's glazed ends, down to the sheet beside them
    const d = deg(i), t = [Math.cos((d + 90 * s) * RAD), 0, Math.sin((d + 90 * s) * RAD)];
    f.tri(LIT, v3(d, 70.8, 9.1), v3(d, 71.3, 12), v3(d, 62, 9.6), t); f.tri(WHITE, v3(d, 70.8, 9.1), v3(d, 62, 9.6), v3(d, R, 11.4), [-t[0], 0, -t[2]]); f.tri(WHITE, v3(d, 62, 9.6), v3(d, 70.8, 9.1), v3(d, R, 11.4), t);
  }
  for (const [d, s] of [[W, -1], [E, 1]]) { // gables
    const t = [Math.cos((d + 90 * s) * RAD), 0, Math.sin((d + 90 * s) * RAD)], [a, b] = [at(d, R - 0.5), at(d, r)], len = r - R + 0.5, n = [t[0], t[2]];
    f.quad(WHITE, v3(d, R - 0.5, -drop), v3(d, r, -drop), v3(d, r, EAVE), v3(d, R - 0.5, EAVE), t); f.quad(WHITE, v3(d, R - 0.5, EAVE), v3(d, r, EAVE), v3(d, 70.8, 9.1), v3(d, R - 0.5, 11.4), t);
    for (let k = 0; k < 7; k++) { const u = (k + 0.7) / 7.4, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; for (const [y0, y1] of [[0.7, 2.5], [3.95, 5.5]]) { f.block(x, z, ...n, 1.7, y0, y1, 0.05, ALU); f.block(x, z, ...n, 1.5, y0 + 0.1, y1 - 0.1, 0.06, k % 3 ? UNLIT : ROOM); } }
    for (const y of [2.7, 3.7, 5.9, 6.7]) f.block((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ...n, len, y, y + 0.03, 0.012, JOINT);
  }
}
