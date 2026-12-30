// Göteborgs domkyrka, 1815 (architect Carl Wilhelm Carlberg): yellow Flensburg brick with sandstone, four columns the full
// height of the front, a square tower, and on top of it a clock storey, a dome and a lantern in dark copper; 52.85 m to the cross.
// The plan follows the map. Heights, openings and mouldings of the front and the tower are measured in a photo of May 2023 on
// the city's own guide pages, the nave roof in the city's aerial photo of 2025. That the long sides have round-arched recesses, and the arms
// pediments without columns, is said in a report of the city museum (2021:09); how large their windows are is a guess.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const BRICK = paint('#a8967d', 'yellow'), WORN = paint('#9c8f7c', 'yellow'), RECESS = paint('#9b886f', 'yellow'), STONE = paint('#cfbd9c', 'ochre'), SHADE = paint('#b7a486', 'ochre'), PLASTER = paint('#d2b893', 'ochre'), DRUM = paint('#c6b7a4', 'ochre'), JOINT = paint('#a39482', 0), FOOT = paint('#85776a', 'granite');
const DARK = paint('#58635f', 'copper'), WALL = paint('#616d6c', 0), GREEN = paint('#6b887d', 0), DOME = paint('#6d7f77', 'copper'), ARMS = paint('#7fa793', 'copper'), NAVE = paint('#878d8c', 'copper'), SEAM = paint('#5b625f', 0);
const LOUVRE = paint('#3b302a', 0), SASH = paint('#8f9a98', 0), DOOR = paint('#6d7683', 0), IRON = paint('#5d8a7d', 0), PIPE = paint('#3d4441', 0);

const MID = 0.35, FRONT = -5.9, SILL = 1.1, FRIEZE = 12.1, CORNICE = 14.6, ATTIC = 20.1, SHAFT = 31.2, DECK = 32.9, CLOCK = 41.5;
const BODY = rect(FRONT, 6.9, -11.9, 12.6), TOWER = rect(-5.6, 6.2, MID - 5.9, MID + 5.9);
const APSE = [[42.6, -11.9], [46.3, -10.6], [49.7, -8], [51.7, -4.6], [52.4, 0.5], [51.9, 4], [50.1, 7.4], [46.9, 10.2], [42.6, 12.6]];
const ARM = [16.2, 30.5], PIERS = [-1, 1].map((s) => rect(-8.1, FRONT, MID + s * 4.75 - 1.95, MID + s * 4.75 + 1.95));

export default [{ name: 'Göteborgs domkyrka', at: [-90, 297], origin: [-111.7, 299.1], heading: 6.62, door: [-8.5, MID], solids: PIERS, build: church }];

