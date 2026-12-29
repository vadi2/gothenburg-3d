// Eastern Bergsjön, x 5000 to 6000, z -5152 to -4600 (T56): the looks of the rows and the slab blocks in pipeline/far/ostra-bergsjon-houses.json. The villas between them get theirs in western-villas.js.
// docs/reference/ostra-bergsjon.md says what is measured, what is off the city museum's papers, and what is a guess.
import { LAMELLA } from '../styles.js';
import { boxMiddle, houseAt, nameLooks, settleHouses } from './settle.js';
import { east, pane, rowHome } from './utbynas.js';

const AREA = [4995, -5175, 6030, -4600], LOOKS = {}, WHITE = '#e9e7df'; // x0, z0, x1, z1, m

/** The twelve long rows of 1965 and after: one low storey under grey sheet that runs on from home to home, a lane with the doors in the east, a walled garden in the west. The bricks and boards are a guess. */
const BRICKS = ['#d9d3c4', '#c9b796', '#d3c9b2'];
BRICKS.forEach((wall, i) => { LOOKS[`bergsjonLane${i}`] = rowHome(0, 7.1, wall,
  [{ door: '#5b4a3c', u: 0.8, w: 0.95, glass: 1 }, { porch: '#e2e0d8', u: 0.5, w: 1.9, y: 2.45, deep: 0.9 }, { board: '#6b5a4b', u: 2, w: 1.1, y: [0.2, 2.6] }, pane(2, 3.4, 1.2, [1.1, 2.2]), pane(2, 5.2, 1.2, [1.1, 2.2])],
  [{ door: WHITE, u: 0.8, w: 0.95, glass: 1 }, pane(3, 1.9, 2.4, [0.5, 2.3]), { board: '#6b5a4b', u: 4.4, w: 0.5, y: [0.2, 2.6] }, pane(2, 5, 1.6, [0.9, 2.2])],
  { brick: 1, roof: 'flat', felt: '#5b6970', noPlant: 1, ridge: undefined }); });

/**
 * The small houses of two, three and four homes round their yards on the hill: orange or brown tiles between white fire walls. `to`: where the doors look, degrees from east over north.
 * The houses of two homes have a dormer for each, all but two, on the side `dormer`; of the rest most stand back from each other. The walls are a guess: only their white edges show from above.
 */
const YARDS = { [-34]: 0, 135: 135, [-19]: 0, [-20]: 0, 137: 137, [-28]: 152, 170: 0, [-33]: 147, [-41]: 0, [-63]: 117, 159: 0, [-14]: 0, 81: 81, 90: 90, 106: 106, 27: 0, 138: 0, 179: 0 };
for (const [to, dormer] of Object.entries(YARDS)) for (const low of [0, 1]) LOOKS[`bergsjonYard${to}${low ? 'Low' : ''}`] = rowHome(+to, 8, WHITE,
  [{ door: '#7a4a35', u: 1, w: 0.95, glass: 1 }, { porch: '#8f8a80', u: 0.6, w: 2.2, y: 2.5, deep: 1.6 }, pane(1, 3.2, 0.6, [1.2, 2.2]), pane(2, 5, 1.5, [1, 2.2]), ...(low ? [] : [pane(2, 1, 1.3, [3.3, 4.3]), pane(2, 5, 1.5, [3.3, 4.3])])],
  [{ door: WHITE, u: 1, w: 0.95, glass: 1 }, pane(3, 2.2, 2.6, [0.6, 2.2]), pane(2, 5.6, 1.4, [0.9, 2.2]), ...(low ? [] : [pane(2, 1.2, 1.4, [3.3, 4.3]), pane(2, 5, 1.4, [3.3, 4.3])])],
  { pitch: 0.62, stack: 0, ...(dormer && { boxes: { col: '#9a5a42', bay: 8, sill: 0.4, wide: 2, to: east(dormer) } }) });
const TWO_STOREYS = 43; // dm, eaves from which there is room for windows upstairs

