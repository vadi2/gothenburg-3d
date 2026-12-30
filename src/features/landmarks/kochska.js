// Kochska huset, Kyrkogatan at the corner of Korsgatan, opposite the cathedral: built in the 1820s for the merchant Hans Christian Koch, restored in 2025.
// Shops in oiled wood, one floor of bare old brick, a heavy cornice, then a low floor of pale plaster under a broad edge of green copper.
// Both streets as in a photograph of 2025, plan from the map, roof and yard from the city's aerial photo of the same year (docs/reference/kungsgatan-rebuilt.md). The restaurant's name is left out.
// Guesses: the three axes of Kyrkogatan furthest east, which the photo does not reach, and the yard's walls. Heights are scaled from the width of the cut corner.
// Local frame: x along Kyrkogatan from the cut corner to the east, z = 0 its front, growing to the south, so that Korsgatan runs up towards -z.
import { paint } from '../../core/landmark-kit.js';
import { wallOf } from './avenyn-parts.js';
import { at } from './facade.js';
import { front, spread } from './haga-corners.js';
import { counter } from './haga-dragonen.js';
import { corbels } from './masonry.js';
import { shrub } from './planters.js';

const BRICK = paint('#b3a598', 'brick'), ARCH = paint('#c6b9a8', 0), PLASTER = paint('#d9dbd6', 'ochre'), GREY = paint('#bdb7ae', 0), PANEL = paint('#cbc6ba', 0), COPPER = paint('#5f8a7f', 0), ROOF = paint('#a9c9ba', 'copper');
const WINE = paint('#5e3842', 0), OAK = paint('#8a5a38', 0), PATINA = paint('#6c8f84', 0), FOOT = paint('#b5aa9b', 'step'), PIER = paint('#77706b', 'granite'), DARK = paint('#33302f', 0), LAMP = paint('#e9dcb8', 'paneLit'), BOX = paint('#7a6857', 'wood'), ZINC = paint('#8f9496', 0);

const L = 27.6, BACK = -25.2, X0 = -2.34, Z0 = -2.35; // the cut corner runs from (0, 0) to (X0, Z0)
const PLAN = [[0, 0], [L, 0], [L, BACK], [X0, BACK], [X0, Z0]];
const RIDGE = [[5.5, -7.5], [24.6, -7.5], [24.6, -22], [5.2, -22], [5.2, -7.3]], YARD = [[10.1, -11.1], [22.2, -11.1], [22.2, -19.1], [10.1, -19.1]];
const BELT = 5.05, CORNICE = 9.55, EAVES = 11.65; // top of the ledge over the shops, of the heavy cornice, of the copper edge
const SOUTH = wallOf([0, 0], [L, 0], [0, 1]), WEST = wallOf([X0, Z0], [X0, BACK], [-1, 0]), CUT = wallOf([0, 0], [X0, Z0], [-0.709, 0.706]);
const KYRKO = spread(0.9, L - 0.5, 9), KORS = spread(0.9, 22.35, 7);

export default [{
  name: 'Kochska huset', at: [-26, 240], origin: [-32.9, 244.9], heading: 16.2, door: [-1.7, -0.7], fine: true, build,
  shops: [[CUT, [], CUT.len / 2], [SOUTH, [12, 19.4], 15.6], [WEST, [16.8], 21.6]].map(([e, ts, door]) => counter(e, ts, door, 3.2, 4.6, true, { y: 3.55, out: 0.1 })),
}];

const SASH = { frame: WINE, bar: WINE, fw: 0.08, out: 0.03, depth: 0.12, lit: 0.45 };
const SHOP = { frame: OAK, bar: OAK, fw: 0.1, out: 0.06, depth: 0.12, bars: [0, 1], lit: 0.9 };

