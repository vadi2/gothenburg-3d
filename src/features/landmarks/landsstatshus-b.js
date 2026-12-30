// Landsstatshus B on Stora Badhusgatan, behind Residenset: offices of the 1940s by Erik Friberger, one block of old yellow brick from the ground to the top, without a foot or a frame,
// with a roof terrace under white portal frames at the street; and beside it the lecture hall of 1996 in ochre plaster with bands of grey concrete.
// Heights and the windows of both street fronts are measured in the owner's photograph (docs/reference/gegerfeltska-landsstatshuset.md), scaled by the hall's roof in the city's base map; plans from the map, the roof from the aerial photo of 2025.
// Guesses: the long north side beyond the photo, the whole south side, the wing at the east end and the hall's sides to the yard.
// Local frame: x from the street front to the east, up the hill; z = 0 the long north side, the street front runs to z = 11.43.
import { paint } from '../../core/landmark-kit.js';
import { wallOf } from './avenyn-parts.js';
import { along, ledge, range, UP } from './boards.js';
import { at, inset, lid } from './facade.js';
import { front } from './haga-corners.js';

const BRICK = paint('#a8997e', 'brick'), WHITE = paint('#dcdedc', 0), SHADE = paint('#b9bdbb', 0), IRON = paint('#34383a', 0), ROOF = paint('#5f676b', 'roofing'), DECK = paint('#a08a80', 'paving'), WOOD = paint('#8a6a48', 'wood'), GLASS = paint('#93a7ac', 'pane'), BLANK = paint('#c3bba6', 0);
const OCHRE = paint('#b39c76', 'ochre'), BAND = paint('#8d9596', 'step'), SASH = paint('#3f322b', 0), EDGE = paint('#33383a', 0);

const D = 11.43, LONG = 45.22, TERRACE = 18.9, TOP = 22.1, IN = 4; // the terrace takes the first four metres
const WING = [[LONG, -5.7], [50.58, -5.7], [50.58, 6.65], [48, 6.7], [48, D], [LONG, D]];
const PLAN = [[0, 0], [LONG, 0], ...WING.slice(0, 5), [0, D]], HIGH = [[IN, 0], ...PLAN.slice(1, -1), [IN, D]];
const HALL = [[2.3, 0], [2.3, -6.75], [3.95, -8.24], [7.75, -8.26], [7.7, -10.52], [12.56, -10.51], [12.57, -11.19], [25.96, -11.19], [26.8, -7.06], [26.57, -2.96], [25.93, 0]], EAVES = 9.95;
const STREET = wallOf([0, 0], [0, D], [-1, 0]), NORTH = wallOf([0, 0], [LONG, 0], [0, -1]), SOUTH = wallOf([0, D], [48, D], [0, 1]), LECTURE = wallOf([2.4, 0], [2.4, -6.65], [-1, 0]);
const AXES = range(5).map((i) => 1.44 + 2.165 * i), FLOORS = range(5).map((i) => 4.3 + 3.03 * i);
const PANE = { frame: WHITE, bar: WHITE, bars: [0, 0], fw: 0.06, out: 0.03, depth: 0.08, lit: 0.4 };

export default [{
  name: 'Landsstatshus B', at: [-418, 188], also: [[-427, 178]], origin: [-443.3, 177.2], heading: -15.39, door: [-0.6, 1.5], fine: true, open: true, solids: [PLAN, HALL], build,
}];

function build(p, f, drop) {
  const g = f.fine ?? f, flat = (hex, x0, x1, z0, z1, y) => f.quad(hex, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP);
  f.walls(PLAN, -drop, TERRACE - 0.55, BRICK); f.walls(HIGH, TERRACE - 0.55, TOP, BRICK); flat(DECK, 0, IN, 0, D, TERRACE - 0.02);
  flat(ROOF, IN, LONG, 0, D, TOP); flat(ROOF, LONG, 50.58, -5.7, 6.68, TOP); flat(ROOF, LONG, 48, 6.68, D, TOP); f.band(HIGH, TOP - 0.1, TOP + 0.08, 0.06, EDGE);
  street(p, f); sides(p, f); terrace(p, f, g); hall(p, f, g, drop);
  // On the roof: a low raised part in red-brown and one in beige.
  p.box(12.8, 1.1, 4.9, DECK, 12.4, TOP + 0.55, 4.2); p.box(6, 0.9, 4.9, BLANK, 21.8, TOP + 0.45, 4.2); p.box(1.4, 1.5, 1.8, WHITE, 25.8, TOP + 0.75, 4.2); p.box(2, 1.1, 1.4, SHADE, 48.6, TOP + 0.55, -1.5);
}

