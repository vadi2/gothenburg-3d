// Stabbegatan, the estate south of it, Robertshöjd, Spåntorget and the hospital, x 4640 to 5800, and Björkekärr's northern end, z -1900 to -2120, beyond the edge of the map: the houses of public/data/far-houses.json that have a look of their own (T56). src/features/eastern-estates.js builds them.
// Shapes, roofs and their colours, balconies and the sides they are on are read off the city's aerial photo of 2025 (CC0); brick and render where a wall shows in it, else a guess. docs/reference/kalltorp.md, "Stabbegatan, Robertshöjd".
import { signedArea } from '../shapes.js';
import { PALETTE, SHED_WALLS } from '../colours.js';
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';
import { DECK } from '../../yards/far-yards-plan.js';
import { box, LOOKS as ROSENDAL } from './rosendal.js';
import { HOUSES as STABBETORGET } from './stabbetorget.js';
import { HOUSES as CHURCH } from './bjorkekarr-church.js';
import { HOUSES as STOCKVAGN, isTwin } from './stockvagnsgatan.js';
import { HOUSES as TRATORGET, settle as settleTratorget } from './tratorget.js';
import { HOUSES as BRICK } from './brick-estate.js';
import { HOUSES as BY_THE_SQUARE } from './stabbetorget-south.js';

const YELLOW = ['#d9c58e', '#d6c087'], RED = ['#9c5a44'];
/** A long house under tiles, straight or bent. `to`: [east, north], the way its balconies face. */
const tiled = (walls, felt, rail, to, more) => ({ style: LAMELLA, walls, brick: 1, roof: 'hipped', tiles: 1, pitch: 0.42, felt, clay: [0.92, 1], balcony: { cols: [rail], every: 4, from: 1, min: 12, to }, ...more });
const flat = (walls, felt, more) => ({ style: LAMELLA, walls, roof: 'flat', felt, plain: 1, ...more });
/** The new houses at the top of Stabbegatan: white roofs with a box on them, then the dark ones across the street. */
const white = (x, z) => flat(['#7b5a4b', '#84604f'], '#e6e9ea', { fresh: 1, noPlant: 1, works: [box(x, z, 4, 3, 1.4)], balcony: { cols: ['#d8dadb'], every: 3, from: 0, min: 12, to: [-0.4, -0.92] } });
const dark = (more) => flat(['#8a8f90', '#6f7679'], '#59626a', { fresh: 1, ...more });
/** Half a ring of brick under low sheet, rough render below, pale balconies towards the yard. */
const ring = { style: LAMELLA, walls: ['#93503f'], brick: 1, roof: 'hipped', tiles: 1, sheet: '#4c565e', pitch: 0.2, foot: [2.8, '#b9b2a4'], balcony: { cols: ['#e4e3de'], every: 3, from: 1, min: 6, court: 1, into: 1.3 } };
const point = (x, z, wall, felt, h = 3) => flat([wall], felt, { brick: 1, noPlant: 1, works: [box(x, z, 7, 6, h)] });
const sheet = (walls, colour, pitch) => ({ style: LAMELLA, walls, roof: 'hipped', tiles: 1, sheet: colour, pitch });
const black = (to) => ({ ...sheet(['#9a4f3c'], '#4a5156', 0.3), brick: 1, balcony: { cols: ['#e9e8e4'], every: 2, from: 1, min: 12, to } });
const pale = (side) => flat(['#e9e7e0'], '#56616b', { fresh: 1, balcony: { cols: ['#f0efeb'], every: 3, from: 0, min: 12, ...side } });
/** White walls down to the ground and a grey roof: flat, or one slope that falls towards `to` with its edge along `ridge`, both [east, north]. */
const cube = (to, ridge, pitch) => flat(['#eceae4'], '#626f75', { noPlant: 1, fresh: 1, ...(to && { roof: 'skillion', sheet: '#626f75', falls: [5500 + to[0] * 9000, 1000 + to[1] * 9000], ridge, pitch, eaves: 0 }) });
const [WEST, EAST, NORTH, SOUTH] = [[-0.86, 0.51], [0.86, -0.51], [0.51, 0.86], [-0.51, -0.86]], [ALONG, ACROSS] = [NORTH, EAST];
/** The low shops at Spåntorget: white walls, glass towards the square behind the posts that far-yards-plan.js puts there. */
const arcade = (to, felt) => ({ style: MODERN, walls: ['#dddbd3'], blind: 1, gable: '#dddbd3', roof: 'flat', felt, cap: '#3a4045', noPlant: 1, shop: { to: [to], h: 2.4, canopy: '#dddbd3', portal: null } });
const nursery = { style: LAMELLA, walls: ['#d9cdb4'], roof: 'hipped', tiles: 1, pitch: 0.5, felt: '#cc7440', plain: 1 };
const garages = (felt) => ({ style: INDUSTRY, walls: ['#a9a69d'], roof: 'flat', felt, noPlant: 1 });
/** A round slab on a roof in `n` strips, and a ring of `n` pieces on it; metres. */
const disc = (x, z, r, h, skin, n = 12) => Array.from({ length: n }, (_, i) => {
  const [u, v] = [i, i + 1].map((k) => -Math.cos((k / n) * Math.PI) * r), [a, b] = [i, i + 1].map((k) => Math.max(0.01, Math.sin((k / n) * Math.PI) * r));
  return { at: [x - a, z + u, x + a, z + u, x + b, z + v, x - b, z + v], skin, walls: h };
});
const hoop = (x, z, r, wide, h, skin, n = 24) => Array.from({ length: n }, (_, i) => {
  const [a, b] = [i, i + 1].map((k) => (k / n) * 2 * Math.PI), at = (q, s) => [x + Math.sin(q) * s, z + Math.cos(q) * s];
  return { at: [...at(a, r), ...at(b, r), ...at(b, r - wide), ...at(a, r - wide)], skin, walls: h };
});
/** A bar on the helipad, turned by `t` radians. */
const bar = (x, z, long, wide, t, h, skin) => {
  const s = Math.sin(t), c = Math.cos(t), at = (u, v) => [x + u * c - v * s, z + u * s + v * c];
  return { at: [...at(-long / 2, -wide / 2), ...at(long / 2, -wide / 2), ...at(long / 2, wide / 2), ...at(-long / 2, wide / 2)], skin, walls: h };
};
/** The children's hospital: a glazed court, two plant rooms, a terrace, solar panels and a helipad on one flat roof. Its walls are a guess. */
const PAD = [4984.6, -1374.3], ROOMS = 5; // m: how high the plant rooms are, by their shadow
const children = flat(['#a9b0af'], '#66727c', {
  style: MODERN, noPlant: 1, cap: '#dfe5e6',
  works: [
    { at: [4996.5, -1404.6, 4996.5, -1365, 5025.5, -1365, 5025.5, -1404.6], skin: 'glass', walls: 0.8, rise: 0.5, rows: 11 },
    box(5007.9, -1411, 16.6, 12.9, ROOMS, 'slate'), box(5024.3, -1411, 15.5, 12, ROOMS, 'slate'), box(4991, -1388, 3.8, 34, 0.15, 'timber'), box(4994.3, -1408.5, 6, 4.5, 0.15, 'timber'), box(4994.3, -1363.6, 4.8, 3.4, 2.6, 'slate'),
    ...disc(...PAD, 10.2, 1.6, 'concrete', 20), ...hoop(...PAD, 5.6, 0.45, 1.65, 'yellow'), bar(...PAD, 8, 2.3, Math.PI / 4, 1.64, 'pale'), bar(...PAD, 8, 2.3, -Math.PI / 4, 1.64, 'pale'),
  ],
  solar: { at: [
    [4981.8, -1421.5, 4981.8, -1395, 8.8], [4980.8, -1395, 4980.8, -1390.9, 6.8], [4990.6, -1421.5, 4990.6, -1414.2, 4.8], [5042.4, -1421, 5042.4, -1414.6, 5], [5040.5, -1414.6, 5040.5, -1364.3, 8.7], [5031.2, -1403.7, 5031.2, -1364.3, 6.9],
    [5007, -1414, 5007, -1406.8, 10.7, ROOMS], [5024, -1415.2, 5024, -1407.8, 10.5, ROOMS],
  ] },
});
/** Rows of solar panels one behind the other: [west, east, north, south, rows]. */
const sheds = (...fields) => fields.flatMap(([x0, x1, z0, z1, n]) => Array.from({ length: n }, (_, i) => { const z = z0 + ((z1 - z0) * (i + 0.5)) / n; return [x0, z, x1, z, ((z1 - z0) / n) * 0.72]; }));
/** The wards round four courts, off the photo of 2025: panels, four glass lanterns, the plant along the north. */
const wards = flat(['#d9d7cf'], '#6b7780', { style: MODERN, noPlant: 1, cap: '#e3e6e6',
  works: [...[[5173.2, -1527.4], [5216.7, -1527.4], [5260, -1527], [5299, -1564.4]].map(([x, z]) => box(x, z, 5.4, 5.2, 2.5, 'glass')), box(5188.7, -1568.5, 40.4, 4.2, 1.5, 'slate'), box(5213.2, -1569, 8.4, 6, 1.5, 'slate')],
  solar: { at: sheds([5159.3, 5163, -1558.5, -1542.6, 10], [5164.4, 5168, -1558.5, -1542.6, 10], [5204.7, 5208, -1558.2, -1542.5, 10], [5209.5, 5213.3, -1558.2, -1542.5, 10], [5247.7, 5251.5, -1557.8, -1542, 10], [5252.5, 5256.2, -1557.8, -1542, 10], [5160.5, 5169.3, -1523.5, -1520.2, 2], [5173.3, 5187, -1524.2, -1519.3, 3], [5171.2, 5178.2, -1518.8, -1515.2, 2], [5194, 5207.7, -1535, -1531.2, 2], [5191.7, 5205.6, -1530, -1526.3, 2], [5203, 5218, -1523.8, -1518.4, 3], [5220, 5228.6, -1523.8, -1518.3, 3], [5210, 5217, -1517.9, -1514.5, 2], [5236, 5249.5, -1534.5, -1530.7, 2], [5235.5, 5247.7, -1529.7, -1526.2, 2], [5268.4, 5278.8, -1535, -1531.3, 2], [5246, 5261.5, -1523.5, -1518.3, 3], [5265, 5273.7, -1522.1, -1518.5, 2], [5254.5, 5261.5, -1517.3, -1514, 2], [5271.8, 5287.5, -1577.2, -1570, 4], [5290, 5295.5, -1558.7, -1546.5, 7], [5296.8, 5300.3, -1561, -1554.3, 4], [5303, 5310, -1567.2, -1562.3, 3], [5303, 5306.7, -1561, -1554.3, 4]) } });
