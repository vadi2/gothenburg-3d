// How much of the sky the houses hide from the ground between them, and on which side, for a grid over the whole city: made once while loading, in
// worker-open-sky.js, and used by features/sky-open.js. No three.js and no browser in here, so that a test can run it in node.
export const CELL = 5;       // m
export const TOP_STEP = 0.5; // m per step of the roofs' height
export const GROUND_STEP = 0.6, GROUND_BASE = -20; // m, heights above the sea
export const GROUND_CELL = 16;      // m between two known heights of the ground
const AWAY = [1, 2, 3, 5, 9]; // cells, at which to look for roofs
const WAYS = 12;            // ways to look, all around
const BLOCK = 16;            // cells: where there is no house in the blocks around, nothing has to be worked out
export const SIDE = 380;     // per unit of the mean way to where the sky is hidden: at most 1 / pi, half of all ways
const INDOORS = 3;           // cells from the outer walls inwards that get the light of the street; further in all stays as it was

/** The grid for houses within [minx, minz, maxx, maxz] (m), with room around it to look from and to look at. */
export function gridOf([minx, minz, maxx, maxz]) {
  const edge = (2 * AWAY.at(-1) + 3) * CELL, x0 = Math.floor((minx - edge) / CELL) * CELL, z0 = Math.floor((minz - edge) / CELL) * CELL;
  const w = 2 * Math.ceil((maxx + edge - x0) / CELL / 2), h = 2 * Math.ceil((maxz + edge - z0) / CELL / 2); // even, for the coarse part below
  return { x0, z0, w, h, gw: Math.ceil(w * CELL / GROUND_CELL) + 2, gh: Math.ceil(h * CELL / GROUND_CELL) + 2 };
}

/**
 * grid: from gridOf(). houses: [{ rings: [[x, z, ...]], height }] in m. ground: heights at the gw x gh corners of the coarse grid.
 * Returns RGBA, w x 1.5 h. The first h rows, a pixel per cell: the part of the sky that is hidden; the way to where it is hidden, east and south,
 * 128 for as much on both sides; 255. Below them on the left, a pixel for 2 x 2 cells: height of the roofs that hide it,
 * above the ground there (TOP_STEP); height of the ground above the sea (GROUND_STEP, GROUND_BASE).
 */
