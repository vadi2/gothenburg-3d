// Roofs between the central station and Gullbergsmotet: the goods shed's six bays, two office houses, the corner house by the motorway, a white tent hall, and the flats along the railway at Friggagatan. Shed, corner house and flats
// are cut into their parts by pipeline/blocks/gullberg_east.py, the tent hall is in pipeline/missing_houses.json. Outlines and heights off the city's base map, roofs off its aerial photo of 2025 (both CC0).
// Guesses: how high the ridges rise and all that stands on the roofs, how high the tent hall is, and all walls: no photo of them was found.
// The shed keeps its ribbed sheet, the corner house its brick; the flats are plainly of after 2000, so they get plain render and no old window surrounds.
import { INDUSTRY } from '../styles.js';
import { flat, houseAt, settleHouses } from './settle.js';

/** Makes fields on a roof with the corners `nw`, `ne`, `sw` (metres, east and south): [u0, v0, u1, v1] as parts of its length from nw to ne and of its width from nw to sw. */
const roof = (nw, ne, sw) => (skin, [u0, v0, u1, v1], more) => ({ at: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].flatMap(([u, v]) => [0, 1].map((i) => nw[i] + (ne[i] - nw[i]) * u + (sw[i] - nw[i]) * v)), skin, ...more });
/** A canopy that hangs from the edge of the roof: its rim and underside, and its top. */
const canopy = (piece, deep) => [{ ...piece, walls: -deep }, { ...piece, walls: 0.05 }];
/** `n` rooflights in a line from `a` to `b`, `up` metres over the flat roof. */
const lights = ([ax, az], [bx, bz], n, up) => {
  const l = Math.hypot(bx - ax, bz - az), x = (bx - ax) / l, z = (bz - az) / l;
  return { at: [ax + z, az - x, ax - z, az + x, bx - z, bz + x, bx + z, bz - x], skin: 'white', walls: up, rows: n, fill: 0.3 };
};

// Three ridges along the shed; its western end was given a new roof below the first of them.
const shed = roof([557.1, -689.4], [854.8, -892.8], [609.5, -612.3]), WEST = 0.215, BAY = 1 / 3;
const SHED = [
  shed(['gullViolet', 'gullPale'], [0, 0, 1, BAY], { rise: 1.5 }), shed(['gullViolet', 'gullPale'], [WEST, BAY, 1, 1], { rise: 1.5, rows: 2 }), shed(['gullBlue', 'gullSlate'], [0, BAY, WEST, 1], { rise: 1.5, rows: 2 }),
  ...[[0, -0.04, 1, 0.002], [0, 0.998, 0.405, 1.035], [0.455, 0.998, 0.835, 1.035]].flatMap((part) => canopy(shed('cream', part), 0.3)), // over the loading platforms
];
const east = roof([874.6, -864.3], [973.7, -932.2], [937.2, -775.6]);
const EAST_HALL = [
  east('gullSlate', [0, 0, 1, BAY], { rise: 1.4 }), east('gullSlate', [0, BAY, 0.88, 2 * BAY], { rise: 1.4 }), east('gullSlate', [0, 2 * BAY, 0.83, 1], { rise: 1.4 }),
  lights([901.7, -863.3], [966.7, -908.3], 9, 1.2), lights([906.7, -834], [942.7, -857.7], 5, 1.2), lights([956.7, -868.3], [982.3, -886], 4, 1.2), lights([921.7, -814.7], [946.7, -831.3], 4, 1.2), lights([970, -847.7], [985.3, -858.3], 3, 1.2),
  ...canopy({ at: [967.8, -796.5, 982.7, -806.8, 996.2, -786.7, 980.9, -776.4], skin: 'cream' }, 0.5), // the roof over the loading bay
  ...[[995.3, -786.9], [988.4, -782.3], [981.4, -777.5]].map(([x, z]) => ({ at: [x - 0.2, z - 0.2, x + 0.2, z - 0.2, x + 0.2, z + 0.2, x - 0.2, z + 0.2], skin: 'zinc', walls: -7 })),
];

// Panels on the office house east of the bridge: the middle of each field, its length and its depth.
const PANELS = [[1250, -1315.2, 13.9, 13], [1262.2, -1324.3, 15.2, 10.2], [1276.5, -1333, 16.4, 12.4], [1284, -1322.4, 16.4, 12.4], [1258, -1303.5, 14.5, 9.6], [1271.2, -1309.8, 13, 6]]
  .map(([x, z, w, d]) => ({ kind: 'solar', at: [x, z], w, d, way: [-0.571, 0.821] }));

const front = roof([690.4, -1108.2], [739.8, -1142], [705.5, -1086.1]);

/** The high slab of a pair: its southern half stands a step up, with the lift on the north side at `lift` of its length. */
const high = (nw, ne, sw, lift) => { const f = roof(nw, ne, sw); return [f('estrid', [0.015, 0.45, 0.985, 0.97], { walls: 1 }), f('zinc', [lift, 0.05, lift + 0.14, 0.4], { walls: 1.9 })]; };
/** The low one: a planted bed over `bed` of its length, and two huts on the terrace. */
const low = (nw, ne, sw, bed, huts) => { const f = roof(nw, ne, sw); return [f('gullBed', [bed[0], 0.12, bed[1], 0.7], { walls: 0.35 }), ...huts.map((u) => f('sheet', [u, 0.15, u + 0.11, 0.6], { walls: 2.3 })), f('estrid', [0.02, 0.82, 0.98, 0.95], { walls: 0.8 })]; };

