// The works south of Högsbo, x -1900 to -1000, z 5168 to 5900 (T61): what the colours of the photo do not say. Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south; format as in ../far.js.
// The houses are in pipeline/far/hogsbo-works.json, the asphalt and the parked cars in hogsbo-works-ground.js, which pipeline/far_ground.py writes.
import { container } from '../stacks.js';

export const BUILT = [[-1900, 5168, -1000, 5900]];
export const HEDGED = BUILT;

const TURF = '#41664a', ROCK = '#76746d', WEEDS = '#5a5644';
export const COURTS = [
  // The pitches of the school
  [TURF, [[-1332, 5210], [-1312, 5209], [-1304, 5237], [-1309, 5243], [-1324, 5246], [-1331, 5218]]],
  [TURF, [[-1353, 5221], [-1339.4, 5218], [-1337, 5236], [-1343, 5242], [-1350, 5241]]],
  [TURF, [[-1246, 5244], [-1237, 5239.4], [-1227, 5256], [-1236, 5259]]],
  // Crushed rock where a new quarter is being built
  [ROCK, [[-1564, 5168], [-1500, 5168], [-1430, 5168], [-1345, 5190], [-1357, 5215], [-1352, 5290], [-1370, 5312], [-1436, 5312], [-1438, 5353], [-1514, 5327], [-1565, 5312], [-1570, 5290], [-1567, 5240], [-1566, 5210]]],
  [ROCK, [[-1318, 5318], [-1300, 5315], [-1296, 5330], [-1300, 5395], [-1318, 5390], [-1312, 5360]]],
  [WEEDS, [[-1345, 5322], [-1318, 5318], [-1312, 5360], [-1318, 5390], [-1355, 5376], [-1352, 5345]]],
];

const RED = '#a8482f', BLUE = '#2f5f93', WHITE = '#d9dad6', RUST = '#8a4a34', GREEN = '#4f9a3c';
export const BLOCKS = [
  // In the yard of the works in the north-west
  ...[[-1783.5, 5197], [-1783, 5204], [-1782.5, 5212], [-1777, 5219], [-1773, 5223.5], [-1769, 5227.5]].map(([x, z]) => container(x, z, 80, RED)),
  container(-1748.5, 5219.5, 0, RED), container(-1748.5, 5223, 0, BLUE), container(-1748.5, 5226.5, 0, RED), container(-1748.5, 5230.5, 0, RUST),
  container(-1773.5, 5251, 90, WHITE), container(-1770, 5251, 90, WHITE), container(-1761.5, 5251, 90, WHITE), container(-1758, 5251, 90, WHITE),
  // Behind the hall at the end of the road
  ...[[-1528, 0], [-1525.4, 0], [-1522.6, 1], [-1519.8, 1], [-1517, 2], [-1514.2, 2], [-1511.4, 0], [-1508.6, 0]].map(([x, k]) => container(x, 5725.5, 90, [BLUE, WHITE, '#d8cc9c'][k])),
  // The recycling yard: skips in rows
  ...[[-1097, 5574], [-1095.6, 5577], [-1094, 5580], [-1092.4, 5583], [-1090.6, 5586], [-1088.8, 5589]].map(([x, z]) => container(x + 4, z, 25, RED)),
  ...[[-1099.5, 5599], [-1096.5, 5605], [-1093.5, 5611]].map(([x, z]) => container(x, z, 117, RED)),
  ...[[-1227.5, 5678], [-1227.5, 5683], [-1227, 5691], [-1220.5, 5691], [-1226, 5696.5], [-1219, 5696], [-1212.5, 5695.5], [-1205.5, 5696.5], [-1224, 5703.5]].map(([x, z]) => container(x, z, 0, RED)),
  ...[[-1240, 5603], [-1239.5, 5607], [-1239, 5611], [-1238.5, 5615]].map(([x, z]) => container(x, z, 5, RUST)),
  ...[5606, 5612.5, 5627, 5633, 5640].map((z, k) => container(-1146 + k * 2.4, z, 15, k % 2 ? RUST : BLUE)),
  // Waste paper in green containers by the building site
  ...[[-1558.5, 5307.5], [-1555.5, 5308.5], [-1552.5, 5309.5], [-1547, 5311], [-1543.5, 5312.3]].map(([x, z]) => container(x, z, 80, GREEN)),
];
