// Masthuggsterrassen, 1966 to 1968 (Johansson and Serneblad, Riksbyggen), from the city museum's Moderna Göteborg (pages 290 to 297, with photos):
// nineteen slabs of six floors, most of them bent into a V, on a terrace over the street. Ribbed aluminium sheet, painted since 2014: pale grey
// outside, yellow between the windows towards the yards; white balconies there; nearly flat roofs. On top of the hill, round the church, the
// student home of 1968 (Branzell): three floors of concrete with bare pebbles and light brown sheet under the windows, nearly flat roofs of pale
// sheet (aerial photo of 2025).
// Not known: whether every yard is yellow (one is in the photo, others were brown before the painting), and what the shops' fronts are made of.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const SHEET = { style: LAMELLA, hall: 6, walls: ['#cfcfc8', '#cacbc5', '#d4d3ca'], roof: 'flat', cap: '#5f6260', felt: '#707476' };
export const LOOKS = {
  terraceBent: { ...SHEET, yard: '#d3a243', balcony: { cols: ['#e6e8e6'], court: 1, min: 9, every: 2, from: 1 } },
  terraceSlab: { ...SHEET, plain: 1 },
  terraceShops: { style: MODERN, walls: ['#a9a79f'], seed: 60, roof: 'flat', cap: '#5f6260', deck: ['#8d8c86'] },
  studentHome: { style: LAMELLA, plain: 1, hall: 3, walls: ['#a59d92'], bands: { col: '#a5886a', from: 0.02, to: 0.3 }, roof: 'flat', cap: '#6c675f', felt: '#bcc6c6' },
};

// Middle of each house on the map (x east, z south, metres). Heights are measured, but by hand (pipeline/blocks/majorna.py) for the parts of the terrace that were cut.
const HOUSES = [
  ...[[-1587, 970], [-1490, 1019], [-1359, 1094], [-1622, 1030], [-1517, 1080], [-1547, 1137], [-1415, 1136], [-1445, 1190], [-1523, 1216], [-1585, 1232], [-1644, 1230]].map((p) => [...p, 'terraceBent']),
  ...[[-1627, 1311], [-1665, 1282], [-1568, 1279], [-1498, 1261], [-1426, 1237]].map((p) => [...p, 'terraceSlab']),
  ...[[-1524, 972], [-1543, 965], [-1478, 987], [-1388, 980], [-1406, 1008], [-1343, 1026]].map((p) => [...p, 'terraceShops']),
  ...[[-1665, 1172], [-1650, 1102], [-1678, 1047]].map((p) => [...p, 'studentHome']),
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
