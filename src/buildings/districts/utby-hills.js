// Utby on its hills, x 5000 to 5560, z -4010 to -3330 (T56): what the villas and rows of pipeline/far/utby-hills-houses.json look like. The villas of other kinds get their roof in western-villas.js, their paint in utby.js.
// Most are the city's own small houses, built from 1937 on after a few drawings. The city's guide for them, "Bräcke, Sävenäs & Utby, råd för framtida utveckling i egnahemsområden" (2021), has a map of the types and drawings of all four sides:
// docs/reference/utby-hills.md says what is off them and what is a guess.
import { signedArea } from '../shapes.js';
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { FRANTORP, frantorpHome } from './eastern-estates.js';
import { longest } from './home-doors.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const AREA = [5000, -4010, 5560, -3330]; // x0, z0, x1, z1, m
const TRIM = '#eceae3', PLINTH = '#b3aea4';
const pane = (win, u, w, y) => ({ win, u, w, y }), turned = ([x, y], by) => [x * Math.cos(by) - y * Math.sin(by), x * Math.sin(by) + y * Math.cos(by)].map((v) => +v.toFixed(3));
const wooden = (wall, more) => ({ style: WOOD, walls: [wall], gable: wall, sober: 1, stack: 0, ...more });

/**
 * One storey of upright boards on a cellar that stands a metre out of the ground, windows of two lights without bars; the door is in a long wall, half a floor down, under a flat canopy; one low window up in each gable.
 * `to`: where the door looks, [east, north].
 */
const HALL = [1.75, 3], CELLAR = [0.4, 0.8], LONG = 10.6, SHORT = 8.2; // m: the windows of the storey and of the cellar, and the most frequent size of these houses with what was built on to them
function cottage(wall, to) {
  const foot = (w) => ({ board: PLINTH, u: 0, w, y: [-1, 1.05] }), cellar = (...at) => at.map((u) => pane(1, u, 0.8, CELLAR));
  const front = [foot(LONG), { door: '#7a5238', u: 5, w: 0.95, glass: 1 }, { box: TRIM, roof: '#a9aeb0', u: 6.15, w: 0.1, h: 2.45, deep: 0.8, canopy: 1.4 }, pane(2, 1.5, 1.3, HALL), pane(2, 7.7, 1.3, HALL), ...cellar(1.7, 3.4, 7.9)];
  const garden = [foot(LONG), pane(2, 1.6, 1.4, HALL), pane(2, 4.6, 1.4, HALL), pane(2, 7.6, 1.4, HALL), ...cellar(2, 7.9)];
  const end = [foot(SHORT), pane(2, 1.4, 1.3, HALL), pane(2, 5.4, 1.3, HALL), pane(1, 3.75, 0.7, [4.2, 4.65]), ...cellar(1.7)];
  const side = (by, unit, parts) => ({ to: turned(to, by), unit, parts });
  return wooden(wall, { blind: 1, pitch: 0.55, chimneys: [{ at: [0.42], off: 0.15, size: [0.45, 0.4], up: 0.8, col: '#7d5a4d' }], terrace: { unit: LONG, white: TRIM, alike: 1, fronts: [side(0, LONG, front), side(Math.PI, LONG, garden), side(Math.PI / 2, SHORT, end), side(-Math.PI / 2, SHORT, end)] } });
}
// Light colours, as the guide says and an aerial view of the valley shows: about four in five white or cream. Which house has which is a guess
const PAINTS = ['#eae7de', '#e6e0cc', '#e9e2c9', '#e3e2dd', '#eae7de', '#e2cf95', '#ebe6d8', '#cfd6cf', '#eae7de', '#a9bccb', '#e9e2c9', '#b9bcb8'], WAYS = 8;
const LOOKS = {};
for (let way = 0; way < WAYS; way++) PAINTS.forEach((wall, i) => { LOOKS[`utbyHillCottage${way}x${i}`] = cottage(wall, turned([1, 0], (way * 2 * Math.PI) / WAYS)); });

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

/** Fjällbohemmet, 1939, a home for the poor and now flats: smooth render in pale yellow or grey-green, tall windows in white frames, dormers of sheet. The colours are off a photo in the city's programme for Fjällbo Park (2010); which house has which is a guess. */
const home = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.55, boxes: { col: '#d9d9d3', every: 7, sill: 0.5 }, balcony: { cols: ['#d9d9d3'], every: 3, from: 1, min: 14, to: [1, 0] }, ...more });
const YELLOW = '#e3d9ae', GREEN = '#b3bcae';

