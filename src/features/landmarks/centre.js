// Inside and beside the moat: the synagogue, Hotel Eggers and Landshövdingeresidenset.
// Plans follow the map outlines. From the map data as well: the hotel's mansard roof and pale front, the synagogue's hipped
// roof and the residence's blue-grey roof. Heights, windows, towers and all details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const SAND = plaster('#dbc79c'), SAND_TRIM = plaster('#efe4c8'), SLATE = paint('#565c60', 'slate'), DOME = metal('#7fae9b');
const PEACH = plaster('#e6ccae'), PEACH_LOW = stone('#cdb99d'), CREAM = plaster('#f4ead8'), MANSARD = metal('#50565a'), COURT = plaster('#d8c8b0');
const ROYAL = plaster('#e6dbbd'), ROYAL_LOW = stone('#cdc4ae'), ROYAL_TRIM = plaster('#f2ecdb'), BLUE_TIN = metal('#6c8087');
const OAK = paint('#4d3522', 'wood'), IRON = paint('#25282a', 0);

export default [
  { name: 'Göteborgs synagoga', at: [324.7, 177.2], origin: [324.7, 177.2], heading: -22.1, door: [17, 0], hall: true, build: synagogue },
  { name: 'Hotel Eggers', at: [306, -98], origin: [319.6, -98.2], heading: 23.5, door: [0, 15.5], build: eggers },
  { name: 'Landshövdingeresidenset', at: [-402, 144.7], origin: [-406.8, 162.1], heading: -15.5, door: [-1.65, -27.5], build: residence },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });
const bay = (e, n, i) => at(e, (e.len * (i + 0.5)) / n);

