// Two town houses on Södra Hamngatan by the canal, Chalmerska huset and Frimurarehuset, and Lundby nya kyrka on Hisingen.
// Plans follow the map outlines; the green copper roofs and the yellow of Frimurarehuset come from the map data. The church's
// outline has a notch in its west front, taken here for the tower. Storeys, heights, materials and ornament are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre'), wood = (hex) => paint(hex, 'wood');
const PEARL = plaster('#c6c1b2'), PEARL_LOW = stone('#aeaa9e'), PEARL_TRIM = plaster('#e5e0d2'), VERDIGRIS = metal('#8aa69f');
const SUN = plaster('#cdb381'), SUN_LOW = plaster('#c0ab83'), SUN_TRIM = plaster('#ece4d0'), GREEN = metal('#7d9e95');
const CLAY = brick('#8f6452'), CLAY_DARK = brick('#6f4a3e'), LIME = stone('#cbbfa7'), SLATE = paint('#484c52', 'slate'), PATINA = metal('#7f9f92');
const OAK = wood('#4a3424'), OAK_BAR = wood('#694a31'), LOUVRE = wood('#2c2a27'), IRON = paint('#25282b', 0), LANTERN = paint('#c8b083', 'paneLit');

export default [
  { name: 'Chalmerska huset', at: [-186.7, 188.1], origin: [-181, 186.4], heading: 16.6, door: [0, -18.6], build: chalmers },
  { name: 'Frimurarehuset', at: [11.7, 143.1], origin: [18.4, 141.1], heading: 16.3, door: [0, -29.6], build: lodge },
  { name: 'Lundby nya kyrka', at: [-3073.8, 2.1], origin: [-3073.8, 2.1], heading: -175.8, door: [25.2, -0.35], hall: true, solids: [rect(7.5, 24.1, -5.2, 4.5)], clear: [rect(8, 34, -9, 8)], build: lundby },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });
/** Small blocks under a cornice. */
const dentils = (f, e, y0, y1, pitch, d, hex) => { const n = Math.round(e.len / pitch); for (let i = 0; i < n; i++) f.block(...at(e, (e.len * (i + 0.5)) / n), ...e.n, pitch * 0.45, y0, y1, d, hex); };
const lantern = (p, x, y, z, dz) => { p.limb([x, y + 0.28, z], [x, y + 0.28, z + dz * 0.45], 0.03, 0.03, IRON, 5); p.box(0.24, 0.4, 0.24, LANTERN, x, y, z + dz * 0.45); p.box(0.32, 0.07, 0.32, IRON, x, y + 0.24, z + dz * 0.45); };

