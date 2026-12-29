// The new villas on the hill north of Skälltorp, the red rows of Oxerödsgatan and the works along the railway, x -1000 to 0, z -4000 to -3562 (T72). Outlines, heights and roofs: pipeline/far/skalltorp-north.json.
// Roofs, solar panels and the walls that look white are read off the city's aerial photo of 2025; no photo from the street was found, so all other walls, doors and windows are a guess: docs/reference/skalltorp-north.md.
import { LAMELLA, MODERN, PLAIN } from '../styles.js';
import { hall, office, ridged, tent } from './backa-works.js';
import { PAINT, WHITE } from './grimmered.js';
import { FLAT, houseBeside } from './grimmered-annexes.js';
import { boxMiddle, houseAt, nameLooks, settleHouses } from './settle.js';

const NIGHT = '#4c555d', SHADE = '#66737d', CLOTH = '#e8ebe9', PALE = '#c3c8c8', GREY = '#a4acb0', DARK = '#66727a', SHEET = '#5d6973';
const NEW = { white: '#e6e4dd', pale: '#cfcdc4', grey: '#9ea3a2', dark: '#6a7071' };
const box = (wall) => ({ style: LAMELLA, fresh: 1, villa: 1, walls: [wall], brick: 0, plain: 1, stack: 0, lights: 0, noPlant: 1 });
/** Villas of the estate of after 2000: smooth walls, two floors, a low ridge under smooth felt. */
const villas = (wall, sheet, at) => at.map(([x, z]) => [x, z, { ...box(wall), roof: 'gabled', pitch: 0.2, eaves: 0.25, soffit: NEW.white, sheet }, 0, 0, sheet, 2]);
/** Their neighbours down the slope, one floor from the street. */
const low = (wall, at, more) => at.map(([x, z]) => [x, z, { ...box(wall), roof: 'flat', cap: '#7d868c', board: 0.25, ...more }, 0, 0, SHADE, 1]);
const cells = (x, z, wall, at) => low(wall, [[x, z]], { solar: { at } })[0];
const TILE = '#cd8262';
/** Rows of the red street: a floor and an attic with dormers under tiles. */
const rows = (at) => at.map(([x, z]) => [x, z, { style: LAMELLA, walls: ['#e2d8c2'], brick: 0, plain: 1, tiles: 1, roof: 'gabled', pitch: 0.6, eaves: 0.3, stack: 0, lights: 0 }, 0, 0, TILE, 1]);
/** What stands before their doors, under the same tiles. */
const porch = (at) => at.map(([x, z]) => [x, z, { style: PLAIN, plain: 1, walls: ['#e2d8c2'], tiles: 1, roof: 'gabled', pitch: 0.35, eaves: 0.2, stack: 0, noPlant: 1 }, 0, 0, TILE]);
const garages = (x, z) => [x, z, { style: PLAIN, plain: 1, walls: ['#d9d2c2'], tiles: 1, roof: 'gabled', pitch: 0.2, eaves: 0.2, stack: 0, noPlant: 1, gates: [-0.46, 0.89] }, 0, 0, '#c98a6c'];
const hipped = (x, z, wall, sheet, floors) => office(x, z, wall, sheet, floors, { roof: 'hipped', pitch: 0.35, sheet, eaves: 0.5, noPlant: 1 });

