// The former Göteborgs Enskilda Bank, Lilla Torget 5 and Västra Hamngatan 1: a palace of brick with towers by Georg Krüger, 1888, lengthened along the square in 1904, and stripped to smooth
// plaster by Nils Einar Eriksson in 1938, who kept the ground floor of cut blocks and round arches. After docs/reference/lilla-torget.md: the square's front from photographs in the national
// register, the edge of the roof (17.7 m over y = 0, 18.6 m over the street) from the city's base map, the roof with its long vault of glass from the air photo of 2025.
// Guesses: Västra Hamngatan (here as the square), the granite doorway on the cut corner beyond "granite, with doors of bronze", the walls away from the streets.
// Local frame: that of lilla-torget.js.
import { paint } from '../../core/landmark-kit.js';
import { at, edges } from './facade.js';
import { BLOCK, DOWN, UP, belt, sheet, skylight } from './lilla-torget.js';
import { archivolt } from './sveahuset.js';

const WALL = paint('#d9d2bf', 'ochre'), LOW = paint('#d3ccba', 'ochre'), TRIM = paint('#e6e0d0', 'ochre'), SIDE = paint('#e4e1d6', 'ochre'), FOOT = paint('#8a8782', 'granite'), STONE = paint('#8f8b86', 'granite');
const SASH = paint('#8c8a7c', 0), OAK = paint('#6b4a33', 'wood'), BRONZE = paint('#4a3d2c', 0), SHEET = paint('#8fb39c', 'copper'), TOP = paint('#8dac94', 'copper'), LID = paint('#5a4438', 0), GREY = paint('#9a9da4', 'roofing'), GLASS = paint('#6d7d88', 'pane'), BAR = paint('#c9ccce', 0), PIPE = paint('#4b4640', 0), WOOD = paint('#a08a70', 'wood');

const X0 = 30.4, NE = 67.97, X1 = 70.2, CUT = 2.98, Z1 = 32.25, STRING = 4.75, EAVES = 17.7, DECK = 21;
const STREET = [[X0, 0], [45.5, 0], [45.5, -0.22], [NE, -0.22], [X1, CUT], [69.98, Z1]];
const AXES = [33.5, 37.4, 40.7, 44, 47.8, 51.2, 54.6, 58, 61.4, 64.8], SIDES = Array.from({ length: 9 }, (_, i) => 2.1 + i * 3.17);

const plain = { frame: TRIM, bar: SASH, fw: 0.28, out: 0.07, thick: 0.045, depth: 0.2 };
/** One bay round (x, z): an arch among cut blocks, and three floors of plain windows in flat surrounds. */
function bay(f, x, z, n, kind) {
  const w = kind === 'corner' ? 2 : 2.05, r = w / 2, top = 3.2, o = { frame: LOW, bar: OAK, fw: 0.08, out: 0.03, arch: true };
  if (kind) f.door(x, z, ...n, kind === 'corner' ? 3.3 : top, w, { ...o, glass: kind === 'corner' ? BRONZE : OAK, panes: true, fan: true, bars: [1, 1], depth: 0.6 });
  else f.window(x, z, ...n, 0.1, w, top - 0.1, { ...o, bars: [1, 2], lit: 1, depth: 0.45 });
  archivolt(f, x, z, n, top - r, r + 0.08, 0.4, 0.09, 11, TRIM, 0.16, 0.02);
  const pair = kind === 'house';
  for (const u of pair ? [-0.78, 0.78] : [0]) f.window(x + n[1] * u, z - n[0] * u, ...n, 5.4, pair ? 1.1 : 1.3, 2.35, { ...plain, bars: [1, 0], lit: 0.5 });
  for (const [y, h] of [[9.25, 2.65], [13.6, 2.4]]) f.window(x, z, ...n, y, 1.3, h, { ...plain, bars: [1, 2], lit: 0.4 });
}
/** Joints of the ground floor: courses between the arches that begin at `mids`. */
function courses(f, e, mids) {
  const ends = [0, ...mids, e.len], H = 0.5;
  for (let i = 0; i + 1 < ends.length; i++) for (let y = -0.6, c = 0; y + H < STRING - 0.1; y += H, c++) {
    const up = y + H / 2 - 2.17, half = up > 0 ? (up > 1.95 ? 0 : Math.sqrt(1.95 ** 2 - up * up)) : 1.16, a = ends[i] + (i ? half : 0) + 0.02, b = ends[i + 1] - (i + 2 < ends.length ? half : 0) - 0.02;
    if (b - a > 0.15) f.block(...at(e, (a + b) / 2), ...e.n, b - a, y + 0.02, y + H - 0.02, 0.06, LOW);
  }
}
/** Small dormer with a bent lid of dark sheet. */
function dormer(f, x, z, n) {
  const w = 1.25, y = EAVES + 0.75, h = 1.25, P = (u, v, d) => [x + n[1] * u + n[0] * d, y + v, z - n[0] * u + n[1] * d], K = 4, C = (i, d) => { const a = -1 + (2 * i) / K; return P(a * (w / 2 + 0.08), h + 0.22 * (1 - a * a), d); };
  for (const s of [-1, 1]) f.quad(LID, P((s * w) / 2, -0.3, 0), P((s * w) / 2, h, 0), P((s * w) / 2, h, -1.9), P((s * w) / 2, -0.3, -1.9), [n[1] * s, 0, -n[0] * s]);
  f.quad(LID, P(-w / 2, -0.3, 0), P(w / 2, -0.3, 0), P(w / 2, h, 0), P(-w / 2, h, 0), [n[0], 0, n[1]]);
  for (let i = 0; i < K; i++) { f.quad(LID, C(i, 0.12), C(i + 1, 0.12), C(i + 1, -1.9), C(i, -1.9), UP); f.tri(LID, P(0, h - 0.02, 0.1), C(i, 0.1), C(i + 1, 0.1), [n[0], 0, n[1]]); }
  f.window(...[x, z], ...n, y + 0.08, w - 0.28, h - 0.18, { frame: LID, bar: SASH, fw: 0.05, out: 0.04, bars: [1, 1], thick: 0.03, lit: 0.5 });
}

