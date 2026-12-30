// Stacks of balconies set where a photo shows them: two or more side by side on a pale field of the wall between upright screens, single ones at given places, or
// three-cornered ones with a small roof of their own; and stretches of a wall in another material (Brunnsbo). A look asks for it with `dress: { stacks: [ … ] }`.
// All of it is flat pieces in the mesh of the walls, so it costs no draw calls.
import { MODERN, PLAIN, LAMELLA, ENTRANCES, F_BRICK, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT), RAIL = 0.95, WHITE = '#e6e4de';

const DOORWAY = 0.8; // m to each side of the middle of an entrance

/** Where a group `wide` metres across that was measured at `s` begins on a wall of `L` metres: there, or as far aside as it must to leave the entrances free, whose middles are at `doors`. */
export function besideDoors(s, wide, L, doors) {
  s = Math.max(0.2, Math.min(s, L - wide - 0.2));
  for (const m of doors) if (m + DOORWAY > s && m - DOORWAY < s + wide) s = m < s + wide / 2 ? m + DOORWAY : m - DOORWAY - wide;
  return s;
}

/**
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. Each entry of `rows` is for the walls that face `to`, [east, north], and, with `away`, that also
 * look away from this point [east, north] in the yard:
 * `every`: about so many metres from one group of balconies to the next, on whole bays and beside the doors, or `at`: points [east, north] within 3 m of the wall, for
 * single ones, each before the window it is nearest to, or `u`: where the middle of the only group is, as a part of the wall's length.
 * `min`, `max`: only on walls of so many metres.
 * `from`: the floor of the lowest balcony, where the ground lies high above the foot of the house; below it the wall stays as it is.
 * `clear`: every group begins at the lowest floor that leaves so many metres above the ground at the wall, and not at all where only the uppermost would.
 * `cover`: `field` reaches over so many whole bays, and a group placed with `at` stands in the middle of them, so that no window beside it is cut.
 * `kept`: a group placed with `at` stays there, or just beside an entrance, `middles` as parts of the wall; its `field` reaches to the edges of the bays that it touches, but not over an entrance.
 * `back`: another colour on the part of the field that is as wide as the balconies.
 * `n`, `w`, `gap`: balconies in a group, width of one, wall between them. `deep`: how far they stand out. `rail`: their colour.
 * `field`: colour of the wall behind them, with a glazed door and a window to each balcony. `between`: colour of the strip between two. `screen`: colour of the uprights at their sides. `tooth`: three-cornered, deepest at the right-hand end, or with -1 at
 * the left-hand one. `top`: a small roof over the uppermost one, in this colour.
 * `panels`: { from, upto, col, brick, win, low }, parts of the length from the ground to the eaves, `win`: one window up the middle on each floor, `low`: metres that
 * a coloured one goes on below the floor of the house, where the street falls.
 */
