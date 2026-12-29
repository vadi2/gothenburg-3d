// The fronts of row houses, home by home: every other home is the mirror image of its neighbour, so that doors, garages and balconies
// stand in pairs. The wall behind is one without windows (`blind`); everything on it is flat pieces and boxes in the mesh of the walls.
import { LAMELLA, MODERN, PLAIN, F_RAISED, DOOR_SHIFT, HOME, GARAGE_DOORS } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);

/**
 * A look's `terrace` is { unit, white, fronts: [{ to, parts }] }: metres from home to home, the colour of the window frames, and what each
 * home has on the walls that face `to` [east, north]. A part is { u, w } from the edge of the home that it shares with its twin, and
 * { win: panes, y: [from, to] }, { board: colour, y } a field of boards (`raised`: one that starts above the ground, without splashes along its foot; `smooth`: a sheet or render instead of boards; a list of colours: one of them by chance for every front of a home), { door: colour, over: 1 with a light above it, glass: 1 with a pane in it },
 * { balcony: colour of the front, y: its floor, deep } or { box: colour, roof, h, deep, door: colour of the garage door, canopy: how much further its roof runs }.
 * A box with `win` and `y` has a window instead of the garage door. `off`: how far out from the wall a box stands (a shed in the garden), or how
 * far behind it a window lies (below 0, in the wall behind a terrace). Without `door` and `roof` a box is a fence. `alike` homes are not mirrored; a part with `once` is only on the first one of a wall. `off` on a board: so much further out. A front can have a `unit` of its own.
 * { canopy: colour, y: its underside, deep } is a flat little roof over a door.
 * { porch: colour, y, deep } is a roof of sheet on white posts along the front, `y` its edge at the wall, 0.2 m lower at the posts.
 * Instead of `fronts` a look can have `homes`, [{ line: [x0, y0, x1, y1], parts }], for homes that have to meet something else, as the terraces on the roof: the front of
 * each in metres east and north, in the way the wall runs, the house on the left; a wall takes the parts that lie on it.
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `shut(s)`: another building stands within a metre of that part of it, 0 to 1, a porch say: no door there. Returns where the doors are, in metres along it; `solid` gets
 * the outline [x, z, ...] of every box.
 */
