// Beyond the southern edge of the map, z 4480 to 4860 (pipeline/beyond_edge.py ... south): the south of Högsbohöjd and Högsbotorp, the old hospital and the works by the motorway.
// Roofs, floors and the walls that face south were read by eye off the city's aerial photo of 2025; the other walls are taken to be like them. docs/reference/suburbs.md
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { LOOKS as BEYOND } from './beyond-hogsbo.js';
import { block } from './flatas.js';
import SURVEYED from './floors-south-of-the-hospital.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';

const { southDark, southNew, southTower } = BEYOND;
const flat = (walls, felt, more) => ({ style: LAMELLA, walls: [walls], roof: 'flat', felt, cap: '#6d767d', board: 0.3, plain: 1, ...more });
const works = (walls, felt, more) => ({ style: INDUSTRY, walls: [walls], roof: 'flat', felt, cap: felt, ...more });
/** The football hall: its four corners, x and z, north-west first. The house in the data is the hall and the lower part that bends round its east side; how low that is comes from the shadow on it. */
const ARENA = [-3475.4, 4808, -3360.8, 4781.4, -3342.9, 4859.4, -3458, 4886], LOW = 7.5, BANDS = 8;
/** On the lower roof up to the hall's: a vault of long bands that rises 4 m, a shade darker in the north, and one field of solar cells along its southern side. How much it rises is a guess. A little inside the walls of the hall, or the two would flicker. */
const VAULT = (() => {
  const [ax, az, bx, bz, cx, cz, dx, dz] = ARENA.map((v, i) => v + ([-3409.3, 4833.7][i % 2] - v) * 0.004), foot = 14.1 - LOW, up = (v) => foot + 4 * (1 - (2 * v - 1) ** 2);
  const side = (v) => [ax + (dx - ax) * v, az + (dz - az) * v, bx + (cx - bx) * v, bz + (cz - bz) * v]; // west end, east end
  const between = (v0, v1, skin, more = 0) => { const [x0, z0, x1, z1] = side(v0), [x2, z2, x3, z3] = side(v1), a = up(v0) + more, b = up(v1) + more; return { at: [x0, z0, x1, z1, x3, z3, x2, z2], skin, walls: Math.min(a, b), rise: Math.abs(a - b), ridge: a > b ? 0 : 1 }; };
  return [...Array.from({ length: BANDS }, (_, i) => between(i / BANDS, (i + 1) / BANDS, i < 3 ? 'slate' : 'gullSlate')), between(0.69, 0.78, 'panel', 0.15)];
})();
/** An open parking deck as in parking-west.js, for the cars of ../../features/roof-cars.js. */
const deck = (col) => ({ style: INDUSTRY, plain: 1, blind: 1, gable: '#a9a79f', walls: ['#a9a79f'], roof: 'flat', cap: '#a9a79f', board: 1.1, deck: [col], noPlant: 1, paved: 1, street: 1 });
const RED = '#8c4635', TILES = '#b0623e'; // the old hospital: its brick stands beside the new one in the architects' photo
const ward = (more) => ({ style: LAMELLA, walls: [RED], brick: 1, soffit: '#7a4233', roof: 'gabled', plain: 1, ...more });
/** The sheds where the tenants sort their waste, with rounded ends under a planted roof; `to`: the side of the door, [east, north], where the paving is in the photo. Walls of boards are a guess. */
const wasteShed = (to) => ({ style: PLAIN, walls: ['#6f5a47'], roof: 'flat', cap: '#4a4f50', board: 0.25, planted: 1, noPlant: 1, gates: to });
/** A block of Flatås under a roof of sheet; `yards`: see there. */
const yellow = (sheet, yards) => ({ ...block(undefined, yards), sheet });
/** A block of sheet on a roof, m: from its north-western corner to its south-eastern one. */
const box = (x0, z0, x1, z1) => ({ at: [x0, z0, x1, z0, x1, z1, x0, z1], skin: 'orange', walls: 2 });

