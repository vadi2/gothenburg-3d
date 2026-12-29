// Krokslätt south of z 2300: tiled roofs as pale and as orange as on the city's aerial photo of 2025. The city's usual tiles are darkened to a deep red, which suits the old town;
// these are mostly concrete tiles of the 1950s and later, from orange over salmon to brown. Which is which: the colour measured on each roof, or that of its table where the photo does not tell. docs/reference/krokslatt-roofs.md.
import { DISTRICTS } from '../../ui/map/districts.js';
import { clay } from '../colours.js';
import { inside } from '../shapes.js';
import { boxMiddle, houseAt } from './settle.js';
import MEASURED from './krokslatt-tile-colours.js';

const RING = DISTRICTS.find(([name]) => name === 'Krokslätt')[1], NORTH = 2300;
const KEPT = [0.7, 1.35]; // of the photo's lightness and colour: compared from straight above with the photo beside it, at 13:00

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    if (!b.rc || b.mh || b.rs === 'flat' || b.r[0][1] > -20000) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (z < NORTH || !inside(RING, x, z)) continue;
    b.rc = houseAt(MEASURED, b.r[0])?.[2] ?? b.rc;
    if (clay(b.rc)) b.clay = KEPT;
  }
  return 0; // counted where they got their look
}
