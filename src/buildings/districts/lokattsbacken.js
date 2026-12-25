// Hagen west of its school (pipeline/lokattsbacken.json). Lokattsbacken, x -5203 to -4960, z 3240 to 3558: four towers in two pairs, four long blocks of flats, 36 houses like white boxes with their sheds,
// three rows of homes under brown tiles, and four villas. North of it Tigerstigen, down to z 2950: five long blocks whose top storey stands back from one side, and their garages. Outlines and eaves are the city's survey, but for the lower parts between the towers; roofs, balconies and solar panels were read by eye
// off its aerial photo of 2025. The white walls on Lokattsbacken and the cream ones on Tigerstigen show there; the villas' are a guess. docs/reference/hagen.md
import { boxMiddle, houseAt, keepDecks, settleHouses } from './settle.js';
import { settleVillas } from './hagen-west.js';
import { LAMELLA } from '../styles.js';

const WHITE = '#e9e7e0', CREAM = '#dfd3b8', EDGE = '#eceae6', FELT = '#8a8480', TILES = '#c48c72', GRAVEL = '#847b75', SLATE = '#56606a';
const SOUTH = [-0.5, -0.87], WEST = [-0.87, 0.5]; // the ways the blocks face, east and north
const white = (more) => ({ style: LAMELLA, fresh: 1, walls: [WHITE], plain: 1, ...more });
const flat = (deck, more) => white({ roof: 'flat', cap: EDGE, deck: [deck], noPlant: 1, stack: 0, ...more });
const block = (to, more) => white({ plain: 0, roof: 'gabled', pitch: 0.16, pasted: 1, felt: FELT, cap: EDGE, stack: 0, lights: 0, grounded: 2, balcony: { to, cols: [WHITE], every: 2, min: 5 }, ...more });
const tower = (deck, more) => flat(deck, { plain: 0, grounded: 2, board: 0.6, balcony: { to: WEST, cols: [WHITE], every: 2, min: 5 }, ...more });
/** A block with one storey more on part of its roof: `ring` in metres, x east and y north, `h` up to the top of that storey. */
const terraced = (h, ring) => flat(GRAVEL, { plain: 0, grounded: 2, walls: [CREAM], board: 0.5, balcony: { to: WEST, cols: [EDGE], every: 2, min: 5, glazed: 1 }, tower: { ring, h, wall: CREAM, cap: EDGE, deck: GRAVEL, noPlant: 1 } });
/** Homes under a roof whose ridge stands nearer to the way in: the slope to the garden is the longer one. */
const row = ([east, north]) => white({ roof: 'gabled', tiles: 1, felt: TILES, pitch: 0.6, steep: 1, higher: 2.3, eaves: 0.4, falls: [-5150 + east * 9999, -3480 + north * 9999] });

