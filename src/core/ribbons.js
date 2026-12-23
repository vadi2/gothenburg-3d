// Flat ribbons (roads, rails, paths) along polylines. No three.js or ctx here: worker-drape.js runs this too.
const TIP = 5; // triangles in a rounded end

/**
 * items: [{ xz: Float64Array, width, color: { r, g, b }, y, colors: a colour per piece, instead of color, tips: 1 to round off
 *   the first end, 2 the last, 3 both }]
 * Returns them as a few plain arrays, which are quick to hand to a worker.
 */
export function packRibbons(items) {
  let points = 0, count = 0, tips = 0;
  for (const { xz, tips: t } of items) if (xz.length >= 4) { points += xz.length / 2; count++; if (t) tips += (t & 1) + (t >> 1); }
  const xz = new Float64Array(2 * points), ends = new Uint32Array(count), shape = new Float64Array(2 * count), round = new Uint8Array(count);
  const colors = new Float32Array(3 * (points - count));
  let o = 0, c = 0, k = 0;
  for (const it of items) {
    if (it.xz.length < 4) continue;
    xz.set(it.xz, o);
    ends[k] = (o += it.xz.length) / 2;
    shape[2 * k] = it.width / 2; shape[2 * k + 1] = it.y ?? 0.05;
    round[k++] = it.tips ?? 0;
    for (let i = 0, n = it.xz.length / 2 - 1; i < n; i++) { const q = it.colors?.[i] ?? it.color; colors[c++] = q.r; colors[c++] = q.g; colors[c++] = q.b; }
  }
  return { xz, ends, shape, round, colors, triangles: 2 * (points - count) + tips * TIP };
}

/** The triangles of packed ribbons: { position, color }, three corners each. heightAt: of the ground, or none for a flat city. */
export function ribbonMesh({ xz: p, ends, shape, round, colors, triangles }, heightAt = () => 0) {
  const pos = new Float32Array(triangles * 9), col = new Float32Array(triangles * 9);
  let o = 0, r = 0, g = 0, b = 0;
  const put = (x, y, z) => { pos[o] = x; col[o++] = r; pos[o] = y; col[o++] = g; pos[o] = z; col[o++] = b; };
  for (let k = 0, first = 0, c = 0; k < ends.length; first = ends[k++]) {
    const last = ends[k] - 1, hw = shape[2 * k], yo = shape[2 * k + 1], c0 = c;
    let ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // the left and right edge at the point before
    for (let i = first; i <= last; i++) {
      const x = p[2 * i], z = p[2 * i + 1];
      let nx = 0, nz = 0, px = 0, pz = 0;
      if (i > first) { const dx = x - p[2 * i - 2], dz = z - p[2 * i - 1]; const l = Math.sqrt(dx * dx + dz * dz) || 1; px = -dz / l; pz = dx / l; nx += px; nz += pz; }
      if (i < last) { const dx = p[2 * i + 2] - x, dz = p[2 * i + 3] - z; const l = Math.sqrt(dx * dx + dz * dz) || 1; nx += -dz / l; nz += dx / l; }
      const nl = Math.sqrt(nx * nx + nz * nz) || 1; nx /= nl; nz /= nl;
      // Miter, clamped so sharp corners don't spike.
      let m = 1;
      if (i > first && i < last) m = Math.min(1 / Math.max(Math.abs(px * nx + pz * nz), 0.3), 2.5);
      const lx = x + nx * hw * m, lz = z + nz * hw * m, rx = x - nx * hw * m, rz = z - nz * hw * m;
      const ly = heightAt(lx, lz) + yo, ry = heightAt(rx, rz) + yo;
      if (i > first) {
        r = colors[c++]; g = colors[c++]; b = colors[c++];
        // Two triangles, CCW from above.
        put(ax, ay, az); put(lx, ly, lz); put(bx, by, bz); put(bx, by, bz); put(lx, ly, lz); put(rx, ry, rz);
      }
      ax = lx; ay = ly; az = lz; bx = rx; by = ry; bz = rz;
    }
    for (let end = 1; end <= 2; end++) if (round[k] & end) {
      // A fan from one corner around the end, a little flatter than half a circle.
      const i = end === 1 ? first : last, j = end === 1 ? first + 1 : last - 1, x = p[2 * i], z = p[2 * i + 1], l = Math.hypot(x - p[2 * j], z - p[2 * j + 1]) || 1;
      const ux = (x - p[2 * j]) / l * hw, uz = (z - p[2 * j + 1]) / l * hw, q = end === 1 ? c0 : c - 3;
      r = colors[q]; g = colors[q + 1]; b = colors[q + 2];
      const at = (n) => { const a = (Math.PI * n) / (TIP + 1), s = Math.sin(a) * 0.8, t = Math.cos(a), px = x + ux * s - uz * t, pz = z + uz * s + ux * t; return [px, heightAt(px, pz) + yo, pz]; };
      const start = at(0);
      for (let n = 1, u = at(1); n <= TIP; n++) {
        const v = at(n + 1);
        put(...start); put(...u); put(...v);
        u = v;
      }
    }
  }
  return { position: pos, color: col };
}
