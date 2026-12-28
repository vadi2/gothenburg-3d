// Utby on its hills, and the villas of Utbynäs and northern Utby beside it, x 5000 to 6000, z -4600 to -3330 (T56): what the villas and rows of pipeline/far/utby-hills-, utbynas- and utby-north-houses.json look like. The villas of other kinds get their roof in western-villas.js, their paint in utby.js.
// Most are the city's own small houses, built from 1937 on after a few drawings. The city's guide for them, "Bräcke, Sävenäs & Utby, råd för framtida utveckling i egnahemsområden" (2021), has a map of the types and drawings of all four sides:
// docs/reference/utby-hills.md says what is off them and what is a guess.
import { pointInRing } from '../../core/geo.js';
import { signedArea } from '../shapes.js';
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { FRANTORP, frantorpHome } from './eastern-estates.js';
import { longest } from './home-doors.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';
import { dressRoofs } from './utby-tops.js';

const AREA = [5000, -4600, 6000, -3330]; // x0, z0, x1, z1, m: Utbynäs and the northern edge too, what utbynas.js and utby-north.js leave
const TRIM = '#eceae3', PLINTH = '#b3aea4';
const pane = (win, u, w, y) => ({ win, u, w, y }), turned = ([x, y], by) => [x * Math.cos(by) - y * Math.sin(by), x * Math.sin(by) + y * Math.cos(by)].map((v) => +v.toFixed(3));
const wooden = (wall, more) => ({ style: WOOD, walls: [wall], gable: wall, sober: 1, stack: 0, ...more });

/**
 * One storey of upright boards on a cellar that stands a metre out of the ground, windows of two lights without bars; the door is in a wall under the eaves, half a floor down, under a flat canopy; one low window up in each gable.
 * `to`: where the door looks, [east, north]; `long`, `back`: the wall with the door and the one to the garden, m; `at`: where in its wall the door is; End: in the gable to its left instead, for a house that is built on to under both eaves.
 */
const HALL = [1.75, 3], CELLAR = [0.4, 0.8], SHORT = 8.2, WALLS = { Long: [10.6, 10.6], Short: [8, 8], Uneven: [10.6, 8] }, DOORS = ['Mid', 'Left', 'Right', 'End']; // m: the windows of the storey and of the cellar, and what the walls of these houses measure most often, that with the door and the one to the garden
const doorAt = (at, long) => ({ Mid: long / 2 - 0.3, Left: 0.5, Right: long - 1.8, End: 3.4 })[at]; // m from the left end of the wall
// Light colours, as the guide says and an aerial view of the valley shows: two in three white or cream. Which house has which is a guess
const PAINTS = ['#eae7de', '#e6e0cc', '#e9e2c9', '#e3e2dd', '#eae7de', '#e2cf95', '#ebe6d8', '#cfd6cf', '#eae7de', '#a9bccb', '#e9e2c9', '#b9bcb8'], WAYS = 8;
function cottageFronts(to, [long, back], at) {
  const foot = (w) => ({ board: PLINTH, u: 0, w, y: [-1, 1.05] }), cellar = (...us) => us.map((u) => pane(1, u, 0.8, CELLAR)), door = doorAt(at, long);
  const entry = [{ door: '#7a5238', u: door, w: 0.95, glass: 1 }, { box: TRIM, roof: '#a9aeb0', u: door + 1.15, w: 0.1, h: 2.45, deep: 0.8, canopy: 1.4 }];
  const garden = (wide) => [foot(wide), ...(wide > 9 ? [1.6, 4.6, 7.6] : [1.2, 5.2]).map((u) => pane(2, u, 1.4, HALL)), ...cellar(1.6, wide - 2.7)];
  const end = [foot(SHORT), pane(2, 1.4, 1.3, HALL), pane(2, 5.4, 1.3, HALL), pane(1, 3.75, 0.7, [4.2, 4.65]), ...cellar(1.7)];
  const two = { Mid: [long / 2 - 3.8, long - 2.6], Left: [long / 2 - 1.2, long - 2.6], Right: [1.2, long / 2 - 0.4] }[at];
  const front = two ? [foot(long), ...entry, ...two.map((u) => pane(2, u, 1.3, HALL)), ...cellar(...two.map((u) => u + 0.2))] : garden(long);
  const side = (by, unit, parts) => ({ to: turned(to, by), unit, parts });
  return { unit: long, white: TRIM, alike: 1, fronts: [side(0, long, front), side(Math.PI, back, garden(back)), side(-Math.PI / 2, SHORT, end), side(Math.PI / 2, SHORT, two ? end : [...end, ...entry])] };
}
const LOOKS = {}, CHIMNEY = [{ at: [0.42], off: 0.15, size: [0.45, 0.4], up: 0.8, col: '#7d5a4d' }];
for (let way = 0; way < WAYS; way++) for (const [size, walls] of Object.entries(WALLS)) for (const at of DOORS) {
  const terrace = cottageFronts(turned([1, 0], (way * 2 * Math.PI) / WAYS), walls, at);
  PAINTS.forEach((wall, i) => { LOOKS[`utbyHillCottage${way}${size}${at}${i}`] = wooden(wall, { blind: 1, pitch: 0.55, chimneys: CHIMNEY, terrace }); });
}

