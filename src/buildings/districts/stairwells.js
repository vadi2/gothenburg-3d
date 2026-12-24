// What the brick blocks of 1944 to 1948 carry on their fronts, after the text and photos in the city museum's book (Smaragdödlan,
// Iskällareliden): a small window above every stairwell in a frame of brick, round with `sides` 12 or eight-sided with 8, stone in the colour `stone`
// round the doors, and a ledge of brick with teeth under the eaves (`teeth`). A look asks for them with `stairwell`. The size of all of
// it is read off the photos, by eye. It is all flat pieces in the mesh of the walls, so it costs no draw calls.
import { PLAIN, F_RAISED } from '../styles.js';

/** Shorter walls have no stairwell, as in the shader, and with this look no door either. */
export const STAIRS_FROM = 14; // m
const GLASS = '#26343a', FRAME = '#e6e3da';

/** One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `doors`: the middles of its entrances, as parts of L; `level`: whether the eaves run along it. */
export function dressStairwells(t, d, { ax, ay, ux, uy, L, base, eaves, floors, doors, level, seed, col, cap }) {
  const nx = uy, nz = ux, fh = eaves / floors;
  const at = (u, y, out) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, 1, 1, 2, 9);
  const flat = (u0, u1, y0, y1, out) => { at(u0, y0, out); at(u1, y0, out); at(u1, y1, out); at(u0, y1, out); t.quad(); };
  const paint = (hex, light = 1) => { t.setColor(cap.set(hex).multiplyScalar(light)); t.setFac(PLAIN, seed, 1, F_RAISED); };
  const wall = `#${col.getHexString()}`;
  t.setDepth(0); t.setNormal(nx, 0, nz);

  for (const m of doors) {
    const u = m * L, y = eaves - fh * 0.4;
    if (d.sides && floors > 2) {
      // From the brick inwards: rim, white frame, glass.
      for (const [r, hex, light, out] of [[0.55, wall, 0.72, 0.015], [0.4, FRAME, 1, 0.025], [0.33, GLASS, 1, 0.035]]) {
        paint(hex, light);
        const p = (i) => { const a = ((i + 0.5) / d.sides) * Math.PI * 2; at(u + Math.cos(a) * r, y + Math.sin(a) * r, out); };
        for (let i = 1; i < d.sides - 1; i += 2) { p(0); p(i); p(i + 1); p(i + 2); t.quad(); }
      }
      paint(FRAME); flat(u - 0.02, u + 0.02, y - 0.33, y + 0.33, 0.045); flat(u - 0.33, u + 0.33, y - 0.02, y + 0.02, 0.045);
    }
    if (d.stone) {
      const w = Math.min(0.72, (L / Math.max(1, Math.round(L / 3.3))) * 0.46), h = 2.36; // as wide as the shader draws the door of a post-war house
      paint(d.stone); flat(u - w - 0.24, u - w, 0, h + 0.24, 0.05); flat(u + w, u + w + 0.24, 0, h + 0.24, 0.05); flat(u - w, u + w, h, h + 0.24, 0.05);
    }
  }
  if (d.teeth && level && L > 5) {
    paint(wall, 0.86); flat(0, L, eaves - 0.14, eaves, 0.06);
    paint(wall, 0.6); flat(0, L, eaves - 0.32, eaves - 0.14, 0.01); // the shadow between them
    paint(wall, 0.95);
    const n = Math.round(L / 0.5);
    for (let i = 0; i < n; i++) flat((i + 0.25) * (L / n), (i + 0.75) * (L / n), eaves - 0.32, eaves - 0.14, 0.05);
  }
  t.setColor(col);
}
