// The works south of Högsbo, x -1900 to -1000, z 5168 to 5900 (T61): what the colours of the photo do not say. Traced on the city's aerial photo of 2025 (CC0), metres, x east and z south; format as in ../far.js.
// The houses are in pipeline/far/hogsbo-works.json, the asphalt and the parked cars in hogsbo-works-ground.js, which pipeline/works_ground.py writes.
import { container } from '../stacks.js';

export const BUILT = [[-1900, 5168, -1000, 5900]];
export const HEDGED = BUILT;
export const FELLED = [[-1249.5, 5415], [-1360.5, 5207.5], [-1359.5, 5196.5], [-1358.5, 5228.5], [-1041.5, 5508.5], [-1034.5, 5532.5], [-1140.5, 5685.5]]; // the first stands right in a hedge, the others where bare rock and yards are

const TURF = '#41664a', ROCK = '#76746d', WEEDS = '#5a5644', CONCRETE = '#bdbab1';
export const COURTS = [
  // The small pitch beside the school; the two others are on its roof, see hogsbo-works.js in districts
  [TURF, [[-1246, 5244], [-1237, 5239.4], [-1227, 5256], [-1236, 5259]]],
  // Crushed rock where a new quarter is being built
  [ROCK, [[-1564, 5168], [-1500, 5168], [-1430, 5168], [-1345, 5190], [-1357, 5215], [-1352, 5290], [-1370, 5312], [-1436, 5312], [-1438, 5353], [-1514, 5327], [-1565, 5312], [-1570, 5290], [-1567, 5240], [-1566, 5210]]],
  [ROCK, [[-1318, 5318], [-1300, 5315], [-1296, 5330], [-1300, 5395], [-1318, 5390], [-1312, 5360]]],
  // Two decks of the halls being built east of the recycling yard
  [CONCRETE, [[-1039, 5522], [-1028, 5520], [-1008.5, 5560], [-1027, 5569.5], [-1040, 5548]]], [CONCRETE, [[-1026, 5570], [-1010, 5562], [-1002, 5576], [-1002, 5602], [-1009, 5608]]],
  [WEEDS, [[-1345, 5322], [-1318, 5318], [-1312, 5360], [-1318, 5390], [-1355, 5376], [-1352, 5345]]],
];

