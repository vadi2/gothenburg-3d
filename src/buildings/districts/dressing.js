// What some post-war fronts carry on top of their wall: awnings and white panels at the windows (`sill`: also below them, metres high), a thin row of windows under the
// edge of the roof, upright slats before a set-back ground floor, round awnings over a restaurant (`domes`), upright
// piers of brick (`piers`, `from` a height), slits of light in a closed wall of `boards` (`slits`), boards `between` two windows,
// a sloping ledge of sheet along the first floor (`ledge`) and upright strips where two walls meet (`joints`), both only on walls that face `to`, long bands of windows instead of single ones
// (`ribbon`: { wall: its colour round them, or none for the wall's own look, frame, from, to: metres up, every: bays to a band, rows: 1 for one in every storey, `from` and `to` above its floor, above: the lowest one with bands, pier: metres of wall at each end, ways: 1 to leave the doors of the map open }) two columns under a small gable at the door (`columns`: their colour)
// balconies placed one by one (`stacks`, see balcony-stacks.js), half-round stair towers (`rounds`, see round-stairs.js), and galleries, loggias and bands side by side (`fronts`, see gallery-fronts.js). A look asks for them with `dress`. All of it is a few flat
// pieces in the mesh of the walls, so it costs no draw calls. Windows follow the shader's grid for offices of brick.
import { ENTRANCES, LAMELLA, MODERN, PLAIN, WOOD, F_BRICK, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';
import { dressKiosk } from './kiosks.js';
import { dressStacks } from './balcony-stacks.js';
import { dressRounds } from './round-stairs.js';
import { dressFronts } from './gallery-fronts.js';
import { dressTorpa } from './torpa-bays.js';
import { tools } from './wall-art.js';

const HIGH_ROW = 0.95, CLOSED = LAMELLA | (15 << 4); // m, height of the thin row; a wall without windows

const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT); // a window of a home

/**
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `door` counts from 1, 0 for none; `doors`: the middles of all its entrances, as parts of the wall; `mapped`: the doors of the map, from s0 to s1, in the same parts; `col` is the wall's colour,
 * `cap` a colour to work with, `closed()` sets the wall's own look without its windows. `solid`, `entrances`: as in round-stairs.js.
 */