const PALE = '#aab5b4', FLOOR = '#85868a', SLATE = '#5a6268';
/** [x, z of the middle of the house, what it gets] */
const ROOFS = [
  [732.4, -752.6, { works: SHED, rc: '#75717a' }], [747.9, -684.2, { rc: '#4f565b' }], [882.6, -787.5, { rc: SLATE }], [923.2, -781.7, { rc: SLATE }], [952.2, -740, { rc: '#d4d6d1' }], [1026.8, -838.8, { rc: SLATE }],
  [947.2, -854.1, { works: EAST_HALL, rc: SLATE }],
  [1267.2, -1320.9, { tops: PANELS, rc: '#66727a', works: [{ at: [1264.5, -1318, 1271.5, -1321, 1272, -1316.5, 1265, -1313], skin: 'soot', walls: 0.4 }] }],
  [727.1, -1116.2, { rc: '#62686b', works: [front('glass', [0.01, 0.03, 0.96, 0.17], { walls: 0.3, rise: 1, ridge: 0.9 }), front('glass', [0.25, 0.17, 0.31, 0.97], { walls: 0.3, rise: 0.7 })] }],
  // Friggagatan, from the west: the high slab and the low one
  [1145.2, -389.8, { rc: PALE, works: high([1127, -378.9], [1157, -407.3], [1133.4, -372.2], 0.3) }], [1157, -377.3, { rc: FLOOR, works: low([1138.8, -366.4], [1168.8, -394.8], [1145, -359.7], [0.72, 0.97], [0.2, 0.45]) }],
  [1181, -423.4, { rc: PALE, works: high([1162.7, -412.6], [1192.7, -441], [1169.1, -405.8], 0.48) }], [1192.7, -410.9, { rc: FLOOR, works: low([1174.5, -400.1], [1204.5, -428.4], [1180.8, -393.4], [0.03, 0.3], [0.42, 0.7]) }],
  [1210.6, -451.4, { rc: PALE, works: high([1198.4, -446.3], [1216.4, -463.2], [1204.7, -439.6], 0.7) }], [1222.3, -438.9, { rc: FLOOR, works: low([1210.2, -433.7], [1228.1, -450.6], [1216.4, -427.1], [0.04, 0.4], [0.5]) }],
  [1254.5, -492.9, { rc: PALE, works: high([1234.8, -480.5], [1267.8, -512], [1241.2, -473.8], 0.5) }], [1266.3, -480.4, { rc: FLOOR, works: low([1246.6, -468.1], [1279.6, -499.5], [1253, -461.4], [0.7, 0.97], [0.12, 0.42]) }],
  [1284, -520.9, { rc: PALE, works: high([1273.4, -517.3], [1288.2, -531.3], [1279.8, -510.5], 0.6) }], [1298.9, -511.4, { rc: FLOOR, works: low([1285.2, -504.8], [1306.1, -524.7], [1291.7, -498], [0.65, 0.96], [0.15, 0.4]) }],
];

const hall = (wall, more) => ({ style: INDUSTRY, walls: [wall], hall: 1, noPlant: 1, roof: 'flat', cap: '#c9ccc8', board: 0.15, ...more });
const RIBBED = '#8d9c9f', BRICK = '#8a4a3c';
const flats = (wall) => flat(wall, undefined, { fresh: 1, sober: 2 });
export const LOOKS = {
  gullbergTent: { style: INDUSTRY, blind: 1, gable: '#d9dbd7', walls: ['#d9dbd7'], hall: 1, noPlant: 1, roof: 'round', pitch: 0.4, sheet: '#dfe1dd' },
  gullbergShed: hall(RIBBED), gullbergOffice: flat('#b9b7ae', SLATE, { fresh: 1 }),
  gullbergBrick: hall(BRICK, { brick: 1 }), gullbergCorner: hall(BRICK, { brick: 1, roof: 'hipped', pitch: 0.3, sheet: '#64443f' }),
  gullbergWhite: flats('#d6d4cc'), gullbergGrey: flats('#a9a8a2'), gullbergSand: flats('#c3b08c'), gullbergDeck: flat('#a9a8a2', FLOOR, { fresh: 1 }),
};
const HOUSES = [ // as in settle.js
  [1289.6, -991.8, 'gullbergTent'],
  [747.9, -684.2, 'gullbergOffice'], ...[[732.4, -752.6], [882.6, -787.5], [923.2, -781.7], [952.2, -740], [1026.8, -838.8], [947.2, -854.1]].map((at) => [...at, 'gullbergShed']),
  [1078.6, -1342.2, 'gullbergCorner'], [1032, -1286.1, 'gullbergBrick'],
  // Friggagatan: the high slab and the low one of each pair, then the decks between them
  [1145.2, -389.8, 'gullbergWhite'], [1157, -377.3, 'gullbergGrey'], [1181, -423.4, 'gullbergSand'], [1192.7, -410.9, 'gullbergWhite'], [1210.6, -451.4, 'gullbergGrey'], [1222.3, -438.9, 'gullbergSand'],
  [1254.5, -492.9, 'gullbergWhite'], [1266.3, -480.4, 'gullbergSand'], [1284, -520.9, 'gullbergSand'], [1298.9, -511.4, 'gullbergWhite'],
  ...[[1151.1, -383.4], [1186.8, -417.1], [1216.4, -445.1], [1260.4, -486.7], [1290.0, -514.7]].map((at) => [...at, 'gullbergDeck']),
];

export function settle(buildings) {
  const roofs = [];
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const [x, y] = b.r[0];
    if (x < 5000 || x > 13500 || y < 3000 || y > 14500) continue;
    const found = houseAt(ROOFS, b.r[0]);
    if (found) roofs.push([b, found[2]]);
  }
  const found = settleHouses(buildings, HOUSES, LOOKS); // this first: it sets the colour of a look's roof
  for (const [b, roof] of roofs) Object.assign(b, roof);
  return found;
}
