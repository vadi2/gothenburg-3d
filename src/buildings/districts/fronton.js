// A raised middle on a long front: the wall goes on above the eaves under a gable of any outline, with pilasters down the wall and an open lantern on top,
// as on kvarteret Standaret and Vagnborgen at Karl Johanstorget. A look asks for them with `frontons`, a list of
//   at: [x, y] near the wall (houses that share a look pass over those further than 3 m from their own walls), yard: 1 for a wall round a closed yard, bays: how many windows wide, storey: 1 for one more row of windows above the eaves,
//   gable: [[share of half the width, metres], …] from the edge up to the top, deep: how far the roof behind it goes back, wall: a colour of its own, edge: that of the board along its edge,
//   pilasters: { at: [bay, …] counted from the edge, foot: metres above the ground floor's floor, wide, col }, sheet: colour of its roof, or tiles: the same for one of tiles,
//   lights: windows in the gable, [metres from the middle, foot above its foot, width, height], or half-round ones, [metres from the middle, foot, radius],
//   low: 1 for a LANDSHOVDING house up to about 10 m high, or the shader takes the foot of the gable for its ground floor of brick,
//   lantern: { sides, r, h, back, col, cap }, its corner posts `h` high, `back` metres behind the front.
import { BAY, baysOf, MODERN, PLAIN, ROOF_METAL, ROOF_TILE, F_RAISED } from '../styles.js';
import { drum, lid, wallNear } from '../roofs.js';

const OUT = 0.06, PROUD = 0.16, OVER = 0.3, SHEET = 0.12; // m: the front before the wall, pilasters before that, the roof over the gable, and how far it lies above the outline

