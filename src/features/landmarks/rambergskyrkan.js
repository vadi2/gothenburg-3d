// Rambergskyrkan on Övre Hallegatan, at the foot of Ramberget: a white rendered church of 1952 (Nils Einar Eriksson, who also drew the concert hall)
// under a steep roof of red tiles, and the wooden wing that Rolf Nilsson added in 1990 in place of the caretaker's home.
// Shapes, windows and heights: the front and the plan drawn for the building permit and the photo of 2008 in the county's survey of mission halls
// (Länsstyrelsen Västra Götaland, report 2014:34, part 2, pp. 26-31), used as reference only. Outlines: the city's base map; the chimney,
// the lines of the ridges and the small gable to the east: its aerial photo of 2025. Interpreted: the back, the east side and the foot of the walls.
// Local frame: y = 0 at the church door, +z north out of the front, +x west to the street.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, joints, rect } from './facade.js';

const RENDER = paint('#e9e8e3', 'ochre'), STONE = paint('#a29e93', 'granite'), TILE = paint('#a8593c', 'tile'), BOARD = paint('#b7b0a5', 0), SHADE = paint('#a19a8f', 0), TRIM = paint('#eceae4', 'smooth');
const DOOR = paint('#8f7a52', 'wood'), CONCRETE = paint('#a9a69e', 'step'), IRON = paint('#25292b', 0), GLASS = paint('#35444e', 'pane'), STACK = paint('#6b4d42', 'brick'), SHEET = paint('#5b5d5e', 0);
const RIDGE = -0.95, TOP = 11.4, STEEP = 1.1; // the church's ridge: where, how high, how steep on both sides
const WING = -17.3, WING_TOP = 8.8, WING_EAVE = 3.4; // the ridge of the new wing
const CASE = { frame: TRIM, fw: 0.1, bar: TRIM, thick: 0.02, depth: 0.12 };

export default [
  { name: 'Rambergskyrkan', at: [-1658, -1394], origin: [-1663.5, -1404.4], heading: 169.7, door: [RIDGE, 1.2], hall: true, build },
];

/** Height of the church's roof over local x. */
const slope = (x) => TOP - Math.abs(x - RIDGE) * STEEP;

/** The wall under a gable, facing `s` along z (or along x with `across`): from `y0` up to the corners `h0`, `h1` and the ridge [at, height]. */
function gable(f, hex, [u0, u1], v, s, y0, h0, h1, [m, top], across = false) {
  const P = (u, y) => (across ? [v, y, u] : [u, y, v]), n = across ? [s, 0, 0] : [0, 0, s], e = Math.min(h0, h1);
  f.quad(hex, P(u0, y0), P(u1, y0), P(u1, e), P(u0, e), n);
  if (h0 !== h1) f.tri(hex, P(u0, e), P(u1, e), h0 > h1 ? P(u0, h0) : P(u1, h1), n);
  f.tri(hex, P(u0, h0), P(u1, h1), P(m, top), n);
}

/** One slope of tiles from the ridge [u, y] to the eaves [u, y], between v0 and v1, with the edge of the roof below it. */
function tiles(f, [m, top], [e, low], v0, v1, across = false) {
  const P = (u, y, v) => (across ? [v, y, u] : [u, y, v]), s = Math.sign(e - m), t = 0.16;
  f.quad(TILE, P(m, top, v0), P(m, top, v1), P(e, low, v1), P(e, low, v0), [0, 1, 0]);
  f.quad(TRIM, P(m, top - t, v0), P(m, top - t, v1), P(e, low - t, v1), P(e, low - t, v0), [0, -1, 0]);
  f.quad(SHEET, P(e, low, v0), P(e, low, v1), P(e, low - t, v1), P(e, low - t, v0), across ? [0, 0, s] : [s, 0, 0]);
  for (const [v, d] of [[Math.min(v0, v1), -1], [Math.max(v0, v1), 1]]) f.quad(TRIM, P(m, top, v), P(e, low, v), P(e, low - t, v), P(m, top - t, v), across ? [d, 0, 0] : [0, 0, d]);
}

function build(p, f, drop) {
  church(p, f, -drop);
  wing(p, f, -drop);
}

