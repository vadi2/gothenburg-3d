// The old Dickson library (now Allégården) and Hagabadet by Södra Allégatan, and the customs warehouse at Packhusplatsen.
// Outlines come from the map data, and the overall height of the last two. Storeys, window rows, roofs, towers, portals
// and colours are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const ROUGH = paint('#8f8478', 'granite'), RED = brick('#a07f72'), RED_DARK = brick('#78594f'), BUFF = stone('#c0b299'), SLATES = paint('#50565a', 'slate'), COPPER = paint('#80ad9d', 'copper');
const BATH = brick('#c9ba9d'), BATH_DARK = brick('#ad9d80'), CREAM = plaster('#ece3cd'), TIN = paint('#5c6264', 'copper');
const CUSTOMS = plaster('#cfbd95'), CUSTOMS_LOW = plaster('#c2b190'), CUSTOMS_TRIM = plaster('#eee6d2'), ROOF_GLASS = paint('#51646c', 'pane'), FELT = paint('#6c6f70', 0);
const OAK = paint('#4a3322', 'wood'), OAK_BAR = paint('#6a4a32', 'wood'), GATE = paint('#3f5147', 'wood'), IRON = paint('#25292b', 0), LAMP = paint('#d2bb88', 'paneLit');

export default [
  { name: 'Dicksonska folkbiblioteket', at: [-571, 853], origin: [-571, 841], heading: 178.2, door: [-6.4, 1.2], build: library },
  { name: 'Hagabadet', at: [-625, 862], origin: [-617, 866], heading: 174, door: [9.5, 30.5], build: bathHouse },
  { name: 'Tullpackhuset', at: [-441.5, -48.6], origin: [-441.5, -48.6], heading: 58.1, door: [0, 24.5], build: customsHouse },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const lantern = (p, x, y, z) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5); };
/** Glass roof with two slopes over a rectangle, long way along x, with a bar every two metres. */
function skylight(f, x0, x1, z0, z1, y, rise, hex) {
  const m = (z0 + z1) / 2, n = Math.max(1, Math.round((x1 - x0) / 2));
  f.walls(rect(x0, x1, z0, z1), y - 1, y, hex);
  for (const z of [z0, z1]) { const up = [0, 1, z > m ? 1 : -1]; f.quad(ROOF_GLASS, [x0, y, z], [x1, y, z], [x1, y + rise, m], [x0, y + rise, m], up); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; f.quad(hex, [x - 0.05, y + 0.04, z], [x + 0.05, y + 0.04, z], [x + 0.05, y + rise + 0.04, m], [x - 0.05, y + rise + 0.04, m], up); } }
  for (const [x, s] of [[x0, -1], [x1, 1]]) f.tri(ROOF_GLASS, [x, y, z0], [x, y, z1], [x, y + rise, m], [s, 0, 0]);
}