/** The children's hospital of before: a high house, brown terraces and two plant rooms on its roof. What its walls are made of is a guess. */
const oldChildren = flat(['#b5aca0'], '#6f7b85', { style: MODERN, noPlant: 1, cap: '#80675f', works: [
  box(5085.5, -1431, 6.5, 7.5, 3, 'slate'), box(5085.3, -1394.6, 6.5, 7.5, 3, 'slate'), box(5089.3, -1442.5, 6, 9.5, 1, 'brown'), box(5093.3, -1428, 2, 16, 1, 'brown'), box(5085.2, -1415.5, 1.6, 24, 1, 'johannebergRose'), box(5093.3, -1400, 2, 15, 1, 'brown'), box(5089.8, -1387.3, 5.5, 11.4, 1, 'brown'), box(5089.5, -1421.5, 2.6, 2.6, 1.5, 'brown'),
] });
/** The low house east of it: two floors round two courts, grey felt with white parts in the north and the east. Its walls are a guess. */
const lowChildren = flat(['#d5d0c4'], '#77848d', { style: MODERN, noPlant: 1, cap: '#e6e9e8', works: [
  box(5114.8, -1462.8, 24.6, 13.6, 0.1), box(5134.9, -1460.7, 15.6, 32, 0.1), box(5132.2, -1408.4, 8.2, 29.6, 0.1), box(5141, -1399, 9.2, 11.4, 0.1), box(5105.2, -1419.5, 2, 3.8, 1.2), box(5123.4, -1411, 1.8, 2, 0.8), box(5122.9, -1387.5, 1.4, 1.8, 0.8),
] });
/** Flats by the wood, in steps with the slope: grey felt with a white edge. */
const slope = flat(['#dcd8cb'], '#64727c', { noPlant: 1, cap: '#e4e6e3', balcony: { cols: ['#c9ccc9'], every: 4, from: 1, min: 14, to: [1, 0] } });
/** South of the delivery yard: a white-roofed high house with solar cells round its plant, and the long low hall beside it with a raised middle. Walls: a guess. */
const whiteTop = flat(['#dcdcd6'], '#dde3e4', { style: MODERN, noPlant: 1, cap: '#eef0ee', works: [box(5099.7, -1681, 5, 3.4, 1, 'white'), box(5090.8, -1689.7, 1.7, 1.4, 1.2, 'slate'), box(5110, -1689.6, 1.8, 1.4, 1.2, 'slate'), box(5128.6, -1687, 1.3, 1.6, 1, 'slate')],
  solar: { at: [[5089.1, -1677, 5106.9, -1677, 4.4], [5090.3, -1681.2, 5096.7, -1681.2, 2.4], [5103.6, -1681, 5106, -1681, 2.2], [5108.3, -1678.1, 5126, -1678.1, 7.2]] } });
