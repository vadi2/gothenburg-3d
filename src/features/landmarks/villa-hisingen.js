// Heymanska villan on the corner of Vasagatan and Viktoriagatan, and Lundby gamla kyrka on Hisingen.
// Outlines come from the map data, the additions of the church from the city's survey. Heights, windows, roofs, turrets, materials and colours are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const ROUGH = paint('#938b80', 'granite'), BUFF = stone('#bcb09b'), IRON = paint('#25292b', 0), LAMP = paint('#d2bb88', 'paneLit'), FELT = paint('#65686a', 0);
const VILLA = plaster('#c9bfa9'), VILLA_TRIM = stone('#a99f8d'), VILLA_ROOF = paint('#545e69', 'slate'), VERDIGRIS = paint('#84a89a', 'copper');
const LIME = plaster('#e0ddd3'), LIME_TRIM = plaster('#ebe8de'), LIME_ROOF = paint('#8f5f49', 'tile'), PATINA = paint('#748a80', 'copper'), RED = paint('#8c4236', 'wood'), RED_TRIM = paint('#733329', 'wood');
const OAK = paint('#4c3727', 'wood'), OAK_BAR = paint('#694d38', 'wood'), WHITE_BAR = C.trim;

/** Lundby gamla kyrka, off the city's survey: the porch and the sacristy on its south side, and the bell tower that stands by itself in the churchyard. */
const ADDED = [rect(-10.6, -4.1, 5.9, 8.9), rect(-0.9, 4.85, 5.9, 8.9)], BELLS = [-3, 22];
const TOWER = [[-3.1, 0.2], [-1.7, -2.2], [1.6, -2.2], [3.1, 0], [1.7, 2.3], [-1.6, 2.3]].map(([x, z]) => [BELLS[0] + x, BELLS[1] + z]);

export default [
  { name: 'Heymanska villan', at: [-97, 1000], origin: [-97, 1000], heading: 105.9, door: [2.2, 10.4], build: villa },
  { name: 'Lundby gamla kyrka', at: [-3079, -617], origin: [-3079, -617], heading: 2.2, door: [-7.2, 9.6], hall: true, solids: [...ADDED, TOWER], build: lundby },
];

const mid = (e) => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
const lantern = (p, x, y, z) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5); };

