// Sjöfartsmuseet and Sjömanstornet on Stigberget, 1933 (Karl M. Bengtson), with the entrance of 2022: yellow brick on an arcade of dark
// granite, two rows of dark windows, no roof to be seen from the street; beside it the memorial to the seamen lost in the First World War,
// a brick column with a copper-green gallery and a bronze woman looking out to sea. Both stand on a terrace over the road along the river.
// Read off four photos (city guide, press pictures, Royal Museums Greenwich 1147204): window rows, arches, cornice, tower and terrace, scaled
// to the outline on the map. The 8 m that the map gives the tower are its gallery: the shaft is 5.7 m thick. Guesses: the back and the west wing.
import { hash01 } from '../../core/geo.js';
import { C, paint } from '../../core/landmark-kit.js';
import { edges, facade, LIT, rect, UNLIT } from './facade.js';

const BRICK = paint('#b0966c', 'brick'), STONE = paint('#6b6966', 'granite'), EDGE = paint('#75726d', 'step'), VOUSSOIR = paint('#72706b', 'step'), CORNICE = paint('#8b7e70', 'step'), WALL = paint('#87847c', 'granite'), COPING = paint('#9a958a', 'step'), FLAGS = paint('#98948b', 'paving');
const SASH = paint('#2b2a2a', 0), PIPE = paint('#54392c', 0), GUTTER = paint('#3a302b', 0), RUST = paint('#40322b', 0), CORTEN = paint('#6a4a39', 0), SOIL = paint('#4b3f33', 0), POST = paint('#a9a9a6', 0), DARK = paint('#1e1c1b', 0), IRON = paint('#34383a', 0);
const ROOF = paint('#7f9d8e', 'copper'), MIDDLE = paint('#7d8783', 'copper'), GREEN = paint('#86ad99', 'copper'), RAIL = paint('#9dbfae', 0), BRONZE = paint('#5f8876', 'bronze'), LETTER = paint('#4a8a76', 0), UNDER = paint('#4a4038', 0), JOINT = paint('#a39e94', 0), REVEAL = paint('#8fb3a4', 0);
const DRY = ['#a08a5c', '#8b7650', '#6f5b40', '#7e7a4c'].map((h) => paint(h, 0));

const MAIN = rect(-26, 34.4, -13.7, 16.5), LINK = rect(-32, -25.8, -1.1, 5.3), WEST = rect(-39.8, -31.6, -6.9, 10.7), HALL = [-8.9, -0.1, 16.5, 20.1]; // HALL: the entrance
const T = -0.35, FRONT = -20, WEST_END = -34.8; // the terrace as the city's survey has it (Baskarta): the cycle path runs right below
const TERRACE = [[WEST_END, FRONT], [38.9, FRONT], [38.9, -21.9], [51, -21.9], [51, -7], [46, -3], [34, 7], [34, -13], [-25.9, -13], [-25.9, -1.1], [-31.6, -1.1], [-31.6, -6.9], [WEST_END, -6.9]];
const TOWER = [45.5, -17.5], FOOT = 3.5, TOP = 13;
const BEDS = [[-18, -10.6, 17.3, 19.1], [1.4, 5.8, 17.4, 19.3], [6.7, 13.2, 17.4, 19.3]];
const BOLLARDS = [[-9.8, 21.9], [0.8, 21.9], [13.9, 18.4], [-18.7, 18.4]];
const small = ([x, z]) => rect(x - 0.2, x + 0.2, z - 0.2, z + 0.2);

export default [{
  name: 'Sjöfartsmuseet', at: [-2068.2, 893.5], also: [[-2037.3, 855.8]], origin: [-2068.2, 893.5], heading: 29.6, door: [4, 18.5], build: maritime, fine: true,
  deck: { ring: TERRACE, y: T },
  solids: [rect(...HALL), ...BEDS.map((b) => rect(...b)), ...BOLLARDS.map(small), rect(-35, 38.9, -20.2, -19.7), rect(38.7, 51.4, -22, -21.4), rect(38.7, 39.2, -22, -19.7), rect(50.7, 51.4, -22, -10.2), rect(-35, -34.5, -20.2, -6.9)],
}];

