// Houses in the north of the Botanical garden, and a villa in Slottsskogen by the seal pond: the office of 1925, the store house moved here about 1919, the two
// glasshouses for plants of the rocks and for bulbs. Outlines and eaves from the city's base map, roofs from its aerial photo of 2025, both old fronts from
// photos in the building survey (looked at only). What is guessed: docs/reference/botanical-garden.md.
import { paint } from '../../core/landmark-kit.js';
import { beam, boarded, edges, posts, rect } from './facade.js';

const WHITE = paint('#e6e4dc', 0), TILE = paint('#c0714a', 'tile'), RIDGE = paint('#ad6444', 'tile'), STONE = paint('#a29e96', 'granite'), DOOR = paint('#5b4636', 'wood');
const POSTS = [-8, -2.7, 2.7, 8]; // along the roof over the bulbs, at 6.5 m on both sides of its middle
const PORCH = rect(-2.2, 3, -7.6, -5.4); // on the villa's north side
const CANOPY = [-4.8, -0.75, 3.3].flatMap((x) => [[x, 7.85], [x, 10.25]]); // posts of the canopy on its south side
const WEST = rect(-12.1, -8.1, -1.8, 2); // the low annexe of the glasshouse for plants of the rocks

export default [
  { name: 'Office of the Botanical garden', at: [-951, 2663.6], origin: [-951, 2663.6], heading: -36.5, sea: 18.7, door: [0, 5.5], fine: true, build: office },
  { name: 'Store house in the Botanical garden', at: [-739, 2848], origin: [-738.45, 2847.8], heading: -73.8, sea: 30.4, door: [-0.7, 4], fine: true, build: store, solids: [rect(-6.95, 6.95, -3.4, 3.4)] },
  { name: 'Glasshouse for plants of the rocks', at: [-871.8, 2785.4], origin: [-871.95, 2785.35], heading: -35.5, sea: 36, door: [8.1, 2.4], build: rocks, solids: [WEST] },
  { name: 'Glass roof over the bulbs', at: [-852.9, 2791.2], origin: [-853, 2791.3], heading: -35.5, sea: 36, open: true, build: bulbs,
    solids: POSTS.flatMap((x) => [-6.5, 6.5].map((z) => rect(x - 0.15, x + 0.15, z - 0.15, z + 0.15))) },
  { name: 'Villa by the seal pond', at: [-1781, 2535.4], gone: [[-1779, 2528.5]], origin: [-1779.9, 2535.4], heading: -3.3, sea: 38.7, door: [0, 6], fine: true, build: villa,
    solids: [rect(-7.6, 7.6, -5.4, 5.4), rect(3.4, 7.6, 5.4, 6.35), PORCH, ...CANOPY.map(([x, z]) => rect(x - 0.1, x + 0.1, z - 0.1, z + 0.1))] },
];

