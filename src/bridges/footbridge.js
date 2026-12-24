// Sannegårdsbron, the foot and cycle bridge over the boat harbour: a slim pale edge, dark flat posts with steel wires, pairs
// of splayed legs, and the dark portal of the leaf that opens for masts. Seen in docs/reference/sannegardshamnen.md.
import { DROP } from '../core/low-water.js';

export const isFootbridge = (d) => d.major && /Sannegårdsbron/.test(d.s.n ?? '');
const EVERY = 13;     // m between pairs of legs
const PORTAL = -2451; // world x

/** One side between two samples of the deck; o is the edge, side which one it is. */
export function footEdge(structure, a, b, o, side) {
  structure.wall(a, b, o, -0.6, 0.1, 'concrete');
  structure.strip(a, b, o, o - side * 0.25, 0.1, 'concrete');
  structure.strip(a, b, o - side * 0.25, o, -0.6, 'concrete');
  const r = o - side * 0.06, l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.round(l));
  for (let k = 0; k < n; k++) {
    const t = k / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t, nx = a.nx, nz = a.nz;
    structure.beam([x + nx * r, y - 0.3, z + nz * r], [x + nx * r, y + 1.25, z + nz * r], 0.034, 0.026, 'chain');
  }
  for (let k = 0; k < 7; k++) structure.wall(a, b, r - side * 0.03, 0.2 + k * 0.14, 0.215 + k * 0.14, 'girder');
  const rail = r - side * 0.12;
  structure.wall(a, b, rail, 0.98, 1.05, 'cast'); structure.strip(a, b, rail + 0.04, rail - 0.04, 1.05, 'cast');
}

/** What the bridge stands on, and the portal. */
export function footLegs(g, structure) {
  for (const d of g.decks) {
    let last = -Infinity;
    for (const p of d.pts) {
      if (!p.wet || p.s - last < EVERY) continue;
      last = p.s;
      const top = p.y - 0.6, foot = -DROP - 1, mid = foot + (top - foot) * 0.55, w = d.hw * 0.62;
      const at = (o, y) => [p.x + p.nx * o, y, p.z + p.nz * o];
      structure.beam(at(-d.hw * 0.85, top - 0.12), at(d.hw * 0.85, top - 0.12), 0.14, 0.14, 'chain');
      for (const k of [-1, 1]) {
        structure.beam(at(k * (w + 0.45), foot), at(k * (w + 0.2), mid), 0.24, 0.24, 'cast');
        structure.beam(at(k * (w + 0.2), mid), at(k * w, top), 0.17, 0.17, 'chain');
      }
    }
    const p = d.pts.reduce((s, q) => (Math.abs(q.x - PORTAL) < Math.abs(s.x - PORTAL) ? q : s));
    if (Math.abs(p.x - PORTAL) > 5) continue;
    for (const u of [-1.6, 1.6]) {
      const at = (o, y) => [p.x + p.nz * u + p.nx * o, p.y + y, p.z - p.nx * u + p.nz * o], w = d.hw + 0.35;
      for (const k of [-1, 1]) structure.beam(at(k * w, -0.6), at(k * w, 3.4), 0.11, 0.11, 'chain');
      structure.beam(at(-w - 0.1, 3.4), at(w + 0.1, 3.4), 0.13, 0.13, 'chain');
    }
    for (const k of [-1, 1]) { const w = k * (d.hw + 0.35), q = (u) => [p.x + p.nz * u + p.nx * w, p.y + 3.4, p.z - p.nx * u + p.nz * w]; structure.beam(q(-1.7), q(1.7), 0.1, 0.1, 'chain'); }
  }
}