/** The rows of 1936 on Lemmingsgatan and the lanes round it, of the same drawing as those of Fräntorp: a home every 7.7 to 9.4 m. The doors look east, over the lane. */
const LANES = { West: -17, East: 15 }, WIDER = { 4: 0.7, 3: 1.2, 2: 2 }; // degrees from east over north; m, by how many homes the row has
for (const [side, turn] of Object.entries(LANES)) for (const [n, more] of Object.entries(WIDER)) FRANTORP.forEach((wall, i) => { LOOKS[`utbyHillRow${side}${n}x${i}`] = frantorpHome(wall, more, turned([1, 0], (turn * Math.PI) / 180)); });
const LEAST = 58; // dm: the eaves of such a row; two of them were measured at 5.3 and 5.4 m

/** The later rows, one storey under a dark roof: a door and two windows to the lane, wide windows to the garden. Off the photo from above are only their roofs, chimneys and gardens. `to`: where the doors look, degrees. */
function lowHome(to, wall, sheet) {
  const way = turned([1, 0], (to * Math.PI) / 180), y = [1, 2.15];
  const lane = [{ door: '#5b4a3c', u: 0.7, w: 0.95 }, pane(1, 1.9, 0.5, [0.5, 2.15]), pane(2, 3.4, 1.3, y), pane(2, 5.7, 1.3, y)], garden = [{ door: TRIM, u: 0.8, w: 0.9, glass: 1 }, pane(3, 1.8, 2.4, [0.7, 2.15]), pane(2, 5.4, 1.5, y)];
  return { style: LAMELLA, walls: [wall], gable: wall, brick: 1, blind: 1, roof: 'gabled', pitch: 0.28, felt: '#42494e', stack: 0, ...sheet, ridge: [-way[1], way[0]], chimneys: [{ at: [0.12, 0.7], off: 0.1, size: [0.4, 0.3], up: 0.7, col: '#b9bcba' }], terrace: { unit: 8.1, white: TRIM, fronts: [{ to: way, parts: lane }, { to: [-way[0], -way[1]], parts: garden }] } };
}
const LOW = { 105: 0, 122: 1, 52: 2 }, BRICKS = ['#c9b796', '#d3c9b2', '#b98f72']; // which way the doors look, and the bricks: a guess
for (const to in LOW) LOOKS[`utbyHillLow${to}`] = lowHome(+to, BRICKS[LOW[to]]);
LOOKS['utbyHillLow-135'] = lowHome(-135, '#dcd8cc', { sheet: '#65727b', felt: undefined, tiles: 1 });

