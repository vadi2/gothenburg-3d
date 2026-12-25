// Doors, gateways and the window bays they take.
import { STONE, MODERN, ENTRANCES, PLAIN, DRESSED } from './styles.js';

const SURROUND = 0.26; // width of the stone around a gateway

/**
 * Bay (0-based) for the street door of a wall whose pavement runs from g0 to g1 metres relative to the ground
 * floor, or -1 if it is nowhere near the threshold. `r` (0..1) picks among equally good bays.
 */
export function doorBay(bays, g0, g1, r) {
  const at = (b) => Math.abs(g0 + ((g1 - g0) * (b + 0.5)) / bays);
  let b = Math.floor(r * bays);
  if (at(b) > 0.3) {
    const slope = g1 - g0;
    b = Math.abs(slope) < 1e-3 ? b : Math.min(bays - 1, Math.max(0, Math.round((-g0 / slope) * bays - 0.5)));
  }
  return b > 62 || at(b) > 0.7 ? -1 : b;
}

/** Where openings touch window bays: [s0, s1, floors to leave without windows], disjoint and in order. */
export function blankBays(gates, bays, L, base, eaves, floors, style) {
  // Floor heights as in the shader.
  const g0 = style === STONE && floors > 2 ? Math.min(4, (eaves / floors) * 1.25) : eaves / floors, fh = floors > 1 ? (eaves - g0) / (floors - 1) : eaves;
  const out = [], room = SURROUND / L, edge = style === MODERN ? 0.02 : 0.11; // part of a bay beside its window that is plain wall
  for (const [s0, s1, , top] of gates) {
    const from = Math.max(0, Math.floor((s0 - room) * bays + edge)) / bays, to = Math.min(bays, Math.ceil((s1 + room) * bays - edge)) / bays;
    let n = 1;
    while (n < floors && n < 15 && g0 + (n - 1) * fh + 0.45 < top - base + SURROUND) n++; // 0.45: the lowest sills
    const last = out[out.length - 1];
    if (last && from < last[1] + 1e-9) { last[1] = Math.max(last[1], to); last[2] = Math.max(last[2], n); } else out.push([from, to, n]);
  }
  return out;
}

/** The bay nearest to `want` that is clear of all openings, `reach` bays to each side included, level with the street and `clear` in front; or -1. */
export function freeBay(want, blanks, bays, reach, g0, g1, clear = () => true) {
  const free = (b) => b >= reach && b < bays - reach && b < 62 && !blanks.some((o) => (b + reach + 1) / bays > o[0] + 1e-9 && (b - reach) / bays < o[1] - 1e-9)
    && Math.abs(g0 + ((g1 - g0) * (b + 0.5)) / bays) <= 0.7 && clear(b);
  for (let d = 0; d < bays; d++) { if (free(want - d)) return want - d; if (free(want + d)) return want + d; }
  return -1;
}

/** The same for a long block with an entrance every few bays: the bay nearest to `want` that leaves the fewest of them facing a wall. */
export function openStairs(want, bays, g0, g1, clear) {
  const shut = Array.from({ length: ENTRANCES }, (_, p) => { let n = 0; for (let b = p; b < bays - 1; b += ENTRANCES) if (b && !clear(b)) n++; return n; });
  if (!shut[want % ENTRANCES]) return want;
  const least = Math.min(...shut);
  const b = freeBay(want, [], bays, 0, g0, g1, (o) => shut[o % ENTRANCES] === least && clear(o));
  return b < 0 ? want : b;
}

