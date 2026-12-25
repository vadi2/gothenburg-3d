// Long fronts of the 1960s and 70s made of stretches side by side: open galleries from end to end, bands of windows with sheet or brick between them, loggias one
// above the other, a glazed ground floor. A look asks for them with `dress: { fronts: [ … ] }`. All of it is flat pieces in the mesh of the walls, so it costs no draw calls.
import { LAMELLA, MODERN, PLAIN, F_BRICK, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT), SLAB = '#b9b6ae', PARAPET = 1.05, PANE = 1.35; // PANE: width of a bay in the shader's offices

/**
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres, seen from outside left to right. Each entry of `rows` is for the walls
 * that face `to`, [east, north], if it has that, from `min` to `max` metres long and, with `near`, whose middle is within 6 m of this point [east, north]. Its `parts` go from `from` to `upto`,
 * parts of the length, or with `every` of a stretch of about so many metres that repeats:
 * `gallery`: colour of the fronts of open galleries on every floor above the ground, `deep` metres, with uprights in `post` about every `every` metres, and brown doors.
 * `bands`: a band of windows on every floor in `frame`, about `every` metres long, on a wall in this colour or, where it is 1, the house's own brick; `line`: a thin level line at each floor.
 * `loggias`: colour of the fronts of `n` stacks of loggias, with `post` between them.
 * `stairs`: colour of a tower with the stairs, `deep` metres before the wall and a little higher than the roof, with a strip of windows in `edge` up both its sides.
 * `bare`: the house's own brick without windows, with `line` as above.
 * `boxes`: colour of loose balcony boxes on every floor above the ground, one before a window about every `every` metres.
 * `ground`: colour of the band over a ground floor of glass; the other kinds may stand above it with `first: 1`.
 */
