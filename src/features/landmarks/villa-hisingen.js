// Heymanska villan on the corner of Vasagatan and Viktoriagatan, and two churches on Hisingen: Lundby gamla kyrka and
// Rambergskyrkan. Outlines come from the map data. Heights, windows, roofs, turrets, materials and colours are
// interpretations, and so is which part of Rambergskyrkan is church and which is parish house.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const ROUGH = paint('#938b80', 'granite'), BUFF = stone('#bcb09b'), IRON = paint('#25292b', 0), LAMP = paint('#d2bb88', 'paneLit'), FELT = paint('#65686a', 0);
const VILLA = plaster('#c9bfa9'), VILLA_TRIM = stone('#a99f8d'), VILLA_ROOF = paint('#76564a', 'tile'), VERDIGRIS = paint('#84a89a', 'copper');
const LIME = plaster('#e0ddd3'), LIME_TRIM = plaster('#ebe8de'), LIME_ROOF = paint('#815c4c', 'tile'), SHINGLE = paint('#4b423b', 'wood'), SHINGLE_TRIM = paint('#5f544a', 'wood');
const YELLOW = brick('#b3a283'), YELLOW_DARK = brick('#94846a'), METAL = paint('#74827c', 'copper'), CONCRETE = stone('#b9b6ad');
const OAK = paint('#4c3727', 'wood'), OAK_BAR = paint('#694d38', 'wood'), WHITE_BAR = C.trim;

export default [
  { name: 'Heymanska villan', at: [-97, 1000], origin: [-97, 1000], heading: 105.9, door: [2.2, 10.4], build: villa },
  { name: 'Lundby gamla kyrka', at: [-3079, -617], origin: [-3079, -617], heading: 2.2, door: [-7.2, 7], hall: true, build: lundby },
  { name: 'Rambergskyrkan', at: [-1658, -1394], origin: [-1658, -1394], heading: -100.1, door: [-5, 14.4], hall: true, build: ramberg },
];

const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const lantern = (p, x, y, z) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5); };
const cross = (p, x, y, z, k = 1) => { p.box(0.1 * k, 1.5 * k, 0.1 * k, C.gold, x, y + 0.75 * k, z); p.box(0.8 * k, 0.1 * k, 0.1 * k, C.gold, x, y + 1.05 * k, z); };