/** Fjällbohemmet, 1939, a home for the poor and now flats: smooth render in pale yellow or grey-green, tall windows in white frames; the dormers are in utby-tops.js. The colours are off a photo in the city's programme for Fjällbo Park (2010); which house has which is a guess. */
export const fjallboHome = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.55, steep: 1, balcony: { cols: ['#d9d9d3'], every: 3, from: 1, min: 14, to: [1, 0] }, ...more });
export const YELLOW = '#e3d9ae', GREEN = '#b3bcae';

// Middle of each house (x east, z south, metres) and its look
/** A porch before two homes of a row on Lemmingsgatan's lanes: a door for each, and windows between. That it is shared is seen from above, what its front looks like is a guess. */
const PORCH = wooden(FRANTORP[0], { blind: 1, terrace: { unit: 12, white: TRIM, fronts: [{ to: turned([1, 0], (LANES.East * Math.PI) / 180), parts: [{ door: '#7a5238', u: 1.6, w: 0.95, glass: 1 }, pane(2, 3.6, 1.6, [1.2, 2.3]), pane(2, 6.8, 1.6, [1.2, 2.3]), { door: '#7a5238', u: 9.6, w: 0.95, glass: 1 }] }] } });

const PRESCHOOL = { style: WOOD, walls: ['#d8c9a4'], roof: 'gabled', tiles: 1, sheet: '#a5574f', pitch: 0.3, plain: 1 };
const { LOOKS: OWN, named: HOUSES } = nameLooks('utbyHill', [
  [5520.85, -3479.25, PORCH],
  [5519.2, -3960.9, fjallboHome(YELLOW)], [5530.1, -3913.3, fjallboHome(GREEN)], [5528.4, -3875.5, fjallboHome(YELLOW)], [5537.6, -3844.2, fjallboHome(YELLOW)], [5545.9, -3805.8, fjallboHome(YELLOW)], [5551.4, -3785.1, fjallboHome(YELLOW)], [5548.5, -4008.2, fjallboHome(GREEN)],
  // The house with shops on the ground floor at the roundabout, and the long one by Fjällbo's lane under orange tiles and solar panels: the walls are a guess
  [5490.4, -3414.9, { style: LAMELLA, walls: ['#d9cdb0'], roof: 'gabled', pitch: 0.3 }], [5352.4, -3795.8, { style: LAMELLA, walls: ['#e2ddcf'], roof: 'hipped', pitch: 0.5 }],
  // The church: a low flat house, its hall higher than the rest, and a bell tower in the west
  [5152.6, -3583.9, { style: MODERN, walls: ['#c7a98b'], brick: 1, roof: 'flat', felt: '#4b5358', noPlant: 1, cap: '#d8d8d2', works: [
    { at: [5131.9, -3578.4, 5164.1, -3590.7, 5167.8, -3580.2, 5135.6, -3567.7], skin: 'slate', walls: 3.2 }, { at: [5128, -3581.6, 5131.4, -3582.8, 5132.5, -3579.6, 5129.1, -3578.4], skin: 'pale', walls: 12 }] }],
  // The preschool under red sheet, two wings with a ridge that turns and a third that ends against them
  [5312.6, -3415.4, { ...PRESCHOOL, turn: [[5321.2, 3399.6], [5308.1, 3410.8], [5317.2, 3434.3], 7.76] }], [5296.4, -3419.3, { ...PRESCHOOL, ridge: [0.75, -0.66] }],
]);
Object.assign(LOOKS, OWN);
export { HOUSES, LOOKS };

const ROW = 30; // m: so far over the edge a home can be whose row has its middle in the area
const VILLA = [60, 135], EAVES = [32, 42]; // m2 and dm: what such a cottage has, with what was built on to it

const LEAST_PART = 0.8, FREE = [0.3, 0.7, 1.1]; // of its unit: a shorter wall stays bare, see terrace.js; m before a door: nothing may stand there

