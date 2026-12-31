// Between Magasinsgatan, Ekelundsgatan and Kaserntorget, and the north side of Kungsgatan below Otterhällan: the houses round the models of the telegraph house, Hästkvarnen, Sidenvävaren and the English church.
// Materials, floors and years: the national register of buildings and its photos, house by house. Roofs: the city's aerial photo of 2025. Eaves: its base map. What is a guess stands in docs/reference/otterhallan.md.
import { LAMELLA, PLAIN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt } from './settle.js';
import { even } from './drottninggatan.js';
import { wide } from './viktoriagatan.js';

const TIN = '#a35750', COPPER = '#a9cdbf', FRAME = '#e2ddd0', DARK = '#4d5557';
const MAG = [0.96, 0.28], SQUARE = [-0.96, -0.29], UP = [-1, -0.05]; // Magasinsgatan from its west side, Kaserntorget from its east side and Kungshöjdsgatan from its east side
const smooth = (wall, floors, more) => ({ style: LAMELLA, walls: [wall], plain: 1, sober: 2, dormers: 0, hall: floors, noPlant: 1, grounded: 2, overlook: 1, ...more });
const stone = (wall, floors, sheet, more) => ({ style: STONE, walls: [wall], plain: 1, seed: 101, hall: floors, roof: 'hipped', joined: [7.2, 0.45, 3], sheet, dormers: 0, sober: 2, grounded: 2, overlook: 1, ...more });
const panes = (wall, more) => ({ kind: 'grid', wall, every: 2.6, w: 1.9, h: 1.45, bars: 3, frame: DARK, ...more });
const lucarnes = (to, hex, every, more) => ({ kind: 'lucarnes', to, min: 10, hex, every, w: 1.4, h: 1.5, back: 0.6, y: 0.3, deep: 2.6, ...more });
const WHITE = '#d8d5cd', RUST = '#6e554b', SALMON = '#cfa184';
const brown = (cap, deck, more) => smooth(RUST, 7, { brick: 1, roof: 'flat', cap, deck: [deck], art: [panes(RUST, { brick: 1, every: 2.7, w: 1.6, h: 1.5, bars: 2, frame: '#cfcac0' })], ...more });

// The Salvation Army's hall of 1954: three wide windows two floors high in frames of concrete, each behind a white grid.
const hall = [1.4, 10.6, 19.8].flatMap((a) => [[a, a + 7.6, 3.7, 7.9, '#c4bfb2', 0.12], [a + 0.35, a + 7.25, 4, 7.6, '#46525a', 0.05 + 0.09, 1],
  ...Array.from({ length: 12 }, (_, i) => [a + 0.35 + i * 0.6, a + 0.42 + i * 0.6, 4, 7.6, '#e6e6e2', 0.22]), ...Array.from({ length: 11 }, (_, i) => [a + 0.42 + i * 0.6, a + 0.95 + i * 0.6, i % 2 ? 5.1 : 6.3, i % 2 ? 5.17 : 6.37, '#e6e6e2', 0.2])]);