export const LOOKS = {
  // Three floors under low roofs of blue-grey sheet. Those round the yards by Konsertgatan and Barytongatan are in kaveros.js, two of the yellow blocks at Distansgatan in flatas.js.
  daleSlopeSlab: { ...southDark, sheet: '#525f61' },
  daleSlopeBlue: { ...southDark, sheet: '#56646e' },
  // The three by Lantmilsgatan, as their neighbours of the same years in Flatås; the gardens of the single one lie in the south
  daleYardNorth: yellow('#56646e', [[-1984, 4532, -1914, 4574]]),
  daleYardSouth: yellow('#6d6966', [[-1988, 4642, -1924, 4684]]),
  daleYardWest: yellow('#6d6966', [[-2058, 4702, -1970, 4722]]),
  daleOldHospital: ward({ pitch: 0.42, felt: TILES, tiles: 1, eaves: 0.3 }),
  daleOldHospitalLong: ward({ pitch: 0.3, sheet: '#96553d', eaves: 0.2 }),
  daleOldHospitalLow: ward({ pitch: 0.3, felt: '#8a6a58', tiles: 1, eaves: 0.3 }),
  daleOldHospitalPale: flat(RED, '#bccabd', { brick: 1, cap: '#c9d5c8' }),
  daleOldHospitalTerrace: flat(RED, '#8f8b86', { brick: 1, cap: '#c4c1b9', noPlant: 1 }),
  // The hospital's main block of before, its kitchen and the hall beside it. Red-brown roofs; of the walls only a strip at the southern end shows, which is as red as brick
  daleOldMain: { style: LAMELLA, walls: [RED], brick: 1, roof: 'flat', felt: '#a0573e', cap: '#a0573e', board: 0.3, plain: 1, noPlant: 1,
    works: [box(-2130, 4410, -2124.2, 4423), box(-2134.3, 4455.5, -2124, 4460.5), box(-2132.5, 4468.5, -2124.5, 4475.5), box(-2133, 4508.5, -2127, 4520)] },
  daleOldKitchen: ward({ pitch: 0.25, felt: '#a4523f', tiles: 1, eaves: 0.2 }),
  daleOldHall: flat(RED, '#5a646c', { brick: 1, cap: '#a35a44', noPlant: 1 }),
  // Houses of after 2000: white ones under pale flat roofs, the others grey, tiled or under blue-green sheet.
  daleNewWhite: { ...southNew, walls: ['#e6e4dc'], felt: '#98a2aa', cap: '#8a949c', fresh: 1, balcony: { cols: ['#d5d8d8'], every: 2, to: [0, -1] } },
  daleNewGrey: { ...southNew, walls: ['#d3d0c6'], felt: '#626f7a', fresh: 1, balcony: { cols: ['#c9cccb'], every: 2 } },
  daleNewTiled: { ...southNew, walls: ['#e0dacb'], roof: 'gabled', pitch: 0.2, felt: '#b2583c', tiles: 1, fresh: 1, balcony: { cols: ['#c9cccb'], every: 2, to: [-1, 0] } },
  daleNewTeal: { ...southNew, walls: ['#d9d6cc'], roof: 'gabled', pitch: 0.15, sheet: '#7d99a3', fresh: 1 },
  // Among the villas in the west: pale boxes with solar cells in two fields; and the club house of the football pitches, pale boards under dark sheet
  daleSunBox: flat('#dfddd6', '#a0b0b0', { solar: { at: [[-3899.3, 4504, -3895.8, 4512, 4.4], [-3889.3, 4507.5, -3885.8, 4515, 5]] }, noPlant: 1 }),
  daleClubHouse: { style: LAMELLA, walls: ['#cdb98f'], plain: 1, roof: 'gabled', pitch: 0.12, sheet: '#4d5a63', eaves: 0.2 },
  daleTower: { ...southTower, felt: '#54626d' },
  lantmilSchool: flat('#a9694f', '#74797c', { brick: 1, cap: '#a35a44' }),
  lantmilSchoolRed: flat('#a9694f', '#a8605c', { brick: 1, cap: '#a35a44' }),
  dalePreschool: flat('#c9b79a', '#7d858b'),
  daleShops: flat('#cfcbbf', '#5f6a71', { cap: '#b9c6bd' }),
  daleSportsHall: works('#a9694f', '#74797c', { cap: '#a35a44' }),
  // A big hall for football under a roof in low steps (the smaller one beside it is `daleWorksDark`); the walls are a guess.
  daleArena: { ...works('#7c868d', '#6f8896'), noPlant: 1, works: VAULT, tower: [{ ring: ARENA.map((v, i) => (i % 2 ? -v : v)), h: 14.1, wall: '#7c868d', gable: '#7c868d', blind: 1, noPlant: 1, deck: '#5b6873', cap: '#5b6873' }] }, daleWaterTank: works('#a5a39b', '#55636a', { plain: 1, blind: 1, gable: '#a5a39b' }),
  daleWorksDark: works('#8f9294', '#57626a'), daleWorksPale: works('#b9bab6', '#66717a'), daleWorksPlum: works('#8c3f3a', '#7a5f70'),
  daleWasteSouth: wasteShed([0, -1]), daleWasteWest: wasteShed([-1, 0]), daleWasteEast: wasteShed([1, 0]),
  southDeck: deck('#8f8d88'), southDeckPale: deck('#aeb0aa'),
  daleOffice: flat('#cfd0cc', '#5f6c77', { seed: 255 }),
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA) look.grounded = 1;