const { LOOKS: NAMED, named: HOUSES } = nameLooks('skalltorpNorth', [
  ...villas(NEW.white, NIGHT, [[-646.8, -3979.2], [-629, -3997.8], [-578.6, -3978.6], [-562, -3977.6], [-538.9, -3975], [-458.6, -3984.3], [-479.2, -3957.8]]),
  ...villas(NEW.white, NIGHT, [[-460.1, -3949.1], [-432.1, -3939.9]]).map((h) => [...h.slice(0, 6), 1]), // measured: 3 m to the eaves
  ...villas(NEW.white, SHADE, [[-586, -3851.9], [-342.1, -3863.7], [-347.1, -3842.2], [-329.4, -3789.6], [-363.5, -3754.4], [-335.8, -3740.6], [-332.9, -3883.6]]),
  ...villas(NEW.pale, SHADE, [[-203.9, -3988.3], [-232.3, -3966.8], [-250.8, -3947.7], [-539.9, -3942.8], [-573.4, -3893.8], [-605.4, -3876.1], [-587.7, -3881.8], [-283.1, -3865.1], [-590.9, -3806.2], [-585.1, -3789.9], [-585, -3769.1],
    [-297.6, -3705.4], [-277.5, -3695.8], [-261.1, -3677.9], [-253.2, -3657.1]]),
  ...villas(NEW.grey, SHADE, [[-518, -3926.4], [-513.2, -3937.1], [-527.8, -3905.2], [-523, -3915.8], [-627.8, -3855.2], [-622.8, -3865.8], [-632.9, -3844.7], [-262.4, -3921.7], [-352.2, -3820.8], [-323.1, -3811.6], [-356.9, -3799.6]]),
  ...villas(NEW.dark, SHADE, [[-541.2, -3887.2], [-567, -3863.5], [-558.4, -3871.3], [-549.8, -3879.3], [-619.3, -3811.2], [-614.2, -3821.8], [-609.2, -3832.2], [-604.2, -3842.9], [-624.3, -3800.7], [-273.2, -3896.9], [-558.2, -3907.7]]),
  ...low(NEW.white, [[-521, -3970.1], [-499, -3963.3]]).map((h) => [...h.slice(0, 6), 2]), // these two are as tall as those with a ridge
  ...low(NEW.pale, [[-191.7, -3967.3], [-229.9, -3931.8], [-360.1, -3774.8], [-293.2, -3735.9]]), ...low(NEW.grey, [[-602.4, -3946.8], [-546, -3923.2]]),
  cells(-215.1, -3955.4, NEW.pale, [[-219.9, -3952.1, -211.2, -3959.8, 6]]), cells(-237.8, -3906.4, NEW.grey, [[-239.2, -3902.4, -237.6, -3911.6, 6.3]]), cells(-254.6, -3875.6, NEW.pale, [[-256.9, -3870.3, -252.3, -3881.1, 7]]),
  cells(-330.8, -3770.4, NEW.pale, [[-336.7, -3771, -324.8, -3769.1, 5.6]]), cells(-273.8, -3724.6, NEW.pale, [[-279.1, -3727, -268.6, -3721.9, 4]]),
  // Two blocks of homes round a yard by Bergartsgatan
  ...[[-486.7, -3883.8, 2], [-442.7, -3887.3, 1]].map(([x, z, floors]) => [x, z, { style: LAMELLA, fresh: 1, walls: [NEW.pale], brick: 0, plain: 1, roof: 'flat', cap: '#6d777e', board: 0.3, stack: 0, noPlant: 1 }, 0, 0, SHADE, floors]),
  ...rows([[-111.8, -3889.1], [-117, -3872.4], [-114.8, -3856.7], [-86.2, -3869.8], [-111.1, -3839], [-90, -3810.6], [-64.3, -3830.2]]),
  ...porch([[-103, -3889.8], [-108.5, -3878], [-108.1, -3871.7], [-106.2, -3862.2], [-105.9, -3855.8], [-102.7, -3845.2], [-95.3, -3875.7], [-94.8, -3867.8], [-94.4, -3860.9], [-102.2, -3838.8], [-98.8, -3818.9], [-92.6, -3819.3],
    [-84, -3819.7], [-73.5, -3836.1], [-73, -3828.2], [-72.6, -3821.9]]),
  garages(-19.2, -3785.6), garages(-22.8, -3804.2),
  // The preschool: three corners, white sheet on top
  [-213.1, -3690.2, { style: LAMELLA, fresh: 1, walls: [NEW.white], brick: 0, plain: 1, roof: 'flat', cap: '#e4e7e8', board: 0.4, stack: 0 }, 0, 0, '#c9d6da', 2],
  // The works, from north to south
  hall(-913.5, -3993.2, CLOTH, { cap: CLOTH, noPlant: 1 }), hall(-892.3, -3985.3, GREY, { solar: { at: [[-887.5, -3999, -884.5, -3985, 12], [-889.5, -3982, -885, -3959, 22]] } }, SHEET),
  hipped(-874.5, -3901.8, '#cdbf9f', '#5b6872', 3), tent(-889.5, -3851.6), hall(-859.2, -3820.6, PALE, {}, SHEET), tent(-884.2, -3777), hall(-866, -3754.9, DARK, { noPlant: 1 }),
  ridged(-832.8, -3762.9, PALE, SHEET), ridged(-869.2, -3716.2, PALE, '#bccaca', { pitch: 0.1 }), hall(-844, -3717.2, GREY, {}, SHEET), ridged(-822.2, -3721.4, GREY, SHEET), ridged(-857.3, -3666.9, PALE, '#bccaca', { pitch: 0.1 }),
  hipped(-810.5, -3681.6, '#8a5a48', '#6f6c69', 2), ridged(-823.6, -3647.2, GREY, SHEET), ridged(-827.3, -3600.7, GREY, SHEET),
]);
/** What is built onto the villas has their walls: one look for each colour. */
const ROOM = 'skalltorpNorthRoom';
export const LOOKS = { ...NAMED, ...Object.fromEntries(Object.values(NEW).map((wall) => [ROOM + wall, { ...box(wall), villa: 0, ...FLAT, cap: '#7d868c' }])) };