const span = (e, t0, t1) => { const at = (t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len]; return { a: at(t0), b: at(t1), n: e.n, len: t1 - t0 }; };

function maritime(p, f, drop, ground, quality) {
  body(p, f, drop);
  wings(p, f, drop);
  entrance(p, f.fine ?? f, quality === 'cinematic' ? 6 : 5);
  terrace(p, f);
  tower(p, f, quality === 'cinematic' ? 96 : 72);
  BEDS.forEach((b, i) => bed(p, f.fine ?? f, b, i, quality === 'cinematic' ? 12 : 8));
  for (const [x, z] of BOLLARDS) { const y = p.ground(x, z); p.cyl(0.17, 0.17, 1.1, 10, POST, x, y + 0.5, z); p.cyl(0.13, 0.13, 0.12, 8, DARK, x, y + 1.08, z); p.lathe([[0.19, 0], [0.18, 0.12], [0.11, 0.22], [0, 0.26]], 10, POST, x, y + 1.13, z); }
}

/** Loose triangles into the part that casts no shadow, for what is too thin to need one. */
const thin = (d, list, hex) => {
  for (let i = 0; i < list.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map((k) => list.slice(i + k, i + k + 3)), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
    d.tri(hex, a, b, c, [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
  }
};

/** Slopes all round up to a gutter 7 m in, and in its middle a lower grey roof with a ridge. Not to be seen from the street: the city's aerial photo of 2025, its heights a guess. */
function roof(p, f) {
  const [x0, x1, z0, z1] = [-26.95, 35.35, -14.65, 17.45], EAVES = TOP + 0.84, EDGE_Y = TOP + 2.3, FLOOR = TOP + 1.2;
  const corners = (d, e = d) => [[x0 + e, z0 + d], [x1 - e, z0 + d], [x1 - e, z1 - d], [x0 + e, z1 - d]], outer = corners(0), inner = corners(6.4, 7.4), up = [0, 1, 0];
  outer.forEach((a, i) => {
    const k = (i + 1) % 4, b = outer[k], c = inner[k], d = inner[i], n = [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]][i];
    f.quad(ROOF, [a[0], EAVES, a[1]], [b[0], EAVES, b[1]], [c[0], EDGE_Y, c[1]], [d[0], EDGE_Y, d[1]], up);
    f.quad(ROOF, [d[0], EDGE_Y, d[1]], [c[0], EDGE_Y, c[1]], [c[0], FLOOR, c[1]], [d[0], FLOOR, d[1]], n);
  });
  const [[a, b], , [c, d]] = inner;
  f.quad(GUTTER, [a, FLOOR, b], [c, FLOOR, b], [c, FLOOR, d], [a, FLOOR, d], up);
  p.block(a + 1.9, c - 1.9, FLOOR, FLOOR + 0.5, b + 2.4, d - 2.4, MIDDLE); f.hip(a + 1.9, c - 1.9, b + 2.4, d - 2.4, FLOOR + 0.5, FLOOR + 2.1, MIDDLE, { over: 0.2, end: 6.5 });
}

/** The main block: fourteen bays to the park and to the river, seven at the ends. */
function body(p, f, drop) {
  const foot = p.grow(MAIN, 0.3), tall = { frame: EDGE, fw: 0.22, out: 0.04, bars: [3, 5], bar: SASH, thick: 0.016, sill: 0.16 };
  f.walls(foot, -drop, FOOT - 0.3, STONE); f.band(MAIN, FOOT - 0.3, FOOT - 0.12, 0.42, EDGE); f.band(MAIN, FOOT - 0.12, FOOT + 0.12, 0.34, STONE); f.band(MAIN, FOOT + 0.12, FOOT + 0.3, 0.2, EDGE);
  f.walls(MAIN, FOOT + 0.3, TOP, BRICK);
  for (const [y0, y1, out, hex] of [[TOP, TOP + 0.2, 0.22, CORNICE], [TOP + 0.2, TOP + 0.42, 0.45, CORNICE], [TOP + 0.42, TOP + 0.72, 0.85, CORNICE], [TOP + 0.72, TOP + 0.86, 0.98, GUTTER]]) f.band(MAIN, y0, y1, out, hex);
  roof(p, f);
  p.block(6, 9.4, TOP + 1.2, TOP + 3, -11.6, -9.2, ROOF); p.limb([-13, TOP + 2, 9], [-13, TOP + 6.5, 9], 0.05, 0.03, POST, 5);
  edges(MAIN).forEach((e, side) => {
    const n = side % 2 ? 7 : 14, bay = e.len / n;
    f.row(e, n, 4.8, 1.6, 3.15, { ...tall, lit: 0.35 }); f.row(e, n, 10.35, 1.5, 1.6, { ...tall, bars: [3, 2], lit: 0.25 });
    // The heavier cross where the four sashes of a window meet.
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, at = (u, y, w, h) => { const x = e.a[0] + (e.b[0] - e.a[0]) * t - e.n[0] * 0.17, z = e.a[1] + (e.b[1] - e.a[1]) * t - e.n[1] * 0.17; p.box(side % 2 ? 0.05 : w, h, side % 2 ? w : 0.05, SASH, x, y, z); };
      at(0, 6.4, 1.6, 0.09); at(0, 6.37, 0.07, 3.1); at(0, 11.15, 0.06, 1.55);
    }
    const mine = (i) => side === 2 && (i === 8 || i === 9); // behind the entrance
    f.row(e, n, 0, 2.55, 2.75, { proud: 0.3, arch: true, depth: 0.55, fw: 0, bars: [1, 1], bar: SASH, thick: 0.03, lit: side === 2 ? 0.8 : 0.4, skip: mine });
    for (let i = 0; i < n; i++) if (!mine(i)) { // the green edge of the glazing, seen from the side
      const x = e.a[0] + ((e.b[0] - e.a[0]) * (i + 0.5)) / n, z = e.a[1] + ((e.b[1] - e.a[1]) * (i + 0.5)) / n; f.block(x, z, ...e.n, 2.9, -drop, -0.02, 0.36, STONE);
      const V = (i, r) => { const q = Math.min(10, Math.max(0, i)), a = (Math.PI * q) / 10, u = Math.cos(a) * r; return [x + e.n[1] * u + e.n[0] * 0.315, i === q ? 1.475 + Math.sin(a) * r : 0, z - e.n[0] * u + e.n[1] * 0.315]; };
      for (let j = -1; j < 11; j++) f.quad(VOUSSOIR, V(j, 1.25), V(j + 1, 1.25), V(j + 1, 1.695), V(j, 1.695), [e.n[0], 0, e.n[1]]); // the wedge-shaped stones, down to the ground
      for (let j = 1; j < 6; j++) { // and their joints
        const a = (Math.PI * j) / 6, c = Math.cos(a), q = Math.sin(a), P = (r, w) => { const u = c * r - q * w; return [x + e.n[1] * u + e.n[0] * 0.32, 1.475 + q * r + c * w, z - e.n[0] * u + e.n[1] * 0.32]; };
        (f.fine ?? f).quad(JOINT, P(1.29, -0.012), P(1.75, -0.012), P(1.75, 0.012), P(1.29, 0.012), [e.n[0], 0, e.n[1]]);
      }
      arc(p, (u, v, d) => [x + e.n[1] * u + e.n[0] * d, v, z - e.n[0] * u + e.n[1] * d], 1.25, 1.475, -0.5, 0.015);
    }
    for (const k of side % 2 ? [2, 5] : [2, 5, 9, 12]) {
      f.drain(e, bay * k, FOOT + 0.5, TOP + 0.35, { out: 0.06, hex: PIPE });
      const x = e.a[0] + ((e.b[0] - e.a[0]) * k) / n, z = e.a[1] + ((e.b[1] - e.a[1]) * k) / n, L = (d, y) => [x + e.n[0] * d, y, z + e.n[1] * d];
      p.limb(L(0.12, FOOT + 0.62), L(0.5, FOOT + 0.3), 0.06, 0.06, PIPE, 6); p.limb(L(0.5, FOOT + 0.32), L(0.5, FOOT - 0.4), 0.06, 0.06, PIPE, 6); p.limb(L(0.5, FOOT - 0.4), L(0.37, -0.5), 0.06, 0.06, PIPE, 6);
    }
  });
  name(p, [5.2, 8.92, 16.62]);
}

