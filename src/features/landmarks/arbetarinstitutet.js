// Arbetarinstitutet by Rosenlundskanalen: built 1879 to 1881 as Göteborgs handelsinstitut, a school of commerce by Adrian Peterson. Red brick between pale plaster, two low wings, and a tall middle
// with three arched windows under a gable. Red sheet on the roofs.
// After docs/reference/three-city-houses.md: one photograph from the south-west, the edges of the roofs and their heights from the city's base map, the air photo of 2025.
// Guesses: the north side (taken as a plainer version of the wings), the east side (taken as the west side), how steep the roofs are. The faint words over the arched windows are left out.
// Local frame: x along the house to the east, z to the front in the south; the middle axis at x = 1.2. y = 0 lies 4.9 m over the sea.
import { paint } from '../../core/landmark-kit.js';
import { arch } from './facade.js';
import { DOWN, belt, skylight, wallTo } from './lilla-torget.js';
import { between, face } from './wernerska-villan.js';

const BRICK = paint('#a35f49', 'brick'), PALE = paint('#cac0ac', 'ochre'), CUT = paint('#c3b8a2', 'ochre'), DIM = paint('#ab9f89', 'ochre'), FOOT = paint('#8f8a83', 'granite'), SASH = paint('#5d4437', 0), OAK = paint('#4a3a30', 'wood'), SHEET = paint('#a2504b', 'roofing'), GUTTER = paint('#7c403c', 0), STACK = paint('#9c4d37', 'brick'), SOOT = paint('#3a3433', 0), GREY = paint('#8d8a84', 'paving');
const W = -17.7, E = 20.1, S = 7.75, N = -9.5, C = 1.2, HW = 9.5, HS = 8.75, MW = 5.95, MS = 9.7, BW = 2.65, BN = -10.6, STEP = 0.9, LEDGE = 5.9, EAVES = 10, HIGH = 12.95, MID = 13.6, FLAT = 0.7;
const WING = (s) => s < 0 ? [W, C - HW] : [C + HW, E];