export function dress(t, d, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, doors, lowDoors, seed, col, cap, ground, closed, mapped = [], gates = [], solid, entrances }) {
  if (d.kiosk) { dressKiosk(t, d.kiosk, { ax, ay, ux, uy, L, base, eaves, cap }); t.setNormal(uy, 0, ux); t.setColor(col); return; }
  if (d.rounds) dressRounds(t, d.rounds, { ax, ay, ux, uy, L, base, eaves, floors, seed, cap, ground, solid, entrances }); // beside its `stacks`
  if (d.stacks) { dressStacks(t, d.stacks, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, middles: [...doors, ...mapped.map((o) => (o.s0 + o.s1) / 2)], seed, col, cap, ground }); if (!d.fronts) return; }
  if (d.fronts) { dressFronts(t, d.fronts, { ax, ay, ux, uy, L, base, eaves, floors, bays, doors, lowDoors, gates, seed, col, cap, ground }); return; }
  if (d.torpa) { dressTorpa(t, d.torpa, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, col, cap }); t.setNormal(uy, 0, ux); t.setColor(col); return; }
  if (d.ribbon ? bays < 1 : L < (d.min ?? 6) || bays < 3) return;
  const bw = L / bays, cell = eaves / floors, mid = Math.min(1.75, cell * 0.56), nx = uy, nz = ux;
  const at = (u, y, out, tu = 1, tv = 1, tl = 2, te = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, tu, tv, tl, te);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); at(u0, y0, out); at(u1, y0, out); at(u1, y1, out); at(u0, y1, out); t.quad(); };
  const paint = (hex) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, F_RAISED); };
  /** An upright piece from (a, out p) to (c, out q), with the wall's own pattern from `s` to `e` metres along it. */
  const clad = (a, p, s, c, q, e, y0, y1) => { at(a, y0, p, s, y0, L, eaves); at(c, y0, q, e, y0, L, eaves); at(c, y1, q, e, y1, L, eaves); at(a, y1, p, s, y1, L, eaves); t.quad(); };
  const portal = (b) => door && Math.abs(b - door + 1) <= 1;
  t.setDepth(0);

  if (d.columns && door) {
    const p = tools(t, { ax, ay, ux, uy, base, cap }), u = (door - 0.5) * bw, OUT = 0.42, TOP = 2.4;
    p.paint(d.columns);
    for (const e of [-1, 1]) { p.box(u + e * 0.8 - 0.09, u + e * 0.8 + 0.09, -0.8, TOP, OUT, OUT - 0.18); p.box(u + e * 0.8 - 0.13, u + e * 0.8 + 0.13, TOP - 0.1, TOP, OUT + 0.04, 0); }
    p.box(u - 1, u + 1, TOP, TOP + 0.22, OUT + 0.06);
    p.quad([[u - 1.05, TOP + 0.22], [u + 1.05, TOP + 0.22], [u, TOP + 0.68], [u, TOP + 0.68]], OUT + 0.06);
    // The two slopes of its roof.
    paint('#8a4b35');
    for (const [a, b] of [[u - 1.1, u], [u, u + 1.1]]) {
      const ya = a < u ? TOP + 0.2 : TOP + 0.72, yb = a < u ? TOP + 0.72 : TOP + 0.2, k = (yb - ya) / (b - a), l = Math.hypot(k, 1);
      t.setNormal(-ux * k / l, 1 / l, uy * k / l); at(a, ya, OUT + 0.12); at(b, yb, OUT + 0.12); at(b, yb, 0); at(a, ya, 0); t.quad();
    }
  }
  if (d.ribbon) {
    // The wall over the shader's windows, then a frame, glass in it and posts, from pier to pier. The bay of the door stays as it is, but not the storeys above it.
    const { wall, frame, from, to, every, rows, above = 0, pier = 0.35, ways } = d.ribbon, EDGE = 0.07;
    for (let f = above; f < (rows ? floors : 1); f++) {
      const up = f * cell, runs = door && !f ? [[0, door - 1], [door, bays]] : [[0, bays]];
      if (ways && !f) for (const o of mapped) { const [a, b] = runs.pop(); runs.push([a, Math.round(o.s0 * bays)], [Math.round(o.s1 * bays), b]); }
      for (const [b0, b1] of runs) {
        if (b1 <= b0) continue;
        if (wall) { paint(wall); flat(b0 * bw, b1 * bw, 0.1, to + 0.13, 0.02); } else {
          // Only over the windows: the rest of the wall keeps the light of the lamp by the door.
          closed(); t.setNormal(nx, 0, nz);
          for (let b = b0; b < b1; b++) { const u = (b + 0.5) * bw, w = Math.min(bw / 2, 0.9); clad(u - w, 0.02, u - w, u + w, 0.02, u + w, up + mid - 1.05, up + Math.min(mid + 1, cell - 0.1)); }
        }
        const n = Math.max(1, Math.round((b1 - b0) / every)), step = ((b1 - b0) * bw) / n;
        for (let i = 0; i < n; i++) {
          const a = b0 * bw + i * step + pier, b = a + step - 2 * pier, panes = Math.max(1, Math.round((b - a) / 1.1)), w = (b - a) / panes;
          // Every band is one window of a home, with a lamp of its own; the shader reads its panes as those of an upper floor.
          const luck = Math.floor(hash01((ax + ux * a) * 1.7 + (ay + uy * a) * 3.1 + f * 7.9) * 254), H = to - from, wide = Math.max(2, panes) * 1.35;
          paint(frame); flat(a, b, up + from, up + to, 0.03);
          for (let k = 0; k < panes; k++) {
            const l = a + k * w + EDGE, r = a + (k + 1) * w - EDGE, y0 = up + from + EDGE, y1 = up + to - EDGE;
            t.setColor(cap.set('#3a4144')); t.setFac(MODERN, rows ? luck : seed, rows ? 2 : 1, rows ? LAMPLIT : 0); t.setNormal(nx, 0, nz);
const [u0, u1, v0, v1, tl, te] = rows ? [k * 1.35, (k + 1) * 1.35, H, 2 * H, wide, 2 * H] : [0.3, 2.7, 0.6, 2.4, 3, 3];
            at(l, y0, 0.04, u0, v0, tl, te); at(r, y0, 0.04, u1, v0, tl, te); at(r, y1, 0.04, u1, v1, tl, te); at(l, y1, 0.04, u0, v1, tl, te); t.quad();
          }
        }
      }
    }
  }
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
    const cuts = [0, ...mapped.flatMap((o) => [o.s0, o.s1]), 1]; // beside the doors of the map
    // Over such a door they begin above its canopy.
    const runs = d.sock ? cuts.slice(1).map((s, i) => [Math.max(0.4, cuts[i] * L), Math.min(L - 0.4, s * L), i % 2 ? mapped[(i - 1) / 2].rise + Math.min(2.72, mapped[(i - 1) / 2].storey * 0.92 + 0.09) + 0.15 : 0.05]) : [[0.4, free[0], 0.05], [free[1], L - 0.4, 0.05]];
    for (const [a, c, low] of runs) {
      if (c - a < 1) continue;
      paint('#2c3330'); flat(a, c, low, top, 0.02);
      paint(d.slats);
      for (let u = a + 0.1, n = Math.floor((c - a) / 0.42), i = 0; i < n; i++) flat(u + i * 0.42, u + i * 0.42 + 0.15, low, top, 0.1);
      flat(a, c, top - 0.02, top + 0.14, 0.12);
    }
    // `sock`: brick below them, down to the ground, beside the doors of the map.
    for (let i = 0; d.sock && i < cuts.length; i += 2) {
      const low = [cuts[i], cuts[i + 1]].map((s) => ground(s) - 0.4), [a, c] = [cuts[i] * L, cuts[i + 1] * L];
      closed(); t.setColor(cap.set(d.sock)); t.setNormal(nx, 0, nz);
      at(a, low[0], 0.03, a, low[0] + 9, L, 30); at(c, low[1], 0.03, c, low[1] + 9, L, 30); at(c, 0.05, 0.03, c, 9.05, L, 30); at(a, 0.05, 0.03, a, 9.05, L, 30); t.quad();
    }
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
}
