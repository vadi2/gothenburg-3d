// Five pieces of ground beyond the northern edge that were lawn or bare stone until then (T65): the yard of the hall by the main road at (-1700, -4440), the car park at (-1566, -2907) and the red forecourt of the old villa north of it, the paddock at (935, -4315) with its tracks,
// and the plot at (575, -3965), where a house was taken down. Off the city's aerial photo of 2025 (CC0), to about half a metre; how high the sheds are is a guess. src/yards/far.js says what is read here.
import { way } from '../far-yards-plan.js';

const GRIT = '#827e76', RED = '#91756d', DRY = '#8c7a5d', TRACK = '#817c75', CRUSHED = '#808384', SHED = '#4e5458';

export const YARDS = [
  [[[-1578.5, -2916], [-1560.5, -2913.5], [-1559.6, -2907], [-1547, -2904.4], [-1538, -2902.4], [-1537.4, -2896.4], [-1546, -2896.6], [-1560, -2898.4], [-1578, -2900.6]]],
];
/** The bays of the car park along its northern side. Nobody stood there. */
export const ROWS = [[-1576, -2912.6, -1563, -2910.8, 6, 82, 0]];
export const KERBS = [[-1549.6, -2944.4, -1549, -2939, 1, 100], [-1546.8, -2944.2, -1546.2, -2939, 1, 100], [-1552.6, -2935, -1553.4, -2930, 1, 100], [-1542.6, -2933.4, -1543.4, -2928.4, 1, 100], [-1521.6, -2930.4, -1521.4, -2935, 1, 100]];

export const COURTS = [
  // the forecourt
  [RED, [[-1551, -2950], [-1541, -2949], [-1541.5, -2937.6], [-1532, -2937.4], [-1523.6, -2936.8], [-1522.6, -2933.6], [-1515, -2933], [-1515, -2926.6], [-1531.6, -2924.8], [-1543, -2927.4], [-1555, -2930.6]]],
  // the hall by the main road: the way along its eastern side and the yard south of it
  [GRIT, way(4.4, [[-1689.6, -4480.4], [-1688, -4470], [-1688.6, -4456], [-1689.4, -4445], [-1696, -4439.6], [-1703, -4437]])],
  [GRIT, [[-1714, -4437.4], [-1702, -4438.4], [-1697, -4433], [-1701.6, -4424], [-1700.6, -4412], [-1697.4, -4402.4], [-1712, -4401.4], [-1711, -4408], [-1713, -4420]]],
  // the paddock, and the track on either side of it
  [DRY, [[899, -4324], [930, -4323], [946, -4320], [968, -4310], [950, -4299], [942, -4297.5], [927, -4302], [912, -4307], [900, -4306]]],
  [TRACK, way(2.8, [[902, -4329], [908, -4328], [928, -4327], [945, -4324], [965, -4315], [977, -4307], [978, -4295]])],
  [TRACK, way(2, [[900, -4303], [912, -4305], [927, -4300], [942, -4295.6], [963, -4301], [972, -4306]])],
  // crushed stone where the house stood; the rough ground east of it is grass (ROUGH in pipeline/outer_lawns.py)
  [CRUSHED, [[565, -3990], [574, -3995], [581, -3992], [591, -3987], [592, -3981], [585, -3974], [583, -3962], [580, -3950], [576, -3941], [566, -3941], [554, -3952], [558, -3962], [562, -3975]]],
];

export const HEAPS = [[-1705.4, -4403.6, 3, 1.4, 0.9, 10, '#6e5f50'], [577.4, -3968.6, 1.6, 0.9, 0.5, 20, '#7c7d7c'], [578.6, -3963, 1.8, 1, 0.5, 0, '#85857f'], [572, -3957.6, 2, 1.2, 0.5, 40, '#7c7d7c']];
/** The long shed and a trailer bed in the hall's yard, the shelter and the small shed of the paddock. */
export const BLOCKS = [
  [-1699, -4417, 13, 2.6, 2.5, 100, SHED], [-1696.4, -4405.4, 7, 2.5, 0.9, 100, '#7d817d'], [-1712.6, -4427.6, 3, 2.4, 2.2, 95, '#9a5f4c'],
  [928, -4315, 9.4, 4.8, 2.7, 165, SHED], [905, -4316.4, 4, 3, 2.3, 80, '#55595b'],
];

// The yard for stone at (-1210, -3675): more rows of what lies there beside those of ./hokalla.js. The rows are seen, not each stack in them.
const TONES = ['#a5a6a3', '#8f908d', '#b7b5ae', '#7d7f7f'];
/** `n` stacks in a row from one place to another. */
const row = (x0, z0, x1, z1, n) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), k = (i * 7 + n) % 4;
  return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 2 + 0.1 * k, 1.1 + 0.1 * ((i * 5) % 3), 0.7 + 0.3 * k, 3 * ((i % 3) - 1), TONES[(i * 3 + n) % 4]];
});
export const STONES = [
  ...row(-1214.6, -3692.6, -1183.4, -3691.2, 13), ...row(-1212.8, -3687.8, -1183.2, -3686.2, 12), // the four rows in the north
  ...row(-1205, -3674.6, -1192, -3674.8, 6), ...row(-1212, -3661.8, -1203.4, -3661, 4), ...row(-1211, -3666.6, -1189.6, -3665.8, 9), // the block in the middle
  ...row(-1211.4, -3650.4, -1186.6, -3651.4, 10), ...row(-1210.6, -3642.4, -1189.4, -3643, 9), // and the southern ones
  ...row(-1199, -3631.2, -1187, -3630.2, 5),
  ...[-1241.8, -1239.2, -1236.6].flatMap((x) => row(x, -3687.2, x, -3671.4, 8)), // along the western fence
  ...[-1228.8, -1226.2].flatMap((x) => row(x, -3683, x, -3668.6, 8)),
  ...row(-1222.8, -3705.8, -1206, -3706.2, 7),
];