/** Heymanska villan: a town villa in pale plaster on granite, with a round corner tower, a bowed porch and tiled roofs. */
function villa(p, f, drop) {
  const EAVE = 8.2, body = rect(-9.2, 5.8, -10.9, 7), north = rect(5.8, 17.4, -4.1, 8), west = rect(-11.1, 3.8, -17.9, -10.9);
  const w = { frame: VILLA_TRIM, fw: 0.18, bars: [1, 3], bar: WHITE_BAR, sill: 0.16, lit: 0.6 };
  for (const [r, eave] of [[body, EAVE], [north, 7.4], [west, 7.4]]) { f.band(r, -drop, 1.15, 0.2, ROUGH); f.walls(r, 1.15, eave, VILLA); f.band(r, 4.65, 4.85, 0.12, VILLA_TRIM); f.band(r, eave - 0.35, eave, 0.4, VILLA_TRIM); }
  const rows = (e, n, m, eave = EAVE) => { f.row(e, n, -0.05, 0.95, 0.75, { frame: ROUGH, fw: 0.1, bars: [1, 0], margin: m, proud: 0.2, lit: 0.4 }); f.row(e, n, 1.75, 1.3, 2.3, { ...w, margin: m }); f.row(e, n, 5.3, 1.25, eave - 6.15, { ...w, margin: m, bars: [1, 2] }); };
  const south = edges(body)[3], side = (a, b, z) => ({ a: [a, z], b: [b, z], len: Math.abs(a - b), n: [0, 1] });
  rows(south, 5, 1.2); rows(side(17.4, 5.8, 8), 3, 0.7, 7.4); rows(edges(north)[1], 3, 0.9, 7.4); rows(edges(west)[3], 2, 0.8, 7.4); rows(edges(body)[0], 4, 0.9);
  f.hip(-9.2, 5.8, -10.9, 7, EAVE, 13.8, VILLA_ROOF, { over: 0.6, end: 4 }); f.hip(-11.1, 3.8, -17.9, -10.9, 7.4, 10.8, VILLA_ROOF, { over: 0.45, end: 2.5 }); f.hip(5, 17.4, -4.1, 8, 7.4, 12, VILLA_ROOF, { over: 0.5, end: 3.5 });
  // Gable with a curved head over the north wing.
  { const X = 11.6, z = 8.05; f.block(X, z - 0.35, 0, 1, 5, 7.4, 9.6, 0.4, VILLA); f.pediment(X, z, 0, 1, 5, 9.6, 2, 4.5, VILLA, VILLA_TRIM, VILLA_ROOF, 0.25); for (const s of [-1, 0, 1]) f.window(X + s * 1.25, z + 0.05, 0, 1, 7.75, 0.85, s ? 1.4 : 1.7, { ...w, arch: true, bars: [0, 2], fw: 0.12 }); }
  for (const z of [-6, -1]) f.dormer(-7.6, z, -1, 0, 9.3, 1.5, 1.4, 2.6, VILLA, VILLA_ROOF, { rise: 0.6 });
  // Round tower on the corner, with a copper bell roof.
  { const X = -6.2, Z = 6.8, circle = (r) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [X + Math.cos(a) * r, Z + Math.sin(a) * r]; }), O = circle(3.05), T = 10.9;
    f.band(O, -drop, 1.15, 0.18, ROUGH); f.walls(O, 1.15, T, VILLA); f.band(O, 4.65, 4.85, 0.12, VILLA_TRIM); f.band(O, 8.35, 8.55, 0.1, VILLA_TRIM); f.band(O, T - 0.35, T, 0.35, VILLA_TRIM);
    edges(O).forEach((e, i) => { const c = mid(e); if (e.n[1] < -0.15 || e.n[0] > 0.98) return; if (i % 2) { f.window(...c, ...e.n, 1.75, 0.62, 2.4, { ...w, fw: 0.1, bars: [0, 3], depth: 0.12 }); f.window(...c, ...e.n, 5.3, 0.62, 2.3, { ...w, fw: 0.1, bars: [0, 2], arch: true, depth: 0.12 }); } f.window(...c, ...e.n, 8.9, 0.5, 1.2, { ...w, fw: 0.09, bars: [0, 1], depth: 0.1, sill: 0.08 }); });
    p.lathe([[3.1, -0.02], [3.6, 0], [3.35, 0.55], [2.6, 1.5], [1.4, 2.5], [0.62, 3], [0.55, 3.9], [0.85, 4], [0.4, 4.7], [0.05, 6.2]], 24, VERDIGRIS, X, T, Z); p.ball(0.16, C.gold, X, T + 6.25, Z); }
  // Porch: a bow with a balcony on top.
  { const X = 2.2, Z = 7, r = 2.7, bow = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [X + Math.cos(a) * r, Z + Math.sin(a) * r * 0.95]; }).reverse(), ring = [...bow].reverse();
    f.band(ring, -drop, 1.15, 0.18, ROUGH); f.walls(ring, 1.15, 4.7, VILLA); f.band(ring, 4.4, 4.85, 0.3, VILLA_TRIM); lid(f, p.grow(ring, 0.28), [X, Z + 0.8], 4.86, FELT);
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI, c = [X + Math.cos(a) * (r + 0.1), Z + Math.sin(a) * (r + 0.1) * 0.95]; p.cyl(0.07, 0.09, 0.75, 6, VILLA_TRIM, c[0], 5.25, c[1]); } f.band(ring, 5.62, 5.78, 0.2, VILLA_TRIM); f.walls(p.grow(ring, -0.02), 5.62, 5.78, VILLA_TRIM, true); f.quad(VILLA_TRIM, [X - 2.7, 5.78, Z], [X + 2.7, 5.78, Z], [X + 2.7, 5.78, Z + 0.01], [X - 2.7, 5.78, Z + 0.01], [0, 1, 0]);
    f.block(X, Z + 2.4, 0, 1, 2.6, 1.15, 4.4, 0.3, VILLA_TRIM); f.window(X, Z + 2.7, 0, 1, 0.75, 1.7, 3.1, { arch: true, glass: OAK, panes: true, frame: BUFF, fw: 0.24, out: 0.1, bars: [1, 1], bar: OAK_BAR, depth: 0.2 }); f.block(X, Z + 2.4, 0, 1, 2.6, -drop, 1.15, 0.3, ROUGH); p.steps(X, Z + 2.72, 0, 1, 2.3, 0.75, 0.5); for (const s of [-1, 1]) f.window(X + s * 2.0, Z + 1.72, s * 0.7, 0.714, 1.9, 0.7, 1.9, { ...w, fw: 0.1, bars: [0, 2] });
    f.window(X, 7, 0, 1, 4.95, 1.5, 2.6, { ...w, bars: [1, 2], sill: 0, lit: 1 }); }
  for (const [x, z] of [[-2, -4], [9, 1.5], [-4, -14.5]]) f.chimney(x, z, 9.5, 14.9, 1.3, 0.85, VILLA_TRIM);
  f.drain(south, south.len - 0.5, -drop, EAVE - 0.35, { out: 0.24 }); f.drain(side(17.4, 5.8, 8), 0.4, -drop, 7.05, { out: 0.24 });
}

