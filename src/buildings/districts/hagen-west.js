// Hagen's villas west of x -4500, on both sides of the tram to Långedrag, z 3090 to 3830 (pipeline/hagen-west.json). Outlines and eaves are the city's survey;
// ridges, gables, dormers, walls and solar panels were read by eye off its aerial photo of 2025, roof by roof (docs/reference/hagen.md).
import { PAINT, WHITE } from './grimmered.js';
import { boxMiddle, houseAt } from './settle.js';
import { WOOD } from '../styles.js';

export const LOOKS = {
  // The preschool at -4687,3667: one floor in an L under a low roof of dark sheet. Its walls are a guess.
  hagenPreschool: { style: WOOD, walls: ['#e6e1d3'], sheet: '#5f6a72', roof: 'gabled', pitch: 0.3, stack: 0, lights: 0 },
};

// [x, z of the middle in metres, the roof in the words of gables.js, colour of the walls if the photo shows them].
const VILLAS = [
  [-4773, 3361, 'u@0:5.5 d@0:6.5', 'white'], [-4768, 3199, '', 'white'], [-4766, 3509, 'D@0:3.5', 'white'], [-4764, 3146, 'U@0:4', 'yellow'], [-4759, 3212, 'UD@0.3:5.5'],
  [-4758, 3381, ''], [-4758, 3596, '', 'white'], [-4758, 3660, '', 'white'], [-4757, 3284, 'V R@1:5', 'white'], [-4757, 3347, 'U@1.5:5 D@0.3:6', 'white'],
  [-4756, 3245, '', 'white'], [-4755, 3474, 'UD@0:4'], [-4752, 3402, ''], [-4751, 3257, 'U@0:7', 'white'], [-4749, 3102, ''], [-4747, 3180, 'V', 'white'],
  [-4746, 3124, 'W', 'cream'], [-4746, 3566, 'Hip', 'cream'], [-4745, 3618, 'Hip'], [-4744, 3428, '', 'white'], [-4742, 3496, 'U@-2:6 D@0.5:5', 'white'],
  [-4739, 3279, '~0.3', 'white'], [-4732, 3144, '', 'white'], [-4732, 3638, '', 'white'], [-4727, 3313, 'U@0:4'], [-4726, 3450, 'V', 'white'],
  [-4725, 3195, 'UD@0:5', 'yellow'], [-4722, 3573, 'W', 'white'], [-4720, 3210, 'U@0.3:6', 'cream'], [-4720, 3335, 'U@0.5:8 D@0:5', 'white'], [-4720, 3370, '', 'cream'],
  [-4720, 3393, '', 'cream'], [-4718, 3244, 'UD@-1:6', 'white'], [-4711, 3119, 'D@-0.4:4.5'], [-4711, 3134, 'V LR@0:5'], [-4709, 3596, 'ud@-1.5:1.5 ud@2.3:1.5', 'white'],
  [-4708, 3463, 'UD@0:5.5', 'white'], [-4706, 3172, 'U@0:5', 'white'], [-4704, 3258, 'V[-5:2] R@0:6'], [-4704, 3550, 'U@-2:5.5 U@2.5:4', 'white'], [-4703, 3420, '', 'white'],
  [-4702, 3277, 'UD@2.4:5.5', 'white'], [-4700, 3192, 'UD@0:3 ~0.45', 'white'], [-4700, 3295, 'U@0:4.5', 'yellow'], [-4700, 3477, ''], [-4698, 3615, '', 'white'],
  [-4694, 3374, 'Hip ~0.35', 'white'], [-4692, 3243, 'W', 'white'], [-4692, 3318, 'flat', 'white'], [-4691, 3107, 'U@0:3.5', 'cream'], [-4690, 3438, 'u@0:3', 'white'],
  [-4688, 3568, 'D@0.5:3.5 u@3:2', 'white'], [-4687, 3667, 'W ~0.3', 'white'], [-4684, 3128, 'V', 'white'], [-4683, 3268, 'UD@0.3:6'], [-4682, 3295, 'UD@0:5'],
  [-4679, 3157, '', 'white'], [-4679, 3460, 'UD@0:4', 'white'], [-4676, 3535, '', 'white'], [-4675, 3244, 'W', 'white'], [-4674, 3590, 'u@0.5:4.5'], [-4671, 3634, ''],
  [-4670, 3335, 'Hip ~0.45', 'cream'], [-4669, 3221, 'U@2.4:4', 'white'], [-4667, 3418, 'Hip D@0:3', 'white'], [-4666, 3201, '', 'white'], [-4662, 3558, 'W', 'white'],
  [-4660, 3617, 'V', 'white'], [-4657, 3166, 'W Hip', 'white'], [-4657, 3435, 'D@0:4', 'white'], [-4655, 3094, ''], [-4655, 3123, 'u@0:5.5', 'white'],
  [-4653, 3292, 'D@0:6', 'white'], [-4649, 3379, 'W', 'white'], [-4648, 3451, 'D@0:3', 'white'], [-4647, 3272, '', 'white'], [-4647, 3646, '', 'white'],
  [-4646, 3514, '', 'white'], [-4645, 3250, 'V R@0:4'], [-4642, 3401, 'D@0:6', 'white'], [-4639, 3569, 'u@0:4.5', 'white'], [-4639, 3601, 'V[-5.5:0.5] R@1.5:5', 'white'],
  [-4637, 3200, '', 'white'], [-4635, 3221, 'W', 'white'], [-4634, 3665, 'V'], [-4630, 3123, 'u@-3.7:4.5 u@3.7:4.5'], [-4630, 3367, '', 'white'],
  [-4629, 3691, 'U@0.2:2.5', 'white'], [-4624, 3178, 'ud@0:7 ~0.4', 'white'], [-4621, 3269, 'D@0:7', 'white'], [-4621, 3552, 'W', 'white'], [-4620, 3433, 'W Hip', 'white'],
  [-4620, 3586, 'UD@0:5'], [-4619, 3155, 'U@0:6.5', 'white'], [-4619, 3393, '~0.45', 'white'], [-4619, 3504, ''], [-4618, 3633, 'W', 'white'],
  [-4617, 3244, 'UD@1.5:5.5', 'white'], [-4616, 3221, 'flat'], [-4614, 3718, ''], [-4606, 3659, '', 'white'], [-4603, 3335, '~0.4', 'white'], [-4602, 3572, 'W', 'white'],
  [-4601, 3423, '', 'white'], [-4598, 3188, 'UD@0:5', 'cream'], [-4598, 3529, 'u@0:3', 'white'], [-4597, 3384, 'UD@2:5', 'white'], [-4596, 3740, '', 'white'],
  [-4594, 3161, 'W', 'white'], [-4593, 3678, 'V', 'white'], [-4592, 3485, 'ud@0:6', 'cream'], [-4584, 3254, 'Hip', 'white'], [-4583, 3330, '', 'white'],
  [-4583, 3358, 'U@0.5:8 D@0:5', 'white'], [-4583, 3411, 'UD@1:5', 'red'], [-4583, 3557, 'U@-5.5:3.5', 'white'], [-4583, 3758, 'W', 'white'], [-4581, 3234, '~0.45'],
  [-4580, 3598, 'W', 'white'], [-4578, 3201, '', 'white'], [-4578, 3638, 'U@1:3', 'white'], [-4578, 3709, 'ud@0:3', 'white'], [-4578, 3778, 'UD@0:5', 'white'],
  [-4576, 3506, 'Hip'], [-4574, 3170, 'UD@0:4', 'white'], [-4570, 3662, 'D@1.2:7 u@2.5:3', 'white'], [-4565, 3279, 'V R@0:6', 'white'], [-4565, 3310, 'flat', 'white'],
  [-4561, 3793, 'U@-0.5:3.5', 'white'], [-4560, 3461, '', 'white'], [-4559, 3252, '', 'white'], [-4558, 3582, '', 'white'], [-4557, 3682, '', 'white'],
  [-4556, 3394, 'u@0:3 D@0:4', 'white'], [-4556, 3615, 'u@0:3.5', 'white'], [-4554, 3728, 'W', 'white'], [-4552, 3346, '', 'white'], [-4549, 3170, '', 'white'],
  [-4547, 3551, '', 'white'], [-4543, 3199, 'W ~0.35', 'white'], [-4543, 3221, 'W ~0.35', 'white'], [-4541, 3376, 'V[0:4.7] L@0:7'],
  [-4541, 3490, 'U@-5.9:4 U@6.1:4 u@-2.5:1.5 u@2.5:1.5 d@-7.9:1.5 d@-2:1.5 d@3:1.5 d@9:1.5'], [-4537, 3306, 'U@0.3:4.5 D@0:4.5', 'white'], [-4537, 3523, '', 'white'],
  [-4537, 3565, 'W d@0:4', 'white'], [-4537, 3630, '', 'white'], [-4537, 3704, '', 'white'], [-4534, 3656, 'W'], [-4533, 3443, 'Hip', 'white'],
  [-4532, 3333, 'u@0:2.5', 'cream'], [-4531, 3770, 'U@0:5', 'white'], [-4530, 3176, 'UD@0.3:4', 'yellow'], [-4530, 3248, '~0.4'], [-4529, 3271, '~0.4', 'white'],
  [-4521, 3362, 'D@0:3.5', 'white'], [-4521, 3590, 'U@0:3 d@0:3.5', 'white'], [-4520, 3618, 'V', 'white'], [-4518, 3288, '', 'white'], [-4518, 3741, 'V R@3:3.5', 'white'],
  [-4516, 3670, 'u@0:4.5 D@0.2:5.5', 'white'], [-4512, 3469, 'V L@-0.5:4.5', 'white'], [-4512, 3550, 'W', 'white'], [-4510, 3429, '', 'white'],
  [-4504, 3507, 'V L@-3:3.5', 'white'], [-4503, 3182, 'Hip', 'white'], [-4502, 3777, 'W'], [-4501, 3539, '', 'white'], [-4501, 3634, 'Hip ud@0:3', 'white'],
  [-4498, 3216, ''],
];

