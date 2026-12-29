// Balconies let into the wall behind a closed front: `balcony.into` of a look, see suburbs.js. The wall is really open there: extrude.js leaves out such a bay, and this draws all of it from the ground to the eaves.
// Seen on the half rings of Robertshöjd (city museum, Moderna Göteborg, page 160 to 169), later on the blocks of Beryllgatan (docs/reference/grimmered.md); the window and the door in them are guesses.
import { LAMELLA, MODERN, PLAIN, F_BRICK, F_RAISED, ENTRANCES, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const CLOSED = LAMELLA | (15 << 4); // for the shader: a wall without windows
const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);

/** Which bays of a wall have them: as the balconies that hang on a wall, see extrude.js. */
export function loggiaBays(bays, { every = 3, from = 1 }, door) {
  const out = [];
  for (let b = from; b < Math.max(2, from ? bays - 1 : bays); b += every) if (!door || (b - door + 1) % ENTRANCES) out.push(b);
  return out;
}

/** The part of a wall from `s0` to `s1`, parts of its length L: the wall round the openings and what is in them, from the first floor that is clear of the ground; `low`: that may be the ground floor. `deep`: sets how far above the ground a corner stands. */
export function dressLoggia(t, { into, cols, brick, low }, { ax, ay, ux, uy, L, s0, s1, base, bottom, eaves, floors, seed, col, cap, foot, deep, soil }) {
  const nx = uy, nz = ux, fh = eaves / floors, m = ((s0 + s1) / 2) * L, half = Math.min(1.45, (s1 - s0) * L * 0.46), a = m - half, b = m + half;
  const P = (u, y, out, p = 1, q = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, p, q, l, e);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); P(u0, y0, out); P(u1, y0, out); P(u1, y1, out); P(u0, y1, out); t.quad(); };
  const side = (u, y0, y1, s) => { t.setNormal(ux * s, 0, -uy * s); const [p, q] = s > 0 ? [0, -into] : [-into, 0]; P(u, y0, p); P(u, y0, q); P(u, y1, q); P(u, y1, p); t.quad(); };
  const level = (u0, u1, y, o0, o1, s) => { t.setNormal(0, s, 0); const [p, q] = s > 0 ? [o1, o0] : [o0, o1]; P(u0, y, p); P(u1, y, p); P(u1, y, q); P(u0, y, q); t.quad(); };
  const paint = (hex, shade = 1, own = seed, flags = F_RAISED) => { t.setColor(cap.set(hex).multiplyScalar(shade)); t.setFac(PLAIN, own, 1, flags); };
  const wall = (u0, u1, y0, y1) => {
    const footTop = foot ? Math.min(y1, foot[0]) : y0;
    for (const [from, to, own] of [[y0, footTop, true], [Math.max(y0, footTop), y1, false]]) {
      if (to - from < 0.01) continue;
      t.setColor(own ? cap.set(foot[1]) : col); t.setFac(CLOSED, seed, floors, (own ? foot[2] : brick) ? F_BRICK : 0); t.setNormal(nx, 0, nz);
      deep(u0 / L); P(u0, from, 0, u0, from, L, eaves); deep(u1 / L); P(u1, from, 0, u1, from, L, eaves); P(u1, to, 0, u1, to, L, eaves); deep(u0 / L); P(u0, to, 0, u0, to, L, eaves); t.quad();
    }
  };
  const first = low && soil < 0.3 ? 0 : Math.max(1, Math.ceil((soil + 1.6) / fh)); // uphill the ground would run through the lowest ones
  const start = Math.min(first, floors) * fh;
  wall(s0 * L, s1 * L, bottom - base, start);
  if (start < eaves) { wall(s0 * L, a, start, eaves); wall(b, s1 * L, start, eaves); }
  for (let f = first; f < floors; f++) {
    const y = f * fh, top = y + Math.min(fh - 0.25, 2.5), luck = Math.floor(hash01((ax + ux * m) * 1.7 + (ay + uy * m) * 3.1 + f * 7.9) * 254);
    wall(a, b, top, f < floors - 1 ? y + fh : eaves);
    t.setDepth(0);
    // The room: its back and sides in the shade of the ceiling, the floor
    paint('#b9b4a9', 0.8); flat(a, b, y, top, -into); side(a, y, top, 1); side(b, y, top, -1); level(a, b, top, -into, 0, -1);
    paint('#8d8b86'); level(a, b, y + 0.02, -into, 0, 1);
    // A door and a window beside it, in frames of the colour of the front
    for (const [u0, u1, y0] of [[a + 0.25, a + 1.05, 0.06], [a + 1.15, b - 0.25, 0.85]]) {
      const y1 = Math.min(2.2, top - y - 0.15), H = y1 - y0, o = 0.03 - into, l = 2.7;
      paint(cols[0]); flat(u0 - 0.07, u1 + 0.07, y + y0 - 0.05, y + y1 + 0.07, o);
      t.setColor(cap.set(cols[0])); t.setFac(MODERN, luck, 2, LAMPLIT);
      P(u0, y + y0, o + 0.01, 0, H, l, 2 * H); P(u1, y + y0, o + 0.01, 1.35, H, l, 2 * H); P(u1, y + y1, o + 0.01, 1.35, 2 * H, l, 2 * H); P(u0, y + y1, o + 0.01, 0, 2 * H, l, 2 * H); t.quad();
    }
    // The front of sheet, a hand before the wall, with its rail
    paint(cols[0]); flat(a, b, y - 0.15, y + 0.95, 0.05); level(a, b, y + 0.95, -0.02, 0.05, 1); level(a, b, y - 0.15, 0, 0.05, -1);
    t.setNormal(-nx, 0, -nz); P(b, y, -0.02); P(a, y, -0.02); P(a, y + 0.95, -0.02); P(b, y + 0.95, -0.02); t.quad();
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
}