export function dressStacks(t, rows, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, middles = [], seed, col, cap, ground }) {
  const nx = uy, ny = -ux, fh = eaves / floors;
  const P = (u, y, o, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * o, base + y, -(ay + uy * u + ny * o), a, b, l, e);
  const paint = (hex, flags = F_RAISED) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, flags); };
  const flat = (u0, u1, y0, y1, o) => { t.setNormal(nx, 0, -ny); P(u0, y0, o); P(u1, y0, o); P(u1, y1, o); P(u0, y1, o); t.quad(); };
  const pane = (u0, u1, y0, y1, o, own) => {
    const H = y1 - y0, W = Math.max(1, Math.round((u1 - u0) / 1.1)) * 1.35;
    paint(WHITE); flat(u0 - 0.06, u1 + 0.06, y0 - 0.06, y1 + 0.06, o);
    t.setFac(MODERN, own, 2, LAMPLIT); t.setNormal(nx, 0, -ny);
    const l = Math.max(2.7, W); P(u0, y0, o + 0.01, 0, H, l, 2 * H); P(u1, y0, o + 0.01, W, H, l, 2 * H); P(u1, y1, o + 0.01, W, 2 * H, l, 2 * H); P(u0, y1, o + 0.01, 0, 2 * H, l, 2 * H); t.quad();
  };
  /** An upright plate from (u0, o0) to (u1, o1), seen from both sides. Its front looks the way the wall does when it runs along the wall. */
  const plate = (u0, o0, u1, o1, y0, y1) => {
    const l = Math.hypot(u1 - u0, o1 - o0), a = -(o1 - o0) / l, b = (u1 - u0) / l, vx = ux * a + nx * b, vy = uy * a + ny * b;
    t.setNormal(vx, 0, -vy); P(u0, y0, o0); P(u1, y0, o1); P(u1, y1, o1); P(u0, y1, o0); t.quad();
    const i = 0.04; t.setNormal(-vx, 0, vy); P(u1 - a * i, y0, o1 - b * i); P(u0 - a * i, y0, o0 - b * i); P(u0 - a * i, y1, o0 - b * i); P(u1 - a * i, y1, o1 - b * i); t.quad();
  };
  const skirt = (c, y0, y1) => { for (let k = 0; k + 1 < c.length; k++) plate(...c[k], ...c[k + 1], y0, y1); };
  /** A level plate over the corners [u, out], from the wall at the left-hand end round to the wall at the other. */
  const level = (c, y, s) => { const q = c.length === 3 ? [...c, c[2]] : c; t.setNormal(0, s, 0); for (const [u, o] of s > 0 ? q : [...q].reverse()) P(u, y, o); t.quad(); };
  const luck = (u, f) => Math.floor(hash01((ax + ux * u) * 1.7 + (ay + uy * u) * 3.1 + f * 7.9) * 254);
  const doors = new Set(), entrances = middles.map((m) => m * L);
  if (door) for (let b = (door - 1) % ENTRANCES; b < bays; b += ENTRANCES) doors.add(b);

  for (const r of rows) {
    if (nx * r.to[0] + ny * r.to[1] < 0.8 || L < (r.min ?? 0) || L > (r.max ?? Infinity)) continue;
    if (r.away && nx * (ax + (ux * L) / 2 - r.away[0]) + ny * (ay + (uy * L) / 2 - r.away[1]) < 0) continue;
    for (const p of r.panels ?? []) {
      const a = p.from * L, b = p.upto * L, m = (a + b) / 2;
      if (p.brick) { t.setColor(col); t.setFac(LAMELLA | (15 << 4), seed, floors, F_BRICK); t.setNormal(nx, 0, -ny); P(a, 0, 0.012, a, 0, L, eaves); P(b, 0, 0.012, b, 0, L, eaves); P(b, eaves, 0.012, b, eaves, L, eaves); P(a, eaves, 0.012, a, eaves, L, eaves); t.quad(); }
      else { paint(p.col, 0); flat(a, b, -(p.low ?? 0), eaves, 0.02); }
      if (p.win) for (let f = 0; f < floors; f++) pane(m - p.win / 2, m + p.win / 2, f * fh + 0.85, f * fh + 2.2, 0.03, luck(m, f));
    }
    const { n = 1, w, gap = 0, deep = 1.3, rail = WHITE, field, between, screen, tooth, top, clear, cover, kept, back } = r, bw = L / bays, wide = n * w + (n - 1) * gap;
    const outline = (a, b, d) => (tooth ? [[a, 0], [tooth > 0 ? b : a, d], [b, 0]] : [[a, 0], [a, d], [b, d], [b, 0]]);
    const starts = [];
    if (r.u !== undefined) starts.push(r.u * L - wide / 2);
    else if (r.at) {
      if (bays) for (const [x, y] of r.at) {
        const u = (x - ax) * ux + (y - ay) * uy;
        if (u > 0 && u < L && Math.abs((x - ax) * nx + (y - ay) * ny) < 3) starts.push(kept ? besideDoors(u - wide / 2, wide, L, entrances) : (cover % 2 === 0 ? Math.round(u / bw) : Math.floor(u / bw) + 0.5) * bw - wide / 2); // before a window of the shader's, or between two
      }
    } else if (r.every && L > wide + 8 && bays) {
      // From the edge of one bay to that of another, so that no window of the wall is cut in half, and never over a door.
      const span = Math.max(1, Math.round(wide / bw)), groups = Math.max(1, Math.round(L / r.every));
      for (let i = 0, last = 0; i < groups; i++) {
        let b = Math.max(last, Math.round(((i + 0.5) * bays) / groups - span / 2));
        while (b + span <= bays && [...Array(span)].some((_, k) => doors.has(b + k))) b++;
        if (b + span > bays) break;
        starts.push((b + span / 2) * bw - wide / 2);
        last = b + span;
      }
    }
    for (let s of starts) {
      const before = entrances.filter((m) => m < s + wide / 2), after = entrances.filter((m) => m > s + wide / 2);
      const [f0, f1] = kept ? [Math.max(Math.floor(s / bw + 0.05) * bw, ...before.map((m) => m + DOORWAY)), Math.min(L, Math.ceil((s + wide) / bw - 0.05) * bw, ...after.map((m) => m - DOORWAY))]
        : cover ? [-1, 1].map((e) => Math.max(0, Math.min(L, s + wide / 2 + (e * cover * bw) / 2))) : [];
      if (!kept) s = Math.max(0.2, Math.min(s, L - wide - 0.2)); // not past the corner of the house
      if (r.every && [...doors].some((b) => { const m = (b + 0.5) * bw; return m > s - 0.95 && m < s + wide + 0.95; })) continue; // moved in from the corner, it would cover the edge of a door
      const from = clear ? Math.max(r.from ?? 1, Math.ceil((Math.max(...[0, 0.5, 1].map((q) => ground((s + wide * q) / L))) + clear + 0.2) / fh)) : r.from;
      if (clear && from > floors - 2) continue;
      const low = from ? from * fh - 0.2 : 0.1;
      if (field) { paint(field, 0); flat(f0 ?? s - 0.15, f1 ?? s + wide + 0.15, low, eaves - 0.05, 0.02); }
      if (back) { paint(back, 0); flat(s, s + wide, low, eaves - 0.05, 0.025); }
      if (between) { paint(between); for (let i = 1; i < n; i++) flat(s + i * (w + gap) - gap, s + i * (w + gap), low, eaves - 0.4, 0.025); }
      for (let i = 0; i < n; i++) {
        const a = s + i * (w + gap), b = a + w;
        const [d0, d1, w0, w1] = i % 2 ? [a + 0.2, a + 1.05, a + 1.3, b - 0.3] : [b - 1.05, b - 0.2, a + 0.3, b - 1.3]; // door, window
        if (field) for (let f = from ?? 0; f < floors; f++) { const y = f * fh; pane(d0, d1, y + 0.1, y + 2.2, 0.03, luck(a, f)); pane(w0, w1, y + 0.9, y + 2.2, 0.03, luck(a, f)); }
        const edge = outline(a, b, deep);
        for (let f = from ?? 1; f < floors; f++) {
          const y = f * fh;
          paint('#c9c7c0'); level(edge, y - 0.18, -1); level(edge, y, 1);
          paint(rail, 0); skirt(edge, y - 0.2, y + RAIL);
        }
        if (top) {
          const roof = outline(a - 0.05, b + 0.05, deep + 0.2);
          paint(top); level(roof, eaves - 0.12, 1);
          paint(WHITE); level(roof, eaves - 0.3, -1); skirt(roof, eaves - 0.32, eaves - 0.1);
        }
        if (screen) { paint(screen, 0); for (const u of i && gap < 0.3 ? [b] : [a, b]) plate(u, 0, u, deep * 0.85, from ? low : fh * 0.96, eaves - 0.08); }
      }
    }
  }
  t.setNormal(nx, 0, -ny); t.setColor(col);
}

