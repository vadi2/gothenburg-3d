// The rest of the hospital's houses, the school at Robertshöjd with its planted hall, and the preschool under solar cells by the hospital's northern wood (T67).
// Roofs, their colours and what stands on them: off the city's aerial photo of 2025 (CC0), heights by their shadows; walls are a guess. docs/reference/kalltorp.md, "Östra sjukhuset".
import { MODERN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';
import { box } from './rosendal.js';

const flat = (walls, felt, more) => ({ style: MODERN, walls: [walls], roof: 'flat', felt, plain: 1, noPlant: 1, ...more });
/** Four corners of a slab or a low house on a roof. */
const slab = (at, walls, skin) => ({ at, walls, skin });
/** A rectangle that does not lie north and south: its middle, its length along `turn` (degrees from east towards south) and its width. */
const turned = (x, z, long, wide, turn, walls, skin) => {
  const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180), at = (u, v) => [x + u * long / 2 * c - v * wide / 2 * s, z + u * long / 2 * s + v * wide / 2 * c];
  return { at: [...at(-1, -1), ...at(1, -1), ...at(1, 1), ...at(-1, 1)], walls, skin };
};
/** The raised middle of the oval house, a lens between two points, in strips. */
const lens = ([ax, az], [bx, bz], north, south, h, n = 10) => Array.from({ length: n }, (_, i) => {
  const l = Math.hypot(bx - ax, bz - az), nx = (bz - az) / l, nz = -(bx - ax) / l, bow = (t) => Math.max(0.01, 4 * t * (1 - t));
  const at = (t, side) => [ax + (bx - ax) * t + nx * side * bow(t), az + (bz - az) * t + nz * side * bow(t)], [s, t] = [i / n, (i + 1) / n];
  return { at: [...at(s, north), ...at(t, north), ...at(t, -south), ...at(s, -south)], walls: h, skin: 'zinc' };
});

/** The high ward house on the ring road, and the one with the pale roof west of it. */
const ward = flat('#d5d1c6', '#62707a', { cap: '#e6e9e8', works: [box(5197.8, -1620.8, 3.7, 3.4, 1.8, 'sheet'), ...[[5197.7, -1617.8], [5197.7, -1631], [5197.7, -1638], [5206, -1628]].map(([x, z]) => box(x, z, 1.4, 1.8, 1))] });
const pale = flat('#c9c4b8', '#c3c8c6', { cap: '#8a7f7d', works: [
  box(5106.7, -1530, 6.6, 18.2, 0.6, 'zinc'), box(5112.8, -1597.6, 2.4, 5.4, 3, 'brown'), box(5113, -1568.6, 6, 6, 3.4, 'slate'), box(5117, -1610.4, 2, 2, 1, 'slate'), box(5123.2, -1523.6, 4, 3.4, 2, 'slate'),
  ...[[5114.3, -1587], [5114.3, -1584], [5116.5, -1579], [5116.5, -1560], [5114.1, -1554.5], [5114.1, -1551.5]].map(([x, z]) => box(x, z, 1.5, 1.6, 0.8)),
] });
/** Two long houses in the wood under sheet with wide seams. */
const seamed = (x, z, wide, long, rows, more = []) => flat('#cfcbbf', '#59646d', { cap: '#8d979d', works: [{ ...box(x, z, wide, long, 0.12, 'steel'), rows, fill: 0.95 }, ...more] });
/** Low houses under old felt, dark where it is wet, with pale roof lights. */
const worn = (felt, lights = []) => flat('#c9c4b8', felt, { cap: '#9aa0a0', works: lights.map(([x, z]) => box(x, z, 1.3, 1.3, 0.6)) });
/** The red one at the southern gate: brick-red felt, hoods and long lanterns of red sheet. East of it a link, a planted roof with a white box, and grey sheet, each lower. */
const redHouse = flat('#a65f49', '#ab654e', { cap: '#8b949a', works: [
  turned(5080, -1257.3, 4.4, 4.6, 39, 2, 'johannebergRose'), turned(5084, -1254.1, 4.4, 4.6, 39, 2, 'johannebergRose'), turned(5075, -1249, 12.5, 2.4, 39, 0.8, 'johannebergRose'), turned(5091.3, -1244.5, 3.6, 3, 39, 1.4, 'johannebergRose'),
  turned(5085.2, -1220.6, 15, 3.4, 71, 1, 'johannebergRose'), turned(5093, -1221, 5, 5, 71, 0.8, 'johannebergRose'),
] });
const redLink = flat('#c9c4b8', '#9ba3a6', { cap: '#b9bfc0' }), redGarden = flat('#a65f49', '#6d5c3a', { cap: '#8b949a', works: [box(5123.5, -1225.8, 7.4, 2.8, 2.6, 'white')] }), redGrey = flat('#a65f49', '#a3abae', { cap: '#8b949a' });
const oval = flat('#cfd2d0', '#66747d', { cap: '#e3e7e7', works: [...lens([5009.3, -1328], [5030.4, -1311.4], 6.5, 3, 2.2), box(5041.8, -1317.6, 1.4, 1.4, 0.8), box(5047.5, -1318.8, 1, 1.4, 0.8, 'slate')] });
/** The school along the hill: blue-grey sheet, two folded white fronts in its roof, solar cells along the yard; its hall under plants beside a link with more of them. */
const school = flat('#8e9aa3', '#7b8a9b', { cap: '#c5ccce', works: [
  slab([5366, -589, 5378.6, -591.6, 5384.6, -587.4, 5370.6, -585.4], 0.5, 'white'), slab([5354, -570.6, 5362, -570.4, 5366.4, -567.2, 5360, -566.4], 0.5, 'white'),
  turned(5373.8, -585.6, 4, 2.6, 34, 1.6, 'slate'), turned(5369.4, -581, 2.4, 4, 34, 1.6, 'slate'), turned(5376.9, -577, 2.6, 2.6, 34, 1.4, 'pale'), turned(5374.6, -574.2, 2.6, 2.6, 34, 1.4, 'pale'), turned(5357.4, -559.4, 3.6, 2.2, 34, 1.4, 'slate'), turned(5406.7, -621.3, 1.6, 1.6, 34, 1, 'slate'),
], solar: { at: [
  [5418.4, -617.4, 5413.4, -611, 7], [5411.6, -608.7, 5403.6, -597.6, 7], [5402, -594.8, 5393, -581.7, 7], [5392, -580, 5386.3, -571.9, 7], [5385.2, -570.2, 5380, -562.8, 6.6], [5379, -561.2, 5373.6, -553.4, 6.6]] } });
