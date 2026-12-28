// The power station and the heating plant of Rya beyond the western edge, x -4800 to -4322, z 1270 to 1860: their halls, workshops and huts. Nearly all outlines and heights are surveyed, the colours of roofs read off
// the city's aerial photo of 2025, those of the large halls' walls off two photos in a report of the city; the other walls are a guess, docs/reference/rya.md. Chimneys, silos, tanks and conveyors: src/features/rya-works.js.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

/** Under a flat roof; `blind` ones have no window, `board`: how far apart the joints of their cladding are. */
const hall = (wall, felt, more) => ({ style: INDUSTRY, walls: [wall], roof: 'flat', felt, cap: '#c3c8c9', noPlant: 1, ...more });
const blind = (wall, felt, more) => hall(wall, felt, { blind: 1, gable: wall, ...more });
const GREEN = '#6fa35a', WHITE = '#e3e6e4', GREY = '#8b979c', ROOF = '#4e555b';
const gates = (to, leaf, more) => ({ kind: 'quaygates', to, leaf, ...more });

/** x east and z south of the middle in metres, and the look. */
const { LOOKS, named } = nameLooks('ryaw', [
  // The heating plant: green walls round the boilers, their grey tail, the white house of the chimney with its low blue wing
  ...all(blind(GREEN, '#89948e', { cap: '#9fbb8e' }), [[-4513.9, 1351.8], [-4557.6, 1333.9]]), ...all(blind(GREY, '#707b81'), [[-4485.2, 1349], [-4541, 1372], [-4539.7, 1396.9]]),
  [-4518.1, 1396.6, blind(WHITE, ROOF, { cap: WHITE })], [-4505.8, 1405.9, blind('#4f82a6', ROOF, { cap: '#4f82a6' })], [-4478.8, 1402.6, blind(GREY, '#9aa5a8')], [-4562.2, 1373.7, blind('#7f8b93', '#3d4f59')],
  // The power station: white, long gates towards the west, the turbine hall at its south-eastern end lower; north and east of it a transformer house, stores and pumps
  [-4540.5, 1638.5, blind(WHITE, '#56606a', { cap: WHITE, art: [gates([-0.55, -0.83], '#aeb5b8', { until: 0.5, every: 9 })] })], [-4492.4, 1693.9, blind('#e9ebe8', '#d5d8d1', { cap: '#e9ebe8' })],
  [-4507.3, 1575, blind('#cfd6da', '#2d6190')], [-4539.1, 1540, blind('#d9dcd9', '#dfe2de', { art: [gates([0.72, 0.7], '#b4babb', { every: 6 })] })], ...all(blind('#c9cecd', ROOF), [[-4517.7, 1557], [-4493.8, 1556], [-4535.9, 1571.8], [-4507.9, 1631]]),
  // Round the crossing between them: offices and workshops
  [-4540.7, 1477.4, { style: LAMELLA, walls: ['#c5c8c4'], roof: 'flat', felt: '#7b7f80', cap: '#dcdcd7', plain: 1, stack: 0 }], [-4569.2, 1506.5, blind('#a4a9aa', ROOF, { cap: '#a5473c' })], [-4570.9, 1471.1, hall('#b9bdbb', '#565c60', { cap: '#a5473c' })],
  [-4581.2, 1434.5, blind(GREY, '#75818a')], ...all(hall('#a9b0b1', '#919da4'), [[-4438.5, 1408.6], [-4462.7, 1482.1]]),
  // By the silo and out in the wood: grey sheet, a row of white site offices, sheds
  ...all(blind(GREY, '#6d777d'), [[-4709.6, 1598], [-4667.4, 1587.4], [-4416.8, 1741.9]]), [-4788.3, 1626.3, hall('#e4e6e3', '#dde0dd')], [-4769, 1620, hall('#e4e6e3', '#e8ebe9')], [-4352.1, 1400.5, blind('#9aa39f', '#8f9896')],
  // Down by the river: the house of the oil quay, a white hall and huts on the quay's yard, three stores by the tanks, one in the wood
  [-4578.9, 1768, hall('#c9cbc6', '#7f8284')], [-4416.2, 1784.3, blind('#e2e5e4', '#e2e6e6', { art: [gates([-0.31, 0.95], '#b4babb', { every: 6 })] })], [-4442.3, 1769.6, hall('#d9dbd6', '#b9bdb7')],
  ...all(blind(GREY, '#5d6971'), [[-4652.7, 1728.2], [-4649.2, 1732.5], [-4638.7, 1737.1], [-4406, 1790.8]]), ...all(blind('#dfe2de', '#c4d0ca'), [[-4578.8, 1802.7], [-4380, 1777.4]]),
  [-4398.3, 1786.2, blind('#8a6a58', '#a08776')], [-4674.6, 1825, blind('#7d6a58', '#4f5964')],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
