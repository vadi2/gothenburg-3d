// The long curved roofs over the platforms at Marklandsgatan (T10, docs/reference/trams-and-tracks.md): milky plastic sheets bent over thin
// ribs, a dark steel frame, and one row of thick posts down the middle. The map has them as strips 1.4 m wide, tagged `round`.
import { flatToXZArray } from '../../core/geo.js';
import { LOOK } from '../../core/canopy-look.js';

const LONG = 20;                  // m; the round roofs of ordinary shelters are 5 to 10 m long
const HALF = 1, RISE = 0.42;      // m from the middle to the eaves (two of them stand 2.1 m apart), and from there up to the crown
const EAVES = 3.05, ROOM = 2.85;  // m above the ground at both ends, and at least everywhere: a platform takes 0.3 of it
const RIBS = 1.2, POSTS = 6.5;    // m from one to the next
const THICK = 0.03, ARC = 8;      // m of the sheet; straight pieces that make the curve

export const isBarrel = (b) => {
  if (b.rs !== 'round' || b.r.length > 1 || b.r[0].length !== 8) return false;
  const p = b.r[0];
  return Math.max(Math.hypot(p[2] - p[0], p[3] - p[1]), Math.hypot(p[4] - p[2], p[5] - p[3])) > LONG * 10;
};

/** Draws one into `solid` (the Tris of canopies.js). free(x, z): may a post stand there? Returns what it covers: { o, under, top }, the posts that it stands on, and ceiling(x, z, across):
 *  the height of its sheet, across being -1 at one eaves and 1 at the other. */