// Tigerstigen's blocks: x, z, the height of the ground floor in the game, m, then h and ring of terraced().
const TERRACED = [
  [-5057.4, 3122.9, 25.5, 14.5, [-5036.2, -3094.4, -5037.0, -3095.9, -5032.6, -3098.4, -5035.1, -3102.8, -5034.7, -3103.8, -5036.0, -3106.1, -5037.1, -3106.2, -5040.4, -3111.8, -5042.4, -3112.5, -5048.3, -3122.8, -5047.7, -3124.2, -5049.9, -3128.2, -5051.0, -3127.5, -5059.1, -3141.5, -5058.3, -3142.9, -5066.3, -3156.9, -5070.7, -3154.3, -5071.5, -3155.8, -5077.3, -3152.4, -5042.1, -3091.0]],
  [-5054.3, 3057.4, 23.0, 11.8, [-5033.1, -3028.7, -5033.8, -3030.2, -5029.4, -3032.7, -5032.0, -3037.2, -5031.5, -3038.2, -5032.7, -3040.4, -5033.9, -3040.6, -5037.1, -3046.1, -5039.3, -3046.8, -5045.2, -3057.2, -5044.5, -3058.5, -5046.7, -3062.6, -5047.8, -3061.9, -5055.9, -3075.9, -5055.2, -3077.4, -5058.7, -3083.4, -5058.1, -3084.6, -5059.4, -3086.9, -5060.5, -3087.0, -5063.0, -3091.3, -5067.5, -3088.7, -5068.4, -3090.1, -5074.2, -3086.8, -5039.0, -3025.3]],
  [-5030.1, 3148.2, 31.6, 17.4, [-5013.1, -3134.6, -5016.2, -3140.1, -5015.4, -3141.4, -5017.7, -3145.3, -5018.8, -3144.7, -5026.9, -3158.7, -5026.1, -3160.0, -5028.4, -3164.0, -5029.6, -3163.3, -5033.1, -3169.5, -5036.7, -3167.4, -5037.6, -3168.8, -5042.4, -3166.1, -5021.6, -3129.8]],
  [-5014.0, 3121.0, 30.6, 17.4, [-5007.4, -3124.9, -5006.3, -3125.5, -5008.3, -3129.0, -5010.1, -3129.5, -5013.0, -3134.5, -5021.5, -3129.7, -5010.4, -3110.1, -5001.8, -3115.0]],
  [-5011.5, 3016.0, 19.5, 14.5, [-5013.4, -3004.1, -5012.8, -3006.2, -5002.4, -3012.1, -5000.6, -3011.6, -4994.7, -3014.8, -4993.7, -3014.3, -4991.4, -3015.6, -4991.4, -3016.8, -4986.9, -3019.4, -4989.5, -3023.7, -4988.1, -3024.6, -4991.6, -3031.0, -4993.3, -3030.1, -4993.5, -3030.6, -5034.4, -3006.4, -5030.7, -3000.0, -5029.3, -3000.9, -5026.7, -2996.4]],
  [-5003.2, 3102.2, 29.0, 17.4, [-4991.5, -3097.0, -4996.8, -3106.2, -4995.6, -3106.9, -4998.0, -3110.9, -4999.4, -3110.9, -5001.8, -3115.0, -5010.3, -3110.1, -5000.0, -3092.1]],
  [-4976.3, 3055.8, 27.5, 14.5, [-4960.3, -3036.5, -4961.1, -3038.0, -4956.7, -3040.5, -4959.2, -3044.9, -4958.8, -3046.0, -4960.0, -3048.2, -4961.2, -3048.3, -4965.1, -3054.5, -4966.5, -3054.6, -4972.5, -3065.0, -4971.8, -3066.3, -4975.2, -3072.6, -4974.7, -3073.7, -4976.0, -3075.9, -4977.1, -3076.0, -4979.6, -3080.5, -4984.4, -3077.7, -4985.2, -3079.1, -4990.8, -3075.9, -4966.3, -3033.0]],
];

export const LOOKS = {
  lokattBlockSouth: block(SOUTH), lokattBlockSouthSun: block(SOUTH, { solar: { parts: [[...SOUTH, 0.1, 0.8, 0.15, 0.8]] } }),
  lokattLongSouth: block(SOUTH, { solar: { parts: [[...SOUTH, 0.03, 0.95, 0.12, 0.85]] } }),
  lokattBlockWest: block(WEST), lokattBlockWestSun: block(WEST, { solar: { parts: [[0.87, -0.5, 0.05, 0.95, 0.1, 0.8]] } }),
  lokattLongWest: block(WEST, { solar: { parts: [[0.87, -0.5, 0.03, 0.42, 0.25, 0.8], [0.87, -0.5, 0.64, 0.96, 0.25, 0.8]] } }),
  lokattTower: tower('#7c716b'),
  lokattTowerWhite: tower('#dcdcd6', { solar: { at: [[-5091.2, 3312, -5084.2, 3316, 8], [-5080.5, 3314.4, -5074.3, 3318, 6], [-5086.5, 3304.8, -5079.5, 3308.8, 2.4], [-5077.2, 3307.5, -5073, 3310, 2.4]] } }),
  lokattBetween: flat('#a3958e', { grounded: 2 }),
  lokattBox: flat(SLATE, { board: 0.3 }), lokattBoxSun: flat(SLATE, { board: 0.3, solar: { at: [[-5103.6, 3429.4, -5099.4, 3431.8, 5], [-5090, 3477.6, -5085.8, 3480, 5]] } }), lokattLow: flat('#525a62', { board: 0.2 }),
  ...Object.fromEntries(TERRACED.map(([, , , h, ring], i) => [`tiger${i}`, terraced(h, ring)])),
  lokattRowSouth: row(SOUTH), lokattRowWest: row(WEST),
};

