// The blocks round Spanjoletten at Fixfabriken in Majorna (T39): Sannaparken of 2022, the two blocks like it to the west and south, and the old wire works with its chimney.
// Photos, roofs and the city's surveyed roof edges: docs/reference/fixfabriken.md. Each block has two pairs of tall houses under steep gables, one pair at its western corner and one at its eastern, and low rows
// between them whose ridge turns with the street. The walls of the southern block are only known from the air and from afar, and how steep the rows' roofs are is a guess.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';

const NW = [-0.74, 0.67], SE = [0.74, -0.67], SW = [-0.67, -0.74], NE = [0.67, 0.74]; // [east, north]
const SANNA = ['#9c7664', '#8b8f9a'], WEST = ['#925f4d', '#969da2'], SOUTH = ['#a37562', '#a35a49']; // brick, sheet
const GREY = { cols: ['#8d9395'], every: 3, from: 1, both: 1, min: 12 };

const brick = ([wall, sheet], more) => ({ style: LAMELLA, walls: [wall], brick: 1, fresh: 1, sober: 1, stack: 0, roof: 'gabled', sheet, cap: sheet, eaves: 0.15, balcony: GREY, ...more });
/** A tall house: its ridge from [x, y] to [-x, y] and so on, metres from the middle of the box round it, `up` over the eaves; a dormer on the front that looks towards `to` and is `min` metres long. */
const tall = (skin, ends, up, to, min = 13) => brick(skin, { fold: ends.map((p) => [...p, up]), art: [{ kind: 'brickDormer', to, min, hex: skin[0], lid: skin[1] }] });
/** A low row round a corner: where its ridge begins, turns and ends, [x, z], and half its width. */
const row = (skin, points, half, more) => brick(skin, { turn: [...points.map(([x, z]) => [x, -z]), half], pitch: 0.62, ...more });

/** The works' chimney stands beside the house: x, z and half its thickness, m. features/fixfabriken.js makes it solid. */
export const CHIMNEY = { x: -3469.2, z: 2271.2, r: 1.05 };
const WORKS = '#987461';
const works = ({ art = [], ...more }) => ({ style: INDUSTRY, walls: [WORKS], brick: 1, blind: 1, gable: WORKS, plain: 1, noPlant: 1, stack: 0, lights: 0, art: [{ kind: 'brickFoot', hex: WORKS, min: 0.5 }, ...art], ...more });
const FELT = { roof: 'flat', cap: '#3f4448', deck: ['#565e65'] };

export const LOOKS = {
  sannaWestHigh: tall(SANNA, [[6.1, 7.1], [-6.2, -6.8]], 6.6, NW),
  sannaWestLow: tall(SANNA, [[6.9, -3.9], [-6.8, 7.8]], 7.4, SW),
  sannaEastHigh: tall(SANNA, [[-6.2, 5.7], [6.2, -5.7]], 7, SW),
  sannaEastLow: tall(SANNA, [[6, 8.9], [-6, -4.5]], 6.8, NW, 9),
  sannaNorth: row(SANNA, [[-3367.2, 2337.8], [-3352.2, 2321.2], [-3327.3, 2343.8]], 6.7),
  sannaSouth: row(SANNA, [[-3365.2, 2362.9], [-3344.5, 2381.1], [-3326.3, 2368]], 7, { cells: [{ at: [[-3362, 2371.3], [-3350.7, 2381.2], [-3348.7, 2379], [-3360, 2369.1]], rows: 3, cols: 14, fill: [0.96, 0.97] }] }),
  sannaShed: { style: LAMELLA, walls: ['#7d6048'], blind: 'boards', gable: '#7d6048', shut: 1, plain: 1, noPlant: 1, stack: 0, roof: 'flat', cap: '#6d5a48', deck: ['#7b6a55'] },
  fixWestHigh: tall(WEST, [[-6, -6.6], [6, 6.5]], 6.8, NW),
  fixWestLow: tall(WEST, [[6, -3.3], [-6, 7.5]], 7.5, SW),
  fixEastHigh: tall(WEST, [[6.3, -5.7], [-6.2, 5.8]], 6.9, SW),
  fixEastLow: tall(WEST, [[6, 8.8], [-5.9, -4.5]], 6.8, NW, 9),
  fixNorth: row(WEST, [[-3470.1, 2338.4], [-3449.5, 2315.5], [-3428.4, 2334.1]], 6.9),
  fixSouth: row(WEST, [[-3469, 2361.8], [-3444, 2377], [-3427.3, 2358.4]], 7),
  redWestHigh: tall(SOUTH, [[4.9, 5.5], [-4.9, -5.5]], 6.4, NW),
  redWestLow: tall(SOUTH, [[6.8, -4], [-6.8, 8.4]], 6.5, SW),
  redEastHigh: tall(SOUTH, [[-5.3, 4.8], [5.3, -4.9]], 6.6, SW),
  redEastLow: tall(SOUTH, [[5.7, 8.3], [-5.7, -4.2]], 6.5, NW, 9),
  redNorth: brick(SOUTH, { fold: [[7.4, 8.3, 3.9], [-7.3, -8.1, 3.9]] }),
  redNorthEast: brick(SOUTH, { fold: [[-14.7, 11.3, 4], [10.6, -11.3, 4]] }),
  redSouth: row(SOUTH, [[-3410.8, 2402], [-3392.2, 2418.8], [-3375.3, 2406.8]], 6.5),
  wireLarge: works({ ...FELT, art: [{ kind: 'steelWindows', every: 5.4, w: 3.2, rows: [[1.2, 3.4, 3], [5.4, 7.6, 3]] }], works: [
    { at: [-3533, 2317, -3527.6, 2312.4, -3525.4, 2315, -3530.8, 2319.6], skin: 'panel', walls: 0.4, rise: 0.5, rows: 3, fill: 0.9 },
    { at: [-3526.6, 2324.4, -3521.2, 2329, -3519.4, 2326.8, -3524.8, 2322.2], skin: 'redTile', walls: 1.6 },
  ] }),
  wireHall: works({ ...FELT, art: [{ kind: 'steelWindows', to: NW, min: 6, every: 9, w: 5.2, rows: [[4.6, 8, 2]], frame: '#dcdcd6' }, { kind: 'steelWindows', to: SE, every: 5, w: 3.2, rows: [[1.2, 3.4, 3], [5.4, 7.6, 3]] },
    { kind: 'worksChimney', near: [-3469.1, -2274.8], min: 3, at: [CHIMNEY.x, -CHIMNEY.z], r: CHIMNEY.r, top: 19.7, dark: 11.2, hues: ['#5b4238', '#9a6a52'] }] }),
  wireEnd: works({ roof: 'gabled', pitch: 0.3, sheet: '#363a3d', cap: '#2c2f31', eaves: 0.35, art: [{ kind: 'steelWindows', min: 6, every: 3.45, w: 2.95, rows: [[1.1, 4, 5], [5.7, 7.2, 2]] }] }),
  wireLow: works(FELT),
  wireShed: works(FELT),
};

