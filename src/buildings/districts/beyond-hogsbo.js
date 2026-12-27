// Beyond the southern edge of the map (pipeline/beyond_edge.py): Högsbotorp and Högsbohöjd as far as Lantmilsgatan.
// Roofs and the walls that face south were read by eye off the city's aerial photo of 2025; the other walls are taken to be like them.
// The villas and terraces west and south of Grimmered are in grimmered.js.
import { PARAPET } from '../roofs.js';
import { INDUSTRY, LAMELLA } from '../styles.js';
import { LOOKS as HOGSBO } from './hogsbo.js';
import { LOOKS as HOJD } from './hogsbohojd.js';
import { settleHouses } from './settle.js';

const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.4, tiles: 1, felt: '#8a6a62', eaves: 0.35, balcony: { cols: ['#d8d5ca'], every: 3 }, ...more });

// Long slabs under a hipped roof of blue-grey sheet, whose stairwells rise through the eaves as flat bays that run back to the ridge. `z`: the middles of the bays on the east front.
const marklands = (x, z, bays) => slab('#ab9875', {
  brick: 1, roof: 'hipped', pitch: 0.38, tiles: undefined, sheet: '#67767f', eaves: 0.12, gable: '#e3d29b', balcony: { cols: ['#c9ccc6'], every: 2, long: 1, to: [-1, 0] },
  frontons: z.map((at) => ({ at: [x, -at], bays, storey: 1, gable: [[1, 0], [0, 0.1]], sheet: '#67767f', deep: 7 })),
});

// One of three in a row, each a floor higher than the next one down the hill, with a dark box on its roof.
const step = (h, x, z) => slab('#ddd5c2', {
  roof: 'flat', tiles: undefined, felt: '#3a4042', cap: '#4a5052', board: 0.3, balcony: { cols: ['#c9b9a0'], every: 2 }, noPlant: 1,
  tower: { ring: [[-3.6, -3.4], [3.6, -3.4], [3.6, 3.4], [-3.6, 3.4]].flatMap(([a, b]) => [x + a * 0.88 + b * 0.47, -(z + a * -0.47 + b * 0.88)]), h: h + 2.4, blind: 1, gable: '#4a5052', wall: '#4a5052', cap: '#59636c' },
});
const TILES = '#b5714f';

// Solar panels on the slopes of a roof all round a yard, which `solar` can't do: wedges of `works` just above the sheet. Each: its two corners nearest the eaves, metres from there to
// the eaves and to its upper edge, and the way up, [east, south].
const CARE_PITCH = 0.3;
const field = ([ax, az], [bx, bz], low, high, [ux, uz]) => ({
  at: [ax, az, bx, bz, bx + ux * (high - low), bz + uz * (high - low), ax + ux * (high - low), az + uz * (high - low)], skin: 'panel', walls: PARAPET + 0.15 + CARE_PITCH * low, rise: CARE_PITCH * (high - low), ridge: 1,
});
const CARE_PANELS = [
  ...[[-2250.8, -2244.1], [-2243.2, -2235.3], [-2234.1, -2222.4], [-2221.5, -2219]].map(([a, b]) => field([a, 4167.8], [b, 4167.5], 1.9, 7.2, [0, -1])), // the south wing
  ...[[4119.5, 4124.5], [4124.9, 4134.5], [4143.2, 4148.6], [4148.9, 4156.2]].map(([a, b]) => field([-2262.6, a], [-2262.2, b], 1.8, 5, [1, 0])), // the west wing, outside
  ...[[4126, 4135], [4141.5, 4149]].map(([a, b]) => field([-2251, a], [-2250.7, b], 1, 3.6, [-1, 0])), // and towards the yard
  ...[[-2246, -2239.2], [-2238.2, -2227.1], [-2226.5, -2219]].map(([a, b]) => field([a, 4121], [b, 4120.6], 0.9, 3.4, [0, -1])), // the north wing, towards the yard
];

// The heads of the stairs on the long curve: the middle of its outer side in the survey, the way into the house, how wide and how deep.
const head = ([x, z, turn, wide, deep]) => {
  const a = (turn * Math.PI) / 180, [ix, iz] = [Math.cos(a), Math.sin(a)], w = wide / 2;
  return { ring: [[0.2, -w], [deep, -w], [deep, w], [0.2, w]].flatMap(([d, u]) => [x + ix * d - iz * u, -(z + iz * d + ix * u)]), h: 20.4, blind: 1, gable: '#474c50', wall: '#474c50', cap: '#3f4448', top: '#4a5055' };
};
const CURVE_HEADS = [[-2320.6, 4135.1, -25, 3.2, 2.4], [-2312.7, 4151.7, -25, 4, 4.4], [-2305.2, 4168, -23, 3.2, 2.4], [-2299.4, 4184.8, -17, 3.2, 2.4], [-2295.3, 4202, -9, 4, 4.4], [-2293.6, 4219.8, -3, 3.2, 2.4],
  [-2310.3, 4130.3, 155, 1.9, 1.7], [-2302.4, 4146.9, 155, 1.9, 1.7], [-2294.8, 4163.8, 157, 2.2, 1.7], [-2288.7, 4181.9, 163, 2.3, 1.7], [-2284.4, 4200.3, 171, 2.2, 1.7], [-2282.1, 4219, 177, 2.3, 1.7]].map(head);

