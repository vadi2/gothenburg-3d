// Bilinear sampling of the terrain's height grid. No three.js or ctx here: workers use it too.
// Heights outside the grid repeat its edge.
// fine: corrections in steps smaller than the grid's, for the beds of streets on hillsides (fineHeights below), if there are any.
export function heightField({ cols, rows, cell, x0, z0, h, pavedMap, fine }) {
  const big = { h, cols, fine }, addedAt = (i, fu, fv) => correction(big, i, fu, fv);
  const heightAt = (x, z) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2);
    const fu = u - c, fv = v - r, i = r * cols + c;
    const a = h[i] + (h[i + 1] - h[i]) * fu, b = h[i + cols] + (h[i + cols + 1] - h[i + cols]) * fu;
    return a + (b - a) * fv + (fine && fine.at[i] ? addedAt(i, fu, fv) : 0);
  };
  /** What the corrections add to the height at x, z: above 0 where the ground is filled up under a street or beside it. */
  const filledAt = (x, z) => {
    if (!fine) return 0;
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1), c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2), i = r * cols + c;
    return fine.at[i] ? addedAt(i, u - c, v - r) : 0;
  };
  let slopes = null; // of the corrections, made when they are first asked for
  // Smooth normals at the grid points, interpolated in between.
  const nx = new Float32Array(h.length), nz = new Float32Array(h.length);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    nx[i] = (h[c ? i - 1 : i] - h[c < cols - 1 ? i + 1 : i]) / (2 * cell);
    nz[i] = (h[r ? i - cols : i] - h[r < rows - 1 ? i + cols : i]) / (2 * cell);
  }
  /** Writes the unit ground normal at x, z into out[k..k+2]. */
  const normalAt = (x, z, out, k = 0) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2), fu = u - c, fv = v - r, i = r * cols + c;
    const w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv;
    let X = nx[i] * w00 + nx[i + 1] * w10 + nx[i + cols] * w01 + nx[i + cols + 1] * w11;
    let Z = nz[i] * w00 + nz[i + 1] * w10 + nz[i + cols] * w01 + nz[i + cols + 1] * w11;
    if (fine && fine.at[i]) {
      slopes ??= fineSlopes(fine, cols, rows, cell);
      X += between(fine, slopes.x, fine.at[i] - 1, fu, fv) / SLOPE;
      Z += between(fine, slopes.z, fine.at[i] - 1, fu, fv) / SLOPE;
    }
    const l = 1 / Math.sqrt(X * X + Z * Z + 1);
    out[k] = X * l; out[k + 1] = l; out[k + 2] = Z * l;
  };
  return { cols, rows, cell, x0, z0, h, pavedMap, fine, heightAt, normalAt, filledAt };
}

/** Does the grid reach this place? */
export const onGrid = ({ cols, rows, cell, x0, z0 }, x, z) => x >= x0 && z >= z0 && x <= x0 + (cols - 1) * cell && z <= z0 + (rows - 1) * cell;

/** Has the ground steps of 1 m there, as behind a wall that holds it back (pipeline/sharp_steps.py)? */
export const onSharp = (T, x, z) => !!T.fine && onGrid(T, x, z) && T.fine.at[Math.floor((z - T.z0) / T.cell) * T.cols + Math.floor((x - T.x0) / T.cell)] > T.fine.sharpFrom;

/** Steps of patch p each way: the sharp ones come after all others. */
export const stepsOf = ({ N, sharpN, sharpFrom }, p) => (p < sharpFrom ? N : sharpN);
/** Where the values of patch p begin. */
export const startOf = ({ N, sharpN, sharpFrom }, p) => Math.min(p, sharpFrom) * (N + 1) ** 2 + Math.max(p - sharpFrom, 0) * (sharpN + 1) ** 2;

/**
 * Is square c, r of cell i, which has steps of 1 m, folded from its top left to its bottom right corner, and not from top right to bottom left?
 * Along the diagonal whose ends are most alike in height: so the brink of a rock face that runs across the squares is a line. The other way each corner of the steps would be a tooth.
 */
export function foldsDown({ h, cols, fine }, i, c, r) {
  const { d, sharpN: N } = fine, k = startOf(fine, fine.at[i] - 1) + r * (N + 1) + c, a = h[i], x = (h[i + 1] - a) / N, z = (h[i + cols] - a) / N, xz = (h[i + cols + 1] - h[i + 1] - h[i + cols] + a) / (N * N);
  return Math.abs(d[k + N + 2] - d[k] + x + z + xz * (c + r + 1)) < Math.abs(d[k + N + 1] - d[k + 1] - x + z + xz * (c - r));
}

/** What the corrections add to the height at fu, fv (0..1) in cell i, which has some. In steps of 1 m each square has two flat triangles, as they are drawn. */
function correction(T, i, fu, fv) {
  const { fine } = T, p = fine.at[i] - 1;
  if (p < fine.sharpFrom) return between(fine, fine.d, p, fu, fv);
  const { d, sharpN: N } = fine, u = fu * N, v = fv * N, c = Math.min(u | 0, N - 1), r = Math.min(v | 0, N - 1), k = startOf(fine, p) + r * (N + 1) + c, s = u - c, t = v - r;
  const a = d[k], b = d[k + 1], e = d[k + N + 1], f = d[k + N + 2];
  if (foldsDown(T, i, c, r)) return s > t ? a + (b - a) * s + (f - b) * t : a + (f - e) * s + (e - a) * t;
  return s + t < 1 ? a + (b - a) * s + (e - a) * t : f + (e - f) * (1 - s) + (b - f) * (1 - t);
}

