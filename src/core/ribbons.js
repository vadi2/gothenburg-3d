// Flat ribbons (roads, rails, paths) along polylines. No three.js or ctx here: worker-drape.js runs this too.
const TIP = 6; // triangles in a rounded end

export const WIDEST = 9.5, PER_METRE = 0.003; // the width in the colour of a footpath: at most, m, and blue per metre. Together below the 0.03 between two kinds
export const CODED = new Set(['roads', 'paths']); // the meshes with such colours: perf.js keeps all their digits. In two bytes a number a path 3 km out lay up to 2.3 m off, and pieces of it were not drawn
let COS, SIN; // of the 4096 directions that a piece of footpath can have
/**
 * One piece of a footpath, a to b: its direction, centre line and width go into its colour, which stays close to that of
 * paving stone. street-surfaces.js reads them back, so that a path has two edges. kind: 0 gravel, 1 slabs, 2 steps, 3 asphalt,
 * 4 the fine rolled gravel of Trädgårdsföreningen, 5 a bed of flat granite that shows on both sides of 6, pale crushed stone,
 * 7 the grey crushed stone beside a highway, 8 reddish asphalt, 9 asphalt on ground that is paved too: no grass at its sides.
 */
export function footpathColor(ax, az, bx, bz, width, kind) {
  const a = Math.atan2(bz - az, bx - ax) / Math.PI, k = Math.round((a - Math.floor(a)) * 4096) % 4096, t = k / 4096;
  if (!COS) { COS = new Float64Array(4096); SIN = new Float64Array(4096); for (let i = 0; i < 4096; i++) { COS[i] = Math.cos(i / 4096 * Math.PI); SIN[i] = Math.sin(i / 4096 * Math.PI); } }
  const off = ((bz + az) * COS[k] - (bx + ax) * SIN[k]) / 128; // of the middle, in units of 64 m
  return { r: 0.36 + 0.04 * (off - Math.floor(off)), g: 0.33 + 0.03 * t, b: 0.2 + 0.03 * kind + PER_METRE * Math.min(width, WIDEST) };
}

/** Offsets of a street's edge from its centreline at point i, as buildRibbons mitres them (for a half width of 1). */
export function miter(p, i) {
  const n = p.length / 2;
  let nx = 0, nz = 0, m = 1, fx = 0, fz = 0;
  if (i > 0) { const dx = p[2 * i] - p[2 * i - 2], dz = p[2 * i + 1] - p[2 * i - 1], l = Math.hypot(dx, dz) || 1; fx = -dz / l; fz = dx / l; nx += fx; nz += fz; }
  if (i < n - 1) { const dx = p[2 * i + 2] - p[2 * i], dz = p[2 * i + 3] - p[2 * i + 1], l = Math.hypot(dx, dz) || 1; nx += -dz / l; nz += dx / l; }
  const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  if (i > 0 && i < n - 1) m = Math.min(1 / Math.max(Math.abs(fx * nx + fz * nz), 0.3), 2.5);
  return [nx * m, nz * m];
}

/**
 * items: [{ xz: Float64Array, width, color: { r, g, b }, y, colors: a colour per piece, instead of color, tips: 1 to round off
 *   the first end, 2 the last, 3 both, halves: half the width at every point, instead of width,
 *   lifts: m that the left and right edge lie higher at every point }]
 * Returns them as a few plain arrays, which are quick to hand to a worker.
 */
export function packRibbons(items) {
  let points = 0, count = 0, tips = 0;
  for (const { xz, tips: t } of items) if (xz.length >= 4) { points += xz.length / 2; count++; if (t) tips += (t & 1) + (t >> 1); }
  const xz = new Float64Array(2 * points), ends = new Uint32Array(count), shape = new Float64Array(2 * count), round = new Uint8Array(count);
  const colors = new Float32Array(3 * (points - count)), halves = {}, lifts = {}; // few have any: by number
  let o = 0, c = 0, k = 0;
  for (const it of items) {
    if (it.xz.length < 4) continue;
    xz.set(it.xz, o);
    ends[k] = (o += it.xz.length) / 2;
    shape[2 * k] = it.width / 2; shape[2 * k + 1] = it.y ?? 0.05;
    if (it.halves) halves[k] = it.halves;
    if (it.lifts) lifts[k] = it.lifts;
    round[k++] = it.tips ?? 0;
    for (let i = 0, n = it.xz.length / 2 - 1; i < n; i++) { const q = it.colors?.[i] ?? it.color; colors[c++] = q.r; colors[c++] = q.g; colors[c++] = q.b; }
  }
  return { xz, ends, shape, round, colors, halves, lifts, triangles: 2 * (points - count) + tips * TIP };
}

