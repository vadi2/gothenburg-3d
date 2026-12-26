// Hagen west of the villas along the tram (grimmered-villas.js): Carnegie Äng, 215 homes in rows of 1977 to 1979 at x -4990 to -4640, z 3560 to 3930, and the villas
// north, east and south of it, z 3090 to 4130 (pipeline/hagen-west.json). Outlines and eaves are the city's survey; roofs, dormers, walls and solar panels were read
// by eye off its aerial photo of 2025, roof by roof. docs/reference/hagen.md
import { PAINT, WHITE } from './grimmered.js';
import { boxMiddle, houseAt } from './settle.js';
import { LAMELLA } from '../styles.js';

const GARDEN = [0.53, -0.85], ALONG = [0.85, 0.53]; // east and north: the side with the wings or the small dormers, and the way a row runs
const PITCH = 0.58; // as the wings, whose upper and lower edge are measured
const SAND_LIME = ['#ddd9cd']; // sand-lime brick and wood, say brokers' notices; its tone and where the wood is are a guess
const home = (more) => ({ style: LAMELLA, walls: SAND_LIME, brick: 1, plain: 1, fresh: 1, roof: 'gabled', pitch: PITCH, steep: 1, ridge: ALONG, ...more });

export const LOOKS = {
  // Two floors and one in the roof, a wing towards the garden under the same slope drawn on, a balcony beside it.
  carnegieTall: home({ balcony: { to: GARDEN, min: 5, cols: ['#8a7259'], at: [0.75], from: 0, every: 1, both: 1 } }),
  carnegieWing: home({ roof: 'lean_to', falls: GARDEN.map((d) => d * 1e5), stack: 0, lights: 0 }),
  // One floor and one in the roof, with a wide dormer to the north-west and a smaller one to the garden.
  carnegieLow: home({}),
};
const DORMERS = { wide: 'V l@0:4.2 r@0.6:3', narrow: 'V l@0:3.6 r@0.7:2.7' }, NARROW = 6.7; // m: homes are 7.2 or 6.2 m wide

// [x, z of the middle in metres, the roof in the words of gables.js, colour of the walls if the photo shows them].
const VILLAS = [
  [-4920, 3639, ''], [-4885, 3622, 'W'], [-4862, 3616, 'W'], [-4839, 3605, 'U@0:5 D@0:5'], [-4817, 3989, 'U@0.4:3'], [-4811, 3590, 'D@0.7:3'], [-4804, 4006, 'U@0.4:2 D@0:4'],
  [-4790, 4022, 'U@0.7:3 D@0.3:4'], [-4786, 3611, 'U@0.3:3'], [-4780, 4038, ''], [-4779, 3641, 'UD@-0.3:3.4'], [-4774, 3579, ''], [-4773, 3361, 'u@0:5.5 d@0:6.5', 'white'],
  [-4768, 3199, '', 'white'], [-4766, 3509, 'D@0:3.5', 'white'], [-4764, 3146, 'U@0:4', 'yellow'], [-4764, 4077, 'V R@0.3:4.5'], [-4759, 3212, 'UD@0.3:5.5'],
  [-4758, 3381, ''], [-4758, 3596, '', 'white'], [-4758, 3660, '', 'white'], [-4757, 3284, 'V R@1:5', 'white'], [-4757, 3347, 'U@1.5:5 D@0.3:6', 'white'],
  [-4756, 3245, '', 'white'], [-4755, 3474, 'UD@0:4'], [-4752, 3402, ''], [-4752, 3992, 'W'], [-4752, 4053, 'D@-0.2:4'], [-4751, 3257, 'U@0:7', 'white'],
  [-4751, 4096, 'ud@-0.8:2'], [-4749, 3102, ''], [-4747, 3180, 'V', 'white'], [-4746, 3124, 'W', 'cream'], [-4746, 3566, 'Hip', 'cream'], [-4745, 3618, 'Hip'],
  [-4744, 3428, '', 'white'], [-4742, 3496, 'U@-2:6 D@0.5:5', 'white'], [-4739, 3279, '~0.3', 'white'], [-4739, 4011, 'UD@-4.5:5.6'], [-4733, 4111, ''],
  [-4732, 3144, '', 'white'], [-4732, 3638, '', 'white'], [-4729, 4077, ''], [-4727, 3313, 'U@0:4'], [-4726, 3450, 'V', 'white'], [-4726, 4032, ''],
  [-4725, 3195, 'UD@0:5', 'yellow'], [-4722, 3573, 'W', 'white'], [-4720, 3210, 'U@0.3:6', 'cream'], [-4720, 3335, 'U@0.5:8 D@0:5', 'white'], [-4720, 3370, '', 'cream'],
  [-4720, 3393, '', 'cream'], [-4718, 3244, 'UD@-1:6', 'white'], [-4711, 3119, 'D@-0.4:4.5'], [-4711, 3134, 'V LR@0:5'], [-4710, 4014, 'V ~0.15'], [-4710, 4094, 'UD@0:4'],
  [-4709, 3596, 'ud@-1.5:1.5 ud@2.3:1.5', 'white'], [-4708, 3463, 'UD@0:5.5', 'white'], [-4706, 3172, 'U@0:5', 'white'], [-4706, 4063, 'U@0:3.3'],
  [-4704, 3258, 'V[-5:2] R@0:6'], [-4704, 3550, 'U@-2:5.5 U@2.5:4', 'white'], [-4703, 3420, '', 'white'], [-4702, 3277, 'UD@2.4:5.5', 'white'],
  [-4700, 3192, 'UD@0:3 ~0.45', 'white'], [-4700, 3477, ''], [-4692, 4004, 'V ~0.15'], [-4691, 3107, 'U@0:3.5', 'cream'], [-4691, 4048, 'Hip'], [-4686, 4078, 'u@-0.2:3.6'],
  [-4684, 3128, 'V', 'white'], [-4676, 3995, 'V ~0.15'], [-4674, 4034, 'Hip'], [-4655, 3094, ''], [-4655, 3123, 'u@0:5.5', 'white'], [-4654, 4032, ''],
  [-4639, 3946, 'D@0.3:4'], [-4636, 4023, 'U@0:3.5'], [-4634, 3926, 'W Hip'], [-4634, 3979, ''], [-4630, 3123, 'u@-3.7:4.5 u@3.7:4.5'], [-4624, 4004, ''],
  [-4615, 3906, 'Hip'], [-4613, 3957, 'D@0:4'], [-4608, 3994, ''], [-4602, 3920, 'Hip'], [-4597, 3940, 'Hip'], [-4581, 3897, 'Hip'],
  [-4578, 3919, 'U@2.6:3.4 D@-1.4:3 D@3.4:3.4'],
];

