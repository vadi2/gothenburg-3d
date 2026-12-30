import { roadWidth } from '../../src/core/road-width.js';

const STREETS = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);
const EVERY = 2, OVER = 0.3, ALONG = 0.3, CELL = 16; // m; how much a street may turn away from the path and still go along it

/** Every stretch of a cycle path on the ground that a street beside it covers by more than 0.3 m: found, [{ x, z, over (m), street }], one for each 2 m, and metres, all of them together. */
export function underStreets(segments) {
  const cells = new Map(), key = (x, y) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`, plain = (s) => s.t === 'road' && !s.br && !s.tu && !s.lv;
  const pieces = function* ({ p }) { for (let i = 0; i + 3 < p.length; i += 2) yield [p[i] / 10, p[i + 1] / 10, p[i + 2] / 10, p[i + 3] / 10]; };
  for (const s of segments) if (plain(s) && STREETS.has(s.c)) for (const [ax, ay, bx, by] of pieces(s)) {
    const len = Math.hypot(bx - ax, by - ay), piece = { ax, ay, ux: (bx - ax) / len, uy: (by - ay) / len, len, half: roadWidth(s) / 2, name: s.n }, seen = new Set();
    for (let d = 0; len && d < len + CELL / 2; d += CELL / 2) for (const dx of [-12, 0, 12]) for (const dy of [-12, 0, 12]) seen.add(key(ax + piece.ux * Math.min(d, len) + dx, ay + piece.uy * Math.min(d, len) + dy));
    for (const k of seen) cells.has(k) ? cells.get(k).push(piece) : cells.set(k, [piece]);
  }
  const found = [];
  for (const s of segments) if (plain(s) && s.c === 'cycleway') {
    const half = roadWidth(s) / 2;
    let d = EVERY / 2;
    for (const [ax, ay, bx, by] of pieces(s)) {
      const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
      for (; d < len; d += EVERY) {
        const x = ax + ux * d, y = ay + uy * d;
        let over = OVER, street;
        for (const q of cells.get(key(x, y)) ?? []) {
          if (Math.abs(ux * q.uy - uy * q.ux) > ALONG) continue;
          const t = Math.max(0, Math.min(q.len, (x - q.ax) * q.ux + (y - q.ay) * q.uy)), o = q.half + half - Math.hypot(x - q.ax - q.ux * t, y - q.ay - q.uy * t);
          if (o > over) [over, street] = [o, q.name ?? 'a street'];
        }
        if (street) found.push({ x: Math.round(x), z: Math.round(-y), over, street });
      }
      d -= len;
    }
  }
  return { found, metres: found.length * EVERY };
}
