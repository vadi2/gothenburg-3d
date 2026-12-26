// Works, offices, car dealers, a riding stable and a prison on both sides of Söderleden, west and south of Eklanda in Mölndal, x -1000 to 0, z 4000 to 6750 (pipeline/mapped/langeberg.json; in public/data/far-houses.json).
// Shapes, colours and heights of the roofs are read off the city's aerial photo of 2021 and its shadows; no open source shows the walls: what they are made of is a guess in the manner of such places. docs/reference/langeberg.md
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { all, boxMiddle, nameLooks, settleHouses } from './settle.js';

const PALE = '#cfd2cd', GREY = '#9aa3a6', WHITE = '#e4e6e3', DARK = '#5d6468', BLUE = '#7d8f9e', SAND = '#cbbf9f', BRICK = '#8a5646', BOARDS = '#8a3b32', TILES = '#a35f4b';
const NORTH = [0, 1], EAST = [1, 0], SOUTH = [0, -1], WEST = [-1, 0];
const hall = (wall, more) => ({ style: INDUSTRY, walls: [wall], brick: +(wall === BRICK), roof: 'flat', cap: '#c3c8c9', noPlant: 1, ...more });
const office = (wall, more) => hall(wall, { style: MODERN, ...more });
const store = (wall) => hall(wall, { blind: 1, gable: wall, shop: { to: [], row: { y: 5, h: 0.7, w: 2.4, step: 9 } } }); // bare walls with a few windows high up
const showroom = (wall, ...to) => hall(wall, { blind: 1, gable: wall, shop: { to, h: 3.4, every: 40, min: 12, canopy: DARK, portal: PALE } }); // glass from the ground towards the street, no names on it
const gabled = (wall, sheet, pitch, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', pitch, sheet, noPlant: 1, ...more });

/** x east and z south of the middle in metres, and the look. */
const { LOOKS: NAMED, named } = nameLooks('langeberg', [
  // The office by the half-round car park, about 25 m high with glass over its yard, and its lower parts
  [-684.6, 6140.2, office(GREY, { felt: '#7f8488', pyramid: { at: [-687.5, 6139.4], half: [24, 6], rise: 3, way: [0.87, -0.49] } }), undefined, undefined, undefined, 6],
  ...all(office(WHITE), [[-624.1, 6089.3], [-659.6, 6076.2], [-597.9, 6146.1]]),
  [-600.5, 6043.9, store(WHITE)],
  // The prison
  ...all({ style: LAMELLA, walls: [SAND], roof: 'hipped', pitch: 0.16, bend: 1, sheet: '#7f3f36', stack: 0, lights: 0, sober: 1, eaves: 0.4, plain: 1, noPlant: 1 }, [[-741.9, 5820.6], [-875, 5883.9], [-766.5, 5881.6], [-873.5, 5921.6]]),
  // The riding stable
  ...all(gabled(GREY, '#5f686c', 0.2), [[-846.8, 5989.2]]),
  ...all(gabled(PALE, '#a9b0b3', 0.2), [[-827.9, 6088.4]]),
  ...all(gabled(BOARDS, '#6d757a', 0.35), [[-831.8, 6016.6], [-878, 6030.6]]),
  // Roofs of red and orange sheet by the crossing
  [-563.9, 6449.1, office(SAND, { felt: '#ab6a62', cap: '#8f5049' })],
  [-497.6, 6454.1, { style: MODERN, walls: [SAND], roof: 'hipped', pitch: 0.14, bend: 1, sheet: '#ac6851', noPlant: 1 }],
  // Two halls with a street of glass between them, and a cube
  ...all(hall(BRICK), [[-530.3, 6579.1], [-486.8, 6581.4]]),
  [-207, 6567, office(DARK, { pyramid: { at: [-207.8, 6561.6], half: 4, rise: 2, way: [1, 0.05] } })],
  ...all(office(WHITE), [[-526.5, 6678.1], [-537.5, 6711], [-241.5, 6718.4], [-590.5, 5963.4], [-969, 6083.3]]),
  ...all(office(GREY), [[-237.5, 6479.2], [-594.2, 5921.2], [-969.6, 6501.1]]),
  ...all(office(BRICK), [[-993.5, 5974.5], [-154.6, 6505.7], [-524.5, 5930]]),
  // Car dealers and shops, their glass towards the streets
  ...all(showroom(PALE, SOUTH), [[-303.7, 6429.8], [-172.6, 6426.1], [-119.4, 6435]]),
  [-222, 6413.1, showroom(DARK, SOUTH)],
  [-31.7, 6453.1, showroom(DARK, WEST, SOUTH)],
  [-291.9, 6583.2, showroom(PALE, EAST)],
  [-290, 6538, showroom(WHITE, NORTH)],
  [-638.7, 6444.9, showroom(GREY, NORTH, WEST)],
  [-726.7, 6486.5, showroom(BLUE, SOUTH, EAST)],
  [-797.5, 6616.5, showroom(PALE, EAST)],
  [-27.1, 6540.2, showroom(WHITE, SOUTH)],
  [-400.5, 6517.8, store(WHITE)],
  [-417.8, 6484.8, office(BRICK, { felt: '#8a5a48' })],
  // Stores and works
  [-505.7, 6582.7, office(PALE)],
  [-989.8, 6436.4, store(PALE)],
  [-148.6, 6658, { ...store(GREY), solar: { at: [[-105.6, 6610, -124.4, 6673.3, 8], [-97.8, 6612.2, -114.4, 6675.6, 5]] } }],
  ...all(store(PALE), [[-479.5, 6690.5], [-466.8, 6033.9], [-948.7, 6669], [-55.1, 6674.9], [-598.2, 6694.6]]),
  ...all(store(GREY), [[-401.8, 6700.5], [-960.4, 6544.1], [-960.8, 6719.9]]),
  ...all(store(DARK), [[-302.2, 6711.3], [-521, 5996.6]]),
  ...all(hall(PALE), [[-613.2, 6546.3], [-951.5, 6582.5]]),
  ...all(hall(GREY), [[-967.9, 6113.4], [-404.6, 6604.1]]),
  ...all(hall(BLUE), [[-923.1, 6454.1], [-619.6, 6621.8]]),
]);
/** The kinds that are not in that list. */
const OTHER = {
  langebergHall: hall(PALE), langebergGrey: hall(GREY), langebergWhite: hall(WHITE), langebergShed: { style: PLAIN, walls: ['#9aa09f', '#b9bdb9', '#7c8384'], roof: 'flat' }, langebergHut: { style: PLAIN, walls: [BOARDS, '#6f5a48', '#8b7a62'] },
  // Homes in the wood under red tiles; what their walls are made of does not show from above
  langebergHome: { style: WOOD, walls: ['#8a3b2e', '#e6e3da'], roof: 'gabled', felt: TILES, pitch: 0.6 },
  langebergSchool: { style: PLAIN, walls: [BOARDS], roof: 'flat', cap: WHITE, noPlant: 1 }, langebergTiled: { style: PLAIN, walls: [SAND], roof: 'flat', felt: TILES },
};
export const LOOKS = { ...NAMED, ...OTHER };

const WOODED = [-1000, 4000, 0, 5800], SCHOOL = [-520, 6320, -430, 6385], WIDE = 58; // m2
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += r[j] * r[i + 1] - r[i] * r[j + 1]; return Math.abs(a) / 200; };

/** Sets looks and roofs. Returns how many houses it found. */
export function settle(buildings) {
  let found = settleHouses(buildings, named, NAMED);
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const [x, z] = boxMiddle(b.r[0]), within = ([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1;
    if (!within([-1000, 4000, 0, 6750]) || within([-440, 5450, 0, 6390]) || b.c === 'carport') continue; // Eklanda and roofs on posts
    found++;
    const small = area(b.r[0]) < WIDE;
    if (within(WOODED)) { b.look = b.c === 'house' || b.c === 'detached' ? 'langebergHome' : 'langebergHut'; b.rs ??= 'gabled'; }
    else if (within(SCHOOL)) b.look = 'langebergSchool';
    else if (/^#c[0-9a-f]b0/.test(b.k ?? '') && !small) b.look = 'langebergTiled';
    else b.look = small ? 'langebergShed' : ['langebergHall', 'langebergGrey', 'langebergWhite'][Math.abs(Math.round(x + z)) % 3];
    if (LOOKS[b.look].roof === 'flat') { b.rs = 'flat'; if (LOOKS[b.look].felt) b.rc = LOOKS[b.look].felt; }
  }
  return found;
}
