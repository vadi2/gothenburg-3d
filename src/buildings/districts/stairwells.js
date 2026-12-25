// What the brick blocks of 1944 to 1948 carry on their fronts, after the text and photos in the city museum's book (Smaragdödlan,
// Iskällareliden): a small window above every stairwell in a frame of brick, round with `sides` 12 or eight-sided with 8, stone in the colour `stone`
// round the doors, a ledge of brick with teeth under the eaves (`teeth`), varnished doors with crossed bars over the glass (`cross`), a bay
// window up the wall that faces one way (`oriel`) and garage doors under and beside it (`garages`). A look asks for them with `stairwell`.
// The size of all but the bay windows is read off the photos, by eye. It is all flat pieces in the mesh of the walls, so it costs no draw calls.
import { PLAIN, LAMELLA, F_RAISED, F_BRICK } from '../styles.js';

/** Shorter walls have no stairwell, as in the shader, and with this look no door either. */
export const STAIRS_FROM = 14; // m
const GLASS = '#26343a', FRAME = '#e6e3da', VARNISH = '#8f6236', SHEET = '#5a5650', GARAGE = '#4d5348';
const GLAZED = 2.5; // m, the shortest wall of this kind that has a window
const FOOT = 0.55;  // m over the ground floor, where a bay window begins: under its glass, over the garages

/** One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `doors`: the middles of its entrances, as parts of L; `ground`: how high it lies at a part of L, over `base`; `level`: whether the eaves run along it. */
export function dressStairwells(t, d, { ax, ay, ux, uy, L, base, eaves, floors, doors, ground, level, seed, col, cap }) {
  const nx = uy, nz = ux, fh = eaves / floors;
  const vert = (u, y, out, ...uv) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, ...uv);
  const at = (u, y, out) => vert(u, y, out, 1, 1, 2, 9);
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
      const w = 0.72, h = 2.36, side = w + 0.17; // the shader's door of a post-war house, and the lamp beside it stays free
      paint(d.stone); flat(u - side, u - w, 0, h + 0.24, 0.05); flat(u + w, u + side, 0, h + 0.24, 0.05); flat(u - w, u + w, h, h + 0.24, 0.05);
      if (d.cross) {
        const g = 0.44, y0 = 0.45, y1 = 2.2, rows = 4, step = (y1 - y0) / rows, thin = 0.022;
        paint(VARNISH); flat(u - w, u + w, 0.02, h, 0.03);
        paint(GLASS); flat(u - g, u + g, y0, y1, 0.035);
        paint(VARNISH);
        for (let i = 0; i < rows; i++) {
          const low = y0 + i * step, high = low + step;
          for (const [l, r] of [[low, high], [high, low]]) {
            at(u - g, l - thin, 0.04); at(u + g, r - thin, 0.04); at(u + g, r + thin, 0.04); at(u - g, l + thin, 0.04); t.quad();
          }
        }
      }
    }
  }
  // Bay windows begin at FOOT and reach up to the eaves: { to: [east, north] the wall faces, at: its middle as a part of the wall, w, deep, cut: [along, out] of its corners }, or with
  // `front` instead of `deep`: its corners, [[along from its middle, out], …]; `roof`: a small one of its own in this colour. One of them, or a list.
  for (const o of [d.oriel ?? []].flat()) {
    if (nx * o.to[0] - nz * o.to[1] < 0.9) continue;
    const m = o.at * L, h = o.w / 2, top = eaves - 0.05;
    const front = o.front ? o.front.map(([u, out]) => [m + u, out]) : o.cut
      ? [[m - h, o.deep - o.cut[1]], [m - h + o.cut[0], o.deep], [m + h - o.cut[0], o.deep], [m + h, o.deep - o.cut[1]]]
      : [[m - h, o.deep], [m + h, o.deep]];
    const plan = [[m - h, 0], ...front, [m + h, 0]];
    const face = (a, b, lo, hi) => { // a narrow one shows the middle of a wall of GLAZED metres: glass from corner to corner
      const w = Math.hypot(b[0] - a[0], b[1] - a[1]), l = Math.max(w, GLAZED), u0 = (l - w) / 2, u1 = u0 + w;
      vert(a[0], lo, a[1], u0, lo, l, eaves); vert(b[0], lo, b[1], u1, lo, l, eaves); vert(b[0], hi, b[1], u1, hi, l, eaves); vert(a[0], hi, a[1], u0, hi, l, eaves); t.quad();
    };
    for (let i = 0; i + 1 < plan.length; i++) {
      const a = plan[i], b = plan[i + 1], w = Math.hypot(b[0] - a[0], b[1] - a[1]), along = (a[1] - b[1]) / w, out = (b[0] - a[0]) / w;
      t.setNormal(ux * along + nx * out, 0, -uy * along + nz * out);
      t.setColor(cap.set(wall)); t.setFac((o.front ? w > 1.5 : i && i + 2 < plan.length) ? LAMELLA : LAMELLA | (15 << 4), seed, floors, F_RAISED | F_BRICK); face(a, b, FOOT, top - 0.18); // no windows in its cheeks
      paint(SHEET); face(a, b, top - 0.18, top);
    }
    for (const [up, y, hex] of [[1, top, SHEET], [-1, FOOT, '#b8b2a4']]) {
      paint(hex); t.setNormal(0, up, 0);
      const start = t.nv; for (const [u, out] of plan) at(u, y, out);
      t.faces(start, Array.from({ length: plan.length - 2 }, (_, i) => [0, i + 1, i + 2]), up < 0);
    }
    if (o.roof) { // tiled slopes from its eaves up on to the roof behind
      paint(o.roof);
      const eave = plan.map(([u, out]) => [m + (u - m) * 1.12, out && out + 0.15]), peak = [m, -0.7, top + 0.75];
      for (let i = 0; i + 1 < eave.length; i++) {
        const [a, b] = [eave[i], eave[i + 1]], e = [b[0] - a[0], 0, b[1] - a[1]], f = [peak[0] - a[0], peak[2] - top, peak[1] - a[1]]; // along, up, out: n stands on both
const n = [-e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1]], l = Math.hypot(...n);
        t.setNormal((ux * n[0] + nx * n[2]) / l, n[1] / l, (-uy * n[0] + nz * n[2]) / l);
        const start = t.nv; at(a[0], top, a[1]); at(b[0], top, b[1]); at(peak[0], peak[2], peak[1]); t.tri(start, start + 1, start + 2);
      }
    }
    t.setNormal(nx, 0, nz);
    for (const g of o.garages ?? []) {
      const u = g * L, y = ground(g) - 0.3, top = Math.min(y + 2.3, FOOT - 0.12); // lower where the slope leaves less room under the bay
      paint('#d8d2c2'); flat(u - 1.2, u + 1.2, y, top + 0.1, 0.02); paint(GARAGE); flat(u - 1.1, u + 1.1, y, top, 0.03);
      paint(GARAGE, 0.6); flat(u - 0.015, u + 0.015, y, top, 0.035);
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
