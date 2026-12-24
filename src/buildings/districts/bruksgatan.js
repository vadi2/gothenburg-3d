// Bruksgatan 13 in Kungsladugård: white plaster on three floors under red tiles, as on a photo of the painting on its gable
// (docs/reference/wall-paintings.md). Which house on the map it is, is assumed.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

// Without windows or doors: walls under 13 m, which are its two gables (12.5 and 12.9 m) and a jog of 2.5 m; the shortest wall to the yard has 13.1.
export const LOOKS = { bruksgatan: { style: LAMELLA, walls: ['#dcdad2'], gable: '#dcdad2', ends: 13 / 52.4, roof: 'gabled', felt: '#b07f6c', tiles: 1, plain: 1 } };
export const settle = (buildings) => settleHouses(buildings, [[-3452.7, 2240.1, 'bruksgatan']], LOOKS);