/** Chalmerska huset: a sober pale house of three storeys, nine bays, four tall pilasters over a stone ground floor. */
function chalmers(p, f, drop) {
  const ring = [[-13.6, -17.5], [13.6, -17.5], [13.5, -1.8], [11.6, 17.5], [-13.6, 17.5]], yard = rect(1.8, 9.2, -5.7, 9), EAVE = 13.6, FLOOR = 4.9;
  const all = edges(ring), front = all[0], w = { frame: PEARL_TRIM, fw: 0.18, bars: [1, 3], sill: 0.2, lit: 0.45 };
  f.band(ring, -drop, 0.75, 0.16, C.granite); f.walls(ring, 0.75, FLOOR - 0.35, PEARL_LOW); f.walls(ring, FLOOR, EAVE, PEARL); f.band(ring, FLOOR - 0.35, FLOOR, 0.24, PEARL_TRIM);
  f.walls(yard, 0, EAVE, PEARL, true);
  f.band(ring, EAVE - 1.15, EAVE - 1, 0.1, PEARL_TRIM); f.band(ring, EAVE - 0.4, EAVE, 0.6, PEARL_TRIM); dentils(f, front, EAVE - 0.66, EAVE - 0.4, 0.5, 0.36, PEARL_TRIM);
  f.courtRoof([[-13.6, -17.5], [13.6, -17.5], [11.6, 17.5], [-13.6, 17.5]], [[1.8, -5.7], [9.2, -5.7], [9.2, 9], [1.8, 9]], EAVE, 17, VERDIGRIS, 0.5);
  // Ground floor of cut stone: deep joints round arched windows.
  for (let y = 1.25; y < FLOOR - 0.6; y += 0.5) f.block(0, -17.5, 0, -1, 27.2, y, y + 0.42, 0.06, PEARL_LOW);
  f.row(front, 9, 1.35, 1.4, 2.6, { ...w, arch: true, bars: [1, 2], fw: 0.24, proud: 0.06, lit: 0.6, skip: (i) => i === 4 });
  f.row(front, 9, 5.75, 1.35, 2.75, { ...w, at: (i) => (i > 2 && i < 6 ? { hood: 0.3, pediment: 0.45, lit: 1 } : { hood: 0.26 }) }); f.row(front, 9, 9.95, 1.3, 1.75, { ...w, bars: [1, 2] });
  const step = front.len / 9; for (const i of [3, 4, 5, 6]) f.pilaster(front, i * step, FLOOR, EAVE - 0.4, 0.75, 0.24, PEARL_TRIM);
  // Door between two half columns that carry a balcony with stone balusters.
  const z = -17.5;
  f.window(0, z, 0, -1, 0.45, 1.8, 3.2, { proud: 0.17, arch: true, glass: OAK, frame: LIME, fw: 0.26, out: 0.12, bars: [1, 1], bar: OAK_BAR }); p.steps(0, z - 0.2, 0, -1, 3, 0.45, 0.9);
  for (const s of [-1, 1]) { p.lathe([[0.34, 0.1], [0.34, 0.4], [0.25, 0.5], [0.22, 3.9], [0.33, 4.05], [0.33, 4.2]], 12, LIME, s * 1.55, 0, z - 0.62); f.block(s * 1.55, z, 0, -1, 0.8, -drop, 0.12, 1, C.granite); }
  f.block(0, z, 0, -1, 4, 4.2, FLOOR, 1.1, LIME); f.balustrade([-1.9, z - 0.75], [1.9, z - 0.75], FLOOR, LIME, 0.85, 0.36);
  for (const s of [-1, 1]) f.balustrade([s * 1.8, z], [s * 1.8, z - 0.95], FLOOR, LIME, 0.85, 0.36);
  for (const t of [0.35, front.len - 0.35]) f.drain(front, t, 0.1, EAVE - 0.4, { out: 0.28 });
  // The other sides stand against the neighbours; what shows above them, and the yard, is plain.
  const o = { ...w, bars: [1, 2], sill: 0, fw: 0.12, lit: 0.35 };
  for (const e of [all[2], all[3], all[4]]) { f.row(e, Math.round(e.len / 3.6), 10, 1.2, 1.7, o); }
  for (const e of edges(yard)) { const k = { ...e, n: [-e.n[0], -e.n[1]] }; for (const y of [1.2, 5.6, 9.9]) f.row(k, Math.max(2, Math.round(e.len / 3.2)), y, 1.15, 1.8, o); }
  for (const x of [-9.6, -3.2, 3.2, 9.6]) f.dormer(x, -16.4, 0, -1, EAVE + 0.4, 1.5, 1.5, 2.2, PEARL_TRIM, VERDIGRIS, { frame: PEARL_TRIM, lit: 0.3 });
  for (const [x, c] of [[-6.5, -11], [6, -12], [-6, 3], [2.5, 13.5]]) f.chimney(x, c, 14.8, 18.7, 1.6, 0.9, PEARL_LOW);
}

