// Slätta Damm, beyond the edge of the map (pipeline/beyond_edge.py): the estate north of Gulmårevägen, the long house by the wood west of it and the large flat-roofed building on the other
// side of the main road. Shapes, roof heights and slopes: the city's survey. Roof colours, porches, solar panels: the aerial photo of 2025. docs/reference/slatta-damm.md.
// Assumed, since no photo from the street was found: walls, windows and doors.
import { LAMELLA, PLAIN } from '../styles.js';
import { all, keepDecks, nameLooks, settleHouses } from './settle.js';

const FRAME = '#ecebe5', DOOR = '#5d4a3e', STEEL = '#4f5d67', PORCH = '#74838c', WALL = '#dcd8cc', ROW = '#d5c8ab', PANEL = '#8a8275';
const NORTH = [0.16, 0.99], EAST = [0.99, -0.14], SOUTH = [-0.27, -0.96], WEST = [-0.93, 0.37];
const window = (u, w, panes, from, to) => ({ win: panes, u, w, y: [from, to] }), door = (u) => ({ door: DOOR, u, w: 0.95, over: 1 });
const once = (parts) => parts.map((p) => ({ ...p, once: 1 }));
/** A house with one slope of ribbed sheet that falls towards `low`. */
const sloped = (low, pitch) => ({
  style: LAMELLA, seed: 6, plain: 1, lights: 0, sober: 1, stack: 0, eaves: 0.3, soffit: FRAME, cap: FRAME, walls: [WALL],
  roof: 'lean_to', steep: 1, pitch, ridge: [low[1], -low[0]], falls: low.map((d) => d * 1e5), sheet: STEEL,
});
/** Such a house of homes `units` metres wide, on the street, the garden and the ends. */
const home = (low, pitch, units, front, street, garden, ends, more) => ({
  ...sloped(low, pitch), blind: 1, terrace: { unit: units[0], white: FRAME, fronts: [{ to: front, parts: street }, { to: front.map((d) => -d), unit: units[1], parts: garden },
    ...[1, -1].map((s) => ({ to: [front[1] * s, -front[0] * s], unit: units[2], parts: ends }))] }, ...more,
});

// 14 m along the street and 10 deep: one floor under the low edge with a porch along all of it, two towards the garden.
const slope = (low) => home(low, 0.28, [14, 3.6, 8], low, [{ porch: PORCH, u: 0, w: 14, y: 2.62, deep: 2.2 }, door(6.4), window(1.4, 1.5, 2, 1, 2.15), window(4, 1.3, 1, 1, 2.15), window(8.6, 1.3, 1, 1, 2.15), window(11, 1.5, 2, 1, 2.15)],
  [window(0.5, 2.4, 3, 0.35, 2.25), window(0.8, 1.7, 2, 3.4, 4.6)], once([window(1.6, 1.1, 1, 1, 2.15), window(5.2, 1.1, 1, 1, 2.15)]));
// Two homes of two floors, 8 m each, under a roof that is nearly flat.
const TWO = [door(0.8), window(2.5, 0.9, 1, 1.1, 2.2), window(4.9, 1.9, 2, 0.9, 2.2), { board: PANEL, raised: 1, u: 0.5, w: 6.8, y: [3.4, 5] }, window(0.8, 1.7, 2, 3.6, 4.8), window(3.4, 0.9, 1, 3.6, 4.8), window(5.2, 1.7, 2, 3.6, 4.8)];
const GARDEN = [window(0.7, 2.6, 3, 0.35, 2.25), window(4.6, 1.8, 2, 0.8, 2.25), window(0.9, 1.9, 2, 3.6, 4.8), window(4.6, 1.8, 2, 3.6, 4.8)], ENDS = once([window(4.4, 0.9, 1, 1.1, 2.2), window(4.4, 0.9, 1, 3.7, 4.8)]);
const two = (front, low = EAST, pitch = 0.05) => home(low, pitch, [7.6, 7.6, 7.6], front, TWO, GARDEN, ENDS);
// The row along the main road: two homes of three floors in each house, low towards the road, a balcony towards the garden.
const THREE = [...TWO, window(0.8, 1.7, 2, 6.4, 7.6), window(3.4, 0.9, 1, 6.4, 7.6), window(5.2, 1.7, 2, 6.4, 7.6)];
const THREE_GARDEN = [...GARDEN, { balcony: '#7f91a8', u: 0.4, w: 5.8, y: 2.95, deep: 1.4 }, window(0.9, 1.9, 2, 6.4, 7.6), window(4.6, 1.8, 2, 6.4, 7.6)];
const tall = home([0.98, 0.17], 0.18, [8, 7.2, 8], [0.98, 0.17], THREE, THREE_GARDEN, ENDS, { walls: [ROW] });
// Four square houses with flats round the crossing in the middle.
const flats = (low, front) => ({ ...sloped(low, 0.095), fresh: 1, balcony: { cols: ['#dfdfda'], every: 2, from: 0, to: front } });

const shed = { style: PLAIN, plain: 1, walls: ['#bfb7a4'], roof: 'flat', noPlant: 1, cap: FRAME, rim: 0.12, deck: ['#5b6972'] }, garage = (front) => ({ ...shed, gates: front });
const link = { ...shed, style: LAMELLA, fresh: 1, walls: [ROW], shut: 1 };
const long = { style: LAMELLA, plain: 1, walls: ['#ddd4bc'], roof: 'hipped', tiles: 1, pitch: 0.5, felt: '#cf7a4d', foot: [0.7, '#a39e92'], lights: 0,
  balcony: { cols: ['#dfdfda'], every: 3, from: 0, to: [-0.99, 0.1] } };
