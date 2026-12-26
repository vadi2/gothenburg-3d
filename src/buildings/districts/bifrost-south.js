// The south of Bifrost and what lies round it in Mölndal, x 1000 to 2000 and z 5120 to 5730: the red brick blocks of 1958 to 1961 west of Jungfruplatsen, and Lindhaga, the terraces of 1973 and 1974.
// The yellow blocks have the looks of bifrost.js. Which house has which look stands with the houses, in pipeline/far/bifrost-south-houses.json and jungfruplatsen-houses.json.
// What is known and what is a guess: docs/reference/bifrost-south.md.
import { LAMELLA, PLAIN } from '../styles.js';

const RED = '#7f584b', DARK_RED = '#735049', WHITE = '#e4e2da', EDGE = '#3a3532', YELLOW = '#ae9b70';
const PALE = ['#cdc6b4', '#c3b596'], BOARDS = '#5a4334'; // Lindhaga's brick and stained boards
const WEST = [-1.08, 0.085], EAST = [1.08, -0.085]; // as in bifrost.js: the walls to the south-west and north-west, and the others
/** Three floors of red brick over a cellar with windows, a gabled roof. */
const block = (more) => ({
  style: LAMELLA, walls: [RED], brick: 1, roof: 'gabled', pitch: 0.34, eaves: 0.45, soffit: EDGE, stack: 0, plain: 1, grounded: 1, foot: [1.1, '#cfcabd', 0, 1], ...more,
});
const balconies = (col, pairs) => ({ cols: [col], every: 1, from: 0, pairs, min: 14, to: WEST });
/** One floor of brick under a flat roof with a broad edge: shops, laundries, stores. */
const low = (wall, board, more) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'flat', cap: EDGE, board, plain: 1, noPlant: 1, ...more });
const garages = (wall) => ({ style: PLAIN, walls: [wall], roof: 'flat', cap: '#3f4143', noPlant: 1 });

export const LOOKS = {
  // Bågskytten: deep balconies in white frames, white panels beside them, black tiles
  jungBow: block({ balcony: balconies(WHITE, 16), fields: { col: WHITE, pairs: 16, to: WEST } }),
  // Vattumannen: large balconies in pale grey-green, put up by the co-operative
  jungWater: block({ balcony: balconies('#b9c6bb', 15) }),
  // Oxen: smooth to the street with upright fields of yellow render at the stairs, white balconies
  jungOx: block({ balcony: balconies(WHITE, 16), wells: { col: '#c9b679', every: 16 } }),
  // Vågen: fields of grey render, light blue panels under the windows
  jungScales: block({ fields: { col: '#a9abab', pairs: 16, to: WEST }, bands: { col: '#a9c0cc', from: 0.05, to: 0.28, smooth: 1, side: EAST, fronts: 1 }, balcony: balconies('#d8dad8', 16) }),
  // Skorpionen: brick more violet, a white socle
  jungScorpion: block({ walls: [DARK_RED], foot: [1.1, WHITE, 0, 1], balcony: balconies('#dcdad2', 14.5) }),
  // Jungfruplatsen: shops in the ground floor, dark brown glazed tiles
  jungSquare: block({ foot: [3, '#3c3a3a', 0], balcony: balconies(WHITE, 16) }),
  jungShops: low(DARK_RED, 0.6),
  jungLow: low(RED, 0.4),
  jungGarages: garages(RED),
  // The tall house at the foot of Västerberget, eleven floors
  bifTall: { style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'flat', cap: EDGE, stack: 0, plain: 1, balcony: { cols: [WHITE], every: 3, from: 0, to: WEST } },
  bifLaundry: low(YELLOW, 0.5, { stack: 0 }),
  bifCare: { style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'hipped', felt: '#4b4c4d', pitch: 0.2, eaves: 0.5, plain: 1, stack: 0 },
  // Lindhaga. Pale brick and stained boards, as such homes were built in those years: a guess
  lindRow: { style: LAMELLA, walls: PALE, brick: 1, roof: 'gabled', pitch: 0.36, eaves: 0.4, stack: 0, plain: 1, grounded: 1, tip: BOARDS, bands: { col: BOARDS, from: 0.24, to: 0.8, smooth: 1, fronts: 1 } },
  lindHome: { style: LAMELLA, villa: 1, walls: PALE, brick: 1, roof: 'gabled', pitch: 0.55, eaves: 0.45, plain: 1, tip: BOARDS },
  lindShed: { style: PLAIN, walls: [BOARDS], roof: 'flat', cap: '#3f3a36' },
  lindGarages: garages(BOARDS),
};

/** The houses name their looks themselves. */
export const settle = () => 0;