/** The value at fu, fv (0..1) in patch p of `d`. */
function between(fine, d, p, fu, fv) {
  const N = stepsOf(fine, p), u = fu * N, v = fv * N, c = Math.min(u | 0, N - 1), r = Math.min(v | 0, N - 1), k = startOf(fine, p) + r * (N + 1) + c;
  const a = d[k] + (d[k + 1] - d[k]) * (u - c), b = d[k + N + 1] + (d[k + N + 2] - d[k + N + 1]) * (u - c);
  return a + (b - a) * (v - r);
}

/**
 * terrain-fine.bin, inflated (format: pipeline/level_streets.py), for a grid of cols x rows. N: steps per cell. at: per cell the number of its patch, from 1; 0 = none.
 * d: m to add to the height, (N + 1)^2 per patch. sums: for patchesIn().
 * Then the sharp patches (pipeline/sharp_steps.py), in the same way, with steps of 1 m: numbers from sharpFrom + 1, sharpN steps, sharpSums. They stand in place of the others there.
 */
export function fineHeights(buf, cols, rows) {
  const at = new Uint32Array(cols * rows), parts = [];
  for (let start = 0, patches = 0; start < buf.byteLength;) {
    const [count, N] = new Uint32Array(buf.slice(start, start + 8)), side = N + 1, n = count * side * side, from = start + 8 + 4 * count, end = from + 2 * n;
    if (buf.byteLength < end || parts.length > 1) throw new Error(`terrain-fine.bin: ${buf.byteLength} bytes, expected ${end}`);
    const cells = new Uint32Array(buf.slice(start + 8, from)), low = new Uint8Array(buf, from, n), high = new Uint8Array(buf, from + n, n), d = new Float32Array(n), above = new Int32Array(side);
    for (let p = 0, k = 0, i = 0; p < count; p++) {
      at[i += cells[p]] = patches + p + 1;
      above.fill(0);
      for (let r = 0; r < side; r++) for (let c = 0, left = 0, corner = 0; c < side; c++, k++) {
        const v = low[k] | high[k] << 8, up = above[c];
        left += up - corner + (v >> 1 ^ -(v & 1));
        corner = up;
        d[k] = (above[c] = left) / 100;
      }
    }
    parts.push({ N, count, d });
    patches += count;
    start = end;
  }
  const [{ N, count: sharpFrom, d: wide }, sharp = { N, d: [] }] = parts, d = new Float32Array(wide.length + sharp.d.length);
  d.set(wide); d.set(sharp.d, wide.length);
  const sum = (from) => {
    const sums = new Int32Array((cols + 1) * (rows + 1));
    for (let r = 0; r < rows; r++) for (let c = 0, row = 0; c < cols; c++) {
      if (at[r * cols + c] > from) row++;
      sums[(r + 1) * (cols + 1) + c + 1] = sums[r * (cols + 1) + c + 1] + row;
    }
    return sums;
  };
  return { N, sharpN: sharp.N, sharpFrom, at, d, sums: sum(0), sharpSums: sum(sharpFrom) };
}

/** How many cells with a patch the box touches, in m. sums: fine.sums, or fine.sharpSums for the sharp ones alone. */
export function patchesIn({ cols, rows, cell, x0, z0, fine }, ax, az, bx, bz, sums = fine.sums) {
  const near = (v, n) => Math.min(Math.max(v, 0), n - 1), w = cols + 1;
  const c0 = near(Math.floor((ax - x0) / cell), cols), c1 = near(Math.floor((bx - x0) / cell), cols) + 1, r0 = near(Math.floor((az - z0) / cell), rows), r1 = near(Math.floor((bz - z0) / cell), rows) + 1;
  return sums[r1 * w + c1] - sums[r0 * w + c1] - sums[r1 * w + c0] + sums[r0 * w + c0];
}

const SLOPE = 1024, STEEPEST = 32767; // slopes as whole numbers, in two bytes each: there are millions. A slope of 1 is SLOPE, the steepest one of 32
/** What the corrections add to the slopes of the ground, at each of their points, times SLOPE: down towards +x and +z, as nx and nz above. */
function fineSlopes(fine, cols, rows, cell) {
  const { at, d } = fine, x = new Int16Array(d.length), z = new Int16Array(d.length), whole = (slope) => Math.round(Math.min(Math.max(slope * SLOPE, -STEEPEST), STEEPEST));
  const value = (r, c, j, i, N) => { // row j, column i of cell r, c in steps of N; one step outside it is in the cell beside it
    if (i < 0) { c--; i += N; } else if (i > N) { c++; i -= N; }
    if (j < 0) { r--; j += N; } else if (j > N) { r++; j -= N; }
    const p = r >= 0 && c >= 0 && r < rows && c < cols ? at[r * cols + c] : 0;
    if (!p) return 0;
    return stepsOf(fine, p - 1) === N ? d[startOf(fine, p - 1) + j * (N + 1) + i] : between(fine, d, p - 1, i / N, j / N);
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const p = at[r * cols + c];
    if (!p) continue;
    const N = stepsOf(fine, p - 1);
    for (let j = 0, k = startOf(fine, p - 1); j <= N; j++) for (let i = 0; i <= N; i++, k++) {
      x[k] = whole((value(r, c, j, i - 1, N) - value(r, c, j, i + 1, N)) * N / (2 * cell));
      z[k] = whole((value(r, c, j - 1, i, N) - value(r, c, j + 1, i, N)) * N / (2 * cell));
    }
  }
  return { x, z };
}
