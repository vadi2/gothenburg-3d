// The football club's house by the training ground in the east of Skår (3665,1085), 2012: three wings under grey sheet, rows of solar cells on their sunny slopes, off the city's aerial photo of 2025,
// moved back by the lean of the house in it. See docs/reference/skar-north.md
import { settleHouses } from './settle.js';
import { MODERN } from '../styles.js';

/** Four corners in metres, east and south, the first two along the lower edge, from left to right as seen from there. */
const FIELDS = [
  [[3648, 1065.4], [3662.8, 1071.8], [3664, 1069.1], [3649.2, 1062.7]], // the northern wing; it begins 3 m further west there, where the game has a hip and not the gable
  [[3672.3, 1076.4], [3677.3, 1078.6], [3678.7, 1075.5], [3673.6, 1073.3]],
  [[3655.3, 1083.8], [3662.4, 1079.3], [3661.1, 1077.2], [3654, 1081.7]], // the one across
  [[3647.3, 1085.5], [3650.2, 1099], [3653.7, 1099], [3651.4, 1086.5]], [[3658.2, 1099], [3656.3, 1088.5], [3652.8, 1087], [3654.7, 1099]], // the southern one, both sides
  [[3650.6, 1101], [3650.6, 1109], [3654, 1109], [3653.8, 1101]], [[3658.6, 1109], [3658.4, 1101], [3655, 1101], [3655.1, 1109]],
];
const cells = FIELDS.map((at) => ({ at, rows: 2, cols: Math.round(Math.hypot(at[1][0] - at[0][0], at[1][1] - at[0][1]) / 1.05), fill: [0.97, 0.97] }));

export const LOOKS = { skarClub: { style: MODERN, walls: ['#d9d8d2'], roof: 'hipped', pitch: 0.5, sheet: '#5f6b72', plain: 1, cells } };

export const settle = (buildings) => settleHouses(buildings, [[3665, 1085, 'skarClub']], LOOKS);
