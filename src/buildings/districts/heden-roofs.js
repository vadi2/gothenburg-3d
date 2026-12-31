// Three large roofs round Heden that the map had as one flat sheet each, read off the city's aerial photo of 2025: Ullevi's tennis hall, the cinema by Burgården and the design school's hall.
// How far each stands over the eaves is a guess. The walls stay as they are. docs/reference/centre-from-above.md
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { frame, within } from './inner-roofs.js';
import { houseAt } from './settle.js';

const LOW = 0.7; // pieces of ../roof-works.js begin 0.7 m under the top of the walls
const flat = (x0, x1, z0, z1, skin, walls, more) => ({ at: [x0, z0, x1, z0, x1, z1, x0, z1], skin, walls: LOW + walls, ...more });
const quad = (skin, walls, ...at) => ({ at, skin, walls: LOW + walls });
/** A round piece, as a fan of strips between `n` corners. */
const disc = (skin, walls, x, z, r, n = 20) => Array.from({ length: n / 2 - 1 }, (_, i) => quad(skin, walls, ...[i, i + 1, n - 2 - i, n - 1 - i].flatMap((k) => { const a = (2 * Math.PI * (k + 0.5)) / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; })));

// Three shallow roofs side by side, ridges east and west, each with a pale line along the ridge; small hatches on the middle one.
const TENNIS = [
  flat(792.3, 859.1, 182.5, 213.7, 'gullSlate', 0, { rise: 4.4, ridge: 0.42 }), flat(841.6, 859, 178.1, 182.5, 'gullSlate', 0.1), flat(847.1, 859.3, 213.7, 217.1, 'gullSlate', 0.1),
  flat(792.7, 847.1, 213.7, 230, 'gullSlate', 0, { rise: 2, ridge: 0.46 }), flat(793, 847.4, 230, 267, 'gullSlate', 0, { rise: 4.4, ridge: 0.42 }),
  flat(792.3, 859, 195.45, 195.75, 'light', 4.42), flat(793, 847.4, 245.4, 245.7, 'light', 4.42), ...[820.5, 825.5, 830.5].map((x) => flat(x - 1, x + 1, 220.6, 222.1, 'light', 2.3)),
];
// A lawn that people walk on between fields of brown sedum; at the street a round dark cap with six skylights in a pale rim.
const CINEMA = [
  ...[[1177.6, 483, 1211.5, 478, 1218.4, 513, 1178.2, 523.5], [1178.2, 523.5, 1218.4, 513, 1224, 558, 1180, 562], [1180, 562, 1224, 558, 1227.5, 576, 1180.3, 580.8],
    [1180.3, 580.8, 1220.3, 577.5, 1221, 580.3, 1195, 585], [1180.3, 580.8, 1195, 579.5, 1194.3, 582.3, 1180.7, 585]].map((c) => quad('dryLawn', 0.25, ...c)),
  ...[[1211.5, 478, 1218.2, 477, 1225.2, 510.5, 1218.4, 513], [1218.4, 513, 1228.1, 510, 1232.8, 531.8, 1221.3, 534], [1221.3, 534, 1230, 532.3, 1234.2, 556, 1224, 558], [1224, 558, 1229.2, 557.3, 1233, 574.8, 1227.5, 576],
    [1157.8, 525.9, 1177.2, 523.4, 1179.8, 582, 1157, 583], [1151.8, 528.5, 1157.8, 525.9, 1154, 568.2, 1149.2, 565.3], [1157.8, 525.9, 1157, 583, 1154, 568.2, 1157.4, 554], [1147.7, 531.9, 1151.8, 528.5, 1149.2, 565.3, 1145.7, 561], [1141.7, 550, 1143.6, 538.9, 1147.7, 531.9, 1145.7, 561]].map((c) => quad('sedum', 0.1, ...c)),
  ...disc('stone', 0.35, 1163, 550.4, 12), ...disc('soot', 2.6, 1163, 550.4, 10.5), ...[[1156.6, 548.6], [1163, 547.4], [1169.2, 546.4], [1157.6, 554.6], [1164.2, 553.4], [1170.3, 552.2]].map(([x, z]) => flat(x - 1.2, x + 1.2, z - 0.8, z + 0.8, 'light', 3)),
  quad('light', 2.4, 1185, 571.3, 1191.4, 570.4, 1192, 576, 1185.8, 577), quad('light', 2.4, 1198.2, 569, 1204.6, 567.8, 1205.4, 574.4, 1199, 575.6),
];
// Pale sheet with a low pyramid, a band of roof windows round its foot and a round knob on top.
const hall = frame(414.5, 856.2, 15.8, -12.7), KNOB = [427.4, 855.4];
const HALL = [
  hall.along('deepGlass', 1.1, [0, 20.2], [-17, 0]), hall.along('link', 1.25, [1.1, 19.1], [-15.9, -1.1], { rise: 2.8, hip: 0.44 }),
  ...disc('link', 4.6, ...KNOB, 1.3, 12), ...[[4, 2.6], [9, 3.4], [12.6, 3]].map(([u, v]) => hall.along('dull', 1.2, [u - 0.8, u + 0.8], [v, v + 1.4])),
];

/** [x east, z south of the middle of the box round the house, what is set] */
const ROOFS = [
  [825.8, 222.75, { works: TENNIS, tops: [] }], [1187.95, 531.15, { works: CINEMA, tops: [], rc: '#6f6a52' }], [423.45, 849.95, { works: HALL, tops: [], rs: 'flat', rc: '#c6c7c0' }],
];

// Katrinelundsgymnasiet, Skånegatan 14: light yellow brick, four rows of windows, low dark gables; off a photo from the air in the city museum's report on the event district (2023), page 44.
const brick = (more) => ({ style: LAMELLA, walls: ['#cdb585'], brick: 1, plain: 1, stack: 0, eaves: 0.35, hall: 4, noPlant: 1, ...more });
export const LOOKS = { katSchool: brick({ roof: 'gabled' }), katHall: brick({ roof: 'flat', hall: 3 }) };
/** [x east, y north, look] */
const HOUSES = [[1121, -410, 'katSchool'], [1165, -362, 'katSchool'], [1130, -355, 'katHall']];

/** Returns how many houses were found. */
export function settle(buildings) {
  let n = settlePostwar(buildings, HOUSES);
  for (const b of buildings) {
    const place = houseAt(ROOFS, b.r[0]);
    if (!place) continue;
    Object.assign(b, place[2], { works: within(place[2].works, b.r[0]) });
    n++;
  }
  return n;
}
