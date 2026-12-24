// "Hängmattan": the blocks along Karl Johansgatan at Kommendörsgatan and Kaptensgatan. All of it was landshövdingehus until the 1970s, when most were
// replaced. From the city museum's conservation programme (Majorna 20-23, pages 280 and 290) and the aerial photo of 2025; docs/reference/klippan-karl-johansgatan-hotel.md.
// Karl Johansgatan 22, on the corner of Kommendörsgatan, is the one that stayed on this side: 1884, a rusticated plaster ground floor, two floors of
// boards, a bay two floors high on the cut corner under a slender curved roof, a red mansard.
// Not known: the exact years of the new blocks, and what their fronts look like at street level. Brick, balconies and roofs are from the air.
import { LANDSHOVDING, LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

export const LOOKS = {
  // The seed gives the ground floor its blocks, see facade-shader.js. The ironwork on top of the bay's roof is left out.
  karlJohan22: { style: LANDSHOVDING, walls: ['#b99680'], seed: 172, sheet: '#944d4a', dormers: 1, towers: [[-2208.2, -1063.5, 2.15, 'swept', 0.4]], cap: '#a3604f' },
  hangmattan: { style: LAMELLA, walls: ['#bd7d57', '#b87852'], brick: 1, roof: 'gabled', sheet: '#c3c9bf', felt: '#c3c9bf', cap: '#d5d8d0', balcony: { cols: ['#e9e9e4'], every: 2, from: 1, both: 1 } },
  // The stepped houses south of them: pale yellow walls, brown tiles.
  hangmattanTiles: { style: LAMELLA, walls: ['#e2cf9f'], tiles: 1, felt: '#b5866c', balcony: { cols: ['#e6dfcc'], court: 1, every: 2, from: 1 } },
};

// Middle of each house on the map (x east, z south, metres). The heights on the map are measured.
const HOUSES = [
  [-2209.6, 1076.1, 'karlJohan22'],
  [-2204, 1120, 'hangmattan'], [-2238, 1101.5, 'hangmattan'], [-2285, 1153, 'hangmattan'],
  [-2225.6, 1255.4, 'hangmattanTiles'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
