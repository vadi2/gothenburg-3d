// The yard of the school in Toltorp (T63): its ball court behind fences, the play yard before the long house and the garden south of the court, after the
// city's aerial photo of 2021, to about half a metre. Where each thing stands is seen; which sort it is and how high the fences are is partly guessed from the shadows.
// The court itself is in the pitches layer. Also the yard of the preschool beyond the southern edge (1110,4175), the court of the homes round the pool (1040,3338) and the ground by the football pitch (1840,4040), after the photos of 2017 and 2021. See docs/reference/toltorp.md.
import { onGround } from './skar-play.js';
import { baysOf, fenceBars } from './preschool.js';

const PATH = [[1720.6, 3506.7], [1720.4, 3513.3], [1721.4, 3517.2], [1723.9, 3521.7], [1728.9, 3526.1], [1735.6, 3529.7], [1742.2, 3533.3], [1748.9, 3534.6], [1755, 3534.2], [1761.1, 3531.1], [1766.7, 3526.1], [1771.7, 3520.6]]; // the outer edge of the path round the play yard
const BED = [[1722.9, 3508.3], [1722.9, 3513.3], [1724.4, 3518.3], [1728.9, 3523.3], [1736.1, 3527.5], [1742.2, 3530.6], [1748.9, 3532.1], [1755.6, 3531.7], [1760, 3529.7], [1763.6, 3526.1]]; // its inner edge: a bed of shrubs lies between it and the play yard
const LEFT = [[1725.7, 3509.7], [1727.2, 3515.6], [1730.3, 3519.4], [1734.4, 3521.6], [1733.3, 3518.3], [1733.3, 3515], [1731.1, 3510.8]], RIGHT = [[1754.2, 3521.4], [1752.8, 3524.4], [1751.9, 3528.3], [1758.3, 3526.9], [1761.1, 3524.2], [1757.2, 3521.7]]; // soft and green

const COURT = [[1051, 3327.5], [1055, 3334.5], [1056.5, 3337], [1054, 3345], [1048.5, 3351], [1046, 3353.5], [1036.5, 3356.5], [1027, 3358.2], [1021, 3356], [1013.5, 3350.2], [1020.5, 3352], [1029, 3341.5], [1032, 3336.5], [1038.7, 3326], [1042, 3323.7], [1051, 3316], [1056.5, 3312.5], [1059.5, 3317], [1052.5, 3323]];
const ISLAND = [[1049.5, 3331], [1046, 3329], [1041.5, 3331.5], [1037, 3337], [1034, 3343.5], [1031.5, 3348.5], [1034.5, 3350.3], [1040.5, 3349.5], [1046, 3347], [1050, 3341.5], [1050.8, 3336]];
// Where the map's footpath crosses that court, round the bed: its ribbon lies 1 dm up, so the same paving covers it there. Everywhere is too high: bicycles and shrubs would sink in.
const OVER_PATH = [[1051.9, 3331.9], [1053.7, 3334.9], [1054.5, 3342], [1053.3, 3345.7], [1050.3, 3349], [1045.9, 3351.9], [1040.3, 3354], [1036.9, 3354.5], [1031.7, 3354.1], [1028.3, 3353.2], [1025.3, 3357.6], [1022.2, 3356.4], [1022.2, 3356], [1038.1, 3334.6], [1044.6, 3327.2], [1049.9, 3322.7], [1057.9, 3318.4], [1052.5, 3323], [1051.7, 3325.3], [1048.1, 3328.4]];
const RAISED = 0.9; // dm: three of the pits lie on the asphalt of the yard, which would cover them
const PITS = [
  [[1131.9, 4180.6], [1137.6, 4176.1], [1142.8, 4182.2], [1137.2, 4187.6]], [[1094.2, 4190], [1097.8, 4187], [1103.1, 4192.2], [1098.9, 4195.6]],
  [[1106.1, 4193.9], [1108.9, 4191.1], [1116.7, 4197.8], [1113.3, 4201.1]], [[1085.6, 4204.4], [1092, 4199.4], [1099.1, 4206.7], [1092.8, 4212.2]],
];
const ring = (x, z, rx, rz) => Array.from({ length: 13 }, (_, i) => [x - rx * Math.cos((i * Math.PI) / 6), z + rz * Math.sin((i * Math.PI) / 6)]);

