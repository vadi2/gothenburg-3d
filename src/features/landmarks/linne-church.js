// Linnéakyrkan on the corner of Linnégatan and Övre Djupedalsgatan, and the house next to it, no. 37, built together in 1902.
// Heights and windows are scaled from the elevation printed in Göteborgs-Posten on 29 August 1902, plans are the map's, and an old photograph
// confirms the tower, lantern, spire, gable and the row of tall windows in the side street. The brick is read off a photograph of the entrance, the
// dark spire with green at its foot is noted in docs/reference/linnegatan.md. The red roof is sheet in the city's air photo of 2025.
// Guesses: the colours of the walls of no. 37, the yard sides, how far the rounded tower stands out above the ground floor. The inscriptions are left out.
import { paint } from '../../core/landmark-kit.js';
import { gardenRows } from '../../yards/linnegatan-west-gardens.js';
import { around, onto } from './corner-turrets.js';
import { front, spread } from './haga-corners.js';
import { bay, dormer, edge, ledge, off, plate, rail, shell, yard } from './linne-row.js';
import { corbels } from './masonry.js';
import { at } from './school-jarntorget.js';

const brick = (h) => paint(h, 'brick'), stone = (h) => paint(h, 'step'), granite = (h) => paint(h, 'granite'), flat = (h) => paint(h, 0), slate = (h) => paint(h, 'slate');
const BRICK = brick('#ab9683'), STONE = granite('#8f897f'), TRIM = stone('#a39d91'), SLATE = slate('#5b5c5e'), SPIRE = slate('#3c3d40'), RED_SHEET = paint('#944f4b', 'copper'), GREEN = paint('#7f9a8c', 'copper'), LEAD = paint('#6d7471', 'copper'), SASH = flat('#4a3830'), OAK = paint('#5a3a2a', 'wood'), IRON = flat('#26282a'), DARK = flat('#1b1c1f'), CHIMNEY = brick('#8d6a5e'), TIMBER = paint('#4d3a2f', 'wood'), PLASTER = paint('#cdbfa2', 'ochre');
const O = [-910, 1385], L = (x, z) => [x - O[0], z - O[1]];

export default [
  { name: 'Linnéakyrkan', at: [-912, 1381], origin: O, heading: 0, door: [8, -5], build: church },
  { name: 'Linnégatan 37', at: [-905, 1392], origin: O, heading: 0, door: [10, 6], build: house, hedges: gardenRows(O) },
];

const pointed = { frame: TRIM, bar: SASH, point: true, fw: 0.2, out: 0.08, depth: 0.35, lit: 0.3 };
/** Two small pointed windows in a square stone frame. */
const pair = (F, t, y) => { F.block(t, 2.15, y - 0.12, y + 2.35, 0.06, TRIM); for (const s of [-0.48, 0.48]) F.window(t + s, y + 0.1, 0.72, 1.95, { ...pointed, fw: 0.07, out: 0.12, bars: [0, 1] }); F.block(t, 2.4, y - 0.28, y - 0.12, 0.2, TRIM); };
/** Tall church window: two lights with a round pane over them, stone teeth along the edge. */
function tall(F, t, y, w, h) {
  F.window(t, y, w, h, { ...pointed, bars: [1, 5] }); F.block(t, w + 0.6, y - 0.3, y - 0.05, 0.2, TRIM);
  const P = onto(...at(F.e, t), F.e.n), N = [F.e.n[0], 0, F.e.n[1]], f = F.f; if (w > 1.4) { plate(f, P, N, 0, y + h - w * 0.62, w * 0.33, w * 0.33, -0.1, TRIM, 14); plate(f, P, N, 0, y + h - w * 0.62, w * 0.23, w * 0.23, -0.08, DARK, 14); }
  for (let v = y + 0.1, i = 0; v < y + h - w * 0.8; v += 0.42, i++) if (i % 2) for (const s of [-1, 1]) F.block(t + s * (w / 2 + 0.24), 0.26, v, v + 0.36, 0.05, TRIM);
}