/** A pier of cut stone from the ground to the ledge. */
function pier(w, u, wide, y0, y1, d = 0.12) {
  w.bl(u, wide, y0, y1, d - 0.05, CUT); const k = Math.round((y1 - y0) / 0.56), h = (y1 - y0) / k;
  for (let i = 0; i < k; i++) { w.fi(u, wide, y0 + i * h + 0.03, y0 + (i + 1) * h - 0.03, d, CUT); if (i % 2) w.fi(u, wide - 0.24, y0 + i * h + 0.16, y0 + (i + 1) * h - 0.16, d + 0.05, DIM); }
}
/** Fills the notch where the piers of two walls meet at the end `u` of this one, 0 or its length. */
const corner = (w, u) => w.bl(u ? u + 0.035 : -0.035, 0.07, 0.72, 5.42, 0.07, CUT);
/** A low arc over an opening, `half` wide with the given rise. */
function hood(f, w, u, y, half, rise) { const r = (half * half + rise * rise) / (2 * rise), a = Math.asin((r - rise) / r); arch(f, PALE, [...w.P(u), ...w.n], y - (r - rise), r, 0.2, 0.24, 8, a, Math.PI - a); }
/** The windows of the ground floor: a broad pale frame, a hood over a low arch. */
function low(f, w, u, wide = 1.4) {
  f.window(...w.P(u), ...w.n, 1.25, wide, 2.65, { frame: PALE, bar: SASH, fw: 0.3, out: 0.12, bars: [1, 0], arch: 0.24, thick: 0.05, lit: 0.45, depth: 0.25 }); w.fi(u, wide - 0.1, 2.95, 3.05, -0.15, SASH);
  hood(f, w, u, 4.1, wide / 2 + 0.34, 0.27); for (const s of [-1, 1]) w.fi(u + s * (wide / 2 + 0.17), 0.42, 0.75, 1.05, 0.2, PALE); w.bl(u, wide + 0.7, 1.03, 1.2, 0.18, PALE);
}
/** Two lights with a carved post between them, brick in the pale wall beside. */
function twin(f, w, u, pitch) {
  for (const s of [-1, 1]) f.window(...w.P(u + s * 0.62), ...w.n, 6.2, 0.78, 2.25, { frame: PALE, bar: SASH, fw: 0.07, out: 0.05, bars: [0, 0], lit: 0.45, depth: 0.22 }); for (const s of [-1, 1]) w.fi(u + s * 0.62, 0.7, 7.85, 7.93, -0.12, SASH);
  w.bl(u, 0.3, 6.1, 7.4, 0.12, PALE); w.fi(u, 0.18, 6.5, 7.2, 0.17, DIM); w.bl(u, 0.24, 7.4, 8.05, 0.18, PALE); w.fi(u, 0.16, 7.75, 8.02, 0.25, DIM); w.bl(u, 0.42, 8.05, 8.5, 0.24, PALE);
  const g = pitch - 2.2; if (g > 0.3) for (const s of [-1, 1]) { w.bl(u + s * 1.13, 0.16, 6.1, 8.5, 0.1, PALE); w.fi(u + s * (pitch / 2 - 0.01), g - 0.14, 6.55, 8.2, 0.03, BRICK); }
}
/** Flat pillar with brick set into it in `rows`. */
function inlaid(w, u, wide, y0, y1, rows) { w.bl(u, wide, y0, y1, 0.14, PALE); w.fi(u, wide + 0.12, y0, y0 + 0.3, 0.19, PALE); w.fi(u, wide + 0.12, y1 - 0.24, y1, 0.22, PALE); const h = (y1 - y0 - 0.7) / rows; for (let i = 0; i < rows; i++) { w.fi(u, wide - 0.26, y0 + 0.45 + i * h, y0 + 0.45 + (i + 1) * h - 0.24, 0.17, BRICK); w.fi(u, wide + 0.06, y0 + 0.45 + (i + 1) * h - 0.17, y0 + 0.45 + (i + 1) * h - 0.05, 0.19, PALE); } }
/** Tall arched window of the hall, with a smaller arch in its bars. */
function tall(f, w, u, wide, y1) {
  f.window(...w.P(u), ...w.n, 6.2, wide, y1 - 6.2, { frame: PALE, bar: SASH, fw: 0.12, out: 0.08, bars: [2, 4], arch: true, thick: 0.035, lit: 0.55, depth: 0.28 }); arch(f, PALE, [...w.P(u), ...w.n], y1 - wide / 2, wide / 2 + 0.16, 0.24, 0.18, 12); w.fi(u, 0.22, y1 + 0.02, y1 + 0.5, 0.3, PALE);
  for (const s of [-1, 1]) w.fi(u + s * (wide / 2 + 0.24), 0.36, y1 - wide / 2 - 0.2, y1 - wide / 2, 0.22, PALE);
}
/** Dentils and brackets under an edge at height `y`, for walls longer than a metre. */
function brackets(w, y) { for (let i = 0, k = Math.round(w.len / 0.55); i < k; i++) w.fi((w.len * (i + 0.5)) / k, 0.2, y - 0.52, y - 0.3, 0.5, PALE); for (let i = 0, k = Math.round(w.len / 0.26); i < k; i++) w.line((w.len * (i + 0.5)) / k, 0.13, y - 0.74, y - 0.6, 0.13, DIM); }
/** Brick below the ledge, pale above it. */
function dress(f, w, drop, y1 = EAVES, gap = []) {
  wallTo(f, BRICK, w.a, w.b, -drop, LEDGE, w.n); for (const [a, b] of between(w.len, gap)) { w.bl((a + b) / 2, b - a, -drop, 0.55, 0.1, FOOT); w.bl((a + b) / 2, b - a, 0.55, 0.72, 0.16, PALE); }
  w.bl(w.len / 2, w.len, 5.42, 5.72, 0.1, PALE); w.bl(w.len / 2, w.len, 5.72, LEDGE, 0.2, PALE);
  wallTo(f, PALE, w.a, w.b, LEDGE, y1, w.n);
}

