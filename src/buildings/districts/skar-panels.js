// Solar panels on the villas of Skår north of z 1700, read by eye off the city's aerial photo of 2025, moved back by the lean of the houses in it. See docs/reference/skar-north.md
// [x, z of the middle of the house in metres, east and south, fields in the frame of the house, see ../panels.js]. Dark slopes that may only lie in the shade are left out.
import { houseAt } from './settle.js';

export const PANELS = [
  [2149, 1293, '-4.1:-0.6,-2.8:3.4 1.3:5.2,-2.9:3.4'],
  [2278, 1514, '2:6,0.6:4.2 -6.2:-4,-4.6:-0.4 -6.1:-3.3,0.7:4.6'],
  [2302, 1621, '-5.5:-2,1.6:4.7 -5.5:-2,-2.7:0.3 -5.5:-2,-5.6:-3.8 1.7:5.4,-5.6:4.5'],
  [2361, 1573, '2.9:5,-4.6:4.5 -4.4:2.6,-4.6:-2.4 -4.5:2.6,3.2:4.5'],
  [2370, 1505, '-5.8:5.8,0.7:4.2 -5.8:-2.7,-4.2:-0.7'],
  [2506, 1297, '-6.5:-3.8,-2.2:-1.1 -3.8:-0.1,-4.4:-1.1 1.7:5.9,-3.1:-1.1'],
  [2556, 1024, '4.3:5.6,0.4:4.2 1.1:5.6,-4.8:-0.6 -5.5:-2.5,0.4:4.4 -5.5:-1.3,-4.8:-0.5'],
  [2609, 1402, '-3.4:4.6,-4.2:-1'],
  [2618, 1363, '-5.1:-0.6,-3.6:-0.5'],
  [2638, 1553, '-5.5:4.5,2.2:4.8 -4.9:4.4,-5.2:-2.3 -8.4:-5.2,-2.4:1.9'],
  [2663, 1623, '-4.6:1,-4.9:-1.6 3.6:5.6,-2.2:3 -5.6:-4.4,1.2:3.2 -1.4:2.7,0.8:2'],
];

export const LOOKS = {}; // each house keeps the look that its table gave it

export function settle(buildings) {
  for (const b of buildings) { const house = !b.mh && houseAt(PANELS, b.r[0]); if (house) b.solar = house[2]; }
  return 0; // counted where they got their look
}