/** Göteborgs synagoga, 1855: round arches, a gabled front between two stair towers with bulbous copper domes. */
function synagogue(p, f, drop) {
  const EAVE = 10.4, body = rect(-15.2, 14.4, -6.9, 6.9), [north, , south, back] = edges(body), w = { arch: true, frame: SAND_TRIM, fw: 0.2, lit: 1, sill: 0.16 };
  const frieze = (e, y, h = 0.55) => { const n = Math.round(e.len / 0.7); for (let i = 0; i < n; i++) f.block(...bay(e, n, i), ...e.n, 0.32, y - h, y, 0.16, SAND_TRIM); };
  f.band(body, -drop, 0.8, 0.2, C.granite); f.walls(body, 0.8, EAVE, SAND); f.band(body, EAVE - 0.4, EAVE, 0.35, SAND_TRIM);
  f.hip(-15.2, 14.4, -6.9, 6.9, EAVE, 15.4, SLATE, { over: 0.4, end: 5 });
  for (const e of [north, south]) { // the street climbs along the sides: low windows only where they clear it
    const run = e === north ? span(e, 0, 26) : span(e, e.len - 26, e.len);
    f.row(run, 7, 5.8, 1.3, 3.3, { ...w, bars: [1, 3] }); f.row(run, 7, 1.9, 1.1, 2.1, { ...w, bars: [1, 2], skip: (i) => bay(run, 7, i)[0] < 2 }); frieze(run, EAVE - 0.4); f.drains(run, 26 / 7 + 0.52, -drop, EAVE - 0.95, { out: 0.21 });
    for (let i = 0; i <= 7; i++) f.pilaster(run, Math.min(Math.max((26 * i) / 7, 0.35), 25.65), 0.8, EAVE - 0.95, 0.6, 0.18, SAND, false);
    f.band(rect(-15.2, 14.4, -6.9, 6.9), 4.95, 5.15, 0.08, SAND_TRIM);
  }
  frieze(back, EAVE - 0.4); f.row(back, 3, 6, 1.3, 3, { ...w, bars: [1, 3] });
  // Front: three doors, a great window, a gable with a star.
  const F = rect(12, 15.2, -4.2, 4.2), front = edges(F)[1];
  f.band(F, -drop, 0.8, 0.12, C.granite); f.walls(F, 0.8, 12, SAND); f.band(F, 5, 5.3, 0.16, SAND_TRIM); f.band(F, 11.6, 12, 0.3, SAND_TRIM); frieze(front, 11.6);
  for (const o of [-2.5, 0, 2.5]) f.window(15.2, o, 1, 0, 0.8, 1.35, 3.3, { arch: true, glass: OAK, frame: SAND_TRIM, fw: 0.3, out: 0.18, bars: [1, 2], bar: paint('#6b4b30', 'wood') });
  f.window(15.2, 0, 1, 0, 6, 3, 4.6, { ...w, bars: [3, 4], fw: 0.36, out: 0.16 }); for (const o of [-2.9, 2.9]) f.window(15.2, o, 1, 0, 6.2, 0.9, 3.2, { ...w, bars: [0, 3] });
  f.pediment(15.2, 0, 1, 0, 8.4, 12, 3.4, 5, SAND, SAND_TRIM, SLATE, 0.35);
  for (const s of [1, -1]) f.tri(C.gold, ...[0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2 + (s > 0 ? 0 : Math.PI); return [15.32 + (s > 0 ? 0 : 0.03), 13.4 + Math.cos(a) * 0.75, Math.sin(a) * 0.75]; }), [1, 0, 0]);
  p.steps(15.4, 0, 1, 0, 7.4, 0.8, 1);
  for (const s of [-1, 1]) {
    const c = s * 5.7, T = rect(12.4, 15.2, c - 1.4, c + 1.4), TOP = 14.6;
    f.band(T, -drop, 0.8, 0.16, C.granite); f.walls(T, 0.8, TOP, SAND);
    for (const y of [5, 9.9]) f.band(T, y, y + 0.3, 0.16, SAND_TRIM);
    f.band(T, TOP - 0.4, TOP, 0.32, SAND_TRIM); f.quad(DOME, ...p.grow(T, 0.32).map(([x, z]) => [x, TOP, z]), [0, 1, 0]);
    for (const e of edges(T)) { frieze(e, TOP - 0.4, 0.45); f.row(e, 2, 10.9, 0.62, 2.6, { ...w, fw: 0.14, bars: [0, 2], margin: 0.35 }); }
    for (const [y, h] of [[1.8, 2.2], [6.2, 2.8]]) { f.window(15.2, c, 1, 0, y, 0.9, h, { ...w, bars: [0, 2] }); f.window(13.8, s * 7.1, 0, s, y, 0.9, h, { ...w, bars: [0, 2] }); }
    p.cyl(1.25, 1.35, 1.5, 8, SAND_TRIM, 13.8, TOP + 0.75, c);
    p.lathe([[1.4, 0], [1.72, 0.55], [1.75, 1.1], [1.45, 1.85], [0.85, 2.5], [0.35, 3], [0.12, 3.6], [0.05, 4.6]], 14, DOME, 13.8, TOP + 1.5, c); p.ball(0.2, C.gold, 13.8, TOP + 6, c);
  }
}

