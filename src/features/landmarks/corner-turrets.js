// Corner houses along Järntorget's west side and Linnégatan: the long white house of 1861, the brown brick house with the cut-off corner, the
// plastered one under a pale sheet roof beside it, and the one with a round tower on Första Långgatan. The one with the onion dome is in linneaborg.js, the one with the spire in linnegatan-9.js.
// Plans follow the map outlines, simplified in the yards. Fronts, colours and turrets are read off street photographs in the city's planning papers
// of 2012, heights scaled in them. The plastered house is known from one strip of a photograph and from the air, so its rows of windows are guesses,
// as are all yards and the parts of long fronts that no picture shows. Names and signs are left out.
import { paint } from '../../core/landmark-kit.js';
import { edges } from './facade.js';
import { front, roof, spread, yard } from './haga-corners.js';
import { corbels } from './masonry.js';
import { at, balcony, round } from './school-jarntorget.js';

const plaster = (h) => paint(h, 'ochre'), brick = (h) => paint(h, 'brick'), sheet = (h) => paint(h, 'copper'), granite = (h) => paint(h, 'granite'), wood = (h) => paint(h, 'wood'), flat = (h) => paint(h, 0);
const RED = sheet('#8f5a53'), TILE = sheet('#9a6152'), LEAD = sheet('#6f7376'), PALE = sheet('#a9adae'), IRON = flat('#2b2e30'), DARK = flat('#17181a'), GREEN = flat('#29443a'), ORANGE = flat('#9a4128'), NAVY = flat('#2a3048'), CHIMNEY = brick('#93695d');
const OAK = wood('#62452f'), BROWN = wood('#4a3a33');

const W = [-882.4, 851.6], B = [-884, 865], T = [-1045, 821]; // origins; every frame has the map's axes
const from = ([x, z], ring) => ring.map(([a, b]) => [a - x, b - z]);
export default [
  { name: 'Järntorget, white house of 1861', at: [-887, 835], also: [[-905, 799]], origin: W, heading: 0, door: [0, 0], build: white },
  { name: 'Järntorget, brown brick corner house', at: [-893, 885], origin: B, heading: 0, door: [0, -1], build: brown },
  { name: 'Första Långgatan, corner house with the round tower', at: [-1036, 822], origin: T, heading: 0, door: [-2.4, -0.4], build: tower },
];

