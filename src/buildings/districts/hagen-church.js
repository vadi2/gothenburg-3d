// Hagen round its church and school, x -5005 to -4766, z 2930 to 3560 (pipeline/hagen-church.json): four rows of homes, five blocks of flats on the hill, the school, and 67 villas.
// Outlines and eaves are the city's survey; roofs, dormers and solar panels were read by eye off its aerial photo of 2025. The school's yellow walls: a photo of the parish.
// Other walls are a guess, but for the flats, whose cream and white shows in the aerial photo. The church and its hall: features/landmarks/alvsborgs-kyrka.js. docs/reference/hagen.md
import { boxMiddle, houseAt, settleHouses } from './settle.js';
import { settleVillas } from './hagen-west.js';
import { LAMELLA, STONE } from '../styles.js';

const plaster = (wall, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'gabled', ...more });
const flats = (to) => plaster('#e4d6ac', { pitch: 0.24, balcony: { to, cols: ['#eceae4'], every: 2, min: 5 } });

export const LOOKS = {
  hagenRow: plaster('#e4e1d8', { roof: 'half_hipped', pitch: 0.55, lights: 0 }),
  hagenFlats: flats([-0.5, -0.86]), hagenFlatsWest: flats([-0.86, 0.5]),
  hagenSchool: { style: STONE, walls: ['#ead48c'], plain: 1, foot: [1.1, '#948f86'], roof: 'hipped', pitch: 0.85, tiles: 1 },
  hagenSchoolSmall: plaster('#ead48c', { foot: [0.6, '#948f86'], pitch: 0.85, tiles: 1 }),
  hagenSchoolNew: plaster('#c9c5bb', { pitch: 0.22, sheet: '#64737b', hall: 1 }),
  hagenPreschool: plaster('#d9d2c2', { pitch: 0.32, hall: 1 }),
};

// [x, z, look, height, 1 to use it, colour of the roof], then the roof in the words of gables.js.
const NAMED = [
  [[-4949.9, 3113.9, 'hagenFlatsWest', 0, 0, '#8d7a6b']], [[-4909.4, 3113.6, 'hagenFlatsWest', 0, 0, '#8d7a6b']], [[-4940.9, 3164.6, 'hagenFlatsWest', 0, 0, '#8d7a6b']],
  [[-4904.8, 3059.8, 'hagenFlats', 0, 0, '#927b6d']], [[-4981.2, 3192.9, 'hagenFlats', 0, 0, '#927b6d']],
  [[-4954.6, 3431.8, 'hagenSchool', 0, 0, '#cf7145'], 'W Hip'], [[-4972.9, 3453.4, 'hagenSchoolSmall', 0, 0, '#cf7145'], 'u@1:3 D@0:5'],
  [[-4954.2, 3479.4, 'hagenSchoolNew']], [[-4987, 3506, 'hagenSchoolNew']], [[-4928.1, 3415.9, 'hagenPreschool', 0, 0, '#a8765a']],
];

// Rows of homes with a dormer on both sides each: x, z, colour of the roof, how many homes, and 1 where the way in is on the eastern side, -1 on the western.
const ROWS = [[-4846.6, 3271.6, '#98826c', 11, 1], [-4826.1, 3266.3, '#98826c', 10, -1], [-4799.4, 3255.2, '#d98a62', 10, 1], [-4780.1, 3247.2, '#98826c', 10, -1]];
const HOME = 5.95, ALONG = [0.379, 0.925]; // m, the width of one; the way the rows run, east and south

