// The brick school by Toltorpsgatan in Mölndal, of the seventies: four wings of two floors under one low hipped roof of orange tiles, round a court with a roof of glass. Cut by
// pipeline/blocks/toltorp_south.py; roof and shape after the city's aerial photo of 2021 (CC0), the brick after what is written about it: docs/reference/toltorp.md
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  toltorpNewSchool: { style: LAMELLA, walls: ['#7c4d40'], brick: 1, plain: 1, fresh: 1, roof: 'hipped', pitch: 0.38, tiles: 1 },
  toltorpSchoolCourt: { style: LAMELLA, walls: ['#c9cfd0'], plain: 1, fresh: 1, noPlant: 1, roof: 'gabled', pitch: 0.2, sheet: '#dfe4e4' },
};
const HOUSES = [[1034.6, 4143.1, 'toltorpNewSchool', 0, 1, '#b98a68'], [1039.4, 4144.4, 'toltorpSchoolCourt', 0, 1, '#dfe4e4']];
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