// In the form of grimmered-panels.js.
export const PANELS = [
  [-4757, 3347, '-5.4:-1.3,1:4.4'], [-4752, 3402, '-6:5.9,-4.7:-0.7'], [-4684, 3128, '-5.5:-2.8,-5.2:5.2'], [-4637, 3200, '-4.2:-1.2,-3.9:-0.4 1.2:4.2,-3.9:-0.4'],
  [-4559, 3252, '-3.1:2.3,-3.8:-1'], [-4552, 3346, '-4.5:-2.2,-3.8:-0.5 2.6:4.8,-3.8:-0.5'], [-4533, 3443, '-2.8:2.8,-4.2:-2.4 -1.6:1.6,-2.2:-0.5'],
  [-4518, 3288, '-6.7:-2.7,-4.6:-0.7 -1.4:4.9,-4.6:-0.7'], [-4510, 3429, '-6:-0.6,-4.7:-2.2 -6:-2.2,-2.2:-0.3 2.2:6.4,-3.4:-0.3'], [-4498, 3216, '-6:5.5,-4.3:-0.4'],
];

// Garages and sheds whose ridge runs across the long side.
const GARAGES = [
  [-4705, 3438, 'V'], [-4695, 3604, 'V'], [-4692, 3458, 'V'], [-4665, 3654, 'V'], [-4646, 3438, 'V'], [-4642, 3268, 'V'], [-4635, 3455, 'V'], [-4588, 3513, 'V'],
  [-4578, 3790, 'V'], [-4558, 3666, 'V'], [-4553, 3669, 'V'], [-4547, 3701, 'V'], [-4536, 3619, 'V'], [-4523, 3530, 'U@0:3'],
];

