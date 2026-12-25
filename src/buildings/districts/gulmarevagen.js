// Slätta Damm on Hisingen: the homes on Gulmårevägen, Tomatvägen, Rödlöksvägen and the north of Solslättsvägen. Low houses with a ridge along the street or one slope, square
// houses of two floors, and flat garages between them; white edges round every roof. Read off the aerial photo and the building survey, docs/reference/slatta-damm.md.
// Assumed, since no photo from the street was found: walls, windows and doors.
import { LAMELLA, PLAIN } from '../styles.js';
import { houseAt, nameLooks, settleHouses } from './settle.js';

const FRAME = '#ecebe5', DOOR = '#6b4d3a', PANEL = '#7a6552', BRICK = '#cdc0a6';
const SOUTH = [0, -1], NORTH = [0, 1], EAST = [1, 0], WEST = [-1, 0];
const steel = { sheet: '#5f6c74' };
const shared = { style: LAMELLA, seed: 6, blind: 1, plain: 1, lights: 0, sober: 1, stack: 0, eaves: 0.3, soffit: FRAME, cap: FRAME, walls: [BRICK], brick: 1 };
const window = (u, w, panes, from, to) => ({ win: panes, u, w, y: [from, to] });
/** The front to the street in `front`, that to the garden opposite it, windows in both sides. */
const fronts = (front, unit, street, garden, side) => ({ unit, white: FRAME, alike: 1, fronts: [
  { to: front, parts: street }, { to: front.map((v) => -v), parts: garden }, { to: [front[1], front[0]], parts: side }, { to: [-front[1], -front[0]], parts: side },
] });

// The outline steps in at the garden, so these fronts are laid out in short pieces: every one has the first window, only the first one the door.
const CELL = 3.8, SIDE = [{ ...window(0.4, 0.9, 1, 1.1, 2.2), once: 1 }];
const STREET = [window(0.35, 1.6, 2, 0.95, 2.2), { door: DOOR, u: 2.5, w: 0.95, over: 1, once: 1 }], GARDEN = [window(0.6, 2.4, 3, 0.5, 2.25)];
// One floor, 11 m by 11 or 12.
const lowHome = (front) => ({ ...shared, roof: 'gabled', pitch: 0.3, ridge: EAST, tip: FRAME, crossSheet: '#dfe3e0', terrace: fronts(front, CELL, STREET, GARDEN, SIDE) });
// One slope of sheet that rises from the street in the south to the garden, 10.3 m wide; behind it a narrower part along one side.
const slope = (side) => ({ ...shared, roof: 'skillion', pitch: 0.09, ridge: EAST, falls: [-1640, 2400], ...steel, terrace: fronts(SOUTH, CELL, STREET, GARDEN, side) });
// Two floors, 9 m along the street and 10 deep, the ridge along the street. The garden side steps in here too.
const HIGH_STREET = [{ door: DOOR, u: 0.9, w: 0.86, over: 1 }, window(2.7, 0.9, 1, 1.2, 2.2), window(4.9, 2, 2, 0.9, 2.2),
  { board: PANEL, raised: 1, u: 0.55, w: 6.7, y: [3.5, 5.1] }, window(0.8, 1.7, 2, 3.7, 4.9), window(3.25, 1.1, 1, 3.7, 4.9), window(5.1, 1.7, 2, 3.7, 4.9)];
const HIGH_GARDEN = [window(0.7, 2.2, 3, 0.5, 2.25), { board: PANEL, raised: 1, u: 0.3, w: 3.3, y: [3.5, 5.1] }, window(0.9, 1.9, 2, 3.7, 4.9)];
const once = (parts) => parts.map((p) => ({ ...p, once: 1 }));
const high = (front, terrace, more) => ({ ...shared, roof: 'gabled', pitch: 0.2, ridge: [Math.abs(front[1]), Math.abs(front[0])], tip: FRAME, ...more, terrace });
const highHome = (front, more) => high(front, fronts(front, 3.9, once(HIGH_STREET), HIGH_GARDEN, once([window(3.2, 0.9, 1, 3.8, 4.8)])), more);
const pair = high(NORTH, { ...fronts(NORTH, 8.1, HIGH_STREET, [...HIGH_GARDEN, ...HIGH_GARDEN.map((p) => ({ ...p, u: p.u + 4 }))], [window(3.2, 0.9, 1, 3.8, 4.8)]), alike: 0 }); // two homes under one roof
const flat = { style: PLAIN, plain: 1, walls: ['#bfb7a4'], roof: 'flat', noPlant: 1 }, garage = (front) => ({ ...flat, gates: front });

