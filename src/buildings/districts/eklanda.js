// Eklanda in Mölndal, x -445 to 0, z 5450 to 6366 (pipeline/mapped/eklanda.json; in public/data/far-houses.json): a garden suburb of 1991 to about 2010, of small streets with a colour of their own each.
// Roofs, their colours and shapes are the city's aerial photo of 2021. What a street's walls are painted in comes from the landlord's pictures of Eklanda Hage, Gård and Skog; elsewhere it is a guess in the same manner. docs/reference/eklanda.md
import { LAMELLA, PLAIN } from '../styles.js';
import { homeDoors } from './home-doors.js';
import { boxMiddle } from './settle.js';

const CREAM = '#e9e1cb', OCHRE = '#dcb878', YELLOW = '#e2c98c', WHITE = '#e6e3da', BRICK_RED = '#a8553c', ORANGE = '#b9714a', GREY = '#c9c8c2', SAND = '#d5c7ab';
const home = (walls, more) => ({ style: LAMELLA, walls, fresh: 1, plain: 1, villa: 1, pitch: 0.45, eaves: 0.45, tiles: 1, stack: 0, ...more });
const flats = (walls, more) => home(walls, { plain: 0, villa: 0, balcony: { cols: ['#e8e6e0'], every: 3, from: 1, min: 8 }, ...more });

export const LOOKS = {
  ekHageFlats: flats([CREAM, YELLOW, CREAM], { balcony: { cols: ['#eceae4'], every: 3, from: 1, min: 8, round: 1 } }), ekHage: home([CREAM, YELLOW, WHITE, SAND]),
  ekSkogFlats: flats([YELLOW, BRICK_RED, YELLOW]), ekSkogTower: flats([YELLOW], { pitch: 0.2 }), ekSkog: home([WHITE, CREAM, YELLOW, WHITE, '#a35541']),
  ekGard: home([ORANGE, OCHRE], { soffit: '#4b423b', cap: '#4b423b' }), ekLund: home([WHITE, SAND, CREAM, '#cfd3cf']), ekSlabs: home([WHITE, SAND, YELLOW, '#b0593f']),
  ekGrey: home([WHITE, GREY, WHITE, '#8f9596']), ekRows: home([WHITE, SAND, CREAM, GREY]), ekVilla: home([WHITE, CREAM, YELLOW, '#8e3f30'], { fresh: 0 }),
  ekCare: home([CREAM], { pitch: 0.3, villa: 0, hall: 3 }), ekSchool: home([SAND], { pitch: 0.3, villa: 0 }), ekShop: home([WHITE], { pitch: 0.12, villa: 0 }),
  ekShed: { style: PLAIN, walls: [WHITE, CREAM, SAND] }, ekShedRed: { style: PLAIN, walls: ['#a35541', OCHRE] }, ekShedBoards: { style: PLAIN, walls: ['#963f39'] },
};

// [x0, z0, x1, z1], the look of flats there and of all other homes: the first that a house stands in.
const STREETS = [
  [-445, 5450, -210, 5838, 'ekHageFlats', 'ekHage'],
  [-216, 5540, -180, 5600, 'ekVilla', 'ekVilla'], // two villas at the end of the lane
  [-40, 5790, 0, 5870, 'ekSkogTower', 'ekSkogTower'],
  [-160, 5820, -58, 5950, 'ekSkogFlats', 'ekSkogFlats'],
  [-210, 5450, 0, 5815, 'ekSkog', 'ekSkog'],
  [-70, 5880, 0, 5985, 'ekSlabs', 'ekSlabs'],
  [-250, 5940, -150, 6135, 'ekLund', 'ekLund'],
  [-370, 5825, -145, 5965, 'ekSlabs', 'ekSlabs'],
  [-100, 5975, 0, 6070, 'ekVilla', 'ekVilla'],
  [-440, 5990, -324, 6185, 'ekGrey', 'ekGrey'],
  [-270, 6250, -65, 6390, 'ekGard', 'ekGard'],
  [-445, 5450, 0, 6390, 'ekRows', 'ekRows'],
];
const FLATS = 'apartments', ROWS = new Set(['terrace', 'semidetached_house']), SMALL = new Set(['garage', 'garages', 'carport', 'shed', 'annexe']), OWN = { retail: 'ekShop', school: 'ekSchool', kindergarten: 'ekSchool' };
const CARE = [-111.9, 6015.4]; // the long bent house of the old people's home

/** Sets looks, roofs and doors. Comes before onnered.js, which takes every row beyond the map, and western-villas.js, which takes every house with `words`. Returns how many houses it found. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const [x, z] = boxMiddle(b.r[0]), street = STREETS.find(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
    if (!street) continue;
    found++;
    if (SMALL.has(b.c)) { b.look = street[5] === 'ekGard' ? 'ekShedBoards' : /^#[ab]/.test(b.k) && parseInt(b.k.slice(1, 3), 16) > parseInt(b.k.slice(5), 16) + 40 ? 'ekShedRed' : 'ekShed'; continue; }
    b.look = Math.hypot(x - CARE[0], z - CARE[1]) < 5 ? 'ekCare' : OWN[b.c] ?? street[b.c === FLATS ? 4 : 5];
    const words = b.words ?? '';
    b.rs = words.includes('W Hip') || words === 'Hip' ? 'hipped' : 'gabled';
    b.gables = words;
    b.attic = 1;
    if (ROWS.has(b.c)) b.doors = homeDoors(b.r[0]);
  }
  return found;
}