/** Hotel Eggers, 1859: a pale hotel block on Drottningtorget, rusticated below, with dormers in a dark mansard roof. */
function eggers(p, f, drop) {
  const ring = [[-20.9, -15.3], [-14.9, -14.6], [-14.4, -18.3], [24.6, -14], [21.4, 14.1], [-24.6, 14]], court = [[-9.8, 2.1], [-8.4, -7.9], [10.1, -6], [8.8, 1.9]], EAVE = 15.6, BREAK = 19.2, TOP = 20;
  const w = { frame: CREAM, fw: 0.18, bars: [1, 2], sill: 0.18, lit: 0.45 };
  f.band(ring, -drop, 0.7, 0.18, C.granite); f.walls(ring, 0.7, 4.7, PEACH_LOW); f.band(ring, 4.7, 5.1, 0.3, CREAM); f.walls(ring, 5.1, EAVE, PEACH);
  for (let y = 1.35; y < 4.6; y += 0.62) f.band(ring, y, y + 0.05, 0.03, PEACH); // rustication
  f.band(ring, 8.75, 8.95, 0.12, CREAM); f.band(ring, EAVE - 0.9, EAVE - 0.7, 0.12, CREAM); f.band(ring, EAVE - 0.4, EAVE, 0.6, CREAM);
  const all = edges(ring);
  all.forEach((e, k) => {
    if (e.len < 7) { if (k === 0) for (const y of [5.9, 9.6, 12.6]) f.row(e, 2, y, 1.15, y < 9 ? 2.3 : 1.9, w); return; }
    const n = Math.round(e.len / 3), mid = (n - 1) / 2, dy = [0, 9.6, 12.7];
    f.row(e, n, 0.95, 1.7, 3, { ...w, arch: true, bars: [1, 2], lit: 0.8, skip: (i) => i === Math.floor(mid) });
    f.row(e, n, 5.9, 1.2, 2.3, { ...w, at: (i) => (i % 2 ? { hood: 0.24 } : { pediment: 0.42 }) }); f.row(e, n, dy[1], 1.15, 2, w); f.row(e, n, dy[2], 1.1, 1.6, w);
    f.drains(e, e.len / n, -drop, EAVE - 0.9, { out: 0.31 });
    // Door in the middle, a balcony over it.
    const [x, z] = bay(e, n, Math.floor(mid)), [nx, nz] = e.n;
    f.window(x, z, nx, nz, 0.15, 1.9, 3.7, { proud: 0.17, arch: true, glass: OAK, frame: CREAM, fw: 0.3, out: 0.2, bars: [1, 1], bar: paint('#6a4a30', 'wood') });
    if (e.len > 25) {
      f.block(x, z, nx, nz, 5.4, 4.72, 4.98, 1.3, CREAM); for (const s of [-1, 1]) f.block(x + nz * s * 2.2, z - nx * s * 2.2, nx, nz, 0.35, 3.95, 4.72, 0.9, CREAM);
      const P = (u, d) => [x + nz * u + nx * d, z - nx * u + nz * d], rail = (a, b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.round(len / 0.16); for (const y of [5.05, 5.95]) p.limb([a[0], y, a[1]], [b[0], y, b[1]], 0.03, 0.03, IRON, 4); for (let i = 0; i <= m; i++) p.limb([a[0] + ((b[0] - a[0]) * i) / m, 4.98, a[1] + ((b[1] - a[1]) * i) / m], [a[0] + ((b[0] - a[0]) * i) / m, 5.95, a[1] + ((b[1] - a[1]) * i) / m], 0.014, 0.014, IRON, 3); };
      rail(P(-2.6, 1.2), P(2.6, 1.2)); rail(P(-2.6, 0), P(-2.6, 1.2)); rail(P(2.6, 1.2), P(2.6, 0));
    }
    // Quoins at the corners.
    for (const t of [0.45, e.len - 0.45]) for (let y = 5.2, i = 0; y < EAVE - 1.2; y += 0.6, i++) { const c = at(e, t); f.block(...c, nx, nz, i % 2 ? 0.86 : 0.6, y, y + 0.52, 0.07, CREAM); }
    for (let i = 0; i < n; i++) { const c = bay(e, n, i); f.dormer(c[0] - nx * 0.25, c[1] - nz * 0.25, nx, nz, EAVE + 0.35, 1.5, 2.1, 1.5, MANSARD, MANSARD, { rise: 0.35, frame: CREAM, lit: 0.4 }); }
    for (let i = 0; i < n; i += 4) { const c = at(e, (e.len * i) / n + 0.1); if (i) f.chimney(c[0] - nx * 4.2, c[1] - nz * 4.2, BREAK - 0.5, TOP + 1.8, 1.4, 0.8, PEACH_LOW); }
  });
  // Mansard: a steep lower slope, then nearly flat to the courtyard.
  const o = p.grow(ring, 0.15), t = p.grow(ring, -1.7), T = t.map(([x, z]) => [x, BREAK, z]), K = court.map(([x, z]) => [x, TOP, z]), up = [0, 1, 0];
  o.forEach((a, i) => { const j = (i + 1) % 6; f.quad(MANSARD, [a[0], EAVE, a[1]], [o[j][0], EAVE, o[j][1]], T[j], T[i], up); });
  f.band(t, BREAK - 0.12, BREAK + 0.12, 0.12, CREAM);
  f.tri(MANSARD, T[0], T[1], K[1], up); f.tri(MANSARD, T[1], T[2], K[1], up); f.quad(MANSARD, T[2], T[3], K[2], K[1], up); f.quad(MANSARD, T[3], T[4], K[3], K[2], up); f.quad(MANSARD, T[4], T[5], K[0], K[3], up); f.quad(MANSARD, T[5], T[0], K[1], K[0], up);
  f.walls(court, -drop, TOP, COURT, true);
  for (const e of edges(court)) { const q = { a: e.b, b: e.a, n: [-e.n[0], -e.n[1]], len: e.len }; for (const y of [1.6, 5.9, 9.6, 12.7, 16.4]) f.row(q, Math.round(e.len / 3), y, 1.1, 1.8, { ...w, sill: 0 }); }
}