function build(p, f, drop) {
  const g = f.fine ?? f;
  f.walls(PLAN, -drop, CORNICE, BRICK); f.walls(PLAN, CORNICE, EAVES, PLASTER);
  for (const [e, ts, w] of [[SOUTH, KYRKO, 1], [WEST, KORS, 1], [CUT, [CUT.len / 2], 1.35]]) floors(f, g, e, ts, w);
  shopFronts(p, f, g);
  for (const [e, t] of [[SOUTH, 3.85], [SOUTH, L - 0.3], [WEST, 3.9], [WEST, 22.5]]) pipe(p, e, t);
  roof(f);
}

/** A drainpipe that keeps to the wall and steps out round the cornice and the ledge; its foot is bare zinc. */
function pipe(p, e, t) {
  const y0 = p.ground(...at(e, t, 0.2)), path = [[EAVES - 0.4, 0.09], [CORNICE + 0.35, 0.09], [CORNICE + 0.12, 0.6], [9.1, 0.6], [8.7, 0.17], [BELT + 0.2, 0.17], [BELT, 0.32], [4.65, 0.32], [4.4, 0.17], [2, 0.17], [y0 - 0.05, 0.17]].map(([y, d]) => { const [x, z] = at(e, t, d); return [x, y, z]; });
  for (let i = 0; i + 1 < path.length; i++) p.limb(path[i], path[i + 1], 0.06, 0.06, i < path.length - 2 ? WINE : ZINC, 6);
}

/** The brick floor and the plaster floor of one side, with everything that runs along it. */
function floors(f, g, e, ts, w) {
  const F = front(f, e), m = e.len / 2;
  F.block(m, e.len, BELT - 0.35, BELT - 0.12, 0.1, GREY); F.block(m, e.len + 0.1, BELT - 0.12, BELT, 0.24, WINE);
  F.block(m, e.len, 8.72, 8.85, 0.08, GREY); F.block(m, e.len, 8.85, 9.12, 0.04, GREY); corbels(g, e, 9.12, GREY, { pitch: 0.52, w: 0.24, h: 0.14, d: 0.32 });
  F.block(m, e.len + 0.2, 9.26, 9.42, 0.4, GREY); F.block(m, e.len + 0.3, 9.42, CORNICE, 0.52, GREY);
  for (const t of ts) {
    F.window(t, 6.05, w, 2.1, { ...SASH, bars: [1, 2] }); F.block(t, w + 0.24, 5.97, 6.05, 0.1, WINE);
    for (let i = 0, n = w > 1 ? 13 : 11; i < n; i++) { const u = (i / (n - 1)) * 2 - 1; g.block(...at(e, t + u * (w / 2 + 0.14)), ...e.n, 0.075, 8.17, 8.52 + 0.06 * (1 - u * u), 0.02, ARCH); } // bricks on end over the window
    F.window(t, 9.75, w * 0.98, 1.08, { ...SASH, bars: [1, 1] });
  }
  for (const [y0, y1, d] of [[11.02, 11.24, 0.12], [11.24, 11.44, 0.24], [11.44, EAVES, 0.38]]) F.block(m, e.len + d * 0.8, y0, y1, d, COPPER);
}

