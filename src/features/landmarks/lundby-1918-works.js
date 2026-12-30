// The second factory of the ball-bearing company at Lundby, 1918: a tall brick works with a tower at its north-east corner and a chimney shaft beside it, a low
// office wing to the north, and a plain south half of 1942 with bands of windows. West of it a low entrance building of this century with a green roof.
// Plan and heights from the city's base map, roofs from the aerial photos of 2021 and 2025; the north end read off one photo in the city's conservation programme
// (docs/reference/lundby-works.md). Guesses: the number of bays on the long east side, everything on the west side, the windows of 1942, the entrance building's walls.
import { paint } from '../../core/landmark-kit.js';
import { edges, lid, LIT, ROOM, threshold, UNLIT, wall } from './facade.js';
import { spread } from './haga-corners.js';
import { edge } from './linne-row.js';
import { onWall } from './on-wall.js';
import { pierced } from './lundby-ball-works.js';

const BRICK = paint('#9c6b59', 'brick'), EDGE = paint('#7d5647', 'brick'), FOOT = paint('#8f8a81', 'step'), SHEET = paint('#b7bcbd', 0), DARK = paint('#575b5c', 0), COPPER = paint('#8fb0a2', 'copper');
const TILE = paint('#c2704a', 'tile'), SEDUM = paint('#6f6846', 'roofing'), WHITE = paint('#dddeda', 0), PANEL = paint('#c3c5c2', 0), DOOR = paint('#3f3a34', 'wood'), UNIT = paint('#e4e6e5', 0);

// Local frame: x to the east wall, z south from the joint between 1918 and 1942; y = 0 is the ground halfway along the east side (15.6 m in the game, 17.6 over the sea), the rest heights over that.
const CORNICE = 19.5, EAVE = 22.9, RIDGE = 24.1, OFFICE = 11.5, YARD = 18.5;
const OLD = [[-18.8, 0], [-1.4, 0], [-1.4, -38.2], [-18.8, -38.2]], NEW = [[-18.9, 32.4], [-0.6, 30.9], [-0.6, 0], [-18.9, 0]];
const TOWER = [[-6.8, -32.2], [-1.4, -32.2], [-1.4, -38.3], [-2.3, -39.1], [-6.8, -39.1]], SHAFT = [[-9.1, -38], [-6.8, -38], [-6.8, -40.4], [-9.1, -40.4]];
const WING = [[-22.8, -38], [-9, -38], [-9, -60.3], [-22.8, -60.3]], BLOCK = [[-30.6, 0.6], [-18.8, 0.6], [-18.8, -14.4], [-30.6, -14.4]];
const DUCTS = [[-22.9, -14.4], [-18.8, -14.4], [-18.8, -18.8], [-22.9, -18.8]], LIFT = [[-21.8, -23.1], [-18.8, -23.1], [-18.8, -27.9], [-21.8, -27.9]];
const ENTRANCE = [[-42.2, 18.6], [-32.6, 18.6], [-32.6, -21.2], [-42.2, -21.2]], LINKS = [[[-32.6, -14.4], [-22.9, -14.4], [-22.9, -19.1], [-32.6, -19.1]], [[-32.6, 5.9], [-22.6, 5.9], [-22.6, 0.6], [-32.6, 0.6]]];

const SKIN = { reveal: EDGE };
/** The floors of the works, [sill, top]. */
const FLOORS = [[3.2, 5], [7.3, 9.3], [11.7, 13.7], [16, 18]];

function build(p, f, drop) {
  const foot = -drop - 0.5, make = (e, seed) => onWall(f, e, 0, 5200 + seed);
  works(f, foot, make); tower(p, f, foot, make); south(f, foot, make); office(p, f, foot, make); yard(p, f, foot, make); roof(p, f);
}