/** Point at `u` along a wall, `y` up and `d` out of it; (x, z) = the wall point, n = its normal. */
export const onto = (x, z, n) => (u, y, d = 0) => [x + n[1] * u + n[0] * d, y, z - n[0] * u + n[1] * d];
/** Awning over a wall point: sloping canvas with a short front flap, or a quarter round (`drum`). */
export function awning(f, [x, z], n, w, y0, y1, out, hex, drum = false) {
  const P = onto(x, z, n), h = w / 2, a = [n[0], 0, n[1]], k = drum ? 5 : 1, C = Array.from({ length: k + 1 }, (_, i) => (drum ? [0.05 + out * Math.sin((i / k) * Math.PI * 0.5), y0 + (y1 - y0) * Math.cos((i / k) * Math.PI * 0.5)] : [i ? out : 0.05, i ? y0 : y1]));
  for (let i = 0; i < k; i++) { const [[d0, v0], [d1, v1]] = [C[i], C[i + 1]]; for (const [q, e] of [[[n[0], 0.8, n[1]], 0], [[-n[0], -0.8, -n[1]], -0.03]]) f.quad(hex, P(-h, v0 + e, d0), P(h, v0 + e, d0), P(h, v1 + e, d1), P(-h, v1 + e, d1), q); for (const s of [-1, 1]) for (const q of [1, -1]) f.tri(hex, P(s * h, v0, d0), P(s * h, v1, d1), P(s * h, y0, 0.05), [n[1] * s * q, 0, -n[0] * s * q]); }
  const e = C[k][0]; for (const [d, q] of [[e, a], [e - 0.03, a.map((v) => -v)]]) f.quad(hex, P(-h, y0 - 0.2, d), P(h, y0 - 0.2, d), P(h, y0, d), P(-h, y0, d), q);
}
/** Middle of a chamfered corner and the direction it looks in. */
const nose = (e) => [at(e, e.len / 2), e.n];
/** Direction out of the corner between two fronts, and `back` metres in from where their lines meet. */
export function corner(a, b, back) {
  const l = Math.hypot(a.n[0] + b.n[0], a.n[1] + b.n[1]), n = [(a.n[0] + b.n[0]) / l, (a.n[1] + b.n[1]) / l], c = a.n[0] * b.n[1] - a.n[1] * b.n[0], da = a.a[0] * a.n[0] + a.a[1] * a.n[1], db = b.a[0] * b.n[0] + b.a[1] * b.n[1];
  return { n, x: (da * b.n[1] - db * a.n[1]) / c - n[0] * back, z: (a.n[0] * db - b.n[0] * da) / c - n[1] * back };
}
/** The turret shapes: rings of `sides` round a centre, their outward faces, and a stack of flaring rings [radius, height]. */
export const around = (p, { x, z, n }, sides) => {
  const ring = (r) => round(x, z, n, r, sides);
  return { ring, faces(r, least, fn) { for (const e of edges(ring(r))) { const q = e.n[0] * n[0] + e.n[1] * n[1]; if (q > least) fn(e, q, at(e, e.len / 2)); } }, stack(list, hex) { for (let i = 0; i + 1 < list.length; i++) p.walls(ring(list[i][0]), list[i][1], list[i + 1][1], hex, ring(list[i + 1][0])); } };
};
/** Street level that follows a slope: shop window from the footway to `top` where there is room for one, less where the ground rises. */
export function shop(p, F, t, w, top, o, foot = 0.5) {
  const g = p.ground(...at(F.e, t)), y = Math.max(foot, g + 0.45);
  if (top - y > 0.55) F.window(t, y, top - y < 1.2 ? Math.min(w, 1.1) : w, top - y, { bars: [w > 1.6 ? 1 : 0, 0], lit: 0.85, fw: 0.09, ...o, shop: top - y > 1.5 });
}
const cellar = (p, F, t, top, o) => { const g = p.ground(...at(F.e, t)), y = Math.max(0.5, g + 0.3); if (top - y > 0.35) F.window(t, y, 0.8, Math.min(0.6, top - y), { fw: 0.05, out: 0.02, bars: [0, 0], glass: IRON, door: false, ...o }); };