// The middle of each house, x east and z south in metres.
const GARDEN_NORTH = [[-1501, -2537], [-1488, -2536], [-1475, -2535], [-1448, -2539], [-1435.4, -2541.5], [-1422.4, -2544.4]], GARDEN_SOUTH = [[-1505, -2512], [-1491, -2511], [-1478, -2510], [-1440, -2516], [-1426, -2519], [-1414, -2521]];
const HOUSES = [
  ...GARDEN_NORTH.map((p) => [...p, lowHome(SOUTH)]),
  ...GARDEN_SOUTH.map((p) => [...p, lowHome(NORTH)]),
  [-1459, -2510, pair],
  ...[[-1686, -2534], [-1674, -2532], [-1662, -2528], [-1651, -2525], [-1639, -2522], [-1583, -2513]].map((p) => [...p, slope(SIDE), 32, 1]),
  [-1595, -2515, slope([]), 32, 1], // a garage on either side
  ...[[-1627, -2519], [-1611, -2517]].map((p) => [...p, highHome(SOUTH)]),
  ...[[-1562, -2537], [-1563, -2524], [-1564, -2512], [-1562, -2499]].map((p) => [...p, highHome(EAST, steel)]),
  ...[[-1530, -2535], [-1532, -2519], [-1532, -2508], [-1536, -2497]].map((p) => [...p, highHome(WEST)]),
  // North of them, beyond the edge of the map.
  ...[[-1617.5, -2588.4], [-1619.3, -2577.7], [-1621.3, -2566.8], [-1623, -2555.9], [-1625, -2545.1], [-1479.7, -2593.7], [-1478.3, -2582.7], [-1476.7, -2568.9], [-1475.5, -2558.1]].map((p) => [...p, highHome(EAST)]),
  ...[[-1559.1, -2575.9], [-1559.9, -2562.8], [-1560.8, -2550.1]].map((p) => [...p, highHome(EAST, steel)]),
  ...[[-1596, -2584.9], [-1597.8, -2574.2], [-1599.7, -2563.3], [-1601.5, -2552.3], [-1603.3, -2541.3], [-1527.4, -2578.8], [-1528.2, -2567.8], [-1528.9, -2556.7], [-1529.8, -2545.9],
    [-1456.9, -2596.2], [-1455.7, -2585.3], [-1454, -2571.4], [-1452.8, -2560.6]].map((p) => [...p, highHome(WEST)]),
  ...[[-1628, -2705.3], [-1616.3, -2701.2], [-1604.4, -2698.6], [-1592.2, -2696.6], [-1654, -2614.8], [-1641.8, -2612], [-1629.7, -2609.8], [-1617.7, -2607.9], [-1590.1, -2604.9], [-1578.2, -2603.5],
    [-1566.2, -2602.6], [-1554.3, -2601.4], [-1526.8, -2599.9], [-1515.7, -2599.3], [-1505, -2598.9], [-1482.2, -2614.6], [-1496.1, -2614.4],
    [-1439.5, -2622.8], [-1450.2, -2620.1], [-1460.8, -2617.3]].map((p) => [...p, highHome(NORTH)]),
  ...[[-1644.3, -2646.9], [-1632.7, -2644.3], [-1620.8, -2642.2], [-1609.4, -2640.1], [-1597.6, -2638.8]].map((p) => [...p, highHome(SOUTH)]),
  // Garages beside the houses, their doors to the street.
  ...[[-1562, -2531], [-1563, -2518], [-1565, -2505]].map((p) => [...p, garage(EAST)]),
  ...[[-1495, -2536], [-1482, -2535], [-1509, -2537], [-1516, -2534], [-1603, -2515]].map((p) => [...p, garage(SOUTH)]),
  ...[[-1498, -2512], [-1485, -2512], [-1470, -2510], [-1448, -2512], [-1433, -2517], [-1420, -2520], [-1517, -2516], [-1518, -2502]].map((p) => [...p, garage(NORTH)]),
  // Sheds in the gardens.
  ...[[-1589, -2512], [-1574, -2534], [-1572, -2519], [-1573, -2507], [-1469, -2499], [-1485, -2500], [-1498, -2500], [-1446, -2501], [-1431, -2506], [-1418, -2509], [-1642, -2536], [-1623, -2530], [-1611, -2528], [-1599, -2526], [-1587, -2524]].map((p) => [...p, flat]),
  // The garages and sheds of the homes beyond the edge.
  ...[[-1626.6, -2538.8], [-1619.2, -2583.2], [-1558.4, -2582.3], [-1478.7, -2575.6], [-1620.8, -2572.3], [-1559.3, -2569.3], [-1477.6, -2563.3], [-1622.7, -2561.4], [-1560.4, -2556.4], [-1624.7, -2550.6], [-1561.1, -2543.7]].map((p) => [...p, garage(EAST)]),
  ...[[-1650.4, -2648.6], [-1638.6, -2645.4], [-1626.8, -2642.9], [-1615.3, -2640.9], [-1603.7, -2639.2], [-1415.6, -2545.3], [-1428.9, -2542.3]].map((p) => [...p, garage(SOUTH)]),
  ...[[-1433.5, -2622.8], [-1444.5, -2620.1], [-1455.2, -2617.3], [-1489.2, -2612.9], [-1648.2, -2612.4], [-1636.0, -2609.9], [-1623.8, -2607.9], [-1611.7, -2606.2], [-1596.3, -2605.1], [-1584.1, -2603.5], [-1572.3, -2602.2], [-1560.3, -2600.8]].map((p) => [...p, garage(NORTH)]),
  ...[[-1455.3, -2590.9], [-1596.3, -2579.4], [-1453.7, -2578.5], [-1526.5, -2573.3], [-1598.2, -2568.6], [-1452.4, -2566.1], [-1527.4, -2562.2], [-1599.8, -2557.6], [-1528.2, -2551.1], [-1601.8, -2546.6], [-1528.8, -2540.4]].map((p) => [...p, garage(WEST)]),
  ...[[-1654.2, -2538.2], [-1492.3, -2705.9], [-1505.6, -2696.9], [-1637.6, -2695.2], [-1625.8, -2692.2], [-1501.7, -2674.5], [-1602.3, -2672.1], [-1491.5, -2666.6], [-1464.5, -2664.3], [-1491.1, -2660.9], [-1655.8, -2660.8], [-1498.8, -2651.8],
    [-1431.5, -2613.4], [-1442.2, -2610.2], [-1488.8, -2603.1], [-1381.0, -2599.9], [-1637.9, -2599.4], [-1613.7, -2595.9], [-1378.5, -2591.1], [-1525.4, -2586.6], [-1512.3, -2585.8], [-1584.2, -2584.9], [-1631.3, -2582.9], [-1422.3, -2582.3],
    [-1670.9, -2581.8], [-1442.3, -2579.7], [-1489.5, -2574.2], [-1513.6, -2570.6], [-1442.2, -2567.1], [-1582.5, -2563.7], [-1634.5, -2562.6], [-1575.3, -2559.4], [-1418.4, -2555.6], [-1593.8, -2553.6], [-1699.7, -2553.0], [-1636.5, -2550.3],
    [-1515.3, -2548.6], [-1576.6, -2548.1], [-1584.8, -2541.8]].map((p) => [...p, flat]),
];

