// The ground of the allotment plots that have no cottage (allotments.js): dark where a plot is dug over whole, else trodden earth, straw and worn grass,
// fraying out into the lawn. Seen from the air it is what tells an allotment garden from a lawn, so it shows from much further off than the beds.
const CELL = 0.95, OUT = 0.35; // m; how far the ground reaches beyond the plot
/** Linear light. Dug and moist; dug and dry; straw; trodden earth; sand and chips. */
const DUG = [[0.105, 0.068, 0.042], [0.19, 0.125, 0.075]], WORN = [[0.25, 0.205, 0.105], [0.2, 0.15, 0.09], [0.29, 0.235, 0.155], [0.17, 0.165, 0.075]];
const GRASS = [0.135, 0.17, 0.055];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

/** One mesh for the plots of an area around (x0, y0, z0); h(x, z): height of the ground. */
export function plotGround(T, plots, h, x0, y0, z0) {
  const at = [], color = [], index = [];
  for (const { x, z, rot, a, b, luck, dug } of plots) {
    const c = Math.cos(rot), s = Math.sin(rot), A = a + OUT, B = b + OUT, nu = Math.ceil((2 * A) / CELL), nw = Math.ceil((2 * B) / CELL), first = at.length / 3, base = dug ? DUG[luck < 0.6 ? 1 : 0] : WORN[Math.floor(luck * 3.999)];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nw; j++) {
      const rim = i === 0 || j === 0 || i === nu || j === nw, k = hash(x + i, z + j, 1), pull = rim ? 0.55 * k : 0;
      const u = (-A + (2 * A * i) / nu) * (1 - pull / A), w = (-B + (2 * B * j) / nw) * (1 - pull / B), px = x + c * u + s * w, pz = z - s * u + c * w;
      at.push(px - x0, h(px, pz) - y0 + 0.012, pz - z0);
      const green = rim ? 0.75 : Math.max(0, (dug ? 0.3 : 0.75) * (hash(x + i, z + j, 2) - (dug ? 0.6 : 0.35))), light = 0.8 + 0.4 * hash(x + i, z + j, 3);
      for (let q = 0; q < 3; q++) color.push((base[q] + (GRASS[q] - base[q]) * green) * light);
      if (i < nu && j < nw) { const n = first + i * (nw + 1) + j; index.push(n, n + 1, n + nw + 2, n, n + nw + 2, n + nw + 1); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('color', new T.Float32BufferAttribute(color, 3)); g.setIndex(index);
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