// [x, z of the middle in metres, the roof in the words of gables.js].
const VILLAS = [
  [-4977, 3538, 'u@0:3'], [-4973, 3453, 'u@1:3 D@0:5'], [-4954, 3299, 'Hip'], [-4941, 3275, 'W'], [-4936, 2935, ''], [-4935, 3256, 'W'], [-4933, 2955, ''], [-4931, 3374, ''],
  [-4921, 3329, 'UD@-1:5'], [-4917, 3229, 'W'], [-4912, 3373, 'u@0:3'], [-4910, 3303, 'U@0:4 D@-2:4'], [-4905, 2944, 'u@0:3'], [-4901, 3209, ''], [-4900, 3333, ''],
  [-4899, 3275, ''], [-4898, 3421, 'D@0:4 u@0:3.5'], [-4884, 3309, 'W Hip'], [-4880, 3470, 'U@2.5:5 D@-3:4 D@2:4'], [-4876, 2942, 'W Hip'], [-4876, 3558, 'V'],
  [-4875, 3225, 'u@0:3'], [-4872, 3370, ''], [-4867, 3341, ''], [-4864, 2968, 'V L@1:4 r@1:2.5'], [-4860, 3496, 'u@-0.5:5 d@0:4'], [-4858, 3448, 'ud@0:4'], [-4854, 3418, ''],
  [-4850, 3331, 'W'], [-4848, 2985, 'W ~0.3'], [-4848, 3520, ''], [-4841, 2950, 'V L@0:4'], [-4841, 3542, 'Hip'], [-4836, 3359, 'D@3:3.5'], [-4832, 3322, 'V L@0:4'],
  [-4832, 3382, 'u@0:3.5'], [-4830, 3031, 'W'], [-4828, 3480, ''], [-4822, 3438, 'V'], [-4821, 2985, 'V L@1:3.5'], [-4821, 3407, 'u@0:3 D@0:3.5'],
  [-4820, 3509, 'Hip u@0:3 d@0:3'], [-4813, 3533, 'V'], [-4811, 3109, 'W'], [-4809, 3363, 'U@0.3:5 D@-0.5:2.5'], [-4807, 3056, 'V L@0:4'], [-4806, 3311, 'Hip'],
  [-4804, 3075, 'Hip'], [-4803, 3465, ''], [-4802, 3344, 'W'], [-4801, 3433, 'U@-1.3:5'], [-4796, 2995, 'W Hip'], [-4796, 3506, 'u@0:2.5 d@0.3:3'],
  [-4795, 3131, 'W u@0.3:3'], [-4793, 3090, 'UD@2.5:4'], [-4790, 3393, 'W'], [-4787, 3521, ''], [-4783, 3158, ''], [-4782, 3301, 'Hip'], [-4779, 3021, 'W'],
  [-4778, 2961, 'u@0.3:4'], [-4776, 3489, ''], [-4775, 3046, ''], [-4775, 3187, ''], [-4772, 3118, 'flat'], [-4772, 3448, ''], [-4769, 3067, ''],
];

// In the form of grimmered-panels.js.
export const PANELS = [
  [-4900, 3333, '-2.6:-0.8,-4:-0.6 0:1.8,-4:-0.6 2.5:4.5,-2.2:-0.2'], [-4848, 3520, '-4:4.5,0.5:4.2 -7:-4.2,-4:-0.8 -2.5:-0.3,-4:-0.8 1.3:4.7,-4:-0.8'],
  [-4806, 3311, '-2.7:3.2,-3:-1.2 -4.7:4.3,-4.7:-3'], [-4782, 3301, '-2.5:3,-2.8:-1 -4:4.6,-4.5:-2.8'], [-4775, 3046, '-6.3:0.9,-4.6:-0.7 3:6.8,-4.6:-0.7'],
  [-4780, 3247, '16.5:19.5,0.8:2.6 16:19.6,-2.4:-0.8 -0.5:4,0.8:2 -0.2:4.5,-2:-0.8'], // on the eastern row
];

const within = (x, z) => x < -4766 && z > 2930 && z < 3560;

/** Sets looks, roofs, walls and panels. Comes after grimmered.js, which has every villa out here. Returns how many houses it found. */
export function settle(buildings, chance) {
  const found = settleHouses(buildings, [...NAMED.map(([house]) => house), ...ROWS.map(([x, z, felt]) => [x, z, 'hagenRow', 0, 0, felt])], LOOKS);
  const names = NAMED.map(([[x, z], roof]) => [x, z, roof]);
  for (const b of buildings) {
    if (!LOOKS[b.look]) continue;
    const row = b.look === 'hagenRow' && houseAt(ROWS, b.r[0]);
    if (!row) { b.gables = houseAt(names, b.r[0])?.[2] ?? b.gables; continue; }
    const [x, z] = boxMiddle(b.r[0]), [, , , homes, way] = row, at = Array.from({ length: homes }, (_, i) => (i - (homes - 1) / 2) * HOME);
    b.gables = at.map((u) => `ud@${u.toFixed(1)}:2`).join(' ');
    b.doors = at.flatMap((u) => [x + ALONG[0] * (u + 1.6) + ALONG[1] * 6.8 * way, z + ALONG[1] * (u + 1.6) - ALONG[0] * 6.8 * way]);
    b.solar = houseAt(PANELS, b.r[0])?.[2];
  }
  return found + settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, within });
}