// Kungsgatan 10: its three fronts (to the west end, by the corner, to the east), the last two off a photo from the corner: flat brick, green windows, white strips under the eaves, a round room of sheet on the corner and a small one at either end.
const CASTLE = '#8a6252', GREEN = '#5b6b5c', LONG = [-0.22, -0.98], BEND = [0.22, -0.98], EAST = [1, 0.1], CORNER = [0.84, -0.54];
const COURSES = [[3.3, 0.35, 0.16, '#77736d'], [7.05, 0.22, 0.12, '#6f4a3d'], [18.05, 0.25, 0.14, '#6f4a3d'], [21.9, 0.5, 0.35, '#7c5446']];
const five = (at, w, more) => [5.1, 8.75, 12.4, 16].map((y, i) => ({ y, w, h: 1.95, at, arch: i ? undefined : 0.35, sill: '#55655a', ...more })).concat({ y: 19.9, w, h: 1.75, at, sill: '#55655a', ...more });
const castleFront = (to, L, rows) => [{ kind: 'eavestrips', to, min: L - 0.5, max: L + 0.5, hex: '#d9d5cc', y: 20.82, h: 0.7, w: 0.17, every: 0.42 }, { kind: 'rows', to, min: L - 0.5, max: L + 0.5, wall: CASTLE, brick: 1, foot: 3.3, frame: GREEN, ledges: COURSES, rows }];
const ROOM = { kind: 'roofroom', hex: '#8f4b45', sheet: TIN, frame: '#c9c4b8' }, NINE = even(26.7, 9);
const castle = [...castleFront(CORNER, 2, five([1], 0.95)), ...castleFront(LONG, 26.7, five(NINE, 1.05)), ...castleFront(BEND, 9.2, five([1.7, 4.1, 6.5], 1.05)), ...castleFront(EAST, 13.5, [...five([1.3, 10.9], 0.95).map((r, i) => (i ? r : { ...r, at: [1.3] })), ...five([8.5], 1.9, { bars: 3, arch: undefined })]),
  ...[NINE[2], NINE[5]].flatMap((m) => wide(LONG, 25, 2.2, [7.75, 11.4, 15], { m })),
  { kind: 'roundbay', to: EAST, min: 13, laid: 1, hex: CASTLE, frame: GREEN, stone: '#77736d', sheet: TIN, m: 4.7, w: 3.6, out: 1.1, from: 0, upto: 4, level: (k) => 3.65 + 3.6 * k },
  { kind: 'openings', to: EAST, min: 13, hex: '#b9b5ac', at: [[12.3, 13.46]], h: 13.5 },
  { ...ROOM, to: EAST, min: 13, m: 2.6, back: 3.2, r: 3, up: 2.3, n: 16 }, { ...ROOM, to: EAST, min: 13, m: 12.1, back: 1.5, r: 1.5, up: 1.7 }, { ...ROOM, to: BEND, min: 8, max: 10, m: 0.6, back: 1.5, r: 1.5, up: 1.7 },
  lucarnes(LONG, TIN, 6.6, { min: 25, max: 28, arch: 0.5 }), lucarnes(EAST, TIN, 6.8, { min: 13, max: 14, arch: 0.5, part: [0.4, 0.78] }),
  { kind: 'doorway', to: CORNER, min: 1.9, max: 2.2, hex: '#4a4f50', stone: '#77736d', w: 1.25, h: 2.7 }];