/** The triangles of packed ribbons: { position, color }, three corners each. heightAt: of the ground, or none for a flat city. */
export function ribbonMesh({ xz: p, ends, shape, round, colors, halves = {}, lifts = {}, triangles }, heightAt = () => 0) {
  const pos = new Float32Array(triangles * 9), col = new Float32Array(triangles * 9);
  let o = 0, r = 0, g = 0, b = 0;
  const put = (x, y, z) => { pos[o] = x; col[o++] = r; pos[o] = y; col[o++] = g; pos[o] = z; col[o++] = b; };
  for (let k = 0, first = 0, c = 0; k < ends.length; first = ends[k++]) {
    const last = ends[k] - 1, along = halves[k], up = lifts[k], yo = shape[2 * k + 1], c0 = c;
    let hw = shape[2 * k];
    let ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // the left and right edge at the point before
    for (let i = first; i <= last; i++) {
      const x = p[2 * i], z = p[2 * i + 1];
      let nx = 0, nz = 0, px = 0, pz = 0;
      if (i > first) { const dx = x - p[2 * i - 2], dz = z - p[2 * i - 1]; const l = Math.sqrt(dx * dx + dz * dz) || 1; px = -dz / l; pz = dx / l; nx += px; nz += pz; }
      if (i < last) { const dx = p[2 * i + 2] - x, dz = p[2 * i + 3] - z; const l = Math.sqrt(dx * dx + dz * dz) || 1; nx += -dz / l; nz += dx / l; }
      const nl = Math.sqrt(nx * nx + nz * nz) || 1; nx /= nl; nz /= nl;
      if (along) hw = along[i - first];
      // Miter, clamped so sharp corners don't spike.
      let m = 1;
      if (i > first && i < last) m = Math.min(1 / Math.max(Math.abs(px * nx + pz * nz), 0.3), 2.5);
      const lx = x + nx * hw * m, lz = z + nz * hw * m, rx = x - nx * hw * m, rz = z - nz * hw * m;
      const ly = heightAt(lx, lz) + yo + (up ? up[2 * (i - first)] : 0), ry = heightAt(rx, rz) + yo + (up ? up[2 * (i - first) + 1] : 0);
      if (i > first) {
        r = colors[c++]; g = colors[c++]; b = colors[c++];
        // Two triangles, CCW from above.
        put(ax, ay, az); put(lx, ly, lz); put(bx, by, bz); put(bx, by, bz); put(lx, ly, lz); put(rx, ry, rz);
      }
      ax = lx; ay = ly; az = lz; bx = rx; by = ry; bz = rz;
    }
    for (let end = 1; end <= 2; end++) if (round[k] & end) {
      // A fan from the middle around the end, a little flatter than half a circle.
      const i = end === 1 ? first : last, j = end === 1 ? first + 1 : last - 1, x = p[2 * i], z = p[2 * i + 1], l = Math.hypot(x - p[2 * j], z - p[2 * j + 1]) || 1;
      const ux = (x - p[2 * j]) / l * hw, uz = (z - p[2 * j + 1]) / l * hw, q = end === 1 ? c0 : c - 3;
      r = colors[q]; g = colors[q + 1]; b = colors[q + 2];
      const at = (n) => { const a = (Math.PI * n) / TIP, s = Math.sin(a) * 0.8, t = Math.cos(a), px = x + ux * s - uz * t, pz = z + uz * s + ux * t; return [px, heightAt(px, pz) + yo, pz]; };
      const middle = [x, heightAt(x, z) + yo, z], half = Math.min(hw, WIDEST / 2), worn = r > 0.3 && r < 0.42, kind = Math.floor((b - 0.2) / 0.03 + 0.01);
      for (let n = 1, u = at(0); n <= TIP; n++) {
        const v = at(n);
        if (worn) { // as if a path ran along this part of the outline: the end wears off like the sides do
          const dx = v[0] - u[0], dz = v[2] - u[2], d = half / (Math.hypot(dx, dz) || 1), ix = dz * d, iz = -dx * d;
          const s = ix * ux + iz * uz > 0 ? -1 : 1, q = footpathColor(u[0] + s * ix, u[2] + s * iz, v[0] + s * ix, v[2] + s * iz, 2 * half, kind);
          r = q.r; g = q.g; b = q.b;
        }
        put(...middle); put(...u); put(...v);
        u = v;
      }
    }
  }
  return { position: pos, color: col };
}
