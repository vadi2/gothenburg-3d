// Eklanda in Mölndal, x -445 to 0, z 5450 to 6366 (pipeline/mapped/eklanda-west.json; in public/data/far-houses.json): a garden suburb of 1991 to about 2010, of small streets with a colour of their own each.
// Roofs, their colours and shapes are the city's aerial photo of 2021. What a street's walls are painted in comes from the landlord's pictures of Eklanda Hage, Gård and Skog; elsewhere it is a guess in the same manner. docs/reference/eklanda-west.md
import { LAMELLA, PLAIN } from '../styles.js';
import { homeDoors } from './home-doors.js';
import { boxMiddle } from './settle.js';

const CREAM = '#e9e1cb', OCHRE = '#dcb878', YELLOW = '#e2c98c', WHITE = '#e6e3da', BRICK_RED = '#a8553c', ORANGE = '#b9714a', GREY = '#c9c8c2', SAND = '#d5c7ab';
const home = (walls, more) => ({ style: LAMELLA, walls, fresh: 1, plain: 1, villa: 1, pitch: 0.45, eaves: 0.45, tiles: 1, stack: 0, ...more });
const flats = (walls, more) => home(walls, { plain: 0, villa: 0, balcony: { cols: ['#e8e6e0'], every: 3, from: 1, min: 8 }, ...more });

export const LOOKS = {
  ewHageFlats: flats([CREAM, YELLOW, CREAM], { balcony: { cols: ['#eceae4'], every: 3, from: 1, min: 8, round: 1 } }), ewHage: home([CREAM, YELLOW, WHITE, SAND]),
  ewSkogFlats: flats([YELLOW, BRICK_RED, YELLOW]), ewSkogTower: flats([YELLOW], { pitch: 0.2 }), ewSkog: home([WHITE, CREAM, YELLOW, WHITE, '#a35541']),
  ewGard: home([ORANGE, OCHRE], { soffit: '#4b423b', cap: '#4b423b' }), ewLund: home([WHITE, SAND, CREAM, '#cfd3cf']), ewSlabs: home([WHITE, SAND, YELLOW, '#b0593f']),
  ewGrey: home([WHITE, GREY, WHITE, '#8f9596']), ewRows: home([WHITE, SAND, CREAM, GREY]), ewVilla: home([WHITE, CREAM, YELLOW, '#8e3f30'], { fresh: 0 }),
  ewCare: home([CREAM], { pitch: 0.12, villa: 0, hall: 3, tiles: 0, sheet: '#8f7767' }), ewCareBent: home([CREAM], { pitch: 0.12, villa: 0, bend: 1, sheet: '#8f7767', tiles: 0 }), ewCareBlue: home([CREAM], { pitch: 0.12, villa: 0, tiles: 0, sheet: '#7e95a1' }), ewSchool: home([SAND], { pitch: 0.3, villa: 0 }), ewShop: home([WHITE], { pitch: 0.12, villa: 0 }),
  ewShed: { style: PLAIN, walls: [WHITE, CREAM, SAND] }, ewShedRed: { style: PLAIN, walls: ['#a35541', OCHRE] }, ewShedBoards: { style: PLAIN, walls: ['#963f39'] },
};

// [x0, z0, x1, z1], the look of flats there and of all other homes: the first that a house stands in.
const STREETS = [
  [-445, 5450, -210, 5838, 'ewHageFlats', 'ewHage'],
  [-216, 5540, -180, 5600, 'ewVilla', 'ewVilla'], // two villas at the end of the lane
  [-40, 5790, 0, 5870, 'ewSkogTower', 'ewSkogTower'],
  [-160, 5820, -58, 5950, 'ewSkogFlats', 'ewSkogFlats'],
  [-210, 5450, 0, 5815, 'ewSkog', 'ewSkog'],
  [-70, 5880, 0, 5985, 'ewSlabs', 'ewSlabs'],
  [-250, 5940, -150, 6135, 'ewLund', 'ewLund'],
  [-370, 5825, -145, 5965, 'ewSlabs', 'ewSlabs'],
  [-100, 5975, 0, 6070, 'ewVilla', 'ewVilla'],
  [-440, 5990, -324, 6185, 'ewGrey', 'ewGrey'],
  [-270, 6250, -65, 6390, 'ewGard', 'ewGard'],
  [-445, 5450, 0, 6390, 'ewRows', 'ewRows'],
];
const FLATS = 'apartments', ROWS = new Set(['terrace', 'semidetached_house']), SMALL = new Set(['garage', 'garages', 'carport', 'shed', 'annexe']), OWN = { retail: 'ewShop', school: 'ewSchool', kindergarten: 'ewSchool' };
const CARE = [[-128.9, 6016.8, 'ewCare'], [-127.9, 6002.7, 'ewCareBlue'], [-109.7, 5984.5, 'ewCareBent'], [-130.5, 6035.4, 'ewCareBlue'], [-131.5, 6052.8, 'ewCare']]; // the long bent house of the old people's home in its parts

/** Sets looks, roofs and doors. Comes before onnered.js, which takes every row beyond the map, and western-villas.js, which takes every house with `words`. Returns how many houses it found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const [x, z] = boxMiddle(b.r[0]), street = STREETS.find(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
    if (!street) continue;
    found++;
    if (SMALL.has(b.c)) { b.look = street[5] === 'ewGard' ? 'ewShedBoards' : /^#[ab]/.test(b.k) && parseInt(b.k.slice(1, 3), 16) > parseInt(b.k.slice(5), 16) + 40 ? 'ewShedRed' : 'ewShed'; continue; }
    const care = CARE.find((o) => Math.hypot(x - o[0], z - o[1]) < 3);
    b.look = care?.[2] ?? OWN[b.c] ?? street[b.c === FLATS ? 4 : 5];
    const words = b.words ?? '';
    b.rs = words.includes('W Hip') || words === 'Hip' ? 'hipped' : 'gabled';
    b.gables = words;
    b.attic = 1;
    if (ROWS.has(b.c)) b.doors = homeDoors(b.r[0]);
  }
  return found;
}
