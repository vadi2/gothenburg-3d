// Entrances for modern buildings: sliding doors in a thin metal frame, a revolving door, and glazed poster cases.
// Everything stands just in front of a wall point (x, z) that looks along (nx, nz), in the site's local metres.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { LIT } from './facade.js';

const PANE = paint('#33454b', 'paneLit'), MAT = paint('#2b2d2e', 0), SILL = paint('#7f7d78', 'granite'), STEEL = paint('#a9afb1', 0), SIGHT = paint('#dfe5e4', 0), GLOW = paint('#d9ceb0', 'paneLit');
const POSTERS = [['#8a4a3c', '#d8b56a'], ['#39566b', '#d9d2c0'], ['#5c6b4a', '#c98f5a'], ['#6a4a63', '#cfc4a8']].map((c) => c.map((h) => paint(h, 0)));

/** Local frame of a wall point: `P(u, y, d)` = u to the right along the wall, d out from it. */
const frameOf = (f, x, z, nx, nz) => {
  const P = (u, y, d) => [x + nz * u + nx * d, y, z - nx * u + nz * d], N = [nx, 0, nz];
  const flat = (hex, u0, u1, y0, y1, d) => f.quad(hex, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), N);
  const box = (hex, u0, u1, y0, y1, d0, d1) => { const c = P((u0 + u1) / 2, 0, d0); f.block(c[0], c[2], nx, nz, u1 - u0, y0, y1, d1 - d0, hex); };
  return { P, N, flat, box };
};

/** `sets` pairs of sliding doors with fixed glass between, `h` high; `canopy` = how far the roof over them reaches (0 = none). */
export function slidingDoors(f, p, x, z, nx, nz, { sets = 1, h = 2.7, metal, canopy = 1.8, y = 0.02, out = 0.3, base = -0.6, landing = 1.5 } = {}) {
  const { P, flat, box } = frameOf(f, x, z, nx, nz), leaf = 1.05, side = 0.8, unit = 2 * leaf + side, W = sets * unit + side, L = -W / 2, t = 0.07;
  box(SILL, L - 0.12, L + W + 0.12, base, y, 0, out + 0.12); // threshold
  box(PANE, L, L + W, y, y + h, 0, out);
  box(metal, L - 0.12, L + W + 0.12, y + h, y + h + 0.34, 0, out + 0.16); // beam with the motors
  for (const u of [L - 0.12, L + W]) box(metal, u, u + 0.12, y, y + h, 0, out + 0.1);
  for (let s = 0; s <= sets; s++) { // fixed glass between the doors, with a rail at hip height
    const u = L + s * unit;
    for (const v of [u, u + side - t]) box(metal, v, v + t, y, y + h, out, out + 0.07);
    box(metal, u + t, u + side - t, y + 0.95, y + 1.01, out, out + 0.05);
    if (s === sets) break;
    const a = u + side, m = a + leaf;
    for (const [v0, v1, d] of [[a, m, 0.05], [m, m + leaf, 0.05]]) { // two leaves meeting in the middle
      for (const v of [v0 + 0.01, v1 - t - 0.01]) box(metal, v, v + t, y, y + h, out, out + d);
      box(metal, v0, v1, y, y + 0.16, out, out + d); box(metal, v0, v1, y + h - 0.09, y + h, out, out + d);
      for (let k = 0; k < 5; k++) { const c = v0 + 0.2 + k * ((leaf - 0.4) / 4); flat(SIGHT, c - 0.03, c + 0.03, y + 1.47, y + 1.53, out + 0.02); } // marks on the glass at eye height
    }
    for (const v of [m - 0.16, m + 0.12]) box(STEEL, v, v + 0.04, y + 0.8, y + 1.7, out + 0.03, out + 0.11);
    box(MAT, m - 0.16, m + 0.16, y + h + 0.12, y + h + 0.24, out + 0.16, out + 0.24); // sensor
  }
  // A landing with steps down to the real ground, and a mat on it; where the pavement is level neither shows above it.
  const c0 = P(0, 0, out + 0.1); if (landing) p.steps(c0[0], c0[2], nx, nz, W + 0.24, y, landing);
  const m1 = out + (landing ? landing - 0.4 : 1.1); f.quad(MAT, P(L + 0.5, y + 0.012, out + 0.14), P(L + W - 0.5, y + 0.012, out + 0.14), P(L + W - 0.5, y + 0.012, m1), P(L + 0.5, y + 0.012, m1), [0, 1, 0]);
  if (canopy) {
    const c = y + h + 0.5, e = W / 2 + 0.5;
    box(metal, -e, e, c, c + 0.2, 0, canopy);
    f.quad(GLOW, P(-e + 0.4, c - 0.01, canopy * 0.55), P(e - 0.4, c - 0.01, canopy * 0.55), P(e - 0.4, c - 0.01, canopy * 0.55 + 0.14), P(-e + 0.4, c - 0.01, canopy * 0.55 + 0.14), [0, -1, 0]);
  }
  return W;
}

