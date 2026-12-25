// Tools for red brick trimmed with yellow brick, as in Annedal: arches over windows, toothed courses, strips.
import { at } from './facade.js';

const N3 = (n) => [n[0], 0, n[1]];
/** Point on a wall `e` (see linne-row.js): `t` along it, `y` up, `d` out. */
export const on = (e) => (t, y, d = 0) => { const [x, z] = at(e, t, d); return [x, y, z]; };
/** A stretch of wall from y0 to y1, t0 to t1. */
export const field = (f, e, hex, t0, t1, y0, y1, d = 0) => { const P = on(e); f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), N3(e.n)); };
/** The foot of a wall, `d` out from it, and that much longer at both ends, so that it closes at the corners. */
export const base = (f, e, hex, y0, y1, d) => field(f, e, hex, -d, e.len + d, y0, y1, d);
/** Flat brick arch over an opening `w` wide whose sides end at `y` and whose middle is `rise` higher. */
export function arch(f, e, t, y, w, rise, thick, hex, d = 0.03) {
  const P = on(e), n = rise > 0.5 ? 10 : 4, V = (i, k) => { const a = Math.PI * (1 - i / n); return P(t + Math.cos(a) * (w / 2 + k), y + Math.sin(a) * (rise + k), d); };
  for (let i = 0; i < n; i++) f.quad(hex, V(i, 0), V(i + 1, 0), V(i + 1, thick), V(i, thick), N3(e.n));
}
/** Small teeth under a course, from t0 to t1. */
export function teeth(f, e, hex, t0, t1, y0, y1, d, pitch = 0.36) {
  const n = Math.max(1, Math.round((t1 - t0) / pitch)), s = (t1 - t0) / n;
  for (let i = 0; i < n; i++) f.block(...at(e, t0 + s * (i + 0.5)), ...e.n, s * 0.5, y0, y1, d, hex);
}
/** Course that climbs a gable: `half` wide on each side of t, from y0 at its foot to y1 in the middle, `h` high, hanging below that line. */
export function rake(f, e, t, half, y0, y1, h, hex, d) {
  const P = on(e), flat = (h * half) / (y1 - y0); // how far its lower edge ends before the foot
  for (const s of [-1, 1]) f.quad(hex, P(t + s * half, y0, d), P(t, y1, d), P(t, y1 - h, d), P(t + s * Math.max(0, half - flat), y0, d), N3(e.n));
}
/** Teeth along the same line. */
export function rakeTeeth(f, e, t, half, y0, y1, h, hex, d, pitch = 0.4) {
  const n = Math.round(half / pitch);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = (half * (i + 0.5)) / n, y = y1 - ((y1 - y0) * u) / half - h; if (y > y0 + 0.2) f.block(...at(e, t + s * u), ...e.n, pitch * 0.5, y - 0.16, y + 0.03, d, hex); }
}