/** Two floors of red brick, flat pilasters between small-paned windows, and a high hipped roof with a chimney at each end of the ridge. */
function office(p, f, drop) {
  const BRICK = paint('#8a5a4c', 'brick'), BAND = paint('#7c4e42', 'brick'), CAP = paint('#c9c4b8', 0), LEAD = paint('#9fb0a6', 'copper');
  const X = 10, Z = 4.9, EAVE = 7, TOP = 11.3, house = rect(-X, X, -Z, Z), e = edges(house), slope = (TOP - EAVE) / (Z + 0.4);
  const tall = { frame: WHITE, fw: 0.12, out: 0.05, bars: [1, 3], sill: 0.08 }, low = { ...tall, bars: [1, 1] };
  f.walls(house, -drop, EAVE, BRICK); f.band(house, -drop, 0.55, 0.07, STONE); f.band(house, EAVE - 0.35, EAVE - 0.02, 0.18, WHITE);
  for (const i of [0, 2]) {
    f.row(e[i], 7, 0.95, 1.2, 2.25, { ...tall, skip: (k) => i === 2 && k === 3 }); f.row(e[i], 7, 4.85, 1.2, 1.35, low);
    for (let k = 0; k <= 7; k++) f.pilaster(e[i], Math.min(e[i].len - 0.3, Math.max(0.3, (k * e[i].len) / 7)), 0.55, EAVE - 0.35, 0.6, 0.12, BAND, false);
  }
  f.row(e[1], 3, 0.95, 1.2, 2.25, tall);
  for (const i of [1, 3]) f.row(e[i], 3, 4.85, 1.2, 1.35, low);
  f.hip(-X, X, -Z, Z, EAVE, TOP, TILE, { over: 0.4, end: 4.75 });
  for (const s of [-1, 1]) f.chimney(s * 5.1, 0, TOP - 0.9, TOP + 1.25, 0.95, 0.8, CAP);
  for (const x of [-4.7, 0, 4.7]) f.dormer(x, Z - 1.1, 0, 1, EAVE + 1.5 * slope - 0.1, 0.55, 0.45, 0.6, LEAD, LEAD, { rise: 0.5, sill: 0.08, trim: 0.25, bars: [0, 0], fw: 0.03, frame: LEAD, lit: 0 });
  f.window(0, Z, 0, 1, 0.75, 1.35, 2.6, { glass: DOOR, frame: STONE, fw: 0.28, out: 0.14, bars: [1, 1] }); p.steps(0, Z, 0, 1, 3.2, 0.75, 1.2);
}

/** A store for grain: boards painted red, no windows but hatches, a high floor with steps up to it, and on the southern gable a little tower for the bell. */
function store(p, f, drop) {
  const RED = paint('#7a4036', 'wood'), DARK = paint('#5f332b', 'wood'), HOLE = paint('#1d1916', 0), BENCH = paint('#6b5a48', 'wood');
  const X = 6.95, Z = 3.4, EAVE = 4.5, TOP = 7.2, house = rect(-X, X, -Z, Z), e = edges(house), at0 = -0.7;
  f.walls(house, 0.45, EAVE, RED); f.walls(house, -drop, 0.45, STONE);
  const hole = { frame: DARK, glass: HOLE, bars: [0, 0] }, hatch = (t) => [t, 0.95, 2.1, 0.32, { ...hole, depth: 0.12 }];
  const boards = (i, holes) => boarded(f, e[i], 0.45, EAVE - 0.1, DARK, holes), u = (x) => X - x; // u: distance along the front
  boards(2, [[u(at0), 1.35, 1, 2, { ...hole, depth: 0.3 }], hatch(u(-4.5)), hatch(u(3.4))]);
  boards(0, [hatch(4), hatch(10)]);
  boards(1);
  boards(3, [hatch(3.4)]);
  f.hip(-X, X, -Z, Z, EAVE, TOP, TILE, { over: 0.4, end: 0, wall: RED });
  p.box(2 * X + 0.8, 0.12, 0.3, RIDGE, 0, TOP, 0);
  p.steps(at0, Z, 0, 1, 1.9, 1, 0.5);
  for (const x of [-4.2, 3.4]) { // benches along the wall
    const g = p.ground(x, Z + 0.35);
    p.box(3.2, 0.07, 0.4, BENCH, x, g + 0.47, Z + 0.4); for (const s of [-1, 1]) p.box(0.1, 0.45, 0.34, BENCH, x + s * 1.3, g + 0.22, Z + 0.4);
  }
  // The bell: four posts under a pointed roof.
  const m = X - 0.55, y = TOP - 0.35, tower = rect(m - 0.45, m + 0.45, -0.45, 0.45);
  f.walls(tower, y - 0.4, y + 0.55, RED);
  for (const [x, z] of tower) p.box(0.12, 0.8, 0.12, DARK, x - Math.sign(x - m) * 0.06, y + 0.9, z - Math.sign(z) * 0.06);
  p.roof(p.grow(tower, 0.2), y + 1.3, y + 2.1, TILE);
  p.cyl(0.08, 0.2, 0.3, 10, paint('#7d6a3c', 'copper'), m, y + 1.02, 0);
}

