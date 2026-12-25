// Solar panels on the roofs of Grimmered north of z 3650, and the roofs whose colour roof_colours.py read wrong, because panels, a white gable or a terrace were read with the tiles.
// Both seen in the city's aerial photo of 2025, tile by tile (docs/reference/grimmered.md).
import FLOORS from './floors-grimmered.js';
import GABLES from './cross-gables-grimmered.js';
import { inside } from '../shapes.js';
import { DISTRICTS } from '../../ui/map/districts.js';
import { boxMiddle, houseAt } from './settle.js';

export const LOOKS = {};

// [x, z of the middle of the house in metres, east and south, fields in the frame of the house, see ../panels.js]
export const PANELS = [
// table>
  [-4084, 3512, '-1:2.4,-6.3:-2.4 -6.5:-2.1,-5.9:-2.9 -6.5:-2.1,-2.3:1 -2.5:2.4,2.3:5.2'], [-4079, 3532, '-8:3.5,-5:-0.3'],
  [-4052, 3517, '-6.3:-3.7,-2.9:-1.1 -4.5:-2.4,-4.7:-3 -1.4:6.2,-4.7:-1.1'], [-4048, 3535, '-6.4:-3.1,-2.6:-0.7 -4.7:-2.6,-4.4:-2.8 -1.4:6.3,-4.4:-1.1'],
  [-4044, 3553, '-6.1:-2.9,-2.5:-0.8 -5:-1.4,-4.5:-2.8 -0.7:6.2,-4.5:-0.5'], [-4006, 3373, '-7.9:-2.5,-4.8:-1.6 -7.9:-0.1,-0.2:3.3'],
  [-3972, 3159, '-3.2:2,-4.4:-2.3 -3.2:2,3.2:4.8'], [-3964, 3504, '-6.1:-3.3,2.7:5.4 -7:-2.6,-2.9:0.7 0.9:5.9,1.1:4.4 -0.4:6.2,-4.2:-0.3'],
  [-3962, 3617, '-0.4:2.9,-3.4:3.3'], [-3961, 3352, '-4:7,-4.7:-1.8'], [-3934, 3359, '-7.9:-3.2,1.8:5.7 -0.9:7.9,1.8:5.7'],
  [-3927, 3250, '-3.7:5.5,-4.3:-0.8 -4.3:5.5,1.8:5'], [-3905, 3418, '-5.5:-2,0.6:2 0.6:5.4,0.6:2 -5.7:-0.7,-3.9:-0.8 1.5:4.9,-3.9:-0.8'],
  [-3896, 3372, '-9.8:0.6,-2.8:0.9 1.5:10.4,-2.8:0.9'], [-3884, 3423, '-2.5:2,-3.9:0.7 4.1:7.7,-3.9:0.7'], [-3826, 3447, '-5:-1.6,-4:-1.4 0:5.4,-4:-1.4'],
  [-3770, 3618, '-7.9:-3.5,-5.3:-2.2 -5.4:-1.5,-1.8:6.1 -7.9:-5.4,0.1:6.1'], [-3753, 3350, '-3.7:-1.2,-4:2.6'],
  [-3738, 3371, '-6.8:-2.4,0.3:2.9 -6.9:0.2,-3.9:-1 2.6:6.9,-3.6:-1'], [-3736, 3301, '-2:1.6,-3.2:-2.2'],
  [-3711, 3527, '-4.8:3.9,-4.2:-1.4 -2.2:2.3,-5.7:-4.6'], [-3706, 3450, '-2.7:2.5,-3.2:0.1'], [-3705, 3267, '-6.3:-4.2,-1:1.3 -2:4.5,-1:1.1 -3.5:2.5,-4:-1.8'],
  [-3651, 3459, '-4.3:-2.6,-1.4:1.7 1.8:3.8,-0.8:1.8'], [-3634, 3413, '-5.5:-2.9,-1.3:1.9 -1.6:0.7,-1.3:1.9 2:5.9,-1.3:1.9'],
  [-3630, 3239, '-5.8:2.5,-4.8:0 3.1:5.8,-0.5:1.7'], [-3611, 3294, '-0.4:3.2,-2:5.4'], [-3582, 3436, '-6.5:6.5,-4:0'], [-3568, 3241, '1.4:5.1,-2.7:-0.4'],
  [-3559, 3173, '-6.3:-3,-1.7:2.1 2.9:6.3,-1.5:2'], [-3532, 3157, '-4.7:-1.3,-3.5:1 -0.3:6.3,-3.7:1'], [-3525, 3347, '-4.4:2.8,-2.6:1.1'],
  [-3513, 3604, '-3.7:4.6,-3.2:0.6'], [-3512, 3103, '-5.4:5.4,-4.9:-2.7'], [-3506, 3195, '-5.4:0.7,1.9:4'], [-3489, 3464, '2.5:6.4,-4.2:-0.1'],
  [-3476, 3560, '-6.8:7.5,-4.6:-0.6'], [-3472, 3297, '-7.1:-1.6,-4:1.9 -0.2:7.1,-4:1.9'], [-3468, 3637, '-6.2:-0.5,1:3 0.3:6.3,-0.8:2.6 3.2:6.3,-3:-0.8'],
  [-3464, 3540, '-5.2:5,-0.2:4.1 1.8:5,-4.8:-1.5'], [-3442, 3362, '-5.1:-2.2,-3.8:-0.2 -1.7:0.6,-3.8:-0.2'],
  [-3291, 3320, '-4.9:-0.6,-4.3:0.3 3.7:5.8,-4.3:0.3'], [-3264, 3431, '-7.4:1.1,-2.7:1.7 3.6:7.8,-2.7:1.7'],
// <table
];