/** The white house: three floors over a high base, paired windows and iron balconies at its corners, a cornice on big brackets. */
function white(p, f, drop) {
  const WALL = plaster('#e6e5e1'), TRIM = plaster('#dcdad5'), FOOT = plaster('#c9c7c2'), SASH = flat('#3d3a38'), JOINT = plaster('#a8a297');
  const ring = from(W, [[-880.4, 851.2], [-891.7, 791.3], [-921.7, 796.9], [-919.3, 808.5], [-904.2, 805.5], [-899.4, 817], [-917.1, 820.8], [-915.1, 830.7], [-897.2, 827.4], [-895.1, 839.1], [-896.9, 842.4], [-912.2, 845.3], [-910.2, 856.8]]), all = edges(ring), [E, N] = all, S = all[12], BASE = 1.75, EAVE = 14.4, SILL = [2.25, 6.1, 9.75];
  const o = { frame: TRIM, bar: SASH, bars: [1, 2], fw: 0.13, out: 0.05, depth: 0.22, lit: 0.4 };
  f.walls(ring, -drop, BASE, FOOT); f.walls(ring, BASE, EAVE, WALL);
  f.band(ring, BASE, BASE + 0.14, 0.07, TRIM); f.band(ring, 4.98, 5.12, 0.1, TRIM); f.band(ring, 5.12, 5.34, 0.24, WALL); f.band(ring, 9.15, 9.28, 0.08, TRIM); f.band(ring, 9.28, 9.45, 0.18, WALL); f.band(ring, 12.55, 12.72, 0.12, TRIM);
  const street = (e, singles, pairs, doors, shops) => {
    const F = front(f, e), L = e.len;
    const column = (t, bal) => {
      if (shops) shop(p, F, t, 1.85, 3.75, { frame: TRIM, bar: SASH, fw: 0.1 }, -0.5); else if (!doors.some((d) => Math.abs(d - t) < 1.4)) { F.window(t, SILL[0], 1.16, 2.35, o); cellar(p, F, t, 1.4, { frame: FOOT }); }
      for (const k of [1, 2]) { const y = SILL[k], h = k === 1 ? 2.2 : 2; F.window(t, bal ? y - 0.55 : y, 1.08, bal ? h + 0.55 : h, { ...o, bars: [1, bal ? 3 : 2] }); if (!bal) F.block(t, 1.42, y - 0.14, y, 0.12, TRIM); }
    };
    singles.forEach((t) => { column(t, false); F.block(t, 1.46, 8.42, 8.56, 0.14, TRIM); F.hood(t, 11.92, 1.5, TRIM, 'arc', 0.24); });
    for (const t of pairs) {
      for (const s of [-0.98, 0.98]) { column(t + s, e === E); if (e !== E) F.block(t + s, 1.46, 8.42, 8.56, 0.14, TRIM); }
      F.block(t, 3.5, 11.92, 12.08, 0.14, TRIM);
      if (e === E) for (const y of [SILL[1], SILL[2]]) balcony(f, ...at(e, t), e.n, y - 0.58, 1.95, 1.15, TRIM, IRON);
    }
    for (const t of doors) { const y = Math.max(-0.1, p.ground(...at(e, t)) + 0.05); F.window(t, y, 1.9, 4.3 - y, { ...o, arch: true, frame: TRIM, fw: 0.22, out: 0.12, glass: OAK, bar: OAK, bars: [1, 3], door: true }); F.block(t, 0.34, 4.25, 4.75, 0.2, TRIM); F.block(t, 2.4, -drop, y, 0.35, FOOT); }
    if (!shops) F.lines([2.6, 3.2, 3.8, 4.4], 0.035, JOINT); F.lines([0.9], 0.03, JOINT);
    F.brackets(13.3, 13.95, 0.62, 0.22, 0.72, TRIM); for (let t = 2.4; t < L; t += 2.9) f.window(...at(e, t), ...e.n, 12.92, 0.34, 0.3, { frame: TRIM, fw: 0.05, out: 0.02, bars: [0, 0], glass: DARK, door: false, depth: 0.1 });
    for (const t of [0.3, L / 2 + 1.5, L - 0.3]) F.drain(t, -drop, 13.2, JOINT, 0.24);
  };
  street(E, spread(4.6, E.len - 4.6, 18), [2.35, E.len - 2.35], [2.35, spread(4.6, E.len - 4.6, 18)[8]], false);
  street(N, spread(4.4, N.len - 0.6, 9), [2.35], [], true); street(S, spread(0.5, S.len - 4.3, 9), [S.len - 2.3], [], false);
  f.band(ring, 13.95, 14.12, 0.82, TRIM); f.band(ring, 14.12, EAVE, 0.94, TILE);
  roof(p, f, ring, 0.96, 3.9, EAVE - 0.02, 16.5, TILE); yard(f, all, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], SILL, { ...o, bars: [1, 1] });
  for (const [x, z] of [[-889, 844], [-890, 830], [-892, 818], [-894, 803], [-906, 799], [-904, 849], [-907, 825]]) f.chimney(x - W[0], z - W[1], 15.8, 18, 1.2, 0.8, CHIMNEY);
}