function church(p, f, foot) {
  const [W, E] = [6.4, -6.6], back = 4.8; // the front part stands out towards the street, the hall behind it does not
  const front = rect(E, W, -7, 0), hall = rect(E, back, -23, -7);
  // Walls. The slope reaches lower over the front part, which is wider.
  gable(f, RENDER, [E, W], 0, 1, foot, slope(E), slope(W), [RIDGE, TOP]);
  gable(f, RENDER, [E, back], -23, -1, foot, slope(E), slope(back), [RIDGE, TOP]);
  const [, west, , east] = edges(front), [, hallWest, , hallEast] = edges(hall);
  for (const [e, y] of [[west, slope(W)], [east, slope(E)], [hallWest, slope(back)], [hallEast, slope(E)]]) f.quad(RENDER, [e.a[0], foot, e.a[1]], [e.b[0], foot, e.b[1]], [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]], [e.n[0], 0, e.n[1]]);
  f.quad(RENDER, [back, foot, -7], [W, foot, -7], [W, slope(W), -7], [back, slope(back), -7], [0, 0, -1]);
  // The stage at the far end stands out one metre.
  const stage = rect(-4.2, 2.1, -24, -23); f.walls(stage, foot, 4.6, RENDER); f.quad(TILE, [-4.4, 4.55, -24.2], [2.3, 4.55, -24.2], [2.3, 5.4, -23], [-4.4, 5.4, -23], [0, 1, 0]);
  for (const [x, s] of [[-4.2, -1], [2.1, 1]]) f.tri(RENDER, [x, 4.6, -24], [x, 4.6, -23], [x, 5.4, -23], [s, 0, 0]);
  // Roof: hardly any overhang, a stepped cornice under the eaves to the street.
  const over = 0.12;
  tiles(f, [RIDGE, TOP + 0.16], [E - over, slope(E - over) + 0.16], -23.1, 0.1);
  tiles(f, [RIDGE, TOP + 0.16], [back + over, slope(back + over) + 0.16], -23.1, -7);
  tiles(f, [RIDGE, TOP + 0.16], [W + over, slope(W + over) + 0.16], -7.05, 0.1);
  for (const [e, y] of [[west, slope(W)], [hallWest, slope(back)]]) for (let i = 0; i < 3; i++) f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len, y - 0.2 * (i + 1), y - 0.2 * i, 0.1 - 0.03 * i, RENDER);
  f.chimney(RIDGE, -10.8, slope(RIDGE - 0.5), TOP + 1.2, 0.9, 1.3, STACK);
  // The front: a portal of stone with a low arch, a round window with eight petals, a small vent, the cross on the ridge.
  f.window(RIDGE, 0, 0, 1, 0.25, 1.9, 2.5, { glass: DOOR, door: true, panes: false, bars: [1, 0], frame: STONE, fw: 0.27, out: 0.08, arch: 0.45, depth: 0.35 });
  rose(f, RIDGE, 6.35, 0.95);
  f.block(RIDGE, 0, 0, 1, 0.22, 9.55, 9.77, 0.02, IRON);
  p.limb([RIDGE, TOP, -0.05], [RIDGE, TOP + 2.4, -0.05], 0.035, 0.035, IRON, 6); p.limb([RIDGE - 0.7, TOP + 1.55, -0.05], [RIDGE + 0.7, TOP + 1.55, -0.05], 0.035, 0.035, IRON, 6);
  p.steps(RIDGE, 0.02, 0, 1, 3.6, 0.25, 1.1);
  // To the street: three windows for the small hall and three for the rooms below it, then the tall ones of the church.
  const small = { ...CASE, bars: [0, 2], lit: 0.5 };
  f.row(west, 3, 0.75, 0.85, 1.7, { ...small, margin: 1.2 }); f.row(west, 3, -2.3, 0.85, 1.25, { ...small, margin: 1.2 });
  for (const z of [-8.4, -10.7, -13, -15.3, -17.6]) f.window(back, z, 1, 0, 0.75, 0.95, 3.3, { ...CASE, bars: [1, 4], lit: 1 });
  f.window(back, -21.6, 1, 0, 0.8, 0.5, 1.1, { ...CASE, bars: [0, 0], lit: 0 });
  for (const z of [-13, -15.3, -17.6]) f.window(E, z, -1, 0, 0.75, 0.95, 3.3, { ...CASE, bars: [1, 4], lit: 1 });
}

