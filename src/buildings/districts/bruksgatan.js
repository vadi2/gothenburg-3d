// Bruksgatan 13 in Majorna: white plaster on three floors under red tiles. Seen on a photo of the painting on its gable (docs/reference/wall-paintings.md).
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = { bruksgatan: { style: LAMELLA, walls: ['#dcdad2'], roof: 'gabled', felt: '#b07f6c', tiles: 1, plain: 1 } };
export const settle = (buildings) => settleHouses(buildings, [[-3452.7, 2240.1, 'bruksgatan']], LOOKS);
