// The garden centre in Fässbergs by, x 690 to 822, z 6386 to 6606, and the caravans and bales on the farm west of it (T63). Traced on the aerial photo of 2021 that the City of Gothenburg gives away (CC0), metres, x east and z south,
// to about half a metre; all heights are guesses. Its houses, asphalt and rows of cars: pipeline/fassberg.py.
const TURN = 19; // degrees: the garden centre lies so against east
const WHITE = '#dcddd6', SAND = '#c9bfa0', LOW = '#5b6038';

/** Tables of plants: middle, long and wide (m), what stands on them: 0 nothing, else a place in LEAVES, from 1. */
const TABLES = [
  [766.4, 6517.9, 3.4, 2.0, 3], [767.3, 6520.3, 3.4, 2.0, 1], [768.1, 6522.6, 3.7, 2.0, 4], [769.1, 6525.1, 3.4, 2.0, 2], [761.6, 6520.7, 4.3, 2.0, 3], [762.1, 6523.6, 4.0, 2.0, 5], [740.0, 6526.7, 3.4, 2.0, 1],
  [741.3, 6529.7, 3.1, 1.7, 0], [742.1, 6532.7, 3.4, 1.7, 0], [744.7, 6525.1, 3.7, 2.0, 3], [746.1, 6527.9, 5.1, 1.7, 0], [747.0, 6530.7, 4.6, 2.0, 0], [747.9, 6533.6, 4.9, 2.0, 0], [751.2, 6524.7, 2.0, 4.0, 3],
  [753.9, 6524.1, 2.0, 3.7, 5], [757.0, 6523.2, 2.2, 3.7, 0], [754.0, 6532.1, 2.3, 6.6, 0], [756.1, 6531.3, 2.3, 6.9, 2], [759.3, 6530.1, 2.6, 6.3, 3], [762.1, 6529.3, 2.0, 5.7, 1], [757.3, 6537.3, 7.4, 2.0, 0],
  [757.0, 6539.6, 9.4, 1.8, 0], [754.7, 6541.3, 4.0, 1.7, 3], [761.6, 6541.9, 5.4, 2.3, 5], [755.0, 6544.1, 3.7, 2.0, 1], [759.3, 6545.3, 11.4, 2.6, 3], [770.7, 6535.3, 5.4, 1.1, 0], [771.9, 6538.1, 4.3, 1.7, 3],
  [769.3, 6545.0, 2.3, 6.6, 1], [772.0, 6544.1, 2.3, 6.6, 4], [775.0, 6543.0, 2.3, 6.6, 2], [756.3, 6552.1, 2.0, 3.4, 3], [759.0, 6551.0, 2.0, 3.4, 5], [761.7, 6549.9, 2.0, 3.4, 1], [766.4, 6549.0, 1.4, 5.7, 3],
  [770.1, 6531.3, 4.3, 2.3, 2], [763.6, 6535.9, 2.6, 4.6, 3],
];
const LEAVES = ['#4f6a35', '#6d7f45', '#7c4f45', '#3f5a34', '#8a8450'];
const tables = TABLES.flatMap(([x, z, long, wide, plants]) => [[x, z, long, wide, 0.7, TURN, '#b9b5aa'],
  ...(plants ? [[x, z, long - 0.3, wide - 0.3, 0.2 + 0.08 * ((x * 10) % 5), TURN, LEAVES[plants - 1], 0.7]] : [])]);