/** For BESIDE in features/pitches.js: surface and outline in metres, east and south. */
export const TOLTORP_GROUND = [
  ['concrete', [...PATH, [1768.3, 3520.3], [1763.6, 3526.1], ...BED.slice(0, -1).reverse()]],
  ['concrete', [[1718.3, 3501.1], [1720.6, 3506.7], [1722.9, 3508.3], [1725.7, 3509.7], [1731.1, 3510.8], [1757.2, 3521.7], [1761.1, 3524.2], [1763.6, 3526.1], [1768.3, 3520.3], [1725.3, 3501.9], [1724, 3500.5]]], // along the house
  ['gravel', [[1731.1, 3510.8], [1733.3, 3515], [1733.3, 3518.3], [1734.4, 3521.6], [1738.9, 3526.2], [1747.8, 3527.8], [1751.9, 3528.3], [1752.8, 3524.4], [1754.2, 3521.4], [1757.2, 3521.7]]],
  ['rubber', LEFT], ['rubber', RIGHT],
  ['gravel', [[1721.4, 3517.2], [1723.9, 3521.7], [1728.9, 3526.1], [1735.6, 3529.7], [1742.2, 3533.3], [1748.3, 3534.5], [1750.5, 3539.4], [1748.3, 3545], [1738, 3543], [1733.3, 3538], [1726.7, 3533.3], [1719.4, 3528.3], [1717.8, 3525], [1713.3, 3523.9], [1713.3, 3520.5]]], // beyond the path, among the trees
  ['concrete', [[1672.5, 3509], [1680.5, 3513.8], [1682.3, 3517.9], [1685.3, 3521.7], [1689.8, 3519], [1693.2, 3519.6], [1694.8, 3522.5], [1702.8, 3525], [1705, 3526.3], [1704, 3528.8], [1700.3, 3529.7], [1696.5, 3527.1], [1693.2, 3526.3], [1689, 3527.7], [1683.2, 3527.7], [1679.2, 3523.3], [1677.3, 3515.8], [1671.8, 3510.4]]], // the garden with its tables
  // the preschool: a paved court between its northern wings, round a lawn, and four pits of sand
  ['concrete', [[1082.3, 4154.4], [1092.5, 4143.5], [1103.9, 4152], [1093.1, 4165.2], [1082.3, 4154.4], ...ring(1092.5, 4153, 6, 4.5)]],
  // the court of the homes round the pool (1040,3338): paved from house to house, a bed with the pool in the middle. The cut between the two goes from first point to first point: it must stay on the paving
  ['concrete', [...COURT, COURT[0], ...ISLAND, ISLAND[0]], null, 0.5],
  ['concrete', [...OVER_PATH, OVER_PATH[0], ...ISLAND, ISLAND[0]], null, 1.4],
  ...PITS.map((pit) => ['sand', pit, null, RAISED]),
  // by the football ground, Toltorpsvallen: the gravel between its car park and the pitch, on both sides of the map's lane (what lies over it covers its asphalt from afar), and a court of sand (in the photo of 2021, not in that of 2017)
  ['greygravel', [[1832.0, 4012.3], [1832.5, 4015.0], [1834.5, 4022.0], [1835.0, 4027.0], [1832.0, 4034.0], [1829.0, 4039.5], [1825.3, 4041.5], [1826.7, 4045.0], [1827.0, 4049.0], [1828.5, 4055.0], [1830.3, 4055.9], [1828.8, 4050.8], [1829.1, 4045.5], [1830.5, 4040.4], [1836.0, 4027.4], [1836.6, 4024.1], [1836.4, 4021.6], [1834.3, 4011.6]]],
  ['greygravel', [[1839.5, 4064.0], [1837.0, 4059.0], [1834.0, 4052.0], [1833.5, 4045.0], [1836.0, 4037.0], [1839.0, 4031.0], [1842.0, 4026.0], [1850.0, 4014.0], [1854.0, 4011.0], [1860.0, 4010.0], [1860.0, 4005.0], [1846.0, 4008.8], [1837.8, 4010.5], [1840.0, 4020.9], [1840.3, 4024.4], [1839.5, 4028.6], [1834.0, 4041.7], [1832.7, 4046.1], [1832.5, 4050.4], [1837.3, 4065.8]]],
  ['sand', [[1837.3, 4037.7], [1846.8, 4039.5], [1844.8, 4054.4], [1835.8, 4053.3]]],
];

/** Things as [sort, x, z, rot, luck, paint], see play-models.js. */
const THINGS = [
  ['tower', 1739.2, 3518.3, 0.9, 0.4, 3], ['swings', 1748.6, 3519.4, -0.46, 0.4, 1], ['rocker', 1750.4, 3525, 0.6, 0.6, 1], ['nest', 1728.9, 3513.6, 0.7, 0.3, 3],
  ['sandpit', 1723.6, 3525.1, 0.5, 0.5, 3], ['swings', 1743.9, 3536.6, 0.7, 0.7, 1], ['logs', 1741.5, 3541, -0.4, 0.4, 3],
];
const PRESCHOOL = [['rocker', 1094, 4154.3, 0.4, 0.4, 0], ['logs', 1137.4, 4181.8, 0.8, 0.4, 3], ['logs', 1098.6, 4191.2, 0.8, 0.6, 3], ['tower', 1111.6, 4196.2, 0.75, 0.4, 3], ['rocker', 1092.2, 4205.9, 0.8, 0.6, 1]];

/** Fences as height, m, and lines: high behind the goals, low along the sides, with a way in at the western corner and one at the north-east. */
const FENCES = [
  [3.5, [[[1679.6, 3489], [1671.8, 3507.3]], [[1715.6, 3504.4], [1707.8, 3522.8]]]], // 0.7 m outside the court: the goals reach that far back
  [1.1, [[[1679.8, 3488.9], [1712.6, 3503]], [[1674.7, 3508.7], [1707.6, 3522.8]]]],
];

/** Fences of one height, as in FENCES, as a place for placePlay(): its middle and how far it reaches. */
export function fencePlace(x, z, r, [high, lines]) {
  const fence = { colour: '#83898a', high, bays: lines.flatMap(baysOf), leaves: [] };
  return { x, z, r, edge: [], things: [], fence, posts: fenceBars(fence) };
}

/** The yard as places for placePlay(). */
export const toltorpYard = (ctx) => [
  { x: 1738, z: 3522, r: 32, edge: [], things: onGround(ctx, THINGS) },
  { x: 1112, z: 4180, r: 40, edge: [], things: onGround(ctx, PRESCHOOL) },
  ...FENCES.map((f) => fencePlace(1693.7, 3505.9, 26, f)),
];
