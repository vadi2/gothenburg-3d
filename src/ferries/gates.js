// When the gates of a ferry are open, and where they and the gangways are drawn.
import { DECK, DOOR, SILL } from './model.js';

const FIRST = 0.8, LAST = 4; // s after it has come alongside, and before it leaves, that the gates are shut
const TAKES = 1.8;           // s they need
const smooth = (k) => k * k * (3 - 2 * k);

/** 0 shut, 1 open: at the end where it lies. */
export const openness = (b) => (b.at === null ? 0 : smooth(Math.min(1, Math.max(0, Math.min((b.since - FIRST) / TAKES, (b.left - LAST) / TAKES)))));
export const LEAVE = LAST + TAKES; // s before departure when they begin to close
export const OPENING = FIRST;

/** Both gangways and all four leaves of ferry i, the n-th that is drawn. berths: see ferry-ride.js. */
export function placeGates(dummy, ramps, leaves, n, b, level, berths, i) {
  const sin = Math.sin(b.heading), cos = Math.cos(b.heading), y = level + DECK, how = openness(b);
  const put = (x, z) => dummy.position.set(b.x + x * cos + z * sin, y, b.z - x * sin + z * cos);
  dummy.rotation.order = 'YXZ';
  for (const end of [0, 1]) {
    const s = end ? 1 : -1, open = b.at === end ? how : 0, berth = open ? berths.find((q) => q.ferry === i && q.end === end) : null;
    // Out over the edge of the pontoon; put away it lies under the deck.
    const long = berth?.long ?? 2, tip = Math.atan2(berth?.rise ?? 0, long);
    put(0, s * (SILL - (1 - open) * (long + 0.3)));
    dummy.position.y += 0.02 - (1 - open) * 0.12;
    dummy.rotation.set(-tip * open, b.heading + (end ? 0 : Math.PI), 0);
    dummy.scale.set(1, 1, Math.hypot(long, berth?.rise ?? 0));
    dummy.updateMatrix(); ramps.setMatrixAt(n * 2 + end, dummy.matrix);
    dummy.scale.set(1, 1, 1);
    for (const side of [0, 1]) { // the leaf at x < 0 opens towards the hall one way, the other one the other way
      const h = side ? -1 : 1;
      put(h * -(DOOR + 0.05), s * (SILL - 0.05));
      dummy.rotation.set(0, b.heading + (side ? Math.PI : 0) + h * s * open * Math.PI / 2, 0);
      dummy.updateMatrix(); leaves.setMatrixAt(n * 4 + end * 2 + side, dummy.matrix);
    }
  }
  dummy.rotation.set(0, 0, 0);
}