/** Upright screens at both sides of a stack of balconies, `wide` metres to each side of (x, z), from `from` to `to` in world height; the wall runs along the unit vector (dx, dy). `balcony.screen` in ../suburbs.js. */
export function sideScreens(t, x, z, dx, dy, wide, from, to, seed) {
  const DEEP = 1.1, THICK = 0.05, nx = dy, nz = dx;
  t.setDepth(0); t.setFac(PLAIN, seed, 1, F_RAISED);
  for (const side of [-1, 1]) for (const face of [-1, 1]) {
    const u = side * wide + (face * THICK) / 2, px = x + dx * u, pz = z - dy * u, ends = face > 0 ? [DEEP, 0] : [0, DEEP];
    t.setNormal(dx * face, 0, -dy * face);
    for (const [o, y] of [[ends[0], from], [ends[1], from], [ends[1], to], [ends[0], to]]) t.vert(px + nx * o, y, pz + nz * o, 1, 1, 2, 9);
    t.quad();
  }
  t.setNormal(nx, 0, nz);
  for (const side of [-1, 1]) {
    for (const [u, y] of [[-1, from], [1, from], [1, to], [-1, to]]) { const at = side * wide + (u * THICK) / 2; t.vert(x + dx * at + nx * DEEP, y, z - dy * at + nz * DEEP, 1, 1, 2, 9); }
    t.quad();
  }
}
