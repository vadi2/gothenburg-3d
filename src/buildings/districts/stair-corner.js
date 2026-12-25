// A stairwell across the inner corner of a point house, as on Bankogatan in Högsbo: pale render from the ground to the roof, a large eight-sided
// window between every two floors, and a glazed wooden door in a surround of stone. The city museum's book describes these parts; that
// they are in the north-east corner is read off the roof edges in the city's survey, which cut that corner on all six houses, and off the paths that end there.
import { DOOR_SHIFT, F_RAISED, HOME, LAMELLA, PLAIN } from '../styles.js';

const CUT = 1.1;     // m along either wall, surveyed
const PANE = 0.5;    // m from the middle of a window to its sides: a guess, as the height and the colours of the door
const PORTAL = 2.75; // m
const UNDER = 0.15;  // m below the top of the walls: there the overhang of the roof meets it
const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);
const EIGHT = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4, k = 1 / Math.cos(Math.PI / 8); return [k * Math.cos(a), k * Math.sin(a)]; });

/** Where a wall of `d.across` metres at most that cuts such a corner and looks towards `d.to` begins, just before it: [x, y, along x, along y, width]. */
const cutWall = (d, r, k, ux, uy) => {
  const i = (k + r.length - 2) % r.length, L = Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]);
  return L < d.across && L > 1.5 && uy * d.to[0] - ux * d.to[1] > 0.95 ? [r[i] + uy * 0.05, r[i + 1] - ux * 0.05, ux, uy, L] : null;
};

/** The same across a corner without a wall there: from CUT before it to CUT behind it. */
const corner = (d, r, k, ux, uy) => {
  const m = (k + 2) % r.length, L = Math.hypot(r[m] - r[k], r[m + 1] - r[k + 1]), vx = (r[m] - r[k]) / L, vy = (r[m + 1] - r[k + 1]) / L;
  if (vx * uy - vy * ux < 0.7 || (uy + vy) * d.to[0] - (ux + vx) * d.to[1] < 1) return null;
  const wide = CUT * Math.hypot(ux + vx, uy + vy);
  return [r[k] - ux * CUT, r[k + 1] - uy * CUT, (ux + vx) * CUT / wide, (uy + vy) * CUT / wide, wide];
};

/**
 * Draws it if the wall that ends in corner `k` of the outline `r` meets the next one in an inner corner open towards `d.to` ([east, north]).
 * With `d.across` it goes on a wall that cuts the corner off, up to so many metres wide, wherever the wall before corner `k` is one.
 * `ux, uy`: along that wall; `heightAt`: the ground. Returns where the door is, [x, z], or null.
 */
export function dressStair(t, d, { r, k, ux, uy, base, eaves, floors, seed, col, cap, heightAt }) {
  const at = d.across ? cutWall(d, r, k, ux, uy) : corner(d, r, k, ux, uy);
  if (!at) return null;
  const [ax, ay, ex, ey, wide] = at, mid = wide / 2;
  const P = (u, y, out, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ex * u + ey * out, base + y, -ay - ey * u + ex * out, a, b, l, e);
  const flat = (u0, u1, y0, y1, out) => { P(u0, y0, out); P(u1, y0, out); P(u1, y1, out); P(u0, y1, out); t.quad(); };
  const paint = (hex, flags = F_RAISED, own = seed) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, own, 1, flags); };
  const glass = () => paint('#4a5a60', LAMPLIT, 255);
  const eight = (y, size, out) => { // or, in a cut corner, a square
    if (d.across) { flat(mid - size, mid + size, y - size, y + size, out); return; }
    const from = t.nv;
    for (const [a, b] of EIGHT) P(mid + a * size, y + b * size, out);
    for (let i = 1; i < 7; i++) t.tri(from, from + i, from + i + 1);
  };
  const x = ax + ex * mid, z = -ay - ey * mid, ground = heightAt(x, z) - base, fh = eaves / floors, low = Math.min(ground, heightAt(ax, -ay) - base, heightAt(ax + ex * wide, -ay - ey * wide) - base) - 0.4;

  t.setDepth(0);
  t.setNormal(ey, 0, ex);
  t.setColor(cap.set(d.wall)); t.setFac(LAMELLA | (15 << 4), seed, floors, 0);
  for (const [u, y] of [[0, low], [wide, low], [wide, eaves - UNDER], [0, eaves - UNDER]]) P(u, y, 0, u, y, wide, eaves);
  t.quad();
  for (let f = 1; f < floors; f++) {
    const y = f * fh + 0.1;
    if (y - PANE < ground + PORTAL + 0.2) continue;
    paint(d.frame); eight(y, PANE + 0.09, 0.02);
    glass(); eight(y, PANE, 0.03);
    paint(d.frame); flat(mid - 0.025, mid + 0.025, y - PANE, y + PANE, 0.04); flat(mid - PANE, mid + PANE, y - 0.025, y + 0.025, 0.04);
  }
  const g = ground + 0.04, half = Math.min(mid - 0.04, 1.1);
  paint(d.stone); flat(mid - half, mid + half, low, g + PORTAL, 0.04);
  paint(d.door); flat(mid - half + 0.16, mid + half - 0.16, g, g + PORTAL - 0.2, 0.05);
  glass();
  for (const s of [-1, 1]) { const c = mid + s * (half - 0.16) / 2, w = (half - 0.16) / 2 - 0.09; flat(c - w, c + w, g + 0.3, g + 2.05, 0.06); flat(c - w, c + w, g + 2.15, g + PORTAL - 0.28, 0.06); }
  t.setNormal(uy, 0, ux); t.setColor(col);
  return [x + ey * 0.1, z + ex * 0.1];
}
