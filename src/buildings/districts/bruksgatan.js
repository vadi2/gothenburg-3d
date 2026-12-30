// Bruksgatan 13 in Kungsladugård: white plaster on three floors under red tiles, as on a photo of the painting on its gable; an orange-beige ground floor and small roof windows,
// and a second painting on the gable by the wire works' chimney, as on one of 2024 (docs/reference/fixfabriken.md). That one is an artist's work, so ours has a pattern of its own
// (docs/reference/wall-paintings.md). Which house on the map it is, is assumed.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

// Without windows or doors: walls under 13 m, which are its two gables (12.5 and 12.9 m) and a jog of 2.5 m; the shortest wall to the yard has 13.1.
export const LOOKS = { bruksgatan: { style: LAMELLA, walls: ['#d8d1bd'], gable: '#dcdad2', foot: [3, '#bfa58c'], ends: 13 / 52.4, roof: 'gabled', pitch: 0.62, turn: [[-3476, -2235.6], [-3463, -2221], [-3432.6, -2248.6], [-3444.6, -2263.4], 6.3], felt: '#b07f6c', tiles: 1, plain: 1, lights: 1,
  art: [{ kind: 'tangle', near: [-3444.6, -2263.4], brim: 0.7, from: 3.1, slope: 0.62 }] } };
export const settle = (buildings) => settleHouses(buildings, [[-3452.7, 2240.1, 'bruksgatan']], LOOKS);
