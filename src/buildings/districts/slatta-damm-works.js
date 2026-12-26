// The works in the east of Slätta Damm, between Tuvevägen and Kvillebäcken, and two slabs on the south side of its villas. Read off the city's aerial photo of 2025.
// Seen: the parts of each roof, their colours, roof lights, dormers and solar panels. Guessed: walls, how high roof lights and ridges stand. More: docs/reference/slatta-damm.md.
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';

/** What stands on a flat roof, see roof-works.js: corners in metres east and south, the ridge along the first side. */
const part = (skin, at, more) => ({ at, skin, walls: 0.12, ...more });
/** Small roof lights with these middles. */
const domes = (...at) => at.map(([x, z]) => part('light', [x - 0.7, z - 0.5, x + 0.7, z - 0.5, x + 0.7, z + 0.5, x - 0.7, z + 0.5], { walls: 0.35 }));
const works = (deck, list, more) => ({ style: INDUSTRY, hall: 1, walls: ['#c9c5b8'], roof: 'flat', cap: '#5a6064', board: 0.35, deck: [deck], works: list, ...more });

export const LOOKS = {
  // -1250,-2449: brown sheet in the west with a strip of glass, dark roofs along the north, pale ridged sheet in the rest.
  sdPatched: works('#93a19c', [
    part('drab', [-1276.4, -2467.3, -1267.6, -2466.4, -1269.7, -2449.6, -1278.2, -2449.8], { walls: 0.25 }),
    part('green', [-1277.8, -2453.4, -1269.7, -2452.6, -1269.9, -2451.4, -1277.9, -2452], { walls: 0.32 }),
    part('tarred', [-1267.6, -2466.4, -1256.8, -2465.4, -1257, -2459.6, -1267.8, -2458.6], { walls: 0.25 }),
    part('dark', [-1256.8, -2465.6, -1246.6, -2464.6, -1246.9, -2460.2, -1256.8, -2461], { walls: 0.6 }),
    part(['tarred', 'sheet'], [-1267.8, -2458.4, -1238, -2456.8, -1236.4, -2439, -1268.9, -2441.6], { rise: 1.4, ridge: 0.55 }),
    part('tarred', [-1268.9, -2441.4, -1251, -2439.7, -1251.2, -2435.4, -1269.3, -2437], { walls: 0.3 }),
    part(['tarred', 'sheet'], [-1240.6, -2457.4, -1233.1, -2433, -1223.4, -2435.6, -1231.8, -2460], { rise: 1.6 }),
  ]),
  sdGrey: works('#7d8589', domes([-1201.2, -2438.6], [-1191, -2437.1], [-1201.5, -2432.1], [-1191.7, -2430.6], [-1194.2, -2428.3], [-1191.8, -2428.2], [-1202.2, -2425.2], [-1192.2, -2424.6])),
  sdGreyDark: works('#626c74', [
    part('tarred', [-1187, -2421.4, -1163.4, -2419.4, -1162.8, -2413.4, -1187.2, -2415.4], { walls: 0.5 }),
    part('dark', [-1171.8, -2437.4, -1161, -2436.4, -1161.8, -2425.8, -1172.6, -2426.6], { walls: 1.8 }),
  ]),
  sdGreyNorth: works('#737e84', [
    part('dark', [-1182.2, -2472.8, -1172.8, -2472, -1173.8, -2458.4, -1183.4, -2459], { walls: 0.6 }),
    ...domes([-1183.6, -2442.6], [-1181.4, -2442.3], [-1178.6, -2442], [-1176.4, -2441.8]),
  ]),
  sdGreyShort: works('#727e84', [part('sheet', [-1153.4, -2432.4, -1153.8, -2422.4, -1150.6, -2422.2, -1150.2, -2432.2], { walls: 0.5, rise: 0.6 })]),
  sdGreyLong: works('#82878a', [
    part('green', [-1135.2, -2443, -1136.6, -2419.2, -1132.6, -2419, -1131, -2442.8], { walls: 0.5, rise: 0.9 }),
    part('pale', [-1143.4, -2417.6, -1127.4, -2416.2, -1127, -2410, -1143.6, -2411.4], { walls: 3.2 }), // its shadow falls 6 m across the roof behind it
  ]),
  // -1107,-2429: tarred in the north with a row of roof lights, a brown ridge in the south-west, a hipped blue-grey one in the east, and a low flat piece between them and the street.
  sdMixed: works('#8a8d8b', [
    part('dark', [-1115.2, -2450.4, -1096.4, -2448.7, -1097, -2443.4, -1114.8, -2445], { walls: 0.25 }),
    part('dark', [-1114.7, -2440.2, -1097.4, -2438.6, -1097.6, -2436.4, -1114.9, -2438], { walls: 0.2 }),
    ...domes([-1113.5, -2439.1], [-1110, -2438.8], [-1106.3, -2438.4], [-1102.6, -2438.1], [-1099.3, -2437.8]),
    part('brown', [-1118.6, -2408.8, -1116.5, -2432, -1107.6, -2431.2, -1109.6, -2408], { walls: 0.25, rise: 1.3 }),
    part('dark', [-1108.6, -2415.6, -1107, -2435.2, -1098, -2434.4, -1099.7, -2414.8], { walls: 0.3, rise: 1.4, hip: 0.2 }),
    ...domes([-1099.4, -2428], [-1099.8, -2424], [-1100.1, -2420], [-1100.4, -2416.5]).map((q) => ({ ...q, walls: 0.9 })), // on the foot of the slope
  ]),
  // The filling station: white flat roofs, the north-eastern one a step higher; the shop looks east. Walls and windows are a guess.
  sdStation: {
    style: INDUSTRY, blind: 1, walls: ['#d6d5ce'], gable: '#d6d5ce', roof: 'flat', cap: '#c9c8c2', board: 0.4, deck: ['#dfe1de'], shop: { to: [[0.96, -0.27]], every: 40, min: 6, h: 2.9, canopy: '#a9adac', portal: '#8f9692' },
    works: [part('pale', [-2446.2, -2430.9, -2436.6, -2428.3, -2437.7, -2423.9, -2447.4, -2426.6], { walls: 1.1 })],
  },
  sdNursery: { style: LAMELLA, walls: ['#e2e0d8'], foot: [0.7, '#a39e92'], roof: 'hipped', pitch: 0.45, tiles: 1, stack: 0 }, // the pre-school at -1986,-2487
  // -1491,-2297: orange tiles, seven dormers under the same tiles to the north. -1445,-2292: three wide ones that nearly fill the slope, and solar panels all along the south.
  sdLoft: { style: LAMELLA, plain: 1, walls: ['#ddd8c6'], foot: [0.7, '#a39e92'], roof: 'gabled', pitch: 0.5, tiles: 1, stack: 0, lights: 0 },
};
LOOKS.sdLofts = { ...LOOKS.sdLoft, balcony: { cols: ['#b5655a'], every: 1, from: 0, min: 20, to: [-0.09, -1], at: [0.08, 0.19, 0.4, 0.54, 0.83, 0.94] } }; // six, red, on the side of the garages

