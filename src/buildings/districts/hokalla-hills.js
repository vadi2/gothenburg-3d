// S:t Jörgen's park and the hills round it, x -1000 to 0, z -5152 to -4500 (T51): the old hospital, whose houses are homes and a school now, and the water tower. The villas between them: western-villas.js.
// Outlines and eaves are the city's survey (pipeline/far/hokalla-hills.json), roofs its aerial photo of 2025, walls and years its plan for Sankt Jörgens väg of 2021; what of it is a guess: docs/reference/hokalla-hills.md
import { WHITE } from './backa.js';
import { nameLooks, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';

const PLASTER = '#e8e5dc', FELT = '#5d6a73', CAP = '#c9ccca';
/** White and smooth, of about 1960, under what looks flat from the ground. */
const white = (x, z, floors, more) => [x, z, { style: LAMELLA, walls: [PLASTER], brick: 0, roof: 'flat', felt: FELT, cap: CAP, noPlant: 1, stack: 0, sober: 1, lights: 0, ...more }, 0, 0, more?.felt ?? FELT, floors];
const balconies = (to, every = 8) => ({ balcony: { cols: [WHITE], min: 8, every, from: 1, to } });
/** Flats of 2005 to 2010, higher than the hospital was. */
const tall = (x, z, floors, more) => white(x, z, floors, { roof: 'hipped', wings: 1, pitch: 0.2, sheet: FELT, eaves: 0.4, soffit: WHITE, ...more });
/** Balconies behind glass along a wall of those flats, `l` metres from end to end, which the survey has as a house of its own. */
const glass = (to, l) => ({ kind: 'glassbays', to, min: l - 0.6, max: l + 0.6, at: [l / 2], w: l - 0.1, out: 0.06, frame: PLASTER, hues: [WHITE] });
const closed = (x, z, to, l) => white(x, z, 6, { plain: 1, art: [glass(to, l)] });
const box = (x, z, wall, felt, more) => [x, z, { style: PLAIN, walls: [wall], brick: 0, plain: 1, roof: 'flat', felt, cap: '#8f9596', noPlant: 1, stack: 0, ...more }];
/** The boiler house of 1956: two halves of red brick, each with a roof that falls away from the other. */
const boiler = (x, z, falls) => [x, z, { style: INDUSTRY, walls: ['#96543f'], brick: 1, roof: 'lean_to', pitch: 0.12, falls, eaves: 0.3, stack: 0, sheet: '#66737b' }];
const STAFF = { style: LAMELLA, walls: ['#e3c47f'], brick: 0, pitch: 0.75, eaves: 0.4, soffit: WHITE, sober: 1, lights: 0 };

export const { LOOKS, named: HOUSES } = nameLooks('hokallaHills', [
  white(-878, -4896, 6, { balcony: { cols: [WHITE], min: 8, every: 8, from: 1, court: 1 } }), // the half-moon of 2010, where Kristiansborg stood
  white(-825, -4810, 5, balconies([-0.92, -0.38])), white(-835, -4805, 5), white(-813, -4792, 1),
  white(-750, -4818, 4, balconies([-0.92, -0.38])), white(-683, -4816, 4, balconies([-0.92, -0.38])),
  tall(-692, -4730, 6), closed(-693.9, -4737.7, [-0.27, 0.96], 24.8), closed(-683.1, -4726.5, [0.96, 0.28], 11.4), closed(-697, -4722.2, [-0.96, -0.28], 11.7),
  tall(-641, -4745, 5, { art: [glass([-0.27, 0.96], 25.1), glass([0.96, 0.28], 11.8), glass([-0.96, -0.28], 11.9)] }), tall(-875, -4641, 6, balconies([-1, -0.07])), tall(-843, -4623, 6, balconies([-1, -0.07])),
  ...[[-867.9, -4647.4], [-866.7, -4633.1], [-835.9, -4629.3], [-835.3, -4615]].map(([x, z]) => box(x, z, PLASTER, FELT)), // their entrances
  // The three wards of the 1960s that are a school now, and the glass passage before them
  white(-826, -4706, 2), white(-798, -4704, 3), white(-772, -4707, 3), white(-808, -4735, 1, { felt: '#b8c0c0' }),
  white(-794, -4610, 2), // the ward that stands alone, along the road
  box(-738, -4712, '#d8d5cb', '#78827f', { style: INDUSTRY }),
  boiler(-638, -4669, [40000, -100000]), boiler(-644, -4679, [-40000, 100000]),
  // round two courts, under a low roof that falls to all sides; `bend` gives it the pitch asked for
  white(-230, -4627, 2, { walls: ['#a3a7a6'], roof: 'hipped', bend: 1, pitch: 0.2, sheet: FELT, eaves: 0.4 }),
  [-781, -4881, { ...STAFF, gables: 'Hip V[-7.7:7.7] R@0:5 L@0:7' }, 0, 0, '#4a5559', 3],
  [-788.8, -4873.4, { ...STAFF, roof: 'hipped', plain: 1 }, 0, 0, '#4a5559', 1], // its low wing
  box(-610, -4958, '#aaa79d', '#788080'), // the water tower
]);

/** Sets their looks. Comes before western-villas.js, which takes all that are left. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]?.gables) b.gables = LOOKS[b.look].gables; // in the words of gables.js
  return found;
}
