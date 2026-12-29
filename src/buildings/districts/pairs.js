// The fronts of Olofshöjd, after the photo in the city museum's book: narrow white windows in pairs with one tall window at the end of
// each stretch, closed end walls, and a broad edge of brown sheet, leaning out, where the roof is highest. Towards the yard bay windows in copper
// sheet and glazed doors; those are written in the book but not seen, so their sizes are guesses.
import { MODERN, PLAIN, F_RAISED, ENTRANCES, DOOR_SHIFT, HOME } from '../styles.js';

const UNIT = 11.5, PAIRS = [3.2, 6.1, 9], TALL = 0.95; // m
const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);

/** One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. up0, up1: how far it rises above the eaves at its ends. `mapped`: doors that a map has (../mapped-doors.js). */
export function dressPairs(t, d, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, mapped, seed, col, cap, up0, up1, ground }) {
  const fh = eaves / floors, nx = uy, nz = ux, end = Math.abs(up1 - up0) > 0.5, high = !end && up0 > 0.5;
  const P = (u, y, out, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, a, b, l, e);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); P(u0, y0, out); P(u1, y0, out); P(u1, y1, out); P(u0, y1, out); t.quad(); };
  const side = (u, y0, y1, o, s) => { t.setNormal(ux * s, 0, -uy * s); const [a, b] = s > 0 ? [o, 0] : [0, o]; P(u, y0, a); P(u, y0, b); P(u, y1, b); P(u, y1, a); t.quad(); };
  const level = (u0, u1, y, o, s) => { t.setNormal(0, s, 0); const [a, b] = s > 0 ? [o, 0] : [0, o]; P(u0, y, a); P(u1, y, a); P(u1, y, b); P(u0, y, b); t.quad(); };
  const paint = (hex, flags = F_RAISED, luck = seed) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, luck, 1, flags); };
  const luck = (u, f) => { const v = Math.sin((ax + ux * u) * 127.1 + (ay + uy * u) * 311.7 + f * 74.7) * 43758.5453; return Math.floor((v - Math.floor(v)) * 255); };
  t.setDepth(0);

  if (end || L < 4) { // closed brick under a thin strip of sheet that follows the roof
    paint(d.edge); t.setNormal(nx, 0, nz);
    P(0, eaves + up0 - 0.16, 0.04); P(L, eaves + up1 - 0.16, 0.04); P(L, eaves + up1 + 0.02, 0.04); P(0, eaves + up0 + 0.02, 0.04); t.quad();
    t.setNormal(nx, 0, nz); t.setColor(col); return;
  }
  // The edge of the roof: a strip of sheet on the wall that goes up past the roof, or a gutter on the low side.
  const top = eaves + up0 + 0.03, tall = high ? 1.15 : 0.2, out = 0.14, low = high ? 0.55 : out; // low: how far its lower edge stands out
  paint(d.edge); t.setNormal(nx * 0.94, high ? 0.34 : 0, nz * 0.94);
  P(0, top - tall, low); P(L, top - tall, low); P(L, top, out); P(0, top, out); t.quad();
  for (const [u, s] of [[0, -1], [L, 1]]) { t.setNormal(ux * s, 0, -uy * s); const [a, b] = s > 0 ? [low, 0] : [0, low], [c, e] = s > 0 ? [0, out] : [out, 0]; P(u, top - tall, a); P(u, top - tall, b); P(u, top, c); P(u, top, e); t.quad(); }
  level(0, L, top - tall, low, -1); level(0, L, top, out, 1);

  /** A pane of glass, w wide: the shader's, as one of the panes of a home. */
  const pane = (c, w, y0, y1, o, own, frame = d.white) => {
    if (ground(Math.min(1, Math.max(0, c / L))) > y0 - 0.15) return; // the lawn reaches over its sill
    paint(frame); flat(c - w / 2 - 0.05, c + w / 2 + 0.05, y0 - 0.05, y1 + 0.05, o);
    const H = y1 - y0;
    t.setColor(cap.set(frame)); t.setFac(MODERN, own, 2, LAMPLIT); t.setNormal(nx, 0, nz);
    P(c - w / 2, y0, o + 0.008, 0, H, 2.7, 2 * H); P(c + w / 2, y0, o + 0.008, 1.35, H, 2.7, 2 * H); P(c + w / 2, y1, o + 0.008, 1.35, 2 * H, 2.7, 2 * H); P(c - w / 2, y1, o + 0.008, 0, 2 * H, 2.7, 2 * H); t.quad();
  };
  const doors = mapped.map((o) => o.m * L);
  if (door) for (let b = (door - 1) % ENTRANCES; b < bays; b += ENTRANCES) { const u = ((b + 0.5) * L) / bays; if (u > 1 && u < L - 1) doors.push(u); }
  const clear = (u, r) => u - r > 0.3 && u + r < L - 0.3 && !doors.some((o) => Math.abs(o - u) < r + 0.95);
  const n = Math.max(1, Math.round(L / UNIT)), k = L / n / UNIT;
  for (let i = 0; i < n; i++) {
    const s = (i * L) / n;
    for (let f = d.band && high ? 1 : 0; f < floors; f++) {
      const y = f * fh, one = s + TALL * k;
      if (clear(one, 0.45)) pane(one, 0.8, y + 0.62, y + 2.3, 0.012, luck(one, f));
      for (const [m, at] of PAIRS.entries()) {
        const u = s + at * k;
        if (m === 1 && !high && f) { // a bay window over the yard
          if (!clear(u, 1.15) || ground(u / L) > y + 0.2) continue;
          paint(d.copper); flat(u - 1.1, u + 1.1, y + 0.3, y + 2.6, 0.6); side(u - 1.1, y + 0.3, y + 2.6, 0.6, -1); side(u + 1.1, y + 0.3, y + 2.6, 0.6, 1);
          level(u - 1.1, u + 1.1, y + 0.3, 0.6, -1); level(u - 1.1, u + 1.1, y + 2.6, 0.6, 1);
          for (const o of [-0.62, 0, 0.62]) pane(u + o, 0.54, y + 0.95, y + 2.25, 0.612, luck(u, f));
        } else for (const o of [-0.46, 0.46]) if (clear(u + o, 0.36)) pane(u + o, 0.58, y + 0.95, y + 2.2, 0.012, luck(u, f));
      }
    }
  }
  if (d.band && high) { // the ground floor of concrete: broad panes in dark frames, side by side
    const many = Math.round((L - 3) / 1.5), w = (L - 3) / many;
    for (let i = 0; i < many; i++) { const u = 1.5 + (i + 0.5) * w; if (ground(u / L) < 1 && !doors.some((o) => Math.abs(o - u) < 1.7)) pane(u, w - 0.14, 1.15, 2.6, 0.012, luck(u, 0), d.band); }
  }
  for (const u of doors) {
    const g = ground(u / L), o = mapped.length || g > 0.4 ? g : 0, y = Math.max(o + 0.02, g + 0.04); // where the lawn climbs the wall, the door climbs with it; a mapped one stands on the ground
    paint(d.door); flat(u - 0.85, u + 0.85, Math.min(y, o + 0.4), o + 2.35, 0.02);
    paint('#4a5a60', LAMPLIT, 255); // the stairwell is lit all night
    flat(u - 0.72, u + 0.1, y + 0.25, o + 2.2, 0.03); flat(u + 0.22, u + 0.72, y + 0.25, o + 2.2, 0.03);
    const a = o + 2.48, b = o + 2.62;
    paint(d.edge); flat(u - 1.1, u + 1.1, a, b, 0.9); side(u - 1.1, a, b, 0.9, -1); side(u + 1.1, a, b, 0.9, 1); level(u - 1.1, u + 1.1, a, 0.9, -1); level(u - 1.1, u + 1.1, b, 0.9, 1);
    for (let f = 1; f < floors; f++) if (f * fh - 0.65 > b - 0.35) pane(u, 1.1, Math.max(b + 0.1, f * fh - 0.55), f * fh + 1.25, 0.012, luck(u, f)); // the landings
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
}