// [x, z of the middle of the house, fields of solar panels in the words of panels.js]
export const PANELS = [
  [-647, -3979, '-5.2:-3.6,-4.3:-0.4 -2:5.2,-4.3:-0.4'], [-629, -3998, '-5.2:5.2,-4.3:-0.4'], [-579, -3979, '-4.6:5.8,0.6:3.6 -5.8:-0.6,-3.8:-0.6 0.8:6,-3.8:-0.6'], [-562, -3978, '-5:5.7,-4.8:-0.7'],
  [-539, -3975, '-5.6:-0.6,-3.6:-0.4 -5.6:5.4,0.8:4.2'], [-460, -3949, '-6.8:-1.6,-4:-0.6 -0.4:7,-3.2:-0.6'], [-558, -3908, '-5:4.8,-4.2:-0.4 0.4:5,1.8:4.2 -2.6:-0.6,1.2:3.6'],
  [-273, -3897, '-5.2:-1.2,-4.2:-0.8 -0.8:5.2,-3.6:-0.4'], [-262, -3922, '-5.1:-1.8,-3.6:-0.4 -0.2:5.1,-3.6:-0.4'], [-605, -3876, '-4.4:0.4,-4.4:-0.6 1.4:5,-4.4:-0.6'],
  [-283, -3865, '-5.2:-0.2,-4.3:-0.5 1.2:5.2,-4.3:-0.5'], [-604, -3843, '0.6:5.4,-1.8:3.8 -5.6:-2.6,1.4:3.8 -5.7:-0.6,-3.8:-1.6'], [-352, -3821, '-4.8:-1.4,-4.4:-0.4 0.4:5.2,-4.4:-0.4 -1.2:5.2,2.4:4.4'],
  [-875, -3902, '-8:12,14.5:21 -14:6,4.5:10.5 5:11,-17:-2'],
  // the older villas
  [-68, -3729, '-6.5:6.4,-4.6:-1.6'], [-111, -3695, '-5.6:-1.6,-4:-0.6 3:5.6,-4:-0.6'], [-422, -3643, '-4.8:5,-3.8:-0.5'], [-383, -3626, '-7.4:7.6,-3.8:-0.4'], [-285, -3640, '-3.6:5.6,-4.4:-0.6'],
  [-190, -3628, '-5:5,-3.8:-0.5'], [-118, -3636, '-4.6:-2.4,-4:-0.4 -0.8:5.2,-4:-0.6 -1.4:5.2,0.6:3.8'], [-460, -3575, '-6:-2.2,-4.8:-1.2 -1.2:3,-4.8:-1.2 4:6.6,-4.8:-1.2'],
  [-192, -3564, '-6.6:-4.6,-4.4:-0.8 3.6:6.6,-4.4:-0.8'],
];

/** A row and what stands before its doors, on a ledge that the game's ground does not have, or they sink into the slope or stand below the door: x, z of the middle, the ground floor in m above the sea. Surveyed: ground from 41 to 41.9, eaves at 44.5; the game's falls from 41.4 to 36.2. */
export const FLOORS = [[-90, -3810.6, 41.3], [-92.6, -3819.3, 41.3], [-84, -3819.7, 41.3]];
const AREA = [-1000, -4000, 0, -3562], NEAR = 14; // m: x0, z0, x1, z1; from a garage or a room built on to the middle of the new house it goes with
/** Walls of the older villas, by luck: as many of each as among the villas that show theirs (grimmered.js). */
const paintOf = (luck) => (luck < 0.72 ? WHITE : luck < 0.83 ? PAINT.cream : luck < 0.88 ? PAINT.yellow : luck < 0.94 ? PAINT.red : PAINT.grey);

/** Sets the looks of the listed houses, their roofs and panels, and the walls of the villas. Comes before western-villas.js, which has a look of its own for every row without one. */
export function settle(buildings, chance) {
  const placed = settleHouses(buildings, HOUSES, LOOKS), fresh = [], small = [];
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]);
    if (x < AREA[0] || x > AREA[2] || z < AREA[1] || z > AREA[3] || b.mh) continue;
    b.solar = houseAt(PANELS, b.r[0])?.[2];
    const ledge = houseAt(FLOORS, b.r[0]);
    if (ledge) b.floor = ledge[2];
    const look = LOOKS[b.look];
    if (look) {
      if (look.gates) Object.assign(b, { c: 'garage', g: 1 });
      if (b.words && b.words !== 'flat' && look.roof !== 'flat' && b.words[0] !== '~') b.gables = b.words;
      if (look.villa) fresh.push({ b, x, z, wall: look.walls[0] });
    } else if (b.words === undefined || b.c === 'garage') small.push({ b, x, z });
    else { const j = chance(b), paint = paintOf(j); b.fc = paint[Math.floor(((j * 977) % 1) * paint.length)]; }
  }
  for (const { b, x, z } of small) {
    const near = fresh.filter((h) => Math.hypot(h.x - x, h.z - z) < NEAR), beside = houseBeside(b, x, z, near.map((h) => h.b)), house = near.find((h) => h.b === beside) ?? near[0];
    if (!house) continue;
    if (b.c !== 'annexe') b.fc = house.wall;
    else if (!b.rs) { b.look = ROOM + house.wall; b.rs = 'flat'; }
  }
  return placed;
}