const HOUSES = [
  // Lamellas along Lantmilsgatan, and the yards on both sides of the tram line
  [-2836.6, 4526.8, 'daleSlopeSlab'], [-2624.3, 4539.8, 'daleSlopeSlab'], [-2707.3, 4564.5, 'daleSlopeSlab'], [-2792.4, 4580, 'daleSlopeSlab'], [-2579.6, 4589.1, 'daleSlopeSlab'], [-2661.8, 4595.7, 'daleSlopeSlab'], [-2752.7, 4603.9, 'daleSlopeSlab'],
  [-2869.6, 4580.9, 'daleSlopeSlab'], [-2423.9, 4501.9, 'daleSlopeBlue'], [-2366.3, 4551.8, 'daleSlopeSlab'], [-2432.6, 4657.1, 'daleSlopeBlue'], [-2447.4, 4721.6, 'daleSlopeBlue'],
  [-1938.9, 4557.3, 'daleYardNorth'], [-1947, 4660.8, 'daleYardSouth'], [-2013.5, 4686.2, 'daleYardWest'],
  [-2244.5, 4477.2, 'daleOldHospital'], [-2265.2, 4535, 'daleOldHospitalPale'], [-2252.9, 4544.7, 'daleOldHospitalPale'], [-2254.1, 4529, 'daleOldHospitalTerrace'], [-2223.8, 4547.6, 'daleOldHospital'], [-2223.7, 4612.1, 'daleOldHospital'], [-2177.3, 4580.9, 'daleOldHospital'], [-2177.7, 4644.6, 'daleOldHospital'], [-2111.2, 4589.6, 'daleOldHospitalLong'], [-2011.7, 4543.2, 'daleOldHospitalLow'],
  [-2127.4, 4463, 'daleOldMain'], [-2194.6, 4476.2, 'daleOldKitchen'], [-2148.5, 4423.4, 'daleOldHall'],
  [-2172.8, 4744.3, 'daleNewWhite'], [-2176.8, 4780.4, 'daleNewWhite'], [-2181.9, 4817.9, 'daleNewWhite'], [-1928, 4754.4, 'daleNewGrey'], [-1917.2, 4796.6, 'daleNewGrey'], [-2350.9, 4850.2, 'daleNewGrey'], [-2402.1, 4853.8, 'daleNewGrey'],
  [-2269.2, 4859.1, 'daleNewTiled'], [-2439.8, 4834.2, 'daleNewTeal'], [-2117.6, 4751.6, 'daleTower'],
  [-2395.1, 4799.9, 'lantmilSchoolRed'], [-2366.7, 4813.5, 'lantmilSchoolRed'], [-2371.3, 4762.4, 'lantmilSchool'], [-2338.2, 4802.2, 'lantmilSchool'], [-2281.8, 4783.7, 'lantmilSchool'], [-2412.7, 4781, 'lantmilSchool'], [-2291.6, 4726.4, 'daleSportsHall'],
  [-2038.1, 4619.2, 'dalePreschool'], [-2008.9, 4643.1, 'dalePreschool'], [-2103.1, 4676.5, 'dalePreschool'], [-2754.6, 4702.9, 'daleShops'], [-2064.6, 4837.6, 'daleShops'],
  // The decks. Two of them level with the ground on their upper side, as surveyed: high enough above the lowest corner that this ground stays under the floor
  [-2792.1, 4711.8, 'southDeckPale'], [-2834.5, 4726.9, 'southDeckPale', 49, 1], [-2543.8, 4715, 'southDeck', 83, 1],
  [-2876.8, 4501.4, 'daleWasteSouth'], [-2726.8, 4625.6, 'daleWasteWest'], [-2629.6, 4631.4, 'daleWasteEast'], [-2797.3, 4640.3, 'daleWasteWest'],
  [-3405.7, 4832.4, 'daleArena'], [-3312.5, 4801.5, 'daleWorksDark'], [-3002.4, 4604.2, 'daleWaterTank'], [-2964, 4616.4, 'daleWaterTank'],
  [-3889.8, 4509.4, 'daleSunBox'], [-3422.4, 4593.4, 'daleClubHouse'],
  // East of the motorway
  [-1669.5, 4484.4, 'daleWorksPlum'], [-1580.7, 4509.6, 'daleWorksDark'], [-1652.3, 4533.4, 'daleOffice'], [-1641.3, 4595.9, 'daleOffice'], [-1671.1, 4548.2, 'daleWorksDark'], [-1549.5, 4593.9, 'daleWorksPale'], [-1627.4, 4667.4, 'daleWorksDark'],
  [-1669.2, 4738.4, 'daleWorksPale'], [-1508.2, 4800.2, 'daleWorksDark'], [-1616.2, 4817.6, 'daleWorksPale'], [-1702.2, 4841.7, 'daleWorksDark'], [-1555.8, 4799, 'daleWorksPale'], [-1499.4, 4858.6, 'daleWorksDark'],
];