export function dressFronts(t, rows, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, seed, col, cap }) {
  const nx = uy, ny = -ux, fh = eaves / floors, bw = L / Math.max(1, bays);
  const P = (u, y, o, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * o, base + y, -(ay + uy * u + ny * o), a, b, l, e);
  const paint = (hex, flags = F_RAISED) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, flags); };
  const flat = (a, b, y0, y1, o) => { t.setNormal(nx, 0, -ny); P(a, y0, o); P(b, y0, o); P(b, y1, o); P(a, y1, o); t.quad(); };
  const side = (u, y0, y1, o, s) => { t.setNormal(ux * s, 0, -uy * s); const [p, q] = s > 0 ? [o, 0] : [0, o]; P(u, y0, p); P(u, y0, q); P(u, y1, q); P(u, y1, p); t.quad(); };
  const level = (a, b, y, o, s) => { t.setNormal(0, s, 0); const [p, q] = s > 0 ? [o, 0] : [0, o]; P(a, y, p); P(b, y, p); P(b, y, q); P(a, y, q); t.quad(); };
  const post = (u, w, y0, y1, o) => { flat(u - w, u + w, y0, y1, o); side(u - w, y0, y1, o, -1); side(u + w, y0, y1, o, 1); };
  const brick = (a, b, y0, y1) => {
    t.setColor(col); t.setFac(LAMELLA | (15 << 4), seed, floors, F_BRICK); t.setNormal(nx, 0, -ny);
    for (const [u, y] of [[a, y0], [b, y0], [b, y1], [a, y1]]) P(u, y, 0.012, u, y, L, eaves);
    t.quad();
  };
  /** A window of a home with `n` panes in a frame. */
  const pane = (a, b, y0, y1, n, frame, f) => {
    const w = (b - a) / n, H = y1 - y0, wide = Math.max(2, n) * PANE, own = Math.floor(hash01((ax + ux * a) * 1.7 + (ay + uy * a) * 3.1 + f * 7.9) * 254);
    paint(frame); flat(a - 0.05, b + 0.05, y0 - 0.05, y1 + 0.05, 0.03);
    t.setColor(cap.set('#3a4144')); t.setFac(MODERN, own, 2, LAMPLIT);
    for (let k = 0; k < n; k++) {
      const l = a + k * w + 0.04, r = l + w - 0.08;
      P(l, y0, 0.04, k * PANE, H, wide, 2 * H); P(r, y0, 0.04, (k + 1) * PANE, H, wide, 2 * H); P(r, y1, 0.04, (k + 1) * PANE, 2 * H, wide, 2 * H); P(l, y1, 0.04, k * PANE, 2 * H, wide, 2 * H); t.quad();
    }
  };
  const windows = (a, b, y0, y1, frame, f) => pane(a, b, y0, y1, Math.max(1, Math.round((b - a) / 1.1)), frame, f);

  for (const r of rows) {
    if (r.to && nx * r.to[0] + ny * r.to[1] < 0.85 || L < (r.min ?? 0) || L > (r.max ?? Infinity)) continue;
    if (r.near && Math.hypot(ax + (ux * L) / 2 - r.near[0], ay + (uy * L) / 2 - r.near[1]) > 6) continue;
    const times = r.every ? Math.max(1, Math.round(L / r.every)) : 1, M = L / times;
    for (let k = 0; k < times; k++) for (const p of r.parts) {
      const a = (k + p.from) * M, b = (k + p.upto) * M, first = p.first ?? 0;
      if (p.gallery) {
        const { deep = 1.5, every = 6, post: white } = p, n = Math.max(1, Math.round((b - a) / every)), step = (b - a) / n;
        for (let f = 1; f < floors; f++) {
          const y = f * fh;
          paint('#6b4d3a'); for (let i = Math.ceil(a / bw + 0.3); i * bw < b - 0.5; i += 2) flat(i * bw - 0.45, i * bw + 0.45, y + 0.02, y + 2.1, 0.03); // between two of the shader's windows
          paint(SLAB); level(a, b, y - 0.2, deep, -1); level(a, b, y, deep, 1);
          paint(p.gallery, 0); flat(a, b, y - 0.2, y + PARAPET, deep); side(a, y - 0.2, y + PARAPET, deep, -1); side(b, y - 0.2, y + PARAPET, deep, 1);
          t.setNormal(-nx, 0, ny); P(b, y, deep - 0.08); P(a, y, deep - 0.08); P(a, y + PARAPET, deep - 0.08); P(b, y + PARAPET, deep - 0.08); t.quad(); // from inside
          t.setNormal(0, 1, 0); P(a, y + PARAPET, deep); P(b, y + PARAPET, deep); P(b, y + PARAPET, deep - 0.08); P(a, y + PARAPET, deep - 0.08); t.quad();
        }
        if (white) { paint(white, 0); for (let i = 0; i <= n; i++) post(Math.min(b - 0.1, Math.max(a + 0.1, a + i * step)), 0.09, 0, eaves, deep + 0.1); }
      }
      if (p.bands) {
        const y0 = first * fh, n = Math.max(1, Math.round((b - a) / p.every)), step = (b - a) / n, gap = p.gap ?? 0.35;
        if (p.bands === 1) brick(a, b, y0, eaves); else { paint(p.bands, 0); flat(a, b, y0, eaves, 0.02); }
        for (let f = first; f < floors; f++) {
          for (let i = 0; i < n; i++) windows(a + i * step + gap, a + (i + 1) * step - gap, f * fh + 0.95, f * fh + 2.25, p.frame, f);
          if (p.line && f) { paint(p.line); flat(a, b, f * fh - 0.1, f * fh + 0.08, 0.025); }
        }
      }
      if (p.loggias) {
        const { n = 2, deep = 0.7, post: white = '#dcdad2' } = p, w = (b - a) / n;
        paint('#8d8778', 0); flat(a, b, first * fh, eaves - 0.1, 0.02);
        for (let f = first; f < floors; f++) {
          const y = f * fh;
          for (let i = 0; i < n; i++) { const m = a + i * w; windows(m + 0.3, m + w - 1.4, y + 0.9, y + 2.2, white, f); pane(m + w - 1.15, m + w - 0.3, y + 0.1, y + 2.2, 1, white, f + 20); }
          paint(SLAB); level(a, b, y - 0.15, deep, -1); level(a, b, y + 0.02, deep, 1);
          paint(p.loggias, 0); flat(a, b, y - 0.15, y + PARAPET, deep);
        }
        paint(SLAB); level(a, b, eaves - 0.25, deep, -1); level(a, b, eaves - 0.05, deep, 1); flat(a, b, eaves - 0.25, eaves - 0.05, deep);
        paint(white, 0); for (let i = 0; i <= n; i++) post(a + i * w, 0.1, first * fh, eaves - 0.05, deep + 0.03);
      }
      if (p.bare) {
        brick(a, b, 0, eaves);
        if (p.line) { paint(p.line); for (let f = 1; f < floors; f++) flat(a, b, f * fh - 0.1, f * fh + 0.08, 0.025); }
      }
      if (p.boxes) {
        const deep = 1.25, half = Math.min(1.5, bw / 2 + 0.1), n = Math.max(1, Math.round((b - a) / p.every));
        for (let i = 0; i < n; i++) {
          const m = (Math.floor((a + ((i + 0.5) * (b - a)) / n) / bw) + 0.5) * bw;
          if (door && Math.abs(m - (door - 0.5) * bw) < bw) continue;
          for (let f = 1; f < floors; f++) {
            const y = f * fh, l = m - half, u = m + half;
            paint(SLAB); level(l, u, y - 0.18, deep, -1); level(l, u, y, deep, 1);
            paint(p.boxes, 0); flat(l, u, y - 0.18, y + PARAPET, deep); side(l, y - 0.18, y + PARAPET, deep, -1); side(u, y - 0.18, y + PARAPET, deep, 1);
            t.setNormal(-nx, 0, ny); P(u, y, deep - 0.08); P(l, y, deep - 0.08); P(l, y + PARAPET, deep - 0.08); P(u, y + PARAPET, deep - 0.08); t.quad();
          }
        }
      }
      if (p.stairs) {
        const { deep = 2.5 } = p, top = eaves + 1.8, w = 1.7;
        paint(p.stairs, 0); flat(a, b, 0, top, deep); side(a, 0, top, deep, -1); side(b, 0, top, deep, 1); level(a, b, top, deep, 1);
        side(a, eaves - 1, top, -5, 1); side(b, eaves - 1, top, -5, -1); // the lift house behind it, on the roof
        t.setNormal(0, 1, 0); P(a, top, 0); P(b, top, 0); P(b, top, -5); P(a, top, -5); t.quad();
        t.setNormal(-nx, 0, ny); P(b, eaves - 1, -5); P(a, eaves - 1, -5); P(a, top, -5); P(b, top, -5); t.quad();
        ax += nx * deep; ay += ny * deep; // the front of the tower is a wall of its own
        for (const u of [a, b - w]) {
          paint(p.edge, 0); flat(u, u + w, 0.1, eaves, 0.02);
          for (let f = 0; f < floors; f++) windows(u + 0.35, u + w - 0.35, f * fh + 1, f * fh + 2.1, p.stairs, f);
        }
        ax -= nx * deep; ay -= ny * deep;
      }
      if (p.ground) {
        paint(p.ground, 0); flat(a, b, 0, fh, 0.02);
        const n = Math.max(1, Math.round((b - a) / 4)), step = (b - a) / n;
        for (let i = 0; i < n; i++) windows(a + i * step + 0.2, a + (i + 1) * step - 0.2, 0.15, fh - 0.55, '#4a4a48', 40);
      }
    }
  }
  t.setNormal(nx, 0, -ny); t.setColor(col);
}
