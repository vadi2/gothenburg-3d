// The cottages and sheds of the allotments in the wood north of Grimmered, x -4320 to -3973 and z 2500 to 2770 (pipeline/far/grimmered-allotments.json). Outlines and eaves are the city's survey, the colours of the roofs its aerial photo of 2025.
// That photo shows roofs of felt and sheet, nearly all flat or almost so. What the walls are made of and their paint are a guess: boards, in the usual colours of such cottages.
import { chance } from '../classify.js';
import { signedArea } from '../shapes.js';
import { PLAIN, WOOD } from '../styles.js';
import { boxMiddle, houseAt } from './settle.js';

const PLOTS = [-4320, 2500, -3974, 2770], COTTAGE = 16; // x0, z0, x1, z1, m; m2: what is smaller is a shed
const RIDGED = [[-4137.2, 2541.2], [-4156.1, 2640.8], [-4100.1, 2673.6]]; // the only ones whose photo shows a low ridge; the last one's two halves differ in colour
const PAINTS = ['#8c3a2e', '#7d3b30', '#5f6b52', '#d9d4c4', '#c9b27a', '#6b5a48', '#7f8a8c'], BOARDS = ['#8b8578', '#6f6657', '#7d3b30', '#59604f'];
const cottage = (wall) => ({ style: WOOD, walls: [wall], pitch: 0.25, plain: 1, stack: 0 }), shed = (wall) => ({ style: PLAIN, walls: [wall], roof: 'flat', noPlant: 1 });

export const LOOKS = Object.fromEntries([...PAINTS.map((wall, i) => [`plotCottage${i}`, cottage(wall)]), ...BOARDS.map((wall, i) => [`plotShed${i}`, shed(wall)])]);

/** Looks for all that stands on the plots [x0, z0, x1, z1]; `ridged`: the middles of those with a low ridge. Returns how many it found. */
export function settlePlots(buildings, plots, ridged) {
  let found = 0;
  for (const b of buildings) {
    const [x, z] = boxMiddle(b.r[0]);
    if (b.look || x < plots[0] || x > plots[2] || z < plots[1] || z > plots[3]) continue;
    const large = Math.abs(signedArea(b.r[0])) / 100 >= COTTAGE, list = large ? PAINTS : BOARDS;
    b.c = large ? 'allotment_house' : 'hut';
    b.look = `plot${large ? 'Cottage' : 'Shed'}${Math.floor(chance(b) * list.length)}`;
    b.rs = houseAt(ridged, b.r[0]) ? 'gabled' : 'flat';
    if (!large) b.hut = 1; // a measured height: it would be taken for a house, which gets no shed door, see isLow in classify.js
    found++;
  }
  return found;
}

/** Comes before western-villas.js, which takes what is left for villas. */
export const settle = (buildings) => settlePlots(buildings, PLOTS, RIDGED);