export const LOOKS = {
  // Magasinsgatan and Drottninggatan. The Crown's old storehouse, three floors round a yard under glass; the insurance company's house of 1927; the storehouse of 1838 with the arches of 1882.
  crownStore: stone('#b39f8d', 3, undefined, { tiled: 1, tiles: 1, felt: '#ad7a59', clay: [0.72, 1], joined: [7, 0.5, 3], foot: [3.7, '#c0a591', 0, 0, 1], works: [{ at: [-331.4, 236.3, -316.5, 230.8, -308.6, 258.7, -326.8, 263.9], skin: 'innerRed', walls: 3.7 }, { at: [-328.4, 235.8, -323.4, 260.2, -313.6, 258.2, -318.6, 233.8], skin: 'deepGlass', walls: 4.6, rise: 1.8, hip: 0.2 }], art: [
    { kind: 'eyelids', to: MAG, min: 20, hex: TIN, r: 0.75, at: [3, 7, 11, 15, 19, 23, 27, 31, 35, 38.5] }, { kind: 'eyelids', to: [0.28, -0.96], min: 20, hex: '#b0705f', r: 0.75, at: [5, 9, 13, 17, 21, 25] }] }),
  insurance: smooth('#c4b592', 3, { brick: 1, seed: 48, foot: [4.8, '#8f8a83', 0, 0, 1], roof: 'flat', skirt: [4.4, 2.4, '#aabdb3', 1], sheet: COPPER, noPlant: 1, dormers: 1, works: [{ at: [-288.5, 236.5, -276, 233, -274.5, 239.5, -287, 243], skin: 'glass', walls: 5, rise: 0.3 }], art: [panes('#c4b592', { brick: 1, min: 6, every: 3.3, w: 1.25, h: 2, bars: 2, frame: '#4a4340' }),
    { kind: 'stonearches', min: 6, wall: '#8f8a83', dark: '#6f6b66', frame: '#4a4340', every: 3.3 }, { kind: 'brackets', min: 6, hex: '#77716a', dark: '#6a655f', every: 0.8, h: 0.5 }] }),
  archedStore: stone('#cbbd95', 3, TIN, { foot: [4, '#767c85', 0, 0, 1], art: [{ kind: 'stonearches', min: 6, wall: '#767c85', dark: '#5f656e', frame: '#3b3f44', every: 2.9 }] }),
  // Magasinsgatan 3 of 1937: smooth and white, two to seven floors as the ground climbs, wide windows in dark frames.
  whiteLow: smooth(WHITE, 2, { roof: 'flat', cap: '#6d6a66', deck: ['#8f908e'], art: [panes(WHITE, { every: 2.9 })] }),
  whiteMain: smooth(WHITE, 4, { roof: 'flat', cap: '#6d6a66', deck: ['#7f8384'], art: [panes(WHITE, { every: 2.9, w: 2.1 })] }),
  whiteTall: smooth(WHITE, 6, { roof: 'flat', cap: '#6d6a66', deck: ['#93a0a8'], set: [2.6, 1.6, WHITE], art: [panes(WHITE, { every: 3, w: 1.6 })] }),
  tileCorner: smooth('#c9bda6', 7, { roof: 'hipped', tiles: 1 }),
  ochreMagazine: smooth('#b99c6c', 6, { roof: 'hipped', sheet: '#5c6167' }),
  // The theatre's old house on Kungsgatan, opened up with glass in 1904, and the white house's lower wing.
  theatre: smooth('#cdc3ae', 4, { roof: 'flat', cap: '#8c948f', deck: ['#c2ccc6'], art: [panes('#cdc3ae', { every: 3.3, w: 2.7, h: 2.1, frame: '#5a4a42', to: [-0.28, 0.96] })] }),
  whiteWing: smooth('#dcdad4', 4, { roof: 'flat', cap: '#5e6664', deck: ['#cfd3d1'], art: [panes('#dcdad4', { every: 2.55, w: 1.45, bars: 2 })] }),
  // Kaserntorget: an office of 1940 with bands of windows and its top floor set back, the Salvation Army's yellow brick, a small old house in pink.
  officeBands: smooth('#cfcabd', 4, { roof: 'flat', cap: '#6f7a72', deck: ['#a9c2b4'], set: [2.8, 1.9, '#cfcabd'], art: [panes('#cfcabd', { every: 1.7, w: 1.5, h: 1.5, bars: 1 })] }),
  army: smooth('#b9a468', 3, { brick: 1, roof: 'mansard', sheet: '#8fa79a', art: [{ ...panes('#b9a468', { brick: 1, every: 3.05, w: 1.3, h: 1.45, bars: 2, frame: '#d9d6cc', to: SQUARE }) }, { kind: 'patch', to: SQUARE, min: 20, at: hall }, lucarnes(SQUARE, '#8fa79a', 3.05)] }),
  pinkHouse: { style: LAMELLA, walls: [SALMON], plain: 1, seed: 85, hall: 2, roof: 'gabled', ridge: [-0.28, 0.96], tiles: 1, felt: '#b0603f', dormers: 0, sober: 2, grounded: 2, noPlant: 1, foot: [0.6, '#8d8982', 0, 0, 1], art: [panes(SALMON, { every: 3, w: 1.15, h: 1.4, bars: 2, frame: '#c9c8c0' })] },
  // Kungsgatan's north side: brown-red brick with square windows under a roof full of solar cells, and the brick castle of 1909 on the crest of the hill.
  brownKungsWest: brown('#8c5a55', '#a4605c', { solar: { at: [[-435.6, 427.4, -435.6, 437.4, 4], [-431.5, 429.5, -420, 424, 5.5], [-429.5, 435.7, -417, 429.7, 3.6]] } }),
  brownKungs: brown('#8c5a55', '#a4605c', { solar: { at: [[-416.3, 422.2, -413, 420.6, 5.5], [-414, 428.2, -411, 426.8, 3.6], [-406.5, 417.6, -386, 407.8, 5.5], [-404, 422.8, -384, 413.2, 4]] } }),
  brownKungsEast: brown('#8f9a94', '#b3beb8'),
  kungsCastle: stone(CASTLE, 7, TIN, { brick: 1, seed: 48, joined: undefined, roof: 'flat', skirt: [1.8, 2.4, '#8f5553', 1], shut: 1, foot: [3.3, '#77736d', 0, 0, 1], art: castle }),
  // Hvitfeldtsgatan 13, a Jugend corner of 1903 in smooth plaster, and up Kungshöjdsgatan two houses of the same years in yellow brick with bands of red, the ground floor of rough concrete.
  jugendCorner: stone('#b9a272', 6, TIN, { brick: 1, foot: [4, '#a79c8a', 0, 0, 1], clad: { col: '#d5cbb8', brick: 0, faces: [{ to: [0.36, 0.93] }, { to: [-0.23, 0.97] }] }, art: [{ kind: 'course', to: UP, min: 14, hex: '#8f5140', at: [[7.2, 0.3], [10.6, 0.3], [14, 0.3], [17.4, 0.3]], out: 0.04 },
    lucarnes([-0.23, 0.97], TIN, 3.4), lucarnes([0.36, 0.93], TIN, 3.4)] }),
  ordnanceEast: stone('#b9a272', 5, '#a8654a', { brick: 1, foot: [4, '#a79c8a', 0, 0, 1], art: [{ kind: 'course', to: UP, min: 14, hex: '#8f5140', at: [[7.1, 0.3], [10.4, 0.3], [13.7, 0.3]], out: 0.04 }] }),
  // Hvitfeldtsplatsen: the broker's villa of 1872 in yellow brick, and the city architect's own of 1874 in roughcast with pale quoins.
  brokerVilla: stone('#ab996f', 2, '#4c4f53', { brick: 1, joined: undefined, foot: [1, '#8d877d', 0, 0, 1], art: [{ kind: 'roundbay', to: SQUARE, min: 8, hex: '#c3b99f', frame: FRAME, stone: '#c9c0ab', sheet: '#4c4f53', m: 4.5, w: 3, out: 0.9, from: 0, upto: 2 }] }),
  architectVilla: stone('#b1a28c', 3, '#cdd4d7', { joined: undefined, corners: '#d8d2c4', foot: [2.9, '#b9ae9d', 0, 0, 1] }),
};