const UNSEEN = ['white', 'white', 'white', 'white', 'white', 'white', 'white', 'white', 'white', 'cream']; // nine in ten of those that show are white
const NEAR = 25; // m from a garage to the house whose colour it has

/** Sets roofs, walls and panels of the villas `within` a part of the outskirts, by tables like those above; the walls of annexes are for grimmered-annexes.js. Returns how many houses it found. */
export function settleVillas(buildings, chance, { villas, panels, garages, within }) {
  const homes = [], others = [];
  for (const b of buildings) {
    if (b.r[0][0] > -44000 || b.r[0][1] > -30000) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (b.look || !within(x, z)) continue;
    const villa = houseAt(villas, b.r[0]);
    if (!villa) { b.gables = houseAt(garages, b.r[0])?.[2] ?? b.gables; if (b.c !== 'annexe') others.push({ b, x, z }); continue; }
    const j = chance(b), wall = villa[3] ?? UNSEEN[Math.floor(j * UNSEEN.length)], paint = PAINT[wall] ?? WHITE;
    b.rs = villa[2] === 'flat' ? 'flat' : villa[2].includes('W Hip') ? 'hipped' : 'gabled';
    b.gables = villa[2];
    if (b.c === 'kindergarten') b.look = 'hagenPreschool';
    b.attic = 1;
    b.fc = paint[Math.floor((j * 977) % 1 * paint.length)];
    b.solar = houseAt(panels, b.r[0])?.[2];
    homes.push({ x, z, wall: b.fc });
  }
  for (const { b, x, z } of others) {
    let best = NEAR;
    for (const h of homes) { const d = Math.hypot(h.x - x, h.z - z); if (d < best) { best = d; b.fc = h.wall; } }
  }
  return homes.length;
}

/** Comes after grimmered.js, which has every villa out here. */
export const settle = (buildings, chance) => settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, garages: GARAGES, within: (x, z) => x < -4490 && x > -4790 && z > 3080 && z < 3840 });