/** Inside of a round arch: a strip from depth d0 to d1 round radius `r`, springing at `y`. */
function arc(p, at, r, y, d0, d1) {
  const out = [], n = 10, P = (i, d) => at(Math.cos((Math.PI * i) / n) * r, y + Math.sin((Math.PI * i) / n) * r, d + 0.3);
  const quad = (a, b, c, d) => out.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < n; i++) quad(P(i, d0), P(i, d1), P(i + 1, d1), P(i + 1, d0));
  for (const [s, k] of [[1, 0], [-1, n]]) { const a = at(s * r, 0, d0 + 0.3), b = at(s * r, 0, d1 + 0.3); if (s > 0) quad(a, b, P(k, d1), P(k, d0)); else quad(b, a, P(k, d0), P(k, d1)); }
  p.tris(out, REVEAL);
}

// "Sjöfart", seafaring, in straight strokes on a grid four wide and six high.
export const STROKES = {
  S: [[4, 5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 5], [0, 5, 0, 4], [0, 4, 4, 2], [4, 2, 4, 1], [4, 1, 3, 0], [3, 0, 1, 0], [1, 0, 0, 1]], J: [[3.4, 6, 3.4, 1.2], [3.4, 1.2, 2.4, 0], [2.4, 0, 1, 0], [1, 0, 0.2, 1]],
  Ö: [[1, 0, 3, 0], [3, 0, 4, 1.5], [4, 1.5, 4, 4.5], [4, 4.5, 3, 6], [3, 6, 1, 6], [1, 6, 0, 4.5], [0, 4.5, 0, 1.5], [0, 1.5, 1, 0], [1, 7.2, 1.3, 7.2], [2.7, 7.2, 3, 7.2]], F: [[0, 0, 0, 6], [0, 6, 4, 6], [0, 3, 3, 3]],
  A: [[0, 0, 2, 6], [2, 6, 4, 0], [0.8, 2, 3.2, 2]], R: [[0, 0, 0, 6], [0, 6, 3, 6], [3, 6, 4, 5], [4, 5, 4, 4], [4, 4, 3, 3], [3, 3, 0, 3], [2, 3, 4, 0]], T: [[0, 6, 4, 6], [2, 6, 2, 0]],
};
function name(p, [x, y, z]) {
  const s = 0.145;
  for (const l of 'SJÖFART') { for (const [a, b, c, d] of STROKES[l]) p.limb([x + a * s, y + b * s, z + 0.08], [x + c * s, y + d * s, z + 0.08], 0.075, 0.075, LETTER, 5); x += 6 * s; }
  p.block(5.1, x - 0.2, y + 0.1, y + 0.14, z - 0.02, z + 0.04, IRON); p.block(5.1, x - 0.2, y + 0.6, y + 0.64, z - 0.02, z + 0.04, IRON);
}

