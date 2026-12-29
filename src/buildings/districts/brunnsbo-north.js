// The last houses north of Brunnsbo, z -3450 to -3130 (T72): villas on both sides of Litteraturgatan, and 72 row houses with their garages in the east. Outlines and heights:
// pipeline/beyond_edge.py. Roofs are read off the city's aerial photo of 2025; no photo from the street was found, so walls, doors and windows are assumed.
import { LAMELLA, PLAIN } from '../styles.js';
import { WALLED, across } from '../../yards/brunnsbo-rows.js';
import { settleVillas } from './brunnsbo-hills.js';
import { NORTH_LANES } from './north-lanes.js';
import { boxMiddle, houseAt, nameLooks, settleHouses } from './settle.js';

const PALE = '#e4e2da', FRAME = '#ecebe5', TILES = '#414a54', LOW = 31; // one roof for a whole row; dm: the eaves, measured as 29, and 2 more for the floor that lies above the ground here

// Homes of one floor under a high roof of dark tiles, whose ridge runs along the row. A path passes the front; over the door a dormer looks out on it. Behind lies a garden within white walls.
const pane = (u, w, panes, from, to) => ({ win: panes, u, w, y: [from, to] });
const EAST = [0.964, -0.265], WEST = EAST.map((v) => -v);
const home = (street) => ({ style: LAMELLA, seed: 6, blind: 1, plain: 1, lights: 0, sober: 1, stack: 0, eaves: 0.15, soffit: FRAME, walls: [PALE], brick: 0, roof: 'gabled', pitch: 0.5, dormers: 'gables', cheeks: FRAME,
  terrace: { unit: 7.75, white: FRAME, alike: 1, fronts: [{ to: street, parts: [{ door: '#5b4636', u: 0.8, w: 1 }, pane(2.5, 0.8, 1, 1.3, 2.1), pane(4.4, 2.2, 2, 0.9, 2.2)] },
    { to: street.map((v) => -v), parts: [pane(0.8, 2.6, 3, 0.2, 2.2), pane(4.6, 1.9, 2, 0.9, 2.2)] }] } });
const garages = (x, z, gates) => [x, z, { style: PLAIN, plain: 1, walls: [PALE], roof: 'flat', felt: '#4c5a68', cap: '#59626a', gates }];

const { LOOKS: GARAGES, named: HOUSES } = nameLooks('brunnsboGarages', [garages(833, -3392, WEST), garages(889, -3374, EAST), garages(902, -3371, WEST)]);
export const LOOKS = { ...GARAGES, brunnsboRowEast: home(EAST), brunnsboRowWest: home(WEST) };

