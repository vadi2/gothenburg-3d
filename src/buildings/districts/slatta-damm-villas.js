// Slätta Damm on Hisingen: the villas on Ibsensgatan, Björnsonsgatan, Nansensgatan and round them whose roofs are more than one plain ridge along the house, and
// the solar panels on them. Read one by one off the city's aerial photo of 2025, docs/reference/slatta-damm.md. Villas that are not here have a plain ridge there too.
// Also what colour their walls have, and the four annexes and two outbuildings with a tiled roof (pipeline/slatta-damm-sheds.json); grimmered-annexes.js gives the others a flat one.
import { WOOD } from '../styles.js';
import { PAINT, WHITE } from './grimmered.js';
import { muted } from './grimmered-annexes.js';
import { boxMiddle } from './settle.js';

// What is built onto a house, or stands beside it, and has its roof under tiles: x, z of the middle, the roof, and x, z of the house, unless that has walls of its own (slatta-damm.js). A lean-to falls towards the point `falls`, x east and y north.
// White boards in the paint of the house are an assumption, and so is how steep they are.
const UNDER_TILES = [
  [-1421, -2443, { roof: 'skillion', pitch: 0.3, falls: [-1300, 2443] }, [-1428, -2443]], [-1456, -2392, { roof: 'skillion', pitch: 0.3, falls: [-1600, 2392] }, [-1449, -2389]],
  [-1441, -2316, { roof: 'skillion', pitch: 0.4, falls: [-1441, 2200] }, [-1439, -2321]], [-1831, -2441, { roof: 'gabled', pitch: 0.4 }],
  [-1973, -2518, { roof: 'hipped', pitch: 0.6, felt: '#a5573f' }], [-2010, -2513, { roof: 'pyramidal', pitch: 0.6, felt: '#a5573f' }], // outbuildings of the kindergarten
];

// Light walls, seen from the north at a slant in the photo.
const LIGHT = [
  [-1307, -2344], [-1318, -2305], [-1328, -2347], [-1351, -2348], [-1380, -2469], [-1397, -2353], [-1400, -2318], [-1436, -2357], [-1439, -2321], [-1448, -2420], [-1475, -2359],
  [-1478, -2325], [-1494, -2361], [-1495, -2393], [-1532, -2365], [-1555, -2398], [-1571, -2368], [-1573, -2400], [-1591, -2401], [-1618, -2384], [-1620, -2361], [-1622, -2339],
];
// Not readable there: white is assumed, so that the house and what is built onto it have one colour.
const WITH_ANNEXE = [
  [-1185, -2394], [-1344, -2307], [-1393, -2416], [-1407, -2469], [-1427, -2471], [-1428, -2443], [-1430, -2389], [-1448, -2445], [-1449, -2389], [-1458, -2323], [-1467, -2393],
  [-1469, -2421], [-1486, -2423], [-1492, -2477], [-1518, -2451], [-1593, -2335],
];
const whiteOf = ([x, z]) => WHITE[Math.abs(x + z) % WHITE.length];
const WALLS = [...[...LIGHT, ...WITH_ANNEXE].map((h) => [...h, whiteOf(h)]), [-1535, -2330, PAINT.brown[0]]];

const nameOf = ([x, z]) => `slattaAnnexe${x},${z}`;
export const LOOKS = Object.fromEntries(UNDER_TILES.map((t) => [nameOf(t), { style: WOOD, walls: [t[3] ? muted(whiteOf(t[3])) : WHITE[0]], stack: 0, sober: 1, plain: 1, lights: 0, ...t[2] }]));