/** Wide panes in oiled wood between posts of green copper near the corner; further on they stand one by one in the brick. */
function shopFronts(p, f, g) {
  const HEAD = 3.2, C = CUT.len / 2;
  for (const [e, near, far, narrow] of [[SOUTH, [1.65, 3.75, 5.9], [[9.5, 2.15], [12, 2.15], [19.4, 2.15], [22, 2.15]], []], [WEST, [1.6, 3.75, 5.95, 8.15], [], [[16.8, 3.9]]]]) {
    const F = front(f, e), G = front(g, e), low = (t) => p.ground(...at(e, t, 0.4)), w = 1.95, a = near[0] - 1.1, b = near.at(-1) + 1.1;
    for (const t of near) { const y = low(t) + 0.55; F.window(t, y, w, HEAD - y, SHOP); F.block(t, 2.2, -1, y - 0.1, 0.06, FOOT); }
    for (let i = 0; i + 1 < near.length; i++) { const t = (near[i] + near[i + 1]) / 2; G.block(t, 0.13, low(t) + 0.3, HEAD + 0.1, 0.12, PATINA); }
    F.block((a + b) / 2, b - a, HEAD + 0.1, 3.85, 0.05, PANEL);
    for (const [t, wide] of far) { const y = low(t) + 0.55; F.window(t, y, wide, HEAD - y, { ...SHOP, bars: [1, 1] }); F.block(t, wide + 0.3, HEAD + 0.1, 3.75, 0.04, PANEL); F.block(t, wide + 0.3, -1, y - 0.1, 0.05, PIER); }
    for (const [t, wide] of narrow) { const y = low(t) + 0.5; F.window(t, y, wide, HEAD - y, { ...SASH, bars: [0, 0], lit: 0.9 }); F.block(t, wide + 0.3, HEAD + 0.1, 3.75, 0.04, PANEL); F.block(t, wide + 0.3, -1, y - 0.1, 0.05, PIER); }
  }
  const S = front(f, SOUTH), W = front(f, WEST), K = front(f, CUT), way = { bars: [1, 1], door: true, panes: true, depth: 0.25, fw: 0.08, out: 0.04 };
  S.door(15.6, 3.1, 1.1, { ...way, frame: OAK, bar: OAK, glass: OAK }); S.door(25.6, 3.1, 1.2, { ...way, frame: WINE, bar: WINE, glass: WINE });
  W.door(21.6, 2.8, 1.3, { ...way, frame: DARK, bar: DARK, glass: DARK, panes: false });
  W.door(11.7, 3.7, 1.35, { ...way, frame: PANEL, bar: DARK, glass: DARK, arch: true, fw: 0.22, depth: 0.45 }); // the stairs to the flats, between two lanterns
  for (const t of [10.6, 12.8]) { const [x, z] = at(WEST, t, 0.22); p.box(0.24, 0.05, 0.05, DARK, x + 0.1, 3, z); p.cyl(0.11, 0.07, 0.3, 6, LAMP, x, 2.75, z); p.cyl(0.02, 0.14, 0.12, 6, DARK, x, 2.96, z); }
  // The way in at the cut corner, between piers of polished grey stone.
  K.door(C, 2.95, 1.6, { ...way, frame: WINE, bar: WINE, glass: WINE, bars: [1, 1], depth: 0.5 });
  for (const s of [-1, 1]) K.block(C + s * 1.32, 0.62, -1, 3.2, 0.08, PIER);
  K.block(C, CUT.len, 3.2, 3.85, 0.05, PANEL);
  for (const [e, t, i] of [[WEST, 9.75, 0], [SOUTH, 7.7, 1]]) { const [x, z] = at(e, t, 0.5), y = p.ground(x, z); p.box(0.75, 0.55, 0.75, BOX, x, y + 0.27, z); if (f.fine) shrub(f, [x, y + 0.5, z], 1.15, 0.42, i * 3, 40 + i); }
}

/** A low copper roof that rises from both streets to a ridge and falls again to the yard. */
function roof(f) {
  const lip = [[0.28, 0.4], [L, 0.4], [L, BACK], [X0 - 0.4, BACK], [X0 - 0.4, Z0 + 0.17]], TOP = 13.2, INNER = 12.6;
  f.slope(lip, RIDGE, EAVES, TOP, ROOF);
  RIDGE.forEach((a, i) => { const b = RIDGE[(i + 1) % 5], c = YARD[(i + 1) % 5 % 4], d = YARD[i % 4]; f.quad(ROOF, [a[0], TOP, a[1]], [b[0], TOP, b[1]], [c[0], INNER, c[1]], [d[0], INNER, d[1]], [0, 1, 0]); });
  f.walls(YARD, 3.4, INNER, PLASTER, true); f.quad(ROOF, ...YARD.map(([x, z]) => [x, 3.5, z]), [0, 1, 0]);
}
