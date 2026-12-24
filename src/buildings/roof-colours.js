// The colour of each roof as read off the city's aerial photo by pipeline/roof_colours.py. It is a layer of its own, found by the middle
// of the house, so that a change to the houses never touches it; a house that is new since keeps the colour the map gives it, if any.
const key = (x, y) => x * 65536 + y;

/** Whole metres of the middle of the box round a house: must match middle_m in roof_colours.py. */
export function middle(b) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const r = b.r[0];
  for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
  return [Math.floor((x0 + x1) / 20), Math.floor((y0 + y1) / 20)];
}

/** Gives every house in the layer 'roofs' its colour (`rc`). Call it before settleHeights: what is set by hand goes before it. */
export function colourRoofs(buildings, { roofs }) {
  const found = new Map(roofs.map(({ p, k }) => [key(p[0], p[1]), k]));
  let n = 0;
  for (const b of buildings) {
    const [x, y] = middle(b), col = found.get(key(x, y));
    if (col) { b.rc = col; n++; }
  }
  return n;
}