export function dressTerrace(t, d, { ax, ay, ux, uy, L, base, bottom, col, cap, shut, ground }, solid) {
  const nx = uy, nz = ux, front = d.fronts?.find((f) => nx * f.to[0] - nz * f.to[1] > 0.8), doors = [];
  const placed = d.homes?.flatMap(({ line: [x0, y0, x1, y1], parts }) => {
    const s0 = (x0 - ax) * ux + (y0 - ay) * uy, s1 = (x1 - ax) * ux + (y1 - ay) * uy, far = Math.abs(((x0 + x1) / 2 - ax) * uy - ((y0 + y1) / 2 - ay) * ux);
    const on = parts.filter((p) => s0 + p.u > -0.05 && s0 + p.u + p.w < L + 0.05);
    return s1 - s0 > 0.8 * Math.hypot(x1 - x0, y1 - y0) && far < 1.5 && on.length ? [{ s0, parts: on }] : [];
  });
  const unit = front?.unit ?? d.unit;
  if (placed ? !placed.length : !front || L < unit * 0.8) return doors;
  const P = (u, y, out, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, a, b, l, e);
  const flat = (u0, u1, y0, y1, out, s = 1) => { const w = u1 - u0, h = y1 - y0, [a, b] = s > 0 ? [u0, u1] : [u1, u0]; t.setNormal(nx * s, 0, nz * s); P(a, y0, out, 0, 0, w, h); P(b, y0, out, w, 0, w, h); P(b, y1, out, w, h, w, h); P(a, y1, out, 0, h, w, h); t.quad(); };
  const side = (u, y0, y1, o0, o1, s) => { t.setNormal(ux * s, 0, -uy * s); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; const w = Math.abs(o1 - o0), h = y1 - y0; P(u, y0, a, 0, 0, w, h); P(u, y0, b, w, 0, w, h); P(u, y1, b, w, h, w, h); P(u, y1, a, 0, h, w, h); t.quad(); };
  const level = (u0, u1, y, o0, o1, s) => { t.setNormal(0, s, 0); const [a, b] = s > 0 ? [o1, o0] : [o0, o1]; P(u0, y, a); P(u1, y, a); P(u1, y, b); P(u0, y, b); t.quad(); };
  const paint = (hex, flags = F_RAISED, own = 90, count = 1) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, own, count, flags); };
  const slab = (u0, u1, y0, y1, out, from = 0) => { flat(u0, u1, y0, y1, out); side(u0, y0, y1, from, out, -1); side(u1, y0, y1, from, out, 1); level(u0, u1, y0, from, out, -1); level(u0, u1, y1, from, out, 1); };
  const low = (u) => ground(Math.min(1, Math.max(0, u / L)));
  const pane = (u0, u1, y0, y1, n, own, o) => {
    if (low((u0 + u1) / 2) > y0 + 0.1) return; // the lawn reaches over its sill
    const H = y1 - y0, to = n * 1.35, l = Math.max(2, n) * 1.35;
    paint(d.white); flat(u0 - 0.08, u1 + 0.08, y0 - 0.08, y1 + 0.08, o);
    t.setFac(MODERN, own, 2, LAMPLIT); t.setNormal(nx, 0, nz);
    P(u0, y0, o + 0.01, 0, H, l, 2 * H); P(u1, y0, o + 0.01, to, H, l, 2 * H); P(u1, y1, o + 0.01, to, 2 * H, l, 2 * H); P(u0, y1, o + 0.01, 0, 2 * H, l, 2 * H); t.quad();
    paint(d.white); for (let i = 1; i < n; i++) { const u = u0 + (i * (u1 - u0)) / n; flat(u - 0.035, u + 0.035, y0, y1, o + 0.018); }
  };
  t.setDepth(0);

  const homes = placed?.length ?? Math.max(1, Math.round(L / unit)), w = L / homes, k = w / unit;
  for (let i = 0; i < homes; i++) {
    const at = placed ? (p) => [placed[i].s0 + p.u, placed[i].s0 + p.u + p.w] : (p) => { const a = p.u * k, b = (p.u + p.w) * k; return i % 2 || d.alike ? [i * w + a, i * w + b] : [(i + 1) * w - b, (i + 1) * w - a]; };
    const luck = (n) => Math.floor(hash01((ax + ux * i * w) * 1.7 + (ay + uy * i * w) * 3.1 + n * 7.9) * 254);
    (placed?.[i] ?? front).parts.forEach((p, n) => {
      if (p.once && i) return;
      const [u0, u1] = at(p), mid = (u0 + u1) / 2, g = Math.min(0.5, low(mid));
      if (p.win && !p.box) pane(u0, u1, p.y[0], p.y[1], p.win, luck(p.y[0] > 2.4 ? 1 : 0), 0.05 + (p.off ?? 0));
      else if (p.board) {
        paint(Array.isArray(p.board) ? p.board[luck(5) % p.board.length] : p.board, p.raised ? F_RAISED : 0);
        if (p.smooth) t.setFac(LAMELLA | (15 << 4), 90, 1, p.raised ? F_RAISED : 0);
        flat(u0, u1, Math.max(p.y[0], bottom - base), p.y[1], 0.03 + (p.off ?? 0));
      } else if (p.canopy && !p.box) { paint(p.canopy); slab(u0, u1, p.y, p.y + 0.12, p.deep); }
      else if (p.balcony) {
        paint('#d9d8d2'); slab(u0, u1, p.y - 0.2, p.y, p.deep);
        paint(p.balcony); flat(u0, u1, p.y - 0.05, p.y + 0.95, p.deep + 0.03); side(u0, p.y, p.y + 0.95, 0, p.deep, -1); side(u1, p.y, p.y + 0.95, 0, p.deep, 1);
        t.setNormal(-nx, 0, -nz); P(u1, p.y, p.deep + 0.01); P(u0, p.y, p.deep + 0.01); P(u0, p.y + 0.95, p.deep + 0.01); P(u1, p.y + 0.95, p.deep + 0.01); t.quad();
        side(u0 + 0.02, p.y, p.y + 0.95, 0, p.deep, 1); side(u1 - 0.02, p.y, p.y + 0.95, 0, p.deep, -1);
      } else if (p.porch) {
        const fall = 0.2, out = p.deep - 0.15, posts = Math.max(1, Math.round((u1 - u0) / 3.5)), slope = Math.hypot(fall, p.deep);
        paint(p.porch);
        for (const [y, s] of [[p.y, 1], [p.y - 0.12, -1]]) {
          t.setNormal((nx * fall * s) / slope, (p.deep * s) / slope, (nz * fall * s) / slope);
          const [a, b] = s > 0 ? [u0, u1] : [u1, u0]; P(a, y - fall, p.deep); P(b, y - fall, p.deep); P(b, y, 0); P(a, y, 0); t.quad();
        }
        paint(d.white); slab(u0, u1, p.y - 0.34, p.y - fall, p.deep, p.deep - 0.06);
        for (let j = 0; j <= posts; j++) {
          const u = u0 + 0.06 + ((u1 - u0 - 0.12) * j) / posts, foot = low(u), top = p.y - 0.3;
          for (const s of [1, -1]) { flat(u - 0.06, u + 0.06, foot, top, out + 0.06 * s, s); side(u + 0.06 * s, foot, top, out - 0.06, out + 0.06, s); }
        }
      } else if (p.box) {
        const foot = bottom - base, off = p.off ?? 0, out = off + p.deep, reach = p.canopy ?? 0, [r0, r1] = i % 2 ? [u0, u1 + reach] : [u0 - reach, u1];
        paint(p.box, 0); flat(u0, u1, foot, p.h, out); side(u0, foot, p.h, off, out, -1); side(u1, foot, p.h, off, out, 1);
        if (off) flat(u0, u1, foot, p.h, off, -1);
        if (!p.roof) level(u0, u1, p.h, off, out, 1);
        if (p.win) pane(u0 + 0.35, u1 - 0.35, p.y[0], p.y[1], p.win, luck(0), out + 0.02);
        else if (p.door) { paint(p.door, F_RAISED, luck(9), GARAGE_DOORS); flat(u0 + 0.35, u1 - 0.35, low(mid), p.h - 0.3, out + 0.02); }
        if (p.roof) { paint(p.roof); slab(r0, r1, p.h, p.h + 0.16, out + 0.25, off && off - 0.25); }
        solid.push([[u0, off], [u1, off], [u1, out], [u0, out]].flatMap(([u, o]) => [ax + ux * u + nx * o, -ay - uy * u + nz * o]));
      } else if (![u0, mid, u1].some((u) => shut(u / L))) {
        paint(d.white); flat(u0 - 0.09, u1 + 0.09, Math.min(0, g), g + (p.over ? 2.6 : 2.2), 0.04);
        paint(p.door, F_RAISED, luck(n)); flat(u0, u1, Math.min(0, g) + 0.03, g + 2.1, 0.05);
        if (p.glass) pane(u0 + 0.2, u1 - 0.2, g + 0.6, g + 1.9, 1, luck(n), 0.06);
        if (p.over) { paint('#46545a', LAMPLIT, 250); flat(u0, u1, g + 2.18, g + 2.52, 0.05); }
        doors.push(mid);
      }
    });
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
  return doors;
}