/** The Dickson library, 1897: brick on a storey of rough granite, a heavy round doorway under a gable, and a round corner tower. */
function library(p, f, drop) {
  const Z = -0.9, ring = [[12.9, Z], [-12.2, Z], [-11.6, -28], [-1.3, -28], [-1.3, -26.6], [10, -26], [9.7, -14.7], [12.9, -14.6]], EAVE = 8.4, LOW = 3.9;
  const [front, east, back1, , back2, yard, , west] = edges(ring), w = { frame: BUFF, fw: 0.17, bars: [1, 2], lit: 0.6 };
  f.band(ring, -drop, 0.6, 0.22, ROUGH); f.walls(ring, 0.6, LOW, ROUGH); f.band(ring, LOW, LOW + 0.3, 0.14, BUFF); f.walls(ring, LOW + 0.3, EAVE, RED); f.band(ring, 7.55, 7.7, 0.06, RED_DARK); f.band(ring, EAVE - 0.35, EAVE, 0.22, RED_DARK);
  f.hip(-12.2, 12.9, -14.6, Z, EAVE, 14.2, SLATES, { over: 0.3, end: 0, wall: RED }); f.hip(-11.7, 9.8, -26.1, -9, EAVE, 13.4, SLATES, { over: 0.4, end: 5 });
  lid(f, rect(-11.6, -1.3, -28, -26), [-6, -27], EAVE + 0.02, FELT);
  for (const [e, n] of [[east, 6], [west, 3], [yard, 3], [back1, 2], [back2, 3]]) { f.row(e, n, 1.35, 1.2, 1.75, { ...w, frame: ROUGH, margin: 0.6 }); f.row(e, n, 4.9, 1.45, 2.5, { ...w, arch: true, margin: 0.6, sill: 0.12 }); }
  // Front: windows in threes under round arches on one side of the gable, a reading room window on the other.
  const three = (x) => { for (const k of [-1, 0, 1]) f.window(x + k * 1.25, Z, 0, 1, 4.95, 0.85, 2.45, { ...w, arch: true, fw: 0.14 }); f.block(x, Z, 0, 1, 4.2, 4.62, 4.8, 0.18, BUFF); for (const k of [-1, 1]) f.window(x + k * 1.05, Z, 0, 1, 1.35, 1.15, 1.75, { ...w, frame: ROUGH }); };
  three(0.7); three(5.4);
  f.window(-11.1, Z, 0, 1, 4.95, 0.95, 2.45, { ...w, arch: true, fw: 0.14 }); f.window(-11.1, Z, 0, 1, 1.35, 1, 1.75, { ...w, frame: ROUGH });
  // The gable, a little forward, with the arch of the door.
  { const X = -6.4, H = 3.7, z = Z + 0.3, G = rect(X - H, X + H, -4, z), T = 15.4;
    f.band(G, -drop, 0.6, 0.22, ROUGH); f.walls(G, 0.6, LOW + 0.9, ROUGH); f.band(G, LOW + 0.9, LOW + 1.2, 0.14, BUFF); f.walls(G, LOW + 1.2, 9.4, RED);
    let y = 9.4; for (const [h, t] of [[3.7, 11], [2.75, 12.5], [1.8, 14], [0.85, T]]) { f.block(X, z - 0.5, 0, 1, h * 2, y, t, 0.5, RED); f.back(X, z - 0.5, 0, 1, h * 2, y, t, RED); f.block(X, z - 0.56, 0, 1, h * 2 + 0.2, t, t + 0.18, 0.64, BUFF); f.back(X, z - 0.56, 0, 1, h * 2 + 0.2, t, t + 0.18, BUFF); y = t + 0.18; }
    for (const s of [-1, 1]) f.quad(SLATES, [X + s * 3.9, 9.3, z - 0.45], [X, 14.6, z - 0.45], [X, 14.6, -8], [X + s * 3.9, 9.3, -4], [s, 1, 0]);
    for (const k of [-1, 0, 1]) f.window(X + k * 1.75, z, 0, 1, 5.9, 1.2, k ? 2.7 : 3.2, { ...w, arch: true, lit: 1 }); f.window(X, z, 0, 1, 10.1, 1.1, 1.8, { ...w, arch: true, bars: [1, 1] });
    f.window(X, z, 0, 1, 0.4, 2.3, 3.25, { arch: true, glass: OAK, frame: BUFF, fw: 0.3, out: 0.16, bars: [1, 1], bar: OAK_BAR, depth: 0.45, proud: 0.16 });
    // Long wedge stones round the arch.
    for (let i = 0; i < 11; i++) { const a = ((i + 0.5) / 11) * Math.PI, c = Math.cos(a), s = Math.sin(a), r0 = 1.46, r1 = i % 2 ? 2.2 : 2.02, d = 0.12, P = (r, k, o) => [X + Math.cos(a + k) * r, 2.5 + Math.sin(a + k) * r, z + o]; const A = [P(r0, -d, 0.2), P(r1, -d, 0.2), P(r1, d, 0.2), P(r0, d, 0.2)], B = [P(r0, -d, 0), P(r1, -d, 0), P(r1, d, 0), P(r0, d, 0)]; f.quad(BUFF, ...A, [0, 0, 1]); f.quad(BUFF, A[1], A[2], B[2], B[1], [c, s, 0]); f.quad(BUFF, A[0], A[1], B[1], B[0], [s, -c, 0]); f.quad(BUFF, A[2], A[3], B[3], B[2], [-s, c, 0]); }
    p.steps(X, z + 0.1, 0, 1, 2.9, 0.4, 0.4); for (const s of [-1, 1]) lantern(p, X + s * 2.75, 2.7, z); }
  // Corner tower with a slated cone.
  { const X = 11.2, z = -2.65, r = 2.9, circle = (k) => Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [X + Math.cos(a) * k, z + Math.sin(a) * k]; }), O = circle(r);
    f.band(O, -drop, 0.6, 0.2, ROUGH); f.walls(O, 0.6, LOW, ROUGH); f.band(O, LOW, LOW + 0.3, 0.14, BUFF); f.walls(O, LOW + 0.3, 11.2, RED); f.band(O, 8.7, 8.95, 0.12, BUFF); f.band(O, 10.85, 11.2, 0.32, BUFF);
    for (const e of edges(O)) { const c = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; if (e.n[1] > -0.3 && e.n[0] > -0.6) { f.window(...c, ...e.n, 9.15, 0.5, 1.35, { ...w, fw: 0.12, bars: [0, 1], arch: true, depth: 0.12 }); } }
    edges(O).forEach((e, i) => { if (i % 2 && e.n[1] > -0.2 && e.n[0] > -0.5) { const c = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2]; f.window(...c, ...e.n, 4.95, 0.62, 2.4, { ...w, fw: 0.11, bars: [0, 2], arch: true, depth: 0.12 }); f.window(...c, ...e.n, 1.4, 0.55, 1.6, { ...w, frame: ROUGH, fw: 0.11, bars: [0, 1], depth: 0.12 }); } });
    p.lathe([[2.6, -0.02], [3.4, 0], [2.55, 1], [1.35, 3.4], [0.5, 5.5], [0.06, 6.7]], 20, SLATES, X, 11.2, z); p.ball(0.2, COPPER, X, 18, z); p.cyl(0.03, 0.05, 1.5, 6, COPPER, X, 18.7, z); }
  f.drain(front, front.len - 0.4, -drop, EAVE - 0.35, { out: 0.2 }); f.drains(east, 0.5, -drop, EAVE - 0.35, { out: 0.2 });
  for (const [x, z] of [[-1, -9.5], [5.5, -17]]) f.chimney(x, z, 10, 16.4, 1.5, 0.9, RED_DARK);
}