// Middle of the house and the colour of its tiles or sheet in the sun.
const COLOURS = [
// table>
  [-3970, 3137, '#a8605c'], [-3485, 3108, '#646b6d'], [-3670, 3185, '#788085'], [-3758, 3250, '#807e78'], [-3866, 3328, '#917c65'], [-3291, 3320, '#d3ab9e'],
  [-3961, 3352, '#d6aa89'], [-3525, 3347, '#c79e90'], [-3884, 3423, '#d0a894'], [-3264, 3431, '#b38f7b'], [-4079, 3532, '#b99481'], [-4052, 3517, '#b7917e'],
  [-3849, 3406, '#3f4e5a'], [-3705, 3267, '#4a5258'], [-3764, 3094, '#4b5358'],
  [-4048, 3535, '#b58f7d'], [-4044, 3553, '#b59385'], [-3513, 3604, '#e0bea6'], [-3630, 3239, '#be9f8c'], [-3964, 3504, '#c09889'], [-4084, 3512, '#b79381'],
// <table
];

const FLAT = [-3757, 3389]; // the garage beside a front door; the photo shows level sheet, and a gabled roof would cut through that door

const RING = DISTRICTS.find(([name]) => name === 'Grimmered')[1];

/** A dark grey roof, paler: extrude.js takes a quarter off every grey, which is right for sheet in full sun and turns slate and black tiles black. Other colours stay: those whose channels lie more than 30 apart, or `blue` for a bluish grey. */
export function paler(hex, blue = 30) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), most = Math.max(...c), l = (most + Math.min(...c)) / 510;
  if (l > 0.4 || most - Math.min(...c) > (c[2] === most ? blue : 30)) return hex;
  return `#${c.map((v) => Math.round(v * (0.34 + 0.2 * l) / l).toString(16).padStart(2, '0')).join('')}`;
}

/** Puts the panels on their roofs and corrects the colours. Returns 0: it finds no house that grimmered.js did not. */
export function settle(buildings) {
  const panels = new Map(PANELS.map(([x, z, text]) => [`${x},${z}`, text]));
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]);
    if ((z > 3650 && !b.look?.startsWith('grimmeredBrickHome')) || !inside(RING, x, z)) continue; // the last home of a row lies just past it
    const text = panels.get(`${Math.round(x)},${Math.round(z)}`), floor = houseAt(FLOORS, b.r[0]), tall = houseAt(GABLES, b.r[0]), colour = houseAt(COLOURS, b.r[0]);
    b.dips = 1; // the villas stand on slopes
    b.dry = 0.4; // and no door where the ground stands higher over its sill than that, m
    if (floor) b.floor = floor[2];
    if (tall) {
      b.raised = tall[3].map(([gx, gz, way, w, deep]) => ({ x: gx, y: -gz, dx: Math.sin((way * Math.PI) / 180), dy: Math.cos((way * Math.PI) / 180), w, deep, up: tall[2] }));
      b.gables ??= 'I'; // no other gables
    }
    if (text) b.solar = text;
    if (colour) b.rc = colour[2];
    if (b.rc) b.rc = paler(b.rc);
    if (houseAt([FLAT], b.r[0])) b.rs = 'flat';
  }
  return 0;
}