/** Two houses on one plot of the map: brown brick with the cut-off corner at Andra Långgatan, and up the slope a plastered house of four floors. */
function brown(p, f, drop) {
  const WALL = brick('#918c7f'), TRIM = brick('#827c70'), SASH = flat('#353a42'), FOOT = granite('#7f7a74'), SHOPS = flat('#3a332e');
  const ring = from(B, [[-892.2, 898.85], [-882.2, 866.3], [-884.9, 863.8], [-912.3, 868.7], [-910.1, 880], [-901.1, 878.4], [-898.7, 880.9], [-903.1, 895.5]]), all = edges(ring), [E, C, N] = all, EAVE = 12.3, SILL = [5.5, 9], [mid, n] = nose(C);
  const o = { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.05, out: 0.015, depth: 0.24, arch: 0.12, lit: 0.4 };
  f.walls(ring, -drop, 0.5, FOOT); f.walls(ring, 0.5, EAVE, WALL); f.band(ring, 4.15, 4.3, 0.1, TRIM); f.band(ring, 4.3, 4.62, 0.22, TRIM); f.band(ring, 11.1, 11.22, 0.07, TRIM);
  const upper = (F, t, w = 1) => SILL.forEach((y, k) => { const h = k ? 1.9 : 2.1; F.window(t, y, w, h, o); F.block(t, w + 0.34, y - 0.14, y, 0.12, TRIM); F.block(t, w + 0.24, y + h + 0.04, y + h + 0.24, 0.05, TRIM); F.block(t, 0.24, y + h, y + h + 0.38, 0.09, TRIM); });
  for (const [e, ts, end] of [[E, spread(0.4, E.len - 0.6, 12), E.len], [N, spread(0.6, N.len - 0.3, 10), 0]]) {
    const F = front(f, e), d = Math.abs(end - 3.45);
    ts.forEach((t, i) => {
      upper(F, t); const k = e === E ? 11 - i : i; // counted from the corner
      if (k === 4 || k === 8) { const y = p.ground(...at(e, t)) + 0.08; if (y < 1.4) { F.window(t, y, 1.15, 3.6 - y, { ...o, arch: false, glass: BROWN, bar: BROWN, bars: [1, 2], door: true }); return; } }
      shop(p, F, t, e === E ? 1.95 : 2, 3.7, { ...o, arch: false, frame: SHOPS, bar: SHOPS });
      if (!k) awning(f, at(e, t), e.n, 2.4, 2.95, 3.75, 1.15, GREEN); if (e === N && k > 1 && k < 6) awning(f, at(e, t), e.n, 2.1, 2.75, 3.85, 0.95, ORANGE, true);
    });
    F.block(d, 0.7, 4.62, 11.1, 0.07, WALL); F.drain(d, -drop, 11.6, SASH, 0.12); corbels(f, e, 11.25, TRIM, { pitch: 0.42, w: 0.2, h: 0.62, d: 0.34 });
  }
  { const F = front(f, C), t = C.len / 2; F.window(t, 9, 1, 1.9, o); F.block(t, 1.34, 8.86, 9, 0.12, TRIM); F.window(t, 5.15, 1.8, 2.15, { ...o, arch: false, bars: [0, 0], fw: 0.1 }); F.block(t, 2.3, 3.35, 3.95, 0.08, GREEN); F.window(t, 0.12, 1.3, 2.9, { ...o, arch: false, glass: BROWN, bar: BROWN, bars: [1, 1], door: true, depth: 0.4 }); f.block(...mid, ...n, 1.6, -drop, 0.1, 0.35, FOOT); corbels(f, C, 11.25, TRIM, { pitch: 0.42, w: 0.2, h: 0.62, d: 0.34 }); }
  f.band(ring, 11.86, 12.08, 0.44, TRIM); f.band(ring, 12.08, EAVE, 0.56, SASH);
  roof(p, f, ring, 0.58, 4.1, EAVE - 0.02, 14.9, TILE); yard(f, all, [3, 4, 5, 6], [1.4, ...SILL], o);
  for (const [i, y] of [[2, 13], [4, 13], [7, 13], [9, 13]]) { const [x, z] = at(E, 1.5 + i * 3.1); f.dormer(x - E.n[0] * 1.2, z - E.n[1] * 1.2, ...E.n, y - 0.1, 1.5, 1.05, 1.6, TILE, TILE, { ...o, arch: false, rise: 0.1, sill: 0.15, trim: 0.3 }); }
  for (const [x, z] of [[-889, 868], [-893, 879], [-903, 871.5], [-896.5, 893]]) f.chimney(x - B[0], z - B[1], 14, 16.4, 1.1, 0.8, CHIMNEY);

  // The plastered house: rusticated blocks at its corners, windows in heavy frames, a pale sheet mansard and a many-sided dome over the round corner.
  const Y = p.ground(-17.8, 65), CREAM = plaster('#cfc4ac'), LIGHT = plaster('#d6ccb8'), RUB = granite('#7d7771'), MARK = plaster('#a3987f'), top = Y + 13.8;
  const r2 = from(B, [[-919.8, 931.4], [-902.6, 928.2], [-900.8, 926.6], [-892.2, 898.85], [-903.1, 895.5], [-907.4, 894.9], [-911.7, 916.5], [-922.4, 918.5]]), a2 = edges(r2), [S2, , E2] = a2, SILLS = [2.7, 6.65, 10.2].map((v) => v + Y);
  const q = { frame: LIGHT, bar: BROWN, bars: [1, 1], fw: 0.17, out: 0.08, depth: 0.22, lit: 0.4 };
  f.walls(r2, -drop, Y + 2.05, RUB); f.walls(r2, Y + 2.05, top, CREAM); for (const [y0, y1, d] of [[2.05, 2.25, 0.09], [5.65, 5.8, 0.12], [5.8, 6.05, 0.26], [9.3, 9.42, 0.1], [9.42, 9.6, 0.2], [12.75, 12.9, 0.1]]) f.band(r2, Y + y0, Y + y1, d, LIGHT);
  for (const [e, ts, gate] of [[S2, spread(0.9, S2.len - 1.6, 6), 1], [E2, spread(1.8, E2.len - 0.8, 10), 6]]) {
    const F = front(f, e), L = e.len, g = (t) => p.ground(...at(e, t));
    ts.forEach((t, i) => {
      if (i === gate) { const y = g(t) + 0.08; F.window(t, y, 1.7, Y + 4.6 - y, { ...q, arch: true, fw: 0.26, out: 0.14, glass: OAK, bar: OAK, bars: [1, 3], door: true }); for (const s of [-1.2, 1.2]) F.block(t + s, 0.28, Y + 4.7, Y + 5.5, 0.4, LIGHT); F.block(t, 2.9, Y + 5.5, Y + 5.66, 0.5, LIGHT); }
      else { F.window(t, SILLS[0], 1.2, 2.2, q); F.block(t, 1.6, SILLS[0] - 0.2, SILLS[0] - 0.04, 0.14, LIGHT); if (Y + 1.9 - g(t) > 2.3) shop(p, F, t, 1.7, Y + 1.5, { frame: BROWN, bar: BROWN }, g(t) + 0.45); else cellar(p, F, t, Y + 1.7, { frame: RUB }); }
      F.window(t, SILLS[1], 1.12, 2.15, q); F.hood(t, SILLS[1] + 2.4, 1.8, LIGHT, i % 2 ? 'arc' : 'tri', 0.4); F.window(t, SILLS[2], 1.12, 2, q); F.hood(t, SILLS[2] + 2.2, 1.6, LIGHT);
      if (i % 2 === 0 || e === S2) { const [x, z] = at(e, t); f.dormer(x - e.n[0] * 0.25, z - e.n[1] * 0.25, ...e.n, top + 0.55, 1.4, 1.5, 1.5, PALE, PALE, { ...q, rise: 0.3, sill: 0.15, trim: 0.36, frame: PALE }); }
    });
    F.corners([0.55, L - 0.55], Y + 2.3, Y + 12.7, 0.95, LIGHT); F.lines([3, 3.6, 4.2, 4.8].map((v) => Y + v), 0.04, MARK); F.brackets(Y + 13, Y + 13.4, 0.55, 0.2, 0.36, LIGHT); F.drain(e === E2 ? L - 0.3 : 0.3, -drop, Y + 13, MARK, 0.24);
  }
  f.band(r2, Y + 13.4, Y + 13.6, 0.46, LIGHT); f.band(r2, Y + 13.6, top, 0.58, PALE); roof(p, f, r2, 0.55, 1.3, top - 0.02, top + 2.7, PALE); yard(f, a2, [3, 4, 5, 6], SILLS, q);
  const k = corner(S2, E2, 2.5), D = around(p, k, 12), RO = 2.75; f.walls(D.ring(RO), Y + 5.4, top + 0.6, CREAM); D.stack([[1.5, Y + 4.5], [RO + 0.1, Y + 5.4]], LIGHT); for (const [y0, y1, d] of [[5.65, 6.05, 0.26], [9.3, 9.6, 0.2], [12.75, 12.9, 0.1], [13.4, 13.6, 0.46], [13.6, 13.8, 0.58]]) f.band(D.ring(RO), Y + y0, Y + y1, d, d === 0.58 ? PALE : LIGHT);
  D.faces(RO, 0.4, (e, d, m) => { if (d > 0.9 || (d > 0.45 && d < 0.6)) for (const y of SILLS.slice(1)) f.window(...m, ...e.n, y, 0.95, 2.1, { ...q, fw: 0.14 }); });
  { const F = front(f, a2[1]); F.window(a2[1].len / 2, p.ground(...nose(a2[1])[0]) + 0.08, 1.3, 2.8, { ...q, glass: OAK, bar: OAK, bars: [1, 1], door: true }); }
  D.stack([[RO + 0.5, top], [RO + 0.2, top + 0.6], [2.6, top + 1.9], [1.9, top + 3.2], [1.0, top + 4], [0.25, top + 4.35], [0.18, top + 5]], LEAD); p.limb([k.x, top + 4.9, k.z], [k.x, top + 6.6, k.z], 0.05, 0.02, IRON, 5);
  for (const [x, z] of [[-899, 906], [-902, 916], [-912, 923]]) f.chimney(x - B[0], z - B[1], top + 2.5, top + 4.4, 1.2, 0.8, CHIMNEY);
}