/** The front to the street: five rows of five, level with the wall; on the ground floor four, and the door under its thin canopy. */
function street(p, f) {
  const F = front(f, STREET), V = along(STREET);
  for (const y of FLOORS) for (const t of AXES) { F.window(t, y, 1.22, 1.47, PANE); F.block(t, 1.3, y - 0.05, y, 0.07, SHADE); }
  for (const t of AXES.slice(1)) { F.window(t, 1.15, 1.14, 1.67, PANE); F.block(t, 1.22, 1.1, 1.15, 0.07, SHADE); }
  F.door(AXES[0], 2.65, 1.25, { frame: WOOD, bar: WOOD, glass: WOOD, bars: [0, 4], door: true, panes: true, fw: 0.08, out: 0.02, depth: 0.45 });
  ledge(f, V, WHITE, 0.45, 3.2, 2.9, 3.04, 1.1);
}

/** The long sides: windows in groups, as far as the ground and the hall leave the wall free. */
function sides(p, f) {
  const groups = [5.1, 6.55, 7.98, 14, 15.35, 16.7, 18.05, 23.4, 24.75, 26.1, 31.2, 32.55, 33.9, 35.25, 40.4, 41.75, 43.1];
  for (const e of [NORTH, SOUTH]) {
    const F = front(f, e);
    for (const t of groups) {
      const low = Math.max(p.ground(...at(e, t - 0.6, 0.3)), p.ground(...at(e, t + 0.6, 0.3)), e === NORTH && t < 27 ? EAVES : -1) + 0.15;
      for (let k = 0; k < 6; k++) { const y = 4.2 + 2.97 * k; if (y > low) F.window(t, y, 1.02, 1.42, PANE); }
    }
    for (const y of [17.9, 14.93, 11.96]) F.block(12.6, 0.9, y, y + 2.05, 0.02, BLANK); // walled up
    f.drain(e, 3.85, e === NORTH ? EAVES : p.ground(...at(e, 3.85, 0.2)), TERRACE - 0.6, { hex: EDGE });
  }
  const E = front(f, wallOf(WING[1], WING[2], [1, 0]));
  for (const t of [2.2, 4.6, 7.4, 9.8]) for (const y of [13.11, 16.08, 19.05]) E.window(t, y, 1.02, 1.42, PANE);
}