const longHall = flat(['#c9c4b8'], '#72808a', { noPlant: 1, cap: '#aeb4b4', works: [box(5046.3, -1708.6, 29.6, 22.4, 3.6, 'zinc'), box(5079.6, -1699.8, 5.2, 4, 2.2, 'zinc')] });
/** Two high houses under folded zinc, a low one between them with a garden on its roof: a pavilion, a pergola, planted beds. */
const folded = (at, rows) => flat(['#a8968a'], '#6c7680', { style: MODERN, fresh: 1, noPlant: 1, cap: '#8b949a', works: [{ at, rows, rise: 1.3, hip: 0.5, skin: 'zinc' }] });
const roofGarden = flat(['#a8968a'], '#a89683', { style: MODERN, noPlant: 1, cap: '#8b949a', works: [
  { at: [5312, -1433.2, 5312, -1424.1, 5317.6, -1424.1, 5317.6, -1433.2], skin: 'zinc', walls: 3, rise: 0.6 }, box(5329, -1426.6, 3.2, 3.3, 3, 'zinc'), box(5325.5, -1421.2, 3.9, 3.1, 2.2, 'pale'),
  box(5309.8, -1428.5, 2.2, 8.5, 0.4, 'hedge'), box(5332, -1427, 2, 9, 0.4, 'hedge'), box(5325.3, -1426.5, 2.6, 5, 0.5, 'brown'), box(5308, -1420, 5, 5, 0.4, 'hedge'), box(5313.7, -1421.8, 5, 1.6, 0.4, 'brown'), box(5319, -1419.8, 4, 4, 0.4, 'hedge'), box(5332.3, -1419, 2.2, 5, 0.4, 'hedge'),
] });
/** West of the wards: upper floors on a ring of terraces, and a hall with ten roof lights. */
const upper = flat(['#c9c4b8'], '#7d7f7c', { noPlant: 1, cap: '#b9b4a8', works: [box(5014.5, -1592.5, 22.5, 10, 2.5, 'slate'), box(5014.2, -1577.5, 27.5, 15, 2.5, 'slate'), box(5014.2, -1567, 27, 5, 1.5, 'slate'), box(5014.2, -1556.5, 27.5, 15, 2.5, 'slate'), box(5014, -1546.5, 22.5, 4, 1.2, 'slate')] });
const lights = flat(['#c9c4b8'], '#6f7b83', { noPlant: 1, cap: '#a7a8a5', works: [-1568.2, -1566, -1561.2, -1559, -1554.2, -1552, -1547.4, -1545.3, -1538.4, -1536.3].map((z) => box(5038, z, 1.9, 1.3, 0.8)) });
/** Flats in four steps down the hill, black sheet under solar panels. */
const steps = (...at) => flat(['#d8d2c4'], '#3f4a54', { noPlant: 1, cap: '#8d9296', solar: { at } });
/** The long low house north of the high one: upper floors, coolers with three fans each, two fields of slats, a terrace, concrete with beds in the west. */
const kitchen = flat(['#b9b4a8'], '#6f7b83', { noPlant: 1, cap: '#9aa0a2', works: [
  box(5148.8, -1743.4, 8.5, 24.8, 3, 'slate'), box(5155.2, -1735.3, 4.3, 8.6, 3, 'slate'), box(5148.3, -1708.5, 8.7, 25.6, 3, 'slate'), box(5139.8, -1715.5, 5.3, 4, 1.3, 'concrete'), box(5157.6, -1748.5, 3, 17, 0.15, 'timber'),
  box(5140.7, -1740.5, 5.6, 39, 0.1, 'drab'), box(5146, -1705.5, 21.6, 30, 0.1, 'drab'), box(5141.3, -1681.5, 13.4, 17.4, 0.1, 'tarred'), box(5138.8, -1754.5, 1.6, 9, 0.3, 'hedge'), box(5141.7, -1756, 1.6, 7, 0.3, 'hedge'), box(5138.8, -1735.5, 1.6, 5.5, 0.3, 'hedge'), box(5139, -1692, 4, 2, 0.3, 'hedge'),
  ...[-1767.2, -1763.7].flatMap((z) => [box(5149.2, z, 6.9, 2.6, 1.4), ...[5147, 5149.1, 5151.2].flatMap((x) => disc(x, z, 0.8, 1.5, 'slate', 10))]),
  ...[-1775.4, -1761.8].flatMap((z) => [5164.8, 5168.4].map((x) => ({ ...box(x, z, 3.4, 11.4, 1.3, 'steel'), rows: 12, fill: 0.6 }))),
  box(5165.9, -1750.7, 7.8, 2.5, 1.5, 'pale'), box(5163.1, -1738.8, 1.5, 2, 1), box(5166.7, -1738.8, 1.5, 2, 1),
] });
const DECK_UP = DECK.split[1];
const deck = { style: INDUSTRY, plain: 1, blind: 1, gable: '#3b3c3c', walls: ['#3b3c3c'], roof: 'flat', cap: '#a9a79f', board: 1.1, noPlant: 1, street: 1, hall: 2, bands: { col: '#a9a79f', from: 0, to: 0.4 },
  works: [box(5176.8, -1447.9, 5.3, 3.4, 3.6, 'concrete'), box(5175.8, -1349.9, 5.3, 3.2, 3.6, 'concrete'), box(5189, -1436, 0.3, 14, 2.1, 'concrete'), box(5188.8, -1387, 0.3, 66, 2.1, 'concrete'),
    // Its eastern half lies 1.3 m higher (base map), and at both ends the lane climbs to it round the end of the wall between them
    { at: [5188.95, -1443.7, 5188.95, -1428.6, 5204.4, -1428.6, 5204.6, -1443.7], skin: 'floor', walls: DECK_UP }, { at: [5193.2, -1428.6, 5193.2, -1420.2, 5204.3, -1420.2, 5204.4, -1428.6], skin: 'floor', walls: DECK_UP },
    { at: [5188.8, -1420.2, 5188.7, -1354, 5203.5, -1354, 5204.3, -1420.2], skin: 'floor', walls: DECK_UP },
    ...[[-1449.2, -1443.7], [-1354, -1347.9]].flatMap(([n, s]) => [{ at: [5182, n, 5182, s, 5195, s, 5195, n], skin: 'floor', rise: DECK_UP, ridge: 1 }, { at: [5195, n, 5195, s, n < -1400 ? 5204.7 : 5203.4, s, n < -1400 ? 5204.7 : 5203.4, n], skin: 'floor', walls: DECK_UP }]),
    // The ramp to the floor below, down between walls, here a dark mouth: the roof has no hole
    box(5191, -1422.4, 4.2, 4, 0.03, 'dark'), box(5188.5, -1424.6, 9.2, 0.25, 1, 'concrete'), box(5188.3, -1428.6, 9.8, 0.3, 2.1, 'concrete'), box(5193.2, -1424.4, 0.3, 8.5, 2.1, 'concrete'), box(5191, -1420.2, 4.4, 0.3, 2.1, 'concrete'),
    // The edge round the higher half
    { at: [5204.65, -1449.3, 5203.35, -1347.8, 5203.65, -1347.8, 5204.95, -1449.3], skin: 'concrete', walls: DECK_UP + 1.1 }, box(5200, -1449.4, 9.8, 0.3, DECK_UP + 1.1, 'concrete'), box(5199, -1347.8, 9.4, 0.3, DECK_UP + 1.1, 'concrete')] };