export function barrelRoof(solid, b, { heightAt, free, frame, sheet, luck }) {
  const p = flatToXZArray(b.r[0]), mid = (i, j) => [(p[2 * i] + p[2 * j]) / 2, (p[2 * i + 1] + p[2 * j + 1]) / 2];
  const along = Math.hypot(p[2] - p[0], p[3] - p[1]) > Math.hypot(p[4] - p[2], p[5] - p[3]);
  const [ax, az] = along ? mid(0, 3) : mid(0, 1), [bx, bz] = along ? mid(1, 2) : mid(3, 2);
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux;
  // It follows the slope of the platform in one straight line.
  const ground = (s) => heightAt(ax + ux * s, az + uz * s), ya = ground(0) + EAVES, fall = (ground(L) + EAVES - ya) / L;
  let lift = 0;
  for (let s = 0; s <= L; s += 2) lift = Math.max(lift, ground(s) + ROOM - ya - fall * s);
  const at = (s, o, up) => [ax + ux * s + nx * o, ya + lift + fall * s + up, az + uz * s + nz * o];

  const r = (HALF * HALF + RISE * RISE) / (2 * RISE), wide = Math.asin(HALF / r);
  const bend = Array.from({ length: ARC + 1 }, (_, i) => { const a = wide * ((2 * i) / ARC - 1); return { a, sin: Math.sin(a), cos: Math.cos(a) }; });
  const on = (s, q, in_ = 0) => at(s, (r - in_) * q.sin, (r - in_) * q.cos - r + RISE);
  const out = (q, sign = 1) => [nx * q.sin * sign, q.cos * sign, nz * q.sin * sign];

  /** A square bar from a to b, 2 w wide along (sx, sz) and h high. foot: m that a lies above the dirt of the ground. caps: close both ends. */
  const bar = (a, c, w, h, sx = nx, sz = nz, foot = 1, caps = false) => {
    const d = c.map((v, i) => v - a[i]), l = Math.hypot(...d), k = d.map((v) => v / l);
    const v = [k[1] * sz, k[2] * sx - k[0] * sz, -k[1] * sx], m = h / 2; // square to the bar and to (sx, sz)
    const c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [sx * w * i + v[0] * m * j, v[1] * m * j, sz * w * i + v[2] * m * j]);
    const add = (q, e) => [q[0] + e[0], q[1] + e[1], q[2] + e[2]];
    for (let i = 0; i < 4; i++) {
      const e = c4[i], f = c4[(i + 1) % 4], n = [e[0] + f[0], e[1] + f[1], e[2] + f[2]], ln = Math.hypot(...n), half = i % 2 ? m : w;
      solid.quad(add(a, e), add(a, f), add(c, f), add(c, e), n.map((x) => x / ln), frame, [[-half, foot], [half, foot], [half, foot + l], [-half, foot + l]], LOOK.steel + luck);
    }
    if (caps) for (const [q, sign] of [[a, -1], [c, 1]]) {
      solid.quad(...c4.map((e) => add(q, e)), k.map((x) => x * sign), frame, [[-w, foot], [w, foot], [w, foot + h], [-w, foot + h]], LOOK.steel + luck);
    }
  };

  // The sheet lets the light through, so its underside is lit like its top.
  for (let i = 0; i < ARC; i++) {
    const q = bend[i], w = bend[i + 1], m = { sin: Math.sin((q.a + w.a) / 2), cos: Math.cos((q.a + w.a) / 2) }, uv = [[0, r * q.a], [L, r * q.a], [L, r * w.a], [0, r * w.a]];
    solid.quad(on(0, q), on(L, q), on(L, w), on(0, w), out(m), sheet, uv, LOOK.milk + luck);
    solid.quad(on(0, q, THICK), on(L, q, THICK), on(L, w, THICK), on(0, w, THICK), out(m, -1), sheet, uv, LOOK.milk + luck, out(m));
  }
  const ribs = Math.round(L / RIBS);
  for (let k = 0; k <= ribs; k++) {
    const end = k === 0 || k === ribs, s = (L * k) / ribs, deep = end ? 0.12 : 0.05, w = end ? 0.04 : 0.02;
    // The arches at both ends touch the sheet; the thin ones hang 3 cm lower, or they show through it from far above.
    const in_ = (end ? THICK : 0.06) + deep / 2, more = (deep / 2) * Math.tan(wide / ARC) / (2 * (r - in_) * Math.sin(wide / ARC));
    for (let i = 0; i < ARC; i++) {
      const a = on(s, bend[i], in_), c = on(s, bend[i + 1], in_), d = c.map((v, j) => (v - a[j]) * more); // longer, so that no joint gapes
      bar(a.map((v, j) => v - d[j]), c.map((v, j) => v + d[j]), w, deep, ux, uz);
    }
  }
  for (const o of [-HALF, HALF]) bar(at(-0.04, o, -0.06), at(L + 0.04, o, -0.06), 0.035, 0.18, nx, nz, 1, true);
  const n = Math.max(1, Math.round((L - 3) / POSTS)), posts = [];
  for (let k = 0; k <= n; k++) {
    const s = 1.5 + ((L - 3) * k) / n, top = at(s, 0, -0.3), foot = heightAt(top[0], top[2]);
    if (!free(top[0], top[2])) continue;
    posts.push({ x: top[0], z: top[2], y: foot, w: 0.1 });
    bar([top[0], foot - 0.2, top[2]], [top[0], top[1] + 0.12, top[2]], 0.1, 0.2, nx, nz, 0);
    for (const o of [-HALF, HALF]) bar(top, at(s, o, -0.08), 0.05, 0.14, ux, uz); // arms rise from the post to the eaves
  }
  const edge = [at(0, -HALF, 0), at(L, -HALF, 0), at(L, HALF, 0), at(0, HALF, 0)];
  const ceiling = (x, z, across) => { const o = across * HALF; return at((x - ax) * ux + (z - az) * uz, o, Math.sqrt(r * r - o * o) - r + RISE)[1]; };
  return { ceiling, posts, o: Float64Array.from(edge.flatMap(([x, , z]) => [x, z])), under: Math.min(edge[0][1], edge[1][1]) - 0.4, top: Math.max(edge[0][1], edge[1][1]) + RISE };
}
