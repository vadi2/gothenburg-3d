// Roofs in Vasastaden and round Heden that the map had in a wrong colour or shape, read off the city's aerial photo of 2025; heights from the city's base map.
// Walls stay as they were: no photo of them was found. What was wrong with each: docs/reference/vasa-heden-roofs.md
import { STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt } from './settle.js';

const SLATE = '#4a5057';

// [x east, z south of the middle of the box around the house, colour of the roof, its shape where that was wrong too]
const ROOFS = [
  [906.4, 688.35, '#b4623f', 'gabled'], // the small house on Heden, under orange tiles
  [44.75, 939.8, '#5fa5a0'], // a yard house by Storgatan, turquoise
];

export const LOOKS = {
  // The villa below the hill at Föreningsgatan: steep hipped roofs of dark slate, and a round turret with a pointed cap towards the garden.
  slateVilla: { style: STONE, walls: ['#e2d3ae'], roof: 'hipped', wings: 1, steep: 1, pitch: 0.85, sheet: SLATE, dormers: 0, towers: [[-53, -1238.2, 2.1, 'cone', 0.5, 0, SLATE]], cap: SLATE },
  // Two houses that the map had as one (pipeline/blocks/vasastaden_two_roofs.py): the white walls they had together.
  twoRoofs: { style: STONE, walls: ['#ece7dc'], roof: 'hipped' },
  // Rosenlundsgatan: a flat dark roof with fields of solar cells, not one with dormers. In the real house the top floor stands back from the street.
  solarFlats: { style: STONE, walls: ['#ece2cc'], roof: 'flat', felt: '#6d7277', works: [
    [[-519.5, 652.5, -511, 654.4, -514, 666.2, -522, 663.6], 9], [[-501.5, 658.4, -487.4, 662, -489, 670.6, -503.4, 667.4], 7], [[-482, 646.2, -468.4, 650, -469.6, 655.8, -483.4, 652], 4],
    [[-486, 668, -475, 669.6, -475.6, 673.6, -487, 671.6], 3], [[-472, 663.8, -463.4, 665, -464.6, 675, -473.6, 673.6], 8], [[-461, 665, -427, 669.4, -428.4, 679, -462.4, 675], 7],
  ].map(([at, rows]) => ({ at, skin: 'panel', walls: 0.3, rows, fill: 0.85 })) },
};

/** [x east, y north, look, height in metres, 2 to use it even so] */
const HOUSES = [[-46, -1235, 'slateVilla', 6.6, 2], [-469, -671, 'solarFlats'], [210, -712, 'twoRoofs'], [240, -690, 'twoRoofs']];

export function settle(buildings, chance) {
  for (const b of buildings) {
    const line = houseAt(ROOFS, b.r[0]);
    if (!line) continue;
    [, , b.rc] = line;
    if (line[3]) b.rs = line[3];
  }
  return settlePostwar(buildings, HOUSES, chance);
}