/** Heymanska villan: a town villa in pale plaster on granite, with a round corner tower, a bowed porch and roofs of blue-grey slate, the tower's too. */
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
  // Round tower on the corner, with a bell roof.
  { const X = -6.2, Z = 6.8, circle = (r) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [X + Math.cos(a) * r, Z + Math.sin(a) * r]; }), O = circle(3.05), T = 10.9;
    f.band(O, -drop, 1.15, 0.18, ROUGH); f.walls(O, 1.15, T, VILLA); f.band(O, 4.65, 4.85, 0.12, VILLA_TRIM); f.band(O, 8.35, 8.55, 0.1, VILLA_TRIM); f.band(O, T - 0.35, T, 0.35, VILLA_TRIM);
    edges(O).forEach((e, i) => { const c = mid(e); if (e.n[1] < -0.15 || e.n[0] > 0.98) return; if (i % 2) { f.window(...c, ...e.n, 1.75, 0.62, 2.4, { ...w, fw: 0.1, bars: [0, 3], depth: 0.12 }); f.window(...c, ...e.n, 5.3, 0.62, 2.3, { ...w, fw: 0.1, bars: [0, 2], arch: true, depth: 0.12 }); } f.window(...c, ...e.n, 8.9, 0.5, 1.2, { ...w, fw: 0.09, bars: [0, 1], depth: 0.1, sill: 0.08 }); });
    p.lathe([[3.1, -0.02], [3.6, 0], [3.35, 0.55], [2.6, 1.5], [1.4, 2.5], [0.62, 3], [0.55, 3.9], [0.85, 4], [0.4, 4.7], [0.05, 6.2]], 24, VILLA_ROOF, X, T, Z); p.ball(0.16, C.gold, X, T + 6.25, Z); }
  // Porch: a bow with a balcony on top.
  { const X = 2.2, Z = 7, r = 2.7, bow = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [X + Math.cos(a) * r, Z + Math.sin(a) * r * 0.95]; }).reverse(), ring = [...bow].reverse();
    f.band(ring, -drop, 1.15, 0.18, ROUGH); f.walls(ring, 1.15, 4.7, VILLA); f.band(ring, 4.4, 4.85, 0.3, VILLA_TRIM); lid(f, p.grow(ring, 0.28), [X, Z + 0.8], 4.86, FELT);
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI, c = [X + Math.cos(a) * (r + 0.1), Z + Math.sin(a) * (r + 0.1) * 0.95]; p.cyl(0.07, 0.09, 0.75, 6, VILLA_TRIM, c[0], 5.25, c[1]); } f.band(ring, 5.62, 5.78, 0.2, VILLA_TRIM); f.walls(p.grow(ring, -0.02), 5.62, 5.78, VILLA_TRIM, true); f.quad(VILLA_TRIM, [X - 2.7, 5.78, Z], [X + 2.7, 5.78, Z], [X + 2.7, 5.78, Z + 0.01], [X - 2.7, 5.78, Z + 0.01], [0, 1, 0]);
    f.block(X, Z + 2.4, 0, 1, 2.6, 1.15, 4.4, 0.3, VILLA_TRIM); f.window(X, Z + 2.7, 0, 1, 0.75, 1.7, 3.1, { arch: true, glass: OAK, panes: true, frame: BUFF, fw: 0.24, out: 0.1, bars: [1, 1], bar: OAK_BAR, depth: 0.2 }); f.block(X, Z + 2.4, 0, 1, 2.6, -drop, 1.15, 0.3, ROUGH); p.steps(X, Z + 2.72, 0, 1, 2.3, 0.75, 0.5); for (const s of [-1, 1]) f.window(X + s * 2.0, Z + 1.72, s * 0.7, 0.714, 1.9, 0.7, 1.9, { ...w, fw: 0.1, bars: [0, 2] });
    f.window(X, 7, 0, 1, 4.95, 1.5, 2.6, { ...w, bars: [1, 2], sill: 0, lit: 1 }); }
  for (const [x, z] of [[-2, -4], [9, 1.5], [-4, -14.5]]) f.chimney(x, z, 9.5, 14.9, 1.3, 0.85, VILLA_TRIM);
  f.drain(south, south.len - 0.5, -drop, EAVE - 0.35, { out: 0.24 }); f.drain(side(17.4, 5.8, 8), 0.4, -drop, 7.05, { out: 0.24 });
}