/** The deck's southern part, 100 m long: a planted roof, brown in the photo, two fields of solar panels and two stair houses. */
const deckSouth = { ...deck, board: 0, felt: '#6d5836', works: [box(5177.4, -1342, 5, 7, 3, 'slate'), box(5193, -1253.8, 4.5, 4, 3, 'slate')],
  solar: { at: [[5183.5, -1335.8, 5196.4, -1259.5, 13.5], [5200, -1339.3, 5209.8, -1284, 13.4], [5207.6, -1283, 5209, -1271, 7]] } };
/** The school's southern house: a planted strip in the north, a high wall along it, and a slope of grey sheet down to the south with a small white-fronted gable three times. */
const gable = ([x, z]) => { // x, z: the foot of its front, in the middle
  const [ax, az] = [0.955, -0.296], [bx, bz] = [-0.296, -0.955], at = (u, v) => [x + ax * u + bx * v, z + az * u + bz * v]; // along the eaves, up the slope
  return [[0, 7, 0, 'slate'], [-0.12, 0.06, 0.12, 'white']].map(([from, to, more, skin]) => ({ at: [...at(-2.2 - more, from), ...at(-2.2 - more, to), ...at(2.2 + more, to), ...at(2.2 + more, from)], skin, walls: 0.6, rise: 1.4 + more }));
};
const southern = flat(['#8e4a3a'], '#4a4630', { style: WOOD, noPlant: 1, works: [
  { at: [4825.6, -744.4, 4861.4, -755.5, 4862.4, -752.6, 4824.4, -741.1], skin: 'moss', walls: 0.35 }, { at: [4809.9, -741.9, 4824.8, -746.4, 4824.6, -740.6, 4811.2, -736.4], skin: 'moss', walls: 0.35 },
  { at: [4811, -735.6, 4862.8, -751.9, 4866.6, -739.3, 4815.3, -723.4], skin: ['white', 'slate'], walls: 0.4, rise: 3, ridge: 0 },
  ...[[4825, -726.3], [4845.2, -732.6], [4856, -736]].flatMap(gable),
] });
const school = flat(['#b9845f'], '#c9cdcc', { brick: 1 });