/** Ochre brick with cream window frames over a white ground floor of striped joints; a slim round tower hangs on the corner. */
function tower(p, f, drop) {
  const WALL = brick('#b39a72'), CREAM = plaster('#d8c9a6'), BASE = plaster('#d5d3cc'), GROOVE = flat('#4b4a49'), SASH = flat('#2e3236'), FOOT = granite('#6d6863'), EAVES = wood('#4b3f39');
  const ring = from(T, [[-1023.4, 816.2], [-1046.1, 820.7], [-1046.9, 821.8], [-1044, 836.4], [-1033.1, 834.3], [-1033.1, 828.7], [-1026.3, 828.2], [-1021.4, 826.3]]), all = edges(ring), [N, , S] = all, EAVE = 13.8, SILL = [4.75, 8.1, 11.2];
  const o = { frame: CREAM, bar: SASH, bars: [1, 1], fw: 0.15, out: 0.07, depth: 0.2, lit: 0.4 };
  f.walls(ring, -drop, 0.4, FOOT); f.walls(ring, 0.4, 3.85, BASE); f.walls(ring, 3.85, EAVE, WALL);
  for (const [y0, y1, d] of [[3.7, 3.85, 0.1], [3.85, 4.08, 0.26], [10.6, 10.74, 0.1], [10.74, 10.92, 0.2], [13.2, 13.32, 0.12]]) f.band(ring, y0, y1, d, CREAM);
  for (const [e, ts, door] of [[N, spread(0.5, N.len - 1.5, 9), 2], [S, spread(1.5, S.len - 0.4, 5), 3]]) {
    const F = front(f, e);
    ts.forEach((t, i) => {
      const [a, b, c] = SILL; F.window(t, a, 1.08, 2, o); F.block(t, 1.5, a - 0.62, a - 0.16, 0.06, CREAM); F.block(t, 1.6, a - 0.16, a - 0.02, 0.15, CREAM); F.hood(t, a + 2.25, 1.75, CREAM, 'tri', 0.42);
      F.window(t, b, 1.08, 1.85, o); F.block(t, 1.6, b - 0.16, b - 0.02, 0.15, CREAM); F.hood(t, b + 2.05, 1.6, CREAM); F.block(t, 0.42, b + 2, b + 2.42, 0.2, CREAM);
      F.window(t, c, 1.02, 1.6, { ...o, fw: 0.12 });
      const g = p.ground(...at(e, t)); if (i === door) F.window(t, g + 0.08, 1.3, 3.1 - g, { ...o, glass: BROWN, bar: BROWN, bars: [1, 2], door: true }); else if (i < ts.length) shop(p, F, t, 1.75, 3.2, { ...o, frame: BASE, bar: BASE, bars: [0, 0] }, 0.65);
    });
    if (e === N) for (const k of [0, 5, 6]) awning(f, at(e, ts[k]), e.n, 2.1, 2.85, 3.4, 0.9, NAVY);
    F.lines([0.8, 1.15, 1.5, 1.85, 2.2, 2.55, 2.9, 3.25], 0.09, GROOVE); F.brackets(13.34, 13.6, 0.5, 0.14, 0.42, EAVES); F.drain(e === N ? 0.2 : S.len - 0.2, -drop, 13.2, SASH, 0.24);
  }
  f.band(ring, 13.6, EAVE, 0.55, EAVES); roof(p, f, ring, 0.6, 3.6, EAVE - 0.02, 16.2, RED); yard(f, all, [4, 5, 6], [1.3, ...SILL], { ...o, fw: 0.08 });
  for (const [x, z] of [[-1040, 826], [-1030, 821], [-1024, 822]]) f.chimney(x - T[0], z - T[1], 15.2, 17.2, 1.1, 0.8, CHIMNEY);
  const c = corner(N, S, 1.15), A = around(p, c, 12), r = 1.4, H = 16.7;
  A.stack([[0.35, 2.6], [0.75, 3.1], [1.1, 3.4], [r + 0.12, 3.9]], CREAM); f.walls(A.ring(r), 3.85, H, WALL); for (const [y0, y1, d] of [[3.85, 4.08, 0.16], [10.6, 10.92, 0.14], [13.2, 13.32, 0.1], [14.55, 14.7, 0.1], [H - 0.5, H - 0.36, 0.08], [H - 0.16, H, 0.3]]) f.band(A.ring(r), y0, y1, d, CREAM);
  A.stack([[r + 0.5, 13.7], [r + 0.42, 13.85], [r, 14.5]], RED);
  A.faces(r, -2, (e, q, m) => {
    const alt = Math.round((Math.acos(Math.max(-1, Math.min(1, q))) * 6) / Math.PI) % 2 === 0; f.block(...m, ...e.n, 0.16, H - 0.36, H - 0.16, 0.2, CREAM);
    if (alt) { f.window(...m, ...e.n, 14.85, 0.42, 1.2, { ...o, fw: 0.07, bars: [0, 1], arch: true }); if (q > 0.3) for (const [y, h] of [[SILL[0], 1.95], [SILL[1], 1.85], [SILL[2], 1.6]]) f.window(...m, ...e.n, y, 0.46, h, { ...o, fw: 0.09, bars: [0, 1] }); }
  });
  A.stack([[r + 0.45, H], [r + 0.35, H + 0.12], [0.9, H + 0.65], [0.1, H + 0.95]], RED);
}