const RED = '#a8482f', BLUE = '#2f5f93', WHITE = '#d9dad6', RUST = '#8a4a34', GREEN = '#4f9a3c';
export const BLOCKS = [
  // In the yard of the works in the north-west
  ...[[-1783.5, 5197], [-1783, 5204], [-1782.5, 5212], [-1777, 5219], [-1773, 5223.5], [-1769, 5227.5]].map(([x, z]) => container(x, z, 80, RED)),
  container(-1748.5, 5223, 0, BLUE), container(-1748.5, 5226.5, 0, RED), container(-1748.5, 5230.5, 0, RUST),
  container(-1773.5, 5251, 90, WHITE), container(-1770, 5251, 90, WHITE), container(-1761.5, 5251, 90, WHITE), container(-1758, 5251, 90, WHITE),
  // Behind the hall at the end of the road
  ...[[-1528, 0], [-1525.4, 0], [-1522.6, 1], [-1519.8, 1], [-1517, 2], [-1514.2, 2], [-1511.4, 0], [-1508.6, 0]].map(([x, k]) => container(x, 5725.5, 90, [BLUE, WHITE, '#d8cc9c'][k])),
  // The recycling yard: skips in rows
  ...[[-1093, 5574], [-1091.6, 5577], [-1090, 5580], [-1088.4, 5583], [-1086.6, 5586], [-1084.8, 5589]].map(([x, z]) => container(x, z, 25, RED)),
  ...[[-1099.5, 5599], [-1096.5, 5605], [-1093.5, 5611]].map(([x, z]) => container(x, z, 117, RED)),
  ...[[-1227.5, 5678], [-1227.5, 5683], [-1227, 5691], [-1220.5, 5691], [-1226, 5696.5], [-1219, 5696], [-1212.5, 5695.5], [-1205.5, 5696.5], [-1224, 5703.5]].map(([x, z]) => container(x, z, 0, RED)),
  ...[[-1240, 5603], [-1239.5, 5607], [-1239, 5611], [-1238.5, 5615]].map(([x, z]) => container(x, z, 5, RUST)),
  ...[[-1141.2, 5627], [-1138.8, 5633], [-1136.4, 5640]].map(([x, z], k) => container(x, z, 15, k % 2 ? RUST : BLUE)),
  ...[0, 1, 2, 3, 4].map((i) => container(-1139.6 + 3.6 * i, 5601.5 + 6.2 * i, 120, i % 2 ? RUST : RED)), // the train of skips along the drive
  ...[0, 1, 2, 3, 4].map((i) => container(-1153.5 + 3 * i, 5606 + 8.5 * i, 10, [RUST, WHITE, RED][i % 3])), // before the rock
  ...[[-1037, 5670], [-1035, 5673.4], [-1030.5, 5678], [-1028.6, 5681.4], [-1025.6, 5685], [-1023.6, 5688.4]].map(([x, z]) => container(x, z, 28, RED)),
  ...[[-1054, 5641], [-1048.5, 5637], [-1041, 5652], [-1038, 5657], [-1065, 5626]].map(([x, z], i) => container(x, z, 28, [RUST, BLUE][i % 2])),
  ...[[-1099, 5684], [-1096.6, 5689], [-1094.5, 5694], [-1087, 5684], [-1088, 5690]].map(([x, z], i) => container(x, z, i < 3 ? 0 : 85, RUST)),
  ...[[-1101, 5556.5], [-1097.5, 5559.5], [-1110, 5564]].map(([x, z]) => container(x, z, 35, RED)),
  [-1074.5, 5602, 15, 5, 3.4, 120, WHITE], // the hut on the yard
  [-1104.5, 5653.3, 45.8, 0.7, 2.6, 36, CONCRETE], [-1147.5, 5590, 16, 4, 2.2, -60, CONCRETE],
  // Halls of concrete being built east of the street: footings, walls and huts
  [-1050.5, 5574, 44, 6.5, 0.9, -59, CONCRETE], [-1071.5, 5519, 26, 8, 3.2, -86, '#cfcdc6'], [-1029.5, 5614, 18, 5, 2.8, -58, WHITE], [-1013, 5642, 30, 4.6, 2.8, -58, WHITE],
  // Waste paper in green containers by the building site
  ...[[-1558.5, 5307.5], [-1555.5, 5308.5], [-1552.5, 5309.5], [-1547, 5311], [-1543.5, 5312.3]].map(([x, z]) => container(x, z, 80, GREEN)),
];
export const HEAPS = [
  // The recycling yard: what is sorted there, wood chips and soil
  [-1093, 5671, 8, 6, 2.8, -40, ['#b9a98c', '#8f9ca3', '#d5d3cb', '#77705f']], [-1068, 5675.5, 9, 7.5, 3.6, 20, ['#a9b8c2', '#d9dcdc', '#7f8d96', '#6f7a63']], [-1072.5, 5708, 11, 5, 3.4, 45, ['#9a978e', '#cfccc2', '#6f6a60']],
  [-1056, 5626, 7, 3.6, 2.6, 25, '#b8a78a'], [-1021, 5699, 10, 6, 3.6, 25, '#b99a6b'], [-1009, 5719.5, 7, 5, 3, -30, '#7a573b'], [-1018, 5740, 11, 8, 5.5, -40, '#a38567'], [-1117, 5604, 4, 2.4, 1.6, 0, ['#d5d6d3', '#8d9296']],
];
export const LORRIES = [[-1100, 5594, -1095, 5604, '#d99a2b', '#a8482f'], [-1172.5, 5683.5, -1165, 5677, '#3d6ea8', '#2f5f93'], [-1158, 5674.5, -1149, 5670, '#e4e6e5', '#d9dad6']];