/** Dressed stone around a gateway: two posts and a lintel, a little proud of the wall. (dx, dy) runs along the wall. `clean`: of boards, or on a new house. */
export function gateSurround(t, ctx, seed, clean, ax, ay, dx, dy, L, [s0, s1, , top]) {
  const a = s0 * L, b = s1 * L, w = SURROUND, d = 0.07, flat = 0.05; // flat: a place on the profile without a bend, for the narrow sides
  const point = (u, out, y, across) => t.vert(ax + dx * u + dy * out, y, -ay - dy * u + dx * out, u + out, y - top, across, w);
  // part: 0 the post left of the opening, 1 the one right of it, 2 the lintel. The shader draws the profile across them.
  const box = (part, u0, u1, y0, y1) => {
    const across = (u, y) => [a - u, u - b, y - top][part];
    const side = (...corners) => { for (const [u, out, y] of corners) point(u, out, y, flat); t.quad(); };
    t.setFac(PLAIN, seed, DRESSED, part + (clean ? 4 : 0));
    t.setNormal(dy, 0, dx); for (const [u, y] of [[u0, y0], [u1, y0], [u1, y1], [u0, y1]]) point(u, d, y, across(u, y)); t.quad();
    t.setNormal(-dx, 0, dy); side([u0, 0, y0], [u0, d, y0], [u0, d, y1], [u0, 0, y1]);
    t.setNormal(dx, 0, -dy); side([u1, d, y0], [u1, 0, y0], [u1, 0, y1], [u1, d, y1]);
    t.setNormal(0, 1, 0); side([u0, d, y1], [u1, d, y1], [u1, 0, y1], [u0, 0, y1]);
    t.setNormal(0, -1, 0); side([u0, 0, y0], [u1, 0, y0], [u1, d, y0], [u0, d, y0]);
  };
  const foot = (u) => ctx.heightAt(ax + dx * u, -ay - dy * u) - 0.3, l = a >= w, r = L - b >= w; // no post round a corner
  if (l) box(0, a - w, a, foot(a), top);
  if (r) box(1, b, b + w, foot(b), top);
  box(2, l ? a - w : a, r ? b + w : b, top, top + w);
}

/** A small house has a front door on its longest wall that can take one, and a garden door on the far side. `clear(i, bay, bays)`: nothing stands in front. */
export function houseDoors(r, g, base, bay, rnd, clear) {
  const n = r.length, out = [];
  let fx = 0, fy = 0;
  for (let round = 0; round < 2; round++) {
    let best = 0, at = -1;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
      if (L <= best || (round && (dx * fx + dy * fy) / L > -0.7)) continue;
      const bays = Math.floor(L / bay + 0.25);
      const g0 = g[i / 2] - base, g1 = g[k / 2] - base, b = bays ? doorBay(bays, g0, g1, (rnd * 131 + L * 0.37) % 1) : -1;
      if (b >= 0 && (clear(i, b, bays) || freeBay(b, [], bays, 0, g0, g1, (o) => clear(i, o, bays)) >= 0)) { best = L; at = i; }
    }
    if (at < 0) break;
    out.push(at);
    const k = (at + 2) % n;
    fx = (r[k] - r[at]) / best; fy = (r[k + 1] - r[at + 1]) / best;
  }
  return out;
}

/** The wall (index of its first corner in the anticlockwise outline `r`) that shows most of itself towards `to`, [east, north]. */
export function facing(r, [east, north]) {
  let best = 0, most = -Infinity;
  for (let i = 0; i < r.length; i += 2) {
    const k = (i + 2) % r.length, seen = (r[k + 1] - r[i + 1]) * east - (r[k] - r[i]) * north;
    if (seen > most) [best, most] = [i, seen];
  }
  return best;
}

/** Walls with doors in an outbuilding: the end of a garage, one or both long sides of a row, the long side of a shed. */
export function shedDoors(r, garage, area, rnd) {
  const n = r.length, len = [];
  for (let i = 0; i < n; i += 2) len.push(Math.hypot(r[(i + 2) % n] - r[i], r[(i + 3) % n] - r[i + 1]));
  const longest = Math.max(...len), row = garage && longest > 9, out = [];
  if (!garage || row) {
    len.forEach((l, i) => { if (l > longest * 0.8) out.push(2 * i); });
    if (row && area / longest > 9) return out; // back to back
    return [out[Math.floor(rnd * 997) % out.length]];
  }
  len.forEach((l, i) => { if (l > 2.4) out.push(2 * i); });
  const short = Math.min(...out.map((i) => len[i / 2])), ends = out.filter((i) => len[i / 2] < short * 1.15);
  return ends.length ? [ends[Math.floor(rnd * 997) % ends.length]] : [];
}
