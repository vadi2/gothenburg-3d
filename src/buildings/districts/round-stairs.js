// Half-round stair towers before a wall, clad in pale sheet, with a band of glass on every landing and the entrance in front under a thin canopy (the bent slabs of Mistralen).
// A look asks for them with `dress: { rounds: { at, r, wall, glass, door, lid } }`, `at`: the middles on the wall, [east, north] in metres, and how high over the ground it begins if a lower house stands under it: it has no door then. The house itself is then `shut`.
import { MODERN, PLAIN, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const BACK = 0.35, N = 8, LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT); // flat pieces to a half circle, an even number: the door takes the two in the middle

/** One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres, `ground(s)`: how far the ground lies over `base` at a part of it.
 * `solid` gets the outline [x, z, ...] of each tower, `entrances` the place x, z of its door. Draws those of the towers that stand on it. */
export function dressRounds(t, { at, r, wall, glass, door, lid }, { ax, ay, ux, uy, L, base, eaves, floors, seed, cap, ground, solid, entrances }) {
  const nx = uy, ny = -ux, fh = eaves / floors, top = eaves - 0.12;
  const paint = (hex) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, F_RAISED); };
  for (const [x, y, from = 0] of at) {
    const s = (x - ax) * ux + (y - ay) * uy;
    if (s < 0 || s >= L || Math.abs((x - ax) * nx + (y - ay) * ny) > 1) continue;
    // Counter-clockwise seen from above, from the far end of the wall round to the near one.
    const spot = (k, q) => { const a = (k / N) * Math.PI, u = s - Math.cos(a) * q, o = Math.sin(a) * q; return [ax + ux * u + nx * o, -(ay + uy * u + ny * o)]; };
    const rim = (k, q, h, U = 0, V = 0, W = 1, H = 1) => { const [px, pz] = spot(k, q); t.vert(px, base + h, pz, U, V, W, H); };
    const face = (k) => { const a = ((k + 0.5) / N) * Math.PI, u = -Math.cos(a), o = Math.sin(a); t.setNormal(ux * u + nx * o, 0, -(uy * u + ny * o)); };
    const strip = (from, upto, y0, y1, q) => { for (let k = from; k < upto; k++) { face(k); rim(k, q, y0); rim(k + 1, q, y0); rim(k + 1, q, y1); rim(k, q, y1); t.quad(); } };
    const disc = (q, h, up) => { t.setNormal(0, up, 0); for (let k = 0; k < N; k += 2) { const p = [k, k + 1, k + 2]; if (up < 0) p.reverse(); for (const i of p) rim(i, q, h); rim(N / 2, 0, h); t.quad(); } };
    // Where the wall bends away beside the tower, its edge would end in the air: both go on for BACK metres behind the wall's line.
    const point = (u, o, h) => t.vert(ax + ux * (s + u) + nx * o, base + h, -(ay + uy * (s + u) + ny * o), 0, 0, 1, 1);
    const sides = (q, y0, y1) => { for (const [u, o0, o1] of [[-q, -BACK, 0], [q, 0, -BACK]]) { const e = Math.sign(u); t.setNormal(ux * e, 0, -uy * e); point(u, o0, y0); point(u, o1, y0); point(u, o1, y1); point(u, o0, y1); t.quad(); } };
    const panes = (from, upto, y0, y1, luck) => {
      t.setColor(cap.set(glass)); t.setFac(MODERN, luck, 2, LAMPLIT);
      const H = y1 - y0, W = (upto - from) * 1.35;
      for (let k = from; k < upto; k++) { const a = (k - from) * 1.35, b = a + 1.35, q = r + 0.02; face(k); rim(k, q, y0, a, H, W, 2 * H); rim(k + 1, q, y0, b, H, W, 2 * H); rim(k + 1, q, y1, b, 2 * H, W, 2 * H); rim(k, q, y1, a, 2 * H, W, 2 * H); t.quad(); }
    };
    if (!from) solid.push(Array.from({ length: N + 1 }, (_, k) => spot(k, r)).flat());
    if (!from) entrances.push(...spot(N / 2, r));
    const low = Math.min(ground(Math.max(0, s - r) / L), ground(Math.min(L, s + r) / L)), sill = ground(s / L) + 0.05;
    paint(wall); const foot = from ? low + from : low - 1; strip(0, N, foot, top, r); sides(r, foot, top);
    paint(lid); disc(r + 0.12, top, 1); strip(0, N, top - 0.22, top, r + 0.12); disc(r + 0.12, top - 0.22, -1); sides(r + 0.12, top - 0.22, top);
    t.setNormal(0, 1, 0); for (const [u, o] of [[-1, 0], [1, 0], [1, -BACK], [-1, -BACK]]) point(u * (r + 0.12), o, top); t.quad();
    for (let f = 1; f < floors; f++) { const y = f * fh - 0.35; if (y > sill + Math.max(2.6, from + 0.3)) panes(1, N - 1, y, y + 1.15, Math.floor(hash01(x * 1.7 + y * 3.1 + f) * 254)); }
    if (from) continue;
    paint(door); strip(N / 2 - 1, N / 2 + 1, sill, sill + 2.15, r + 0.015);
    panes(N / 2 - 1, N / 2 + 1, sill + 0.5, sill + 2, 120);
    paint(lid);
    // The canopy, a plate from the tower outwards.
    const w = 1.5, y0 = sill + 2.35, y1 = y0 + 0.14, d0 = r * 0.7, d1 = r + 1.1;
    const p = point;
    t.setNormal(nx, 0, -ny); p(-w, d1, y0); p(w, d1, y0); p(w, d1, y1); p(-w, d1, y1); t.quad();
    t.setNormal(ux, 0, -uy); p(w, d1, y0); p(w, d0, y0); p(w, d0, y1); p(w, d1, y1); t.quad();
    t.setNormal(-ux, 0, uy); p(-w, d0, y0); p(-w, d1, y0); p(-w, d1, y1); p(-w, d0, y1); t.quad();
    t.setNormal(0, 1, 0); p(-w, d1, y1); p(w, d1, y1); p(w, d0, y1); p(-w, d0, y1); t.quad();
    t.setNormal(0, -1, 0); p(-w, d0, y0); p(w, d0, y0); p(w, d1, y0); p(-w, d1, y0); t.quad();
  }
  t.setNormal(nx, 0, -ny);
}