/** Landshövdingeresidenset: a palace from the 1650s behind a 19th-century front of plaster, facing Stora Hamnkanalen from its slope. */
function residence(p, f, drop) {
  const X = -1.65, EAVE = 16.4, w = { frame: ROYAL_TRIM, fw: 0.2, bars: [1, 2], sill: 0.2, lit: 0.5 }, main = rect(-32.8, 29.5, -26, -10.9);
  const dress = (r, eave, low = true) => {
    f.band(r, -drop, 0.9, 0.2, C.granite); f.walls(r, 0.9, 4.9, low ? ROYAL_LOW : ROYAL); f.band(r, 4.9, 5.25, 0.22, ROYAL_TRIM); f.walls(r, 5.25, eave, ROYAL);
    f.band(r, eave - 0.95, eave - 0.75, 0.12, ROYAL_TRIM); f.band(r, eave - 0.45, eave, 0.6, ROYAL_TRIM);
  };
  dress(main, EAVE); f.hip(-32.8, 29.5, -26, -10.9, EAVE, 21.4, BLUE_TIN, { over: 0.6, end: 7 });
  const [front, east, rear, west] = edges(main), R = rect(X - 8, X + 8, -26.7, -20), mid = edges(R)[0];
  for (let y = 1.5; y < 4.8; y += 0.66) { f.band(main, y, y + 0.06, 0.03, ROYAL); }
  /** Ground floor, tall main floor with gables over the windows, upper floor, low attic windows. */
  const storeys = (e, n, o = {}) => {
    if (!o.high) f.row(e, n, 1.3, 1.45, 2.7, { ...w, arch: 0.35, bars: [1, 2], skip: o.skip });
    f.row(e, n, 6.2, 1.4, 3, { ...w, bars: [1, 3], at: (i) => (i % 2 ? { hood: 0.26 } : { pediment: 0.5 }), skip: o.skipMain }); f.row(e, n, 11.2, 1.3, 2.3, w); f.row(e, n, 14.35, 1.15, 0.95, { ...w, bars: [1, 0], sill: 0 });
  };
  const wing = (front.len - 16) / 2; storeys(span(front, 0.4, wing - 0.4), 7); storeys(span(front, wing + 16.4, front.len - 0.4), 7);
  for (const t of [0.45, wing - 0.5]) f.drains(front, t, -drop, EAVE - 0.95, { out: 0.23 });
  storeys(east, 4, { high: true }); storeys(west, 4); storeys(span(rear, 7.4, 19), 3, { high: true }); storeys(span(rear, 19.2, 47.5), 8, { high: true });
  // Middle part: five bays between tall pilasters, a balcony, a pediment.
  f.band(R, -drop, 0.9, 0.2, C.granite); f.walls(R, 0.9, 4.9, ROYAL_LOW); f.band(R, 4.9, 5.25, 0.22, ROYAL_TRIM); f.walls(R, 5.25, EAVE, ROYAL); f.band(R, EAVE - 0.95, EAVE - 0.75, 0.12, ROYAL_TRIM); f.band(R, EAVE - 0.45, EAVE, 0.6, ROYAL_TRIM);
  storeys(mid, 5, { skip: (i) => i === 2 }); for (let i = 0; i <= 5; i++) f.pilaster(mid, Math.min(Math.max(3.2 * i, 0.45), 15.55), 5.25, 14, 0.62, 0.22, ROYAL_TRIM);
  f.pediment(X, -26.7, 0, -1, 16, EAVE, 3.2, 8, ROYAL, ROYAL_TRIM, BLUE_TIN, 0.6);
  f.window(X, -26.7, 0, -1, 0.35, 2.3, 3.9, { proud: 0.17, arch: true, glass: OAK, frame: ROYAL_TRIM, fw: 0.3, out: 0.25, bars: [1, 1], bar: paint('#6d4c31', 'wood') });
  for (const u of [-2.4, -1.6, 1.6, 2.4]) { f.block(X + u, -26.7, 0, -1, 0.32, 4.2, 4.82, 1, ROYAL_TRIM); f.block(X + u, -26.7, 0, -1, 0.26, 3.75, 4.2, 0.55, ROYAL_TRIM); }
  p.box(5.8, 0.38, 1.5, ROYAL_TRIM, X, 5.01, -27.45);
  for (const [a, b] of [[[2.7, -28.05], [-2.7, -28.05]], [[2.7, -26.9], [2.7, -28.05]], [[-2.7, -28.05], [-2.7, -26.9]]]) f.balustrade([X + a[0], a[1]], [X + b[0], b[1]], 5.2, ROYAL_TRIM);
  // Wings up the slope, their lower floors lost in the hill.
  const W = rect(-33, -18.2, -11.2, 13.5), E = rect(10.4, 22.2, -11.2, 18.5), Q = rect(19.4, 29.2, 11.6, 27), N = rect(10.4, 14.1, 18.4, 24.2);
  const plain = (r, eave, ridge, end) => { f.walls(r, -drop, eave, ROYAL); f.band(r, eave - 0.45, eave, 0.45, ROYAL_TRIM); f.hip(r[0][0], r[1][0], r[0][1], r[2][1], eave, ridge, BLUE_TIN, { over: 0.45, end }); };
  plain(W, 15.6, 20.2, 6); plain(E, 15.6, 19.6, 5); plain(Q, 17.4, 20.8, 4.5); f.walls(N, -drop, 15.6, ROYAL); f.quad(BLUE_TIN, ...p.grow(N, 0.3).map(([x, z]) => [x, 15.6, z]), [0, 1, 0]);
  const upper = (e, n) => { for (const y of [6.8, 11.3]) f.row(e, n, y, 1.25, 2.3, w); };
  const [, we, ws, ww] = edges(W), [, ee, , ew] = edges(E), [, qe, qs, qw] = edges(Q);
  f.band(W, 5.9, 6.15, 0.12, ROYAL_TRIM); f.row(ww, 7, 3.3, 1.2, 1.6, { ...w, bars: [1, 1], skip: (i) => bay(ww, 7, i)[1] > -3 }); // the hill covers the rest
  upper(we, 7); upper(ws, 4); upper(ww, 7); upper(span(ee, 0.5, 22), 6); upper(span(ew, 7.6, 29), 6); for (const [e, n] of [[qe, 4], [qs, 3], [qw, 2]]) f.row(e, n, 14, 1.2, 1.9, w);
  for (const [x, z, y] of [[-24, -18.5, 24], [-12, -18.5, 24], [9, -18.5, 24], [21, -18.5, 24], [-25.6, 2, 22.6], [16.3, 4, 22]]) f.chimney(x, z, 18, y, 1.8, 0.9, ROYAL_LOW);
}
