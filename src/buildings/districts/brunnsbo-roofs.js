// Villas in the hills of Brunnsbo, x 470 to 890, z -2525 to -2180, whose roofs are not one plain ridge along the house, read by eye off the city's aerial photo of 2025, one by one (T72).
// The map gives none of them a shape. The others there without one have the plain ridge they get anyway, or could not be read. docs/reference/brunnsbo.md
import { houseAt } from './settle.js';

export const LOOKS = {}; // only roofs

// [x, z of the middle of the house in metres, east and south, roof in the words of gables.js]
const ROOFS = [
  [522, -2392, 'D@2.1:5'], [530, -2288, 'V L@0:5'], [547, -2266, 'D@2.4:4.5'], [517, -2249, 'P'], [473, -2200, 'U@-1.7:4'], [541, -2181, 'U@-1.6:4'], [565, -2211, 'D@-0.8:3.6'],
  [487, -2421, 'D@2.6:6.5 u@1.7:6'], [550, -2509, 'D@-0.7:6 u@-1.5:5'],
  [664, -2414, 'W'], [682, -2369, 'Hip'], [683, -2313, 'P'], [689, -2341, 'W'], [702, -2439, 'U@-0.4:5'], [712, -2315, 'W'], [716, -2476, 'V[-8:2]'], [719, -2336, 'V'],
  [749, -2337, 'Hip'], [761, -2308, 'V ~0.35'], [767, -2327, 'V ~0.35'], [773, -2345, 'W ~0.35'], [787, -2279, 'I D@4.2:8 u@-0.8:2.2 u@3.8:2.2'],
  [761, -2431, 'U@0:4 D@0:7'], [761, -2486, 'U@5.2:9.8/0.5 D@5.2:9.8/0.5'],
  [845, -2426, 'U@1.4:6 D@0.5:5'], [873, -2485, 'U@3.2:4.5 U@-2.8:4.5'], [882, -2507, 'U@1.6:5.5'],
];
/** A long house with a green roof, pale grey in the layer `roofs`. Greener than the photo's #7b8d79: the game takes a faint green for grey (verdigris() in colours.js). */
const GREEN = [[562, -2237, '#6f9a6a']];

/** Sets the roofs. Returns 0: no house gets a look here. */
export function settle(buildings) {
  for (const b of buildings) {
    if (b.look || Math.abs(b.r[0][0] / 10 - 680) > 230) continue;
    const text = houseAt(ROOFS, b.r[0])?.[2], green = houseAt(GREEN, b.r[0]);
    if (green) b.rc = green[2];
    if (!text) continue;
    b.gables = text;
    b.rs = /Hip|P/.test(text) ? 'hipped' : 'gabled';
  }
  return 0;
}
