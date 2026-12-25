// Inside the moat: Hotel Eggers. The plan follows the map outline, and the mansard roof and pale front come from the map data as well.
// Heights, windows and all details are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const PEACH = plaster('#e6ccae'), PEACH_LOW = stone('#cdb99d'), CREAM = plaster('#f4ead8'), MANSARD = metal('#50565a'), COURT = plaster('#d8c8b0');
const OAK = paint('#4d3522', 'wood'), IRON = paint('#25282a', 0);

export default [
  { name: 'Hotel Eggers', at: [306, -98], origin: [319.6, -98.2], heading: 23.5, door: [0, 15.5], build: eggers },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const bay = (e, n, i) => at(e, (e.len * (i + 0.5)) / n);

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