/** Frimurarehuset: yellow, seven bays, with four half columns and a stone balustrade in front of a copper roof. */
function lodge(p, f, drop) {
  const R = rect(-11.25, 11.2, -28.5, 28.5), yard = rect(-0.8, 4.8, -9.2, 16.5), EAVE = 13, FLOOR = 4.6, [front, east, south, west] = edges(R);
  const w = { frame: SUN_TRIM, fw: 0.18, bars: [1, 3], sill: 0.2, lit: 0.45 };
  f.band(R, -drop, 0.7, 0.16, C.granite); f.walls(R, 0.7, FLOOR - 0.3, SUN_LOW); f.band(R, FLOOR - 0.3, FLOOR, 0.24, SUN_TRIM); f.walls(R, FLOOR, EAVE, SUN); f.walls(yard, 0, EAVE, SUN, true);
  f.band(R, EAVE - 1.3, EAVE - 1.12, 0.12, SUN_TRIM); f.band(R, EAVE - 0.42, EAVE, 0.6, SUN_TRIM); for (const e of [front, south]) dentils(f, e, EAVE - 0.7, EAVE - 0.42, 0.55, 0.36, SUN_TRIM);
  f.courtRoof(R, yard, EAVE, 16.6, GREEN, 0.5);
  for (const e of [front, south]) {
    const s = e.n[1], z = s * 28.5, bay = e.len / 7;
    for (let y = 1.2; y < FLOOR - 0.5; y += 0.55) f.block(0, z, 0, s, 22.4, y, y + 0.47, 0.05, SUN_LOW);
    f.row(e, 7, 1.3, 1.45, 2.4, { ...w, bars: [1, 2], arch: 0.3, proud: 0.05, lit: 0.6, skip: (i) => i === 3 });
    f.row(e, 7, 5.45, 1.4, 3, { ...w, at: (i) => (i > 1 && i < 5 ? { arch: true, lit: 1, fw: 0.22 } : { hood: 0.28 }) }); f.row(e, 7, 9.7, 1.2, 1.55, { ...w, bars: [1, 1] });
    for (const i of [2, 3, 4, 5]) {
      const [x] = at(e, i * bay);
      if (s < 0) { f.block(x, z, 0, s, 0.95, FLOOR, FLOOR + 0.5, 0.62, SUN_TRIM); p.lathe([[0.4, FLOOR + 0.5], [0.4, FLOOR + 0.66], [0.33, FLOOR + 0.76], [0.28, EAVE - 1.9], [0.32, EAVE - 1.84], [0.42, EAVE - 1.5]], 14, SUN_TRIM, x, 0, z + s * 0.2); f.block(x, z, 0, s, 0.95, EAVE - 1.5, EAVE - 1.3, 0.66, SUN_TRIM); }
      else f.pilaster(e, i * bay, FLOOR, EAVE - 0.42, 0.7, 0.2, SUN_TRIM);
    }
    f.window(0, z, 0, s, 0.4, 1.9, 3.1, { proud: 0.17, arch: true, glass: OAK, frame: LIME, fw: 0.3, out: 0.14, bars: [1, 1], bar: OAK_BAR }); p.steps(0, z + s * 0.2, 0, s, 3.2, 0.4, 0.7);
    f.block(0, z, 0, s, 0.42, 3.35, 4, 0.45, LIME); for (const x of [-1.7, 1.7]) lantern(p, x, 2.7, z, s);
    for (const t of [0.35, e.len - 0.35]) f.drain(e, t, 0.1, EAVE - 0.42, { out: 0.28 });
  }
  // The beam over the columns steps forward; above it a parapet with urns along the street.
  { const m = 1.5 * (front.len / 7) + 0.6, z = -28.5; f.block(0, z, 0, -1, m * 2, EAVE - 1.3, EAVE - 0.42, 0.7, SUN_TRIM); f.block(0, z, 0, -1, m * 2 + 0.4, EAVE - 0.42, EAVE + 0.02, 0.95, SUN_TRIM);
    f.balustrade([-m, z - 0.3], [m, z - 0.3], EAVE, SUN_TRIM, 1, 0.42);
    for (const x of [-m, -m / 3, m / 3, m]) { p.box(0.5, 1.15, 0.5, SUN_TRIM, x, EAVE + 0.57, z - 0.3); p.lathe([[0.1, 0], [0.2, 0.08], [0.09, 0.2], [0.27, 0.5], [0.3, 0.68], [0.12, 0.78], [0.06, 0.95]].map(([r, y]) => [r, EAVE + 1.15 + y]), 10, SUN_TRIM, x, 0, z - 0.3); } }
  const o = { ...w, bars: [1, 2], sill: 0, fw: 0.12, lit: 0.35 };
  f.row(west, 14, 10.9, 1.1, 1.2, o); f.row(east, 14, 10.9, 1.1, 1.2, { ...o, skip: () => true });
  for (const e of edges(yard)) { const k = { ...e, n: [-e.n[0], -e.n[1]] }; for (const y of [1.2, 5.6, 9.5]) f.row(k, Math.max(2, Math.round(e.len / 3.2)), y, 1.15, 1.7, o); }
  for (const [x, c] of [[-5.5, -20], [5.5, -20], [-6, 2], [-5.5, 21], [6, 21]]) f.chimney(x, c, 14.2, 18.2, 1.5, 0.9, SUN_LOW);
}

