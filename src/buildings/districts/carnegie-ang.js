// Carnegie Äng at Hagen, x -4990 to -4640, z 3560 to 3930: 215 homes in rows of 1977 to 1979, and the villas round Skrattmåsgången to the south-east of it
// (pipeline/carnegie-ang.json). Outlines and eaves are the city's survey; roofs, dormers and solar panels were read off its aerial photo of 2025. docs/reference/hagen.md
import { settleVillas } from './hagen-west.js';
import { houseAt } from './settle.js';
import { LAMELLA } from '../styles.js';

const GARDEN = [0.53, -0.85], ALONG = [0.85, 0.53]; // east and north: the side with the wings or the small dormers, and the way a row runs
const PITCH = 0.58; // as the wings, whose upper and lower edge are measured
const SAND_LIME = ['#ddd9cd']; // sand-lime brick and wood, say brokers' notices; its tone and where the wood is are a guess
const home = (more) => ({ style: LAMELLA, walls: SAND_LIME, brick: 1, plain: 1, fresh: 1, roof: 'gabled', pitch: PITCH, steep: 1, ridge: ALONG, ...more });

export const LOOKS = {
  // Two floors and one in the roof, a wing towards the garden under the same slope drawn on, a balcony beside it.
  carnegieTall: home({ balcony: { to: GARDEN, cols: ['#8a7259'], at: [0.75], from: 0, both: 1 } }),
  carnegieWing: home({ roof: 'skillion', falls: GARDEN, stack: 0, lights: 0 }),
  // One floor and one in the roof, with a wide dormer to the north-west and a smaller one to the garden.
  carnegieLow: home({}),
};
const DORMERS = { wide: 'V l@0:4.2 r@0.6:3', narrow: 'V l@0:3.6 r@0.7:2.7' }, NARROW = 6.7; // m: homes are 7.2 or 6.2 m wide

// [x, z of the middle in metres, the roof in the words of gables.js, colour of the walls if the photo shows them].
const VILLAS = [
  [-4920, 3639, ''], [-4885, 3622, 'W'], [-4862, 3616, 'W'], [-4839, 3605, 'U@0:5 D@0:5'], [-4817, 3989, 'U@0.4:3'], [-4811, 3590, 'D@0.7:3'], [-4804, 4006, 'U@0.4:2 D@0:4'],
  [-4790, 4022, 'U@0.7:3 D@0.3:4'], [-4786, 3611, 'U@0.3:3'], [-4780, 4038, ''], [-4779, 3641, 'UD@-0.3:3.4'], [-4774, 3579, ''], [-4764, 4077, 'V R@0.3:4.5'],
  [-4752, 3992, 'W'], [-4752, 4053, 'D@-0.2:4'], [-4751, 4096, 'ud@-0.8:2'], [-4739, 4011, 'UD@-4.5:5.6'], [-4733, 4111, ''], [-4729, 4077, ''], [-4726, 4032, ''],
  [-4710, 4014, 'V ~0.15'], [-4710, 4094, 'UD@0:4'], [-4706, 4063, 'U@0:3.3'], [-4692, 4004, 'V ~0.15'], [-4691, 4048, 'Hip'], [-4686, 4078, 'u@-0.2:3.6'],
  [-4676, 3995, 'V ~0.15'], [-4674, 4034, 'Hip'], [-4654, 4032, ''], [-4639, 3946, 'D@0.3:4'], [-4636, 4023, 'U@0:3.5'], [-4634, 3926, 'W Hip'], [-4634, 3979, ''],
  [-4631, 3869, 'Hip'], [-4626, 3888, 'u@0:4.5'], [-4624, 4004, ''], [-4615, 3906, 'Hip'], [-4613, 3957, 'D@0:4'], [-4608, 3994, ''], [-4602, 3920, 'Hip'],
  [-4597, 3861, 'Hip'], [-4597, 3940, 'Hip'], [-4589, 3881, 'Hip'], [-4581, 3897, 'Hip'], [-4578, 3919, 'U@2.6:3.4 D@-1.4:3 D@3.4:3.4'], [-4570, 3858, 'U@-1.6:3'],
  [-4548, 3841, ''],
];

// In the form of grimmered-panels.js.
export const PANELS = [
  [-4885, 3622, '-4.4:0,-1.3:1.3 -4.4:0,-4.7:-2.2'], [-4710, 4014, '0.8:5.2,-5:5'], [-4597, 3940, '-4:4.5,-4.4:-0.8'],
  // on homes in the rows, about the middle of the slope
  [-4916, 3692, '0.5:2.6,-2.9:2.9'], [-4910, 3688, '0.5:2.6,-2.9:2.9'], [-4905, 3711, '0.6:4.6,-2.9:2.9'], [-4899, 3676, '0.5:2.6,-2.9:2.9'],
  [-4892, 3673, '0.5:2.6,-2.9:2.9'], [-4892, 3704, '0.6:4.6,-2.9:2.9'], [-4887, 3696, '0.6:4.6,-2.9:2.9'], [-4883, 3790, '0.5:2.6,-2.9:2.9'],
  [-4878, 3787, '0.5:2.6,-2.9:2.9'], [-4875, 3858, '0.6:4.6,-2.9:2.9'], [-4873, 3783, '0.5:2.6,-2.9:2.9'], [-4868, 3721, '0.5:2.6,-2.9:2.9'],
  [-4868, 3780, '0.5:2.6,-2.9:2.9'], [-4863, 3718, '0.5:2.6,-2.9:2.9'], [-4862, 3777, '0.5:2.6,-2.9:2.9'], [-4860, 3814, '0.6:4.6,-2.9:2.9'],
  [-4852, 3711, '0.5:2.6,-2.9:2.9'], [-4820, 3920, '0.5:2.6,-2.9:2.9'], [-4804, 3790, '0.6:4.6,-2.9:2.9'], [-4758, 3834, '0.6:4.6,-2.9:2.9'],
  [-4753, 3704, '0.5:2.6,-2.9:2.9'], [-4740, 3823, '0.6:4.6,-2.9:2.9'], [-4729, 3825, '0.6:4.6,-2.9:2.9'], [-4717, 3817, '0.6:4.6,-2.9:2.9'],
  [-4710, 3814, '0.6:4.6,-2.9:2.9'], [-4704, 3810, '0.6:4.6,-2.9:2.9'], [-4682, 3833, '0.5:2.6,-2.9:2.9'],
];

const hagen = (x, z) => z < 3830 && x > (z < 3685 ? -4770 : z < 3790 ? -4640 : -4580);
const within = (x, z) => x < -4540 && x > -5000 && z > 3540 && z < 4130 && !hagen(x, z);

/** Comes after hagen-west.js, which has the houses next to these. Returns how many houses it found. */
export function settle(buildings, chance) {
  let homes = 0;
  for (const b of buildings) {
    const r = b.r[0];
    if (!within(r[0] / 10, -r[1] / 10)) continue;
    if (b.c === 'annexe' && b.rs === 'skillion') b.look = 'carnegieWing';
    if (b.c !== 'terrace') continue;
    b.look = b.h > 45 ? 'carnegieTall' : 'carnegieLow';
    b.solar = houseAt(PANELS, r)?.[2];
    if (b.h < 45) b.gables = DORMERS[Math.min(Math.hypot(r[2] - r[0], r[3] - r[1]), Math.hypot(r[4] - r[2], r[5] - r[3])) < NARROW * 10 ? 'narrow' : 'wide'];
    homes++;
  }
  return homes + settleVillas(buildings, chance, { villas: VILLAS, panels: PANELS, garages: [], within });
}