const hall = flat('#8e9aa3', '#6d5c3a', { cap: '#c5ccce', works: [slab([5425.4, -606.6, 5431.2, -612.4, 5452.4, -591.6, 5446.8, -587.2], 0.1, 'slate')],
  solar: { at: [[5429.6, -609.2, 5436.6, -602.2, 8], [5437.8, -601, 5445.4, -593.4, 8]] } });
/** What stands lower beside them, under plants: two canopies along the yard and a low corner. */
const low = flat('#8e9aa3', '#6d5836', { cap: '#c5ccce' });
/** The preschool, 3.3 m to its eaves by the survey, here 5, as the hill of the game would come through its roof in the west: five fields of solar cells on the long wing, one on the northern. */
const along = (x) => -1890.7 - (x - 5013) * 0.2242;
const preschool = flat('#b9b2a2', '#74828b', { cap: '#8f9ca2', works: [box(5071.9, -1931.8, 5, 2.2, 1.4, 'slate'), box(5074.2, -1924, 1.4, 1.8, 0.9, 'slate'), box(5075, -1919, 1.4, 1.8, 0.9, 'slate')],
  solar: { at: [...[[5009.6, 5017.2], [5018.6, 5029.2], [5030.7, 5041.4], [5042.9, 5053.3], [5054.8, 5064.8]].map(([a, b]) => [a, along(a), b, along(b), 10.6]), [5068.2, -1938.4, 5077, -1940.4, 8.6]] } });

// Middle of each house (x east, z south, metres) and its look
export const { LOOKS, named: HOUSES } = nameLooks('hospitalPark', [
  [5198.8, -1627.9, ward], [5114.55, -1570.1, pale], [5269.2, -1633.8, seamed(5269.2, -1633.8, 9.6, 37.8, 12, [box(5270, -1634.5, 1.3, 8, 1.2, 'sheet'), box(5271.4, -1638.2, 3, 1.8, 1.4, 'slate')])], [5287, -1639.6, seamed(5287, -1639.6, 7.8, 49.6, 15)],
  [5218.75, -1624.2, worn('#676c6d', [[5241.6, -1620.8], [5241, -1626.8]])], [5170.25, -1641.75, worn('#74818a')], [5136.2, -1592.05, worn('#5e696f')], [5133.4, -1534.8, worn('#7f888c')], [5126.25, -1347.05, worn('#6c7172', [[5123.4, -1352]])],
  [5085.8, -1341.7, worn('#606566', [[5082.6, -1352.3], [5091.6, -1352.3], [5094, -1352.3], [5096.4, -1352.3], [5096.6, -1358.7], [5096.6, -1338.4], [5096.6, -1336], [5096.6, -1323.7], [5096.6, -1321.3], [5082.2, -1317.6], [5082.2, -1315.3], [5091.3, -1314.4], [5094.2, -1314.4]])],
  [5031.15, -1321.55, oval], [5083.0, -1238.4, redHouse], [5107.75, -1233.7, redLink], [5122.9, -1231.35, redGarden], [5121.95, -1214.6, redGrey], [5387.15, -587.45, school], [5451.45, -608.6, hall], [5452.3, -586.75, low], [5386.7, -563.8, low], [5411.05, -595.85, low], [5047.75, -1913.75, preschool, 50, 1],
]);
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