// In the form of grimmered-panels.js.
export const PANELS = [
  [-4885, 3622, '-4.4:0,-1.3:1.3 -4.4:0,-4.7:-2.2'], [-4757, 3347, '-5.4:-1.3,1:4.4'], [-4752, 3402, '-6:5.9,-4.7:-0.7'], [-4710, 4014, '0.8:5.2,-5:5'],
  [-4684, 3128, '-5.5:-2.8,-5.2:5.2'], [-4597, 3940, '-4:4.5,-4.4:-0.8'],
  // on homes in the rows, about the middle of the slope
  [-4916, 3692, '0.5:2.6,-2.9:2.9'], [-4910, 3688, '0.5:2.6,-2.9:2.9'], [-4905, 3711, '0.6:4.6,-2.9:2.9'], [-4899, 3676, '0.5:2.6,-2.9:2.9'],
  [-4892, 3673, '0.5:2.6,-2.9:2.9'], [-4892, 3704, '0.6:4.6,-2.9:2.9'], [-4887, 3696, '0.6:4.6,-2.9:2.9'], [-4883, 3790, '0.5:2.6,-2.9:2.9'],
  [-4878, 3787, '0.5:2.6,-2.9:2.9'], [-4875, 3858, '0.6:4.6,-2.9:2.9'], [-4873, 3783, '0.5:2.6,-2.9:2.9'], [-4868, 3721, '0.5:2.6,-2.9:2.9'],
  [-4868, 3780, '0.5:2.6,-2.9:2.9'], [-4863, 3718, '0.5:2.6,-2.9:2.9'], [-4862, 3777, '0.5:2.6,-2.9:2.9'], [-4860, 3814, '0.6:4.6,-2.9:2.9'],
  [-4852, 3711, '0.5:2.6,-2.9:2.9'], [-4820, 3920, '0.5:2.6,-2.9:2.9'], [-4804, 3790, '0.6:4.6,-2.9:2.9'], [-4758, 3834, '0.6:4.6,-2.9:2.9'],
  [-4753, 3704, '0.5:2.6,-2.9:2.9'], [-4740, 3823, '0.6:4.6,-2.9:2.9'], [-4729, 3825, '0.6:4.6,-2.9:2.9'], [-4717, 3817, '0.6:4.6,-2.9:2.9'],
  [-4710, 3814, '0.6:4.6,-2.9:2.9'], [-4704, 3810, '0.6:4.6,-2.9:2.9'], [-4682, 3833, '0.5:2.6,-2.9:2.9'],
];

