// The six terraces of Grimmered round -4060,3710, home by home: flat roofs of dark felt, on each in the middle a roof light and 2 m beside it a flue, read off the city's aerial photo of 2025.
// They are cut in pipeline/blocks/grimmered_terraces.py. The walls are not to be seen from above: a guess.
import { LAMELLA } from '../styles.js';

const HOME = { style: LAMELLA, walls: ['#b59a86'], brick: 1, plain: 1, roof: 'flat', deck: ['#59636a'], cap: '#4d565c', board: 0.3, noPlant: 1, stack: 0 };

// The way of the party walls, [east, south], then the middle of each home, x east and z south in metres.
const ROWS = [
  [[0.96, 0.29], [-4117.0, 3733.1], [-4119.8, 3738.7], [-4120.5, 3744.6], [-4120.5, 3750.7], [-4117.5, 3757.8], [-4115.8, 3764.6], [-4118.4, 3770.1], [-4122.2, 3774.9], [-4120.2, 3781.4]],
  [[0.93, 0.38], [-4103.6, 3717.6], [-4102.6, 3711.7], [-4101.7, 3705.6], [-4101.4, 3699.4], [-4101.8, 3693.1], [-4102.0, 3686.7], [-4103.1, 3680.1], [-4104.8, 3673.1], [-4104.1, 3667.0], [-4100.9, 3662.1], [-4100.1, 3656.2], [-4097.0, 3650.8]],
  [[-0.51, -0.86], [-4041.8, 3652.0], [-4048.9, 3651.9], [-4055.0, 3653.4], [-4062.5, 3652.6], [-4069.8, 3652.1], [-4076.6, 3652.5]],
  [[0.22, -0.97], [-4052.0, 3694.1], [-4058.1, 3694.3], [-4064.2, 3694.5], [-4070.3, 3694.9], [-4076.6, 3695.0]],
  [[0.91, -0.41], [-4028.5, 3717.7], [-4029.8, 3711.7], [-4030.6, 3705.8], [-4030.2, 3699.1], [-4030.0, 3692.4], [-4028.8, 3685.4], [-4029.2, 3679.2], [-4029.2, 3672.6]],
  [[0.84, -0.54], [-3982.7, 3754.7], [-3985.9, 3749.5], [-3989.2, 3744.4], [-3994.2, 3740.4], [-3999.8, 3737.0], [-4005.3, 3733.5], [-4010.4, 3729.7], [-4015.0, 3725.4]],
];
const PANELS = new Set(['-4076.6,3695', '-3982.7,3754.7']); // on each half of the roof
const LIGHT = 0.6, FLUE = 0.4; // m, half their widths; a guess, like their heights

/** Things on the roof of the home at `x`, `z`; the first: the way of the party walls. */
function onRoof([dx, dz], x, z) {
  const at = (u, v) => [x + dx * u + dz * v, z + dz * u - dx * v]; // v: across, towards the flue
  const field = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].flat();
  const works = [
    { at: field(-LIGHT, -LIGHT, LIGHT, LIGHT), skin: 'white', walls: 0.25, rise: 0.2 },
    { at: field(-FLUE, 2.1 - FLUE, FLUE, 2.1 + FLUE), skin: 'slate', walls: 0.9 },
  ];
  if (PANELS.has(`${x},${z}`)) for (const u of [-6.6, 1.2]) works.push({ at: field(u, -2.4, u + 5.4, 2.4), skin: 'panel', walls: 0.2, rows: 3, fill: 0.95 });
  return works;
}

const homes = ROWS.flatMap(([way, ...at]) => at.map(([x, z]) => [x, z, onRoof(way, x, z)]));
export const LOOKS = Object.fromEntries(homes.map(([, , works], i) => [`grimmeredHome${i}`, { ...HOME, works }]));
export const NAMED = homes.map(([x, z], i) => [x, z, `grimmeredHome${i}`]);
/** Garages whose roofs are paved terraces: [x, z, colour]. */
export const DECKS = [[-4023, 3736, '#a39e94'], [-4018, 3740, '#b5a79a'], [-4012, 3744, '#8f8c86'], [-4007, 3747, '#a29c92'], [-4002, 3752, '#c9cabd'], [-3998, 3756, '#bfb7a8'], [-3994, 3761, '#a8a49c']];
