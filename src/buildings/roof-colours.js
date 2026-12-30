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

/** Gives every house in the layer 'roofs' its colour (`rc`), and `wall`, a word for that of its walls, if somebody read it (pipeline/wall_colours.py).
 * Call it before settleHeights: what is set by hand goes before it. */
export function colourRoofs(buildings, { roofs }) {
  const found = new Map(roofs.map((r) => [key(r.p[0], r.p[1]), r]));
  let n = 0;
  for (const b of buildings) {
    const [x, y] = middle(b), read = found.get(key(x, y));
    if (read) { b.rc = b.read = read.k; n++; } // `read` stays when somebody sets another colour by hand: outOfShade() is for the photo's alone
    if (read?.w) b.wall = read.w;
  }
  return n;
}

/** The colour of a shed's roof that lay in the shade of the houses round its yard when the photo was taken, as it would be in the sun: up to 1.7 times as bright, but no
 * brighter than 96 of 255, so that a dark roof never passes a paler one, and with less of the blue that the sky gives to shade. From 96 up a colour stays as read.
 * Whether a dark roof lay in the shade or is dark is not known: black felt becomes dark grey. */
export function outOfShade(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), most = Math.max(...c), lit = Math.min(96, 1.7 * most);
  if (most >= lit) return hex;
  const share = (lit / most - 1) / 0.7, warm = c.map((v, i) => v * (1 + [0.12, 0, -0.1][i] * share)), k = lit / Math.max(...warm);
  return `#${warm.map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join('')}`;
}
