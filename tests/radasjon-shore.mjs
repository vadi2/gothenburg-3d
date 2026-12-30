// No browser: the boats in Rådasjön's northern bay lie clear of each other and of the jetties, and the bridge and the boardwalk have a path at both ends.
import { BOARDWALK, BRIDGE, DECKS, MOORED, STANDING, TURNED } from '../src/yards/radasjon-jetties.js';
import * as paths from '../src/yards/far/radasjon-shore.js';
import * as mapped from '../src/yards/far/radasjon-villas.js';

const faults = [], WIDE = 0.4, TIGHT = 0.05; // a boat's width for its length; m that two may share, as read off the photo
/** x, z of the middle, the direction along it, half length, half width. */
const boat = ([x, z, turn, size]) => ({ x, z, u: [Math.sin(turn), Math.cos(turn)], l: size / 2, w: size * WIDE / 2 });
const deck = ([x0, z0, x1, z1, wide]) => { const l = Math.hypot(x1 - x0, z1 - z0); return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, u: [(x1 - x0) / l, (z1 - z0) / l], l: l / 2, w: wide / 2 }; };
/** How far two rectangles reach into each other, in m; below 0: the gap. */
function shared(a, b) {
  const reach = (r, [x, z]) => r.l * Math.abs(r.u[0] * x + r.u[1] * z) + r.w * Math.abs(r.u[0] * z - r.u[1] * x);
  return Math.min(...[a, b].flatMap(({ u }) => [u, [-u[1], u[0]]]).map((axis) => reach(a, axis) + reach(b, axis) - Math.abs((a.x - b.x) * axis[0] + (a.z - b.z) * axis[1])));
}
const boats = [...TURNED, ...STANDING, ...MOORED].map(boat), decks = DECKS.map(deck);
boats.forEach((a, i) => {
  for (const b of boats.slice(i + 1)) if (shared(a, b) > TIGHT) faults.push(`boats at ${a.x},${a.z} and ${b.x},${b.z} share ${shared(a, b).toFixed(2)} m`);
  for (const d of decks) if (shared(a, d) > TIGHT) faults.push(`the boat at ${a.x},${a.z} lies ${shared(a, d).toFixed(2)} m in the jetty at ${d.x.toFixed(1)},${d.z.toFixed(1)}`);
});

// The jetties hang together as in the photo: this many groups. (That each begins on the bank only the game itself can tell: not tested here.)
const BANKS = 8, group = decks.map((_, i) => i), root = (i) => (group[i] === i ? i : root(group[i]));
decks.forEach((a, i) => decks.slice(0, i).forEach((b, j) => { if (shared(a, b) > 0) group[root(i)] = root(j); }));
const groups = new Set(decks.map((_, i) => root(i)));
if (groups.size !== BANKS) faults.push(`${groups.size} groups of jetties, not ${BANKS}: they begin at ${[...groups].map((i) => DECKS[i].slice(0, 2)).join(' ')}`);

/** From a point to the edge of a ring, 0 inside. */
function away([x, z], ring) {
  let inside = false, least = Infinity;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    least = Math.min(least, Math.hypot(ax + dx * t - x, az + dz * t - z));
    if (az > z !== bz > z && x < ax + dx * (z - az) / dz) inside = !inside;
  });
  return inside ? 0 : least;
}
const ground = [paths, mapped].flatMap((m) => [...(m.GRAVEL ?? []), ...(m.YARDS ?? [])]).map(([ring]) => ring);
for (const [name, line] of Object.entries({ boardwalk: BOARDWALK, bridge: BRIDGE })) for (const end of [line[0], line.at(-1)]) {
  const gap = Math.min(...ground.map((ring) => away(end, ring)));
  if (gap > 0.5) faults.push(`the ${name} ends at ${end}, ${gap.toFixed(1)} m from the next path`);
}
for (const f of faults) console.error('FAIL', f);
console.log(`${faults.length ? 'FAIL' : 'ok'}   ${boats.length} boats, ${decks.length} decks, a boardwalk and a bridge: ${faults.length} faults`);
process.exit(faults.length ? 1 : 0);
