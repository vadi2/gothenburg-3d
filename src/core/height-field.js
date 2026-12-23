// Bilinear sampling of the terrain's height grid. No three.js or ctx here: workers use it too.
// Heights outside the grid repeat its edge.
export function heightField({ cols, rows, cell, x0, z0, h, pavedMap }) {
  const heightAt = (x, z) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2);
    const fu = u - c, fv = v - r, i = r * cols + c;
    const a = h[i] + (h[i + 1] - h[i]) * fu, b = h[i + cols] + (h[i + cols + 1] - h[i + cols]) * fu;
    return a + (b - a) * fv;
  };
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
    const X = nx[i] * w00 + nx[i + 1] * w10 + nx[i + cols] * w01 + nx[i + cols + 1] * w11;
    const Z = nz[i] * w00 + nz[i + 1] * w10 + nz[i + cols] * w01 + nz[i + cols + 1] * w11;
    const l = 1 / Math.sqrt(X * X + Z * Z + 1);
    out[k] = X * l; out[k + 1] = l; out[k + 2] = Z * l;
  };
  return { cols, rows, cell, x0, z0, h, pavedMap, heightAt, normalAt };
}