/** The low link with a green roof, and the wing down by the street. */
function wings(p, f, drop) {
  const w = { frame: EDGE, fw: 0.2, out: 0.04, bars: [3, 3], bar: SASH, thick: 0.016, sill: 0.14, lit: 0.3 };
  f.walls(LINK, -drop, 3.6, STONE); f.band(LINK, 3.6, 3.95, 0.3, ROOF); f.quad(ROOF, ...LINK.map(([a, b]) => [a, 3.95, b]), [0, 1, 0]);
  for (const i of [0, 2]) f.row(edges(LINK)[i], 2, 0, 2.2, 2.9, { ...w, bars: [2, 1], sill: 0 });
  f.walls(p.grow(WEST, 0.2), -drop, 0, STONE); f.band(WEST, 0, 0.25, 0.28, EDGE); f.walls(WEST, 0.25, 8.2, BRICK);
  f.band(WEST, 8.2, 8.45, 0.25, CORNICE); f.band(WEST, 8.45, 8.7, 0.6, CORNICE); f.band(WEST, 8.7, 8.82, 0.7, GUTTER); f.hip(-40.5, -30.9, -7.6, 11.4, 8.8, 9.8, ROOF, { over: 0, end: 5 });
  const [n, , s, o] = edges(WEST);
  for (const [e, k] of [[o, 4], [n, 2], [s, 2]]) { f.row(e, k, 1.5, 1.4, 2.5, { ...w, bars: [3, 4] }); f.row(e, k, 5.8, 1.4, 1.5, w); f.row(e, k, -2.7, 1.3, 1.3, { ...w, proud: 0.2, bars: [1, 1] }); }
}

