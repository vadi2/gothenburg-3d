// The yard inside the white block at the southern end of Turkosgatan (T70). m, x east and z south, off the city's aerial photo of 2025 (CC0). The ground of the map ends at z = 6752: the southern half of the yard
// lies beyond it. Its drive and walks are in tynnered-homes-paving.js,
// tynnered-walks.js and ../far-yards-tynnered-ground.js, its hedges in far-hedges.json, the houses in buildings/districts/turkosgatan-end.js.
import { disc } from '../brunnsbo-towers.js';
import { table } from '../yard-things.js';

const SAND = '#c4a68c', SLABS = '#b3aa9a', BLUE = '#33779c', WOOD = '#6f5f4b';

export const COURTS = [
  [SAND, [[-4066, 6707], [-4061, 6705], [-4054, 6704.8], [-4046.5, 6708.5], [-4050, 6712], [-4052.5, 6716.5], [-4057.5, 6719.5], [-4060, 6717.5]]],
  [SLABS, disc(-4083.4, 6714.6, 2.9)],
  [BLUE, [[-4066.6, 6744.8], [-4057, 6739.6], [-4050, 6751], [-4062.7, 6751]]],
];

export const PLAY = [['swings', -4059, 6714, 1.05, 0.4, 1], ['rocker', -4058.6, 6744.4, 0.6, 0.3, 1], ['rocker', -4063.6, 6746, 1.4, 0.6, 2], ['nest', -4055.2, 6747.6, 0.5, 0.5, 1]];

export const BLOCKS = [[-4058, 6705.9, 90], [-4054.3, 6706.2, 60], [-4084.9, 6714.6, 30], [-4082.6, 6713.4, 80], [-4082.5, 6716.2, 150]].flatMap(([x, z, turn]) => table(x, z, turn, WOOD));

export const BUSHES = [[-4047.6, 6716.2, 1.8]];