const GLASS = paint('#7f9aa6', 'pane'), BAR = paint('#dfe5e4', 0), FOOT = paint('#8d8a83', 'step');

/** A slope of glass between two level edges, along x: from (z0, y0) up to (z1, y1), with bars on both faces. */
function glassSlope(p, f, x0, x1, [z0, y0], [z1, y1], n) {
  const up = [0, 1, 0], q = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]];
  f.quad(GLASS, ...q, up); f.quad(GLASS, ...q.map(([x, y, z]) => [x, y - 0.02, z]), [0, -1, 0]);
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; beam(p, [x, y0, z0], [x, y1, z1], 0.09, BAR); }
  for (const t of [0, 0.5, 1]) {
    const y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t;
    beam(p, [x0, y, z], [x1, y, z], t === 0.5 ? 0.07 : 0.14, BAR);
  }
}

/** Closed, with glass down to a low wall; brown sheet over the north-eastern corner, and a low annexe down the slope at the western end. */
function rocks(p, f, drop) {
  const SHEET = paint('#7d5a49', 'copper'), X = 8.1, Z = 4.4, EAVE = 4.1, TOP = 6.3, house = rect(-X, X, -Z, Z);
  f.walls(house, -drop, 0.7, FOOT);
  f.walls(house, 0.7, EAVE, GLASS);
  for (const e of edges(house)) f.grid(e, 0.7, EAVE, 1.02, 2, BAR, 0.07, 0.03);
  for (const s of [-1, 1]) {
    glassSlope(p, f, -X, X, [s * (Z + 0.1), EAVE], [0, TOP], 16);
    f.tri(GLASS, [s * X, EAVE, -Z], [s * X, EAVE, Z], [s * X, TOP, 0], [s, 0, 0]);
    for (const z of [-2.2, 0, 2.2]) f.block(s * X, z, s, 0, 0.07, EAVE, TOP - Math.abs(z) * ((TOP - EAVE) / Z), 0.03, BAR);
  }
  const lift = (z) => TOP + 0.1 + (z * (TOP - EAVE)) / (Z + 0.1), [n, m] = [-Z - 0.15, -0.1];
  f.quad(SHEET, [4.3, lift(n), n], [X + 0.05, lift(n), n], [X + 0.05, lift(m), m], [4.3, lift(m), m], [0, 1, 0]);
  f.quad(SHEET, [4.3, lift(n), n], [X + 0.05, lift(n), n], [X + 0.05, lift(n) - 0.16, n], [4.3, lift(n) - 0.16, n], [0, 0, -1]);
  f.window(X, 2.4, 1, 0, Math.max(0.05, p.ground(X + 0.6, 2.4)), 1.3, 2.1, { frame: BAR, bars: [1, 1], fw: 0.08, out: 0.06, lit: 0 });
  f.walls(WEST, -drop, -0.15, FOOT); f.band(WEST, -0.15, 0, 0.1, BAR); f.quad(GLASS, ...WEST.map(([x, z]) => [x, -0.02, z]), [0, 1, 0]);
}

/** Only a roof: glass with pale bars on steel posts, steep and short towards the sun, long and low on the other side. */
function bulbs(p, f) {
  const STEEL = paint('#8f999a', 0), X = 8.2, S = 6.7, R = 3.1, TOP = 5.6, SOUTH = 4.1, NORTH = 2.5;
  glassSlope(p, f, -X, X, [S, SOUTH], [R, TOP], 16); glassSlope(p, f, -X, X, [-S, NORTH], [R, TOP], 16);
  for (const x of POSTS) {
    for (const [z, y] of [[-6.5, NORTH + 0.05], [6.5, SOUTH + 0.05]]) { const g = p.ground(x, z) - 0.2; p.box(0.14, y - g, 0.14, STEEL, x, (y + g) / 2, z); }
    beam(p, [x, NORTH - 0.05, -6.5], [x, TOP - 0.1, R], 0.12, STEEL); beam(p, [x, SOUTH - 0.05, 6.5], [x, TOP - 0.1, R], 0.12, STEEL);
    beam(p, [x, NORTH, -6.5], [x, SOUTH, 6.5], 0.07, STEEL);
  }
}

