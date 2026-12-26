// The oil depots of Rya (T61), traced on the city's aerial photo of 2025 (CC0); format as in ../far.js.
// The houses are in pipeline/far/rya-depots.json, the asphalt and the parked cars in rya-depots-ground.js, which pipeline/works_ground.py writes; the tanks and pipes: src/features/rya-depots.js.
import { container, trailer } from '../stacks.js';

export const BUILT = [[-5712, 905, -5012, 1802]];
export const HEDGED = BUILT;

const BLUE = '#3f6f94', RED = '#94473a', WHITE = '#c9ccc9', GREEN = '#4f7466';
export const BLOCKS = [
  // Lorries that wait to be filled, and the park by the crossing
  ...[[-5243, 1626.5, 2], [-5243, 1631, 2], [-5231.5, 1626, 2], [-5231.5, 1630.5, 2], [-5240, 1648, 176], [-5236, 1655, 176], [-5193, 1656.5, 177], [-5205, 1657.5, 177], [-5053, 1026, 176], [-5053, 1036.5, 176], [-5053, 1045, 176], [-5053, 1052, 176], [-5036, 1036, 92], [-5031, 1038, 92], [-5026, 1036, 92], [-5033, 1326, 95], [-5072.5, 958, 92]].flatMap((at) => trailer(...at)),
  // Among the workshops: containers
  ...[[-5588, 1037, 2, RED], [-5588, 1041, 2, BLUE], [-5588, 1045, 2, WHITE], [-5601.5, 1064, 85, BLUE], [-5598, 1063.6, 85, BLUE], [-5612.5, 1072, 88, BLUE], [-5651, 1119, 5, BLUE], [-5651, 1123, 5, GREEN], [-5647, 1131, 5, BLUE], [-5639, 1139, 5, BLUE], [-5621, 1132, 95, WHITE], [-5617, 1132, 95, BLUE], [-5676, 968, 0, RED], [-5676, 974, 0, WHITE], [-5676, 979, 0, BLUE],
    [-5640, 1192.5, 2, WHITE], [-5608, 1192, 2, WHITE], [-5571, 1191, 2, BLUE], [-5469, 1196.5, 90, BLUE], [-5418, 1514, 95, BLUE], [-5411, 1513, 80, GREEN], [-5404, 1730, 100, BLUE], [-5400.5, 1731, 100, RED], [-5397, 1732, 100, WHITE], [-5393.5, 1733, 100, BLUE]].map((at) => container(...at)),
];
