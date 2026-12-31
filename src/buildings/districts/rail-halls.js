// Halls that tracks lead into (T10): a gate where each of them meets a wall. The points are from roads.json; tests/depot-gates.mjs keeps the two together. docs/reference/depots.md
import { INDUSTRY } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const CONCRETE = '#c9c8c2', PALE = '#cfc9bb', RED = '#91564f', BLUE = '#4d6577', GREY = '#7d868b';
/** Where tracks meet the walls of each hall, [x east, z south] in metres. */
export const TRACKS = {
  ringon: [[-155.7, -1734.4], [-154.4, -1730.9], [-153, -1727.3], [-151.5, -1723.7], [-149.9, -1719.5], [-143, -1715.5], [-120.3, -1706.8], [-117.5, -1699.8], [-114.8, -1692.9], [149.1, -1856.6], [149.8, -1806.7], [150.9, -1852.1], [152.4, -1848.3], [152.8, -1799], [153.8, -1844.8], [155.2, -1841.2], [157.4, -1835.5], [159.2, -1830.9], [333.4, -1924.3], [336.9, -1915.5], [343, -1899.9], [348.7, -1885.3], [351.1, -1879.3], [353.5, -1873.2]],
  wash: [[1736.1, -1159.5], [1742.2, -1154.4], [1746.6, -1150.7], [1752.5, -1145.7], [1756.9, -1142.1], [1762.9, -1137.1], [1883.7, -1334.7], [1888.3, -1330.9], [1894.2, -1326], [1899.3, -1321.7], [1903.4, -1318.2], [1909.5, -1313.1]],
  long: [[1266.1, -673.9], [1268.3, -669.2], [1271.6, -662.6], [1273.7, -658.1], [1343.7, -698], [1345.9, -693.3]],
  narrow: [[1298, -615.5], [1339.1, -660.5]],
  engines: [[3172.3, -2035.1]], // the track's other end, (3151.9, -2032.3), lies behind the house next door
  backa: [[-404.4, -1607.6], [-342.5, -1649.1], [-334, -1648.1], [-331.2, -1643.9]],
};
const gates = (hall, wall, hex, more) => [{ kind: 'trackGates', tracks: TRACKS[hall], wall, hex, min: 0.5, ...more }];

/** The tram depot on Ringön, two halls of smooth pale slabs (ringon.js). That the gates are blue is a guess. */
export const DEPOT_WALLS = { blind: 1, gable: CONCRETE, art: gates('ringon', CONCRETE, BLUE, { slits: 13 }) };

const shed = (wall, more) => ({ style: INDUSTRY, hall: 1, walls: [wall], roof: 'flat', noPlant: 1, ...more });
/** The arched rooflights of the hall in Olskroken: one every 6 m on a line. */
const ROOFLIGHTS = Array.from({ length: 36 }, (_, i) => {
  const x = 1896.6 + ((1761.8 - 1896.6) * i) / 35, z = -1311.5 + ((-1149.4 - -1311.5) * i) / 35, [ux, uz] = [-0.64, 0.77], [vx, vz] = [0.77, 0.64], a = 1.2, b = 1.9; // half along the line of them, half across it
  return { skin: 'glass', arch: 'light', walls: 0.3, rise: 0.8, at: [[-a, -b], [a, -b], [a, b], [-a, b]].flatMap(([p, q]) => [x + vx * q + ux * p, z + vz * q + uz * p].map((v) => +v.toFixed(1))) };
});
const { LOOKS, named } = nameLooks('railHall', [
  [1810.8, -1236.8, shed(PALE, { cap: PALE, board: 0.4, deck: ['#77736f'], works: ROOFLIGHTS, art: gates('wash', PALE, RED, { w: 4.4, ends: RED }) })], // Olskroken: six tracks run through it
  [1322.8, -692.9, shed('#aeb4b5', { cap: '#5a6469', deck: ['#5c676d'], art: gates('long', '#aeb4b5', GREY, { w: 4.2 }) })], // below Skansen Lejonet
  [1319, -637.5, shed('#a0906f', { brick: 1, cap: '#5a6469', deck: ['#5c676d'], art: gates('narrow', '#a0906f', GREY, { w: 4.2, bricks: 1 }) })],
  [3162.2, -2031.3, shed('#8ea6a6', { cap: '#7f9797', deck: ['#5d6a6a'], art: gates('engines', '#8ea6a6', GREY, { w: 4.4 }) })], // by the engine shed in Gamlestaden
  [-367.2, -1607.8, shed('#a3a7a6', { cap: '#5b6469', deck: ['#5f6a70'], art: gates('backa', '#a3a7a6', GREY) })], // Backaplan: the trams' loop runs through it
]);
export { LOOKS };
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
