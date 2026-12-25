// Stora Änggården, the manor of 1813 in the middle of the Botanical garden: one floor of wood under a broken roof of red tiles, with a gabled middle of two
// floors towards the rose garden in the north, and dormers with arched roofs. Outline, eaves, the half-round canopy and the low roof in the east are the
// city's base map, the five dormers in the south and the chimneys its aerial photo of 2025; the north front is read off a photo in the building survey
// (looked at only), heights scaled from the length of the house. Guesses: the colours, both gables and the windows in the south.
// Local frame: x along the house to the east-north-east, the front with the gable at -z, y = 0 is 27.5 m above the sea.
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, rect } from './facade.js';

const BOARD = paint('#d9bd7c', 'wood'), WHITE = paint('#e8e5da', 0), TILE = paint('#b3664a', 'tile'), RIDGE = paint('#a3564a', 'tile'), STONE = paint('#a5a097', 'granite'), STEP = paint('#aba69b', 'step');
const LEAD = paint('#666b6c', 'copper'), LEAF = paint('#4a5a49', 'wood'), BRICK = paint('#7a5a4c', 'brick'), LAMP = paint('#2f3231', 0);
const SASH = { frame: WHITE, fw: 0.16, out: 0.06, bars: [1, 2], bar: WHITE, sill: 0.08, lit: 0.5 }, LOW = { ...SASH, bars: [1, 1] };

const X = 13.1, Z = 6.45, OVER = 0.35; // half the length and depth inside the walls, and the eaves
const EAVE = 3.8, KINK = 6.3, TOP = 7.5, IN = 3.3; // eaves, where the roof breaks, `IN` metres inside them, and the ridge
const MID = 4.25, FRONT = -Z - 0.5, WING = 5.95; // the gabled middle: half its width, its wall and its own eaves

const place = (a, c, k = (-16.4 * Math.PI) / 180) => [-801.15 + a * Math.cos(k) - c * Math.sin(k), 2749.15 + a * Math.sin(k) + c * Math.cos(k)];

export default [{
  name: 'Stora Änggården', at: [-801.2, 2749.5], also: [[-787.2, 2745], [-799.2, 2756.6]], origin: place(0, 0), heading: 16.4, sea: 27.5, door: [0, FRONT - 0.5], fine: true, build: manor,
}];

/** Height of the roof `z` from the middle of the house. */
const roofAt = (z) => { const d = Z + OVER - Math.abs(z); return d < IN ? EAVE + ((KINK - EAVE) * d) / IN : KINK + ((TOP - KINK) * (d - IN)) / (Z + OVER - IN); };