// Middle of each house (x east, z south, metres) and its look
const { LOOKS: OWN, named: HOUSES } = nameLooks('utbyHill', [
  [5519.2, -3960.9, home(YELLOW)], [5530.1, -3913.3, home(GREEN)], [5528.4, -3875.5, home(YELLOW)], [5537.6, -3844.2, home(YELLOW)], [5548.6, -3795.5, home(YELLOW)], [5548.5, -4008.2, home(GREEN, { boxes: 0 })],
  // The house with shops on the ground floor at the roundabout, and the long one by Fjällbo's lane under orange tiles and solar panels: the walls are a guess
  [5490.4, -3414.9, { style: LAMELLA, walls: ['#d9cdb0'], roof: 'gabled', pitch: 0.3 }], [5352.4, -3795.8, { style: LAMELLA, walls: ['#e2ddcf'], roof: 'hipped', pitch: 0.5 }],
  // The church: a low flat house, its hall higher than the rest, and a bell tower in the west
  [5152.6, -3583.9, { style: MODERN, walls: ['#c7a98b'], brick: 1, roof: 'flat', felt: '#4b5358', noPlant: 1, cap: '#d8d8d2', works: [
    { at: [5131.9, -3578.4, 5164.1, -3590.7, 5167.8, -3580.2, 5135.6, -3567.7], skin: 'slate', walls: 3.2 }, { at: [5128, -3581.6, 5131.4, -3582.8, 5132.5, -3579.6, 5129.1, -3578.4], skin: 'pale', walls: 12 }] }],
  // The preschool under red sheet
  [5306.9, -3415.4, { style: WOOD, walls: ['#d8c9a4'], roof: 'gabled', tiles: 1, sheet: '#a5574f', pitch: 0.3, plain: 1 }],
]);
Object.assign(LOOKS, OWN);
export { HOUSES, LOOKS };

const VILLA = [60, 135], EAVES = [32, 42]; // m2 and dm: what such a cottage has, with what was built on to it

/** The look of a cottage: its door is in the long wall under the eaves, away from the nearest thing that was built on to the house, or by lot. */
function cottageLook(b, x, z, extras) {
  const [ux, uy] = longest(b.r[0]), across = b.words.startsWith('V'), out = across ? [ux, uy] : [-uy, ux];
  const lean = extras.reduce((sum, [ex, ez]) => { const d = Math.hypot(ex - x, ez - z); return d < 9 ? sum + (ex - x) * out[0] - (ez - z) * out[1] : sum; }, 0), s = lean > 1 || (lean > -1 && Math.round(x + z) % 2) ? -1 : 1;
  const way = (Math.round((Math.atan2(out[1] * s, out[0] * s) / (2 * Math.PI)) * WAYS) + WAYS) % WAYS;
  return `utbyHillCottage${way}x${Math.abs(Math.round(x * 7 - z * 13)) % PAINTS.length}`;
}

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  const here = buildings.map((b) => [b, ...boxMiddle(b.r[0])]).filter(([, x, z]) => x > AREA[0] && x < AREA[2] && z > AREA[1] && z < AREA[3]), extras = here.filter(([b]) => b.c === 'annexe').map(([, x, z]) => [x, z]);
  for (const [b, x, z] of here) {
    if (b.look || b.words === undefined) continue;
    const pick = Math.abs(Math.round(x / 7 + z / 5)), area = Math.abs(signedArea(b.r[0])) / 100;
    if (b.n && (b.d === LANES.West || b.d === LANES.East)) { b.look = `utbyHillRow${b.d === LANES.West ? 'West' : 'East'}${b.n}x${pick % FRANTORP.length}`; b.h = Math.max(b.h, LEAST); }
    else if (b.n) b.look = `utbyHillLow${b.d}`;
    else if (b.c === 'detached' && b.words !== 'flat' && !b.words.includes('W') && area > VILLA[0] && area < VILLA[1] && b.h >= EAVES[0] && b.h <= EAVES[1]) {
      b.look = cottageLook(b, x, z, extras);
      Object.assign(b, { rs: 'gabled', gables: b.words, attic: 0 });
    } else continue;
    found++;
  }
  return found;
}