// The rows of garages behind the slabs on Nansensgatan. Seen: the yard is north of them, their nearest street south. Guessed: red and pale boards.
const gates = (wall) => ({ style: PLAIN, plain: 1, walls: [wall], roof: 'gabled', pitch: 0.35, stack: 0, gates: [0.1, 1] });
LOOKS.sdGaragesRed = gates('#8a3128');
LOOKS.sdGaragesPale = gates('#cdbfa4');

const TILE = '#b8694f', SHEET = '#a55f48';
const HOUSES = [
  [-1581.6, -2282, 'sdGaragesRed'], [-1538.7, -2278, 'sdGaragesRed'], [-1493.2, -2273.3, 'sdGaragesPale'],
  [-1250.5, -2448.7, 'sdPatched'], [-1199.6, -2430.5, 'sdGrey'], [-1173.8, -2425.9, 'sdGreyDark'], [-1172, -2454.9, 'sdGreyNorth'], [-1151.3, -2433.6, 'sdGreyShort'], [-1133.8, -2428.7, 'sdGreyLong'], [-1107.5, -2428.8, 'sdMixed'],
  [-2446.3, -2418.2, 'sdStation'], [-1491.2, -2296.7, 'sdLofts'], [-1444.8, -2291.9, 'sdLoft', 0, 0, TILE], [-1986.5, -2487.2, 'sdNursery', 0, 0, TILE], // the photo's colour was that of the panels, and of a shadow
];

const TOPS = [
  [-1491.2, -2296.7, [
    { kind: 'box', col: SHEET, w: 2.3, d: 4, at: [-1507.2, -2300, -1498.3, -2299.3, -1495, -2299, -1491.5, -2298.7, -1486, -2298.2, -1482.6, -2297.9, -1474.1, -2297.1] },
    { kind: 'pane', w: 0.8, d: 1, at: [-1504, -2300, -1501.5, -2299.8, -1489.2, -2298.6, -1480.6, -2297.9, -1476.8, -2297.5,
      -1505.2, -2294.6, -1499.6, -2294.2, -1496, -2293.9, -1492.8, -2293.6, -1490.6, -2293.4, -1486.8, -2293, -1482.6, -2292.7, -1476.4, -2292.1] },
  ]],
  [-1444.8, -2291.9, [
    { kind: 'box', col: SHEET, w: 10, d: 4, at: [-1457.5, -2295.8] }, { kind: 'box', col: SHEET, w: 9.4, d: 4, at: [-1445.6, -2294.9] }, { kind: 'box', col: SHEET, w: 11.6, d: 4, at: [-1433.6, -2294.1] },
    { kind: 'solar', w: 17.6, d: 4, at: [-1454.4, -2289.6] }, { kind: 'solar', w: 17.4, d: 4, at: [-1435.6, -2288] },
  ]],
];

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS);
  for (const b of buildings) if (b.look === 'sdLoft' || b.look === 'sdLofts') { b.tops = houseAt(TOPS, b.r[0])?.[2]; b.panes = ''; } // what the photo shows, nothing left to chance
  return n;
}