/** Lundby nya kyrka: red brick in Gothic style. A broad cross-shaped hall, low chapels at the choir, a west tower with a copper spire. */
function lundby(p, f, drop) {
  const E = 10.6, RIDGE = 19.4, w = { point: true, frame: LIME, fw: 0.2, bars: [1, 4], sill: 0.2, lit: 1 };
  const dress = (r, eave, base = 0.9) => { f.band(r, -drop, base, 0.18, C.granite); f.walls(r, base, eave, CLAY); f.band(r, eave - 0.35, eave, 0.24, CLAY_DARK); };
  const buttress = (x, z, nx, nz, top) => { f.block(x, z, nx, nz, 1.04, -drop, 0.9, 1.25, C.granite); f.block(x, z, nx, nz, 0.9, 0.9, top * 0.52, 1.1, CLAY); f.block(x, z, nx, nz, 1, top * 0.52, top * 0.52 + 0.18, 1.2, LIME); f.block(x, z, nx, nz, 0.76, top * 0.52 + 0.18, top, 0.6, CLAY); f.block(x, z, nx, nz, 0.86, top, top + 0.18, 0.7, LIME); };
  const lean = (x0, x1, z0, z1, y0, y1) => { const s = Math.sign(z1 - z0), a = z1 + s * 0.35, X0 = x0 - 0.3, X1 = x1 + 0.3; f.quad(SLATE, [X0, y0, a], [X1, y0, a], [X1, y1, z0], [X0, y1, z0], [0, 1, 0]); for (const [x, n] of [[x0, -1], [x1, 1]]) f.tri(CLAY, [x, y0, z1], [x, y0, z0], [x, y1, z0], [n, 0, 0]); };
  const rose = (x, z, nx, nz, y, r) => { p.disc(r + 0.28, LIME, x, y, z, nx, nz, 0.1); p.disc(r, C.paneLit ?? LANTERN, x, y, z, nx, nz, 0.13); for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 8, c = Math.cos(a) * r, s = Math.sin(a) * r, d = 0.16; p.limb([x + nz * c + nx * d, y + s, z - nx * c + nz * d], [x - nz * c + nx * d, y - s, z + nx * c + nz * d], 0.05, 0.05, LIME, 4); } p.disc(r * 0.3, LIME, x, y, z, nx, nz, 0.2); };

  // Nave and transept with one ridge height, a gable at each end of the transept.
  const cross = rect(-10.5, 11.8, -15.4, 15.4), nave = rect(-19.4, 22.4, -7, 6.6);
  dress(nave, E); f.hip(-19.4, 22.4, -7, 6.6, E, RIDGE - 0.6, SLATE, { over: 0.4, end: 0, wall: CLAY });
  dress(cross, E); f.hip(-10.5, 11.8, -15.4, 15.4, E, RIDGE, SLATE, { over: 0.4, end: 0, wall: CLAY });
  for (const s of [-1, 1]) {
    const z = s * 15.4;
    for (const x of [-6.6, 7.9]) f.window(x, z, 0, s, 2.6, 1.8, 6, w);
    for (const x of [-1.7, 0.65, 3]) f.window(x, z, 0, s, 2.6, 1.55, 6.9, w);
    rose(0.65, z, 0, s, 13.1, 1.75); for (const x of [-4.1, 5.4]) f.window(x, z, 0, s, 11.4, 0.8, 2.2, { ...w, glass: CLAY_DARK, bars: [0, 0], depth: 0.14 });
    for (const x of [-10, -4.1, 5.4, 11.3]) buttress(x, z, 0, s, 9);
    f.band(rect(-10.5, 11.8, -15.4, 15.4), 2, 2.16, 0.06, CLAY_DARK);
    for (const x of [-10.1, 11.4]) f.pinnacle(x, z - s * 0.4, E - 0.3, 13, 2.6, 1.15, CLAY, PATINA);
    p.box(0.14, 1.7, 0.14, LIME, 0.65, RIDGE + 0.9, z); p.box(0.95, 0.14, 0.14, LIME, 0.65, RIDGE + 1.15, z);
  }
  // Side walls of the transept arms, where they stand clear of the wings.
  for (const z of [-13.7, 13.5]) { f.window(11.8, z, 1, 0, 3, 1.1, 4.8, w); f.window(-10.5, z, -1, 0, 3, 1.1, 4.8, w); }

  // Lower wings on both sides of the tower, with doors to the stairs.
  for (const [z0, z1] of [[6.4, 11.5], [-6.8, -12.4]]) {
    const r = rect(11.6, 22.5, Math.min(z0, z1), Math.max(z0, z1)), s = Math.sign(z1);
    dress(r, 6.6); lean(11.8, 22.5, z0, z1, 6.6, 10.2);
    for (const x of [14.6, 19.2]) f.window(x, z1, 0, s, 2.2, 1.2, 3.4, { ...w, bars: [1, 2] }); for (const x of [12.4, 16.9, 21.9]) buttress(x, z1, 0, s, 5.2);
    f.window(22.5, (z0 + z1) / 2 + s * 0.5, 1, 0, 0.45, 1.5, 3.1, { point: true, proud: 0.18, glass: OAK, frame: LIME, fw: 0.28, out: 0.16, bars: [1, 1], bar: OAK_BAR }); p.steps(22.7, (z0 + z1) / 2 + s * 0.5, 1, 0, 2.6, 0.45, 0.6);
  }
  // Choir: lower chapels in steps and a many-sided apse.
  const low = rect(-14.2, -10.3, -12, 12), mid = rect(-16.8, -14, -7.9, 8.9);
  dress(low, 6.4); lean(-14.2, -10.3, 6.4, 12, 6.4, 9.6); lean(-14.2, -10.3, -6.8, -12, 6.4, 9.6);
  dress(mid, 5.4); lean(-16.8, -14, 6.4, 8.9, 5.4, 7.2); lean(-16.8, -14, -6.8, -7.9, 5.4, 6.3);
  for (const z of [-9.8, 10.4]) f.window(-14.2, z, -1, 0, 2.1, 1, 3, { ...w, bars: [1, 2] }); for (const s of [-1, 1]) f.window(-12.25, s * 12, 0, s, 2.1, 1.3, 3, { ...w, bars: [1, 2] });
  const apse = [[-19.2, 5.2], [-21.6, 3.3], [-22.6, 1.4], [-22.6, -1.8], [-21.6, -3.7], [-19.2, -5.6]], g = p.grow(apse, 0.35), tip = [-19.3, 14.4, -0.2];
  dress(apse, 9); for (let i = 0; i < 5; i++) f.tri(SLATE, [g[i][0], 9, g[i][1]], [g[i + 1][0], 9, g[i + 1][1]], tip, [-1, 1, 0]);
  for (const e of edges(apse).slice(0, 5)) f.row(e, 1, 3, Math.min(1.1, e.len - 0.9), 4.4, w);

  for (const [z, y, h] of [[-3.8, 11.6, 2.1], [-0.2, 14.9, 2.3], [3.4, 11.6, 2.1]]) f.window(-19.4, z, -1, 0, y, 0.8, h, { ...w, bars: [0, 2] });
  // Rainwater pipes in the corners.
  { const [n, , s] = edges(cross); for (const e of [n, s]) f.drains(e, 2.1, -0.2, E - 0.35, { out: 0.26, hex: PATINA }); }

  // West tower.
  const X0 = 13.6, X1 = 23.2, Z0 = -4.95, Z1 = 4.25, T = rect(X0, X1, Z0, Z1), cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2, TOP = 32;
  dress(T, TOP); for (const y of [9.4, 17.6, 23]) f.band(T, y, y + 0.3, 0.2, LIME); f.band(T, TOP - 0.5, TOP, 0.35, LIME); dentils(f, edges(T)[1], TOP - 0.95, TOP - 0.5, 0.7, 0.28, CLAY_DARK); dentils(f, edges(T)[0], TOP - 0.95, TOP - 0.5, 0.7, 0.28, CLAY_DARK); dentils(f, edges(T)[2], TOP - 0.95, TOP - 0.5, 0.7, 0.28, CLAY_DARK);
  const door = rect(X1 - 0.2, X1 + 0.8, cz - 2.55, cz + 2.55), D = X1 + 0.8; f.band(door, -drop, 0.9, 0.14, C.granite); f.walls(door, 0.9, 6.7, CLAY); f.band(door, 3.9, 4.06, 0.06, CLAY_DARK);
  f.window(D, cz, 1, 0, 0.5, 2.6, 5.2, { point: true, proud: 0.18, glass: OAK, frame: LIME, fw: 0.5, out: 0.3, bars: [1, 1], bar: OAK_BAR }); p.steps(D + 0.2, cz, 1, 0, 5, 0.5, 1.2);
  f.pediment(D, cz, 1, 0, 5.1, 6.7, 3.1, 0.85, CLAY, LIME, PATINA, 0.3); for (const [a, b] of [[0, 1.55], [-0.42, 0.85], [0.42, 0.85]]) { p.disc(0.44, LIME, D, 6.7 + b, cz + a, 1, 0, 0.09); p.disc(0.3, CLAY_DARK, D, 6.7 + b, cz + a, 1, 0, 0.12); } p.box(0.14, 1.2, 0.14, LIME, D, 10.6, cz); p.box(0.14, 0.14, 0.7, LIME, D, 10.8, cz); rose(X1, cz, 1, 0, 13.2, 2);
  for (const [i, e] of edges(T).entries()) {
    const [x, z] = at(e, e.len / 2), [nx, nz] = e.n;
    for (const t of [0.5, e.len - 0.5]) { const q = at(e, t); f.block(...q, nx, nz, 1.2, -drop, 0.9, 0.95, C.granite); f.block(...q, nx, nz, 1, 0.9, 13, 0.8, CLAY); f.block(...q, nx, nz, 1.1, 13, 13.22, 0.9, LIME); f.block(...q, nx, nz, 1, 13.22, TOP - 0.5, 0.4, CLAY); }
    f.row(span(e, 1.4, e.len - 1.4), 2, 24.2, 1.6, 6, { point: true, glass: LOUVRE, bar: CLAY_DARK, frame: LIME, fw: 0.22, bars: [0, 8] });
    if (i !== 3) f.clock(x, z, nx, nz, 20.5, 1.3);
    if (i === 0 || i === 2) f.window(x + 1.5, z, nx, nz, 11.4, 1, 4, { ...w, bars: [1, 3] });
  }
  // Cross gables, corner pinnacles and the spire.
  f.hip(X0, X1, Z0, Z1, TOP, TOP + 5.6, PATINA, { over: 0.3, end: 0, wall: CLAY }); f.hip(X0, X1, Z0 - 0.35, Z1 + 0.35, TOP, TOP + 5.6, PATINA, { over: 0.3, end: 0, wall: CLAY });
  for (const x of [X0 + 0.45, X1 - 0.45]) for (const z of [Z0 + 0.45, Z1 - 0.45]) f.pinnacle(x, z, TOP - 0.1, TOP + 2.6, 4, 1.3, CLAY, PATINA);
  p.lathe([[4.3, TOP + 1.5], [3.5, TOP + 4], [0.12, TOP + 27]], 8, PATINA, cx, 0, cz); p.ball(0.34, C.gold, cx, TOP + 27.2, cz); p.box(0.12, 2.2, 0.12, C.gold, cx, TOP + 28.4, cz); p.box(0.12, 0.12, 1.3, C.gold, cx, TOP + 28.8, cz);
}