/** Lundby gamla kyrka: a small whitewashed village church with a three-sided choir and a dark wooden bell turret. */
function lundby(p, f, drop) {
  const EAVE = 4.7, ring = [[4.85, 5.9], [-10.9, 5.9], [-10.9, -6.1], [4.85, -6.1], [7.5, -2.6], [7.5, 2.4]].reverse(), all = edges(ring);
  const w = { frame: LIME_TRIM, fw: 0.18, bars: [2, 4], bar: WHITE_BAR, arch: true, sill: 0.16, lit: 0.9, depth: 0.34 };
  f.band(ring, -drop, 0.35, 0.16, ROUGH); f.walls(ring, 0.35, EAVE, LIME); f.band(ring, EAVE - 0.28, EAVE, 0.28, LIME_TRIM);
  f.band(ring, EAVE - 0.07, EAVE - 0.01, 0.42, LIME_TRIM);
  // Roof: gable in the west, sloping round the choir in the east.
  { const g = p.grow(ring, 0.42), W = -11.35, y = EAVE - 0.02, R0 = [W, 11, -0.1], R1 = [1.6, 11, -0.1], up = [0, 1, 0], P = ([x, z]) => [Math.max(x, W), y, z];
    for (const e of edges(g)) { if (e.n[0] < -0.9) continue; const a = P(e.a), b = P(e.b); if (Math.abs(e.n[0]) < 0.2) { const [l, r] = a[0] < b[0] ? [a, b] : [b, a]; f.quad(LIME_ROOF, l, r, R1, R0, up); } else f.tri(LIME_ROOF, a, b, R1, up); }
    f.tri(LIME, [-10.9, EAVE, -6.1], [-10.9, EAVE, 5.9], [-10.9, 10.85, -0.1], [-1, 0, 0]); }
  for (const x of [-3.6, 0.6, 3.6].slice(0, 2)) for (const [z, s] of [[5.9, 1], [-6.1, -1]]) f.window(x, z, 0, s, 1.5, 1.35, 2.35, w); f.window(-7.2, -6.1, 0, -1, 1.5, 1.35, 2.35, w);
  for (const e of all) if (Math.abs(e.n[0]) > 0.3 && e.n[0] > 0) f.window(...mid(e), ...e.n, 1.5, 1.15, 2.35, { ...w, bars: [1, 4] });
  // South door with a small tiled porch roof, and a door in the west gable.
  f.window(-7.2, 5.9, 0, 1, 0.2, 1.5, 2.7, { arch: true, glass: OAK, planks: true, frame: BUFF, fw: 0.24, out: 0.16, bars: [1, 1], bar: OAK_BAR, depth: 0.36, proud: 0.16 }); f.pediment(-7.2, 5.9, 0, 1, 2.6, 3.4, 0.95, 0.1, LIME, LIME_TRIM, LIME_ROOF, 0.55); p.steps(-7.2, 6.06, 0, 1, 2.2, 0.2, 0.7); lantern(p, -5.75, 2, 5.9);
  f.window(-10.9, -0.1, -1, 0, 0.2, 1.6, 2.9, { arch: true, glass: OAK, planks: true, frame: BUFF, fw: 0.26, out: 0.16, bars: [1, 1], bar: OAK_BAR, depth: 0.36, proud: 0.16 }); p.steps(-11.06, -0.1, -1, 0, 2.3, 0.2, 0.7); f.window(-10.9, -0.1, -1, 0, 6.2, 0.8, 1.3, { ...w, bars: [1, 2] });
  // Turret over the west end.
  { const X = -8.6, Z = -0.1, sq = (h) => rect(X - h, X + h, Z - h, Z + h), b = sq(1.5); f.walls(b, 8.6, 14, SHINGLE); f.band(b, 11.3, 11.42, 0.1, SHINGLE_TRIM); f.band(b, 13.8, 14, 0.24, SHINGLE_TRIM);
    for (const e of edges(b)) for (const s of [-1, 1]) f.window(mid(e)[0] + e.n[1] * s * 0.6, mid(e)[1] - e.n[0] * s * 0.6, ...e.n, 11.7, 0.7, 1.55, { arch: true, glass: IRON, frame: SHINGLE_TRIM, fw: 0.08, bars: [0, 6], bar: SHINGLE_TRIM, depth: 0.1 });
    p.lathe([[1.4, -0.02], [2.5, 0], [2.2, 0.5], [1.2, 1.3], [0.85, 1.7], [0.8, 2.7], [1.1, 2.8], [0.45, 3.6], [0.04, 5.6]], 8, SHINGLE, X, 14, Z); p.ball(0.18, C.gold, X, 19.6, Z); cross(p, X, 19.7, Z, 0.8); }
}

