// Ways of the map above the ground that get no deck, no gateway below them and no people: footbridges inside a house, where nobody rides, and the stair
// towers of Hisingsbron, which have floors of their own (hisingsbron-stairs.js).
import { isLisebergBridge } from '../landmarks/liseberg-bridge-plan.js';
import { isTowerStair } from './hisingsbron-stairs.js';

// Danmarksterminalen: the way of the ferry's passengers, one floor up, from Stenabron to the bridges west and east of the house. x0, z0, x1, z1.
const UPSTAIRS = [[-1300, 630, -1205, 680]];
export const DOOR = 4.7; // m above the ground: the least that a bridge ends at a door to it, as high as the bridges there that cross a street close by
export const LEVEL = 45; // m along the bridge from there that it keeps that height: cars drive in the yard below
// Where those doors are: the middle of each on the wall, and a point 1 m further along the wall; outdoors is on the left, seen from the first to the second.
export const DOORS = [[-1296.1, 662.5, -1296.29, 661.52], [-1253.4, 678.05, -1254.38, 678.25], [-1212.7, 636, -1211.72, 635.81]];
const HALF = 0.95, TALL = 2.35, OUT = 0.14, POST = 0.05, ROOF = [1.5, 1.1, 0.14]; // m: half a door, its height, how far its glass stands before the wall, half a post; the canopy: half its width, depth, thickness

const inBox = (p, [x0, z0, x1, z1]) => { for (let i = 0; i < p.length; i += 2) if (p[i] < x0 * 10 || p[i] > x1 * 10 || -p[i + 1] < z0 * 10 || -p[i + 1] > z1 * 10) return false; return true; };
/** Is this street the way through a house that has bridges at its doors? */
export const isUpstairs = (s) => s.t === 'road' && s.c === 'footway' && s.lv > 0 && !s.br && UPSTAIRS.some((box) => inBox(s.p, box));
/** Does this street run inside a house, a glass tube or one of Hisingsbron's stair towers, above the ground? */
export const isIndoors = (s) => isLisebergBridge(s) || isUpstairs(s) || isTowerStair(s);

/** Place s metres along the wall from the middle of a door and o metres out from it. */
const from = ([x, z, x1, z1]) => (s, o) => [x + (x1 - x) * s + (z1 - z) * o, z + (z1 - z) * s - (x1 - x) * o];
/** Is there such a door at x, z? */
export const atDoor = (x, z) => DOORS.some((d) => Math.hypot(x - d[0], z - d[1]) < 1.5);
/** What stops a bike at each door, as wide as the bridge: the houses themselves let whoever rides on a deck through.
 * It begins a little inside the wall: the ways of the map end on it, and a way with something solid on it gets no people. */
export const doorBlocks = () => DOORS.map((d) => [[-1.8, -0.1], [1.8, -0.1], [1.8, -2.5], [-1.8, -2.5]].flatMap(([s, o]) => from(d)(s, o)));

/** Glazed double doors under a small canopy where those bridges meet the house. deckAt(x, z): the deck there, { y }. */
export function drawDoors(structure, deckAt) {
  for (const door of DOORS) {
    const at = from(door), [ox, oz] = at(0, 0.6), y = deckAt(ox, oz, DOOR + 1)?.y;
    if (y === undefined) continue;
    const beam = (s, a, t, b, colour) => { const [px, pz] = at(s, OUT), [qx, qz] = at(t, OUT); structure.beam([px, y + a, pz], [qx, y + b, qz], POST, POST, colour); };
    const [a, b] = [at(-HALF, OUT), at(HALF, OUT)];
    structure.quad(b[0], y, b[1], a[0], y, a[1], a[0], y + TALL, a[1], b[0], y + TALL, b[1], 'pane');
    for (const s of [-HALF, 0, HALF]) beam(s, 0, s, TALL, 'alu');
    for (const h of [0.1, TALL]) beam(-HALF, h, HALF, h, 'alu');
    const [half, deep, thick] = ROOF, c = [at(-half, 0), at(half, 0), at(half, deep), at(-half, deep)], low = y + TALL + POST, top = low + thick;
    structure.quad(...c.flatMap(([cx, cz]) => [cx, top, cz]), 'alu');
    structure.quad(...c.toReversed().flatMap(([cx, cz]) => [cx, low, cz]), 'alu');
    for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) structure.quad(c[i][0], low, c[i][1], c[j][0], low, c[j][1], c[j][0], top, c[j][1], c[i][0], top, c[i][1], 'alu');
  }
}