/** Revolving door: a round glass drum of radius `r`, half in front of the wall, under a metal lid. */
export function revolvingDoor(f, p, x, z, nx, nz, { r = 1.6, h = 2.7, metal, y = 0.02, base = -0.6 } = {}) {
  const { P } = frameOf(f, x, z, nx, nz), n = 14, ring = (k) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n), v = P(Math.cos(a) * k, 0, 0.12 + Math.sin(a) * k); return [v[0], v[2]]; });
  const open = (i) => i >= 4 && i < 10, R = ring(r), O = ring(r + 0.14), dir = (i) => { const a = (Math.PI * (i + 0.5)) / n, v = P(Math.cos(a), 0, Math.sin(a)); return [v[0] - x, 0, v[2] - z]; };
  const band = (ringPts, y0, y1, hex, skip) => { for (let i = 0; i < n; i++) if (!skip?.(i)) { const a = ringPts[i], b = ringPts[i + 1]; f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], dir(i)); } };
  band(O, base, y, SILL); band(R, y, y + h, PANE, open); band(O, y + h, y + h + 0.5, metal);
  for (const v of [y, y + h + 0.5]) for (let i = 0; i < n; i++) { const c = P(0, v, 0); f.tri(v > 1 ? metal : MAT, [O[i][0], v, O[i][1]], [O[i + 1][0], v, O[i + 1][1]], c, [0, 1, 0]); }
  for (let i = 0; i < n; i++) f.tri(GLOW, [R[i][0], y + h, R[i][1]], [R[i + 1][0], y + h, R[i + 1][1]], P(0, y + h, 0), [0, -1, 0]); // lit ceiling
  for (const i of [0, 2, 4, 10, 12, n]) p.cyl(0.035, 0.035, h, 6, metal, R[i][0], y + h / 2, R[i][1]);
  const hub = P(0, 0, 0.12); p.cyl(0.06, 0.06, h, 8, metal, hub[0], y + h / 2, hub[2]);
  for (const a of [0.42, 1.99]) { // two of the four wings show; seen from both sides
    const c = Math.cos(a), s = Math.sin(a), Q = (k, v) => P(c * k, y + v, 0.12 + s * k), A = P(-s, 0, c), face = [A[0] - x, 0, A[2] - z], w = r - 0.08;
    for (const g of [1, -1]) {
      const D = [face[0] * g, 0, face[2] * g], q = (hex, k0, k1, v0, v1, o) => f.quad(hex, ...[Q(k0, v0), Q(k1, v0), Q(k1, v1), Q(k0, v1)].map((v) => [v[0] + D[0] * o, v[1], v[2] + D[2] * o]), D);
      q(LIT, 0.05, w, 0.05, h - 0.05, 0.01); q(metal, 0.05, w, 0.05, 0.2, 0.02); q(metal, 0.05, w, h - 0.15, h - 0.05, 0.02); q(metal, w - 0.07, w, 0.05, h - 0.05, 0.02); q(STEEL, w - 0.6, w - 0.12, 1, 1.05, 0.06);
    }
  }
}

/** Glazed case with an invented poster (plain shapes, no words), lit at night by a strip above. */
export function posterCase(f, x, z, nx, nz, { w = 1.3, h = 1.9, y = 0.9, metal, seed = 1 } = {}) {
  const { flat, box, P, N } = frameOf(f, x, z, nx, nz), [ground, ink] = POSTERS[Math.floor(hash01(seed * 31.7) * POSTERS.length)], c = w / 2;
  box(metal, -c - 0.08, c + 0.08, y - 0.08, y + h + 0.08, 0, 0.1); flat(ground, -c, c, y, y + h, 0.105);
  const k = hash01(seed * 5.3), cy = y + h * (0.5 + k * 0.15), r = w * 0.3;
  if (k < 0.5) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = ((i + 1) / 12) * Math.PI * 2; f.tri(ink, P(0, cy, 0.11), P(Math.cos(a) * r, cy + Math.sin(a) * r, 0.11), P(Math.cos(b) * r, cy + Math.sin(b) * r, 0.11), N); }
  else for (let i = 0; i < 4; i++) flat(ink, -c + 0.15 + i * 0.27, -c + 0.3 + i * 0.27, cy - 0.35, cy + 0.1 + hash01(seed + i) * 0.4, 0.11);
  for (let i = 0; i < 3; i++) flat(ink, -c + 0.15, c - 0.2 - i * 0.2, y + 0.2 + i * 0.11, y + 0.25 + i * 0.11, 0.11);
  box(GLOW, -c, c, y + h + 0.1, y + h + 0.16, 0, 0.16);
}