/** Hagabadet, the bath house of 1876: a whole block in pale brick with round-arched windows, and a glass roof over the pool. */
function bathHouse(p, f, drop) {
  const ring = [[33.2, 28.2], [9.5, 28.1], [-14.4, 28.6], [-14.6, 17.1], [-8.4, -27], [15, -24], [39.8, -19.6]], EAVE = 12.8, LOW = 4.7, all = edges(ring);
  const w = { frame: CREAM, fw: 0.17, bars: [1, 2], bar: OAK_BAR, sill: 0.16, lit: 0.45 }, inner = p.grow(ring, -13);
  f.band(ring, -drop, 0.9, 0.16, C.granite); f.walls(ring, 0.9, EAVE, BATH); f.band(ring, LOW, LOW + 0.35, 0.18, CREAM); f.band(ring, 8.9, 9.05, 0.07, CREAM); f.band(ring, EAVE - 0.95, EAVE - 0.8, 0.09, CREAM); f.band(ring, EAVE - 0.4, EAVE, 0.5, CREAM);
  for (let y = 1.5; y < LOW - 0.3; y += 0.62) f.band(ring, y, y + 0.1, 0.03, BATH_DARK);
  f.courtRoof(ring, inner, EAVE, 17, TIN); f.walls(inner, 6, EAVE, CREAM, true); lid(f, inner, [12.5, 1.5], 6.5, FELT);
  // The pool hall in the middle of the block.
  f.walls(rect(5, 20, -5, 9.5), 6, 12, CREAM); skylight(f, 5, 20, -5, 9.5, 12.4, 3.4, COPPER);
  for (const e of edges(rect(5, 20, -5, 9.5))) f.row(e, 4, 8, 1.6, 3, { ...w, arch: true, lit: 1, margin: 0.6 });
  all.forEach((e, i) => {
    const n = Math.max(2, Math.round((e.len - 1.6) / 3.45)), m = 0.8, corner = (t) => t < 0.5;
    f.row(e, n, 1.4, 1.6, 2.7, { ...w, arch: true, lit: 0.6, margin: m }); f.row(e, n, 5.7, 1.35, 2.6, { ...w, arch: true, margin: m, at: (k) => (k % 2 ? {} : { hood: 0.2 }) }); f.row(e, n, 9.6, 1.2, 1.9, { ...w, margin: m });
    for (const t of [0.4, e.len - 0.4]) if (!((i === 0 && t > 5) || (i === 1 && corner(t)))) f.pilaster(e, t, LOW + 0.35, EAVE - 0.95, 0.75, 0.16, CREAM);
    for (let k = 1; k < n; k++) f.block(...at(e, m + ((e.len - 2 * m) * k) / n), ...e.n, 0.5, LOW + 0.35, EAVE - 0.95, 0.1, BATH_DARK);
    f.drains(e, 1, -drop, EAVE - 0.4, { out: 0.2 });
  });
  // Entrance front: three wide bays under a pediment, with a pillared porch.
  { const X = 9.5, z = 29.2, H = 6.4, M = rect(X - H, X + H, 20, z), e = edges(M)[2], T = 14.2;
    f.band(M, -drop, 0.9, 0.16, C.granite); f.walls(M, 0.9, T, BATH); f.band(M, LOW, LOW + 0.35, 0.18, CREAM); f.band(M, T - 0.4, T, 0.4, CREAM); for (let y = 1.5; y < LOW - 0.3; y += 0.62) f.band(M, y, y + 0.1, 0.03, BATH_DARK);
    f.pediment(X, z, 0, 1, H * 2, T, 3.6, 9, BATH, CREAM, TIN, 0.45); p.disc(0.95, CREAM, X, T + 1.35, z, 0, 1, 0.1); f.window(X, z + 0.12, 0, 1, T + 0.75, 1.2, 1.2, { frame: CREAM, fw: 0.1, arch: 0.6, bars: [1, 1], depth: 0.02 });
    f.row(e, 3, 5.8, 2.1, 6, { ...w, arch: true, bars: [2, 5], margin: 0.7, lit: 1 }); for (const t of [0.45, 4.35, e.len - 4.35, e.len - 0.45]) f.pilaster(e, t, LOW + 0.35, T - 0.4, 0.7, 0.2, CREAM);
    for (const s of [-1, 1]) f.window(X + s * 4.5, z, 0, 1, 1.4, 1.6, 2.7, { ...w, arch: true, lit: 0.8 });
    f.window(X, z, 0, 1, 0.6, 2.3, 3.5, { arch: true, glass: OAK, panes: true, frame: BUFF, fw: 0.28, out: 0.2, bars: [1, 1], bar: OAK_BAR, proud: 0.05 });
    f.block(X, z, 0, 1, 4.8, 4.55, 5.05, 1.7, BUFF); f.block(X, z, 0, 1, 5.1, 5.05, 5.2, 1.85, BUFF); for (const s of [-1, 1]) { f.block(X + s * 1.95, z + 1, 0, 1, 0.62, -drop, 0.6, 0.62, C.granite); p.cyl(0.21, 0.25, 3.5, 14, BUFF, X + s * 1.95, 2.45, z + 1.3); p.box(0.62, 0.3, 0.62, BUFF, X + s * 1.95, 4.4, z + 1.3); p.box(0.6, 0.2, 0.6, BUFF, X + s * 1.95, 0.68, z + 1.3); lantern(p, X + s * 2.8, 2.9, z); }
    p.steps(X, z + 0.15, 0, 1, 3.2, 0.6, 1.5); }
  for (const [x, z] of [[-8, 5], [31, 8], [27, -16], [0, -19]]) f.chimney(x, z, 14.5, 19.4, 1.7, 1, BATH_DARK);
}