function manor(p, f, drop) {
  const G = p.ground, house = rect(-X, X, -Z, Z), zk = Z + OVER - IN, end = X + 0.25;
  f.walls(house, -drop, EAVE, BOARD); f.band(house, -drop, 0.55, 0.06, STONE); f.band(house, EAVE - 0.3, EAVE - 0.02, 0.1, WHITE);
  for (const x of [-X, X]) for (const z of [-Z, Z]) for (const [nx, nz] of [[Math.sign(x), 0], [0, Math.sign(z)]]) f.block(x - (nx ? 0 : Math.sign(x) * 0.12), z - (nz ? 0 : Math.sign(z) * 0.12), nx, nz, 0.24, 0.55, EAVE - 0.3, 0.05, WHITE);

  // The broken roof, its gables with white boards along the edge.
  for (const s of [-1, 1]) {
    f.quad(TILE, [-end, EAVE, s * (Z + OVER)], [end, EAVE, s * (Z + OVER)], [end, KINK, s * zk], [-end, KINK, s * zk], [0, 1, s]);
    f.quad(TILE, [-end, KINK, s * zk], [end, KINK, s * zk], [end, TOP, 0], [-end, TOP, 0], [0, 1, s]);
    f.quad(WHITE, [-end, EAVE - 0.03, s * Z], [end, EAVE - 0.03, s * Z], [end, EAVE, s * (Z + OVER)], [-end, EAVE, s * (Z + OVER)], [0, -1, 0]);
    f.walls([[-end, s * (Z + OVER) - 0.06], [end, s * (Z + OVER) - 0.06], [end, s * (Z + OVER) + 0.06], [-end, s * (Z + OVER) + 0.06]], EAVE - 0.1, EAVE + 0.04, LEAD);
    f.quad(BOARD, [s * X, EAVE - 0.02, -Z], [s * X, EAVE - 0.02, Z], [s * X, KINK, zk], [s * X, KINK, -zk], [s, 0, 0]); f.tri(BOARD, [s * X, KINK, -zk], [s * X, KINK, zk], [s * X, TOP, 0], [s, 0, 0]);
    for (const q of [-1, 1]) for (const [y0, z0, y1, z1] of [[EAVE, Z + OVER, KINK, zk], [KINK, zk, TOP, 0]]) {
      f.quad(WHITE, [s * end, y0 - 0.26, q * z0], [s * end, y0 + 0.05, q * z0], [s * end, y1 + 0.05, q * z1], [s * end, y1 - 0.26, q * z1], [s, 0, 0]);
      f.quad(WHITE, [s * X, y0 - 0.02, q * z0], [s * end, y0 - 0.02, q * z0], [s * end, y1 - 0.02, q * z1], [s * X, y1 - 0.02, q * z1], [0, -1, 0]);
    }
  }
  p.box(2 * end, 0.12, 0.3, RIDGE, 0, TOP - 0.02, 0);

  // The middle: two floors, its ridge as high as the house's.
  {
    const y = WING, over = 0.45, k = (TOP + 0.05 - y) / (MID + over), tile = (s) => [[s * (MID + over), y, FRONT - over], [s * (MID + over), y, 0], [0, TOP + 0.05, 0], [0, TOP + 0.05, FRONT - over]];
    f.quad(BOARD, [-MID, -drop, FRONT], [MID, -drop, FRONT], [MID, y + k * over, FRONT], [-MID, y + k * over, FRONT], [0, 0, -1]); f.tri(BOARD, [-MID, y + k * over, FRONT], [MID, y + k * over, FRONT], [0, TOP + 0.05, FRONT], [0, 0, -1]);
    f.block(0, FRONT, 0, -1, 2 * MID + 0.1, -drop, 0.55, 0.06, STONE);
    for (const s of [-1, 1]) {
      f.quad(BOARD, [s * MID, -drop, FRONT], [s * MID, -drop, 0], [s * MID, y + k * over, 0], [s * MID, y + k * over, FRONT], [s, 0, 0]);
      f.quad(TILE, ...tile(s), [s * 0.3, 1, 0]);
      f.block(s * (MID - 0.12), FRONT, 0, -1, 0.24, 0.55, y, 0.05, WHITE);
      const [a, , , d] = tile(s), under = (q, v = 0.3) => [q[0], q[1] - v, q[2]];
      f.quad(WHITE, under(a), a, d, under(d), [0, 0, -1]); f.quad(WHITE, under(a), under(d), [0, d[1] - 0.3, FRONT], [a[0], a[1] - 0.3, FRONT], [0, -1, 0]);
      f.quad(WHITE, under(a, 0.12), a, [a[0], a[1], -2], [a[0], a[1] - 0.12, -2], [s, 0, 0]);
    }
    p.box(0.3, 0.12, -FRONT + over, RIDGE, 0, TOP + 0.02, (FRONT - over) / 2);
    for (const x of [-2.7, 0, 2.7]) f.window(x, FRONT, 0, -1, 4.35, 1.05, 1.15, LOW);
    for (const x of [-2.7, 2.7]) f.window(x, FRONT, 0, -1, 1.25, 1.05, 1.6, SASH);
    const sill = Math.max(0.4, G(0, FRONT - 1) + 0.25);
    f.window(0, FRONT, 0, -1, sill, 1.35, 2.35, { glass: LEAF, frame: WHITE, fw: 0.24, out: 0.12, bars: [1, 1], pediment: 0.42 }); p.steps(0, FRONT, 0, -1, 2.2, sill, 1);
    for (const x of [-1.5, 1.5]) f.block(x, FRONT, 0, -1, 0.18, 2.05, 2.5, 0.16, LAMP);
  }

  /** Dormer with an arched roof on the lower slope of side `s`, its window 1 m wide. */
  const dormer = (x, s) => {
    const W = 0.72, z = s * (Z + OVER - 0.75), y0 = roofAt(z) - 0.05, y1 = y0 + 1.15, N = 8, rise = 0.42;
    const back = (y) => s * (Z + OVER - (y < KINK ? ((y - EAVE) * IN) / (KINK - EAVE) : IN + ((y - KINK) * (Z + OVER - IN)) / (TOP - KINK)));
    f.quad(WHITE, [x - W, y0, z], [x + W, y0, z], [x + W, y1, z], [x - W, y1, z], [0, 0, s]);
    for (const q of [-1, 1]) f.quad(LEAD, [x + q * W, y0, z], [x + q * W, y1, z], [x + q * W, y1, back(y1)], [x + q * W, y0, back(y0)], [q, 0, 0]);
    const at = (i, o = 0) => { const a = (i / N) * Math.PI; return [x - Math.cos(a) * (W + o), y1 + Math.sin(a) * (rise + o)]; };
    for (let i = 0; i < N; i++) {
      const [ax, ay] = at(i, 0.08), [bx, by] = at(i + 1, 0.08), a = ((i + 0.5) / N) * Math.PI;
      f.quad(LEAD, [ax, ay, z + s * 0.12], [bx, by, z + s * 0.12], [bx, by, back(by) - s * 0.15], [ax, ay, back(ay) - s * 0.15], [-Math.cos(a), Math.sin(a), 0]);
      f.tri(WHITE, [x, y1, z], [at(i)[0], at(i)[1], z], [at(i + 1)[0], at(i + 1)[1], z], [0, 0, s]);
    }
    f.window(x, z, 0, s, y0 + 0.2, 0.95, 1.05, { ...LOW, fw: 0.08, sill: 0, out: 0.04 });
  };
  for (const x of [-7.2, 7.2]) dormer(x, -1);
  for (const x of [-8.1, -4.3, -0.4, 3.6, 7.5]) dormer(x, 1);

  // Windows of the ground floor, and those in the gables.
  for (const x of [-10.2, -7.5, -5.3, 5.3, 7.5, 10.2]) if (G(x, -Z - 0.5) < 1) f.window(x, -Z, 0, -1, 1.25, 1.05, 1.6, SASH);
  for (const x of [-11, -8.1, -5.4, 5.4, 8.1, 11]) if (G(x, Z + 0.5) < 1) f.window(x, Z, 0, 1, 1.25, 1.05, 1.6, SASH);
  for (const z of [-3.4, 3.4]) f.window(-X, z, -1, 0, 1.25, 1.05, 1.6, SASH);
  for (const s of [-1, 1]) f.window(s * X, 0, s, 0, 4.4, 1.1, 1.35, SASH);

  // Garden side: glass doors under a half-round canopy on four columns, over steps of the same shape.
  {
    const r = 2.25, N = 14, arc = (q) => Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * Math.PI; return [0.3 + Math.cos(a) * q, Z + Math.sin(a) * q]; }), sill = Math.max(0.45, G(0.3, Z + 2.8) + 0.3);
    const roof = arc(r); f.walls(roof, 3.1, 3.38, WHITE); lid(f, roof, [0.3, Z + 0.6], 3.38, LEAD); f.walls(arc(r + 0.06), 3.3, 3.4, WHITE);
    f.quad(WHITE, [0.3 - r, 3.1, Z], [0.3 + r, 3.1, Z], [0.3 + r * 0.7, 3.1, Z + r * 0.7], [0.3 - r * 0.7, 3.1, Z + r * 0.7], [0, -1, 0]); f.tri(WHITE, [0.3 - r * 0.7, 3.1, Z + r * 0.7], [0.3 + r * 0.7, 3.1, Z + r * 0.7], [0.3, 3.1, Z + r], [0, -1, 0]);
    for (const [q, y] of [[r + 0.45, sill - 0.16], [r + 0.1, sill]]) { const t = arc(q); f.walls(t, -drop, y, STEP); lid(f, t, [0.3, Z + 0.6], y, STEP); }
    for (const i of [1.5, 5, 9, 12.5]) { const a = (i / N) * Math.PI; p.cyl(0.11, 0.13, 3.1 - sill, 10, WHITE, 0.3 + Math.cos(a) * (r - 0.25), (3.1 + sill) / 2, Z + Math.sin(a) * (r - 0.25)); }
    f.window(0.3, Z, 0, 1, sill, 1.5, 2.25, { ...SASH, bars: [3, 3], sill: 0 });
    for (const x of [-1.6, 2.2]) f.window(x, Z, 0, 1, 1.25, 0.9, 1.6, SASH);
  }

  // Low lean-to along the eastern gable.
  {
    const low = rect(X, X + 2, -3.3, 3.4), e = edges(low);
    f.walls(low, -drop, 3.1, BOARD); f.band(low, -drop, 0.55, 0.05, STONE); f.band(low, 2.95, 3.3, 0.15, WHITE);
    f.quad(LEAD, [X, 3.45, -3.45], [X, 3.45, 3.55], [X + 2.15, 3.31, 3.55], [X + 2.15, 3.31, -3.45], [0, 1, 0]);
    for (const [i, n] of [[1, 3], [0, 1], [2, 1]]) f.row(e[i], n, 1.25, 1, 1.5, SASH);
  }
  f.chimney(5.4, 0.5, TOP - 1, TOP + 1.7, 1.5, 0.8, BRICK); f.chimney(-7.8, 1.3, TOP - 1.2, TOP + 0.75, 0.75, 0.75, BRICK);
}
