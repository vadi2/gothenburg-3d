// The streets beyond the edge of the map, from data/outskirts.bin: their bends are round again, and what is painted on them stops where another street lies across.
import { distSqToSegment } from './geo.js';
import { Table } from './spatial.js';

const SHARP = Math.PI / 3; // rad: a street that turns more than this in one point has a corner there, and keeps it
const BULGE = 1.2;         // m that a bend may lie beside the line of the data, which left out what was nearer than about that (`simplify` in pipeline/build_outskirts.py)
const TURNS = 8;           // m: a tighter bend stays as it is: its inner edge would fold back on itself
const FINE = 0.12;         // rad from one piece of a bend to the next
const turnOf = (a, b) => Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]));
const towards = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };

/** The same lines, each a list of points [x, z], as curves through all of their points. Where one ends and others go on, it bends towards the one that goes straightest on. */
export function roundBends(lines) {
  const key = ([x, z]) => `${x},${z}`, next = new Map(); // of each end: the points beside it, one of every line that ends there
  const put = (at, beside, line) => { const k = key(at); if (!next.has(k)) next.set(k, []); next.get(k).push([beside, line]); };
  for (const line of lines) { put(line[0], line[1], line); put(line.at(-1), line.at(-2), line); }
  return lines.map((line) => {
    const last = line.length - 1;
    const goesOn = (end, before) => { // the direction in which the street comes to `end`, or leaves it, on the other side
      const way = towards(before, end);
      let best = null, least = SHARP;
      for (const [beside, other] of next.get(key(end))) {
        if (beside === before && other === line) continue;
        const on = towards(end, beside), turn = turnOf(way, on);
        if (turn < least) { least = turn; best = on; }
      }
      return best;
    };
    // The direction in each point: that of the circle through it and its neighbours. Null at a corner.
    const along = line.map((p, i) => {
      const into = i ? towards(line[i - 1], p) : goesOn(p, line[1])?.map((v, k) => (k < 2 ? -v : v)), from = i < last ? towards(p, line[i + 1]) : goesOn(p, line[last - 1]);
      if (!into || !from || turnOf(into, from) > SHARP) return null;
      const u = into[0] * from[2] + from[0] * into[2], v = into[1] * from[2] + from[1] * into[2], l = Math.hypot(u, v);
      return [u / l, v / l];
    });
    return line.flatMap((b, i) => {
      if (!i) return [b];
      const a = line[i - 1], way = towards(a, b), l = way[2], ends = [along[i - 1] ?? way, along[i] ?? way], turns = ends.map((e) => turnOf(way, e));
      const bend = turns[0] + turns[1], n = bend * TURNS > l ? 1 : Math.max(1, Math.min(Math.ceil(bend / FINE), Math.ceil(l / 1.5))), pull = turns.map((t) => Math.min(l, 4 * BULGE / Math.max(Math.sin(t), 0.001)));
      return Array.from({ length: n }, (_, k) => {
        if (k === n - 1) return b;
        const t = (k + 1) / n, s = 1 - t, A = s * s * (1 + 2 * t), B = t * t * (3 - 2 * t), C = t * s * s * pull[0], D = -t * t * s * pull[1];
        return [0, 1].map((c) => a[c] * A + b[c] * B + ends[0][c] * C + ends[1][c] * D);
      });
    });
  });
}

/** What of a street is not painted: these numbers added up. LEFT and RIGHT: the lines along its edges, as seen from above with the street running up; MIDDLE: the dashes. */
export const LEFT = 1, MIDDLE = 2, RIGHT = 4;
export const FROM_EDGE = 0.6;     // m from the edge of a street to the line along it
const INSIDE = FROM_EDGE - 0.07;  // m that a line must lie within another street to be covered by it: so it ends at the other's own line
const STEP = 0.5;                 // m
const TIGHT = 1 / 30;             // 1/m: a street that bends more than this is a roundabout or a slip road: one lane, no dashes
const PIECE = 32, NEAR = 16 + 12; // m: size of the cells; half the longest piece and the widest two halves

/** streets: { line, wide (m, half its width at each point), bridge, rank (the smaller, the greater the street), painted }. Gives for each that is painted what is not painted on its pieces: for each point the list of
 * [part of the way from the point before where this begins, what is not painted from there on]; undefined for the others. A bridge covers no street below it, nor the other way round. */
export function unpainted(streets) {
  const pieces = new Table(PIECE, 9);
  streets.forEach(({ line, wide }, n) => {
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]], cut = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 16) || 1; // none longer than NEAR allows for
      for (let k = 0; k < cut; k++) {
        const [x0, z0, w0, x1, z1, w1] = [k / cut, (k + 1) / cut].flatMap((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, wide[i - 1] + (wide[i] - wide[i - 1]) * t]);
        pieces.add((x0 + x1) / 2, (z0 + z1) / 2, x0, z0, x1, z1, n, w0, w1);
      }
    }
  });
  const { data } = pieces;
  return streets.map((street, n) => {
    if (!street.painted) return undefined;
    const { line, wide, bridge, rank } = street, bare = [[]];
    const steps = line.map((p, i) => (i ? towards(line[i - 1], p) : [0, 0, 0])), length = steps.reduce((sum, [, , l]) => sum + l, 0);
    let along = 0;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1], b = line[i], [ux, uz, l] = steps[i], near = new Set(), widest = Math.max(wide[i - 1], wide[i]);
      let turned = 0, over = 0;
      for (const j of [i - 1, i]) if (j && j < line.length - 1) { turned += turnOf(steps[j], steps[j + 1]); over += (steps[j][2] + steps[j + 1][2]) / 2; }
      const always = turned > TIGHT * over ? MIDDLE : 0;
      for (let k = 0, stops = Math.ceil(l / 16) || 1; k < stops; k++) for (const o of pieces.near(a[0] + ux * l * (k + 0.5) / stops, a[1] + uz * l * (k + 0.5) / stops, NEAR)) {
        const m = data[o + 6];
        if (m !== n && !streets[m].bridge === !bridge && distSqToSegment(data[o], data[o + 1], a[0], a[1], b[0], b[1]) < (widest + Math.max(data[o + 7], data[o + 8]) + 8) ** 2) near.add(o);
      }
      const covered = (x, z, less = 0) => { // by another street
        for (const o of near) {
          const other = streets[data[o + 6]], x0 = data[o + 2], z0 = data[o + 3], dx = data[o + 4] - x0, dz = data[o + 5] - z0, t = ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz),
            half = data[o + 7] + (data[o + 8] - data[o + 7]) * t;
          if (t < 0 || t > 1 || distSqToSegment(x, z, x0, z0, x0 + dx, z0 + dz) > (half - INSIDE) ** 2) continue;
          if (!less || other.painted && (other.rank < rank || other.rank === rank && data[o + 6] < n || less < half + 2)) return true;
        }
        return false;
      };
      const cut = near.size ? Math.ceil(l / STEP) : 1;
      const parts = [];
      for (let k = 0; k < cut; k++) {
        const d = l * (k + 0.5) / cut, x = a[0] + ux * d, z = a[1] + uz * d, side = wide[i - 1] + (wide[i] - wide[i - 1]) * d / l - FROM_EDGE;
        const off = near.size ? (covered(x + uz * side, z - ux * side) ? LEFT : 0) | (always || covered(x, z, Math.min(along + d, length - along - d)) ? MIDDLE : 0) | (covered(x - uz * side, z + ux * side) ? RIGHT : 0) : always;
        if (off !== parts.at(-1)?.[1]) parts.push([k / cut, off]);
      }
      bare.push(parts);
      along += l;
    }
    return bare;
  });
}