function church(p, f, drop) {
  const s = L(-901, 1385.5), n = L(-903.6, 1372.4), nb = L(-928.3, 1377.2), sb = L(-925.5, 1392.4), ring = [s, n, nb, sb], E = edge(s, n), N = edge(n, nb), W = edge(nb, sb), Y = p.ground(...at(E, 5)) - 0.1, EAVE = Y + 21.7, RIDGE = EAVE + 5.2;
  const F = Object.assign(front(f, E), { f }), G = Object.assign(front(f, N), { f }), V = ([x, z], y) => [x, y, z];
  f.walls(ring, -drop, Y + 5.05, STONE); f.walls(ring, Y + 5.05, EAVE, BRICK);
  for (const [y0, y1, d] of [[5.05, 5.25, 0.14], [9.05, 9.25, 0.1], [21.3, 21.7, 0.4]]) f.band(ring, Y + y0, Y + y1, d, TRIM);
  for (const e of [E, N]) { corbels(f, e, Y + 21.3, TRIM, { pitch: 0.62, w: 0.24, h: 1.3, d: 0.2 }); ledge(f, e, Y + 19.75, Y + 19.95, 0.1, TRIM); }
  // Hipped towards both streets' corner, a ridge along the nave.
  const o = 0.45, a = V(off(off(s, E.n, o), N.n, -0.02), EAVE), b = V(off(off(n, E.n, o), N.n, o), EAVE), c = V(off(nb, N.n, o), EAVE), d = V(sb, EAVE), r0 = V(off(at(E, E.len / 2), E.n, -6), RIDGE), r1 = V(at(W, W.len / 2), RIDGE);
  f.tri(RED_SHEET, a, b, r0, [E.n[0], 0.7, E.n[1]]); f.quad(RED_SHEET, b, c, r1, r0, [N.n[0], 0.7, N.n[1]]); f.quad(RED_SHEET, d, a, r0, r1, [-N.n[0], 0.7, -N.n[1]]); f.tri(BRICK, c, d, r1, [W.n[0], 0, W.n[1]]);
  // Front: the gate on the left, a pointed window on the right, tall windows over both.
  { const g = p.ground(...at(E, 2.05)) + 0.12; F.window(2.05, g, 2.3, Y + 4.2 - g, { ...pointed, glass: OAK, bar: OAK, door: true, panels: 0, bars: [1, 2], fw: 0.5, out: 0.2 }); if (Y - 0.1 > g) p.steps(...at(E, 2.05), ...E.n, 3, g, 0.8); }
  F.window(11.2, Y + 1.4, 2, 2.75, { ...pointed, bars: [1, 1], fw: 0.42, out: 0.16 });
  for (const t of [2.05, 11.2]) { pair(F, t, Y + 5.6); tall(F, t, Y + 9.6, 1.95, 7.4); }
  // Along Övre Djupedalsgatan: seven tall windows.
  for (const t of spread(1.2, N.len - 0.8, 7)) { tall(G, t, Y + 9.6, 1.35, 7.2); pair(G, t, Y + 5.6); const y = Math.max(Y + 1.2, p.ground(...at(N, t)) + 0.5); if (Y + 4 - y > 1.2) G.window(t, y, 1.3, Y + 4 - y, { ...pointed, bars: [1, 1], fw: 0.28, out: 0.1 }); }
  for (const H of [F, G]) H.lines([0.5, 1.05, 1.6, 2.15, 2.7, 3.25, 3.8, 4.35].map((v) => Y + v), 0.03, flat('#6b665f'));
  for (const y of [1, 5.9, 9.8, 13, 16]) f.row(W, 4, Y + y, 1.1, 1.8, { frame: TRIM, bar: SASH, fw: 0.08, out: 0.03, depth: 0, lit: 0.3 });
  // The rounded tower, the eight-sided lantern that stands out over it, and the spire.
  const [x, z] = off(at(E, 6.65), E.n, -0.15), A = around(p, { x, z, n: E.n }, 16), r = 2.55, B = around(p, { x, z, n: E.n }, 8), l = 2.95, h = Y + 19.3;
  f.walls(A.ring(r), -drop, Y + 9.05, STONE); f.walls(A.ring(r), Y + 9.05, Y + 18.6, BRICK); for (const [y0, y1, q] of [[5.05, 5.25, 0.14], [9.05, 9.3, 0.14]]) f.band(A.ring(r), Y + y0, Y + y1, q, TRIM);
  A.faces(r, 0.1, (e, k) => { const T = Object.assign(front(f, e), { f }), t = e.len / 2; if (k > 0.97 || (k > 0.6 && k < 0.8)) tall(T, t, Y + 9.6, 0.62, 6.5); if (k > 0.85) T.window(t, Y + 5.7, 0.55, 1.9, { ...pointed, fw: 0.12, bars: [0, 1] }); });
  for (const [i, y] of [18.4, 18.7, 19].entries()) f.band(A.ring(r), Y + y, Y + y + 0.32, 0.12 + i * 0.13, TRIM);
  f.walls(B.ring(l), h, Y + 23.3, TRIM);
  B.faces(l, -2, (e) => { const T = front(f, e), t = e.len / 2; T.window(t, h + 0.75, 1.1, 2.55, { ...pointed, glass: DARK, lit: false, bars: [0, 0], fw: 0.14, out: 0.1 }); for (const q of [0.12, e.len - 0.12]) T.block(q, 0.24, h, Y + 23.1, 0.12, TRIM); });
  f.band(B.ring(l), h, h + 0.3, 0.12, TRIM); f.band(B.ring(l), Y + 23, Y + 23.3, 0.3, TRIM);
  B.stack([[l + 0.5, Y + 23.3], [l, Y + 23.75]], GREEN); B.stack([[l, Y + 23.75], [1.75, Y + 26], [0.95, Y + 28.1]], SPIRE);
  B.faces(1.9, -2, (e, k, m) => { if (Math.abs(k) > 0.9 || Math.abs(k) < 0.1) f.dormer(...off(m, e.n, 0.55), ...e.n, Y + 24.3, 0.75, 1.1, 1.2, SPIRE, SPIRE, { frame: GREEN, bar: DARK, rise: 1.1, bars: [0, 0], lit: false }); });
  f.walls(B.ring(0.78), Y + 28, Y + 29.9, LEAD); B.faces(0.78, -2, (e, k, m) => { const P = onto(...m, e.n), q = [e.n[0], 0, e.n[1]]; f.quad(DARK, P(-0.17, Y + 28.35, 0.015), P(0.17, Y + 28.35, 0.015), P(0.17, Y + 29.4, 0.015), P(-0.17, Y + 29.4, 0.015), q); f.tri(DARK, P(-0.17, Y + 29.4, 0.015), P(0.17, Y + 29.4, 0.015), P(0, Y + 29.7, 0.015), q); });
  B.stack([[1.12, Y + 29.8], [0.85, Y + 30.15], [0.42, Y + 32.2], [0.06, Y + 35]], SPIRE); p.limb([x, Y + 34.6, z], [x, Y + 36.2, z], 0.06, 0.03, IRON, 5); p.ball(0.17, IRON, x, Y + 35.2, z);
  F.drain(0.25, p.ground(...at(E, 0.2)), EAVE - 1, IRON, 0.12); f.chimney(...off(at(N, 5), N.n, -1.2), EAVE - 0.5, EAVE + 3.4, 0.9, 0.9, CHIMNEY);
}