/** The round window in the front, radius `r`: glass, a ring of stone and eight petals of plaster. */
function rose(f, x, y, r) {
  const n = 32, at = (a, d, out) => [x + Math.cos(a) * d, y + Math.sin(a) * d, out], turn = (2 * Math.PI) / n;
  for (let i = 0; i < n; i++) {
    const a = i * turn, b = a + turn;
    f.tri(GLASS, [x, y, 0.02], at(a, r, 0.02), at(b, r, 0.02), [0, 0, 1]);
    f.quad(STONE, at(a, r, 0.09), at(b, r, 0.09), at(b, r + 0.2, 0.09), at(a, r + 0.2, 0.09), [0, 0, 1]);
    f.quad(STONE, at(a, r + 0.2, 0), at(b, r + 0.2, 0), at(b, r + 0.2, 0.09), at(a, r + 0.2, 0.09), [Math.cos(a), Math.sin(a), 0]);
    f.quad(TRIM, at(a, 0.1, 0.06), at(b, 0.1, 0.06), at(b, 0.16, 0.06), at(a, 0.16, 0.06), [0, 0, 1]);
  }
  // Each petal is two bows from the hub to the ring.
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const bow = (t, w) => { const u = t / 6; return at((k * Math.PI) / 4 + (s * (0.3 * Math.sin(Math.PI * u) * 0.5 + w)) / (0.25 + 0.55 * u), 0.14 + (r - 0.14) * u, 0.05); };
    f.quad(TRIM, bow(i, 0), bow(i + 1, 0), bow(i + 1, 0.022), bow(i, 0.022), [0, 0, 1]);
  }
}

