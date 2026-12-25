// Slätta Damm on Hisingen: the villas on Ibsensgatan, Björnsonsgatan, Nansensgatan and round them whose roofs are more than one plain ridge along the house, and
// the solar panels on them. Read one by one off the city's aerial photo of 2025, docs/reference/slatta-damm.md. Villas that are not here have a plain ridge there too.
import { boxMiddle } from './settle.js';

export const LOOKS = {}; // only roofs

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
  // The older houses further west
  [-1638, -2488, 'D@4.6:6.2'], [-1663, -2494, 'W'], [-1719, -2539, 'V[1.9:7.1] L@-2:7'], [-1720, -2505, 'V[-4.9:1.4]'], [-1771, -2514, 'V[-6.5:0.2] R@0:7.5'],
  [-1888, -2433, 'U@0.1:4.2'], [-1895, -2415, 'U@0.3:4.8'], [-1943, -2393, 'U@-1.4:4.6 d@-4:1.2 d@2.4:1.2'],
];

/** Sets the roofs and their panels. Returns 0: no house gets a look here. */
export function settle(buildings) {
  const roofs = new Map(ROOFS.map((r) => [`${r[0]},${r[1]}`, r]));
  for (const b of buildings) {
    const [, , gables, solar] = roofs.get(boxMiddle(b.r[0]).map(Math.round).join()) ?? [];
    if (gables) {
      b.gables = gables;
      b.rs = /Hip|P/.test(gables) ? 'hipped' : 'gabled';
    }
    if (solar) b.solar = solar;
  }
  return 0;
}