// A point inside each house (metres east and north), its look, its height to the eaves; 2: sure.
const HOUSES = [
  [-318, -250, 'crownStore', 10, 2], [-280, -250, 'insurance', 13.4, 2], [-283, -285, 'archedStore', 10.9, 2],
  [-316, -276.3, 'whiteLow', 6.9, 2], [-308, -285, 'whiteMain', 11.9, 2], [-322, -296, 'whiteTall', 18.2, 2], [-317, -320, 'tileCorner', 25.5, 2], [-314, -378, 'ochreMagazine', 19.2, 2],
  [-300, -400, 'theatre', 15.2, 2], [-290, -440, 'whiteWing', 12, 2],
  [-296, -472, 'officeBands', 14.4, 2], [-288, -496, 'army', 11.1, 2], [-285, -514, 'pinkHouse', 6.8, 2],
  [-430, -430, 'brownKungsWest', 23, 2], [-400, -417, 'brownKungs', 21.5, 2], [-374, -400, 'brownKungsEast', 21.4, 2], [-462, -440, 'kungsCastle', 22.6, 2],
  [-380, -545, 'jugendCorner', 20.8, 2], [-380, -588, 'ordnanceEast', 17.6, 2],
  [-315, -607, 'brokerVilla', 9.2, 2], [-286, -600, 'architectVilla', 10.4, 2],
];

// Where their ground floors stand in the game, in metres: level with the street before the door.
export const FLOORS = [ // the middle of each house, and its floor
  [-319.9, 247.2, 4.8], [-316.2, 276.2, 4.9], [-306.5, 291.1, 4.9], [-322.1, 296.4, 7.8], [-314.9, 318.8, 4.2], [-425.4, 429.8, 11.7], [-399.7, 417.8, 9.2], [-381.1, 397.2, 8.4], [-464.9, 435.9, 11.2], [-372.4, 545.0, 12.9], [-379.4, 587.6, 18.8],
];

/** Sets the looks above. Returns how many houses were found. */
export function settle(buildings) {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    const house = houseAt(FLOORS, b.r[0]);
    if (house) Object.assign(b, { floor: house[2], exact: 1 });
  }
  return found;
}