/** The factory of 1918: tall recesses between piers on the long side, and a mansard of glass over the cornice. */
function works(f, foot, make) {
  const [, east, north, west] = edges(OLD), w = make(east, 1), n = 9, end = 32.2, s = end / n;
  pierced(w, 0, end, [[foot, 1.9, FOOT], [1.9, CORNICE, BRICK]], spread(0, end, n).map((t) => ({ t, w: 1.35, holes: [[0.6, 1.5], ...FLOORS], pane: { widths: [1, 1] } })), SKIN);
  for (let i = 0; i <= n; i++) w.box(BRICK, Math.max(0, i * s - 0.75), Math.min(end, i * s + 0.75), 2.1, 18.7, 0, 0.3);
  w.box(BRICK, 0, end, 18.7, CORNICE, 0, 0.3);
  const back = make(north, 2); // only the part between the shaft and the corner shows
  pierced(back, 7.7, north.len, [[foot, CORNICE, BRICK]], [10.2, 14.4].map((t) => ({ t, w: 1.1, holes: [[15.9, 17.7]], pane: { widths: [1, 1] } })), SKIN);
  const rear = make(west, 3);
  pierced(rear, 0, west.len, [[foot, 1.9, FOOT], [1.9, CORNICE, BRICK]], [2.7, 6.6, 17.25].map((t) => ({ t, w: 1.35, holes: FLOORS, pane: { widths: [1, 1] } })), SKIN);
  for (const [k, t0, t1] of [[w, 0, end], [back, 7.7, north.len], [rear, 0, west.len]]) {
    k.box(EDGE, t0, t1, CORNICE - 0.3, CORNICE, 0, 0.45); k.box(DARK, t0, t1, CORNICE, CORNICE + 0.22, -0.3, 0.6);
  }
  // The east slope is glass from end to end.
  const slope = (t0, t1, y0, y1, d) => { const D = (y) => 0.1 - ((y - CORNICE) / (EAVE - CORNICE)) * 1.1 + d; return [w.P(t0, y0, D(y0)), w.P(t1, y0, D(y0)), w.P(t1, y1, D(y1)), w.P(t0, y1, D(y1))]; };
  const UP = [w.N[0], 0.4, w.N[2]], lights = 27;
  f.quad(DARK, ...slope(0, end, CORNICE, EAVE, 0), UP);
  f.quad(WHITE, ...slope(0.1, end - 0.1, 20, 22.5, 0.03), UP);
  for (let i = 0; i < lights; i++) { const a = 0.1 + ((end - 0.2) * i) / lights; f.quad(i % 7 === 3 ? LIT : i % 5 === 1 ? ROOM : UNLIT, ...slope(a + 0.05, a + (end - 0.2) / lights - 0.05, 20.08, 22.42, 0.05), UP); }
  // Dark sheet with arched windows on the other two sides.
  for (const [e, t0, places] of [[north, 5.4, [9.6, 14.6]], [west, 0, [2.7, 7, 12.6, 27]]]) {
    const k = make(e, 5), D = -1.1;
    f.quad(DARK, k.P(t0, CORNICE, 0.1), k.P(e.len, CORNICE, 0.1), k.P(e.len + (e === north ? D : 0), EAVE, D), k.P(t0 - (e === west ? D : 0), EAVE, D), [k.N[0], 0.4, k.N[2]]);
    for (const t of places) {
      const [x, , z] = k.P(t, 0, -0.1); f.window(x, z, k.N[0], k.N[2], 20, 1.9, 2.3, { arch: 0.8, frame: WHITE, fw: 0.1, out: 0.05, depth: 0.12, bars: [2, 1], lit: 0.3 });
      for (const s of [-1.05, 1.05]) f.tri(DARK, k.P(t + s, 19.9, -0.1), k.P(t + s, 22.3, -0.1), k.P(t + s, 22.3, -1), k.A.map((v) => v * Math.sign(s)));
      f.quad(DARK, k.P(t - 1.05, 22.35, -0.02), k.P(t + 1.05, 22.35, -0.02), k.P(t + 1.05, 22.6, -1.05), k.P(t - 1.05, 22.6, -1.05), [0, 1, 0]);
    }
  }
}