/** The roof terrace: six white portal frames on the edge carry a thin roof back to the brick; behind the railing a wall of glass, bowed towards the street. */
function terrace(p, f, g) {
  const posts = range(6).map((i) => 0.14 + ((D - 0.28) * i) / 5), Y0 = TERRACE - 0.55, H = 22.32;
  for (const e of [STREET, wallOf([0, 0], [IN, 0], [0, -1]), wallOf([0, D], [IN, D], [0, 1])]) {
    const P = along(e), a = e === STREET ? -0.12 : 0; ledge(f, P, WHITE, a, e.len - a, Y0, TERRACE, 0.12, -0.3); ledge(f, P, SHADE, a, e.len - a, Y0 + 0.22, Y0 + 0.27, 0.15, 0.1);
    ledge(f, P, IRON, 0, e.len, TERRACE + 1, TERRACE + 1.05, -0.02, -0.07);
    const n = Math.round(e.len / 0.14); for (let i = 1; i < n; i++) { const t = (e.len * i) / n; g.quad(IRON, P(t - 0.01, TERRACE, -0.04), P(t + 0.01, TERRACE, -0.04), P(t + 0.01, TERRACE + 1, -0.04), P(t - 0.01, TERRACE + 1, -0.04), P.n); g.quad(IRON, P(t + 0.01, TERRACE, -0.045), P(t - 0.01, TERRACE, -0.045), P(t - 0.01, TERRACE + 1, -0.045), P(t + 0.01, TERRACE + 1, -0.045), P.n.map((v) => -v)); }
  }
  for (const z of posts) { p.box(0.24, H - TERRACE, 0.2, WHITE, 0.02, (H + TERRACE) / 2, z); p.box(IN + 0.9, 0.3, 0.2, WHITE, (IN + 0.9) / 2 + 0.14, H - 0.15, z); }
  p.box(0.2, 0.26, D - 0.1, WHITE, 0.35, H - 0.55, D / 2); // the beam along the front, a little below the frames' tops
  p.box(IN - 0.2, 0.1, D - 0.1, SHADE, (IN - 0.2) / 2 + 0.3, H - 0.6, D / 2); p.box(IN - 0.6, 0.05, D - 0.6, ROOF, (IN - 0.6) / 2 + 0.6, H - 0.5, D / 2);
  const bow = range(7).map((i) => { const u = i / 3 - 1; return [3 - 0.75 * (1 - u * u), 0.25 + ((D - 0.5) * i) / 6]; });
  for (let i = 0; i < 6; i++) { const [a, b] = [bow[i], bow[i + 1]]; f.quad(GLASS, [a[0], TERRACE, a[1]], [b[0], TERRACE, b[1]], [b[0], H - 0.65, b[1]], [a[0], H - 0.65, a[1]], [-1, 0, 0]); p.box(0.09, H - 0.65 - TERRACE, 0.09, WHITE, a[0], (H - 0.65 + TERRACE) / 2, a[1]); }
  for (const z of [0.12, D - 0.12]) p.box(1.1, H - 0.65 - TERRACE, 0.2, BLANK, IN - 0.55, (H - 0.65 + TERRACE) / 2, z);
}

/** The lecture hall: three tall windows a row between narrow posts of plaster, grey concrete over the ground floor and under the flat roof. */
function hall(p, f, g, drop) {
  const W = inset(HALL, () => 0.1), F = front(f, LECTURE);
  f.walls(W, -drop, EAVES - 0.1, OCHRE); lid(f, HALL, [15, -5], EAVES, ROOF);
  for (const [y0, y1, d, hex] of [[-1, 0.64, 0.05, BAND], [2.95, 3.65, 0.06, BAND], [9.1, 9.5, 0.06, BAND], [9.5, 9.85, 0.14, BAND], [9.85, EAVES + 0.03, 0.24, EDGE]]) f.band(W, y0, y1, d, hex);
  const tall = (t, y, h, up) => { for (const [y0, k] of [[y, h * up], [y + h * up, h * (1 - up)]]) F.window(t, y0, 1.24, k, { frame: SASH, bar: SASH, bars: [1, 0], fw: 0.07, out: 0.03, depth: 0.14, lit: 0.5 }); };
  for (const t of [5.7, 3.98, 2.26]) { tall(t, 6.86, 2.14, 0.68); tall(t, 3.72, 2.32, 0.68); }
  for (const t of [5.7, 3.98]) tall(t, 0.68, 2.24, 0.62);
  F.door(2.12, 2.85, 1.05, { frame: SASH, bar: SASH, glass: SASH, bars: [0, 1], door: true, panes: true, fw: 0.08, out: 0.03, depth: 0.2 });
  ledge(f, along(LECTURE), EDGE, 0.1, 2.95, 3.02, 3.1, 0.95); f.drain(LECTURE, 0.2, p.ground(2.2, -0.2), EAVES - 0.2, { hex: EDGE });
  // To the yard: tall windows of the same kind.
  const E = front(g, wallOf(W[8], W[9], [1, 0.05])); for (const t of [1, 2.9]) E.window(t, 7.2 > p.ground(27.2, -5) + 0.3 ? 6.9 : 8, 1.3, 2, { frame: SASH, bar: SASH, bars: [1, 1], fw: 0.07, out: 0.03, depth: 0.12, lit: 0.5 });
}