/** One floor of wood and an attic, with a gable in the middle of both long sides: that in the north stands out and has a low porch. In the south a balcony, and a canopy over the path. */
function villa(p, f, drop) {
  const WALL = paint('#d8cba6', 'wood'), GREY = paint('#b4b8b5', 0), X = 7.6, Z = 5.4, EAVE = 4.5, TOP = 9.2, W = 3.1, BAY = 6.35, house = rect(-X, X, -Z, Z), e = edges(house);
  const sash = { frame: WHITE, fw: 0.14, out: 0.05, bars: [1, 2], sill: 0.08 }, small = { ...sash, bars: [1, 1] };
  const over = (z) => TOP - (Math.abs(z) * (TOP - EAVE)) / (Z + 0.4), under = (z) => over(z) - 0.12; // the main roof, and the wood below it
  f.walls(house, 0.6, under(Z), WALL); f.walls(house, -drop, 0.6, STONE);
  for (const s of [-1, 1]) f.tri(WALL, [s * X, under(Z), -Z], [s * X, under(Z), Z], [s * X, under(0), 0], [s, 0, 0]);
  /** A piece of the roof from the ridge down to `z`; `verge`: its free ends. */
  const slope = (x0, x1, z, verge) => {
    const s = Math.sign(z), q = (y) => [[x0, y(0), 0], [x1, y(0), 0], [x1, y(z), z], [x0, y(z), z]];
    f.quad(TILE, ...q(over), [0, 1, s * 0.5]); f.quad(WHITE, ...q(under), [0, -1, 0]);
    f.quad(WHITE, [x0, under(z), z], [x1, under(z), z], [x1, over(z), z], [x0, over(z), z], [0, 0, s]);
    for (const x of verge) f.quad(WHITE, [x, under(0), 0], [x, over(0), 0], [x, over(z), z], [x, under(z), z], [Math.sign(x), 0, 0]);
  };
  const LONG = X + 0.4, LOW = Z + 0.4;
  for (const s of [-1, 1]) { slope(-LONG, -W, s * LOW, [-LONG]); slope(-W, W, s * (Z - 0.05), []); }
  slope(W, LONG, -LOW, [LONG]); slope(W, LONG, BAY + 0.4, [W, LONG]);
  p.box(2 * LONG, 0.12, 0.3, RIDGE, 0, TOP, 0);
  // Under the longer roof in the south-east the room is a metre deeper.
  const bay = rect(W + 0.3, X, Z - 0.1, BAY);
  f.walls(bay, 0.6, under(BAY), WALL); f.walls(bay, -drop, 0.6, STONE);
  for (const [x, s] of [[W + 0.3, -1], [X, 1]]) f.tri(WALL, [x, under(BAY), Z], [x, under(Z), Z], [x, under(BAY), BAY], [s, 0, 0]);
  for (const i of [1, 3]) { f.row(e[i], 3, 1.95, 1.05, 1.5, sash); f.row(e[i], 2, 5.1, 1, 1.4, { ...sash, margin: 2.8 }); }
  // The gables: front wall, half width of it, height of their eaves and ridge.
  for (const [s, front, w, low, top] of [[1, Z, W - 0.35, EAVE, TOP - 0.3], [-1, 6, 2.8, 5.5, TOP - 0.1]]) {
    const z = s * front, edge = z + s * 0.35, n = [0, 0, s], k = (top - low) / W, y = (x) => top - Math.abs(x) * k, h = y(w) - 0.12;
    if (s < 0) { f.walls(rect(-w, w, -front, -Z + 0.1), 0.6, h, WALL); f.walls(rect(-w, w, -front, -Z + 0.1), -drop, 0.6, STONE); } else f.quad(WALL, [-w, EAVE, z + 0.02], [w, EAVE, z + 0.02], [w, h, z + 0.02], [-w, h, z + 0.02], n);
    const face = s < 0 ? z : z + 0.02; // in the north in one plane with the wall below, or the window there cuts no opening
    f.tri(WALL, [-w, h, face], [w, h, face], [0, top - 0.12, face], n);
    for (const q of [-1, 1]) {
      if (s < 0) f.quad(WALL, [q * w, h, z], [q * w, h, -1.5], [q * w, EAVE, -1.5], [q * w, EAVE, z], [q, 0, 0]);
      const a = (d, v) => [q * W, low - d, v], b = (d, v) => [0, top - d, v];
      f.quad(TILE, a(0, edge), b(0, edge), b(0, 0), a(0, 0), [q * k, 1, 0]); f.quad(WHITE, a(0.12, edge), b(0.12, edge), b(0.12, 0), a(0.12, 0), [-q * k, -1, 0]);
      f.quad(WHITE, a(0.2, edge), b(0.2, edge), b(0, edge), a(0, edge), n); f.quad(WHITE, a(0.12, edge), a(0, edge), a(0, 0), a(0.12, 0), [q, 0, 0]);
    }
    p.box(0.3, 0.12, front + 0.35, RIDGE, 0, top, edge / 2);
  }
  f.window(0, -6, 0, -1, 5.2, 1.9, 1.4, { ...small, bars: [2, 1] });
  f.window(-5.2, -Z, 0, -1, 1.6, 1.15, 1.55, sash); f.window(5.2, -Z, 0, -1, 2.5, 1.15, 1.2, small);
  // The porch, on ground that rises to the east.
  const [x0, x1] = [PORCH[0][0], PORCH[1][0]], porch = rect(x0, x1, -7.6, -5.9), foot = Math.max(0.05, p.ground(-1.2, -8.1));
  f.walls(porch, -drop, 2.85, WALL); f.band(porch, 2.85, 3, 0.12, WHITE); f.quad(GREY, ...rect(x0 - 0.12, x1 + 0.12, -7.72, -5.9).map(([x, z]) => [x, 2.99, z]), [0, 1, 0]);
  f.window(-1.2, -7.6, 0, -1, foot, 1.1, Math.min(2, 2.7 - foot), { glass: DOOR, frame: WHITE, fw: 0.1, out: 0.05, bars: [1, 1], panes: true }); p.steps(-1.2, -7.6, 0, -1, 1.5, foot, 0.9);
  // South: the door to the garden, the balcony over it, and the canopy.
  for (const x of [-5.2, -1.9, 1.9]) f.window(x, Z, 0, 1, 1.55, 1.05, 1.5, sash);
  f.window(5.5, BAY, 0, 1, 1.55, 1.6, 1.5, { ...sash, bars: [2, 2] });
  f.window(0, Z, 0, 1, 0.45, 1.1, 2.1, { glass: DOOR, frame: WHITE, fw: 0.1, out: 0.05, bars: [1, 1], panes: true }); p.steps(0, Z, 0, 1, 1.6, 0.45, 0.9);
  f.window(0, Z + 0.02, 0, 1, 3.75, 1.7, 2.1, { ...sash, bars: [1, 2] });
  const deck = rect(-2.4, 2.4, Z, Z + 1.3), rails = edges(deck).slice(1);
  p.box(4.8, 0.18, 1.3, WHITE, 0, 3.59, Z + 0.65);
  for (const r of rails) { posts(f, r, 3.68, 4.6, 0.16, 0.04, 0.04, WHITE); beam(p, [r.a[0], 4.62, r.a[1]], [r.b[0], 4.62, r.b[1]], 0.09, WHITE); }
  p.box(8.6, 0.1, 2.8, GREY, -0.75, 2.4, 9.05);
  for (const [x, z] of CANOPY) { const g = p.ground(x, z) - 0.2; p.box(0.12, 2.35 - g, 0.12, WHITE, x, (2.35 + g) / 2, z); }
  f.chimney(2.3, 0.4, TOP - 0.7, TOP + 0.9, 0.8, 0.65, paint('#8a5a49', 'brick'));
}