/** The slab blocks: three storeys on the northern slope, five along the road past the school, most in two parts that stand a little back from each other. Colours and balconies are a guess. */
const slab = (wall, bands) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.14, tiles: 1, sheet: '#6d7a80', stack: 0, balcony: { cols: [bands], every: 2, from: 1, min: 30, to: [1, 0] } });
const { LOOKS: OWN, named: HOUSES } = nameLooks('bergsjonSlab', [
  [5924.9, -5082.2, slab('#ddd6c6', '#c58a4a')], [5849.6, -4991.6, slab('#ddd6c6', '#c58a4a')], [5886.6, -5014.9, slab('#ddd6c6', '#c58a4a')],
  [5815.6, -4921.2, slab('#e3e0d6', '#7d98a6')], [5865.4, -4852.1, slab('#e3e0d6', '#7d98a6')], [5909.2, -4827.7, slab('#e3e0d6', '#7d98a6')],
]);
/** The school south of the schoolyard: a flat white house whose lower wing has two storeys, and a brick one under gables. Their shadows on the photo of 2025 give the heights and slopes; what the walls are is a guess. */
const flat = { style: LAMELLA, walls: ['#dcd8cc'], roof: 'flat', felt: '#5d6a73', cap: '#c9c9c4', noPlant: 1, stack: 0 };
/** The west wing: rows of solar panels on two levels. Each: from x, z to x, z along its middle, and how wide. */
const west = { ...flat, felt: '#6f8592', solar: { at: [[5961.7, -4929.2, 5961.7, -4925.5, 2.8], [5961.3, -4925.5, 5962.4, -4907.8, 3.8], [5962.9, -4906, 5963.4, -4887.8, 2.9], [5967.4, -4925.8, 5967.9, -4908.2, 4.4], [5968.1, -4907.2, 5968.7, -4890.7, 4.5]] } };
const gabled = { style: LAMELLA, walls: ['#9c5a43'], brick: 1, roof: 'gabled', pitch: 0.6, tiles: 1, felt: '#565d63', stack: 0, lights: 0 };
const { LOOKS: SCHOOL, named: WINGS } = nameLooks('bergsjonSchool', [[5965.8, -4905.8, west], [5959.9, -4862.3, flat], [5974.5, -4851.4, flat], [5958.1, -4799.4, gabled], [5961.1, -4777.9, gabled], [5974.1, -4788.9, gabled], [5977.9, -4801.5, gabled]]);
HOUSES.push(...WINGS);
/** Their ground floors, m above the sea: x, z of the middle of the wing. */
export const FLOORS = [[5959.9, -4862.3, 88.2], [5974.5, -4851.4, 85.2], [5958.1, -4799.4, 85.6], [5961.1, -4777.9, 84.2], [5974.1, -4788.9, 84.2], [5977.9, -4801.5, 84.2]];
Object.assign(LOOKS, OWN, SCHOOL);
for (const [to, wide] of [[100, 6.8], [-158, 6.1], [-136, 6.1]]) LOOKS[`bergsjonRow${to}`] = rowHome(to, wide, '#e6e0d2', // the three rows in the south-east under orange tiles: two storeys, balconies over the gardens
  [{ door: '#5b4a3c', u: 0.8, w: 0.95, glass: 1 }, { porch: '#e2e0d8', u: 0.5, w: 1.8, y: 2.5, deep: 1 }, pane(2, 3.8, 1.5, [1, 2.2]), pane(2, 0.8, 1.3, [3.6, 4.7]), pane(2, 4, 1.3, [3.6, 4.7])],
  [{ door: WHITE, u: 0.8, w: 0.95, glass: 1 }, pane(3, 1.9, 2.5, [0.6, 2.2]), { balcony: WHITE, u: 1, w: 3.6, y: 2.7, deep: 1.3 }, pane(3, 1.2, 2.2, [2.9, 4.7]), pane(2, 4.6, 1.4, [3.6, 4.7])], { pitch: 0.3 });
export { HOUSES, LOOKS };

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    const wing = houseAt(FLOORS, b.r[0]);
    if (wing) { b.floor = wing[2]; b.exact = 1; }
    if (!b.n || b.look) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x < AREA[0] || x > AREA[2] || z < AREA[1] || z > AREA[3]) continue;
    if (b.d === 0) b.look = `bergsjonLane${Math.abs(Math.round(x / 18)) % BRICKS.length}`;
    else if (LOOKS[`bergsjonRow${b.d}`]) b.look = `bergsjonRow${b.d}`;
    else if (b.d in YARDS) b.look = `bergsjonYard${b.d}${b.h < TWO_STOREYS ? 'Low' : ''}`;
    else continue;
    found++;
  }
  return found;
}
