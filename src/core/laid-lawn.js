// The lawns and squares as they are drawn: core/drape.js leaves out the lawns on unpaved ground, as the ground below looks the same.
const SIDE = 32; // m

/** position: three corners per triangle. Returns (x, z): the height of the lawn drawn there, or -Infinity. */
export function laidLawn(position) {
  const p = position, count = p.length / 9;
  let minx = Infinity, minz = Infinity, maxx = -Infinity, maxz = -Infinity;
  for (let i = 0; i < p.length; i += 3) { minx = Math.min(minx, p[i]); maxx = Math.max(maxx, p[i]); minz = Math.min(minz, p[i + 2]); maxz = Math.max(maxz, p[i + 2]); }
  if (!count) return () => -Infinity;
  const cols = Math.floor((maxx - minx) / SIDE) + 1, rows = Math.floor((maxz - minz) / SIDE) + 1;
  const cells = (t, fn) => {
    const i = 9 * t, c1 = Math.floor((Math.max(p[i], p[i + 3], p[i + 6]) - minx) / SIDE), r1 = Math.floor((Math.max(p[i + 2], p[i + 5], p[i + 8]) - minz) / SIDE);
    for (let r = Math.floor((Math.min(p[i + 2], p[i + 5], p[i + 8]) - minz) / SIDE); r <= r1; r++) for (let c = Math.floor((Math.min(p[i], p[i + 3], p[i + 6]) - minx) / SIDE); c <= c1; c++) fn(r * cols + c);
  };
  // All lists behind each other in one array: that of square k runs from from[k] to from[k + 1].
  const from = new Uint32Array(cols * rows + 1);
  for (let t = 0; t < count; t++) cells(t, (k) => { from[k]++; });
  for (let k = 0, sum = 0; k <= cols * rows; k++) from[k] = sum += from[k];
  const list = new Uint32Array(from[cols * rows]);
  for (let t = 0; t < count; t++) cells(t, (k) => { list[--from[k]] = t; });

  return (x, z) => {
    const c = Math.floor((x - minx) / SIDE), r = Math.floor((z - minz) / SIDE);
    let top = -Infinity;
    if (c < 0 || r < 0 || c >= cols || r >= rows) return top;
    for (let k = from[r * cols + c]; k < from[r * cols + c + 1]; k++) {
      const i = 9 * list[k], ux = p[i + 3] - p[i], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vz = p[i + 8] - p[i + 2], det = ux * vz - uz * vx;
      if (Math.abs(det) < 1e-6) continue;
      const dx = x - p[i], dz = z - p[i + 2], s = (dx * vz - dz * vx) / det, t = (ux * dz - uz * dx) / det;
      if (s >= 0 && t >= 0 && s + t <= 1) top = Math.max(top, p[i + 1] + s * (p[i + 4] - p[i + 1]) + t * (p[i + 7] - p[i + 1]));
    }
    return top;
  };
}