function house(p, f, drop) {
  const q = { s: L(-898.6, 1396.8), n: L(-901, 1385.5), bn: L(-913.9, 1388), bs: L(-911.6, 1398.9) }, Y = p.ground(...off(at(edge(q.s, q.n), 5.9), [1, 0], 0.3)) - 0.15, EAVE = Y + 21.7, BR = brick('#a9826b'), FOOT = granite('#a19a8e'), S = [8.5, 11.9, 15.35, 18.75], H = [2.05, 2.05, 2.05, 1.75];
  const { M } = shell(p, f, q, -drop, EAVE, EAVE + 3.6, BR, RED_SHEET, { foot: FOOT, footTop: Y + 7.6, over: 0.4 }), F = front(f, M), C = [2.35, 5.85, 9.3], o = { frame: TRIM, bar: SASH, bars: [0, 1], fw: 0.1, out: 0.05, depth: 0.22, lit: 0.42 }, N = [M.n[0], 0, M.n[1]], P = onto(...at(M, 5.85), M.n);
  for (const [y0, y1, d] of [[4.75, 5, 0.16], [7.45, 7.75, 0.18], [21.1, 21.3, 0.14], [21.3, 21.7, 0.42]]) ledge(f, M, Y + y0, Y + y1, d, TRIM); corbels(f, M, Y + 21.3, TRIM, { pitch: 0.55, w: 0.2, h: 0.4, d: 0.2 });
  // Shops and the door under three wide round arches, three storeys of paired windows with stone at their sides.
  C.forEach((t, i) => {
    const g = p.ground(...at(M, t)); if (i === 1) F.window(t, g + 0.1, 2, Y + 3.9 - g, { ...o, arch: true, glass: OAK, bar: OAK, door: true, panes: true, bars: [1, 2], fw: 0.6, out: 0.14 }); else { const y = Math.max(Y + 1.35, g + 0.6); F.window(t, y, 2, Y + 3.9 - y, { ...o, arch: true, bars: [1, 1], fw: 0.6, out: 0.14, lit: 0.8 }); }
    F.block(t, 0.42, Y + 4, Y + 4.75, 0.24, TRIM); for (const s of i === 1 ? [-0.85, 0, 0.85] : [-0.47, 0.47]) F.window(t + s, Y + 5.15, 0.74, 1.9, { ...o, arch: 0.2 });
    S.forEach((v, k) => { if (i === 1) return; const y = Y + v; for (const s of [-0.47, 0.47]) F.window(t + s, y, 0.76, H[k], { ...o, arch: k === 3 ? 0.2 : false }); F.block(t, 2.5, y - 0.3, y - 0.12, 0.16, TRIM); F.block(t, 2.5, y + H[k] + 0.12, y + H[k] + 0.4, 0.07, TRIM); for (let j = 0; j < 4; j++) for (const s of [-1, 1]) F.block(t + s * (1.05 + (j % 2) * 0.09), 0.3 + (j % 2) * 0.18, y + j * 0.5, y + j * 0.5 + 0.42, 0.06, TRIM); });
  });
  F.keep(4.1, 7.6, Y + 7.8, 99); F.lines([0.6, 1.2, 1.8, 2.4, 3, 3.6, 4.2, 5.4, 5.9, 6.4, 6.9].map((v) => Y + v), 0.035, flat('#78726a')); F.lines(S.flatMap((v) => [Y + v + 0.6, Y + v + 1.3]), 0.13, TRIM);
  // The middle: a flat bay with a balcony, a small roof like a bell, and a timbered gable above the eaves.
  const B = bay(f, M, 4.2, 7.5, 0.75), G = front(f, B.face), m = B.face.len / 2, top = Y + 21; f.walls(B.ring, Y + 7.9, top, BR); f.band(B.ring, Y + 7.6, Y + 7.95, 0.12, TRIM); f.band(B.ring, top - 0.25, top, 0.22, TRIM);
  for (const [k, v] of S.entries()) { const y = Y + v, arch = k === 1; for (const s of arch ? [0] : [-0.52, 0.52]) G.window(m + s, arch ? y - 0.45 : y, arch ? 2 : 0.85, H[k] + (arch ? 0.5 : 0), { ...o, arch: arch || k === 3 ? (arch ? true : 0.3) : k === 0 ? 0.2 : false, bars: arch ? [2, 1] : [0, 1] }); if (!arch) G.block(m, 2.5, y - 0.3, y - 0.12, 0.16, TRIM); }
  rail(f, B.face, m, Y + S[1] - 0.5, 1.5, 0.95); for (const t of [0.22, B.face.len - 0.22]) for (let y = Y + 8.2, i = 0; y < top - 0.7; y += 0.5, i++) G.block(t, i % 2 ? 0.44 : 0.34, y, y + 0.42, 0.06, TRIM);
  { const rows = [[0.4, 0], [0.1, 0.35], [-0.25, 0.95], [-0.75, 1.5]]; rows.slice(1).forEach(([g, y], i) => f.slope(p.grow(B.ring, rows[i][0]), p.grow(B.ring, g), top + rows[i][1], top + y, LEAD)); }
  const w = 2.1, y0 = Y + 22, y1 = y0 + 5.4, Q = (u, y, d) => P(u, y, d);
  f.tri(PLASTER, Q(-w, y0, 0.12), Q(w, y0, 0.12), Q(0, y1, 0.12), N); f.quad(PLASTER, Q(-w, EAVE - 0.1, 0.12), Q(w, EAVE - 0.1, 0.12), Q(w, y0, 0.12), Q(-w, y0, 0.12), N);
  for (const u of [-1, 1]) { f.quad(SLATE, Q(u * (w + 0.45), y0 - 0.75, 0.65), Q(0, y1 + 0.32, 0.65), Q(0, y1 + 0.32, -5), Q(u * (w + 0.45), y0 - 0.75, -5), [M.n[1] * u, 0.4, -M.n[0] * u]); f.quad(TIMBER, Q(u * (w + 0.45), y0 - 0.95, 0.66), Q(0, y1 + 0.05, 0.66), Q(0, y1 + 0.34, 0.66), Q(u * (w + 0.45), y0 - 0.7, 0.66), N); p.limb(Q(u * w * 0.92, y0 - 0.5, 0.1), Q(u * w * 0.45, y0 + 2.3, 0.6), 0.08, 0.08, TIMBER, 5); }
  for (const y of [y0 - 0.1, y0 + 1.75, y0 + 3.2]) { const v = w * (1 - Math.max(0, y - y0) / 5.4); f.quad(TIMBER, Q(-v, y, 0.16), Q(v, y, 0.16), Q(v, y + 0.18, 0.16), Q(-v, y + 0.18, 0.16), N); } for (const u of [-1.1, -0.36, 0.36, 1.1]) f.quad(TIMBER, Q(u - 0.07, y0, 0.15), Q(u + 0.07, y0, 0.15), Q(u + 0.07, y0 + 5.4 * (1 - (Math.abs(u) + 0.1) / w), 0.15), Q(u - 0.07, y0 + 5.4 * (1 - (Math.abs(u) + 0.1) / w), 0.15), N);
  for (const u of [-0.73, 0, 0.73]) f.window(...((v) => [v[0], v[2]])(Q(u, 0, 0.12)), ...M.n, y0 + 0.5, 0.48, 1.05, { ...o, frame: TIMBER, fw: 0.05, bars: [0, 1] }); p.limb(Q(0, y1, 0.6), Q(0, y1 + 1.4, 0.6), 0.07, 0.03, IRON, 5); p.ball(0.15, IRON, ...Q(0, y1 + 0.8, 0.6));
  for (const t of [2, 9.6]) dormer(p, f, M, t, EAVE, LEAD, SASH, 1, 1.4); for (const [t, b] of [[1, 5], [M.len - 1, 5]]) f.chimney(...off(at(M, t), M.n, -b), EAVE + 3.2, EAVE + 6, 1.6, 0.8, CHIMNEY); F.drain(0.25, p.ground(...at(M, 0.3)), EAVE - 0.6, IRON, 0.16);
  yard(f, q, Y, [1.4, 5.1, ...S], SASH, TRIM);
}
