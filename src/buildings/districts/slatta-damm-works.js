// The works in the east of Slätta Damm, between Tuvevägen and Kvillebäcken, and two slabs on the south side of its villas. Read off the city's aerial photo of 2025.
// Seen: the parts of each roof, their colours, roof lights, dormers and solar panels. Guessed: walls, how high roof lights and ridges stand. More: docs/reference/slatta-damm.md.
import { INDUSTRY, LAMELLA } from '../styles.js';
import { all, houseAt, keepDecks, settleHouses } from './settle.js';

/** What stands on a flat roof, see roof-works.js: corners in metres east and south, the ridge along the first side. */
const part = (skin, at, more) => ({ at, skin, walls: 0.12, ...more });
/** Small square roof lights, their middles x, z, x, z ... */
const domes = (...at) => at.flatMap((x, i) => i % 2 ? [] : part('light', [x - 0.7, at[i + 1] - 0.5, x + 0.7, at[i + 1] - 0.5, x + 0.7, at[i + 1] + 0.5, x - 0.7, at[i + 1] + 0.5], { walls: 0.35 }));
const works = (deck, list, more) => ({ style: INDUSTRY, hall: 1, walls: ['#c9c5b8'], roof: 'flat', cap: '#5a6064', board: 0.35, deck: [deck], works: list, ...more });

export const LOOKS = {
  // -1250,-2449: brown sheet in the west with a strip of glass, dark roofs along the north, pale ridged sheet in the rest.
  sdPatched: works('#a9b4b0', [
    part('drab', [-1278, -2467.4, -1267.6, -2466.4, -1269.7, -2449.6, -1278.2, -2449.8], { walls: 0.25 }),
    part('green', [-1278.2, -2453.4, -1269.7, -2452.6, -1269.9, -2451.4, -1278.2, -2452], { walls: 0.32 }),
    part('steel', [-1267.6, -2466.4, -1256.8, -2465.4, -1257, -2459.6, -1267.8, -2458.6], { walls: 0.25 }),
    part('slate', [-1256.8, -2465.6, -1246.6, -2464.6, -1246.9, -2460.2, -1256.8, -2461], { walls: 0.6 }),
    part(['sheet', 'pale'], [-1267.8, -2458.4, -1238, -2456.8, -1236.4, -2439, -1269.3, -2441.6], { rise: 1.4, ridge: 0.55 }),
    part('steel', [-1269.4, -2441.4, -1251, -2439.7, -1251.2, -2435.4, -1269.8, -2437], { walls: 0.3 }),
    part(['sheet', 'pale'], [-1240.6, -2457.4, -1234.4, -2433, -1223.4, -2435.6, -1231.8, -2460], { rise: 1.6 }),
  ]),
  sdGrey: works('#7d8589', domes(-1199, -2438.6, -1189.6, -2437.4, -1199.6, -2432.4, -1190, -2430.8, -1192.2, -2428.8, -1200.6, -2425.6, -1190.6, -2424.8)),
  sdGreyDark: works('#626c74', [
    part('sheet', [-1187, -2421.4, -1163.4, -2419.4, -1162.8, -2413.4, -1187.2, -2415.4], { walls: 0.5 }),
    part('slate', [-1171.8, -2437.4, -1161, -2436.4, -1161.8, -2425.8, -1172.6, -2426.6], { walls: 1.8 }),
  ]),
  sdGreyNorth: works('#737e84', [
    part('slate', [-1182.2, -2472.8, -1172.8, -2472, -1173.8, -2458.4, -1183.4, -2459], { walls: 0.6 }),
    ...domes(-1183.6, -2442.6, -1181.4, -2442.3, -1178.6, -2442, -1176.4, -2441.8),
  ]),
  sdGreyShort: works('#727e84', [part('cream', [-1153.4, -2432.4, -1153.8, -2422.4, -1150.6, -2422.2, -1150.2, -2432.2], { walls: 0.5, rise: 0.6 })]),
  sdGreyLong: works('#82878a', [
    part('green', [-1135.2, -2443, -1136.6, -2419.2, -1132.6, -2419, -1131, -2442.8], { walls: 0.5, rise: 0.9 }),
    part('white', [-1143.4, -2417.6, -1127.4, -2416.2, -1127, -2410, -1143.6, -2411.4], { walls: 3.2 }), // its shadow falls 6 m across the roof behind it
  ]),
  // -1491,-2297: orange tiles, seven dormers under the same tiles to the north. -1445,-2292: three wide ones that nearly fill the slope, and solar panels all along the south.
  sdLoft: { style: LAMELLA, plain: 1, walls: ['#ddd8c6'], foot: [0.7, '#a39e92'], roof: 'gabled', pitch: 0.5, tiles: 1, stack: 0, lights: 0 },
};

const HOUSES = [
  [-1250.5, -2448.7, 'sdPatched'], [-1199.6, -2430.5, 'sdGrey'], [-1173.8, -2425.9, 'sdGreyDark'], [-1172, -2454.9, 'sdGreyNorth'], [-1151.3, -2433.6, 'sdGreyShort'], [-1133.8, -2428.7, 'sdGreyLong'],
  ...all('sdLoft', [[-1491.2, -2296.7], [-1444.8, -2291.9]]),
];

const TILE = '#b8694f';
const TOPS = [
  [-1491.2, -2296.7, [
    { kind: 'box', col: TILE, w: 2.3, d: 4, at: [-1507.2, -2300, -1498.3, -2299.3, -1495, -2299, -1491.5, -2298.7, -1486, -2298.2, -1482.6, -2297.9, -1474.1, -2297.1] },
    { kind: 'pane', w: 0.8, d: 1, at: [-1504, -2300, -1501.5, -2299.8, -1489.2, -2298.6, -1480.6, -2297.9, -1476.8, -2297.5,
      -1505.2, -2294.6, -1499.6, -2294.2, -1496, -2293.9, -1492.8, -2293.6, -1490.6, -2293.4, -1486.8, -2293, -1482.6, -2292.7, -1476.4, -2292.1] },
  ]],
  [-1444.8, -2291.9, [
    { kind: 'box', col: TILE, w: 10, d: 4, at: [-1457.5, -2295.8] }, { kind: 'box', col: TILE, w: 9.4, d: 4, at: [-1445.6, -2294.9] }, { kind: 'box', col: TILE, w: 11.6, d: 4, at: [-1433.6, -2294.1] },
    { kind: 'solar', w: 17.6, d: 4, at: [-1454.4, -2289.6] }, { kind: 'solar', w: 17.4, d: 4, at: [-1435.6, -2288] },
  ]],
];

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, /^sd(Patched|Grey)/);
  for (const b of buildings) if (b.look === 'sdLoft') { b.tops = houseAt(TOPS, b.r[0])?.[2]; b.panes = ''; b.rc = TILE; }
  return n;
}
