// The works between Högsbo and the city's border, beyond the southern edge of the map, x -1960 to -1000, z 5168 to 6750 (T61): some 250 halls, workshops and offices along straight streets of the 1960s and 70s.
// Outlines and eaves are the city's survey (pipeline/far/hogsbo-works.json, sisjon-works.json), the roofs' colours and what lies on them the aerial photo of 2025. The walls are a guess, drawn by lot from what such streets are built of,
// brick, concrete and sheet: under a white roof they are white, and what is as high as three storeys is an office. Only the few houses named here and in sisjon-works.js have a look of their own.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { signedArea } from '../shapes.js';
import { BIG, SMALL } from './hogsbo-courts.js';
import { SISJON } from './sisjon-works.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';

const [X0, Z0, X1, Z1] = [-1960, 5168, -1000, 6750];
const WHITE = '#e0e1dd', PALE = '#c9cdca', GREY = '#a4acb0', BLUE = '#8a969d', DARK = '#5f6a72', SAND = '#cbbfa6', BRICK = '#8f5a47', YELLOW = '#c3a274', CONCRETE = '#b5b1a7';
const sheet = (wall) => ({ style: INDUSTRY, walls: [wall], brick: 0, roof: 'flat' }), brick = (wall) => ({ style: INDUSTRY, walls: [wall], brick: 1, roof: 'flat' });

const RULE = {
  hogsboWhite: { ...sheet(WHITE), cap: WHITE }, hogsboPale: sheet(PALE), hogsboGrey: sheet(GREY), hogsboBlue: sheet(BLUE), hogsboDark: sheet(DARK), hogsboSand: sheet(SAND), hogsboConcrete: sheet(CONCRETE),
  hogsboRed: brick(BRICK), hogsboYellow: brick(YELLOW),
  hogsboHall: { ...sheet(PALE), hall: 1 }, hogsboHallBlue: { ...sheet(BLUE), hall: 1 }, // one high room
  hogsboOfficeRed: { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, roof: 'flat', stack: 0, grounded: 1 }, hogsboOfficeYellow: { style: LAMELLA, walls: [YELLOW], brick: 1, plain: 1, roof: 'flat', stack: 0, grounded: 1 },
  hogsboOffice: { style: MODERN, walls: [CONCRETE], brick: 0, roof: 'flat', grounded: 1 },
};
const WORKSHOPS = ['hogsboRed', 'hogsboYellow', 'hogsboPale', 'hogsboGrey', 'hogsboSand', 'hogsboRed', 'hogsboConcrete', 'hogsboBlue', 'hogsboPale', 'hogsboDark'], HALLS = ['hogsboHall', 'hogsboHallBlue', 'hogsboRed', 'hogsboConcrete', 'hogsboPale'];
const OFFICES = ['hogsboOfficeRed', 'hogsboOffice', 'hogsboOfficeYellow'];
const OFFICE = [8.5, 1600], HALL = 1500; // m high and m2 at most; m2 at least

const home = (wall) => ({ style: LAMELLA, walls: [wall], brick: 1, plain: 1, roof: 'flat', stack: 0, grounded: 1 });

const SCHOOL = { style: LAMELLA, walls: ['#c9c2b3'], brick: 0, plain: 1, roof: 'flat', noPlant: 1, stack: 0, grounded: 1 };

/** x and z of the middle, the look. */
const { LOOKS: OWN, named } = nameLooks('hogsboWorks', [
  // North of them, by the shooting grounds at the hill: the long hall, 150 m by 9, a low brick office, a workshop, a cabin (pipeline/missing_houses.json)
  [-1596.45, 4328.5, sheet(GREY)], [-1576.6, 4415, { ...home('#a08468'), roof: 'hipped', pitch: 0.15, sheet: '#4a525a' }], [-1570.8, 4460.1, sheet(PALE)], [-1549.9, 4362.6, { style: INDUSTRY, walls: [PALE], plain: 1, brick: 0, roof: 'flat' }],
  // The first block of flats of the quarter that is being built there
  [-1596.6, 5253.9, home('#8a4f42')], [-1605.6, 5273.4, home('#cdbb98')], [-1568.7, 5266.1, home('#d8d4c8')], [-1585.8, 5296.8, home('#b98e62')],
  // The school under the wood, round a court, and beside it its sports hall in the slope, with two pitches on the roof
  [-1293, 5286.6, { ...SCHOOL, paved: 1 }], [-1345.4, 5227.2, { ...SCHOOL, felt: '#b3b1a9', cap: '#c9c7bf', works: SMALL }], [-1333.6, 5227.2, { ...SCHOOL, paved: 1 }], [-1317.5, 5224.8, { ...SCHOOL, felt: '#b3b1a9', cap: '#c9c7bf', works: BIG }],
  // The hall with ten rows of north-lights
  [-1386.7, 5728.6, { ...sheet(PALE), noPlant: 1, works: [{ at: [-1398, 5715, -1349, 5711, -1344, 5770, -1392, 5775], skin: 'dark', walls: 0.3, rise: 1.5, rows: 10, fill: 0.8 }] }],
  // Offices under pale green sheet
  ...[[-1856.1, 5818.6], [-1827.9, 5809.8]].map(([x, z]) => [x, z, { style: LAMELLA, walls: ['#d9d6cb'], plain: 1, roof: 'flat', felt: '#bcd2c6', cap: '#9db8a8', stack: 0, grounded: 1 }]),
  // A long house of three storeys under a low hipped roof
  [-1479.2, 5521.6, { style: LAMELLA, walls: [BRICK], brick: 1, plain: 1, roof: 'hipped', pitch: 0.1, sheet: '#58646d', stack: 0, grounded: 1 }],
  // The old house with the red roof on the slope
  [-1203.1, 5412.1, { style: LAMELLA, walls: ['#d9c9a6'], plain: 1, roof: 'hipped', pitch: 0.3, sheet: '#9c7672', grounded: 1 }],
  ...SISJON,
  // Roofs under solar cells
  [-1565.4, 5598.8, { ...brick(BRICK), solar: { at: [[-1565, 5582, -1563, 5610, 15]] } }],
  [-1245, 5568.9, { ...sheet(GREY), solar: { at: [[-1296, 5574, -1290, 5594, 12]] } }],
]);
export const LOOKS = { ...RULE, ...OWN };

/** Gives every house of these works its look. Returns how many of the named ones it found. */
export function settle(buildings, chance) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (b.look || b.mh || b.c !== 'industrial' || b.words !== 'flat') continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x < X0 || x > X1 || z < Z0 || z > Z1) continue;
    const area = Math.abs(signedArea(b.r[0])) / 100, draw = (list) => list[Math.floor(chance(b) * list.length)];
    b.look = parseInt((b.k ?? '#808080').slice(1, 3), 16) > 190 ? 'hogsboWhite' : b.h > OFFICE[0] * 10 && area < OFFICE[1] ? draw(OFFICES) : draw(area > HALL ? HALLS : WORKSHOPS);
    b.rs = 'flat';
  }
  return found;
}
