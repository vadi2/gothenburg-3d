// The stores, bicycle sheds and huts between the houses of Frölunda (T57): low, dark and with flat roofs, as they look from above. Their walls are a guess.
import { BUILT as ALTFIOLGATAN } from '../../yards/far/altfiolgatan.js';
import { BUILT as KORNETTGATAN } from '../../yards/far/kornettgatan.js';
import { BUILT as POSITIVGATAN } from '../../yards/far/positivgatan.js';
import { PLAIN } from '../styles.js';
import { boxMiddle } from './settle.js';

const hut = (wall, felt) => ({ style: PLAIN, walls: [].concat(wall), roof: 'flat', felt, cap: felt, rim: 0.08, board: 0.15, noPlant: 1, stack: 0 });
export const LOOKS = { frolundaHut: hut(['#5f4c3e', '#6d5a49', '#57504a'], '#4b555c'), frolundaStore: hut('#8b9190', '#59646d') };

const PLACES = [[ALTFIOLGATAN, 'frolundaHut'], [KORNETTGATAN, 'frolundaStore'], [POSITIVGATAN, 'frolundaStore']];
const HIGHEST = 38; // dm

/** Gives every small house there its look that none of the lists before named. Returns how many. */
export function settle(buildings) {
  let found = 0;
  for (const b of buildings) {
    if (b.look || b.mh || b.h > HIGHEST || (b.c !== 'annexe' && b.c !== 'garage')) continue;
    const [x, z] = boxMiddle(b.r[0]), place = PLACES.find(([boxes]) => boxes.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1));
    if (!place) continue;
    b.look = place[1]; b.rc = LOOKS[place[1]].felt; b.rs = 'flat'; b.hut = 1; found++; // hut: else no doors, isLow() in ../classify.js
  }
  return found;
}