/** An end of the house: three pairs of windows between four piers. */
function end(f, w, drop) {
  dress(f, w, drop); const L = w.len, us = [3.45, L / 2, L - 3.45];
  for (const s of [-1, 1]) { const at = (d) => s < 0 ? d : L - d; pier(w, at(0.8), 1.6, 0.72, 5.42); corner(w, at(0)); for (const d of [0.3, 0.9]) pier(w, at(d), 0.5, 6.0, 8.5); } for (const u of [(us[0] + us[1]) / 2, (us[1] + us[2]) / 2]) { pier(w, u, 1, 0.72, 5.42); pier(w, u, 0.62, 6.0, 8.5); }
  for (const u of us) { for (const k of [-0.98, 0.98]) low(f, w, u + k, 1); twin(f, w, u - 1.13, 0); twin(f, w, u + 1.13, 0); } w.bl(L / 2, L, 8.5, 8.72, 0.1, PALE); brackets(w, EAVES);
}
/** The long side of a wing, `s` = 1 to the south; plainer in the north. */
function long(f, side, s, drop) {
  const [x0, x1] = WING(side), w = s > 0 ? face(f, [x1, S], [x0, S]) : face(f, [x0, N], [x1, N]), outer = (s > 0) === (side > 0) ? 0 : w.len; dress(f, w, drop);
  const p = Math.abs(outer - 0.8), from = outer ? 0.1 : 1.6, pitch = (w.len - 1.7) / 3; pier(w, p, 1.6, 0.72, 5.42); for (const k of [-0.45, 0.45]) pier(w, p + k, 0.62, 6.0, 8.5);
  for (let i = 0; i < 3; i++) { const u = from + pitch * (i + 0.5); low(f, w, u); twin(f, w, u, pitch); } w.bl(w.len / 2, w.len, 8.5, 8.72, 0.1, PALE); brackets(w, EAVES);
  f.drain(w, outer ? w.len - 1.75 : 1.75, 0.3, EAVES - 0.35, { hex: GUTTER, out: 0.12 });
}
/** The narrow side of a step in the front, from `a` to `b`: a pier with the ledge round it, `end` 0 or 1 where it stands out. */
function turn(f, a, b, drop, y1, end) { const w = face(f, a, b); dress(f, w, drop, y1); pier(w, w.len / 2, w.len, 0.72, 5.42); corner(w, end * w.len); }
/** The front of the hall: two shoulders and the middle under its gable. */
function hall(p, f, drop) {
  for (const s of [-1, 1]) {
    const w = s < 0 ? face(f, [C - MW, HS], [C - HW, HS]) : face(f, [C + HW, HS], [C + MW, HS]), o = s < 0 ? w.len - 0.55 : 0.55, u = s < 0 ? 1.35 : w.len - 1.35, X = C + s * HW; dress(f, w, drop, HIGH);
    pier(w, o, 1.1, 0.72, 5.42); low(f, w, u, 1.1); for (const k of [-0.27, 0.27]) inlaid(w, o + k, 0.46, 6, 11.3, 3); tall(f, w, u, 1.4, 10.75); w.bl(w.len / 2, w.len, 11.3, 11.55, 0.2, PALE); brackets(w, HIGH);
    turn(f, [X, s < 0 ? HS : S], [X, s < 0 ? S : HS], drop, HIGH, s < 0 ? 0 : 1); wallTo(f, BRICK, [X, N], [X, S], EAVES - 0.2, 11.5, [s, 0]); const side = s < 0 ? face(f, [X, S], [X, N]) : face(f, [X, N], [X, S]); wallTo(f, PALE, side.a, side.b, 11.5, HIGH, side.n); side.bl(side.len / 2, side.len, 11.45, 11.65, 0.14, PALE); brackets(side, HIGH);
    turn(f, [C + s * MW, s < 0 ? MS : HS], [C + s * MW, s < 0 ? HS : MS], drop, MID, s < 0 ? 0 : 1); wallTo(f, PALE, [C + s * MW, 6], [C + s * MW, HS], HIGH - 0.1, MID, [s, 0]);
  }
  const m = face(f, [C + MW, MS], [C - MW, MS]), c = MW, L = m.len; dress(f, m, drop, MID, [[c, 1.2]]);
  for (const s of [-1, 1]) {
    pier(m, c + s * (c - 0.95), 1.9, 0.72, 5.42); for (const k of [0.42, 1.08, 1.6]) inlaid(m, c + s * (c - k), k > 1.5 ? 0.34 : 0.56, 6, 11.2, 4); low(f, m, c + s * 2.75, 1.05);
    tall(f, m, c + s * 2.2, 1.45, 10.35); for (const [a, y] of [[0.42, 10.45], [0.72, 10.15]]) for (const e of [-1, 1]) p.disc(0.1, DIM, ...m.at(c + s * 1.1 + e * (a - 0.42), y + 0.35, 0), ...m.n, 0.03);
    m.bl(c + s * 1.1, 0.3, 6, 9.4, 0.18, PALE); for (const y of [6.9, 7.8, 8.7]) p.disc(0.09, DIM, ...m.at(c + s * 1.1, y, 0.18), ...m.n, 0.04); p.disc(0.3, PALE, ...m.at(c + s * (c - 0.75), 12.05, 0), ...m.n, 0.1); p.disc(0.2, DIM, ...m.at(c + s * (c - 0.75), 12.05, 0), ...m.n, 0.14);
  }
  tall(f, m, c, 1.45, 10.35);
  // The door in its deep frame, a balcony-like shelf on small brackets.
  f.door(...m.P(c), ...m.n, 4.1, 1.7, { frame: PALE, bar: OAK, fw: 0.4, out: 0.3, arch: 0.3, glass: OAK, bars: [1, 1], panes: true, fan: true, depth: 0.7 }); m.bl(c, 3, 5.15, 5.42, 0.55, PALE); m.bl(c, 3.3, 5.42, LEDGE, 0.8, PALE); f.quad(PALE, m.at(c - 1.65, 5.42), m.at(c + 1.65, 5.42), m.at(c + 1.65, 5.42, 0.8), m.at(c - 1.65, 5.42, 0.8), DOWN); for (let i = 0; i < 9; i++) m.fi(c - 1.3 + i * 0.325, 0.16, 4.85, 5.15, 0.4, PALE);
  m.bl(c, 7.4, 11.5, 12.55, 0.06, PALE); m.bl(c, 7.1, 11.62, 12.43, 0.08, CUT); m.bl(c, L, 11.2, 11.4, 0.2, PALE); m.bl(c, L, 12.62, 12.76, 0.12, PALE); brackets(m, MID);
  // The gable: brick, a round light, the cornice up both slopes.
  const h = 2.2, H = MW + FLAT, q = (x, y, d) => m.at(c + x, y, d), out = FLAT; f.tri(PALE, q(-MW, MID, 0), q(MW, MID, 0), q(0, MID + h - 0.12, 0), m.N3); f.tri(BRICK, q(-3.1, MID + 0.32, 0.03), q(3.1, MID + 0.32, 0.03), q(0, MID + 1.45, 0.03), m.N3);
  p.disc(0.42, PALE, ...q(0, MID + 0.78, 0), ...m.n, 0.08); p.disc(0.27, SOOT, ...q(0, MID + 0.78, 0), ...m.n, 0.12);
  for (const s of [-1, 1]) {
    const a = s * H; f.quad(PALE, q(a, MID, out), q(0, MID + h, out), q(0, MID + h - 0.34, out), q(a - s * 0.92, MID, out), m.N3); f.quad(PALE, q(a - s * 0.92, MID, out), q(0, MID + h - 0.34, out), q(0, MID + h - 0.34, 0), q(a - s * 0.92, MID, 0), DOWN);
    f.quad(SHEET, q(a, MID + 0.03, out + 0.04), q(0, MID + h + 0.03, out + 0.04), q(0, MID + h + 0.03, -9.95), q(a, MID + 0.03, -3.15), [s * -h / H, 1, 0]); for (let i = 1; i < 12; i++) { const t = i / 12, x = a * (1 - t), y = MID + h * t - 0.36; if (t < 0.12 || t > 0.95) continue; f.fine.quad(DIM, q(x - 0.09, y - 0.16, 0.45), q(x + 0.09, y - 0.16, 0.45), q(x + 0.09, y, 0.45), q(x - 0.09, y, 0.45), m.N3); }
  }
}
/** The back: a stair tower in the middle with its steps. */
function back(f, drop) {
  for (const s of [-1, 1]) { const w = s < 0 ? face(f, [C - HW, N], [C - BW, N]) : face(f, [C + BW, N], [C + HW, N]); dress(f, w, drop, HIGH); for (const u of [w.len * 0.25, w.len * 0.72]) { low(f, w, u, 1.2); tall(f, w, u, 1.3, 9.9); } w.bl(w.len / 2, w.len, 11.3, 11.5, 0.14, PALE); brackets(w, HIGH); turn(f, [C + s * BW, s < 0 ? N : BN], [C + s * BW, s < 0 ? BN : N], drop, HIGH, s < 0 ? 1 : 0); }
  const w = face(f, [C - BW, BN], [C + BW, BN]), c = BW; dress(f, w, drop, HIGH, [[c, 0.95]]); for (const s of [-1, 1]) { pier(w, c + s * (c - 0.45), 0.9, 0.72, 5.42); inlaid(w, c + s * (c - 0.4), 0.6, 6, 11.2, 4); } for (const s of [-1, 1]) tall(f, w, c + s * 0.95, 1.2, 10.2); w.bl(c, w.len, 11.3, 11.5, 0.14, PALE); brackets(w, HIGH);
  f.window(...w.P(c), ...w.n, STEP + 0.03, 1.5, 4 - STEP, { frame: PALE, bar: OAK, fw: 0.26, out: 0.16, glass: OAK, bars: [1, 1], panes: true, fan: true, depth: 0.4 });
}
function roofs(f) {
  const eave = (line, y) => { belt(f, line, y - 0.78, y - 0.6, 0.1, PALE); belt(f, line, y - 0.3, y - 0.08, FLAT - 0.08, PALE); belt(f, line, y - 0.08, y, FLAT, GUTTER, SHEET); };
  eave([[C - HW, N], [W, N], [W, S], [C - HW, S]].reverse(), EAVES); eave([[C + HW, S], [E, S], [E, N], [C + HW, N]].reverse(), EAVES);
  eave([[C + MW, HS], [C + HW, HS], [C + HW, N], [C + BW, N], [C + BW, BN], [C - BW, BN], [C - BW, N], [C - HW, N], [C - HW, HS], [C - MW, HS]].reverse(), HIGH); eave([[C + MW, HS - 2], [C + MW, MS], [C - MW, MS], [C - MW, HS - 2]], MID);
  // The wings: three slopes against the wall of the hall.
  const k = 0.28, y = EAVES, m = (N + S) / 2, r = (S - N) / 2, top = y + k * r;
  for (const s of [-1, 1]) { const x0 = s < 0 ? W : E, x1 = C + s * HW, t = x0 - s * r, n = [s * k, 1, 0]; f.tri(SHEET, [x0, y, N], [x0, y, S], [t, top, m], n); f.quad(SHEET, [x0, y, S], [x1, y, S], [x1, top, m], [t, top, m], [0, 1, k]); f.quad(SHEET, [x0, y, N], [x1, y, N], [x1, top, m], [t, top, m], [0, 1, -k]); }
  // The hall, and the little roof over the stairs.
  const g = 0.32, Y = HIGH, mz = (N + HS) / 2, R = (HS - N) / 2, T = Y + g * R; f.quad(SHEET, [C - HW, Y, HS], [C + HW, Y, HS], [C + HW - R, T, mz], [C - HW + R, T, mz], [0, 1, g]); f.quad(SHEET, [C - HW, Y, N], [C + HW, Y, N], [C + HW - R, T, mz], [C - HW + R, T, mz], [0, 1, -g]); for (const s of [-1, 1]) f.tri(SHEET, [C + s * HW, Y, N], [C + s * HW, Y, HS], [C + s * (HW - R), T, mz], [s * g, 1, 0]);
  for (const s of [-1, 1]) f.tri(SHEET, [C + s * BW, Y, BN], [C, Y + 0.85, BN + 2.65], [C, Y, BN], [0, 1, -g]), f.quad(SHEET, [C + s * BW, Y, BN], [C + s * BW, Y, N], [C, Y + 0.85, N + 2.65], [C, Y + 0.85, BN + 2.65], [s * g, 1, 0]);
  const at = (x, z) => Math.abs(x - C) < HW ? Y + g * Math.min(HS - z, z - N, HW - Math.abs(x - C)) : y + k * Math.min(S - z, z - N, x < C ? x - W : E - x);
  for (const [x, z, w, d] of [[-9.4, -0.6, 0.9, 1.9], [8.5, -0.5, 0.9, 1.3], [-11.3, -2.7, 0.7, 0.9], [14.3, 2.3, 0.7, 0.9], [1.9, -3, 0.8, 1.2]]) f.chimney(x, z, at(x, z) - 0.6, at(x, z) + 1.2, w, d, STACK);
  for (const [x, z, d, s] of [[14.4, -5, [0, -1], -k], [-12.6, -5.4, [0, -1], -k], [4.6, -5.2, [0, -1], -g], [-2.6, -5.2, [0, -1], -g]]) skylight(f, x, at(x, z), z, d, s, 0.8, 1.1, GUTTER);
}
function institute(p, f, drop) {
  end(f, face(f, [W, S], [W, N]), drop); end(f, face(f, [E, N], [E, S]), drop); for (const a of [-1, 1]) for (const s of [-1, 1]) long(f, a, s, drop); hall(p, f, drop); back(f, drop); roofs(f);
  // Steps at the back, where the base map has a stair.
  for (let i = 0; i < 3; i++) f.block(C, BN, 0, -1, 5.6, -drop, STEP - i * 0.12, 1.1 + i * 0.32, GREY);
}
export default [{
  name: 'Arbetarinstitutet', at: [-241, 583], origin: [-241, 583], heading: 16.2, sea: 4.9, fine: true, build: institute, open: true, covers: [[-254, 588]],
  solids: [[[W, N], [-11.5, N], [-11.5, S], [W, S]], [[-11.5, N], [C - BW, N], [C - BW, BN], [C + BW, BN], [C + BW, N], [E, N], [E, S], [C + HW, S], [C + HW, HS], [C + MW, HS], [C + MW, MS], [C - MW, MS], [C - MW, HS], [C - HW, HS], [C - HW, S], [-11.5, S]], [[C - 2.8, BN - 1.8], [C + 2.8, BN - 1.8], [C + 2.8, BN], [C - 2.8, BN]]],
}];