// [x, z, look, the height of its ground floor in the game, m]: the survey's eaves less the height of the walls.
const BIG = [
  ...TERRACED.map(([x, z, floor], i) => [x, z, `tiger${i}`, floor]),
  [-5105.4, 3261.8, 'lokattBlockSouthSun', 30.3], [-5087.6, 3272.1, 'lokattBlockSouth', 31.4], [-5069.1, 3282.8, 'lokattBlockSouth', 32.5], [-5089.1, 3279.6, 'lokattBetween', 31.4],
  [-5125, 3286.5, 'lokattBlockWest', 26.8], [-5134.1, 3302.3, 'lokattBlockWestSun', 25.1], [-5143, 3317.8, 'lokattBlockWest', 23.4],
  [-5173.9, 3355, 'lokattLongWest', 23.3], [-5181.1, 3409.5, 'lokattLongSouth', 23.2],
  [-5081.6, 3311.3, 'lokattTowerWhite', 32.7], [-5085, 3327.6, 'lokattBetween', 32.6], [-5097.2, 3338.7, 'lokattTower', 32.8],
  [-5116.2, 3369.4, 'lokattTower', 28.7], [-5119.6, 3385.8, 'lokattBetween', 28.6], [-5131.9, 3396.8, 'lokattTower', 29],
  [-5160.2, 3481.5, 'lokattRowSouth', 28.1], [-5144.6, 3500.2, 'lokattRowSouth', 28.6], [-5133.1, 3508.4, 'lokattRowSouth', 28.6], [-5121.9, 3516.8, 'lokattRowSouth', 28.6],
  [-5169.1, 3447.5, 'lokattRowWest', 28.1], [-5171.4, 3454.7, 'lokattRowWest', 28.1], [-5173.9, 3461.8, 'lokattRowWest', 28.1],
];

// [x, z of the middle in metres, the roof in the words of gables.js].
const VILLAS = [[-5187, 3507, 'u@0:3'], [-5170, 3527, ''], [-5148, 3539, 'UD@0:5'], [-5109, 3539, 'UD@1:5'], [-4961, 2963, 'Hip']];
const PANELS = [];

const SUNNY = [[-5101.5, 3430.6], [-5087.8, 3478.9]]; // boxes with solar panels

const within = (x, z) => x < -4960 && (x > -5203 && z > 3240 && z < 3558 || x > -5110 && z > 2950 && z < 3180);

/** Sets looks, floors, roofs and walls. Comes after grimmered.js and before grimmered-annexes.js, which takes every annexe without a look. Returns how many houses it found. */
export function settle(buildings, chance) {
  const homes = settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, within: (x, z) => within(x, z) && z > 3510 });
  let found = settleHouses(buildings, BIG.map(([x, z, look]) => [x, z, look]), LOOKS);
  for (const b of buildings) {
    const r = b.r[0];
    if (r[0] > -49000 || houseAt(VILLAS, r) || !within(...boxMiddle(r))) continue;
    if (LOOKS[b.look]) b.floor = houseAt(BIG, r)[3];
    else if (b.c === 'annexe') { b.look = 'lokattLow'; found++; }
    else if (b.c === 'detached') { b.look = houseAt(SUNNY, r) ? 'lokattBoxSun' : 'lokattBox'; b.fc = b.gables = undefined; found++; } // grimmered.js took it for a villa
  }
  keepDecks(buildings, LOOKS, /Tower|Between|Box|tiger/);
  return homes + found;
}