export const LOOKS = {
  southStepNorth: step(14.7, -2574, 4345), southStepMid: step(17.7, -2584, 4365), southStepSouth: step(20.5, -2593.5, 4383),
  // Grey felt, a glazed ridge along the south side, the stairs in a tower on the north side, balconies to the south.
  southGlazed: slab('#dfdbd0', {
    roof: 'flat', tiles: undefined, felt: '#6d7175', cap: '#6d767d', board: 0.3, noPlant: 1, balcony: { cols: ['#d8d5ca'], every: 1, long: 1, to: [0, -1] },
    works: [{ at: [-1962, 4308.2, -1928, 4308.2, -1928, 4312.2, -1962, 4312.2], skin: 'glass', walls: 0.4, rise: 0.6 }],
    tower: { ring: [-1946.9, -4296.9, -1941.8, -4296.9, -1941.8, -4305.5, -1946.9, -4305.5], h: 20.4, wall: '#a9b2b8', cap: '#a9b2b8' },
  }),
  southOffice: slab('#c9b79a', { roof: 'flat', tiles: undefined, sheet: TILES, skirt: [1.7, 0.7, '#5f6d77'], plain: 1, balcony: undefined }),
  southOfficeWest: slab('#c9b79a', { roof: 'skillion', pitch: 0.15, falls: [-2000, -4445], tiles: undefined, sheet: '#a8615a', eaves: 0.2, plain: 1, shut: 1, balcony: undefined }),
  southTiled: { ...HOGSBO.hogsboShed, walls: ['#7c5d53'], brick: 1, cap: undefined, roof: 'gabled', pitch: 0.4, felt: TILES },
  southCare: slab('#e2ddd0', { hall: 4, roof: 'hipped', pitch: CARE_PITCH, tiles: 2, sheet: '#a4afb0', plain: 1, balcony: undefined, works: CARE_PANELS }),
  // Two wings under tiles and a broad roof between them, all with ridges of one height.
  southHall: slab('#b98f78', { brick: 1, pitch: 0.37, ridge: [0, 1], tiles: undefined, felt: TILES, plain: 1, balcony: undefined }),
  southHallMiddle: slab('#b98f78', { brick: 1, pitch: 0.19, ridge: [1, 0], tiles: undefined, felt: TILES, plain: 1, balcony: undefined }),
  southShop: slab('#b7b3a8', { roof: 'flat', tiles: undefined, felt: '#66757f', cap: '#c9ced1', board: 0.3, plain: 1, balcony: undefined,
    tower: { ring: [-1796.6, -4202, -1784.5, -4202, -1784.5, -4209, -1796.6, -4209], h: 8.2, wall: '#66757f', cap: '#c9ced1' } }),
  southSchool: slab('#a86a52', { brick: 1, roof: 'flat', tiles: undefined, felt: '#59646d', cap: '#a35a44', board: 0.3, plain: 1, balcony: undefined,
    tower: { ring: [-2194, -4296.4, -2171.8, -4295.4, -2171.5, -4302.6, -2194, -4303.4], h: 4.6, wall: '#59646d', cap: '#59646d' } }),
  southSports: { style: INDUSTRY, walls: ['#96463a'], roof: 'flat', felt: '#2f3437', cap: '#4a5052', noPlant: 1,
    solar: { at: [[-3032.3, 4185.9, -3028.8, 4202.8, 7.8], [-3028.2, 4203.9, -3023.9, 4221.7, 7.8], [-3020.7, 4184.4, -3017.2, 4200, 7.8], [-3016.6, 4201.1, -3013.2, 4218.9, 7.8]] } },
  marklandsSouth: marklands(-1882.2, [4193.5, 4217.1, 4240.8, 4264.7, 4288.2, 4311.8], 3),
  marklandsMid: marklands(-1823.6, [4123.9, 4141.3, 4158.7, 4176.2], 2),
  marklandsNorth: marklands(-1767.8, [4052.3, 4069.7, 4093.3, 4110], 2),
  southWhite: slab('#e2ddd0', { hall: 3 }),
  southBrick: slab('#b98f78', { hall: 3, brick: 1 }),
  // The long curve along Axel Dahlströms gata, six floors under low sheet.
  // Along both eaves the heads of the stairs, dark boxes of sheet, larger on the west side. The stairwells below those stand a little out of the wall; that is not drawn.
  southCurve: slab('#ddd5bd', { roof: 'hipped', pitch: 0.12, tiles: undefined, sheet: '#6f625e', tower: CURVE_HEADS }),
  // Yellow brick under low hipped roofs of dark sheet, balconies on both sides. `southRaised`: the four with two white floors more on top.
  // The walls after an oblique photo in the city museum's book on the area: docs/reference/suburbs.md
  southDark: slab('#c0a678', { brick: 1, roof: 'hipped', pitch: 0.25, tiles: undefined, sheet: '#555c63', balcony: { cols: ['#d8d5ca'], every: 2 } }),
  southRaised: slab('#e6e4dc', { foot: [11.7, '#c0a678', 1], roof: 'hipped', pitch: 0.25, tiles: undefined, sheet: '#4d5a64', balcony: { cols: ['#e4e4e0'], every: 2 } }),
  southPoint: slab('#a8735f', { brick: 1, roof: 'hipped', pitch: 0.4, tiles: undefined, sheet: '#5b6166', hood: [2.2, 1.8, 1.6, '#5f666b'], balcony: { cols: ['#d8d5ca'], every: 2 } }),
  southTower: slab('#ddd5c2', { roof: 'flat', tiles: undefined, felt: '#3a4042', cap: '#4a5052', board: 0.3, balcony: { cols: ['#c9b9a0'], every: 2 } }),
  southNew: slab('#dfdbd0', { roof: 'flat', tiles: undefined, felt: '#59636c', cap: '#6d767d', board: 0.3 }),
  southGarage: { ...HOGSBO.hogsboShed, walls: ['#7c5d53'], brick: 1, cap: '#3f474b', felt: '#3f474b' },
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA) look.grounded = 1;