// Middle of each house (x east, z south, metres) and its look; then height in decimetres, 1 to set it whatever was measured.
export const { LOOKS, named: HOUSES } = nameLooks('eastEstate', [
  ...BRICK, ...BY_THE_SQUARE,
  [4760.9, -950.4, { ...garages('#b57a5c'), roof: 'gabled' }],
  ...CHURCH, ...STOCKVAGN, ...TRATORGET, ...STABBETORGET, [4827.4, -877.9, { style: PLAIN, walls: ['#8f5140'], brick: 1, roof: 'flat', felt: '#7f7a62', gates: [-1, 0.18] }],
  // The school: a low pale corner, the long wing and the one along the street under tiles, six pale stacks on that, the hall with solar panels (walls white where one shows), and the house south of the yard
  [4795.65, -792.4, { style: MODERN, walls: ['#dcdcd4'], roof: 'flat', felt: '#c6d0d6', noPlant: 1 }],
  [4834.6, -802.9, { ...tiled(RED, '#e08a55'), balcony: null, roof: 'gabled', pitch: 0.5, plain: 1, stack: 0,
    chimneys: [{ at: [0.13, 0.48, 0.6, 0.97], off: 0.15, size: [0.45, 0.4], up: 0.8, col: '#cfdad4' }, { at: [0.53], off: 0.15, size: [0.6, 0.45], up: 0.9, col: '#c4615a' }] }],
  [4801.4, -769.8, tiled(RED, '#d58a58', null, null, { balcony: null, roof: 'gabled', pitch: 0.2, plain: 1, stack: 0,
    chimneys: [{ at: [0.26, 0.34, 0.43, 0.52, 0.61, 0.7], off: 0.2, size: [0.8, 0.7], up: 1, col: '#cfdad4' }] })],
  [4886.25, -786.85, flat(['#dcdcd4'], '#c3cac4', { style: MODERN, noPlant: 1, solar: { at: [ // the walls: white where one shows
    [4872.8, -810, 4875.8, -799, 3.6], [4876.2, -813, 4880.3, -799, 1.8], [4880.9, -822, 4891.6, -789, 3.2], [4883.2, -797.2, 4887.4, -783.6, 4.9], [4879, -787, 4881, -780.7, 4.6], [4880.7, -778.1, 4885.2, -760.7, 6.4],
    [4890.3, -782.1, 4898.3, -756.9, 6.6], [4896.7, -784.5, 4904.7, -759.4, 5.8]] } })],
  [4838.1, -739.6, southern],
  [4934.2, -925.1, school], [4937.6, -906.7, school], [4914.6, -897.8, school], [4928.9, -889, school],
  // The hall among Sävenäs' villas, under low slopes of green sheet; its walls are a guess
  [5181.6, -2346, { style: LAMELLA, walls: ['#dcd8cb'], roof: 'gabled', sheet: '#63797a', pitch: 0.16, plain: 1, stack: 0, noPlant: 1 }],
  // The new houses west of the street, on a deck with a garden
  [4736.6, -1287.4, white(4737, -1288)], [4711.5, -1244.6, white(4712, -1245)], [4699, -1217.5, white(4699, -1218)], [4688.3, -1189.9, white(4688, -1190)],
  [4656, -1242.7, { style: INDUSTRY, walls: ['#8d8c86'], roof: 'flat', felt: '#7d8268', noPlant: 1, blind: 1 }, 12, 1],
  [4645.9, -1259, dark()], [4645.3, -1186.5, dark()], [4671.6, -1157.7, flat(['#d9d6cc'], '#dfe3e4', { fresh: 1 })],
  [4671, -1247.6, dark({ solar: { at: [[4668.5, -1258.5, 4679.5, -1262.5, 9], [4662.5, -1239.5, 4671, -1242.5, 7]] } })],
  // ... and the northern half of that quarter; the nursery across the main road, white felt under solar cells
  ...[[4821.2, -1380.3], [4797, -1359.5], [4776.2, -1338.1], [4754, -1311.6]].map(([x, z]) => [x, z, white(x, z)]),
  ...[[4770.8, -1419], [4788.9, -1404.6], [4739.3, -1393.3], [4712.9, -1360.4], [4686.4, -1329.6]].map(([x, z]) => [x, z, dark()]),
  [4758.2, -1375, dark({ solar: { at: [[4745, -1364.5, 4755, -1374.5, 8], [4759.5, -1379.5, 4768.5, -1389.5, 8]] } })],
  [4713.3, -1321.2, dark({ solar: { at: [[4701, -1309, 4709, -1319.5, 8], [4714, -1326.5, 4721.5, -1336.5, 8]] } })],
  [4690.9, -1461, flat(['#d9d6cc'], '#dfe3e4', { style: MODERN, fresh: 1, solar: { at: [[4681, -1472, 4691, -1465.5, 6], [4693.5, -1463, 4702, -1473.5, 7], [4684, -1454.5, 4689, -1461.5, 4]] } })],
  // Black sheet on red brick beside Spåntorget; pale new houses; the terraced ones with roof gardens
  [5422, -890, black([-0.3, -0.95])],
  [5359, -886, black([0.9, 0.4])],
  [5303, -819, pale({ to: [0, -1] })], [5293, -868, pale({ court: 1 })],
  // Robertshöjd north: slabs under hipped sheet, the long bent house round its yard
  ...[[5511, -1412], [5483, -1469], [5440, -1469], [5352, -1472], [5396, -1472]].map(([x, z]) => [x, z, { ...sheet(['#dcd8cb', '#d8d2bf'], '#5b6973', 0.25), balcony: { cols: ['#c9ccc9'], every: 4, from: 1, min: 14, to: [1, 0] } }]),
  [5413, -1531, sheet(['#d9d5c8'], '#5b6973', 0.25)],
  // The garages round the water tower (src/features/bjorkekarr-tower.js), red-brown boards down to the ground; 2.4 m high, here more, as the hill of the game slopes
  ...[[5066.55, -541.15, 46], [5064.3, -565.35, 34]].map(([x, z, h]) => [x, z, { street: 1, style: WOOD, walls: ['#8c563d'], roof: 'flat', felt: '#5c686b', cap: '#b9bdb9', blind: 1, noPlant: 1 }, h, 1]),
  // The hospital: the high house, white since its new cladding
  [4964.7, -1543.9, flat(['#e2e4e2'], '#dfe4e5', { style: MODERN, noPlant: 1, works: [box(4966, -1543, 14, 22, 3.6, 'slate')] })],
  // The one with the helipad, and the parking deck
  [5010.95, -1393.25, children], [5188.95, -1398.85, deck, DECK.high * 10, 1], [5195.7, -1299.2, deckSouth],
  // South-east of them a white-roofed one of two storeys round a yard, with its plant in the south-west, and the dark one beside it: walls of both and the height of the second are a guess
  [5133.8, -1289.9, flat(['#cfcabd'], '#cdd5d3', { noPlant: 1, works: [box(5125.6, -1276.5, 7, 9, 3, 'white')] })], [5098.4, -1295, { style: INDUSTRY, walls: ['#7d8285'], roof: 'flat', felt: '#454b54', noPlant: 1 }, 46, 1],
  // The long low house at the wood behind the wards: its outline and eaves are the map's; what stands on it is off the photo of 2025, how high by the shadows. Its walls are a guess
  [5153.35, -1731.55, kitchen],
  [5235.7, -1550.3, wards], [5085.85, -1419.25, oldChildren], [5123.6, -1421.2, lowChildren], ...all(flat(['#d5d0c4'], '#77848d', { style: MODERN, noPlant: 1, cap: '#aeb4b4' }), [[5100.45, -1418], [5046.2, -1524.45], [5026.95, -1531.15]]), ...all(slope, [[5262.35, -1865.45], [5273.65, -1852], [5279.4, -1843.85], [5232.6, -1874.65], [5235.75, -1860.1]]), [5006.7, -1571.8, upper], [5039.65, -1556.6, lights],
  [5109.5, -1681.55, whiteTop], [5047.35, -1706.5, longHall], [5349.05, -1423.8, folded([5337.8, -1433.2, 5360.5, -1433.2, 5360.5, -1414.4, 5337.8, -1414.4], 2)], [5292.8, -1418.55, folded([5293.7, -1437.5, 5306.4, -1432.1, 5292.4, -1399.8, 5279.3, -1403.7], 3)], [5315.8, -1417.2, roofGarden],
  // The bus stop's flats, four parts one below the other: seams off the photo, the two eaves in the middle a guess between those that are measured
  [5315.05, -1466.15, steps([5312.7, -1475, 5312.7, -1455.5, 8.6])], [5315.95, -1483.0, steps([5313.5, -1478.3, 5317.9, -1487.3, 8.6])], [5322.25, -1494.7, steps([5318.7, -1488.8, 5324.7, -1501.1, 9])], [5330.65, -1508.9, steps([5326.1, -1502.1, 5332.6, -1515.5, 9])],
  // Behind the wards in the north, and the workshop at the western gate
  [5168, -1677.1, flat(['#b9b4a8'], '#66717a', { noPlant: 1 })], [5011.9, -1515.6, { style: INDUSTRY, walls: ['#9aa0a2'], roof: 'flat', felt: '#7b858b', noPlant: 1 }],
  // North of it a long low house with a ribbed roof, not in the map: its height and walls are a guess
  [5024.4, -1463.2, flat(['#c3c6c4'], '#7a8790', { noPlant: 1, works: [{ at: [5004, -1467.5, 5004, -1459, 5045, -1459, 5045, -1467.5], skin: 'steel', walls: 0.35, rise: 0.12, rows: 11, fill: 0.93 }] })],
  // Six under orange tiles east of Spåntorget, two storeys by their shadows; a garage that was being built
  ...[[5451.9, -964.5], [5466.2, -951.1], [5479.6, -918.3], [5469.8, -895.5], [5498.1, -889.6], [5484.6, -854.7]].map(([x, z]) => [x, z, { style: LAMELLA, walls: ['#d8d2c2'], roof: 'gabled', felt: '#cc7a45', plain: 1 }, 60, 1]),
  [5435, -804.8, garages('#8f9391'), 30, 1],
  // White houses on the hill between Spåntorget and Robertshöjd, each roof one slope: single ones with a round bay in the east, two long ones for two homes, and five pairs of two storeys with a low house between them and a terrace on either end
  ...all(cube(WEST, ALONG, 0.24), [[5474.6, -1016.9], [5514.7, -1072.2], [5533.6, -1082.2], [5542.8, -1047.5], [5534.5, -1033.6], [5526.4, -1019.3], [5518.5, -1005], [5510.7, -990.8], [5485.1, -1034.5], [5497.8, -1055.5]]),
  [5502.8, -975.5, cube([-0.95, 0.32], [0.32, 0.95], 0.24)], [5501.2, -958.7, cube([-1, 0], [0, 1], 0.24)],
  ...all(cube(), [[5480, -1015.8], [5520.1, -1071], [5539.1, -1081.2], [5548.3, -1046.4], [5539.9, -1032.5], [5531.9, -1018.2], [5524, -1004], [5516.1, -989.6], [5508.6, -975.6], [5507.1, -960.4], [5527.3, -1084.1]]),
  ...all(cube(SOUTH, ACROSS, 0.2), [[5517.1, -1043.8], [5502.2, -1019.1], [5487.4, -994.2], [5553.4, -1018.5], [5537.1, -991.2]]),
  ...all(cube(NORTH, ACROSS, 0.2), [[5511.2, -1034.2], [5496.3, -1009.4], [5481.4, -984.4], [5547.4, -1008.7], [5531.2, -981.3]]),
  // ... 2.6 to 2.8 m over the ground uphill; below 3 m extrude.js would start their walls lower
  ...[[5515.9, -1037.8], [5501, -1013], [5486.1, -988], [5552.2, -1012.3], [5535.9, -984.9]].map(([x, z]) => [x, z, cube(EAST, ALONG, 0.22), 30, 1]),
  ...all({ ...cube(), felt: '#b3aca2' }, [[5519.2, -1047.9], [5504.5, -1023], [5489.6, -998.1], [5555.7, -1022.4], [5539.4, -995], [5508.9, -1030.3], [5494.1, -1005.5], [5479.1, -980.5], [5545.2, -1004.8], [5528.9, -977.5]]),
  [5513.4, -1009.1, { ...cube(), felt: '#dfe2e1' }], [5523.5, -961.6, cube(EAST, ALONG, 0.24)],
  // North of Björkekärr: four more of its rows, the school with its curved nursery under tiles and its hall, a hotel, the works by the motorway
  ...[[4285.4, -1955.8], [4355.2, -1944], [4220.2, -1924.2], [4390.3, -1917.5]].map(([x, z]) => [x, z, ROSENDAL.rosRender]),
  [4216.8, -2076.5, flat(['#ddd6c4'], '#5c666d', { works: [box(4231, -2094, 11, 12, 2.4, 'slate')] })], [4188.8, -2031.5, flat(['#ddd6c4'], '#5c666d')],
  [4249.4, -2092.1, nursery], [4272.3, -2111.3, nursery],
  [4284.1, -2066.6, { style: LAMELLA, walls: ['#ded9cf'], roof: 'gabled', felt: '#8a706c', plain: 1 }],
  [4265.6, -2029.9, { style: INDUSTRY, walls: ['#c9ccca'], roof: 'gabled', sheet: '#8fa6b6', pitch: 0.12, span: 24 }],
  [3998.9, -2004.5, flat(['#e6e4de'], '#59636a', { fresh: 1 })], [4105.4, -2056.7, { style: LAMELLA, walls: ['#d8d0c0'], roof: 'gabled', tiles: 1, felt: '#c4714f', plain: 1, span: 18 }],
  [3910.4, -1964, { style: INDUSTRY, walls: ['#8f5b66'], roof: 'flat', felt: '#7a5a66' }],
  // The shopping hall by the motorway: grey felt with a white edge, plant at one end, roof lights; white walls (a guess but for the edge), shops towards the street
  [3788.8, -1921.8, flat(['#dedfda'], '#74787c', { style: INDUSTRY, cap: '#e9eae6', blind: 1, noPlant: 1, shop: { to: [[0.37, -0.93]], h: 3.2, canopy: '#e9eae6', portal: null },
    works: [box(3829.5, -1954.7, 8, 3.5, 1.8, 'slate'), box(3832.6, -1948.5, 6, 4.5, 2.4, 'slate'), ...[[3834, -1936.4], [3830, -1929.5], [3814.3, -1920.6], [3791.9, -1911.5], [3775, -1904.8], [3752.6, -1895.8]].map(([x, z]) => box(x, z, 2, 1.6, 0.6, 'glass'))] })],
  // Rows of garages
  [4934.4, -1159.4, garages('#d7dbd9')], [4919.4, -1115.4, garages('#5e666a')], [4824.5, -1164.9, garages('#86716a')], [4841.3, -1157.9, garages('#86716a')], [5251.7, -1185, garages('#dfe1de')],
  // Robertshöjd: the two half rings, point houses with a white box on the roof
  [5391.5, -1201.2, ring], [5460.8, -1200.5, ring],
  [5375.3, -1362, point(5374, -1361, '#8c8a85', '#7b7876')], [5343.9, -1342.3, point(5342, -1341, '#8c8a85', '#7b7876')], [5316.9, -1317.2, point(5315, -1316, '#8c8a85', '#7b7876')], [5295.3, -1286.2, point(5293, -1285, '#8c8a85', '#7b7876')],
  [5277.9, -1214.8, point(5278, -1215, '#93503f', '#69737a')], [5292, -1169.6, point(5292, -1169.5, '#93503f', '#747f7a', 2.6)], [5307.3, -1134.2, point(5307, -1134, '#93503f', '#747f7a', 2.6)],
  // Spåntorget: one block under black sheet round its yard, French windows; the shops south of it
  [5341.4, -1016.4, { style: LAMELLA, walls: ['#9a4f3c'], brick: 1, roof: 'hipped', tiles: 1, sheet: '#454c50', pitch: 0.3, balcony: { cols: ['#e3e4e1'], every: 2, from: 1, min: 12, court: 1 } }],
  [5332.2, -925.9, arcade([-0.43, 0.9], '#77797a')],
  // The point house in the park behind it, with roof terraces
  [5379.4, -942, flat(['#9a4f3c'], '#4f5961', { brick: 1, balcony: { cols: ['#e3e4e1'], every: 2, from: 0, min: 5, to: [0.4, -0.9] } })],
  [5314.3, -962.2, arcade([0.43, -0.9], '#59656d')],
]);