// As ROOFS in brunnsbo-hills.js
const ROOFS = [
  // west of Litteraturgatan
  [100, -3429, 'D@2.5:5'], [113, -3447, 'D@2:6'], [275, -3415, ''], [304, -3419, 'D@-0.5:4'], [306, -3446, 'W'], [355, -3410, 'V'], [291, -3340, 'W ~0.3'], [302, -3378, 'W ~0.3'], [314, -3331, 'W', '-1:5.6,-4.6:-1.6'],
  [352, -3368, 'V'], [225, -3281, '', '-5.6:5.2,-4.2:-0.6'], [249, -3317, 'W'], [267, -3282, '', '1.3:5.4,-3:-0.6'], [298, -3265, 'V'], [317, -3269, 'D@1:3'], [229, -3233, ''], [258, -3191, 'd@1.5:4.5'], [290, -3246, 'V'],
  [301, -3224, 'D@1:4'], [304, -3197, ''], [310, -3246, ''], [233, -3141, 'W', '-4:-1.6,-4.6:4.4'], [266, -3169, 'W'], [271, -3147, 'W'],
  // between it and the wood
  [459, -3418, 'W'], [421, -3392, 'D@-0.5:4'], [463, -3329, 'Hip D@0:7'], [469, -3371, 'UD@-1:6'], [512, -3372, '', '-6:6.8,-4.6:-2.6'], [514, -3393, 'W'], [525, -3346, '', '-8:-0.5,-4.4:-0.5 -8:-0.5,0.5:3.4'],
  [561, -3345, 'u@-3.5:3'], [563, -3365, 'V'], [566, -3383, 'u@-1:4 d@-1:3'], [593, -3326, 'UD@-3.5:4.5'], [607, -3372, 'D@2:5'], [613, -3349, ''], [379, -3271, 'W'], [395, -3307, 'V'],
  [405, -3262, 'u@-2:3.5 u@2.5:3.5 d@-2:3.5 d@2.5:3.5'], [417, -3299, 'V L@1:4'], [533, -3270, 'Hip'], [558, -3319, '', '-5.8:1,-3.6:-1.4'], [589, -3297, 'D@-4:5'], [591, -3273, 'D@0.5:5', '-7:-4.8,-4.4:-1.8 3.4:7,-4.2:-1.8'],
  [417, -3216, 'V'], [425, -3253, 'V L@2:5'], [440, -3207, 'V'], [453, -3245, 'W'], [470, -3213, 'W'], [472, -3240, 'V'], [474, -3193, 'W'], [514, -3194, 'V'], [553, -3246, 'V'], [605, -3225, 'UD@0:5'], [610, -3205, 'D@2.5:7'],
  [619, -3249, 'Hip', '-1.3:1.7,-3:-1'], [394, -3168, 'W', '-6.4:-2,-5.6:-3.2'], [401, -3144, 'W'], [421, -3184, 'W'], [433, -3155, 'W'], [462, -3167, 'W'], [511, -3166, 'U@0.5:5'], [538, -3142, 'D@1.5:5'], [549, -3171, 'D@2:6'],
  // the wood's edges, and round the row houses
  [642, -3206, 'D@2:6'], [714, -3197, 'D@3:6'], [730, -3222, 'U@-1:5'], [624, -3177, 'U@4:6'], [627, -3148, 'U@0:5'], [656, -3178, 'd@0.5:3'], [700, -3171, '', '-4.4:4.4,-3.8:-0.8'], [772, -3134, 'W'],
  [828, -3445, 'U@0:7'], [893, -3426, 'UD@0.5:10'], [947, -3447, ''], [962, -3409, 'D@0:5'], [973, -3443, 'P'], [886, -3262, 'd@-1:7'], [817, -3227, 'd@2:3'], [828, -3141, 'U@2:4'], [830, -3167, 'W'],
  [875, -3185, 'U@2:4', '-4.2:-1.1,-3.6:-0.6 -0.7:1.9,-3.6:-0.6'], [899, -3221, 'V'], [965, -3203, 'd@0.4:2.2', '-4.8:-1,-4.2:-0.8 1.8:4.8,-4.2:-0.8'], [974, -3240, 'd@-1.5:4'], [975, -3199, '', '-4.8:4.6,0.5:3.3'],
  [985, -3197, 'U@0.5:3'], [866, -3131, 'U@-2:5'], [869, -3157, 'Hip U@1:4'], [920, -3171, 'D@-2:3.5'], [948, -3135, 'UD@-3:6'], [956, -3162, 'U@-2:5'],
];

/** The panels alone, for tests/solar-panels.mjs. */
export const PANELS = ROOFS.filter((r) => r[3]).map(([x, z, , solar]) => [x, z, solar]);

/** Sets the looks of the row houses, the side of the garages' gates, and the roofs, panels and walls of the villas. */
export function settle(buildings) {
  const placed = settleHouses(buildings, HOUSES, LOOKS);
  let homes = 0;
  for (const b of buildings) {
    if (b.look || (b.c !== 'house' && b.c !== 'terrace')) continue;
    const [u, v] = across(...boxMiddle(b.r[0])), row = WALLED.find((w) => u > w.house[0] - 1 && u < w.house[1] + 1 && v > w.from && v < w.to);
    if (!row) continue;
    const [look, gables] = row.garden < 0 ? ['brunnsboRowEast', 'V r@-1.2:4.8'] : ['brunnsboRowWest', 'V l@-1.2:4.8'];
    Object.assign(b, { look, h: LOW, rc: TILES, rs: 'gabled', gables });
    homes++;
  }
  // two families' house that the map calls flats
  const flats = buildings.find((b) => b.c === 'apartments' && houseAt([[259, -3339]], b.r[0]));
  if (flats) flats.c = 'detached';
  settleVillas(buildings, [0, -3450, 1003, -3130], ROOFS);
  for (const b of buildings) {
    if (b.c !== 'garage' && b.c !== 'garages') continue;
    const lane = houseAt(NORTH_LANES, b.r[0]);
    if (!lane) continue;
    const turn = lane[2] * Math.PI / 180;
    b.lane = [Math.sin(turn), Math.cos(turn)];
  }
  return placed + homes;
}