export function fronton(t, o, { ring, base, eaves, floors, style, flags, seed, wall, trim, paint }) {
  const first = wallNear(ring, ...o.at, 0.1);
  if (Math.hypot(first.mx - o.at[0], first.my - o.at[1]) > 3) return;
  const grid = baysOf(first.L, BAY[style]), bw = first.L / grid; // the shader's windows
  const from = Math.max(0, Math.min(grid - o.bays, Math.round(first.s / bw - o.bays / 2))), w = o.bays * bw, h = w / 2, mid = from * bw + h;
  const { ux, uy, L } = first, mx = first.mx + ux * (mid - first.s), my = first.my + uy * (mid - first.s), nx = uy, ny = -ux;
  const up = o.storey ? eaves / floors : 0, rows = floors + (o.storey ? 1 : 0), H = eaves + up, far = H + (o.low ? 8 : 20), deep = o.deep ?? 5, gable = o.gable, tip = gable.at(-1)[1];
  const v = (u, d, y, a = 1, b = 1, c = 2, e = 9) => t.vert(mx + ux * u + nx * d, base + y, -(my + uy * u + ny * d), a, b, c, e);
  const face = (a, y, c) => t.setNormal(ux * a + nx * c, y, -(uy * a + ny * c));
  const plain = (col) => { t.setColor(col); t.setFac(PLAIN, seed, 1, F_RAISED); };
  const flat = (u0, u1, y0, y1, d) => { face(0, 0, 1); v(u0, d, y0); v(u1, d, y0); v(u1, d, y1); v(u0, d, y1); t.quad(); };
  t.setDepth(0); t.setCorners(false, false); t.setColor(o.wall ? paint(o.wall) : wall);
  if (up) { // one more row of windows, in line with those below
    t.setFac(style, seed, rows, flags | F_RAISED); face(0, 0, 1);
    v(-h, OUT, eaves, mid - h, eaves, L, H); v(h, OUT, eaves, mid + h, eaves, L, H); v(h, OUT, H, mid + h, H, L, H); v(-h, OUT, H, mid - h, H, L, H); t.quad();
  }
  t.setFac(style | (15 << 4), seed, rows, flags | F_RAISED);
  if (up) { // boards over the edge of the main roof, which would run across the front; for eaves up to 0.12 m wide
    const y0 = eaves - 0.3, y1 = eaves + 0.2, d = PROUD - 0.01, wide = (u, o, y) => v(u, o, y, u + h, y, w, far);
    face(0, 0, 1); wide(-h, d, y0); wide(h, d, y0); wide(h, d, y1); wide(-h, d, y1); t.quad();
    face(0, 1, 0); wide(-h, d, y1); wide(h, d, y1); wide(h, 0, y1); wide(-h, 0, y1); t.quad();
  }
  if (up) for (const e of [-1, 1]) { // its cheeks
    face(e, 0, 0); const [a, b] = e < 0 ? [-deep, OUT] : [OUT, -deep];
    v(e * h, a, eaves, 0, eaves, deep, far); v(e * h, b, eaves, deep, eaves, deep, far); v(e * h, b, H + SHEET, deep, H + SHEET, deep, far); v(e * h, a, H + SHEET, 0, H + SHEET, deep, far); t.quad();
  }
  // The gable in strips from one side to the other, seen from the front and, above the roof behind it, from the back.
  const edge = [...gable.map(([x, y]) => [-x * h, H + y]), ...gable.slice().reverse().map(([x, y]) => [x * h, H + y])];
  for (const [d, e] of [[OUT, 1], [-deep, -1]]) {
    const y0 = e > 0 ? H - 0.02 : eaves, under = e > 0 ? 0 : SHEET; face(0, 0, e);
    for (let i = 0; i + 1 < edge.length; i++) {
      const [a, b] = e > 0 ? [edge[i], edge[i + 1]] : [edge[i + 1], edge[i]];
      if (Math.abs(a[0] - b[0]) < 0.01) continue;
      for (const [x, y] of [[a[0], y0], [b[0], y0], [b[0], b[1] + under], [a[0], a[1] + under]]) v(x, d, y, x + h, y, w, far);
      t.quad();
    }
  }
  let along = 0; // metres along the outline, which the rows of tiles follow
  for (let i = 0; i + 1 < edge.length; i++) {
    const [a, b] = [edge[i], edge[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), at = along;
    if (l < 0.01) continue;
    along += dy < 0 ? -l : l;
    t.setColor(paint(o.tiles ?? o.sheet)); t.setFac(o.tiles ? ROOF_TILE : ROOF_METAL, seed, 0, 0); face(-dy / l, dx / l, 0);
    for (const [[x, y], d, row] of [[a, OUT + OVER, at], [b, OUT + OVER, along], [b, -deep, along], [a, -deep, at]]) v(x, d, y + SHEET, d, o.tiles ? row : 0, 0, 0);
    t.quad();
    plain(o.edge ? paint(o.edge) : trim); face(0, 0, 1); // the board along its edge, and that board's underside
    for (const [x, y] of [[a[0], a[1] - 0.2], [b[0], b[1] - 0.2], [b[0], b[1] + SHEET], [a[0], a[1] + SHEET]]) v(x, OUT + OVER, y);
    t.quad();
    face(dy / l, -dx / l, 0);
    for (const [[x, y], d] of [[b, OUT + OVER], [a, OUT + OVER], [a, OUT], [b, OUT]]) v(x, d, y - 0.2);
    t.quad();
  }
  if (o.pilasters) {
    const { at, foot, wide, col } = o.pilasters;
    plain(paint(col));
    for (const b of at) {
      const u = Math.max(-h + wide / 2, Math.min(h - wide / 2, b * bw - h)), a = u - wide / 2, c = u + wide / 2, top = H - 0.2;
      flat(a, c, foot, top, PROUD); flat(a - 0.08, c + 0.08, top - 0.3, top, PROUD + 0.06);
      for (const e of [-1, 1]) { const x = e < 0 ? a : c, [p, q] = e < 0 ? [0, PROUD] : [PROUD, 0]; face(e, 0, 0); v(x, p, foot); v(x, q, foot); v(x, q, top); v(x, p, top); t.quad(); }
    }
    flat(-h, h, H - 0.2, H, PROUD); // the beam they carry
  }
  for (const [m, foot, w, tall] of o.lights ?? []) { // a white frame, the glass before it, and bars before that
    const y = H + foot, r = w, glass = () => { t.setColor(paint('#3a4144')); t.setFac(MODERN, 200, 1, 0); face(0, 0, 1); };
    plain(paint('#ece8dc'));
    if (tall) {
      flat(m - w / 2 - 0.1, m + w / 2 + 0.1, y - 0.1, y + tall + 0.1, OUT + 0.03);
      glass(); for (const [e, k] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) v(m + e * w / 2, OUT + 0.05, y + k * tall, 1.5 + e * 1.2, 0.6 + k * 1.8, 3, 3);
      t.quad();
    } else for (const [q, d] of [[r + 0.12, OUT + 0.03], [r, OUT + 0.05]]) {
      if (q === r) glass(); else face(0, 0, 1);
      for (let i = 0; i < 4; i++) { const [c, s, c1, s1] = [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8), Math.cos(((i + 1) * Math.PI) / 8), Math.sin(((i + 1) * Math.PI) / 8)].map((n) => n * q); for (const [e, k] of [[-c, s], [c, s], [c1, s1], [-c1, s1]]) q === r ? v(m + e, d, y + k, 1.5 + (1.2 * e) / r, 0.6 + (1.8 * k) / r, 3, 3) : v(m + e, d, y + k); t.quad(); }
    }
    plain(paint('#ece8dc')); flat(m - 0.04, m + 0.04, y, y + (tall ?? r), OUT + 0.07);
    if (tall) flat(m - w / 2, m + w / 2, y + tall * 0.62, y + tall * 0.62 + 0.06, OUT + 0.07);
  }
  if (o.lantern) {
    const { sides: n, r, h: tall, back, col, cap } = o.lantern, x = mx - nx * back, y = my - ny * back, turn = Math.atan2(uy, ux), y0 = base + H + tip - 0.9, y1 = y0 + 1.7, y2 = y1 + tall;
    plain(paint(col));
    drum(t, x, y, n, turn, r, y0, r, y1, y0); drum(t, x, y, n, turn, r + 0.12, y1, r + 0.12, y1 + 0.14, y1); lid(t, x, y, n, turn, r + 0.12, y1 + 0.14);
    for (let i = 0; i < n; i++) { const a = turn + (i - 0.5) * 2 * Math.PI / n, q = r - 0.17; drum(t, x + Math.cos(a) * q, y + Math.sin(a) * q, 4, a, 0.19, y1, 0.19, y2, y1); }
    drum(t, x, y, n, turn, 0.02, y2 - 0.02, r + 0.2, y2 - 0.01, y2); drum(t, x, y, n, turn, r + 0.2, y2, r + 0.2, y2 + 0.3, y2);
    t.setColor(paint(cap)); t.setFac(ROOF_METAL, seed, 0, 0);
    let last = [r + 0.25, y2 + 0.3];
    for (const next of [[r * 0.62, y2 + 0.62], [r * 0.3, y2 + 1.15], [0.07, y2 + 1.5]]) { drum(t, x, y, n, turn, last[0], last[1], next[0], next[1]); last = next; }
    drum(t, x, y, 6, 0, 0.05, last[1] - 0.1, 0.28, last[1] + 0.2); drum(t, x, y, 6, 0, 0.28, last[1] + 0.2, 0.04, last[1] + 0.5);
  }
}