/** Middle of the box round each house (x east, z south, metres), its look, and its height in decimetres where the city's survey has another one than the map, with the floors that fit it. */
const HOUSES = [
  [-3373.5, 2344.7, 'sannaWestHigh', 317, 1, undefined, 10], [-3371.9, 2359, 'sannaWestLow', 249, 1, undefined, 8], [-3321.1, 2349.4, 'sannaEastHigh', 274, 1, undefined, 9], [-3320.3, 2363.6, 'sannaEastLow', 204, 1, undefined, 7],
  [-3347.2, 2331.7, 'sannaNorth', 118, 1, undefined, 4], [-3345.6, 2373.7, 'sannaSouth', 134, 1, undefined, 4], [-3355.5, 2344.1, 'sannaShed', 35, 1],
  [-3476.1, 2344.8, 'fixWestHigh', 413, 1, undefined, 14], [-3475, 2358.6, 'fixWestLow'], [-3422.2, 2339.8, 'fixEastHigh'], [-3421.4, 2353.9, 'fixEastLow'], [-3449.4, 2326.1, 'fixNorth'], [-3448.1, 2369.8, 'fixSouth'],
  [-3419.4, 2384.2, 'redWestHigh'], [-3417.6, 2398, 'redWestLow'], [-3369.1, 2389.6, 'redEastHigh'], [-3369.8, 2402.7, 'redEastLow'], [-3407.2, 2370.6, 'redNorth'], [-3384.9, 2373.7, 'redNorthEast'], [-3392.8, 2412.1, 'redSouth'],
  [-3514.8, 2318.3, 'wireLarge'], [-3476, 2292.7, 'wireHall'], [-3460, 2273.3, 'wireEnd'], [-3461.4, 2287.9, 'wireLow'], [-3484.9, 2275.9, 'wireShed'],
];

const SURVEYED = HOUSES.filter((h) => h[3]);
const LEVELS = { wireHall: 18.4, wireEnd: 17.1, wireLow: 17.1 }; // m over the game's sea, by the surveyed feet of the walls
/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.filter(([, , look]) => look in LEVELS).map(([x, z, look]) => [x, z, LEVELS[look]]);

export function settle(buildings) {
  settleHouses(buildings, HOUSES, LOOKS); keepDecks(buildings, LOOKS);
  for (const b of buildings) {
    if (houseAt(SURVEYED, b.r[0])) b.e = b.h; // measured at the eaves: a pitched roof starts there, see isMeasured()
    if (b.look in LEVELS) { b.floor = LEVELS[b.look]; b.exact = 1; }
  }
}
