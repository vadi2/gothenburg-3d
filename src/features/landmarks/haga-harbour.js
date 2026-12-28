// The old Dickson library (now Allégården) by Södra Allégatan.
// The outline comes from the map data. Storeys, window rows, roofs, towers, portals
// and colours are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const ROUGH = paint('#8f8478', 'granite'), RED = brick('#a07f72'), RED_DARK = brick('#78594f'), BUFF = stone('#c0b299'), SLATES = paint('#50565a', 'slate'), COPPER = paint('#80ad9d', 'copper');
const FELT = paint('#6c6f70', 0);
const OAK = paint('#4a3322', 'wood'), OAK_BAR = paint('#6a4a32', 'wood'), IRON = paint('#25292b', 0), LAMP = paint('#d2bb88', 'paneLit');

export default [
  { name: 'Dicksonska folkbiblioteket', at: [-571, 853], origin: [-571, 841], heading: 178.2, door: [-6.4, 1.2], build: library },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const lantern = (p, x, y, z) => { p.limb([x, y + 0.42, z], [x, y + 0.42, z + 0.5], 0.03, 0.03, IRON, 5); p.box(0.26, 0.44, 0.26, LAMP, x, y + 0.1, z + 0.5); p.box(0.36, 0.08, 0.36, IRON, x, y + 0.36, z + 0.5); };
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
