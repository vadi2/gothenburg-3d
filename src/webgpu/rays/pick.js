// The walk of rays.wgsl again, in JavaScript, over the same words: for tests, and to find what is wrong when a picture is. Keep the two alike.
import { INSTANCE_WORDS, NODE_WORDS, TRI_WORDS } from './bvh.js';

const f = new Float32Array(1), u = new Uint32Array(f.buffer);
const float = (w) => { u[0] = w; return f[0]; };
const bit = (x) => 31 - Math.clz32(x); // the highest one set
const ones = (x) => { x -= x >>> 1 & 0x55555555; x = (x & 0x33333333) + (x >>> 2 & 0x33333333); return Math.imul(x + (x >>> 4) & 0x0f0f0f0f, 0x01010101) >>> 24; };
const linear = (c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const chance = (seed, instance, triangle) => { // as rays_chance
  f[0] = seed;
  let h = (u[0] ^ Math.imul(instance, 0x9e3779b1) ^ Math.imul(triangle, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
  return (h >>> 8) / 16777216;
};

/**
 * world: { tops: [{ nodes, records, root? }], mesh(word) -> { nodes, tris, glow } or null }, root: the first node, if not 0. seed < 0: what lets light through is solid, too.
 * -> { t, instance, triangle, bary, normal, colour, glow, moved }, t < 0: nothing
 */
export function pick(world, origin, direction, most = 1e30, seed = -1, any = false) {
  const safe = (v) => (Math.abs(v) < 1e-9 ? 1e-9 : v);
  const d0 = [safe(direction[0]), safe(direction[1]), safe(direction[2])];
  let o = origin, d = d0, best = most, found = null, inside = null, record = 0;
  const stack = [];
  for (const top of world.tops) {
    let nodes = top.nodes, ng = [top.root ?? 0, 0x80000000], tg = null, low = -1;
    stack.length = 0;
    for (;;) {
      if (ng[1] > 0x00ffffff) {
        const h = bit(ng[1]), base = ng[0];
        ng = [base, (ng[1] & ~(1 << h)) >>> 0];
        if (ng[1] > 0x00ffffff) stack.push(ng);
        const oct = (d[0] >= 0 ? 1 : 0) | (d[1] >= 0 ? 2 : 0) | (d[2] >= 0 ? 4 : 0);
        const slot = (h - 24) ^ oct, rel = ones((ng[1] & 0xff) & ((1 << slot) - 1)), w = (base + rel) * NODE_WORDS;
        let hits = 0;
        const scale = [0, 1, 2].map((k) => 2 ** ((nodes[w + 3] >>> (k * 8)) << 24 >> 24) / d[k]), org = [0, 1, 2].map((k) => (float(nodes[w + k]) - o[k]) / d[k]);
        for (let s = 0; s < 8; s++) {
          const meta = nodes[w + 6 + (s >> 2)] >>> ((s & 3) * 8) & 255;
          if (!meta) continue;
          let t0 = 0, t1 = best;
          for (let k = 0; k < 3; k++) {
            const a = (nodes[w + 8 + k * 2 + (s >> 2)] >>> ((s & 3) * 8) & 255) * scale[k] + org[k], b = (nodes[w + 14 + k * 2 + (s >> 2)] >>> ((s & 3) * 8) & 255) * scale[k] + org[k];
            t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
          }
          if (t0 > t1 * 1.000001) continue;
          const node = (meta & 0x18) === 0x18, index = node ? 24 + (((meta & 31) - 24) ^ oct) : meta & 31;
          hits |= (meta >> 5) << index;
        }
        ng = [nodes[w + 4], ((hits & 0xff000000) | (nodes[w + 3] >>> 24)) >>> 0];
        tg = [nodes[w + 5], hits & 0x00ffffff];
      } else { tg = ng; ng = [0, 0]; }
      while (tg[1]) {
        const h = bit(tg[1] & -tg[1]), at = tg[0] + h;
        tg = [tg[0], tg[1] & (tg[1] - 1)];
        if (low < 0) { // a leaf of the top: into the instance
          const r = at * INSTANCE_WORDS, rec = top.records;
          if (any && rec[r + 14] & 1) continue;
          const mesh = world.mesh(rec[r + 12]);
          if (!mesh) continue;
          if (tg[1]) stack.push(tg);
          if (ng[1] > 0x00ffffff) stack.push(ng);
          low = stack.length; inside = mesh; record = r;
          const off = [origin[0] - float(rec[r + 3]), origin[1] - float(rec[r + 7]), origin[2] - float(rec[r + 11])];
          const row = (k, v) => float(rec[r + k * 4]) * v[0] + float(rec[r + k * 4 + 1]) * v[1] + float(rec[r + k * 4 + 2]) * v[2];
          o = [row(0, off), row(1, off), row(2, off)];
          d = [safe(row(0, d0)), safe(row(1, d0)), safe(row(2, d0))];
          nodes = mesh.nodes; ng = [0, 0x80000000]; tg = [0, 0];
          break;
        }
        const q = at * TRI_WORDS, tri = inside.tris, g = (k) => float(tri[q + k]);
        const e1x = g(3), e1y = g(4), e1z = g(5), e2x = g(6), e2y = g(7), e2z = g(8);
        const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz;
        if (det === 0 || (det < 0 && top.records[record + 14] & 8)) continue; // out of a closed body (rays.wgsl)
        const sx = o[0] - g(0), sy = o[1] - g(1), sz = o[2] - g(2), bu = (sx * px + sy * py + sz * pz) / det;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, bv = (d[0] * qx + d[1] * qy + d[2] * qz) / det, t = (e2x * qx + e2y * qy + e2z * qz) / det;
        if (!(bu >= -1e-5 && bv >= -1e-5 && bu + bv <= 1.00001 && t > 0 && t < best)) continue;
        const colour = tri[q + 9], through = colour >>> 24;
        if (through === 1) { if (det < 0) continue; } // out of a shell (rays.wgsl)
        else if (seed >= 0 && through && chance(seed, top.records[record + 15], tri[q + 10]) < through / 255) continue;
<<<<<<< HEAD
        if (det < 0) { // from behind: rays.wgsl
=======
        if (det < 0 && t * d0[1] > 0 && t * d0[1] < 0.5 && top.records[record + 14] & 4) { // out of the ground (rays.wgsl)
>>>>>>> origin/main
          const rec = top.records, nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
          const w = [0, 1, 2].map((k) => float(rec[record + k]) * nx + float(rec[record + 4 + k]) * ny + float(rec[record + 8 + k]) * nz);
          const long = w[0] * w[0] + w[1] * w[1] + w[2] * w[2], deep = (t * (w[0] * d0[0] + w[1] * d0[1] + w[2] * d0[2])) ** 2 / long;
          if (deep < 0.01 || (top.records[record + 14] & 4 && w[1] * Math.abs(w[1]) > 0.1 * long && deep < 0.64)) continue;
        }
        best = t; found = { record, top, mesh: inside, q, bary: [bu, bv] };
        if (any) break;
      }
      if (any && found) break;
      if (ng[1] <= 0x00ffffff) {
        if (stack.length === low) { low = -1; o = origin; d = d0; nodes = top.nodes; }
        if (!stack.length) break;
        ng = stack.pop();
      }
    }
    if (any && found) break;
    o = origin; d = d0;
  }
  if (!found) return { t: -1, instance: 0, triangle: 0, bary: [0, 0], normal: [0, 0, 0], colour: [0, 0, 0], glow: [0, 0, 0], moved: false };
  const rec = found.top.records, r = found.record, tri = found.mesh.tris, q = found.q, g = (k) => float(tri[q + k]);
  const nx = g(4) * g(8) - g(5) * g(7), ny = g(5) * g(6) - g(3) * g(8), nz = g(3) * g(7) - g(4) * g(6);
  const n = [0, 1, 2].map((k) => float(rec[r + k]) * nx + float(rec[r + 4 + k]) * ny + float(rec[r + 8 + k]) * nz);
  const length = Math.hypot(...n) * (n[0] * direction[0] + n[1] * direction[1] + n[2] * direction[2] > 0 ? -1 : 1) || 1;
  const colour = tri[q + 9], tint = rec[r + 13];
  return { t: best, instance: rec[r + 15], triangle: tri[q + 10], bary: found.bary, normal: n.map((v) => v / length), colour: [0, 8, 16].map((s) => linear(colour >>> s & 255) * linear(tint >>> s & 255)), glow: found.mesh.glow, moved: (rec[r + 14] & 2) !== 0 };
}
