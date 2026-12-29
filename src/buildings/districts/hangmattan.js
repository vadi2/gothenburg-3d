// "Hängmattan": the blocks along Karl Johansgatan at Kommendörsgatan and Kaptensgatan. All of it was landshövdingehus until the 1970s, when most were
// replaced. From the city museum's conservation programme (Majorna 20-23, pages 280 and 290) and the aerial photo of 2025; docs/reference/klippan-karl-johansgatan-hotel.md.
// Karl Johansgatan 22, on the corner of Kommendörsgatan, is the one that stayed on this side: 1884, a rusticated plaster ground floor, two floors of
// boards, a bay two floors high on the cut corner under a slender curved roof, a red mansard.
// Not known: the exact years of the new blocks, and what their fronts look like at street level. Brick, balconies and roofs are from the air.
import { LANDSHOVDING, LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const GORAN = { style: LANDSHOVDING, walls: ['#e2dac6'], seed: 172, sheet: '#9c5f56', dormers: 1, cap: '#9c5f56' };
const BAY = [3.4, 0.9, 1, 0.1]; // width, height of its gable, over the ground floor, up to just above the eaves
export const LOOKS = {
  // The seed gives the ground floor its blocks, see facade-shader.js. The ironwork on top of the bay's roof is left out.
  karlJohan22: { style: LANDSHOVDING, walls: ['#b99680'], seed: 172, sheet: '#944d4a', dormers: 1, towers: [[-2208.2, -1063.5, 2.15, 'swept', 0.4]], cap: '#a3604f' },
  // The two new houses between Kaptensgatan and Kommendörsgatan: on the aerial photo a pale green roof without chimneys, white balconies to the south and the west, none on Karl Johansgatan and Kommendörsgatan.
  hangmattan: { style: LAMELLA, walls: ['#b5714f', '#b06c4a'], brick: 1, sober: 1, stack: 0, lights: 0, roof: 'gabled', sheet: '#adb9ac', felt: '#adb9ac', cap: '#adb9ac',
    balcony: [[0.49, -0.872], [-0.872, -0.49]].map((to) => ({ cols: ['#e6e8e3'], every: 2, from: 1, to })) },
  // Kvarteret S:t Göran (page 292, with photos). Djurgårdsgatan 19 to 25, 1889 and 1890: large flats behind rich fronts, pale boards over a dark
  // rusticated ground floor, bays two floors high on brackets, small dormers in a steep roof of red sheet. In reality the bays have slanting sides
  // and a roof of their own. Number 27 made way for a new white house in 1985. Kommendörsgatan 16 to 20, 1915, K S Hansson: plaster, smooth
  // upright boards, a steep broken roof of brown tiles. Not known: the colour of the boards, and anything but the roof of the house on Karl Johansgatan.
  goran19: { ...GORAN, skirt: [2.6, 2.1, '#8d5a52'], bays: [[-2082.9, -1110.6], [-2079.4, -1117.6]].map((p) => [...p, ...BAY]) },
  goran21: { ...GORAN, bays: [[-2072.9, -1128.2], [-2067.4, -1137.2], [-2063.4, -1143.9], [-2057.4, -1154.1]].map((p) => [...p, ...BAY]) },
  goran27: { style: LAMELLA, plain: 1, walls: ['#e4e0d6'], roof: 'gabled', pitch: 0.6, sheet: '#a8625a', cap: '#a8625a' },
  goran1915: { style: LANDSHOVDING, walls: ['#ddd3bd'], seed: 205, tiles: 1, dormers: 1, felt: '#8f6f60', cap: '#7d6154' },
  goranCorner: { style: LANDSHOVDING, walls: ['#d6d5cc'], roof: 'gabled', sheet: '#a8625a' },
};

// Middle of each house on the map (x east, z south, metres). The heights on the map are measured.
const HOUSES = [
  [-2209.6, 1076.1, 'karlJohan22'],
  [-2204, 1120, 'hangmattan'], [-2238, 1101.5, 'hangmattan'],
  [-2107.35, 1176.55, 'goran1915'], [-2080.85, 1143.55, 'goran21'], [-2088.85, 1110.2, 'goran19'], [-2062.2, 1171.95, 'goran27'], [-2105.9, 1104.25, 'goranCorner'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