/** The corner tower, a storey higher than the cornice, and the chimney shaft in the corner between its west side and the works' north wall. */
function tower(p, f, foot, make) {
  const [inner, east, cut, north, west] = edges(TOWER), top = RIDGE - 0.1, one = { widths: [1] };
  pierced(make(east, 10), 0, east.len, [[foot, 1.9, FOOT], [1.9, top, BRICK]], [1.7, 4.4].map((t) => ({ t, w: 0.85, holes: [[0.6, 1.5], [3.2, 4.4], [11.8, 13.4], [16.1, 17.7]], pane: one })), SKIN);
  pierced(make(north, 11), 0, north.len, [[foot, 1.9, FOOT], [1.9, top, BRICK]], [{ t: 1.2, w: 0.8, holes: [[0.6, 1.5], [11.7, 12.9]], pane: one }, { t: 2.2, w: 0.9, holes: [[15.8, 17.3]], pane: one }, { t: 3.5, w: 0.8, holes: [[0.6, 1.5], [3.2, 4], [11.7, 12.9]], pane: one }], SKIN);
  wall(f, cut, foot, top, BRICK); for (const e of [inner, west]) wall(f, e, CORNICE, top, BRICK);
  make(east, 12).quad(DOOR, 2.1, 4.1, 7.2, 9.1, 0.03);
  for (const [e, t, wide] of [[east, 3.05, 1.7], [north, 2.4, 2]]) { const [x, , z] = make(e, 13).P(t, 0, 0); f.window(x, z, ...e.n, 20, wide, 2.7, { arch: 0.95, frame: WHITE, fw: 0.12, out: 0.05, depth: 0.12, bars: [2, 1], lit: 0.4 }); }
  for (const [i, e] of [east, cut, north].entries()) { const w = make(e, 14 + i); w.box(EDGE, 0, e.len, CORNICE - 0.45, CORNICE, 0, 0.45); w.box(DARK, 0, e.len, CORNICE, CORNICE + 0.12, 0, 0.55); w.box(FOOT, 0, e.len, 2.1, 2.35, 0, 0.25); }
  const lip = p.grow(TOWER, 0.7);
  f.band(TOWER, top - 0.1, top + 0.12, 0.7, DARK); lid(f, lip, [-4.2, -35.6], (x) => (x === -4.2 ? top + 1 : top + 0.12), SHEET);
  f.walls(SHAFT, foot, 24.9, BRICK); f.band(SHAFT, 24.4, 24.9, 0.08, EDGE); lid(f, SHAFT, [-7.95, -39.2], 24.9, DARK);
}

/** The plain half of 1942: a band of windows on every floor. */
function south(f, foot, make) {
  const [front, east, joint, west] = edges(NEW), rows = [[3.2, 5.1], ...FLOORS.slice(1), [20, 21.9]];
  for (const [i, [e, n]] of [[front, 4], [east, 7], [west, 7]].entries()) {
    const w = make(e, 20 + i), s = e.len / n;
    pierced(w, 0, e.len, [[foot, 1.2, FOOT], [1.2, EAVE, BRICK]], spread(0, e.len, n).map((t) => ({ t, w: s - 0.9, holes: rows, pane: { widths: [1, 1, 1] } })), SKIN);
    for (const [a] of rows) w.box(FOOT, 0, e.len, a - 0.14, a, 0, 0.1);
  }
  wall(f, joint, foot, EAVE, BRICK); // stands a little out of the older half
}

