// The brick school by Toltorpsgatan in Mölndal, of the seventies: four wings of two floors under one low hipped roof of orange tiles, round a court with a roof of glass. Cut by
// pipeline/blocks/toltorp_south.py; roof and shape after the city's aerial photo of 2021 (CC0), the brick after what is written about it: docs/reference/toltorp.md
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

export const LOOKS = {
  toltorpNewSchool: { style: LAMELLA, walls: ['#7c4d40'], brick: 1, plain: 1, fresh: 1, roof: 'hipped', pitch: 0.38, tiles: 1 },
  toltorpSchoolCourt: { style: LAMELLA, walls: ['#c9cfd0'], plain: 1, fresh: 1, noPlant: 1, roof: 'gabled', pitch: 0.2, sheet: '#dfe4e4' },
  toltorpChain: { style: WOOD, walls: ['#e6e2d8'], tiles: 1 },
  toltorpChainGarage: { style: PLAIN, walls: ['#e6e2d8'], roof: 'gabled', pitch: 0.3, gates: [-0.55, -0.84] }, // its door towards the yard
  toltorpChainLow: { style: WOOD, walls: ['#e6e2d8'], roof: 'flat' }, // the joints of the chain
};
const HOUSES = [[1034.6, 4143.1, 'toltorpNewSchool', 0, 1, '#b98a68'], [1039.4, 4144.4, 'toltorpSchoolCourt', 0, 1, '#dfe4e4'],
  // the chain of houses by Krokslättsgatan, cut there too
  [1272.8, 3653.7, 'toltorpChain', 0, 0, '#c4693f'], [1282.5, 3654.8, 'toltorpChainGarage', 0, 0, '#ad7f66'], [1287.7, 3663.6, 'toltorpChain', 0, 0, '#bd6c47'], [1290.5, 3656.2, 'toltorpChainLow', 0, 0, '#8e2c28'],
  [1297.6, 3659.3, 'toltorpChain', 0, 0, '#b5653f'], [1297.0, 3662.9, 'toltorpChainLow', 0, 0, '#8e2c28']];

// Houses whose door the game put before a garage or a shed, or in the air: the middle of the house and where its doors are, [x, z, [x, z, ...]] on the walls. On the side of the drive, of the
// paved yard or of the street, as on the city's aerial photo of 2021; the spot on the wall is a guess.
const DOORS = [[1277.9, 3732.4, [1282, 3726.1]], [1795.5, 3758.7, [1786.2, 3762.1]], [1606.4, 3400.5, [1588.2, 3388.5, 1619.8, 3399.2]]];

export function settle(buildings) {
  for (const b of buildings) {
    const house = houseAt(DOORS, b.r[0]);
    if (house && b.c !== 'garage') b.doors = house[2];
  }
  return settleHouses(buildings, HOUSES, LOOKS);
}