/** Where the ground floors of houses on the slope stand, by the city's survey. Not of the decks: those have their height above. */
export const FLOORS = SURVEYED.filter(([x, z]) => !HOUSES.some((h) => LOOKS[h[2]].deck && Math.hypot(h[0] - x, h[1] - z) < 2));

/** Houses with their doors, x and z in m: two preschools, and the place to eat by the tram stop. Where the photo has a canopy, cars or tables before the wall. */
const DOORS = [[-2103.1, 4676.5, [-2101.4, 4682, -2114.5, 4672]], [-2008.9, 4643.1, [-2014.7, 4642]], [-1872.9, 4809.6, [-1876.2, 4809.5]]];

/** The cars on the decks, as in parking-west.js: x east, y north. Those in the north of the first are caravans and campers in the photo. */
export const CARS = [
  { on: [-2543.8, -4715], way: [1, 0], cars: [[-2557, -4670], [-2557, -4672], [-2557, -4675.2], [-2557, -4678.5], [-2557, -4684.2], [-2557, -4687.4], [-2557, -4690.6], [-2557, -4693.4], [-2557, -4696.5], [-2557, -4699.5], [-2557, -4703], [-2557, -4706.2],
    [-2543, -4670], [-2543, -4672.8], [-2543, -4684.8], [-2543, -4687.7], [-2543, -4690.6], [-2543, -4693.6], [-2543, -4699.7], [-2543, -4702.7], [-2543, -4706], [-2543, -4709.2],
    [-2529.6, -4671.8], [-2529.6, -4677.6], [-2529.6, -4683.5], [-2529.6, -4686.5], [-2529.6, -4689.6], [-2529.6, -4692.4], [-2529.6, -4695.3], [-2529.6, -4698.3], [-2529.6, -4701.2], [-2529.6, -4704],
    [-2557.5, -4722.9], [-2557.5, -4729.6], [-2557.5, -4739.7], [-2557.5, -4746.8], [-2557.5, -4749.3], [-2557.5, -4756.6],
    [-2545.5, -4717.5], [-2545.5, -4722.5], [-2545.5, -4737], [-2545.5, -4739.5], [-2545.5, -4742], [-2545.5, -4748.7], [-2545.5, -4753.6], [-2545.5, -4757.2],
    [-2540.5, -4720.2], [-2540.5, -4722.8], [-2540.5, -4725.4], [-2540.5, -4732.5], [-2540.5, -4739.5], [-2540.5, -4741.9], [-2540.5, -4744.3], [-2540.5, -4756.4],
    [-2529.6, -4715.8], [-2529.6, -4718.3], [-2529.6, -4720.8], [-2529.6, -4723.2], [-2529.6, -4725.6], [-2529.6, -4728], [-2529.6, -4730.4], [-2529.6, -4739.9]] },
  { on: [-2792, -4712], way: [0.18, -0.98], cars: [[-2799.2, -4679], [-2792.3, -4677.8], [-2789.6, -4677.3], [-2787, -4676.9], [-2800, -4690.7], [-2797.5, -4690.2], [-2794.7, -4689.3], [-2792.2, -4688.8], [-2787.5, -4687.7], [-2786.3, -4693.2], [-2798.6, -4695.9], [-2791.4, -4694.2], [-2801.4, -4709.3], [-2796.3, -4707.9], [-2789.7, -4725.2], [-2788.7, -4730.6], [-2793.8, -4731.3], [-2779.6, -4722.4], [-2798.1, -4743.2], [-2795.4, -4742.8], [-2787.1, -4742], [-2778.8, -4740.6], [-2775.9, -4739.8]] },
  { on: [-2834.5, -4727], way: [0.18, -0.98], cars: [[-2845.8, -4714.2], [-2845.6, -4725], [-2842.3, -4724.5], [-2839.4, -4723.3], [-2838.3, -4728.5], [-2829.1, -4721.8], [-2842.7, -4741.6], [-2834.4, -4740], [-2831.8, -4739.7]] },
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    if (b.r[0][1] > -44500) continue;
    const floor = houseAt(FLOORS, b.r[0]), doors = houseAt(DOORS, b.r[0]);
    if (floor) b.floor = floor[2];
    if (doors) b.doors = doors[2];
    if (LOOKS[b.look]?.works === VAULT) b.h = b.e = LOW * 10; // the data has the height of the hall for all of it
    if (LOOKS[b.look]?.gates) b.hut = 1; // a door as a shed has them
  }
  keepDecks(buildings, LOOKS);
  return found;
}
