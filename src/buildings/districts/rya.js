// Rya beyond the western edge of the map, x -4320 to -3970, z 1060 to 1720: the villas in the wood, the oil harbour's halls and offices, and what stands between them.
// Outlines and heights are surveyed, roofs read off the city's aerial photo of 2025; the walls are a guess, docs/reference/rya.md. The tanks, pipes and steel frames are in src/features/rya-harbour.js.
import { INDUSTRY, MODERN, PLAIN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const RED = '#a4544a', ORANGE = '#c0694a', SLATE = '#66737c';
/** Villas; `ridge`: the way it runs, [east, north]; `cross`: two ridges that cross. */
const villa = (wall, felt, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', felt, tiles: 1, pitch: 0.75, ...more });
const cross = (wall) => villa(wall, RED, { cross: 1 });
const hut = (wall, felt) => ({ style: PLAIN, walls: [wall], roof: 'flat', felt, cap: felt, noPlant: 1 });
/** Works: `hall` under a flat roof; `blind` ones have no window; `gates`: the side with its doors. */
const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt, more) => hall(wall, felt, { blind: 1, gable: wall, board: 0.4, ...more });
const ridged = (wall, sheet, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', tiles: 1, sheet, pitch: 0.12, span: 30, ...more });
const PALE = '#cfd2cd';

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('rya', [
  // The villas east of the bridge, with their garages and sheds
  [-4050.2, 1106.6, villa('#e4dfd2', ORANGE, { ridge: [0.87, -0.5] })], [-4045.4, 1201.7, villa('#e6e0cf', ORANGE, { ridge: [0.93, 0.36] })],
  ...all(cross('#e6e3da'), [[-4028, 1148.5], [-4000.8, 1218.9]]), ...all(cross('#e3d9bd'), [[-4019, 1164.9], [-3983.4, 1248.4]]),
  [-4026, 1177.6, { style: PLAIN, walls: ['#e0ddd3'], roof: 'flat', felt: SLATE, cap: SLATE, noPlant: 1, gates: [0.38, -0.92] }],
  ...all(hut('#7c4a3c', '#4d5355'), [[-4059, 1097.3], [-4032.8, 1136.6], [-4016, 1155.3], [-4008.7, 1167.9], [-3983.6, 1223.8], [-3976.7, 1238.9], [-3993.1, 1207.6]]),
  ...all(hut('#8d8f86', '#a9aca6'), [[-4002.2, 1180.7], [-3999.5, 1205.8], [-3999.6, 1245.1]]),
  // Round the head of the basin: a low hall in two parts, the dark one under a hip, the tall office at its end; the offices opposite
  [-4160.8, 1552.5, hall(PALE, '#b9bbb5')], [-4151.8, 1543.6, ridged('#7d868b', '#56616b', { roof: 'hipped', pitch: 0.25 })],
  [-4136.8, 1570.4, { style: MODERN, walls: ['#b9bfc0'], roof: 'flat', felt: SLATE, cap: '#55626b', noPlant: 1 }], [-4166.1, 1521.6, blind('#d9dad5', '#d6d8d2')],
  [-4080.8, 1571.8, { style: MODERN, walls: ['#8f5a48'], brick: 1, roof: 'flat', felt: SLATE, cap: '#55626b', noPlant: 1 }],
  [-4082.4, 1587.2, { style: MODERN, walls: ['#8f5a48'], brick: 1, roof: 'flat', felt: '#6b7b85', cap: '#55626b', noPlant: 1 }],
  // The two quays: the large dark hall and the long pale one, a hut at its end
  [-4053.2, 1627.4, ridged('#8b979f', '#65757f', { pitch: 0.06, span: 40, gates: [-0.87, -0.5] })], [-4137.3, 1650.7, hall('#c9cfcb', '#bccac5')], [-4109.9, 1704.3, blind('#8c6a52', '#96694d')],
  // The white store by the bridge, with gates towards its yard, and the dark one above it
  [-4040.2, 1532.6, hall('#d5d9d8', '#dde3e0', { gates: [-0.24, -0.97] })], [-4015, 1498.9, blind('#8f9ba3', '#8c9aa3')],
  // Among the tanks: where lorries fill up, pumps, stores
  [-4172.3, 1469.3, ridged('#cdd5d2', '#a9c6c0', { pitch: 0.05 })], ...all(blind('#d5d7d0', '#d3d5cf'), [[-4115.4, 1499], [-4102.8, 1491.8], [-4311.1, 1434.9]]),
  [-4183.8, 1511.5, hall('#c3b7ae', '#aca6aa')], [-4176.2, 1566.4, hall(PALE, '#cfd0c8')], [-4187, 1625.6, blind('#bfcbcb', '#bccaca')], [-4190.8, 1618.3, blind('#8b979c', '#39434a')],
  ...all(blind('#98a2a6', '#5d6d7a'), [[-4178.6, 1588.1], [-4189.1, 1367.5], [-4194.9, 1259.9], [-4298.8, 1180.3]]), ...all(blind('#7d4e40', '#845346'), [[-4129.7, 1485.6], [-4128.2, 1489.4]]),
]);
for (const look of Object.values(LOOKS)) if (look.style === WOOD) look.grounded = 1; // doors on the real ground, see ground-doors.js
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