/** Caravans, middle and turn. */
const CARAVANS = [[687.5, 6418.3, 19], [687.7, 6422.2, 19], [689.0, 6425.9, 19], [690.2, 6429.4, 19], [691.4, 6433.0, 19], [693.4, 6436.0, 19], [702.0, 6436.0, 17], [703.0, 6439.3, 17], [703.8, 6444.2, -22], [687.3, 6451.7, -74], [690.2, 6450.1, -74], [696.1, 6447.7, -72]];
/** A low planted strip between two rows of bays, from one end to the other. */
const strip = (x0, z0, x1, z1) => [(x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), 1.1, 0.6, (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI, LOW];

export const BLOCKS = [
  ...tables,
  ...CARAVANS.map(([x, z, turn]) => [x, z, 7, 2.3, 2.2, turn, '#e0e0da', 0.4]),
  strip(705.1, 6409.6, 727.1, 6403.4), strip(711.4, 6427.3, 735, 6418.7), strip(716.9, 6443.4, 742, 6435.2), strip(722.4, 6459.5, 744.4, 6452), strip(721.6, 6479.6, 742, 6473.2), strip(754.6, 6422.2, 757, 6421.4),
  // white sacks of soil on pallets, in the car park and north of the plants
  [719.7, 6439.9, 4.4, 3, 1.5, TURN, WHITE], [724, 6437.7, 5, 4.6, 2, TURN, WHITE], [728.5, 6435.6, 4, 4.2, 2.1, TURN, WHITE], [733.7, 6434.9, 4.2, 2.6, 1.5, TURN, WHITE], [738.1, 6432.4, 4.4, 4.4, 2.2, TURN, WHITE],
  [737.3, 6522, 2.4, 3.4, 1.8, TURN, WHITE], [740.6, 6522.6, 4, 1.6, 1.1, TURN, WHITE], [745.7, 6520, 2, 3.4, 1.8, TURN, WHITE], [748.3, 6518.6, 3, 4.4, 2, TURN, WHITE], [752, 6518.5, 3.3, 1.7, 1.2, TURN, WHITE], [757, 6515, 7.4, 5, 2.2, TURN, WHITE],
  // stores along the glass, the racks under blue and white cloth on both sides of the drive
  [754.4, 6485.6, 8, 2.6, 2.4, TURN - 90, WHITE], [756.6, 6494.6, 5, 4.6, 2.4, TURN - 90, WHITE], [759, 6500.8, 6, 2.6, 2.4, TURN - 90, WHITE],
  [747.9, 6549.9, 15.8, 1.6, 2.2, -65, '#9fb4c0'], [734.1, 6534.1, 20, 1.2, 1.4, -71, '#c3cdd1'], [748.4, 6562.4, 13, 1.1, 1.8, -71, '#b9bdb8'],
  // the yard behind: planks, crates and a blue tarpaulin
  [804.8, 6426.6, 3, 1.6, 1.2, 0, SAND], [804.8, 6429.5, 3.4, 1.7, 1.3, 0, '#a98a5c'], [804.6, 6432.3, 3, 1.4, 1.1, 0, '#a9b0b0'], [804.3, 6435, 3.4, 2, 1.4, 0, SAND],
  [804.3, 6443.1, 3.4, 2, 1.2, -20, '#3f6fa5'], [803.7, 6447.4, 5, 2.8, 2, -32, SAND], [802.9, 6452.3, 5, 2.8, 2, -32, SAND],
];
export const TIMBER = [[791.3, 6413.4, 14, 1.1, 1.2, -6]];
export const HEDGES = [[[689.4, 6390], [700.4, 6419.9], [709.8, 6446.6]]];
export const COURTS = [['#aaa69d', [[737, 6525.6], [769.4, 6514.6], [781, 6549.2], [750.6, 6559.8]]], ['#a59d92', [[682, 6448], [694, 6437], [705, 6433], [708.5, 6446], [699, 6451.5], [669, 6460.5], [667, 6455], [682, 6451]]]];

/** `n` stacks in a row from one place to another. */
const TONES = ['#a5a6a3', '#c2c1ba', '#b7b5ae', '#cfcec6'];
const row = (x0, z0, x1, z1, n) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI;
  return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 1.4, 1.1, 0.6 + 0.2 * ((i * 7) % 4), turn + 3 * ((i % 3) - 1), TONES[(i * 5 + n) % 4]];
});
export const STONES = [
  ...row(760, 6589, 781, 6585, 11), ...row(761, 6592, 777, 6590, 8), ...row(758, 6597, 784, 6595.5, 13), ...row(757.5, 6600, 783, 6599, 12), ...row(759, 6603, 780, 6602.4, 10), // the yard in the south
  ...row(791.5, 6480, 798.5, 6477.6, 4), // behind the dark hall
  ...row(746, 6567, 751, 6581, 7), ...row(802, 6418, 806.6, 6419, 3),
];

/** Bales of hay in white film, in rows: middle of the first, how many along and across, 1.75 m apart. */
const bales = (x, z, along, across) => Array.from({ length: along * across }, (_, i) => [x + 1.75 * (0.31 * (i % along) + 0.95 * Math.floor(i / along)), z + 1.75 * (0.95 * (i % along) - 0.31 * Math.floor(i / along)), 0.95, 0.9, 1.35, 0, '#e4e6e2']);
export const HEAPS = [...bales(657, 6449.6, 8, 4), ...bales(643, 6538, 5, 5)];
