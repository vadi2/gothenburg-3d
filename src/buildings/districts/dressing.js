// What some post-war fronts carry on top of their wall: awnings and white panels at the windows (`sill`: also below them, metres high), a thin row of windows under the
// edge of the roof, upright slats before a set-back ground floor, round awnings over a restaurant (`domes`), upright
// piers of brick (`piers`, `from` a height), slits of light in a closed wall of `boards` (`slits`), boards `between` two windows,
// a sloping ledge of sheet along the first floor (`ledge`) and upright strips where two walls meet (`joints`), both only on walls that face `to`. A look asks for them with `dress`. All of it is a few flat
// pieces in the mesh of the walls, so it costs no draw calls. Windows follow the shader's grid for offices of brick.
import { ENTRANCES, LAMELLA, MODERN, PLAIN, WOOD, F_BRICK, F_RAISED } from '../styles.js';
import { hash01 } from '../../core/geo.js';
import { dressKiosk } from './kiosks.js';

const HIGH_ROW = 0.95, CLOSED = LAMELLA | (15 << 4); // m, height of the thin row; a wall without windows

/**
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `door` counts from 1, 0 for none; `col` is the wall's colour,
 * `cap` a colour to work with.
 */
export function dress(t, d, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, seed, col, cap }) {
  if (d.kiosk) { dressKiosk(t, d.kiosk, { ax, ay, ux, uy, L, base, eaves, cap }); t.setNormal(uy, 0, ux); t.setColor(col); return; }
  if (L < (d.min ?? 6) || bays < 3) return;
  const bw = L / bays, cell = eaves / floors, mid = Math.min(1.75, cell * 0.56), nx = uy, nz = ux;
  const at = (u, y, out, tu = 1, tv = 1, tl = 2, te = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, tu, tv, tl, te);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); at(u0, y0, out); at(u1, y0, out); at(u1, y1, out); at(u0, y1, out); t.quad(); };
  const paint = (hex) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, F_RAISED); };
  /** An upright piece from (a, out p) to (c, out q), with the wall's own pattern from `s` to `e` metres along it. */
  const clad = (a, p, s, c, q, e, y0, y1) => { at(a, y0, p, s, y0, L, eaves); at(c, y0, q, e, y0, L, eaves); at(c, y1, q, e, y1, L, eaves); at(a, y1, p, s, y1, L, eaves); t.quad(); };
  const portal = (b) => door && Math.abs(b - door + 1) <= 1;
  t.setDepth(0);

  const facing = !d.to || nx * d.to[0] + nz * d.to[1] > 0.5;
  if (d.joints && facing) {
    // Rendered strips up the wall at both its ends, and one under the edge of the roof.
    const w = d.joints.width;
    paint(d.joints.col); flat(0, w, cell, eaves, 0.05); flat(L - w, L, cell, eaves, 0.05); flat(w, L - w, eaves - 0.55, eaves, 0.05);
  }
  if (d.ledge && facing) {
    const y = d.ledge.at ?? cell, out = 1.5, s = 0.94, c = 0.34;
    paint(d.ledge.col); flat(0, L, y - 0.35, y, out);
    t.setNormal(nx * c, s, nz * c); at(0, y, out); at(L, y, out); at(L, y + 0.55, 0.02); at(0, y + 0.55, 0.02); t.quad();
    t.setNormal(0, -1, 0); at(L, y - 0.35, out); at(0, y - 0.35, out); at(0, y - 0.35, 0.02); at(L, y - 0.35, 0.02); t.quad();
  }
  if (d.domes && L >= 20) {
    // A round awning over every window of the ground floor: a quarter of a flattened ball, seen from below too.
    const R = Math.min(1.25, bw * 0.42), H = 0.95, y0 = Math.min(cell - H - 0.15, mid + cell * 0.12), AROUND = 8, UP = 3;
    const spot = (u, i, j) => {
      const a = (i / AROUND) * Math.PI, e = (j / UP) * Math.PI / 2, s = Math.cos(a) * Math.cos(e), o = Math.sin(a) * Math.cos(e);
      t.setNormal(ux * s + nx * o, Math.sin(e), -uy * s + nz * o); at(u + s * R, y0 + Math.sin(e) * H, 0.03 + o * R);
    };
    paint(d.domes);
    for (let b = 0; b < bays; b++) {
      const u = (b + 0.5) * bw;
      for (let i = 0; i < AROUND; i++) for (let j = 0; j < UP; j++) {
        spot(u, i, j); spot(u, i + 1, j); spot(u, i + 1, j + 1); spot(u, i, j + 1); t.quad();
        spot(u, i + 1, j); spot(u, i, j); spot(u, i, j + 1); spot(u, i + 1, j + 1); t.quad();
      }
    }
  }
  if (d.panel) {
    const w = bw * 0.36, h = cell * 0.29, lit = nx * -0.6 + nz * 0.8 > 0.1; // awnings only where the sun gets at the windows
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
      if (!f && portal(b)) continue;
      const u = (b + 0.5) * bw, top = f * cell + mid + h;
      paint(d.panel); flat(u - w, u + w, top - 0.42, top, 0.015);
      if (d.sill && f) flat(u - w, u + w, f * cell + mid - h - d.sill, f * cell + mid - h, 0.015);
      if (!lit || !d.awning || hash01(b * 7.3 + f * 31.7 + seed + L) > 0.5) continue;
      const y1 = top - 0.36, y0 = y1 - 0.62, out = 0.62, a = u - w - 0.03, c = u + w + 0.03;
      paint(d.awning);
      t.setNormal(nx * 0.7, 0.7, nz * 0.7); at(a, y0, out); at(c, y0, out); at(c, y1, 0.03); at(a, y1, 0.03); t.quad();
      t.setNormal(nx * 0.7, -0.7, nz * 0.7); at(c, y0, out - 0.01); at(a, y0, out - 0.01); at(a, y1, 0.02); at(c, y1, 0.02); t.quad(); // from below
      flat(a, c, y0 - 0.14, y0, out); // the cloth hangs over its front bar
    }
  }
  if (d.between) {
    // Boards that join two windows of a block of flats side by side; sizes as for LAMELLA in facade-shader.js.
    // A stairwell has its windows between the floors, with the door below them: on a long wall there is one in every fifth bay.
    const wells = L > 14 && floors > 2, stairs = (b, f) => door && (wells ? (b - door + 1) % ENTRANCES === 0 : !f && b === door - 1);
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays - 1; b += 3) {
      if (stairs(b, f) || stairs(b + 1, f)) continue;
      paint(d.between); flat((b + 0.5) * bw + 0.88, (b + 1.5) * bw - 0.88, f * cell + mid - 0.65, f * cell + mid + 0.65, 0.015);
    }
  }
  if (d.high) {
    // The top floor is closed brick with only a thin row of windows right under the edge of the roof.
    const y1 = eaves - d.high, y0 = y1 - HIGH_ROW, foot = eaves - cell + 0.1, H = HIGH_ROW * 2;
    t.setNormal(nx, 0, nz); t.setColor(col); t.setFac(CLOSED, seed, floors, F_BRICK);
    clad(-0.03, 0.03, 0, L + 0.03, 0.03, L, foot, eaves);
    // Drawn as the upper one of two very low floors.
    t.setFac(MODERN, 200, 2, F_BRICK);
    at(0.3, y0, 0.045, 0, HIGH_ROW, L, H); at(L - 0.3, y0, 0.045, L, HIGH_ROW, L, H); at(L - 0.3, y1, 0.045, L, H, L, H); at(0.3, y1, 0.045, 0, H, L, H); t.quad();
  }
  if (d.piers) {
    // Thin upright piers of brick over the floors of glass, some one floor high and some two, at uneven distances.
    const step = 3.2, n = Math.floor(L / step), out = 0.32, top = eaves - 0.7;
    for (let i = 0; i <= n; i++) {
      const luck = hash01(i * 5.7 + L + seed), w = 0.62, u = Math.min(L - w, i * (L - w) / n + (i && i < n ? (luck - 0.5) * 1.6 : 0));
      const mid = (d.from + top) / 2, y0 = luck > 0.8 ? mid : d.from, y1 = luck < 0.2 ? mid : top;
      t.setColor(cap.set(d.piers)); t.setFac(CLOSED, seed, floors, F_BRICK);
      t.setNormal(-ux, 0, uy); clad(u, 0, 0, u, out, out, y0, y1);
      t.setNormal(ux, 0, -uy); clad(u + w, out, 0, u + w, 0, out, y0, y1);
      t.setNormal(nx, 0, nz); clad(u, out, u, u + w, out, u + w, y0, y1);
    }
  }
  if (d.slits) {
    // A closed wall of dark boards over a floor of glass, with narrow upright slits of light scattered over it.
    t.setNormal(nx, 0, nz); t.setColor(cap.set(d.boards)); t.setFac(WOOD | (15 << 4), seed, floors, 0); clad(-0.05, 0.05, 0, L + 0.05, 0.05, L, d.from, eaves);
    paint(d.slits);
    for (let i = 0, n = Math.floor(L / 1.6); i < n; i++) {
      const u = (i + 0.3 + 0.4 * hash01(i * 3.1 + L)) * (L / n), y = 4.8 + hash01(i * 9.7 + L + 1) * (eaves - 9.2);
      flat(u, u + 0.13, y, y + 3, 0.09);
    }
  }
  if (d.slats && L > 18) {
    const free = [door ? (door - 2) * bw : L, door ? (door + 1) * bw : L], top = cell - 0.3;
    for (const [a, c] of [[0.4, free[0]], [free[1], L - 0.4]]) {
      if (c - a < 1) continue;
      paint('#2c3330'); flat(a, c, 0.05, top, 0.02);
      paint(d.slats);
      for (let u = a + 0.1, n = Math.floor((c - a) / 0.42), i = 0; i < n; i++) flat(u + i * 0.42, u + i * 0.42 + 0.15, 0.05, top, 0.1);
      flat(a, c, top - 0.02, top + 0.14, 0.12);
    }
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
}