/** The glass box of 2022 in front of the fifth and sixth bay, behind a screen of rust-brown fish scales. */
function entrance(p, d, N) {
  const [x0, x1, , z1] = HALL, H = 3.55, g = facade(p, 7), glass = rect(x0 + 0.2, x1 - 0.2, 16.6, z1 - 0.2), low = -1.2, door = [x0 + 1.1, x0 + 3.3];
  const [, east, south, west] = edges(glass);
  for (const e of [east, south, west]) g.quad(UNLIT, [e.a[0], low, e.a[1]], [e.b[0], low, e.b[1]], [e.b[0], H, e.b[1]], [e.a[0], H, e.a[1]], [e.n[0], 0, e.n[1]]);
  g.quad(LIT, [door[0], -0.1, z1 - 0.15], [door[1], -0.1, z1 - 0.15], [door[1], 2.45, z1 - 0.15], [door[0], 2.45, z1 - 0.15], [0, 0, 1]);
  g.done();
  p.block(x0 - 0.12, x1 + 0.12, H, H + 0.3, 16.6, z1 + 0.12, DARK);
  p.block(x0 - 0.05, x1 + 0.05, low, -0.02, 16.6, z1 + 0.05, STONE);
  for (const x of [...[0, 1, 2, 3, 4].map((i) => x0 + ((x1 - x0) * i) / 4), ...door]) p.block(x - 0.045, x + 0.045, 0, H, z1 - 0.07, z1 + 0.03, RUST);
  for (const x of [x0, x1]) p.block(x - 0.045, x + 0.045, 0, H, 18.2, 18.3, RUST);
  p.block(door[0], door[1], 2.45, 2.55, z1 - 0.07, z1 + 0.04, RUST); p.block((door[0] + door[1]) / 2 - 0.03, (door[0] + door[1]) / 2 + 0.03, 0, 2.45, z1 - 0.16, z1 - 0.1, DARK);
  const out = [], R = 0.25, step = 0.5, rise = 0.25;
  const scales = (len, at, skip) => { // rows of half circles, each hanging from the tops of the row below
    for (let k = 0, y = R; y < H; k++, y += rise) for (let u = k % 2 ? 0 : R; u < len + 0.01; u += step) {
      if (skip(u, y)) continue;
      for (let i = 0; i < N; i++) {
        const P = (j, r) => { const a = Math.PI * (1 + j / N); return at(Math.min(len, Math.max(0, u + Math.cos(a) * r)), y + Math.sin(a) * r); };
        const a = P(i, R + 0.03), b = P(i + 1, R + 0.03), c = P(i + 1, R - 0.03), d = P(i, R - 0.03); out.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    }
  };
  scales(x1 - x0, (u, y) => [x0 + u, y, z1], (u, y) => x0 + u > door[0] - 0.1 && x0 + u < door[1] + 0.1 && y < 2.7);
  scales(z1 - 16.6, (u, y) => [x1, y, z1 - u], () => false); scales(z1 - 16.6, (u, y) => [x0, y, 16.6 + u], () => false);
  thin(d, out, RUST);
}

/** The terrace and its wall of large granite blocks, highest round the tower. */
function terrace(p, f) {
  p.prism(TERRACE, -10.4, T, WALL, FLAGS);
  p.bare([WEST_END, FRONT], [51, FRONT], [51, -7], [WEST_END, -7]); p.bare([34, -7], [51, -7], [46, -3], [34, 7]); p.bare([-31.6, -7], [-26, -7], [-26, -1.1], [-31.6, -1.1]);
  const cope = (x0, x1, z0, z1, y0, y1) => p.block(x0, x1, y0, y1, z0, z1, COPING);
  cope(WEST_END - 0.15, 38.9, FRONT - 0.2, FRONT + 0.5, T - 0.35, T + 0.12); cope(WEST_END - 0.2, WEST_END + 0.5, FRONT, -6.9, T - 0.35, T + 0.12); cope(50.5, 51.2, -10.2, -7, T - 0.35, T + 0.12);
  // Round the tower: a buttress standing forward, with a solid parapet.
  p.block(38.9, 51.4, -10.4, T + 0.1, -22, -21, WALL); p.block(50.4, 51.4, -10.4, T + 0.1, -22, -10.2, WALL); p.block(38.7, 39.7, -10.4, T + 0.1, -22, FRONT, WALL);
  p.block(38.9, 51.4, T + 0.1, T + 0.95, -22, -21.55, WALL); p.block(50.95, 51.4, T + 0.1, T + 0.95, -22, -10.2, WALL); p.block(38.7, 39.15, T + 0.1, T + 0.95, -22, FRONT, WALL);
  cope(38.6, 51.5, -22.1, -21.45, T + 0.95, T + 1.13); cope(50.85, 51.5, -22.1, -10.1, T + 0.95, T + 1.13); cope(38.6, 39.25, -22.1, FRONT, T + 0.95, T + 1.13);
  // Along the back: stone posts and an iron rail.
  const z0 = FRONT + 0.15, x0 = WEST_END + 0.15, posts = []; for (let x = x0; x < 38.5; x += 2.93) posts.push([x, z0]); for (let z = z0 + 2.93; z < -7; z += 2.93) posts.push([x0, z]);
  for (const [x, z] of posts) p.block(x - 0.16, x + 0.16, T, T + 1, z - 0.16, z + 0.16, COPING);
  for (const y of [0.45, 0.85]) { p.limb([x0, T + y, z0], [38.9, T + y, z0], 0.03, 0.03, IRON, 5); p.limb([x0, T + y, z0], [x0, T + y, -6.9], 0.03, 0.03, IRON, 5); }
  p.steps(51, -8.6, 1, 0, 2.9, T, 0.31);
}

/** Sjömanstornet: 44 m to the feet of the woman, who is 5 m tall. */
function tower(p, f, N) {
  const [cx, cz] = TOWER, ring = (r, n = 32) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
  const turn = (profile, hex, n = 32) => { for (let i = 1; i < profile.length; i++) { const [r0, y0] = profile[i - 1], [r1, y1] = profile[i]; if (r1 > r0) under(ring(r0, n), ring(r1, n), y0, y1, hex); else if (y1 > y0) f.slope(ring(r0, n), ring(r1, n), y0, y1, hex); else f.slope(ring(r0, n), ring(r1, n), y0, y1 + 0.001, hex); } };
  const under = (a, b, y0, y1, hex) => a.forEach((v, i) => { const k = (i + 1) % a.length, m = [(b[i][0] + b[k][0]) / 2 - cx, (b[i][1] + b[k][1]) / 2 - cz]; f.quad(hex, [v[0], y0, v[1]], [a[k][0], y0, a[k][1]], [b[k][0], y1, b[k][1]], [b[i][0], y1, b[i][1]], [m[0] * (y1 - y0 + 0.01), -1, m[1] * (y1 - y0 + 0.01)]); });
  const level = (r, y, hex) => ring(r).forEach((v, i, all) => { const w = all[(i + 1) % all.length]; f.tri(hex, [v[0], y, v[1]], [w[0], y, w[1]], [cx, y, cz], [0, 1, 0]); });
  turn([[4.05, T], [4.05, 0.3], [3.75, 0.45], [3.75, 2.35]], STONE); turn([[3.75, 2.35], [4.05, 2.5], [4.4, 2.75], [4.4, 3], [3.35, 3.3]], EDGE); turn([[3.35, 3.3], [3.35, 3.6], [3.08, 3.7]], EDGE);
  turn([[3.06, 3.68], [2.82, 37.1]], BRICK, N);
  turn([[2.86, 37.05], [3.05, 37.2], [3.05, 37.35], [3.25, 37.45], [3.25, 37.6], [4.1, 37.85], [4.32, 38.1]], UNDER); turn([[4.32, 38.1], [4.36, 38.5], [4.36, 38.8]], EDGE); turn([[4.36, 38.8], [4.3, 38.9]], RAIL); level(4.3, 38.9, FLAGS);
  const M = 96, bars = [], P = (i, r, y) => { const a = (i / M) * Math.PI * 2; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; }; // upright flats round the gallery
  for (let i = 0; i < M; i++) { const a = P(i - 0.2, 4.2, 38.9), b = P(i + 0.2, 4.2, 38.9), c = P(i + 0.2, 4.2, 40.15), d = P(i - 0.2, 4.2, 40.15); bars.push(...a, ...d, ...c, ...a, ...c, ...b, ...a, ...c, ...d, ...a, ...b, ...c); }
  p.tris(bars, RAIL); f.band(ring(4.17), 40.12, 40.2, 0.06, RAIL); f.band(ring(4.17).reverse(), 40.12, 40.2, 0.06, RAIL);
  // Copper steps under the statue, square with the museum.
  const sq = (h) => rect(cx - h, cx + h, cz - h, cz + h), S = [[1.95, 38.9], [1.95, 41]];
  f.slope(sq(S[0][0]), sq(1.85), 38.9, 41, GREEN);
  const flare = (h0, y0, h1, y1) => edges(sq(h0)).forEach((e, i) => { const o = edges(sq(h1))[i]; f.quad(GREEN, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [o.b[0], y1, o.b[1]], [o.a[0], y1, o.a[1]], [e.n[0] * (y1 - y0), -0.4, e.n[1] * (y1 - y0)]); });
  flare(1.85, 41, 2.05, 41.1); flare(2.05, 41.1, 2.15, 41.3); flare(2.15, 41.3, 2.5, 41.55); f.slope(sq(2.5), sq(2.48), 41.55, 41.68, GREEN);
  for (const [a, y0, b, y1] of [[2.48, 41.68, 1.95, 41.86], [1.95, 41.86, 1.55, 42.15], [1.55, 42.15, 1.32, 42.45], [1.32, 42.45, 1.28, 43.1]]) f.slope(sq(a), sq(b), y0, y1, GREEN);
  flare(1.28, 43.1, 1.4, 43.2); flare(1.4, 43.2, 1.68, 43.38); f.slope(sq(1.68), sq(1.66), 43.38, 43.46, GREEN); f.slope(sq(1.66), sq(0.6), 43.46, 43.72, GREEN); f.quad(GREEN, ...sq(0.6).map(([a, b]) => [a, 43.72, b]), [0, 1, 0]);
  woman(p, cx, 43.7, cz);
  // Bronze door towards the museum, with a stone frame.
  f.block(cx - 3.7, cz, -1, 0, 2, T, 2.3, 0.42, EDGE); f.block(cx - 4.05, cz, -1, 0, 1.2, T, 1.95, 0.1, BRONZE);
}

/** The woman by the sea: one hand over her eyes, the other at her collar, the wind from the west in her skirt. */
function woman(p, x, y, z) {
  const F = [-0.87, -0.494], L = (u, v, h) => [x + F[0] * u - F[1] * v, y + h, z + F[1] * u + F[0] * v]; // u: out to sea, v: to her side
  // height, half depth, half width, how far back, depth of the folds
  const rows = [[0, 0.36, 0.42, 0.05, 0.02], [0.22, 0.34, 0.4, 0.05, 0.03], [0.5, 0.42, 0.46, -0.04, 0.1], [0.8, 0.62, 0.55, -0.22, 0.15], [1.15, 0.7, 0.6, -0.28, 0.14], [1.55, 0.6, 0.62, -0.17, 0.11], [2, 0.5, 0.62, -0.06, 0.08], [2.4, 0.46, 0.58, 0, 0.05], [2.75, 0.38, 0.46, 0.02, 0.03], [2.88, 0.35, 0.4, 0.02, 0], [3.05, 0.4, 0.47, 0.03, 0.02], [3.4, 0.43, 0.54, 0.06, 0.02], [3.72, 0.33, 0.58, 0.04, 0], [3.92, 0.24, 0.36, 0.02, 0], [4.04, 0.14, 0.15, 0.03, 0], [4.25, 0.14, 0.14, 0.06, 0]];
  const M = 24, at = rows.map(([h, d, w, o, fold], k) => Array.from({ length: M }, (_, i) => { const t = (i / M) * Math.PI * 2, r = 1 + (fold / 0.6) * Math.cos(t * 6 + k * 0.45); return L(o + d * r * Math.cos(t), w * r * Math.sin(t), h); })), out = [];
  for (let k = 1; k < at.length; k++) for (let i = 0; i < M; i++) { const j = (i + 1) % M, [a, b, c, d] = [at[k - 1][i], at[k - 1][j], at[k][j], at[k][i]]; out.push(...a, ...c, ...b, ...a, ...d, ...c); }
  p.tris(out, BRONZE);
  const limb = (a, b, ra, rb) => p.limb(L(...a), L(...b), ra, rb, BRONZE, 8);
  p.ball(0.3, BRONZE, ...L(0.08, 0, 4.5)); p.ball(0.31, BRONZE, ...L(-0.03, 0, 4.6)); p.ball(0.19, BRONZE, ...L(-0.3, 0, 4.48));
  limb([0.05, 0.5, 3.7], [0.3, 0.92, 4.2], 0.17, 0.14); limb([0.3, 0.92, 4.2], [0.42, 0.12, 4.62], 0.14, 0.08);
  limb([0.05, -0.5, 3.7], [0.22, -0.86, 3.2], 0.17, 0.15); limb([0.22, -0.86, 3.2], [0.44, -0.14, 3.72], 0.14, 0.08);
}

/** A bed edged in rusty steel, with tall dry grass and bare shrubs. */
function bed(p, d, [x0, x1, z0, z1], n, blades) {
  const y = Math.min(p.ground(x0, z1), p.ground(x1, z1)) - 0.3, top = Math.max(p.ground(x0, z1), p.ground(x1, z1)) + 0.45;
  p.block(x0, x1, y, top, z0, z1, CORTEN); p.block(x0 + 0.05, x1 - 0.05, top - 0.2, top + 0.02, z0 + 0.05, z1 - 0.05, SOIL);
  const lists = DRY.map(() => []), r = (k) => hash01(n * 997 + k);
  for (let c = 0, count = Math.round((x1 - x0) * 5); c < count; c++) {
    const cx = x0 + 0.3 + r(c * 71) * (x1 - x0 - 0.6), cz = z0 + 0.3 + r(c * 71 + 1) * (z1 - z0 - 0.6), kind = Math.floor(r(c * 71 + 2) * 4), high = kind === 2 ? 1.05 : 0.65;
    for (let b = 0; b < blades; b++) {
      const a = r(c * 71 + 5 + b * 3) * Math.PI * 2, lean = 0.12 + r(c * 71 + 6 + b * 3) * 0.32, h = high * (0.6 + r(c * 71 + 7 + b * 3) * 0.5), dx = Math.cos(a), dz = Math.sin(a), w = 0.02;
      const A = [cx + dx * 0.05 - dz * w, top, cz + dz * 0.05 + dx * w], B = [cx + dx * 0.05 + dz * w, top, cz + dz * 0.05 - dx * w], Q = [cx + dx * lean, top + h, cz + dz * lean];
      lists[kind].push(...A, ...B, ...Q, ...B, ...A, ...Q);
    }
  }
  lists.forEach((l, i) => thin(d, l, DRY[i]));
}