export function openSky({ x0, z0, w, h, gw }, houses, ground) {
  const bw = Math.ceil(w / BLOCK), bh = Math.ceil(h / BLOCK), top = new Float32Array(w * h), busy = new Uint8Array(bw * bh);
  for (const { rings, height } of houses) fill(rings, height);

  const level = new Float32Array(w * h), ratio = CELL / GROUND_CELL;
  for (let j = 0, i = 0; j < h; j++) {
    const v = (j + 0.5) * ratio, b = Math.floor(v), q = v - b;
    for (let k = 0; k < w; k++, i++) {
      const u = (k + 0.5) * ratio, a = Math.floor(u), p = u - a, n = b * gw + a;
      level[i] = (ground[n] * (1 - p) + ground[n + 1] * p) * (1 - q) + (ground[n + gw] * (1 - p) + ground[n + gw + 1] * p) * q;
    }
  }

  // For each way, and in it each distance of AWAY: the offset in the list of cells, and 1 / the distance in m.
  const ways = Array.from({ length: WAYS }, (_, n) => [Math.cos(n * 2 * Math.PI / WAYS), Math.sin(n * 2 * Math.PI / WAYS)]);
  const steps = new Int32Array(WAYS * AWAY.length), near = new Float32Array(steps.length);
  ways.forEach(([a, b], n) => AWAY.forEach((d, m) => {
    const x = Math.round(a * d), z = Math.round(b * d);
    steps[n * AWAY.length + m] = z * w + x; near[n * AWAY.length + m] = 1 / (Math.hypot(x, z) * CELL);
  }));
  const roof = new Float32Array(w * h), out = new Uint8Array(w * h * 6), reach = AWAY.at(-1) + 1;
  for (let o = 0; o < w * h * 4; o += 4) { out[o + 1] = out[o + 2] = 128; out[o + 3] = 255; }
  for (let v = 0; v < bh; v++) for (let u = 0; u < bw; u++) {
    if (!housesNear(u, v)) continue;
    const j1 = Math.min(h - reach, (v + 1) * BLOCK), k0 = Math.max(reach, u * BLOCK), k1 = Math.min(w - reach, (u + 1) * BLOCK);
    for (let j = Math.max(reach, v * BLOCK); j < j1; j++) for (let k = k0; k < k1; k++) look(j * w + k);
  }
  spread();
  for (let j = 0; j < h; j += 2) for (let k = 0; k < w; k += 2) {
    const i = j * w + k, o = (h + j / 2) * w * 4 + k * 2;
    out[o] = byte((roof[i] + roof[i + 1] + roof[i + w] + roof[i + w + 1]) / 4 / TOP_STEP);
    out[o + 1] = byte((level[i + w + 1] - GROUND_BASE) / GROUND_STEP); out[o + 3] = 255;
  }
  return out;

  function look(i) {
    if (top[i]) return;
    let hidden = 0, roofs = 0, east = 0, south = 0;
    for (let n = 0, m = 0; n < WAYS; n++) {
      let steepest = 0, high = 0;
      for (const last = m + AWAY.length; m < last; m++) {
        const q = i + steps[m], t = top[q];
        if (!t) continue;
        const over = t + level[q] - level[i], steep = over * near[m];
        if (steep > steepest) { steepest = steep; high = over; }
      }
      const part = steepest * steepest / (1 + steepest * steepest); // of the light from an even sky in this direction
      hidden += part; roofs += part * high; east += part * ways[n][0]; south += part * ways[n][1];
    }
    if (!hidden) return;
    const o = i * 4;
    out[o] = byte(255 * hidden / WAYS); out[o + 1] = byte(128 + SIDE * east / WAYS); out[o + 2] = byte(128 + SIDE * south / WAYS);
    roof[i] = roofs / hidden;
  }

  function housesNear(a, b) {
    for (let v = Math.max(0, b - 1); v <= Math.min(bh - 1, b + 1); v++) for (let u = Math.max(0, a - 1); u <= Math.min(bw - 1, a + 1); u++) if (busy[v * bw + u]) return true;
    return false;
  }

  /** Even-odd, by the middle of each cell. */
  function fill(rings, height) {
    let from = Infinity, to = -Infinity;
    for (const r of rings) for (let i = 1; i < r.length; i += 2) { from = Math.min(from, r[i]); to = Math.max(to, r[i]); }
    const first = Math.max(0, Math.ceil((from - z0) / CELL - 0.5)), last = Math.min(h - 1, Math.floor((to - z0) / CELL - 0.5)), cuts = [];
    for (let j = first; j <= last; j++) {
      const z = z0 + (j + 0.5) * CELL;
      cuts.length = 0;
      for (const r of rings) for (let i = 0, p = r.length - 2; i < r.length; p = i, i += 2) {
        if ((r[i + 1] > z) !== (r[p + 1] > z)) cuts.push(r[i] + (z - r[i + 1]) / (r[p + 1] - r[i + 1]) * (r[p] - r[i]));
      }
      cuts.sort((a, b) => a - b);
      for (let c = 0; c + 1 < cuts.length; c += 2) {
        const a = Math.max(0, Math.ceil((cuts[c] - x0) / CELL - 0.5)), b = Math.min(w - 1, Math.floor((cuts[c + 1] - x0) / CELL - 0.5));
        for (let k = a; k <= b; k++) { top[j * w + k] = Math.max(top[j * w + k], height); busy[Math.floor(j / BLOCK) * bw + Math.floor(k / BLOCK)] = 1; }
      }
    }
  }

  /** From outside into the houses: a wall stands somewhere in its cell, and a look-up mixes four of them. */
  function spread() {
    let edge = [];
    const known = new Uint8Array(w * h);
    for (let i = 0; i < top.length; i++) if (top[i]) edge.push(i); else known[i] = 1;
    for (let round = 0; round < INDOORS && edge.length; round++) {
      const left = [], done = [];
      for (const i of edge) {
        let n = 0;
        const sum = [0, 0, 0, 0];
        for (const d of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) if (known[i + d]) { n++; for (let c = 0; c < 3; c++) sum[c] += out[(i + d) * 4 + c]; sum[3] += roof[i + d]; }
        if (n) done.push([i, sum.map((v) => v / n)]); else left.push(i);
      }
      for (const [i, mean] of done) { known[i] = 1; for (let c = 0; c < 3; c++) out[i * 4 + c] = byte(mean[c]); roof[i] = mean[3]; }
      edge = left;
    }
  }
}

const byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