const office = { style: LAMELLA, plain: 1, stack: 0, walls: ['#8f7565'], brick: 1, roof: 'flat', cap: '#59656d', deck: ['#54626b'], solar: { at: [
  [-1427.4, -2857.7, -1427.4, -2841.3, 7], [-1408.7, -2850.5, -1389.4, -2850.5, 12], [-1381.5, -2850.1, -1364.7, -2850.1, 12.5], [-1414.5, -2831.9, -1389, -2831.9, 8], [-1420.5, -2834.4, -1420.5, -2814.1, 9.4], [-1383.4, -2834.4, -1383.4, -2812.5, 9.4]] } };

/** One look for all these houses, with the height of their low edge in decimetres. */
const homes = (look, eaves, places) => all(look, places).map((p) => [...p, eaves, 1]);
// The middle of the box round each house, x east and z south in metres.
const HOUSES = [
  ...homes(slope(NORTH), 28, [[-1576.2, -2878.6], [-1556.3, -2874.8]]),
  ...homes(slope(EAST), 28, [[-1558.7, -2852.4], [-1561.8, -2831.9], [-1569.3, -2761.6], [-1571.8, -2740.6]]),
  ...homes(slope(WEST), 28, [[-1623.7, -2775.9], [-1631.2, -2757.7]]),
  ...homes(slope(SOUTH), 28, [[-1637.9, -2734.8], [-1617.8, -2728.2], [-1596.8, -2723.4]]),
  ...homes(two(WEST), 55, [[-1528.2, -2847.6], [-1531.8, -2824.6], [-1534.3, -2800.6], [-1537.7, -2777.3], [-1540.3, -2754.1]]),
  ...homes(two(NORTH, NORTH), 55, [[-1521.0, -2869.2]]), ...homes(two([-0.41, 0.91], NORTH), 55, [[-1505.7, -2711.7]]),
  ...homes(two(SOUTH, NORTH), 55, [[-1539.2, -2732.2], [-1575.8, -2720.5]]), ...homes(two([0.42, -0.91], NORTH), 55, [[-1517.8, -2732.8]]),
  ...homes(two(WEST, [0.88, -0.47], 0.125), 54, [[-1588.7, -2860.8], [-1598.0, -2841.9]]),
  ...homes(flats(NORTH, SOUTH), 55, [[-1603.3, -2819.6], [-1566.5, -2810.2]]),
  ...homes(flats(SOUTH, NORTH), 55, [[-1612.2, -2794.1], [-1570.3, -2784.2]]),
  ...homes(tall, 83, [[-1502.8, -2865.9], [-1497.0, -2847.9], [-1492.2, -2827.3], [-1487.2, -2806.6], [-1486.0, -2783.9], [-1489.7, -2760.3], [-1488.2, -2741.4], [-1478.8, -2723.7]]),
  ...all(link, [[-1500.2, -2858.3], [-1495.5, -2837.3], [-1490.5, -2816.9], [-1485.9, -2795.4], [-1488.8, -2772.2], [-1492.1, -2747.9], [-1476.1, -2715.7]]), ...all({ ...link, walls: [WALL] }, [[-1527.6, -2729.2]]),
  ...all(garage([0, 1]), [[-1566.5, -2875.2], [-1600.3, -2778.2], [-1588.0, -2774.8]]),
  ...all(garage([1, 0]), [[-1558.5, -2863.2], [-1561.2, -2842.4], [-1564.0, -2823.3], [-1570.9, -2771.2], [-1572.8, -2751.6], [-1575.2, -2730.6]]),
  ...all(garage([-1, 0]), [[-1581.5, -2868.7], [-1591.0, -2850.3], [-1599.2, -2832.7], [-1618.7, -2783.3], [-1625.1, -2766.2], [-1632.5, -2746.9], [-1525.2, -2857.7], [-1528.4, -2836.0], [-1531.5, -2812.7], [-1534.8, -2788.9], [-1537.5, -2765.8], [-1540.0, -2743.3]]),
  ...all(garage([0, -1]), [[-1583.8, -2830.2], [-1576.0, -2827.8], [-1627.2, -2732.4], [-1607.0, -2727.0], [-1585.9, -2723.6], [-1882.8, -2811.8]]),
  ...all(shed, [[-1473.5, -2827.2], [-1513.2, -2787.7], [-1513.2, -2783.8], [-1866.8, -2806.3]]),
  ...all(long, [[-1872.2, -2746.8]]),
  ...all(office, [[-1388.1, -2839.8]]),
];

const { LOOKS, named } = nameLooks('solslattNorth', HOUSES);
export { LOOKS };

export function settle(buildings) {
  const placed = settleHouses(buildings, named, LOOKS);
  keepDecks(buildings, LOOKS, /^solslattNorth/);
  for (const b of buildings) {
    const look = LOOKS[b.look];
    if (look?.gates) { b.c = 'garage'; b.g = 1; } // the map does not say what they are; without g no low building gets doors, see isLow() in ../classify.js
    if (look?.steep) b.e = b.h; // the height in the list is that of the eaves
  }
  return placed;
}