/** The cottages of the allotments beside the hospital that are smaller than 28 m2: without a look classify.js takes them for sheds without windows. */
LOOKS.eastEstateCottage = { style: WOOD, walls: PALETTE[WOOD] };
const COLONY = [4500, -1810, 4790, -1490], SMALL = [18, 28]; // x0, z0, x1, z1, m; m2
/** Roofs of cottages with a lower wing, read off the photo from above: x, z of the first corner, words as in ../gables.js. */
const WINGED = [[4688, -1570.7, 'V[-2.46:4.09] ~0.65 L@-1.5:2.9/0.35']];

/** Garages and sheds whose doors face a known way, `d` in far-houses.json: 0 to 7, eighths of a turn from east over north. */
const doorway = (d) => `eastEstateDoors${d}`;
for (let d = 0; d < 8; d++) LOOKS[doorway(d)] = { style: PLAIN, walls: SHED_WALLS, roof: 'flat', gates: [Math.cos((d * Math.PI) / 4), Math.sin((d * Math.PI) / 4)] };

/**
 * Rows cut into homes: `d` in far-houses.json is the way their fronts look, `t` the place in the row from left to right.
 * The 29 rows of Robertshöjd south of Spåntorget (1961 to 1963) have eight homes each. Two and two share a wall with a chimney of each on either side of the ridge; the homes at the ends are wider. A shed in dark
 * boards runs from every party wall to the lane: all this as in the photo from above. Red brick, low roofs, boards on the upper part of the gables, dark sheds behind white posts and a white edge, windows that join a
 * French one with a white panel, glass porches towards the garden: as in the photos and the text of the city museum's programme. Where in the wall each window is, and who has a porch, is a guess.
 */
