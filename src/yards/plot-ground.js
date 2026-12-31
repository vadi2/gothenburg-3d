// The ground of the allotment plots that have no cottage (allotments.js): dark where a plot is dug over whole, else trodden earth, straw and worn grass,
// fraying out into the lawn. Seen from the air it is what tells an allotment garden from a lawn, so it shows from much further off than the beds.
const CELL = 0.95, OUT = 0.35; // m; how far the ground reaches beyond the plot
/** Linear light. Dug and moist; dug and dry. Straw; trodden earth; sand and chips; worn grass. */
const DUG = [[0.105, 0.068, 0.042], [0.19, 0.125, 0.075]], WORN = [[0.25, 0.205, 0.105], [0.2, 0.15, 0.09], [0.29, 0.235, 0.155], [0.17, 0.165, 0.075]];
const GRASS = [0.135, 0.17, 0.055];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** The points of a plot's ground, row after row (nw + 1 in each of nu + 1 rows); the outer ones are pulled in, each a little differently. */
function net({ x, z, rot, a, b }) {
  const c = Math.cos(rot), s = Math.sin(rot), A = a + OUT, B = b + OUT, nu = Math.ceil((2 * A) / CELL), nw = Math.ceil((2 * B) / CELL), points = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
    const pull = i === 0 || j === 0 || i === nu || j === nw ? 0.55 * hash(x + i, z + j, 1) : 0;
    const u = (-A + (2 * A * i) / nu) * (1 - pull / A), w = (-B + (2 * B * j) / nw) * (1 - pull / B);
    points.push([x + c * u + s * w, z - s * u + c * w]);
  }
  return { nu, nw, points };
}

/** Which points of a plot's ground may be earth: the rest is a lane, a neighbour's land, a tree. */
export const openPoints = (plot, test) => net(plot).points.map(([x, z]) => test(x, z));

/** Generator, pauses often. Returns one geometry for all these plots, relative to (x0, y0, z0). h(x, z): height of the ground; plot.open: from openPoints. */
export function* plotGround(T, plots, h, x0, y0, z0) {
  const at = [], color = [], index = [];
  for (const plot of plots) {
    const { x, z, luck, dug, open, close } = plot, { nu, nw, points } = net(plot), first = at.length / 3, base = dug ? DUG[luck < 0.6 ? 1 : 0] : WORN[Math.floor(luck * 3.999)];
    const isOpen = (i, j) => j >= 0 && j <= nw && open[i * (nw + 1) + j]; // a row too far: undefined
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
      const [px, pz] = points[i * (nw + 1) + j], rim = !isOpen(i - 1, j) || !isOpen(i + 1, j) || !isOpen(i, j - 1) || !isOpen(i, j + 1);
      at.push(px - x0, h(px, pz) - y0 + 0.012, pz - z0);
      const green = rim ? (close ? 0.2 : 0.4) : Math.max(0, (dug ? 0.3 : 0.75) * (hash(x + i, z + j, 2) - (dug ? 0.6 : 0.35))), light = 0.8 + 0.4 * hash(x + i, z + j, 3);
      for (let q = 0; q < 3; q++) color.push((base[q] + (GRASS[q] - base[q]) * green) * light);
      if (isOpen(i, j) && isOpen(i + 1, j) && isOpen(i, j + 1) && isOpen(i + 1, j + 1)) { const n = first + i * (nw + 1) + j; index.push(n, n + 1, n + nw + 2, n, n + nw + 2, n + nw + 1); }
    }
    yield;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('color', new T.Float32BufferAttribute(color, 3)); g.setIndex(index);
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
