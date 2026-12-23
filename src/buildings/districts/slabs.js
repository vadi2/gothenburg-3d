// The fronts of Doktor Forselius backe, after the photo in the city museum's book: a wall of grey panels, some of them darker, on a
// rough grey-green ground floor under a pale ledge. Towards the yard wide balconies with a white partition and coloured fronts, mixed
// floor by floor, pipes of green sheet, entrances and small windows below. The street side is not in the photo: its windows are guessed.
import { LAMELLA, MODERN, PLAIN, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const UNIT = 10.3; // m from one stack of balconies to the next
const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);
export const SLAB = MODERN | (15 << 4); // for the shader: panels with open joints, no windows

/**
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `yard`: with balconies; `gates`: openings through the house,
 * [from, to] as parts of L. Returns the middle of every entrance in metres along the wall.
 */
export function dressSlab(t, d, { ax, ay, ux, uy, L, base, bottom, eaves, floors, seed, col, cap, yard, gates, ground }) {
  const fh = eaves / floors, nx = uy, nz = ux, doors = [];
  const P = (u, y, out, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, a, b, l, e);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); P(u0, y0, out); P(u1, y0, out); P(u1, y1, out); P(u0, y1, out); t.quad(); };
  const side = (u, y0, y1, o0, o1, s) => { t.setNormal(ux * s, 0, -uy * s); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; P(u, y0, a); P(u, y0, b); P(u, y1, b); P(u, y1, a); t.quad(); };
  const level = (u0, u1, y, o0, o1, s) => { t.setNormal(0, s, 0); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; P(u0, y, a); P(u1, y, a); P(u1, y, b); P(u0, y, b); t.quad(); };
  const paint = (hex, flags = F_RAISED, own = seed) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, own, 1, flags); };
  // A piece of wall in another colour, with the shader's own dirt.
  const wall = (kind, hex, u0, u1, y0, y1, out) => {
    t.setColor(cap.set(hex)); t.setFac(kind, seed, floors, 0); t.setNormal(nx, 0, nz);
    P(u0, y0, out, u0, y0, L, eaves); P(u1, y0, out, u1, y0, L, eaves); P(u1, y1, out, u1, y1, L, eaves); P(u0, y1, out, u0, y1, L, eaves); t.quad();
  };
  const luck = (u, f) => Math.floor(hash01((ax + ux * u) * 1.7 + (ay + uy * u) * 3.1 + f * 7.9) * 254);
  const low = (u) => ground(Math.min(1, Math.max(0, u / L)));
  const free = (u, r) => u - r > 0.15 && u + r < L - 0.15 && !gates.some(([a, b]) => u + r > a * L - 0.2 && u - r < b * L + 0.2);
  t.setDepth(0);

  // The ground floor and the ledge above it, but for the openings.
  let u = 0;
  for (const [a, b] of [...gates.map((o) => [o[0] * L, o[1] * L]).sort((p, q) => p[0] - q[0]), [L, L]]) {
    if (a - u > 0.05) {
      wall(LAMELLA | (15 << 4), d.foot, u, a, bottom - base, fh, 0.012);
      paint(d.ledge); flat(u, a, fh - 0.2, fh + 0.08, 0.09); level(u, a, fh - 0.2, 0, 0.09, -1); level(u, a, fh + 0.08, 0, 0.09, 1);
    }
    u = Math.max(u, b);
  }

  /** `n` panes beside each other in one frame, w wide in all: one window of a home. */
  const window_ = (c, w, y0, y1, n, frame, own, o = 0.02) => {
    const H = y1 - y0, to = n * 1.35, l = Math.max(2, n) * 1.35;
    paint(frame); flat(c - w / 2 - 0.07, c + w / 2 + 0.07, y0 - 0.07, y1 + 0.07, o);
    t.setColor(cap.set(frame)); t.setFac(MODERN, own, 2, LAMPLIT); t.setNormal(nx, 0, nz);
    P(c - w / 2, y0, o + 0.008, 0, H, l, 2 * H); P(c + w / 2, y0, o + 0.008, to, H, l, 2 * H); P(c + w / 2, y1, o + 0.008, to, 2 * H, l, 2 * H); P(c - w / 2, y1, o + 0.008, 0, 2 * H, l, 2 * H); t.quad();
    if (n > 1) { paint(frame); flat(c - 0.035, c + 0.035, y0, y1, o + 0.016); }
  };

  const n = Math.max(1, Math.round(L / UNIT)), k = L / n / UNIT, stacks = yard && L > 7;
  for (let i = 0; i < n; i++) {
    const s = (i * L) / n, big = s + 1.95 * k, small = s + 3.75 * k, mid = s + 6.75 * k, last = s + 9.55 * k, half = Math.min(2.25, 2.3 * k);
    for (let f = 1; f < floors; f++) {
      const y = f * fh, sill = y + 0.9, head = y + 2.25;
      if (low(big) < y - 0.1 && free(big, 1.05)) {
        if (hash01(luck(s, 0) + f * 5.3) < 0.24) wall(SLAB, d.dark, big - 1.3, big + 1.3, y + 0.09, y + fh, 0.01);
        window_(big, Math.min(1.8, 2 * k), sill, head, 2, d.frame, luck(big, f));
      }
      if (low(small) < y - 0.1 && free(small, 0.4)) window_(small, 0.62, sill, head, 1, d.white, luck(small, f));
      if (low(last) < y - 0.1 && free(last, 0.4)) window_(last, 0.62, sill, head, 1, d.white, luck(last, f));
      if (!stacks) { if (low(mid) < y - 0.1 && free(mid, 1.05)) window_(mid, Math.min(1.8, 2 * k), sill, head, 2, d.frame, luck(mid, f)); continue; }
      if (low(mid) > y - 1.6 || !free(mid, half)) continue;
      // The balcony: slab, front and sides in one colour, white rail, a partition between two neighbours, white wall behind it.
      const a = mid - half, b = mid + half, out = 1.25;
      paint(d.white); flat(a, b, y + 0.09, y + fh - 0.1, 0.014);
      window_(mid - half * 0.55, half * 0.62, y + 0.12, head, 2, d.white, luck(mid - 1, f)); window_(mid + half * 0.55, half * 0.62, y + 0.12, head, 2, d.white, luck(mid + 1, f));
      paint(d.ledge); flat(a, b, y - 0.1, y + 0.1, out); level(a, b, y + 0.1, 0, out, 1); side(a, y - 0.1, y + 0.1, 0, out, -1); side(b, y - 0.1, y + 0.1, 0, out, 1);
      paint('#ffffff'); level(a, b, y - 0.1, 0, out, -1); // little light gets there
      paint(d.fronts[Math.floor(hash01(luck(mid, f) * 1.3 + f * 3.7 + i) * d.fronts.length)]);
      const y0 = y + 0.12, y1 = y + 0.98; // seen from both sides
      flat(a, b, y0, y1, out + 0.02); side(a, y0, y1, 0, out, -1); side(b, y0, y1, 0, out, 1);
      t.setNormal(-nx, 0, -nz); P(b, y0, out); P(a, y0, out); P(a, y1, out); P(b, y1, out); t.quad(); side(a + 0.02, y0, y1, 0, out, 1); side(b - 0.02, y0, y1, 0, out, -1);
      paint(d.white); flat(a, b, y1 + 0.1, y1 + 0.16, out + 0.02); level(a, b, y1 + 0.16, out - 0.04, out + 0.02, 1);
      for (const c of [a + 0.03, mid - half / 2, mid, mid + half / 2, b - 0.03]) flat(c - 0.025, c + 0.025, y1, y1 + 0.12, out + 0.01);
      const top = f < floors - 1 ? y + fh - 0.1 : y + 1.9; // lower under the open sky
      side(mid - 0.04, y + 0.1, top, 0, out - 0.12, -1); side(mid + 0.04, y + 0.1, top, 0, out - 0.12, 1); flat(mid - 0.04, mid + 0.04, y + 0.1, top, out - 0.12);
    }
    const pipe = s + 0.45 * k; // from the roof to the ground
    if (free(pipe, 0.1)) { const y = Math.max(low(pipe), bottom - base); paint(d.pipe); flat(pipe - 0.045, pipe + 0.045, y, eaves, 0.11); side(pipe - 0.045, y, eaves, 0.02, 0.11, -1); side(pipe + 0.045, y, eaves, 0.02, 0.11, 1); }
    // The ground floor: an entrance under every other window, small windows where it stands high enough above the ground.
    const g = low(big), way = yard && g + 2.5 < fh - 0.2 && free(big, 1.1);
    if (way) {
      paint(d.ledge); flat(big - 1.05, big + 1.05, g, g + 2.45, 0.02);
      paint('#33383a'); flat(big - 0.95, big + 0.95, g, g + 2.35, 0.03);
      paint('#4a5a60', LAMPLIT, 255); flat(big - 0.82, big + 0.08, g + 0.15, g + 2.2, 0.04); flat(big + 0.18, big + 0.82, g + 0.35, g + 2.2, 0.04);
      doors.push(big);
    }
    for (const c of way ? [small, mid - 1.2 * k, mid + 1.2 * k, last] : [big, small, mid - 1.2 * k, mid + 1.2 * k, last]) {
      const y0 = fh - 1.35;
      if (free(c, 0.5) && low(c) < y0 - 0.5) window_(c, 0.8, y0, y0 + 0.85, 1, d.white, luck(c, 0));
    }
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
  return doors;
}