/** The office wing: three floors, arched windows on the lower two, and a tiled roof with a row of low windows along its raised middle. */
function office(p, f, foot, make) {
  const [, east, north, west] = edges(WING), bays = spread(1, east.len, 5), g = 0.75;
  for (const [i, e] of [east, north, west].entries()) {
    const w = make(e, 30 + i), places = e === north ? spread(0.4, e.len - 0.4, 4) : e === west ? spread(0, e.len, 5) : bays, wide = e === north ? 1.7 : 1.35;
    pierced(w, 0, e.len, [[foot, g + 0.5, FOOT], [g + 0.5, OFFICE, BRICK]], places.map((t) => ({ t, w: wide, holes: e === north ? [[2.1, 3.6], [5.6, 7.4], [8.8, 10.3]] : [[8.8, 10.3]], pane: { widths: [1, 1] } })), SKIN);
    w.box(EDGE, 0, e.len, 4.3, 4.55, 0, 0.12);
    if (e !== north) for (const [k, t] of places.entries()) for (const [y, h] of [[2.1, 1.5], [5.5, 2.1]]) {
      const [x, , z] = w.P(t, 0, 0), gate = e === east && k === 2 && y < 3, sill = threshold(p, x, z, ...e.n, wide); // the way in, under the middle window
      f.window(x, z, ...e.n, gate ? sill : y, wide, gate ? g + 2.9 - sill : h, { arch: gate ? 0.7 : 0.5, frame: gate ? DOOR : WHITE, fw: 0.1, out: 0.04, depth: 0.12, bars: [1, 1], lit: 0.4, ...(gate && { glass: DOOR, bars: [1, 0] }) });
    }
  }
  const gable = make(north, 33); // balconies at the west end of the gable
  for (const y of [5.4, 8.6]) { gable.box(FOOT, 7.6, 13, y - 0.18, y, 0, 1.1); for (let t = 7.65; t < 13; t += 0.3) gable.box(DARK, t, t + 0.03, y, y + 0.95, 1.02, 1.05); gable.box(DARK, 7.6, 13, y + 0.95, y + 1, 1, 1.06); }
  // Roof: one long slope to the west, to the east a low one, a wall with windows, and a short one up to the ridge. Hipped at the south end.
  const [z0, z1] = [-60.7, -37.9], X = { e: -8.5, m: -14, r: -16.6, w: -23.2 }, Y = { e: OFFICE, m: 13.1, t: 13.95, r: 14.75 }, P = (x, y, z) => [x, y, z], up = [0, 1, 0];
  f.quad(TILE, P(X.e, Y.e, z0), P(X.e, Y.e, z1), P(X.m, Y.m, z1), P(X.m, Y.m, z0), up);
  f.quad(TILE, P(X.m + 0.3, Y.t, z0), P(X.m + 0.3, Y.t, -41), P(X.r, Y.r, -44), P(X.r, Y.r, z0), up);
  f.quad(TILE, P(X.w, Y.e, z0), P(X.w, Y.e, z1), P(X.r, Y.r, -44), P(X.r, Y.r, z0), up);
  f.quad(TILE, P(X.w, Y.e, z1), P(X.m, Y.m, z1), P(X.m + 0.3, Y.t, -41), P(X.r, Y.r, -44), up);
  // What shows of the south wall beside the works, up to the hip, and the end of the raised part.
  wall(f, edge([-22.8, -38], [-18.8, -38]), foot, (x) => Y.e + ((x - X.w) * (Y.m - Y.e)) / (X.m - X.w), BRICK);
  f.tri(BRICK, P(X.m, Y.m, z1), P(X.m, Y.m, -41), P(X.m, Y.t, -41), [1, 0, 0]);
  const light = make(edge([X.m, -41], [X.m, z0]), 34); light.quad(BRICK, 0, light.len, Y.m, Y.t);
  for (const t of spread(0.5, light.len - 0.5, 6)) light.pane(t - 0.55, t + 0.55, Y.m + 0.2, Y.t - 0.12, { d: 0.09, depth: 0.05, widths: [1, 1], frame: WHITE });
  const peak = -60.3, face = [[-9, OFFICE], [X.m, Y.m], [X.m, Y.t], [X.r, Y.r], [-22.8, OFFICE]];
  for (let i = 0; i < 3; i++) f.tri(BRICK, P(...face[4], peak), P(...face[i], peak), P(...face[i + 1], peak), [0, 0, -1]);
  for (const t of [6.6, 8.6]) gable.pane(t - 0.7, t + 0.7, 11.8, 13.2, { d: 0.09, depth: 0.05, widths: [1, 1], frame: WHITE });
  for (const s of [X.e, X.w]) p.box(0.14, 0.16, z1 - z0, DARK, s, OFFICE - 0.05, (z0 + z1) / 2);
  for (const z of [-46.5, -53.5]) { p.box(1.5, 2.4, 0.9, BRICK, -15.6, 15.2, z); p.box(1.65, 0.15, 1.05, DARK, -15.6, 16.4, z); }
}

/** What stands west of the works: a square block under a pyramid roof, ducts, a lift, and the low entrance building with its links. */
function yard(p, f, foot, make) {
  const [front, , back, west] = edges(BLOCK), upper = FLOORS.slice(1); // no low windows where a link stands
  for (const [i, [e, places, rows]] of [[front, spread(0, front.len, 4), upper], [back, [6.3, 9.9], upper], [west, spread(0, west.len, 5), FLOORS]].entries()) {
    pierced(make(e, 40 + i), 0, e.len, [[foot, 1.2, FOOT], [1.2, YARD, BRICK]], places.map((t) => ({ t, w: 1.35, holes: rows, pane: { widths: [1, 1] } })), SKIN);
  }
  f.band(BLOCK, YARD - 0.3, YARD, 0.4, DARK); lid(f, p.grow(BLOCK, 0.4), [-24.7, -6.9], (x, z) => (x === -24.7 && z === -6.9 ? YARD + 3.4 : YARD), COPPER);
  for (const [ring, top] of [[DUCTS, 24.6], [LIFT, 19.7]]) { const [x, z] = [(ring[0][0] + ring[1][0]) / 2, (ring[0][1] + ring[2][1]) / 2]; f.walls(ring, foot, top, ring === LIFT ? BRICK : DARK); f.band(ring, top - 0.2, top, 0.12, PANEL); lid(f, ring, [x, z], top, DARK); }
  for (const x of [-22, -20.8, -19.6]) for (const z of [-17.6, -15.6]) p.cyl(0.4, 0.4, 0.8, 10, UNIT, x, 25, z);
  for (const [i, e] of edges(ENTRANCE).entries()) {
    const w = make(e, 50 + i), n = Math.round(e.len / 3.2);
    pierced(w, 0, e.len, [[foot, 0.3, FOOT], [0.3, 5.3, PANEL]], spread(0, e.len, n).map((t) => ({ t, w: e.len / n - 0.35, holes: [[1.2, 4.1]], pane: { widths: [1, 1], blinds: 0.15 } })), SKIN);
    w.box(WHITE, 0, e.len, 5, 5.5, 0, 0.12);
  }
  lid(f, ENTRANCE, [-37.4, -1.3], 5.3, SEDUM);
  for (const ring of LINKS) { f.walls(ring, foot, 4.2, PANEL); f.band(ring, 3.9, 4.3, 0.1, WHITE); lid(f, ring, [(ring[0][0] + ring[1][0]) / 2, (ring[0][1] + ring[2][1]) / 2], 4.2, SHEET); }
}