function bank(p, f, drop) {
  const fronts = [[STREET[0], STREET[1]], [STREET[2], STREET[3]], [STREET[3], STREET[4]], [STREET[4], STREET[5]]].map(([a, b]) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, len, n: [(b[1] - a[1]) / len, -(b[0] - a[0]) / len] }; });
  const wall = (hex, a, b, y0, y1, n) => f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
  const mids = [AXES.slice(0, 4).map((x) => x - X0), AXES.slice(4).map((x) => x - 45.5), [fronts[2].len / 2], SIDES];
  for (const [i, e] of fronts.entries()) {
    wall(LOW, e.a, e.b, -drop, STRING, e.n); wall(WALL, e.a, e.b, STRING, EAVES, e.n);
    for (const [k, t] of mids[i].entries()) bay(f, ...at(e, t), e.n, i === 2 ? 'corner' : i === 0 && k === 0 ? 'house' : null);
    courses(f, e, mids[i]);
    let a = 0; for (const [t, h] of [...(i === 0 ? [[mids[0][0], 1.14]] : i === 2 ? [[mids[2][0], 1.14]] : []), [e.len, 0]]) { if (t - h > a) f.block(...at(e, (a + t - h) / 2), ...e.n, t - h - a, -drop, -0.5, 0.12, FOOT); a = t + h; }
    if (i !== 2) for (const t of mids[i].slice(i ? 0 : 1)) dormer(f, ...at(e, t, -0.55), e.n);
  }
  wall(WALL, STREET[1], STREET[2], -drop, EAVES, [-1, 0]);
  { const e = fronts[2], [x, z] = at(e, e.len / 2); for (const s of [-1, 1]) f.block(x + e.n[1] * s * 1.36, z - e.n[0] * s * 1.36, ...e.n, 0.62, -drop, 3.9, 0.24, STONE); f.block(x, z, ...e.n, 3.5, 3.9, 4.5, 0.34, STONE); } // the corner's doorway of granite
  belt(f, STREET, STRING, STRING + 0.16, 0.12, TRIM); belt(f, STREET, STRING + 0.16, STRING + 0.32, 0.28, TRIM);
  belt(f, STREET, 16.55, 16.7, 0.08, TRIM); belt(f, STREET, 17.15, 17.35, 0.2, TRIM); belt(f, STREET, 17.35, 17.55, 0.42, TRIM); belt(f, STREET, 17.55, EAVES, 0.52, SHEET);
  for (const [i, t] of [[0, 5.35], [1, 0.3], [3, 14.8]]) f.drain(fronts[i], t, -1.2, 17.2, { hex: PIPE, out: 0.14 });
  // Walls over the neighbours: white towards Lilla Torget 4, with the whole line of the roof.
  const k = 2.9, S = [[X0, EAVES, -0.5], [NE + 0.2, EAVES, -0.7], [X1 + 0.5, EAVES, CUT - 0.2], [70.45, EAVES, Z1]], T = [[X0, DECK, k], [66.6, DECK, k], [67.3, DECK, 3.9], [67.1, DECK, Z1]];
  sheet(f, SIDE, [[X0, -drop, 0], [X0, EAVES, 0], [X0, DECK, k], [X0, DECK, Z1], [X0, -drop, Z1]], [-1, 0, 0]); f.tri(SIDE, [X0, EAVES, -0.5], [X0, EAVES, 0], [X0, DECK, k], [-1, 0, 0]);
  sheet(f, SIDE, [[X0, 8, Z1], [69.98, 8, Z1], [69.98, EAVES, Z1], [67.1, DECK, Z1], [X0, DECK, Z1]], [0, 0, 1]);
  // Steep slopes of green sheet to the streets, then a flat roof.
  for (let i = 0; i < 3; i++) { const n = [[0, 1.4, -1], [1, 1.4, -1], [1, 1.4, 0]][i]; f.quad(SHEET, S[i], S[i + 1], T[i + 1], T[i], n); }
  const V = [34.3, 55.4, 14.6, 24.6]; // the grey roof with the glass, a step lower than the rest
  for (const [a, b, c, d] of [[X0, 66.6, k, V[2]], [X0, V[0], V[2], V[3]], [V[1], 66.6, V[2], V[3]], [X0, 66.6, V[3], Z1]]) f.quad(TOP, [a, DECK, c], [b, DECK, c], [b, DECK, d], [a, DECK, d], UP);
  sheet(f, TOP, [[66.6, DECK, k], [67.3, DECK, 3.9], [67.1, DECK, Z1], [66.6, DECK, Z1]]);
  const ring = [[V[0], V[2]], [V[1], V[2]], [V[1], V[3]], [V[0], V[3]]], g = DECK - 0.8; f.walls(ring, g, DECK, GREY, true); f.quad(GREY, ...ring.map(([x, z]) => [x, g, z]), UP);
  f.walls([[35.8, 16.4], [54.2, 16.4], [54.2, 21.9], [35.8, 21.9]], g, g + 0.45, BAR); f.barrel(35.8, 54.2, 16.4, 21.9, g + 0.45, 1.25, GLASS, 'x', { ribs: BAR, pitch: 0.72, purlins: 2, n: 8 });
  f.walls([[31.2, 17.4], [33.6, 17.4], [33.6, 20.2], [31.2, 20.2]], DECK, DECK + 0.35, BAR); f.barrel(31.2, 33.6, 17.4, 20.2, DECK + 0.35, 0.6, GLASS, 'x', { ribs: BAR, pitch: 0.6, n: 6 });
  // A terrace behind it with a pergola, the machine room by the western end, hatches, roof lights and a chimney.
  f.quad(WOOD, [46.5, DECK + 0.04, 26.4], [55, DECK + 0.04, 26.4], [55, DECK + 0.04, 31.6], [46.5, DECK + 0.04, 31.6], UP);
  for (let i = 0; i <= 10; i++) p.limb([46.6 + i * 0.83, DECK + 2.3, 26.5], [46.6 + i * 0.83, DECK + 2.3, 31.5], 0.045, 0.045, WOOD, 4); for (const z of [26.6, 31.4]) { p.limb([46.4, DECK + 2.2, z], [55.1, DECK + 2.2, z], 0.06, 0.06, WOOD, 4); for (const x of [46.6, 50.8, 54.9]) p.limb([x, DECK, z], [x, DECK + 2.2, z], 0.05, 0.05, WOOD, 4); }
  const box = (x0, x1, z0, z1, h, hex) => { const r = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; f.walls(r, DECK, DECK + h, hex); f.quad(TOP, ...r.map(([x, z]) => [x, DECK + h, z]), UP); };
  box(33, 38.4, 5.2, 11, 1.3, SHEET); box(60.6, 63.6, 8.6, 11.4, 1.6, SHEET); box(39.5, 42, 26.6, 30.6, 1.9, SIDE); box(57.6, 63.4, 26.4, 31.4, 0.8, SHEET);
  for (const [x, z] of [[42, 6.2], [46.6, 5], [50, 8.4], [53.4, 5.6], [57, 8.2], [64.6, 14.6], [64.4, 19.6], [64.8, 24]]) skylight(f, x, DECK + 0.05, z, [0, 1], 0, 0.9, 1.1, SHEET);
  f.chimney(48.8, 12, DECK - 0.1, DECK + 1.9, 1.7, 0.8, SIDE); f.chimney(62.6, 21, DECK - 0.1, DECK + 1.7, 0.9, 1.5, SIDE);
}

export default [{ name: 'Göteborgs Enskilda Bank', at: [-250, 206], also: [[-272, 208]], ...BLOCK, build: bank }];
