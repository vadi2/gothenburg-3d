// Bräcke beyond the old western edge of the map: the villas north of Älvsborgsbron's northern end, x -4125 to -3973, z 560 to 790, and the electricity station south of them (T51).
// Outlines and heights: pipeline/bracke-villas.json. Roofs and panels are read off the city's aerial photo of 2025; no photo shows the walls. See docs/reference/bracke-villas.md.
import { signedArea } from '../shapes.js';
import { PLAIN, WOOD } from '../styles.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';
import { houseFrame } from '../gables.js';

const AREA = [-4128, 560, -3973, 790]; // m: x0, z0, x1, z1
const EAST = [0.97, -0.23]; // the way nearly every ridge runs, x east and y north: across the streets, one slope to the sun
const HOME = 50, FAR = 999; // m2; m
const DARK = '#4d565c', PALE = '#c9ccca';
const block = { style: PLAIN, plain: 1, walls: ['#8b8e8d'], roof: 'flat', felt: DARK, cap: PALE, noPlant: 1 }; // the walls are a guess
/** One slope that falls towards `to`, [east, north]. */
const lean = (x, z, to) => [x, z, { style: WOOD, walls: ['#d9d5ca'], roof: 'skillion', pitch: 0.6, ridge: [-to[1], to[0]], falls: [Math.round(x + to[0] * FAR), Math.round(-z + to[1] * FAR)] }];
const SOUTH = [-0.23, -0.97], WEST = [-0.97, 0.23];

const { LOOKS, named: HOUSES } = nameLooks('bracke', [
  [-4093, 1022, block], [-4100, 1016, block], // the station and its low annexe
  [-4121, 989, { ...block, walls: ['#e6e6e2'], felt: '#d6d8d6' }], // the hut by its mast, white in the photo
  lean(-4014, 757, SOUTH), lean(-3997, 763, WEST), // under a slope of tiles that runs on down from the house beside it
]);
export { LOOKS };

// Every other roof than a plain ridge along EAST. x, z, words of gables.js; R is the northern end of a house that is longer that way.
const ROOFS = [
  [-4053, 746, 'V[-3:5.4] L@0:7.5'], [-3991, 761, 'V[-1.9:6.4] L@0:7.4'], [-3986, 659, 'V[-1.9:5.8] L@0:7.2'], // a wing to the south, as high as the ridge
  [-4110, 653, 'Hip'], [-4000, 712, 'V Hip'], [-4030, 595, 'V'], [-3998, 569, ''],
];
// Sheds and garages whose photo shows two slopes; the others are as pipeline/bracke-villas.json says, most of them flat.
const RIDGED = [[-4099, 565], [-4098, 570], [-4100, 623], [-4017, 621], [-4075, 610], [-4083, 633], [-4012, 670]];

/** Solar panels: x, z, fields of panels.js. Also for tests/solar-panels.mjs. */
export const PANELS = [
  [-4110, 593, '-4:4,-3.9:-1.2'], [-4088, 597, '-4:4,-3.8:-0.7'], [-4098, 630, '-4.2:4.2,-3.7:-0.5'], [-4035, 608, '-5.7:5.7,-4.4:-0.8'], [-4038, 617, '-5.2:5.2,-2.5:-0.5'],
  [-4046, 643, '-6.2:6.2,-3.7:-0.4'], [-3986, 659, '-5.6:-2.2,0.5:3.2 -5.6:-2.2,-3.2:-0.5'], [-3999, 705, '-3.5:-0.6,-3.5:3.5'], [-4016, 771, '-3.6:3.6,-3.5:-0.4'],
];
const find = (list, x, z) => list.find((r) => Math.abs(r[0] - x) < 1 && Math.abs(r[1] - z) < 1);

/** Sets the ridges, wings and panels of the villas, and the looks of the listed houses. */
export function settle(buildings) {
  const placed = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]);
    if (x < AREA[0] || x > AREA[2] || z < AREA[1] || z > AREA[3] || b.look || b.mh) continue;
    const roof = find(ROOFS, x, z), home = b.c === 'detached' && Math.abs(signedArea(b.r[0])) / 100 > HOME;
    if (roof) b.gables = roof[2];
    else if (home || b.rs === 'gabled' || find(RIDGED, x, z)) {
      const { ax, ay } = houseFrame(b.r[0]);
      b.gables = Math.abs(ax * EAST[0] + ay * EAST[1]) > 0.7 ? '' : 'V';
    }
    if (b.gables !== undefined) b.rs = b.gables.includes('Hip') ? 'hipped' : 'gabled';
    const panels = find(PANELS, x, z);
    if (panels) b.solar = panels[2];
  }
  return placed;
}
