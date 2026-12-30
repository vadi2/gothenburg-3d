// Railings and kerbs between two decks that lie equally high. The edge of a deck is cut where another one runs over it (clear-rails.js). What was left over between two such cuts stood alone in the middle of the roadway, a
// panel or two long, with nothing to fall into on either side. Only where a whole run is seen does that show: a railing that goes on along a real edge keeps every panel.

const JOINT = 0.5;            // m between the ends of two panels of one run
const FAR = 2, BESIDE = [0.6, 1.2, FAR]; // m to each side
const STEP = 0.5;             // m that the deck there may lie higher or lower
const SHORTEST = 0.7;         // m: less is a lone post
const LONGEST = 12;           // m: a longer run divides two roadways, or two tracks, on purpose

/** Is there really a deck where deckAt found one? Past the end of a stretch it also takes the gap beside it for one. */
const covers = ({ cap, off, piece }) => !cap || Math.sqrt(off) < piece.d.hw;

/** Is the ground beside the panel from a to b, both [x, y, z], a deck about as high, on both sides and all along it? */
function between({ a, b }, deckAt) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  if (l < 0.01) return true; // too short to have sides
  const nx = (b[2] - a[2]) / l, nz = (a[0] - b[0]) / l;
  return [0.15, 0.5, 0.85].every((t) => {
    const [x, y, z] = a.map((v, i) => v + (b[i] - v) * t);
    return [1, -1].every((side) => BESIDE.every((w) => {
      const on = deckAt(x + nx * w * side, z + nz * w * side, y + STEP);
      return !!on && Math.abs(on.y - y) < STEP && (w < FAR || covers(on)); // the joint between the two may be in between
    }));
  });
}

/** Of the panels { a, b, fixed }, those of short runs that divide nothing. deckAt: from plan.js. fixed: closes a gap in the asphalt, so it stays, and what is joined to it. */
export function loosePanels(panels, deckAt) {
  const run = panels.map((_, i) => i), first = (i) => { while (run[i] !== i) i = run[i] = run[run[i]]; return i; };
  const ends = new Map(), cell = (x, z) => Math.floor(x / JOINT) * 1e6 + Math.floor(z / JOINT);
  panels.forEach((p, i) => {
    for (const [x, y, z] of [p.a, p.b]) {
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const [j, q] of ends.get(cell(x, z) + dx * 1e6 + dz) ?? []) {
        if (Math.hypot(q[0] - x, q[2] - z) < JOINT && Math.abs(q[1] - y) < STEP) run[first(j)] = first(i);
      }
      const key = cell(x, z);
      if (!ends.has(key)) ends.set(key, []);
      ends.get(key).push([i, [x, y, z]]);
    }
  });
  const length = new Map(), kept = new Set();
  panels.forEach(({ a, b, fixed }, i) => { const r = first(i); length.set(r, (length.get(r) ?? 0) + Math.hypot(b[0] - a[0], b[2] - a[2])); if (fixed) kept.add(r); });
  panels.forEach((p, i) => { const r = first(i); if (length.get(r) > LONGEST || (length.get(r) > SHORTEST && !between(p, deckAt))) kept.add(r); });
  return new Set(panels.filter((_, i) => !kept.has(first(i))));
}