/** The look of a cottage: its door is under the eaves, where nothing stands in front of it, in the longer of the two walls, or by lot if they are alike. */
function cottageLook(b, x, z, near) {
  const ring = b.r[0], n = ring.length / 2, turn = Math.sign(signedArea(ring)), [ux, uy] = longest(ring), eaves = b.words.startsWith('V') ? [ux, uy] : [-uy, ux], lot = Math.round(x + z) % 2 ? 1 : -1;
  const walls = [], gables = [];
  for (let i = 0; i < n; i++) {
    const [p, q] = turn > 0 ? [i, (i + 1) % n] : [(i + 1) % n, i], [ax, ay] = [ring[p * 2], ring[p * 2 + 1]], dx = ring[q * 2] - ax, dy = ring[q * 2 + 1] - ay, L = Math.hypot(dx, dy), out = [dy / L, -dx / L], on = out[0] * eaves[0] + out[1] * eaves[1];
    (Math.abs(on) > 0.9 ? walls : gables).push({ ax, ay, dx: dx / L, dy: dy / L, L: L / 10, out, side: Math.sign(on) });
  }
  const best = (side) => Math.max(0, ...walls.filter((w) => w.side === side).map((w) => w.L)), shorter = Math.min(best(1), best(-1)), longer = Math.max(best(1), best(-1));
  if (longer > WALLS.Long[0] * 1.45) return null; // two homes to the eye
  const size = shorter >= WALLS.Long[1] * LEAST_PART ? 'Long' : longer > WALLS.Short[0] * 1.45 ? 'Uneven' : 'Short';
  const free = (w, at, unit = WALLS[size][0]) => [0, 0.95].every((more) => FREE.every((far) => {
    const u = (w.L * 10 * (doorAt(at, unit) + more)) / unit, px = w.ax + w.dx * u + w.out[0] * far * 10, py = w.ay + w.dy * u + w.out[1] * far * 10;
    return !near.some((o) => o !== b && pointInRing(px, py, o.r[0]));
  }));
  walls.sort((v, w) => (Math.abs(v.L - w.L) > 1 ? w.L - v.L : (w.side - v.side) * lot));
  let [wall] = walls, at = 'Mid';
  for (const place of DOORS) {
    const w = place === 'End' ? gables.find((o) => o.L >= SHORT * LEAST_PART && free(o, place, SHORT)) : walls.find((o) => o.L >= WALLS[size][0] * LEAST_PART && free(o, place));
    if (w) { wall = place === 'End' ? { ...w, out: turned(w.out, -Math.PI / 2) } : w; at = place; break; }
  }
  const way = (Math.round((Math.atan2(wall.out[1], wall.out[0]) / (2 * Math.PI)) * WAYS) + WAYS) % WAYS;
  return `utbyHillCottage${way}${size}${at}${Math.abs(Math.round(x * 7 - z * 13)) % PAINTS.length}`;
}

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  dressRoofs(buildings);
  const about = (m) => ([, x, z]) => x > AREA[0] - m && x < AREA[2] + m && z > AREA[1] - m && z < AREA[3] + m, inside = about(0);
  const here = buildings.map((b) => [b, ...boxMiddle(b.r[0])]).filter(about(ROW)), near = (x, z) => here.filter(([, x1, z1]) => Math.hypot(x1 - x, z1 - z) < 25).map(([b]) => b);
  for (const [b, x, z] of here) {
    if (b.look || b.words === undefined || (!b.n && !inside([b, x, z]))) continue;
    const pick = Math.abs(Math.round(x / 7 + z / 5)), area = Math.abs(signedArea(b.r[0])) / 100;
    if (b.n && (b.d === LANES.West || b.d === LANES.East)) { b.look = `utbyHillRow${b.d === LANES.West ? 'West' : 'East'}${b.n}x${pick % FRANTORP.length}`; b.h = Math.max(b.h, LEAST); }
    else if (b.n) b.look = `utbyHillLow${b.d}`;
    else if (b.c === 'detached' && b.words !== 'flat' && !b.words.includes('W') && area > VILLA[0] && area < VILLA[1] && b.h >= EAVES[0] && b.h <= EAVES[1]) {
      const look = cottageLook(b, x, z, near(x, z));
      if (!look) continue;
      b.look = look;
      Object.assign(b, { rs: 'gabled', gables: b.words, attic: 0 });
    } else continue;
    found++;
  }
  return found;
}
