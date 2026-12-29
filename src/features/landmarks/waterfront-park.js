// Kristus Konungens katolska kyrka. The plan follows the map's outline, slightly simplified; everything else is an interpretation.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect, threshold } from './facade.js';
import { buttress, corbels, feet, gableCorbels, lantern, niches } from './masonry.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step');
const CLINKER = brick('#b09a78'), CLINKER_TRIM = stone('#d6ccb6'), CLINKER_DARK = brick('#8f7c60'), VERDIGRIS = metal('#8ab09f');
const OAK = paint('#4a3424', 'wood'), OAK_BAR = paint('#694a31', 'wood'), LOUVRE = paint('#2c2a27', 'wood'), ROSE = paint('#c9a765', 'paneLit');

export default [
  { name: 'Kristus Konungens katolska kyrka', at: [657.2, 322], origin: [657.2, 322], heading: -143.7, door: [-22, 0], hall: true, build: catholic },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });

/** Kristus Konungens katolska kyrka: plain light brick, narrow windows, a tower at the street corner and a parish house behind. */
function catholic(p, f, drop) {
  const nave = rect(-20, 7.6, -6.6, 6.6), tower = rect(-19, -11.3, -11.2, -6.4), neck = rect(7.4, 10.2, -4.6, 4.4), house = rect(9.4, 20, -11, 11.1), E = 9.8, T = 21.5;
  const w = { frame: CLINKER_TRIM, fw: 0.12, bars: [1, 2], sill: 0.14 }, slit = { ...w, arch: true, lit: 1, bars: [1, 6], hood: 0 };
  const dress = (r, eave, cap = 0.3) => { f.band(r, -drop, 0.7, 0.14, C.granite); f.walls(r, 0.7, eave, CLINKER); f.band(r, eave - 0.35, eave, cap, CLINKER_TRIM); };
  dress(nave, E); f.hip(-20, 7.6, -6.6, 6.6, E, 14.6, VERDIGRIS, { over: 0.4, end: 0, wall: CLINKER });
  const [north, , south, front] = edges(nave);
  for (const e of [south, north]) corbels(f, e, E - 0.35, CLINKER_DARK, { pitch: 0.75, h: 0.4, d: 0.2 });
  gableCorbels(f, -20, 0, -1, 0, 6.6, E + 0.1, 14.3, CLINKER_DARK, { pitch: 0.7 }); niches(f, -20, 0, -1, 0, 10.6, CLINKER_DARK, { n: 5, pitch: 1.1, w: 0.55, h: 1, rise: 0.75 });
  for (const y of [1.9, 8.9]) f.band(nave, y, y + 0.16, 0.05, CLINKER_DARK);
  for (const t of [0.45, front.len - 0.45]) { buttress(f, ...at(front, t), ...front.n, 0.9, -drop, [[8.2, 0.4]], CLINKER, CLINKER_TRIM); buttress(f, ...at(front, t), ...front.n, 1.08, -drop, [[0.7, 0.5]], C.granite, C.granite, 0.4); }
  f.row(span(south, 0.6, south.len - 0.6), 7, 2.8, 1, 5.4, slit); f.row(span(north, 9.4, north.len - 0.6), 5, 2.8, 1, 5.4, slit);
  for (const [e, a, n] of [[south, 0.6, 7], [north, 9.4, 5]]) for (let i = a > 1 ? 1 : 0; i <= n; i++) { const q = at(span(e, a, e.len - 0.6), ((e.len - 0.6 - a) * i) / n); buttress(f, ...q, ...e.n, 0.6, -drop, [[5.4, 0.62], [8.3, 0.34]], CLINKER, CLINKER_TRIM); buttress(f, ...q, ...e.n, 0.76, -drop, [[0.7, 0.72]], C.granite, C.granite, 0.4); }
  // Front: a deep stone doorway, a round window and a cross on the gable.
  f.block(-20, 0, -1, 0, 5.4, -drop, 5.5, 0.35, CLINKER_TRIM); f.block(-20.35, 0, -1, 0, 4.1, -drop, 5.1, 0.35, CLINKER_TRIM); f.block(-20, 0, -1, 0, 5.7, 5.5, 5.72, 0.5, CLINKER_TRIM); feet(f, -20, 0, -1, 0, 2.1, 2.78, -drop, 0.85, 0.42, C.granite);
  f.window(-20.7, 0, -1, 0, 0.45, 2.3, 4, { arch: true, glass: OAK, frame: CLINKER_TRIM, fw: 0.34, out: 0.12, bars: [1, 2], bar: OAK_BAR, depth: 0.7 }); p.steps(-20.75, 0, -1, 0, 4.4, 0.45, 1.2);
  for (const z of [-2.35, 2.35]) lantern(p, -20.35, 2.5, z, -1, 0);
  // Round window: eight petals round a small circle, in a stone ring.
  { const Y = 7.9, X = -20, N = [-1, 0, 0], T = (r, a, d) => [X - d, Y + Math.sin(a) * r, Math.cos(a) * r], ringOf = (r0, r1, d, hex, n = 28) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; f.quad(hex, T(r0, a, d), T(r1, a, d), T(r1, b, d), T(r0, b, d), N); f.quad(hex, T(r1, a, 0), T(r1, b, 0), T(r1, b, d), T(r1, a, d), [0, Math.sin(a), Math.cos(a)]); f.quad(hex, T(r0, a, 0), T(r0, b, 0), T(r0, b, d), T(r0, a, d), [0, -Math.sin(a), -Math.cos(a)]); } };
    p.disc(1.4, ROSE, X, Y, 0, -1, 0, 0.07); ringOf(1.32, 1.72, 0.16, CLINKER_TRIM); ringOf(1.72, 1.98, 0.07, CLINKER_DARK); ringOf(0.3, 0.42, 0.12, CLINKER_TRIM, 14);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, u = 0.045; f.quad(CLINKER_TRIM, T(0.4, a - u * 2.4, 0.1), T(1.36, a - u, 0.1), T(1.36, a + u, 0.1), T(0.4, a + u * 2.4, 0.1), N); for (let k = 0; k < 4; k++) { const m = a + Math.PI / 8, q = (j) => { const c = (j / 4) * Math.PI - Math.PI / 2; return m + Math.sin(c) * 0.36; }, h = (j) => 0.98 + Math.cos((j / 4) * Math.PI - Math.PI / 2) * 0.24; f.quad(CLINKER_TRIM, T(h(k), q(k), 0.1), T(h(k + 1), q(k + 1), 0.1), T(1.36, q(k + 1), 0.1), T(1.36, q(k), 0.1), N); } } }
  f.row(span(front, 0.7, 3.6), 1, 2.8, 0.8, 4.4, slit); f.row(span(front, front.len - 3.6, front.len - 0.7), 1, 2.8, 0.8, 4.4, slit);
  p.box(0.14, 2, 0.14, C.gold, -20.3, 15.9, 0); p.box(0.14, 0.14, 1.1, C.gold, -20.3, 16.2, 0);
  // Tower.
  dress(tower, T, 0.25); f.band(tower, 15.6, 15.9, 0.26, CLINKER_TRIM); f.band(tower, 8.9, 9.06, 0.05, CLINKER_DARK); f.band(tower, 1.9, 2.06, 0.05, CLINKER_DARK);
  edges(tower).forEach((e, i) => { for (const t of [0.42, e.len - 0.42]) f.pilaster(e, t, 0.7, T - 0.35, 0.84, 0.16, CLINKER, false); const s = span(e, 0.9, e.len - 0.9); if (i !== 2) corbels(f, s, 15.6, CLINKER_DARK, { pitch: 0.6, h: 0.5, d: 0.18 }); corbels(f, s, T - 0.35, CLINKER_DARK, { pitch: 0.6, h: 0.4, d: 0.18 }); });
  gableCorbels(f, -19, -8.8, -1, 0, 2.4, T + 0.1, 24.1, CLINKER_DARK, { pitch: 0.6, w: 0.32, h: 0.32 }); gableCorbels(f, -11.3, -8.8, 1, 0, 2.4, T + 0.1, 24.1, CLINKER_DARK, { pitch: 0.6, w: 0.32, h: 0.32 }); f.hip(-19, -11.3, -11.2, -6.4, T, 24.4, VERDIGRIS, { over: 0.3, end: 0, wall: CLINKER });
  edges(tower).forEach((e, i) => { f.row(e, i % 2 ? 2 : 3, 16.7, 0.95, 3.4, { ...w, arch: true, glass: LOUVRE, bars: [0, 8], margin: 0.95, depth: 0.4 }); if (i !== 2) f.row(e, 1, 4, 0.6, 2.2, { ...slit, bars: [0, 2] }); if (i !== 2) f.row(e, 1, 9.6, 0.6, 2.2, { ...slit, bars: [0, 2] }); });
  p.cyl(0.05, 0.05, 1.2, 6, C.gold, -15.15, 25, -8.8); p.box(0.12, 1.9, 0.12, C.gold, -15.15, 26.2, -8.8); p.box(1.1, 0.12, 0.12, C.gold, -15.15, 26.5, -8.8);
  // Parish house, joined to the church by a lower link.
  dress(neck, 8); f.quad(VERDIGRIS, ...neck.map(([a, b]) => [a, 8, b]), [0, 1, 0]);
  dress(house, 11.4); for (const e of edges(house)) { corbels(f, e, 11.05, CLINKER_DARK, { pitch: 0.75, h: 0.3, d: 0.18 }); } f.band(house, 4.25, 4.41, 0.05, CLINKER_DARK); f.hip(9.4, 20, -11, 11.1, 11.4, 14.2, VERDIGRIS, { over: 0.4, end: 4.5 });
  edges(house).forEach((e, i) => { if (i === 1) return; const n = i === 3 ? 6 : 3; for (const y of [1.6, 4.9, 8.2]) f.row(e, n, y, 1.2, 1.7, { ...w, lit: 0.5, skip: (k) => (i === 3 && (k === 2 || k === 3)) || (i === 0 && k === 1 && y < 2) }); });
  { const [x, z] = at(edges(house)[0], 5.3); const sill = threshold(p, x, z, 0, -1, 1.4); f.window(x, z, 0, -1, sill, 1.4, 2.1 - sill, { proud: 0.15, glass: OAK, frame: CLINKER_TRIM, fw: 0.2, out: 0.12, bars: [1, 1], bar: OAK_BAR, hood: 0.6 }); }
}