const { LOOKS, named } = nameLooks('gulmarevagen', HOUSES);
export { LOOKS };
// On the low homes the ridge runs over the part that is 11 m deep, and a low gable under white sheet over the corner that stands out into the garden, in the words of gables.js.
const RIDGES = [...GARDEN_NORTH.map((p) => [...p, 'V[-6:4.7] R@-3.25:4.3/0.3']), ...GARDEN_SOUTH.map((p) => [...p, 'V[-4.7:5.9] L@-3.3:4.3/0.3'])];
/** Solar panels, in the words of panels.js. */
export const PANELS = [[-1501, -2537, '-5.4:-3.1,-3.8:5.1 -3.1:-1,0.7:5.1 -3.1:-1,-3.8:-0.6'], [-1505, -2512, '-2.9:0.2,-4:4.8 -3.9:-2.9,-1:4.8']];
// Homes whose whole slopes lie under panels in the photo, so the colour that was read off it is theirs, not the tiles': the middle of the house, the middle of each field and its width and length.
const field = (w, d, ...at) => ({ kind: 'solar', w, d, at });
const COVERED = [
  [-1616.3, -2701.2, field(8, 3.4, -1616, -2703, -1616.7, -2698.3)], [-1644.3, -2646.9, field(7, 3.6, -1643.8, -2648.6, -1644.7, -2643.8)], [-1620.8, -2642.2, field(7, 3.6, -1620.6, -2644, -1621.6, -2639.2)],
  [-1597.6, -2638.8, field(7, 3.6, -1597.4, -2640.6, -1597.7, -2635.8)], [-1526.8, -2599.9, field(7, 3.8, -1526.8, -2597.2)], [-1515.7, -2599.3, field(7, 3.8, -1515.7, -2596.6)], [-1496.1, -2614.4, field(7, 3.6, -1496, -2611.8)],
  [-1478.3, -2582.7, field(7, 2.6, -1480.7, -2582.4, -1475.9, -2583)], [-1476.7, -2568.9, field(7, 2.6, -1479.1, -2568.6, -1474.3, -2569.2)], [-1454, -2571.4, field(7, 2.6, -1456.4, -2571.2, -1451.6, -2571.6)],
  [-1597.8, -2574.2, field(6.6, 2.8, -1600.2, -2574.6, -1595.4, -2573.8)], [-1527.4, -2578.8, field(7, 3.4, -1529.8, -2579, -1525, -2578.6)],
];
const TILES = '#b08a78'; // their neighbours'

export function settle(buildings) {
  const placed = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) {
    if (!b.look?.startsWith('gulmarevagen')) continue;
    const ridge = houseAt(RIDGES, b.r[0]), solar = houseAt(PANELS, b.r[0]), covered = houseAt(COVERED, b.r[0]);
    if (ridge) b.gables = ridge[2];
    if (solar) b.solar = solar[2];
    if (covered) { b.tops = [covered[2]]; b.rc = TILES; }
    if (LOOKS[b.look].gates) b.c = 'garage'; // the map does not say what they are
  }
  return placed;
}