/** Rambergskyrkan: post-war yellow brick, a tall church room with a steep copper roof and a low parish house. */
function ramberg(p, f, drop) {
  const slot = { frame: CONCRETE, fw: 0.09, bars: [0, 5], bar: CONCRETE, depth: 0.4, lit: 1, sill: 0.08 }, wide = { frame: CONCRETE, fw: 0.1, bars: [2, 0], bar: OAK_BAR, sill: 0.1, lit: 0.6 };
  const block = (r, eave) => { f.band(r, -drop, 0.3, 0.06, CONCRETE); f.walls(r, 0.3, eave, YELLOW); f.band(r, eave - 0.32, eave, 0.14, METAL); return edges(r); };
  // Church room, ridge along x, brick gables with a pattern of slots.
  const church = rect(-13.3, 4.4, -16.3, -3.9), [cBack, cSouth, cFront, cNorth] = block(church, 9.8); f.hip(-13.3, 4.4, -16.3, -3.9, 9.8, 19.5, METAL, { over: 0.25, end: 0, wall: YELLOW });
  f.row(cBack, 9, 3.6, 0.6, 5.2, { ...slot, margin: 1 }); for (const x of [-12, -10.2, 3.4]) f.window(x, -3.9, 0, 1, 3.6, 0.6, 5.2, slot);
  for (const [e, s] of [[cSouth, 1], [cNorth, -1]]) { const x = mid(e)[0], c = mid(e)[1]; for (let i = -3; i <= 3; i++) f.window(x, c + i * 1.35, s, 0, 4 + Math.abs(i) * 0.35, 0.5, 10.8 - Math.abs(i) * 2.1, { ...slot, bars: [0, 7 - Math.abs(i)] }); }
  // Parish house, one tall storey over a basement, flat roof with a wide edge.
  const house = rect(-8.6, 15, 0.3, 11.65), [, hSouth, , hWest] = block(house, 5.4); lid(f, p.grow(house, 0.14), [3, 6], 5.41, FELT); for (const [a, b] of [[-1.4, 15]]) f.row({ a: [b, 11.65], b: [a, 11.65], len: b - a, n: [0, 1] }, 5, 1.5, 2.3, 2, { ...wide, margin: 0.4 });
  f.row(hSouth, 3, 1.5, 2.3, 2, { ...wide, margin: 0.6 }); for (const x of [7, 10, 13]) f.window(x, 0.3, 0, -1, 1.5, 1.9, 2, wide); f.row(hWest, 3, 1.5, 2.3, 2, { ...wide, margin: 0.8, at: () => ({}) });
  // Glazed link between the two, and the entrance facing the street.
  const link = rect(-8.55, 2.65, -4.2, 0.5); block(link, 4.4); lid(f, link, [-3, -2], 4.41, FELT); for (const z of [-2.8, -0.9]) { f.window(2.65, z, 1, 0, 0.4, 1.4, 3.3, { ...slot, bars: [1, 2] }); f.window(-8.55, z, -1, 0, 0.4, 1.4, 3.3, { ...slot, bars: [1, 2] }); }
  { const X = -5, porch = rect(-8.6, -1.4, 9, 13.3); block(porch, 6); lid(f, p.grow(porch, 0.14), [X, 11], 6.01, FELT); for (const x of [X - 1.9, X, X + 1.9]) f.window(x, 13.3, 0, 1, 0.2, 1.7, 2.6, { glass: OAK, panes: true, frame: CONCRETE, fw: 0.1, out: 0.08, bars: [1, 1], bar: OAK_BAR, depth: 0.3, proud: 0.06 });
    f.block(X, 13.3, 0, 1, 6.8, 3.15, 3.4, 1.7, CONCRETE); for (const s of [-1, 1]) p.cyl(0.08, 0.08, 3.3, 8, IRON, X + s * 3, 1.5, 14.7); p.box(0.14, 1.9, 0.12, METAL, X, 4.8, 13.42); p.box(1.15, 0.14, 0.12, METAL, X, 5.15, 13.42); p.steps(X, 13.36, 0, 1, 6, 0.2, 1.4); }
  // Ridge cross and a slim open bell frame at the north gable.
  for (const [x, z] of [[-15.1, -9.4], [-15.1, -7.4], [-16.9, -9.4], [-16.9, -7.4]]) p.box(0.34, 18 + drop, 0.34, CONCRETE, x, (18 - drop) / 2, z);
  for (const y of [7, 12.5, 17.85]) { for (const z of [-9.4, -7.4]) p.box(2.1, 0.3, 0.3, CONCRETE, -16, y, z); for (const x of [-15.1, -16.9]) p.box(0.3, 0.3, 2.3, CONCRETE, x, y, -8.4); }
  p.roof([[-17.3, -9.8], [-14.7, -9.8], [-14.7, -7], [-17.3, -7]], 18, 20.6, METAL); p.lathe([[0.75, 0], [0.62, 0.35], [0.45, 1], [0.1, 1.25]], 14, C.bronze ?? IRON, -16, 14.6, -8.4); p.limb([-16.9, 16.1, -8.4], [-15.1, 16.1, -8.4], 0.08, 0.08, IRON, 6); cross(p, -16, 20.5, -8.4);
}