// Garages and sheds whose ridge runs across the long side.
const GARAGES = [
  [-4705, 3438, 'V'],
];

const UNSEEN = ['white', 'white', 'white', 'white', 'white', 'white', 'white', 'white', 'cream', 'cream']; // of the 36 that show 28 are white, 6 cream and 2 yellow
const BESIDE = WHITE.at(-1); // of the whites the nearest to the brick of the rows
const NEAR = 25; // m from a garage to the house whose colour it has

const within = (x, z) => x > -5000 && x < -4540 && z > 3080 && z < 4130 && (x < -4705 || z < 3140 || z > 3890); // the others are in grimmered-villas.js
const width = (r) => Math.min(Math.hypot(r[2] - r[0], r[3] - r[1]), Math.hypot(r[4] - r[2], r[5] - r[3])) / 10;

/** The way in from the north-west, and to the garden for a home without a wing that has a door of its own: x east and z south of each. */
function doorsOf(r, wing) {
  const [cx, cz] = boxMiddle(r), half = Math.max(Math.hypot(r[2] - r[0], r[3] - r[1]), Math.hypot(r[4] - r[2], r[5] - r[3])) / 20;
  const at = (out, along) => [cx + GARDEN[0] * half * out + ALONG[0] * along, cz - GARDEN[1] * half * out - ALONG[1] * along];
  return [...at(-1, 1.6), ...(wing ? [] : at(1, 1.6))];
}

/** Villas of a list like VILLAS get roof, walls and panels, `garages` their ridge, and what stands apart but `within(x, z)` the walls of the nearest villa. Returns how many villas it found. */
export function settleVillas(buildings, chance, { villas, panels, garages = [], within }) {
  const homes = [], apart = [];
  for (const b of buildings) {
    const r = b.r[0];
    if (b.look || r[0] > -45000 || r[0] < -52500 || r[1] > -24500 || r[1] < -52000) continue;
    const [x, z] = boxMiddle(r), villa = houseAt(villas, r);
    if (!villa) { b.gables = houseAt(garages, r)?.[2] ?? b.gables; if (b.c !== 'annexe' && !b.attic && within(x, z)) apart.push({ b, x, z }); continue; }
    const j = chance(b), paint = PAINT[villa[3] ?? UNSEEN[Math.floor(j * UNSEEN.length)]] ?? WHITE;
    b.rs = villa[2].includes('W Hip') ? 'hipped' : villa[2] === 'flat' ? 'flat' : 'gabled';
    b.gables = villa[2];
    b.attic = 1;
    b.fc = paint[Math.floor((j * 977) % 1 * paint.length)];
    b.solar = houseAt(panels, r)?.[2];
    homes.push({ x, z, wall: b.fc });
  }
  for (const { b, x, z } of apart) {
    let best = NEAR;
    for (const h of homes) { const d = Math.hypot(h.x - x, h.z - z); if (d < best) { best = d; b.fc = h.wall; } }
  }
  return homes.length;
}

/** Sets roofs, walls and panels; the walls of the villas' annexes are for grimmered-annexes.js. Comes after grimmered.js, which has every villa out here. Returns how many homes it found. */
export function settle(buildings, chance) {
  let inRows = 0;
  for (const b of buildings) {
    const r = b.r[0];
    if (b.look || r[0] > -45000 || r[0] < -50500 || r[1] > -30000 || r[1] < -41500) continue;
    const [x] = boxMiddle(r);
    if (b.c === 'annexe' && b.rs === 'skillion' && x < -4640) { b.look = 'carnegieWing'; b.rs = 'lean_to'; continue; }
    if (b.c === 'terrace' && x < -4640) {
      b.look = b.h > 45 ? 'carnegieTall' : 'carnegieLow';
      if (b.h < 45) b.gables = DORMERS[width(r) < NARROW ? 'narrow' : 'wide'];
      b.fc = BESIDE; // for its annexe, see grimmered-annexes.js: the look decides on the walls of the home
      b.doors = doorsOf(r, b.h > 45); // else a door may take the place of the balcony
      b.solar = houseAt(PANELS, r)?.[2];
      inRows++;
    }
  }
  return inRows + settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, garages: GARAGES, within });
}