function church(p, f, drop, ground) {
  const b = -drop, face = (x, z, nx, nz) => (u, v, d) => [x + nz * u + nx * d, v, z - nx * u + nz * d], on = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len, ...e.n];
  /** Little blocks under a cornice: seen from below and from both sides, never from above. */
  const teeth = ([x, z, nx, nz], len, y, w, h, d, gap, hex = STONE) => {
    const P = face(x, z, nx, nz), n = Math.floor(len / gap);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * gap, q = w / 2;
      f.quad(hex, P(u - q, y, d), P(u + q, y, d), P(u + q, y + h, d), P(u - q, y + h, d), [nx, 0, nz]);
      f.quad(SHADE, P(u - q, y, 0), P(u + q, y, 0), P(u + q, y, d), P(u - q, y, d), [0, -1, 0]);
      for (const s of [-1, 1]) f.quad(SHADE, P(u + s * q, y, 0), P(u + s * q, y, d), P(u + s * q, y + h, d), P(u + s * q, y + h, 0), [nz * s, 0, -nx * s]);
    }
  };
  /** Band of stone, dentils and cornice on a wall that ends at CORNICE. */
  const crown = (ring, skip = []) => {
    f.band(ring, FRIEZE, FRIEZE + 0.2, 0.12, STONE); f.walls(p.grow(ring, 0.06), FRIEZE + 0.2, 13.75, STONE);
    f.band(ring, 14.0, 14.28, 0.42, STONE); f.band(ring, 14.28, CORNICE, 0.62, STONE);
    edges(ring).forEach((e, i) => { if (!skip.includes(i)) teeth(on(e, e.len / 2), e.len, 13.75, 0.17, 0.25, 0.24, 0.34); });
  };
  const GLAZED = { frame: STONE, bar: SASH, fw: 0.24, out: 0.1, lit: 0.25 };
  /** Two slanting mouldings of a pediment `half` wide between y0 and y1, on a wall point. */
  const rake = (w, half, y0, y1, t, d, hex, back = 0) => {
    const P = face(...w), [, , nx, nz] = w;
    for (const s of [-1, 1]) {
      const q = (u, v, o) => P(s * u, v, o);
      f.quad(hex, q(half, y0, d), q(0, y1, d), q(0, y1 - t, d), q(half, y0 - t * 0.4, d), [nx, 0, nz]);
      f.quad(hex === GREEN ? DARK : SHADE, q(half, y0 - t * 0.4, 0), q(0, y1 - t, 0), q(0, y1 - t, d), q(half, y0 - t * 0.4, d), [0, -1, 0]);
      f.quad(hex, q(half, y0, -back), q(0, y1, -back), q(0, y1, d), q(half, y0, d), [0, 1, 0]);
    }
  };
  /** Pediment on a wall point: field, dentils along the slopes, mouldings. */
  const pediment = (w, half, y0, y1, back) => {
    const P = face(...w), N = [w[2], 0, w[3]], l = Math.hypot(half, y1 - y0), n = Math.floor(l / 0.34);
    f.tri(PLASTER, P(-half + 0.5, y0, 0), P(half - 0.5, y0, 0), P(0, y1 - 0.3, 0), N);
    rake(w, half, y0 + 0.12, y1, 0.42, 0.6, STONE, back); rake(w, half - 0.4, y0 - 0.02, y1 - 0.42, 0.16, 0.3, STONE);
    for (const s of [-1, 1]) for (let i = 2; i < n - 1; i++) { const t = (i + 0.5) / n, u = s * (half - 0.4) * (1 - t), v = y0 + (y1 - y0 - 0.42) * t - 0.36; f.block(w[0] + w[3] * u, w[1] - w[2] * u, w[2], w[3], 0.16, v, v + 0.24, 0.2, STONE); }
  };

  // Brick walls on a granite foot.
  const NAVE_RING = [[6.9, -11.9], ...APSE, [6.9, 12.6]], [, , , west] = edges(BODY);
  for (const ring of [BODY, NAVE_RING, rect(...ARM, -20.5, 20.5)]) {
    f.band(ring, b, SILL - 0.12, 0.14, FOOT); f.band(ring, SILL - 0.12, SILL, 0.08, FOOT);
    f.walls(ring, SILL, FRIEZE, BRICK); f.walls(ring, FRIEZE, CORNICE, BRICK);
    // The street climbs nearly five metres from the front to the choir, and the foot climbs with it in steps.
    for (const e of edges(ring)) for (let n = Math.ceil(e.len / 5), i = 0; i < n; i++) {
      const l = e.len / n, w = on(e, l * (i + 0.5)), high = Math.max(...[0, 0.5, 1].map((k) => { const [x, z, nx, nz] = on(e, l * (i + k)); return ground(x + nx * 0.6, z + nz * 0.6); })) + 0.75;
      if (high > SILL + 0.1) { f.block(...w, l + 0.1, 0.5, high, 0.13, FOOT); f.block(...w, l + 0.14, high, high + 0.12, 0.17, FOOT); }
    }
  }
  crown(BODY, [1]); crown(NAVE_RING, [NAVE_RING.length - 1]); crown(rect(...ARM, -20.5, 20.5));

  // The front beside the columns: a window under a small pediment, and one under a straight ledge.
  for (const s of [-1, 1]) {
    const w = [FRONT, MID + s * 9, -1, 0], [x, z] = w;
    f.window(...w, 2.1, 1.5, 3.1, { ...GLAZED, bars: [2, 4], sill: 0.25 });
    f.block(x, z, -1, 0, 2.5, 5.45, 5.65, 0.3, STONE); f.tri(STONE, [x - 0.18, 5.65, z - 1.2], [x - 0.18, 5.65, z + 1.2], [x - 0.18, 6.25, z], [-1, 0, 0]); rake([x, z, -1, 0], 1.35, 5.68, 6.42, 0.16, 0.32, STONE);
    f.window(...w, 7.5, 1.5, 2.8, { ...GLAZED, bars: [2, 3], sill: 0.25 });
    f.block(x, z, -1, 0, 2.2, 10.54, 10.9, 0.1, STONE); f.block(x, z, -1, 0, 2.6, 10.9, 11.08, 0.32, STONE);
    f.window(...w, 16.4, 1.5, 1.2, { ...GLAZED, frame: RECESS, fw: 0.1, out: 0.03, bars: [2, 1] });
    for (const [u, v0, v1, wide] of [[-1.55, 15.4, 18.7, 0.09], [1.55, 15.4, 18.7, 0.09], [0, 15.4, 15.49, 3.1], [0, 18.61, 18.7, 3.1]]) f.block(x, z + u, -1, 0, wide, v0, v1, 0.04, RECESS);
    f.drain(west, west.len / 2 + s * 6.95 - 0.02, b, ATTIC - 0.6, { out: 0.1, hex: PIPE });
  }
  // Between the columns: plaster, a small window, a half-round one over the door in a frame of sandstone.
  const wall = [FRONT, MID, -1, 0], inner = [FRONT - 0.12, MID, -1, 0], P = face(...wall);
  f.block(...wall, 13, 0.4, FRIEZE, 0.12, PLASTER); f.block(...wall, 13, b, 0.4, 0.16, FOOT);
  f.window(...inner, 9.9, 2.1, 1.2, { ...GLAZED, fw: 0.1, out: 0.05, bars: [2, 1] });
  f.block(...inner, 5.6, 9.1, 9.24, 0.08, STONE); f.block(...inner, 5, 6.35, 6.6, 0.16, STONE);
  f.window(...inner, 6.62, 3.6, 1.8, { ...GLAZED, arch: true, fw: 0.42, out: 0.08, bars: [0, 0] });
  for (let i = 1; i < 9; i++) { const a = (Math.PI * i) / 9, c = Math.cos(a), s = Math.sin(a), t = 0.03, q = (r, k, d) => P(c * r - s * t * k, 6.62 + s * r + c * t * k, d); f.quad(SASH, q(0.5, -1, 0.17), q(0.5, 1, 0.17), q(1.8, 1, 0.17), q(1.8, -1, 0.17), [-1, 0, 0]); }
  for (const r of [0.5, 1.2]) for (let i = 0; i < 9; i++) { const A = (k, q) => { const a = (Math.PI * k) / 9; return P(Math.cos(a) * q, 6.62 + Math.sin(a) * q, 0.17); }; f.quad(SASH, A(i, r - 0.03), A(i, r + 0.03), A(i + 1, r + 0.03), A(i + 1, r - 0.03), [-1, 0, 0]); }
  f.block(...inner, 3.9, 0, 6.35, 0.06, STONE);
  f.window(FRONT - 0.18, MID, -1, 0, 0.12, 2.7, 5.1, { frame: DRUM, fw: 0.42, out: 0.14, glass: DOOR, bars: [1, 1], door: true, fan: false, bar: DOOR });
  f.block(...wall, 3.4, b, 0.12, 1.1, FOOT);
  // Four columns in pairs on two long blocks of granite, the beams they carry, and the pediment.
  PIERS.forEach((r) => { f.walls(r, b, 0.92, FOOT); f.band(r, 0.92, 1.1, 0.06, FOOT); f.quad(FOOT, ...r.map(([x, z]) => [x, 1.1, z]), [0, 1, 0]); });
  for (const u of [-5.7, -3.8, 3.8, 5.7]) {
    p.lathe([[1.0, 0], [1.0, 0.14], [0.93, 0.24], [0.86, 0.3], [0.86, 3.4], [0.83, 6.2], [0.73, 10.1], [0.73, 10.2], [0.78, 10.24], [0.78, 10.32], [0.74, 10.36], [0.75, 10.5], [0.96, 10.72], [0.96, 10.78]], 32, DRUM, -7.02, 1.1, MID + u);
    for (let y = 1.3; y < 9.6; y += 1.02) { const q = (y < 3.4 ? 0.86 : y < 6.2 ? 0.86 - ((y - 3.4) / 2.8) * 0.03 : 0.83 - ((y - 6.2) / 3.9) * 0.1) + 0.012; p.cyl(q, q, 0.03, 32, JOINT, -7.02, y + 1.1, MID + u); }
    p.box(2, 0.24, 2, STONE, -7.02, FRIEZE - 0.1, MID + u);
  }
  const beam = rect(-7.95, FRONT, MID - 6.75, MID + 6.75), [side0, , side1, lead] = edges(beam);
  f.walls(beam, FRIEZE, 13.75, STONE); f.quad(SHADE, ...beam.map(([x, z]) => [x, FRIEZE, z]), [0, -1, 0]);
  f.band(beam, 12.62, 12.76, 0.08, STONE); f.band(beam, 14.0, 14.28, 0.42, STONE); f.band(beam, 14.28, CORNICE, 0.62, STONE);
  f.walls(beam, 13.75, 14, STONE); for (const e of [side0, side1, lead]) teeth(on(e, e.len / 2), e.len, 13.75, 0.17, 0.25, 0.24, 0.34);
  const over = [-7.95, MID, -1, 0];
  for (const s of [-1, 1]) for (const u of [3.8, 5.7]) for (const k of [-0.25, 0, 0.25]) f.block(-7.95, MID + s * u + k, -1, 0, 0.14, 12.8, 13.72, 0.07, SHADE); // three upright strips over every column
  f.block(...over, 5, 12.8, 13.72, 0.05, SHADE); f.block(...over, 4.5, 12.92, 13.6, 0.08, DRUM);
  pediment(over, 7.35, CORNICE, 17.7, 2.05);

  // The storey behind the pediment, as wide as the church; its middle carries the tower and stands a little forward.
  const mid = rect(FRONT - 0.25, 6.9, MID - 6.3, MID + 6.3);
  f.walls(BODY, CORNICE, ATTIC, BRICK); f.walls(mid, CORNICE, ATTIC, BRICK); f.band(BODY, CORNICE, CORNICE + 0.35, 0.2, DARK);
  for (const r of [BODY, mid]) { f.band(r, 19.25, 19.45, 0.12, STONE); f.band(r, 19.45, 19.75, 0.3, STONE); f.band(r, 19.75, ATTIC, 0.55, STONE); }
  f.quad(DARK, ...BODY.map(([x, z]) => [x, ATTIC + 0.01, z]), [0, 1, 0]);
  const X = FRONT - 0.25; // round window
  p.disc(0.85, RECESS, X, 18.2, MID, -1, 0, 0.05); p.disc(0.68, paint('#4a6472', 'pane'), X, 18.2, MID, -1, 0, 0.08);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 6, c = Math.cos(a) * 0.68, s = Math.sin(a) * 0.68; p.limb([X - 0.09, 18.2 - s, MID - c], [X - 0.09, 18.2 + s, MID + c], 0.02, 0.02, SASH, 4); }
  for (const r of [0.3, 0.68]) for (let i = 0; i < 12; i++) { const q = (k) => [X - 0.1, 18.2 + Math.sin((k * Math.PI) / 6) * r, MID + Math.cos((k * Math.PI) / 6) * r]; p.limb(q(i), q(i + 1), 0.025, 0.025, SASH, 4); }
  // Green iron railing round the terraces on both sides of the tower.
  const rail = (a, c) => {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.max(1, Math.round(l / 1.3)), at = (t, y) => [a[0] + (c[0] - a[0]) * t, y, a[1] + (c[1] - a[1]) * t];
    for (const y of [ATTIC + 0.12, ATTIC + 0.98]) p.limb(at(0, y), at(1, y), 0.035, 0.035, IRON, 4);
    for (let i = 0; i <= n; i++) p.limb(at(i / n, ATTIC), at(i / n, ATTIC + 1.02), 0.04, 0.04, IRON, 4);
    for (let i = 0; i < n; i++) { p.limb(at(i / n, ATTIC + 0.12), at((i + 1) / n, ATTIC + 0.98), 0.022, 0.022, IRON, 4); p.limb(at(i / n, ATTIC + 0.98), at((i + 1) / n, ATTIC + 0.12), 0.022, 0.022, IRON, 4); }
  };
  for (const [z0, z1] of [[-11.8, MID - 6.3], [12.5, MID + 6.3]]) { rail([FRONT + 0.1, z1], [FRONT + 0.1, z0]); rail([FRONT + 0.1, z0], [6.8, z0]); rail([6.8, z0], [6.8, z1]); }

  // Tower: brick with corner strips, one window below and three above, a deep cornice on brackets.
  f.walls(TOWER, ATTIC, SHAFT, WORN); f.band(TOWER, ATTIC, ATTIC + 0.75, 0.32, WORN); f.band(TOWER, ATTIC + 0.75, ATTIC + 0.95, 0.4, STONE);
  for (const e of edges(TOWER)) {
    for (const s of [1.35, e.len - 1.35]) f.block(...on(e, s), 2.7, ATTIC + 0.95, SHAFT, 0.12, WORN);
    const w = on(e, e.len / 2), [x, z, nx, nz] = w, L = { glass: LOUVRE, door: false, frame: RECESS, bar: LOUVRE, fw: 0.14, out: 0.05, bars: [0, 0], depth: 0.35 };
    f.window(...w, 21.7, 1.6, 2.7, { ...L, frame: SHADE, fw: 0.2 }); f.window(...w, 26.6, 1.85, 3.3, { ...L, arch: true }); f.block(x, z, nx, nz, 2.4, 26.3, 26.46, 0.18, STONE);
    for (const s of [-1, 1]) f.window(x + nz * s * 2.45, z - nx * s * 2.45, nx, nz, 26.8, 1.15, 2.6, L);
    teeth(w, e.len + 0.5, 31.75, 0.34, 0.45, 0.62, 0.78);
  }
  f.band(TOWER, SHAFT, SHAFT + 0.2, 0.2, STONE); f.walls(p.grow(TOWER, 0.12), SHAFT + 0.2, 32.2, STONE); f.band(TOWER, 32.2, 32.5, 0.75, STONE); f.band(TOWER, 32.5, DECK, 0.95, STONE);
  f.quad(DARK, ...p.grow(TOWER, 0.95).map(([x, z]) => [x, DECK + 0.01, z]), [0, 1, 0]);
  // Copper parapet with balusters.
  const guard = p.grow(TOWER, -0.25), top = DECK + 1.35, cx = 0.3;
  f.walls(p.grow(guard, 0.12), DECK, DECK + 0.45, DARK); f.band(guard, top - 0.2, top, 0.12, DARK); f.walls(p.grow(guard, -0.25), DECK, top, DARK, true); f.quad(DARK, ...p.grow(guard, 0.12).map(([x, z]) => [x, DECK + 0.45, z]), [0, 1, 0]);
  for (const e of edges(guard)) {
    for (const t of [0.7, 3.9, e.len - 3.9, e.len - 0.7]) f.block(...on(e, t), t < 1 || t > e.len - 1 ? 1.4 : 0.6, DECK + 0.45, top - 0.2, 0.08, DARK);
    for (let t = 1.65; t < e.len - 1.5; t += 0.36) if (Math.abs(t - 3.9) > 0.4 && Math.abs(t - e.len + 3.9) > 0.4) { const [x, z] = on(e, t); p.lathe([[0.07, 0], [0.12, 0.2], [0.05, 0.5], [0.08, 0.7]], 6, GREEN, x, DECK + 0.45, z); }
  }
  // The clock storey: four broad faces with a pediment each, and narrow ones between them with a round window.
  const H = 4.5, K = 2.75, eight = (h, k) => [[-h, -k], [-k, -h], [k, -h], [h, -k], [h, k], [k, h], [-k, h], [-h, k]].map(([x, z]) => [cx + x, MID + z]), ring = eight(H, K);
  f.walls(ring, DECK, CLOCK - 1.1, WALL); f.band(ring, DECK, DECK + 1.5, 0.15, DARK);
  f.band(ring, 40.3, 40.5, 0.12, GREEN); f.walls(p.grow(ring, 0.05), 40.5, 40.95, DARK); f.band(ring, 40.95, 41.2, 0.35, GREEN); f.band(ring, 41.2, CLOCK, 0.55, GREEN);
  f.quad(DARK, ...[0, 1, 4, 5].map((i) => p.grow(ring, 0.5)[i]).map(([x, z]) => [x, CLOCK, z]), [0, 1, 0]); f.quad(DARK, ...[2, 3, 6, 7].map((i) => p.grow(ring, 0.5)[i]).map(([x, z]) => [x, CLOCK, z]), [0, 1, 0]);
  for (const e of edges(ring)) {
    const w = on(e, e.len / 2), [x, z, nx, nz] = w, Q = face(...w), N = [nx, 0, nz];
    if (e.len < 4) { // narrow face
      p.disc(0.56, GREEN, x, 39.2, z, nx, nz, 0.08); p.disc(0.38, C.dark, x, 39.2, z, nx, nz, 0.1); p.disc(0.42, C.dark, x, 35.1, z, nx, nz, 0.08);
      f.block(x, z, nx, nz, 1.5, 35.9, 36.05, 0.06, GREEN); continue;
    }
    for (const u of [-2.25, 2.25]) {
      const o = [x + nz * u, z - nx * u, nx, nz];
      f.block(...o, 0.8, DECK + 1.5, 40.3, 0.28, WALL); f.block(...o, 0.95, 39.2, 40.3, 0.36, GREEN); f.block(...o, 1.1, 40.1, 40.3, 0.46, GREEN); f.block(...o, 0.95, DECK + 1.5, DECK + 1.8, 0.36, GREEN);
      for (const k of [-0.26, 0, 0.26]) f.block(x + nz * (u + k), z - nx * (u + k), nx, nz, 0.05, 34.8, 39.1, 0.31, DARK);
      for (const k of [-0.2, 0.2]) f.block(x + nz * (u + k), z - nx * (u + k), nx, nz, 0.14, 39.35, 39.95, 0.44, GREEN);
    }
    f.window(...w, 34.75, 1.7, 2.6, { glass: LOUVRE, door: false, frame: DARK, fw: 0.2, out: 0.12, bar: DARK, bars: [3, 3] }); f.block(...w, 2.5, 37.6, 37.8, 0.4, GREEN);
    p.disc(1.3, DARK, x, 39.05, z, nx, nz, 0.1); p.disc(1.16, C.dark, x, 39.05, z, nx, nz, 0.14);
    const mark = (a, r0, r1, t) => { const s = Math.sin(a), c = Math.cos(a), q = (r, k) => Q(s * r + c * t * k, 39.05 + c * r - s * t * k, 0.17); f.quad(C.gold, q(r0, -1), q(r0, 1), q(r1, 1), q(r1, -1), N); };
    for (let i = 0; i < 12; i++) mark((i * Math.PI) / 6, 0.8, 1.08, i % 3 ? 0.05 : 0.08);
    mark(0.35, -0.12, 0.6, 0.06); mark(4.15, -0.2, 0.95, 0.04); // twenty to one, as in the photo
    // Its pediment runs back to the drum under the dome.
    f.tri(WALL, Q(-3, CLOCK, 0.1), Q(3, CLOCK, 0.1), Q(0, 42.9, 0.1), N); rake(w, 3.4, CLOCK + 0.1, 43.1, 0.3, 0.55, GREEN, 1.2);
    p.lathe([[0.12, 0], [0.2, 0.12], [0.26, 0.4], [0.16, 0.62], [0.05, 0.8]], 10, C.gold, x + nx * 0.3, 43.05, z + nz * 0.3);
  }
  // Drum, dome with seams, lantern and cross.
  p.lathe([[4.05, CLOCK], [4.05, 44.4], [4.25, 44.5], [4.25, 44.8], [3.95, 44.85]], 32, DARK, cx, 0, MID);
  const bow = [[4.0, 44.85], [3.92, 45.5], [3.65, 46.3], [3.2, 47], [2.6, 47.55], [1.95, 47.9], [1.7, 47.98]];
  p.lathe(bow, 32, DOME, cx, 0, MID);
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, c = Math.cos(a), s = Math.sin(a); for (let k = 1; k < bow.length; k++) { const q = ([r, y]) => [cx + c * (r + 0.02), y + 0.02, MID + s * (r + 0.02)]; p.limb(q(bow[k - 1]), q(bow[k]), 0.045, 0.045, GREEN, 4); } }
  p.lathe([[1.65, 47.8], [1.65, 48.15], [1.45, 48.25], [1.2, 48.3]], 16, GREEN, cx, 0, MID); p.cyl(0.75, 0.75, 2.3, 8, C.dark, cx, 49.4, MID);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), at = (r, t) => [cx + c * r - s * t, MID + s * r + c * t];
    f.walls([at(0.95, -0.2), at(1.3, -0.24), at(1.3, 0.24), at(0.95, 0.2)], 48.2, 50.3, DARK);
    const m = (i * Math.PI) / 4; f.block(cx + Math.cos(m) * 1.02, MID + Math.sin(m) * 1.02, Math.cos(m), Math.sin(m), 0.6, 50, 50.3, 0.14, DARK);
  }
  p.lathe([[1.15, 50.3], [1.4, 50.4], [1.62, 50.6], [1.62, 50.75], [1.3, 50.95], [0.8, 51.25], [0.25, 51.4], [0.1, 51.5]], 16, GREEN, cx, 0, MID);
  p.ball(0.27, C.gold, cx, 51.68, MID); p.box(0.12, 1.05, 0.12, C.gold, cx, 52.32, MID); p.box(0.12, 0.12, 0.72, C.gold, cx, 52.45, MID);

  // Nave roof, hipped round the choir: green copper next to the tower, grey sheet beyond, and eleven low rounded roof windows (the city's aerial photo of 2025).
  const RIDGE = 20.2, EAVE = CORNICE, z0 = -12.6, z1 = 13.3, end = 42.6, lip = p.grow(APSE, 0.62), slope = (z) => EAVE + ((RIDGE - EAVE) * (z < MID ? z - z0 : z1 - z)) / (z < MID ? MID - z0 : z1 - MID);
  for (const [hex, a, b] of [[ARMS, 6.9, 18], [NAVE, 18, end]]) for (const z of [z0, z1]) f.quad(hex, [a, EAVE, z], [b, EAVE, z], [b, RIDGE, MID], [a, RIDGE, MID], [0, 1, 0]);
  const rim = [[end, z0], ...lip.slice(1, -1), [end, z1]];
  for (let i = 1; i < rim.length; i++) f.tri(NAVE, [rim[i - 1][0], EAVE, rim[i - 1][1]], [rim[i][0], EAVE, rim[i][1]], [end, RIDGE, MID], [0, 1, 0]);
  /** A roof window whose front stands at (x, y, z) and looks down the slope, along (nx, nz). */
  const roofWindow = (hex, x, y, z, nx, nz) => {
    const q = (k, d) => [x + nz * Math.cos(k) * 0.75 - nx * d, y + Math.sin(k) * 0.6, z - nx * Math.cos(k) * 0.75 - nz * d];
    for (let i = 0; i < 6; i++) { const a = (Math.PI * i) / 6, c = a + Math.PI / 6, m = Math.cos((a + c) / 2); f.quad(hex, q(a, 0), q(c, 0), q(c, 1.4), q(a, 1.4), [nz * m, 1, -nx * m]); f.tri(LOUVRE, [x, y, z], q(a, 0), q(c, 0), [nx, 0, nz]); }
  };
  for (const s of [-1, 1]) for (const [hex, x] of [[ARMS, 9.4], [ARMS, 15.4], [NAVE, 33.8], [NAVE, 39.7]]) roofWindow(hex, x, slope(MID + s * 7), MID + s * 7, 0, s);
  for (const a of [-1.15, 0, 1.05]) { const c = Math.cos(a), s = Math.sin(a), far = 1 / Math.hypot(c / 10.4, s / 12.6), r = far * 0.55; roofWindow(NAVE, end + c * r, RIDGE - (RIDGE - EAVE) * 0.55, MID + s * r, c, s); }
  p.limb([6.9, RIDGE, MID], [end, RIDGE, MID], 0.12, 0.12, SEAM, 6);

  // The arms: green roofs lower than the nave, and a pediment at each end over a door with a half-round window.
  const ax = (ARM[0] + ARM[1]) / 2, half = (ARM[1] - ARM[0]) / 2, apex = 18.0;
  for (const s of [-1, 1]) {
    const g = s * 20.5, w = [ax, g, 0, s];
    for (const k of [-1, 1]) f.quad(ARMS, [ax + k * (half + 0.62), EAVE, g], [ax + k * (half + 0.62), EAVE, MID], [ax, apex, MID], [ax, apex, g], [0, 1, 0]);
    f.tri(BRICK, [ax - half, EAVE, g], [ax + half, EAVE, g], [ax, apex, g], [0, 0, s]); pediment([ax, g + s * 0.02, 0, s], half + 0.62, CORNICE, apex + 0.1, 0.3);
    for (const [d, back] of s < 0 ? [[2.5, 2], [4.4, 3.1]] : [[2.8, 4.3], [4.5, 6]]) p.box(0.6, 0.7, 0.5, SEAM, ax + d, apex - ((apex - EAVE) * d) / (half + 0.62) + 0.15, g - s * back); // two small lights on the east slope
    const low = ground(ax, g + s * 0.8), step = Math.max(...[-1.5, 0, 1.5].map((k) => ground(ax + k, g + s * 1.3))) + 0.3;
    f.window(...w, step, 1.9, 3, { frame: STONE, fw: 0.35, out: 0.2, glass: DOOR, bars: [1, 1], door: true, fan: false, bar: DOOR }); f.block(...w, 3.3, step + 3.4, step + 3.6, 0.45, STONE);
    f.window(...w, 7, 3.4, 1.7, { ...GLAZED, arch: true, bars: [3, 0] }); f.window(...w, 9.9, 1.9, 1.1, { ...GLAZED, bars: [2, 1] });
    f.block(...w, 3.4, low - 1, step, 1.0, FOOT); f.block(...w, 4.2, low - 1, step - 0.15, 1.4, FOOT);
    for (const x of [ax - 6.6, ax + 6.6]) f.block(x, g, 0, s, 1.1, SILL, FRIEZE, 0.12, BRICK);
  }
  // Tall windows in round-arched recesses along the nave, the sides of the arms and the choir.
  const tall = (x, z, nx, nz, wide = 3.5) => {
    const y = Math.max(2.2, ground(x + nx, z + nz) + 1.05);
    f.window(x, z, nx, nz, y, wide, 11.5 - y, { glass: RECESS, door: false, arch: true, frame: BRICK, fw: 0.05, out: 0.02, bars: [0, 0], depth: 0.3 });
    f.window(x, z, nx, nz, 5.1, 2, 5.6, { ...GLAZED, fw: 0.2, arch: true, bars: [2, 5], proud: -0.29 }); f.block(x - nx * 0.29, z - nz * 0.29, nx, nz, 2.7, 4.7, 4.9, 0.24, STONE);
  };
  for (const [z, s] of [[-11.9, -1], [12.6, 1]]) { for (const x of [11.55, 38.4]) tall(x, z, 0, s); f.window(0.5, z, 0, s, 2.1, 1.5, 3.1, { ...GLAZED, bars: [2, 4], sill: 0.25 }); f.window(0.5, z, 0, s, 7.5, 1.5, 2.8, { ...GLAZED, bars: [2, 3], sill: 0.25 }); f.window(0.5, z, 0, s, 16.4, 1.5, 1.2, { ...GLAZED, frame: RECESS, fw: 0.1, out: 0.03, bars: [2, 1] }); f.drain(edges(BODY)[s < 0 ? 0 : 2], s < 0 ? 12.6 : 0.2, b, 13.9, { out: 0.12, hex: PIPE }); }
  for (const s of [-1, 1]) for (const [x, k] of [[ARM[0], -1], [ARM[1], 1]]) f.window(x, s * (k > 0 && s < 0 ? 18.4 : 16.5), k, 0, 5.1, 1.8, 5.6, { ...GLAZED, arch: true, bars: [2, 5], sill: 0.25 });
  edges([...APSE, [42.6, 0.3]]).slice(0, 8).forEach((e, i) => { if (i % 2) tall(...on(e, e.len / 2), 3); });
  // A low room in the corner by the northern arm.
  const room = rect(30.5, 34.3, -16.3, -11.9);
  const hall = ground(35, -14) + 3;
  f.walls(room, b, hall, BRICK); f.band(room, hall, hall + 0.3, 0.25, STONE); f.quad(ARMS, ...p.grow(room, 0.25).map(([x, z]) => [x, hall + 0.31, z]), [0, 1, 0]); f.window(34.3, -14.1, 1, 0, hall - 2, 1.1, 1.4, { ...GLAZED, bars: [1, 2] });
}