function wing(p, f, foot) {
  const W = -11.85, E = -22.7, [S, N] = [-12.1, 4.7], low = (x) => WING_TOP - (Math.abs(x - WING) * (WING_TOP - WING_EAVE)) / 6.05;
  const [LS, LN] = [-10.5, -0.5], mid = (LS + LN) / 2, end = -6.6; // the link to the church
  const house = rect(E, W, S, N), [south, west, north, east] = edges(house), link = rect(W, end, LS, LN), [linkSouth, , linkNorth] = edges(link), sheets = [LS, LN].map((z) => linkTop(z - mid));
  for (const [z, s] of [[N, 1], [S, -1]]) gable(f, BOARD, [E, W], z, s, 0.1, low(E), low(W), [WING, WING_TOP]);
  for (const [e, y] of [[west, low(W)], [east, low(E)], [linkSouth, sheets[0]], [linkNorth, sheets[1]]]) f.quad(BOARD, [e.a[0], 0.1, e.a[1]], [e.b[0], 0.1, e.b[1]], [e.b[0], y, e.b[1]], [e.a[0], y, e.a[1]], [e.n[0], 0, e.n[1]]);
  f.walls(rect(E + 0.03, W - 0.03, S + 0.03, N - 0.03), foot, 0.12, CONCRETE); f.walls(rect(W, end, LS + 0.03, LN - 0.03), foot, 0.12, CONCRETE);
  // Roofs: the wing, the link up to the slope of the church, and a gable to the east.
  const ridge = [WING, WING_TOP + 0.16], eaves = WING_EAVE + 0.16;
  tiles(f, ridge, [WING + 6.05, eaves], S - 0.45, N + 0.45); tiles(f, ridge, [WING - 6.05, eaves], S - 0.45, N + 0.45);
  linkRoof(f, mid, eaves);
  const G = -5, half = 4, high = 7.3, reach = WING - ((WING_TOP - high) * 6.05) / (WING_TOP - WING_EAVE);
  gable(f, BOARD, [G - half + 0.3, G + half - 0.3], E - 0.02, -1, WING_EAVE - 0.2, WING_EAVE + 0.25, WING_EAVE + 0.25, [G, high - 0.05], true);
  for (const s of [-1, 1]) f.tri(TILE, [E - 0.4, high + 0.16, G], [reach, high + 0.16, G], [E - 0.4, WING_EAVE + 0.16, G + s * half], [0, 1, 0]);
  for (const s of [-1, 1]) f.quad(TRIM, [E - 0.42, high + 0.16, G], [E - 0.42, WING_EAVE + 0.16, G + s * half], [E - 0.42, WING_EAVE, G + s * half], [E - 0.42, high, G], [-1, 0, 0]);
  // Windows, white frames with bars; the entrance is all glass.
  const pane = { ...CASE, lit: 0.5 };
  for (const [x, w] of [[-20.25, 2.2], [-18.2, 1.05], [-16.7, 1.05], [-14.55, 2.2]]) f.window(x, N, 0, 1, 0.75, w, 1.65, { ...pane, bars: [w > 2 ? 3 : 1, 2] });
  for (const x of [-18.25, -16.3]) f.window(x, N, 0, 1, 4.25, 1.5, 1.6, { ...pane, bars: [1, 2] });
  for (const z of [3.2, 1.3]) f.window(W, z, 1, 0, 0.75, 1.1, 1.65, { ...pane, bars: [1, 2] });
  f.window(-10.5, LN, 0, 1, 0.12, 2.3, 2.3, { ...pane, bars: [5, 2], lit: 1 }); f.window(-7.65, LN, 0, 1, 1.4, 0.8, 0.95, { ...pane, bars: [0, 0] });
  f.row(south, 3, 0.75, 1.5, 1.65, { ...pane, bars: [1, 2], margin: 1.5 }); f.row(east, 5, 0.75, 1.5, 1.65, { ...pane, bars: [1, 2], margin: 1 });
  f.row(linkSouth, 1, 0.75, 1.5, 1.4, { ...pane, bars: [1, 2] }); f.window(E - 0.02, G, -1, 0, 4.2, 1.5, 1.5, { ...pane, bars: [1, 2] });
  // The upright strips over the joints of the boards, and the white corners.
  for (const e of [north, south]) joints(f, e, 0.12, (x) => low(x) - 0.05, SHADE, f.holes(e), 0.32);
  for (const e of [west, east, linkSouth, linkNorth]) joints(f, e, 0.12, WING_EAVE, SHADE, f.holes(e), 0.32);
  f.block((E + W) / 2, N, 0, 1, W - E, WING_EAVE - 0.02, WING_EAVE + 0.1, 0.05, BOARD);
  for (const [x, z, a, b] of [[E, N, 0, 1], [W, N, 0, 1], [W, N, 1, 0], [E, N, -1, 0]]) f.block(x - (b ? Math.sign(x - WING) * 0.07 : 0), z - (a ? 0.07 : 0), a, b, 0.14, 0.1, WING_EAVE + 0.1, 0.035, TRIM);
}

const LINK = 5.3; // how far the link's roof reaches from its ridge to its eaves
/** Height of the link's roof, `d` from its ridge. */
const linkTop = (d) => WING_TOP + 0.16 - (Math.abs(d) * (WING_TOP - WING_EAVE)) / LINK;

/** The link's two slopes: each runs until it meets the roof of the wing, and on the other side the church's roof and, below its eaves, the wall. */
function linkRoof(f, mid, eaves) {
  const wingEdge = WING + 6.05, wall = -6.6, y = WING_TOP + 0.16, into = RIDGE - (TOP - WING_TOP) / STEEP;
  const join = slope(wall) + 0.16, at = ((y - join) * LINK) / (WING_TOP - WING_EAVE); // where the church's eaves come out of the link's slope
  for (const s of [-1, 1]) {
    const v = mid + s * LINK;
    f.quad(TILE, [WING, y, mid], [into, y, mid], [wall, join, mid + s * at], [wingEdge, eaves, v], [0, 1, 0]);
    f.tri(TILE, [wall, join, mid + s * at], [wall, eaves, v], [wingEdge, eaves, v], [0, 1, 0]);
    f.quad(SHEET, [wingEdge, eaves, v], [wall, eaves, v], [wall, eaves - 0.16, v], [wingEdge, eaves - 0.16, v], [0, 0, s]);
    f.quad(TRIM, [wingEdge, eaves - 0.16, v], [wall, eaves - 0.16, v], [wall, eaves - 0.16, v - s * 0.35], [wingEdge, eaves - 0.16, v - s * 0.35], [0, -1, 0]);
  }
}