// [x, z of the middle of the house in metres, east and south, roof in the words of gables.js, panels in those of panels.js]
const ROOFS = [
  // Ibsensgatan, and Nansensgatan south of it
  [-1294, -2304, 'u@-4.4:3.6 u@5.1:3.6 D@0:6.6'], [-1307, -2344, 'V'], [-1318, -2305, 'D@-0.2:5.2 u@0:3.6'], [-1318, -2377, 'U@-0.4:10'], [-1347, -2379, 'U@0:9.4'],
  [-1351, -2348, '', '-5.3:-0.9,-4.8:-1 1:5.3,-4.8:-1'], [-1376, -2384, 'V[-1.3:5.3] L@0:8'], [-1378, -2350, 'V'], [-1395, -2385, 'V'], [-1414, -2385, 'V'],
  [-1416, -2355, 'UD@0:5.2'], [-1449, -2389, 'V L@0.2:8'], [-1495, -2393, 'u@1.2:3.6'], [-1535, -2330, '', '-4.4:4.4,-3.7:-0.9 -5:-1,0.7:3.7 1:5,0.7:3.7'],
  [-1590, -2369, '', '-5.2:1.2,-4.8:-0.9 3.2:5.2,-4.8:-0.9'], [-1591, -2401, '', '-5.3:-1.5,0.8:4.3 0:5,0.8:4.3 -5.3:5,-4.3:-0.9'],
  [-1620, -2361, '', '0.8:5.9,-4.2:-0.9 -5.9:-3.4,-4.2:-0.9'], [-1622, -2339, '', '-6.6:6.6,-4.5:-0.8'],
  // Björnsonsgatan
  [-1348, -2409, 'V r@0.2:2.4', '-5.2:-1,0.8:4.6 -5.2:-1,-4.8:-1.6'], [-1352, -2466, 'P ~0.3'], [-1363, -2437, 'u@0:3.6'], [-1376, -2412, 'V'], [-1409, -2442, 'u@0.5:2.4'],
  [-1427, -2471, '', '-6.2:1.2,-3.7:-1'], [-1428, -2443, 'u@0:2.4'], [-1448, -2420, 'V L@0:7.5'], [-1448, -2445, 'V'], [-1448, -2474, 'V'], [-1469, -2421, 'V[-2.5:6.3]'],
  [-1469, -2476, 'V'], [-1472, -2448, 'V'], [-1495, -2449, 'u@2.6:3.6'], [-1524, -2427, 'u@0.3:2.4'],
  // Tuvevägen in the east
  [-1150, -2393, 'u@-1.4:4.8'], [-1185, -2394, 'Hip'],
  // The kindergarten on Björlandavägen
  [-1987, -2487, 'Hip'],
  // A chained bungalow on Rödklintsgatan: the whole slope to the drive
  [-1804, -2430, '', '-4.9:-0.3,-4.6:4.6'],
  // The older houses further west
  [-1638, -2488, 'D@4.6:6.2'], [-1663, -2494, 'W'], [-1719, -2539, 'V[1.9:7.1] L@-2:7'], [-1720, -2505, 'V[-4.9:1.4]'], [-1771, -2514, 'V[-6.5:0.2] R@0:7.5'],
  [-1751, -2553, 'V[-3:6.7] L@1:6.8/0.7', '-6.6:-3.2,-2:0.6 -2.7:1.2,-4.1:-1.2'], [-1768, -2552, '', '-4.1:4.1,-3.6:-0.5'], [-1719, -2556, 'V'], // the last two are garages
  [-1888, -2433, 'U@0.1:4.2'], [-1895, -2415, 'U@0.3:4.8'], [-1943, -2393, 'U@-1.4:4.6 d@-4:1.2 d@2.4:1.2'],
];

/** The panels alone, for tests/solar-panels.mjs. */
export const PANELS = ROOFS.filter((r) => r[3]).map(([x, z, , solar]) => [x, z, solar]);

const byPlace = (rows) => new Map(rows.map((r) => [`${r[0]},${r[1]}`, r]));

/** Sets the roofs, their panels and the walls. Runs before grimmered-annexes.js, which gives an annexe the walls of its house. Returns how many houses got a look: only what is in UNDER_TILES does. */
export function settle(buildings) {
  const roofs = byPlace(ROOFS), walls = byPlace(WALLS), tiled = byPlace(UNDER_TILES);
  let found = 0;
  for (const b of buildings) {
    const place = boxMiddle(b.r[0]).map(Math.round).join();
    const [, , gables, solar] = roofs.get(place) ?? [], [, , wall] = walls.get(place) ?? [], annexe = tiled.get(place);
    if (gables) {
      b.gables = gables;
      b.rs = /Hip|P/.test(gables) ? 'hipped' : 'gabled';
    }
    if (solar) b.solar = solar;
    if (wall) b.fc = wall;
    if (annexe) {
      b.look = nameOf(annexe);
      b.rs = LOOKS[b.look].roof;
      found++;
    }
  }
  return found;
}
