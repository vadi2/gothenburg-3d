// The yard inside the white block at the southern end of Turkosgatan (T70). m, x east and z south, off the city's aerial photo of 2025 (CC0). The ground of the map ends at z = 6752: the southern half of the yard
// lies beyond it. The houses are in buildings/districts/turkosgatan-end.js.
import { disc } from '../brunnsbo-towers.js';
import { way } from '../far-yards-plan.js';

const SAND = '#c4a68c', SLABS = '#b3aa9a', BLUE = '#2f9fd6', WOOD = '#6f5f4b', GREEN = ['#4f5a34', '#5d683c', '#46502f'], BARE = ['#6a6444', '#5f5c3c', '#746a4b'];

/** The drive past the northern wing, the way down the long wing in its shade, and the walks between. */
export const YARDS = [
  way(4, [[-4093, 6712.5], [-4079, 6705], [-4066, 6699], [-4058, 6697.5], [-4050, 6699.4], [-4028, 6706.6], [-4012, 6709.5]]),
  way(5.5, [[-4096.5, 6713.5], [-4087, 6728.5], [-4075, 6749.5]]),
  way(2.4, [[-4071, 6704], [-4057.5, 6729.5], [-4045, 6750.5]]),
  way(2.8, [[-4074, 6740], [-4057.5, 6730.5], [-4034, 6718.2]]),
].map((ring) => [ring]);

export const COURTS = [
  [SAND, [[-4066, 6707], [-4061, 6705], [-4054, 6704.8], [-4046.5, 6708.5], [-4050, 6712], [-4052.5, 6716.5], [-4057.5, 6719.5], [-4060, 6717.5]]],
  [SLABS, disc(-4083.4, 6714.6, 2.9)],
  [BLUE, [[-4066.6, 6744.8], [-4057, 6739.6], [-4050, 6751], [-4062.7, 6751]]],
];

export const PLAY = [['swings', -4059, 6714, 1.05, 0.4, 1], ['rocker', -4058.6, 6744.4, 0.6, 0.3, 1], ['rocker', -4063.6, 6746, 1.4, 0.6, 2], ['nest', -4055.2, 6747.6, 0.5, 0.5, 1]];

/** A table with its two benches. */
const table = (x, z, turn) => {
  const a = (turn * Math.PI) / 180, beside = (off) => [x + off * Math.sin(a), z + off * Math.cos(a), 1.8, 0.3, 0.05, turn, WOOD, 0.42];
  return [[x, z, 1.8, 0.75, 0.06, turn, WOOD, 0.7], [x, z, 1.2, 0.1, 0.7, turn, WOOD], beside(0.7), beside(-0.7)];
};
export const BLOCKS = [[-4058, 6705.9, 90], [-4054.3, 6706.2, 60], [-4084.9, 6714.6, 30], [-4082.6, 6713.4, 80], [-4082.5, 6716.2, 150]].flatMap((one) => table(...one));

export const HEDGES = [[[-4068, 6744.5], [-4057, 6738], [-4049.2, 6750.6]], [[-4068, 6744.5], [-4064.4, 6750.6]]];

export const HEAPS = [
  [-4050.1, 6715.8, 0.9, 0.9, 1, 0, GREEN], [-4047.6, 6716.2, 0.9, 0.9, 0.9, 40, GREEN], [-4047.6, 6711.6, 0.7, 0.7, 0.8, 0, BARE], [-4044.4, 6713, 0.9, 0.9, 1, 20, GREEN], [-4067.4, 6707.4, 0.8, 1.6, 1, 20, BARE],
  [-4077.6, 6717.4, 2, 1.6, 1.5, 30, BARE], [-4074.6, 6720.6, 1.7, 1.7, 1.4, 0, BARE],
];
