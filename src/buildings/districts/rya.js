// Rya beyond the western edge of the map, x -4320 to -3970, z 1060 to 1720: the villas in the wood, the oil harbour's halls and offices, and what stands between them.
// Outlines and heights are surveyed, roofs read off the city's aerial photo of 2025, the walls round the basin off two photos in a report of the city; the others are a guess, docs/reference/rya.md. The tanks, pipes and steel frames are in src/features/rya-harbour.js.
import { INDUSTRY, LAMELLA, PLAIN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const RED = '#a4544a', ORANGE = '#c0694a', SLATE = '#66737c';
/** Villas; `ridge`: the way it runs, [east, north]; `cross`: two ridges that cross. */
const villa = (wall, felt, more) => ({ style: WOOD, walls: [wall], roof: 'gabled', felt, tiles: 1, pitch: 0.75, ...more });
const cross = (wall) => villa(wall, RED, { cross: 1 });
const hut = (wall, felt) => ({ style: PLAIN, walls: [wall], roof: 'flat', felt, noPlant: 1 });
/** Works: `hall` under a flat roof; `blind` ones have no window; `gates`: the side with its doors. */
const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt, more) => hall(wall, felt, { blind: 1, gable: wall, board: 0.4, ...more });
const ridged = (wall, sheet, more) => ({ style: INDUSTRY, walls: [wall], roof: 'gabled', tiles: 1, sheet, pitch: 0.12, span: 30, ...more });
/** Ochre boards with a band of small windows at each height in `at`, on both long sides. */
const ochre = (at) => blind(OCHRE, '#c3cfcb', { cap: '#d9dcd8', art: [[0.88, 0.48], [-0.88, -0.48]].map((to) => ({ kind: 'ribbon', to, min: 10, panel: OCHRE, foot: 0.4, a: 0.8, at, h: 0.9, every: 1.3, frame: '#e4e2da', gap: 0.28 })) });
const OCHRE = '#ab8c66', PALE = '#cfd2cd';

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('rya', [
  // The villas east of the bridge, with their garages and sheds
  [-4050.2, 1106.6, villa('#e4dfd2', ORANGE, { ridge: [0.87, -0.5] })], [-4045.4, 1201.7, villa('#e6e0cf', ORANGE, { ridge: [0.93, 0.36] })],
  ...all(cross('#e6e3da'), [[-4028, 1148.5], [-4000.8, 1218.9]]), ...all(cross('#e3d9bd'), [[-4019, 1164.9], [-3983.4, 1248.4]]),
  [-4026, 1177.6, { style: PLAIN, walls: ['#e0ddd3'], roof: 'flat', felt: SLATE, noPlant: 1, gates: [0.38, -0.92] }],
  ...all(hut('#7c4a3c', '#4d5355'), [[-4059, 1097.3], [-4032.8, 1136.6], [-4016, 1155.3], [-4008.7, 1167.9], [-3983.6, 1223.8], [-3976.7, 1238.9], [-3993.1, 1207.6]]),
  ...all(hut('#8d8f86', '#a9aca6'), [[-4002.2, 1180.7], [-3999.5, 1205.8], [-3999.6, 1245.1]]),
  // Round the head of the basin: a low white hall under a dark roof, an older one behind it, the blue office of three floors at its end; the white offices opposite
  [-4160.8, 1552.5, hall(PALE, '#b9bbb5')], [-4151.8, 1543.6, ridged('#e4e5e2', '#454a4f', { pitch: 0.2 })],
  [-4136.8, 1570.4, { style: LAMELLA, walls: ['#4a657f'], roof: 'gabled', tiles: 1, sheet: '#43484d', pitch: 0.12, plain: 1, stack: 0 }], [-4163.4, 1521.4, blind('#e1e2de', '#d6d8d2')],
  ...all({ style: LAMELLA, walls: ['#e6e6e1'], roof: 'flat', felt: '#55504e', cap: '#dcdcd7', plain: 1, noPlant: 1, stack: 0 }, [[-4080.8, 1571.8], [-4082.4, 1587.2]]),
  // The two quays: the large hall with glazed gates towards the road; opposite the long one of ochre boards with windows in a band, two floors at its landward end, and a hut
  [-4053.2, 1627.4, ridged('#e4e5e2', '#4c4745', { pitch: 0.06, span: 40, blind: 1, gable: '#e4e5e2', art: [{ kind: 'quaygates', to: [0.88, 0.48], leaf: '#8a9092', pane: '#2f3a40', until: 0.62 }] })],
  [-4147.7, 1627, ochre([2.1, 5.2])], [-4135.5, 1659.4, ochre([2.3])], [-4109.9, 1704.3, blind('#dcdcd6', '#9c5238', { board: 0.1, cap: '#9c5238' })],
  // The white hall by the bridge, with gates towards its yard, the house for training firemen at its end (its tower is in rya-harbour.js), and the dark store above
  [-4034.7, 1532.6, blind('#d5d9d8', '#dde3e0', { art: [{ kind: 'quaygates', to: [-0.29, -0.96], min: 20, leaf: '#c3c8c8', every: 4.6 }] })], [-4064.4, 1531, hall('#a3a29b', '#7d8285', { cap: '#8b8c88' })], [-4015, 1498.9, blind('#8f9ba3', '#8c9aa3')],
  // Among the tanks: where lorries fill up, pumps, stores
  [-4172.3, 1469.3, ridged('#cdd5d2', '#a9c6c0', { pitch: 0.05 })], ...all(blind('#d5d7d0', '#d3d5cf'), [[-4115.4, 1499], [-4102.8, 1491.8], [-4311.1, 1434.9]]),
  [-4183.8, 1511.5, hall('#e0e0db', '#9c8d92')], [-4176.2, 1566.4, hall('#e0e0db', '#cfd0c8')], [-4187, 1625.6, blind('#e0e0db', '#bccaca')], [-4190.8, 1618.3, blind('#8b979c', '#39434a')],
  ...all(blind('#98a2a6', '#5d6d7a'), [[-4178.6, 1588.1], [-4189.1, 1367.5], [-4194.9, 1259.9], [-4298.8, 1180.3]]), ...all(blind('#7d4e40', '#845346'), [[-4129.7, 1485.6], [-4128.2, 1489.4]]),
]);
for (const look of Object.values(LOOKS)) if (look.style === WOOD) look.grounded = 1; // doors on the real ground, see ground-doors.js
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