/** One low roof of pale sheet over both halves, and what stands on it. */
function roof(p, f) {
  const mid = -9.9, up = [0, 1, 0], Q = (hex, a, b, c, d) => f.quad(hex, a, b, c, d, up);
  const run = (z0, z1, xe, xw) => { Q(SHEET, [xe, EAVE, z0], [xe, EAVE, z1], [mid, RIDGE, z1], [mid, RIDGE, z0]); Q(SHEET, [xw, EAVE, z0], [xw, EAVE, z1], [mid, RIDGE, z1], [mid, RIDGE, z0]); };
  run(-37.1, 0, -2.2, -17.8);
  f.tri(DARK, [-2.2, EAVE, -37.1], [-17.8, EAVE, -37.1], [mid, RIDGE, -37.1], [0, 0, -1]);
  Q(SHEET, [-0.1, EAVE, 0], [-0.1, EAVE, 31.3], [mid, RIDGE, 32.1], [mid, RIDGE, 0]); Q(SHEET, [-19.4, EAVE, 0], [-19.4, EAVE, 32.9], [mid, RIDGE, 32.1], [mid, RIDGE, 0]);
  f.tri(BRICK, [-0.6, EAVE, 30.9], [-18.9, EAVE, 32.4], [mid, RIDGE, 31.7], [0, 0, 1]);
  f.tri(SHEET, [-0.1, EAVE, 0], [-19.4, EAVE, 0], [mid, RIDGE, 0], [0, 0, -1]);
  for (const x of [-0.1, -19.4]) p.box(0.12, 0.2, 31.5, DARK, x, EAVE - 0.15, 15.9);
  // The raised skylight across the middle, two rows of coolers, and the chimney at the north end.
  const [a, b] = [-18, -5]; for (const s of [-1, 1]) { Q(PANEL, [a, 25.6, -3], [b, 25.6, -3], [b, 24.6, -3 + s * 1.2], [a, 24.6, -3 + s * 1.2]); f.quad(DARK, [a, 24.6, -3 + s * 1.2], [b, 24.6, -3 + s * 1.2], [b, EAVE, -3 + s * 1.2], [a, EAVE, -3 + s * 1.2], [0, 0, s]); }
  for (const [x, s] of [[a, -1], [b, 1]]) { f.tri(PANEL, [x, 24.6, -4.2], [x, 24.6, -1.8], [x, 25.6, -3], [s, 0, 0]); f.quad(DARK, [x, EAVE, -4.2], [x, EAVE, -1.8], [x, 24.6, -1.8], [x, 24.6, -4.2], [s, 0, 0]); }
  for (const z of [-25, -20]) { p.box(2.4, 1.7, 4.6, UNIT, -11.9, 24.5, z); for (const dz of [-1.7, -0.6, 0.6, 1.7]) for (const dx of [-0.55, 0.55]) p.cyl(0.36, 0.36, 0.08, 8, DARK, -11.9 + dx, 25.38, z + dz); }
  p.box(1.5, 6, 1, BRICK, -13.2, 23.5, -37.6); p.box(1.65, 0.3, 1.15, DARK, -13.2, 26.5, -37.6);
}

export default [{ name: 'Lundby, works of 1918', at: [-2574.5, -600], origin: [-2572.8, -612.1], heading: 13.81, door: [0.5, -15], open: true, solids: [OLD, NEW, TOWER, SHAFT, WING, BLOCK, DUCTS, LIFT, ENTRANCE, ...LINKS], fine: true, build }];