/** Lundby gamla kyrka: a small whitewashed village church with a three-sided choir, a porch and a sacristy under copper, and a bell tower of red boards that stands south of it. The tower's outline is the survey's, its height is by its shadow, six sides of red-painted wood are the parish's words; its slope and louvres are guesses. */
function lundby(p, f, drop) {
  const EAVE = 4.7, ring = [[4.85, 5.9], [-10.9, 5.9], [-10.9, -6.1], [4.85, -6.1], [7.5, -2.6], [7.5, 2.4]].reverse(), all = edges(ring);
  const w = { frame: LIME_TRIM, fw: 0.18, bars: [2, 4], bar: WHITE_BAR, arch: true, sill: 0.16, lit: 0.9, depth: 0.34 };
  f.band(ring, -drop, 0.35, 0.16, ROUGH); f.walls(ring, 0.35, EAVE, LIME); f.band(ring, EAVE - 0.28, EAVE, 0.28, LIME_TRIM);
  f.band(ring, EAVE - 0.07, EAVE - 0.01, 0.42, LIME_TRIM);
  // Roof: gable in the west, sloping round the choir in the east.
  { const g = p.grow(ring, 0.42), W = -11.35, y = EAVE - 0.02, R0 = [W, 11, -0.1], R1 = [4.7, 11, -0.1], up = [0, 1, 0], P = ([x, z]) => [Math.max(x, W), y, z];
    for (const e of edges(g)) { if (e.n[0] < -0.9) continue; const a = P(e.a), b = P(e.b); if (Math.abs(e.n[0]) < 0.2) { const [l, r] = a[0] < b[0] ? [a, b] : [b, a]; f.quad(LIME_ROOF, l, r, R1, R0, up); } else f.tri(LIME_ROOF, a, b, R1, up); }
    f.tri(LIME, [-10.9, EAVE, -6.1], [-10.9, EAVE, 5.9], [-10.9, 10.85, -0.1], [-1, 0, 0]); }
  for (const x of [-7.2, -3.6, 0.6]) f.window(x, -6.1, 0, -1, 1.5, 1.35, 2.35, w);
  f.window(-2.5, 5.9, 0, 1, 1.5, 1.35, 2.35, w); // between the porch and the sacristy
  for (const e of all) if (Math.abs(e.n[0]) > 0.3 && e.n[0] > 0) f.window(...mid(e), ...e.n, 1.5, 1.15, 2.35, { ...w, bars: [1, 4] });
  // The porch with the south door, and the sacristy: lean-tos under copper.
  for (const lean of ADDED) {
    const LOW = 3, over = 0.25, [[x0, z0], , [x1, z1]] = lean; // corners as rect() gives them
    f.band(lean, -drop, 0.35, 0.16, ROUGH); f.walls(lean, 0.35, LOW, LIME);
    for (const [x, s] of [[x0, -1], [x1, 1]]) f.tri(LIME, [x, LOW, z0], [x, LOW, z1], [x, EAVE - 0.3, z0], [s, 0, 0]);
    const [a, b, c, d] = [[x0 - over, LOW - 0.1, z1 + over], [x1 + over, LOW - 0.1, z1 + over], [x1 + over, EAVE - 0.3, z0], [x0 - over, EAVE - 0.3, z0]];
    f.quad(VERDIGRIS, a, b, c, d, [0, 1, 0.5]); f.quad(LIME_TRIM, a, b, c, d, [0, -1, -0.5]);
  }
  f.window(-7.2, 8.9, 0, 1, 0.2, 1.4, 2.3, { arch: true, glass: OAK, planks: true, frame: BUFF, fw: 0.2, out: 0.12, bars: [1, 1], bar: OAK_BAR, depth: 0.36, proud: 0.12 }); p.steps(-7.2, 9.06, 0, 1, 2.2, 0.2, 0.7); lantern(p, -5.75, 2, 8.9);
  f.window(2, 8.9, 0, 1, 1.2, 0.8, 1.2, { ...w, arch: false, bars: [1, 2] });
  f.window(-10.9, -0.1, -1, 0, 0.2, 1.6, 2.9, { arch: true, glass: OAK, planks: true, frame: BUFF, fw: 0.26, out: 0.16, bars: [1, 1], bar: OAK_BAR, depth: 0.36, proud: 0.16 }); p.steps(-11.06, -0.1, -1, 0, 2.3, 0.2, 0.7); f.window(-10.9, -0.1, -1, 0, 6.2, 0.8, 1.3, { ...w, bars: [1, 2] });
  // The bell tower: boards leaning inwards, louvres before the bells, and a roof that is grey-green in the aerial photos of 2023 and 2025: taken for copper.
  { const [X, Z] = BELLS, FOOT = -drop - 0.8, TOP = 5.9, small = (k) => TOWER.map(([x, z]) => [X + (x - X) * k, Z + (z - Z) * k]), head = small(0.62), eave = small(0.72);
    edges(TOWER).forEach((e, i) => { const a = head[i], b = head[(i + 1) % 6]; f.quad(RED, [e.a[0], FOOT, e.a[1]], [e.b[0], FOOT, e.b[1]], [b[0], TOP, b[1]], [a[0], TOP, a[1]], [e.n[0], 0.15, e.n[1]]); });
    for (const e of edges(small(0.67))) f.window(...mid(e), ...e.n, 4.1, 0.75, 1.3, { glass: IRON, frame: RED_TRIM, fw: 0.08, bars: [0, 5], bar: RED_TRIM, depth: 0.05 });
    f.band(head, TOP - 0.2, TOP, 0.12, RED_TRIM);
    for (const e of edges(eave)) { f.tri(PATINA, [e.a[0], TOP - 0.1, e.a[1]], [e.b[0], TOP - 0.1, e.b[1]], [X, 9.2, Z], [e.n[0], 0.7, e.n[1]]); f.tri(PATINA, [e.a[0], TOP - 0.1, e.a[1]], [e.b[0], TOP - 0.1, e.b[1]], [X, TOP - 0.1, Z], [0, -1, 0]); }
    p.ball(0.14, C.gold, X, 9.3, Z); }
}