const TRIM = '#eceae3', BOARDS = '#4a382d', SOOT = '#2e2825', FELT = '#7c8688';
const pane = (win, u, w, y) => ({ win, u, w, y }), DOWN = [0.95, 2.15], UP = [3.1, 4.25], flip = (wide, parts) => parts.map((p) => ({ ...p, u: wide - p.u - p.w }));
const french = (u) => [pane(2, u, 1.5, UP), { board: TRIM, raised: 1, u: u + 0.8, w: 0.7, y: [2.45, 3.02] }];
const FRONT = [{ door: '#6b4a35', u: 2.2, w: 0.95, over: 1 }, pane(2, 3.75, 1.4, DOWN), ...french(3.3), pane(1, 2.2, 0.55, [3.65, 4.25])];
const GARDEN = [{ door: TRIM, u: 3.75, w: 0.9, glass: 1 }, pane(2, 0.7, 1.4, UP), ...french(3.2)], WINDOW = pane(3, 0.6, 2.6, [0.4, 2.2]), PORCH = { box: TRIM, roof: TRIM, u: 0.4, w: 3, h: 2.35, deep: 2.2, win: 4, y: [0.95, 2.05] };
function rowHome(d, t) {
  const first = t === 0, last = t === 7, end = first || last, wide = end ? 7.8 : 5.6, left = d !== 3, a = (d * Math.PI) / 4, to = [Math.cos(a), Math.sin(a)]; // `left`: its shed stands at its left edge, seen from the lane
  const post = (u) => ({ box: TRIM, u, w: 0.12, h: 2, off: 4.7, deep: 0.08 }), gate = left ? wide - 1.3 : 0.2;
  const yard = [{ box: SOOT, roof: FELT, u: left ? 0 : wide - 1.7, w: 1.7, h: 2.2, deep: 4.6 }, { box: SOOT, roof: TRIM, u: 0, w: wide, h: 1.95, off: 4.62, deep: 0.08 }, post(gate), post(gate + 1)];
  const back = [...GARDEN, d === 1 || (t * 3 + d) % 4 === 0 ? PORCH : WINDOW, ...(end ? [pane(1, 6.1, 0.6, [3.65, 4.25]), pane(2, 5.3, 1.5, DOWN)] : [])];
  // Seen from the lane, the chimney is 2.2 m from the wall to its neighbour in a home at the end, else beside the wall that it shares with its twin; `at` runs from west to east
  const twin = t % 2 === 1, along = first ? 0.72 : last ? 0.28 : twin ? 0.92 : 0.08, at = [-to[1] > 0 ? along : 1 - along], north = Math.sign(to[1]), side = twin === left ? north : -north;
  return { style: LAMELLA, walls: ['#9a6250'], brick: 1, blind: 1, plain: 1, street: 1, roof: 'gabled', pitch: 0.32, ridge: [-to[1], to[0]], sober: 1, stack: 0, soffit: BOARDS, tip: BOARDS,
    chimneys: [{ at, off: 0.18 * side, size: [0.42, 0.36], up: 0.9, col: '#dcdad4' }, ...(end ? [{ at, off: 0.72 * north, size: [0.25, 0.25], up: 0.6, col: '#dcdad4' }] : [])],
    terrace: { unit: wide, white: TRIM, alike: 1, fronts: [{ to, parts: [...(left && !first ? FRONT : flip(wide, FRONT)), ...yard] }, { to: to.map((c) => -c), parts: twin ? back : flip(wide, back) }] } };
}
/**
 * The rows and pairs at Sörensens gata, Sågställaregatan and Bandsågsgatan (H. Hultén, begun in 1956): pale upright boards, plain white frames, tiles, a small chimney for each home; garages in dark level boards with white doors.
 * All this as in the museum's photo and text, which are black and white: the colours are a guess, and so is where each window is. A small tiled roof stands before the doors, as in the photo from above; it covers the door and a glazed corner.
 */