/** The customs warehouse of the 1860s: 112 metres of arches along the quay, with corner pavilions and a gabled middle. */
function customsHouse(p, f, drop) {
  const A = 56, B = 22.3, R = rect(-A, A, -B, B), EAVE = 14, LOW = 5.3, [river, south, city, north] = edges(R);
  const w = { frame: CUSTOMS_TRIM, fw: 0.2, bars: [1, 3], sill: 0.18, lit: 0.4 }, T = p.grow(R, -3.2);
  f.band(R, -drop, 1, 0.18, C.granite); f.walls(R, 1, LOW, CUSTOMS_LOW); f.band(R, LOW, LOW + 0.4, 0.24, CUSTOMS_TRIM); f.walls(R, LOW + 0.4, EAVE, CUSTOMS); f.band(R, 9.75, 9.95, 0.1, CUSTOMS_TRIM); f.band(R, EAVE - 0.45, EAVE, 0.55, CUSTOMS_TRIM);
  for (let y = 1.6; y < LOW - 0.2; y += 0.6) f.band(R, y, y + 0.05, 0.03, CUSTOMS_TRIM);
  p.walls(p.grow(R, 0.5), EAVE, 17.2, TIN, T); f.band(T, 17.1, 17.3, 0.12, CUSTOMS_TRIM); f.quad(FELT, ...T.map(([x, z]) => [x, 17.2, z]), [0, 1, 0]);
  for (const x of [-34, 0, 34]) skylight(f, x - 12, x + 12, -8, 8, 17.9, 3.2, COPPER);
  const middle = (e) => e === city || e === river;
  for (const [e, n] of [[city, 27], [river, 27], [south, 10], [north, 10]]) {
    const m = 0.9, step = (e.len - 2 * m) / n, skip = middle(e) ? (i) => Math.abs(i - 13) < 2 : undefined;
    // Arches at street level: every fourth is a warehouse gate.
    f.row(e, n, 1.45, 1.85, 3.1, { ...w, arch: true, lit: 0.6, margin: m, skip: (i) => skip?.(i) || i % 4 === 2 });
    f.row(e, n, 0.5, 2.3, 4.2, { glass: GATE, planks: true, bars: [1, 1], arch: true, frame: BUFF, fw: 0.24, out: 0.22, margin: m, skip: (i) => skip?.(i) || i % 4 !== 2 });
    f.row(e, n, 6.5, 1.45, 2.6, { ...w, margin: m, skip, at: (i) => ({ hood: 0.24, pediment: i < 3 || i >= n - 3 ? 0.42 : 0 }) }); f.row(e, n, 10.7, 1.35, 2.1, { ...w, margin: m, skip, bars: [1, 2] });
    // Corner pavilions: flat piers, and a parapet over the eaves.
    for (const t of [0.45, m + step * 3, e.len - m - step * 3, e.len - 0.45]) f.pilaster(e, t, LOW + 0.4, EAVE - 0.45, 0.85, 0.2, CUSTOMS_TRIM);
    for (const t of [(m + step * 3) / 2, e.len - (m + step * 3) / 2]) { const [x, z] = at(e, t), W = m + step * 3; f.block(x, z, ...e.n, W, EAVE, 15.6, 0.3, CUSTOMS); f.back(x - e.n[0] * 0.3, z - e.n[1] * 0.3, ...e.n, W, EAVE, 15.6, CUSTOMS); f.block(x - e.n[0] * 0.35, z - e.n[1] * 0.35, ...e.n, W + 0.2, 15.6, 15.85, 0.85, CUSTOMS_TRIM); }
    for (const t of [m + step * 3 + 0.8, e.len - m - step * 3 - 0.8]) f.drain(e, t, -drop, EAVE - 0.45, { out: 0.26 });
  }
  // Middle of both long sides: three tall bays under a gable, with a clock towards the city.
  for (const [s, e0] of [[1, city], [-1, river]]) {
    const z = s * (B + 0.7), H = 6.4, M = s > 0 ? rect(-H, H, B - 4, z) : rect(-H, H, z, -B + 4), e = edges(M).find((k) => k.n[1] * s > 0.9), TOP = 15.4;
    f.band(M, -drop, 1, 0.18, C.granite); f.walls(M, 1, LOW, CUSTOMS_LOW); f.band(M, LOW, LOW + 0.4, 0.24, CUSTOMS_TRIM); f.walls(M, LOW + 0.4, TOP, CUSTOMS); f.band(M, TOP - 0.45, TOP, 0.4, CUSTOMS_TRIM);
    f.pediment(0, z, 0, s, H * 2, TOP, 3.7, 8, CUSTOMS, CUSTOMS_TRIM, TIN, 0.5); if (s > 0) f.clock(0, z, 0, s, TOP + 1.45, 0.85); else p.disc(0.8, CUSTOMS_TRIM, 0, TOP + 1.45, z, 0, s, 0.12);
    f.row(e, 3, 6.4, 1.8, 3.2, { ...w, arch: true, margin: 0.7, lit: 0.9 }); f.row(e, 3, 11, 1.5, 2.2, { ...w, margin: 0.7, bars: [1, 2] }); for (const t of [0.45, 4.35, e.len - 4.35, e.len - 0.45]) f.pilaster(e, t, LOW + 0.4, TOP - 0.45, 0.75, 0.22, CUSTOMS_TRIM);
    for (const k of [-1, 1]) f.window(k * 3.95, z, 0, s, 1.45, 1.85, 3.1, { ...w, arch: true, lit: 0.8 });
    f.window(0, z, 0, s, 0.6, 2.5, 3.9, { arch: true, glass: OAK, frame: BUFF, fw: 0.34, out: 0.22, bars: [1, 1], bar: OAK_BAR, proud: 0.05 }); f.block(0, z, 0, s, 0.45, 4.25, 5.3, 0.36, BUFF); p.steps(0, z + s * 0.15, 0, s, 4, 0.6, 1.1);
    if (s > 0) for (const k of [-1, 1]) lantern(p, k * 1.95, 3, z);
  }
  for (const x of [-48, -20, 20, 48]) for (const z of [-15, 15]) f.chimney(x, z, 17, 20.6, 1.7, 1, CUSTOMS_LOW);
}