// Middle of each house (x east, z south, metres) and its look.
const HOUSES = [
  [-2949, 4156, 'hojdPoint'], [-2908, 4161, 'hojdPoint'], [-2522, 4151, 'bankYellow'], // the last of the six on Bankogatan; its colour is a guess, as theirs
  [-2042, 4240, 'torpCourt'], [-1775, 4082, 'marklandsNorth'], [-1831, 4150, 'marklandsMid'], [-1889, 4254, 'marklandsSouth'],
  [-1959, 4235, 'southPoint'], [-1959, 4271, 'southPoint'], [-1946, 4306.5, 'southGlazed'],
  [-2304, 4176, 'southCurve'], [-2343, 4125, 'southWhite'], [-2375, 4145, 'southWhite'], [-2400, 4163, 'southWhite'],
  [-2439, 4205, 'southWhite'], [-2445, 4145, 'southWhite'], [-2399, 4209, 'southWhite'], [-2390, 4255, 'southWhite'], [-2346, 4251, 'southWhite'],
  [-2416, 4297, 'southWhite'], [-2370, 4298, 'southWhite'], [-2325, 4297, 'southWhite'], [-2559, 4190, 'southWhite'], [-2538, 4198, 'southWhite'], [-2580, 4181, 'southWhite'],
  [-2562, 4243, 'southWhite'], [-2559, 4258, 'southWhite'], [-2557, 4273, 'southWhite'], [-2538, 4307, 'southWhite'],
  [-2225, 4192, 'southBrick'], [-2225, 4273, 'southBrick'], [-2214, 4224, 'southNew'], [-2259, 4231, 'southNew'], [-2538, 4438, 'southNew'],
  [-2758, 4300, 'southRaised'], [-2697, 4296, 'southRaised'], [-2770, 4390, 'southRaised'], [-2703, 4442, 'southRaised'], [-2866, 4452, 'southDark'], [-2654, 4455, 'southDark'],
  [-1930, 4457, 'southDark'], [-2600, 4283, 'southTower'], [-2590, 4327, 'southTower'], [-2574, 4345.4, 'southStepNorth'], [-2583.6, 4365.2, 'southStepMid'], [-2593.4, 4383.9, 'southStepSouth'],
  [-1855, 4216, 'southGarage'], [-1826, 4216, 'southGarage'], [-1805, 4254, 'southGarage'], [-1871, 4255, 'southGarage'], [-1842, 4291, 'southGarage'], [-2527, 4227, 'southGarage'], [-2449, 4289, 'southGarage'],
  [-1802.5, 4114, 'southTiled'], [-1802.5, 4122, 'southGarage'], [-1855.3, 4182.8, 'southTiled'], [-2149.5, 4264, 'southHall'], [-2170.5, 4264.5, 'southHall'], [-2160, 4265.5, 'southHallMiddle'], [-1796.7, 4197, 'southShop'], [-2239.9, 4137, 'southCare'],
  [-1818.6, 4463.9, 'southOffice'], [-1829.6, 4445.2, 'southOfficeWest'], [-2187, 4308.1, 'southSchool'], [-3023.4, 4203.9, 'southSports'],
];

// The curved house has sheet of three colours: grey on its eastern slope down to the second bend, reddish on the southern hip, brown on the rest; no chimneys (aerial photo of 2025).
const CURVE_SHEETS = [
  { kind: 'slope', at: [-2294.5, 4174.3], end: [-2297, 4186, -2287, 4181.5], col: '#6f7980' },
  { kind: 'slope', at: [-2287.4, 4231], col: '#7a544a' },
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, { ...HOGSBO, ...HOJD, ...LOOKS });
  for (const b of buildings) if (b.look === 'southCurve') b.tops = CURVE_SHEETS;
  return found;
}