const PALE = ['#e4dfcf', '#dccfa8', '#d5d9d6', '#e6e3da', '#c9d0c6'], TILED = '#a8654a', CHIMNEY = '#8d5244';
const wooden = (wall, more) => ({ style: WOOD, walls: [wall], gable: wall, roof: 'gabled', pitch: 0.5, sober: 1, stack: 0, ...more });
const chimney = (at) => [{ at, off: 0, size: [0.4, 0.32], up: 0.8, col: CHIMNEY }];
function boardHome(d, t) {
  const wall = PALE[(t * 3 + (t >> 2) + d) % PALE.length], a = (d * Math.PI) / 4, to = [Math.cos(a), Math.sin(a)];
  const boards = { board: wall, raised: 1, u: 0, w: 6.9, y: [0.2, 5.15] }; // a blind wall is smooth
  const front = [boards, { door: '#6b4a35', u: 0.75, w: 0.95, over: 1 }, { box: wall, roof: TILED, u: 1.95, w: 1, h: 2.4, deep: 1.3, win: 1, y: [0.9, 2.05], canopy: 1.4 }, pane(2, 3.4, 1.5, DOWN), pane(2, 0.9, 1.2, UP), pane(2, 4.4, 1.2, UP)];
  const back = [boards, pane(3, 0.7, 2.4, [0.6, 2.15]), { door: TRIM, u: 3.8, w: 0.9, glass: 1 }, pane(1, 5.4, 0.8, DOWN), pane(2, 0.9, 1.4, UP), pane(2, 4.2, 1.4, UP)];
  return wooden(wall, { blind: 1, ridge: [-to[1], to[0]], chimneys: chimney([0.75]), terrace: { unit: 6.9, white: TRIM, alike: 1, fronts: [{ to, parts: front }, { to: to.map((c) => -c), parts: back }] } });
}
/**
 * The rows of Fräntorp (1936), one of the three estates of small houses that the city built then from the same drawings. The city museum's programme describes and shows the one in Utby: two storeys of wood, upright boards, low tiled roofs, windows
 * of two lights without bars, glazed doors with a canopy. Off the photo from above: a large chimney for each home just east of the ridge, and roofs 3 to 5 m long before the doors. Colours, and where each window is, are a guess.
 */
export const FRANTORP = ['#e8e0c4', '#e9e7df', '#dcc78f', '#cfd6cf', '#e4d3b4'], NORTH_OF = -1910, EAVES = 5.55; // m: the rows are north of this z; just under the lowest eaves of one
export function frantorpHome(wall, more, to = [0.94, 0.35]) { // `more`: how much wider the home is at its southern end, m; `to`: where its door looks
  const boards = { board: wall, raised: 1, u: 0, w: 7 + more, y: [0.6, EAVES] }, low = [1.55, 2.75], up = [4.3, 5.5];
  const front = [boards, { door: '#7a5238', u: 2.5, w: 0.95, glass: 1, over: 1 }, { box: wall, roof: '#a9aeb0', u: 4.3, w: 0.12, h: 2.85, deep: 1.1, canopy: 3.2 }, pane(2, 4.6, 1.5, low), pane(2, 0.8, 1.3, up), pane(2, 4.7, 1.3, up)].map((p) => (p === boards ? p : { ...p, u: p.u + more }));
  const back = [boards, pane(3, 0.8, 2.3, low), { door: TRIM, u: 4, w: 0.9, glass: 1 }, pane(1, 5.5, 0.8, low), pane(2, 0.9, 1.5, up), pane(2, 4.4, 1.5, up)];
  if (more > 2) { front.push(pane(2, 0.9, 1.4, low), pane(2, 0.9, 1.4, up)); back.push(pane(2, 7.7, 1.4, low), pane(2, 7.7, 1.4, up)); }
  return wooden(wall, { blind: 1, pitch: 0.36, ridge: [-to[1], to[0]], chimneys: [{ at: [4.2 / (7 + more)], off: 0.22, size: [0.5, 0.35], up: 0.95, col: '#7d5a4d' }], terrace: { unit: 7 + more, white: TRIM, alike: 1, fronts: [{ to, parts: front }, { to: [-to[0], -to[1]], parts: back }] } });
}
for (const [more, name] of [[0, ''], [3, 'Wide']]) FRANTORP.forEach((wall, i) => { LOOKS[`eastEstateFrantorp${name}${i}`] = frantorpHome(wall, more); });
const rowName = (d, t) => `eastEstateRow${d}x${t}`, HOMES = { 1: 16, 2: 15, 5: 14 }; // how many homes the rows at Sörensens gata have, by the way they look
const boardName = (d, t) => `eastEstateBoards${d}x${t}`, SORENSEN = [4770, -740, 4960, -580]; // x0, z0, x1, z1, m
for (const d of [1, 3, 7]) for (let t = 0; t < 8; t++) LOOKS[rowName(d, t)] = rowHome(d, t);
for (const [d, n] of Object.entries(HOMES)) for (let t = 0; t < n; t++) LOOKS[boardName(d, t)] = boardHome(+d, t);
PALE.forEach((wall, i) => { LOOKS[`eastEstatePair${i}`] = wooden(wall, { chimneys: chimney([0.3, 0.7]) }); });
for (let d = 0; d < 8; d++) {
  LOOKS[`eastEstateGarage${d}`] = { ...LOOKS[doorway(d)], walls: ['#4b3d33', '#5a4636', '#453a34'] };
  LOOKS[`eastEstateTwin${d}`] = { ...LOOKS[doorway(d)], walls: ['#d8d4c8'], felt: '#b6c1c2' };
}

/** The look of a house by where it stands and by d and t, if it has one. */
function byPlace(b, x, z) {
  const sorensen = x > SORENSEN[0] && x < SORENSEN[2] && z > SORENSEN[1] && z < SORENSEN[3];
  if (b.t !== undefined && z < NORTH_OF) return `eastEstateFrantorp${Math.hypot(b.r[0][2] - b.r[0][0], b.r[0][3] - b.r[0][1]) > 85 ? 'Wide' : ''}${Math.abs(Math.round(x / 7 + z / 5)) % FRANTORP.length}`;
  if (b.t !== undefined) return sorensen ? boardName(b.d, b.t) : rowName(b.d, b.t);
  if (sorensen && b.c === 'garage' && b.d !== undefined) return `eastEstateGarage${b.d}`;
  if (sorensen && b.c === 'terrace') return `eastEstatePair${Math.abs(Math.round(x / 7 + z / 5)) % PALE.length}`;
  if (b.c === 'garage' && isTwin(x, z)) return `eastEstateTwin${b.d}`;
  return b.d === undefined ? null : doorway(b.d);
}

export function settle(buildings) {
  let n = settleHouses(buildings, HOUSES, LOOKS);
  settleTratorget(buildings);
  for (const b of buildings) {
    if (b.look) continue;
    const r = b.r[0], x = r[0] / 10, z = -r[1] / 10, look = byPlace(b, x, z);
    if (look) { b.look = look; n++; continue; }
    if (b.c !== 'allotment_house' || !b.e || x < COLONY[0] || x > COLONY[2] || z < COLONY[1] || z > COLONY[3]) continue;
    const winged = WINGED.find((w) => Math.hypot(w[0] - x, w[1] - z) < 1);
    if (winged) b.gables = winged[2];
    const area = Math.abs(signedArea(r)) / 100;
    if (area >= SMALL[0] && area < SMALL[1]) { b.look = 'eastEstateCottage'; n++; }
  }
  return n;
}
