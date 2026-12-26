// Terraces of landmarks that stand above the hill: `deck: { ring, y, bank, flight, ramps, walks }` of an entry in features/landmarks/*.js.
//   bank: { shelf, slope, reach } = round the ring a level strip of `shelf` metres, then turf that falls `slope` metres a metre until it meets the hill; it ends
//     `reach` metres from the ring in any case, so choose that large enough,
//   flight: { from: [x, z] on the edge, to: [x, z] at the foot, half: [[as far as so many metres from the edge, width / 2], ...], line: [[metres from the edge, height], ...] } = steps down through it,
//   ramps: [{ from, to, half, line }] = more ways down of the same kind; a flight or a ramp may also lead down from a terrace without a bank,
//   walks: [{ from, to, half }] = paths over the turf, in the same way: the model lays them, and nothing grows there.
import { pointInRing } from '../core/geo.js';

const GAP = 0.02; // m between the stone of the ring and the first grass

/** Distance from a point outside to the ring (flat x, z). */
export function reach(x, z, ring) {
  let best = Infinity;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const ux = ring[i] - ring[j], uz = ring[i + 1] - ring[j + 1], k = Math.max(0, Math.min(1, ((x - ring[j]) * ux + (z - ring[j + 1]) * uz) / (ux * ux + uz * uz || 1)));
    best = Math.min(best, Math.hypot(x - ring[j] - ux * k, z - ring[j + 1] - uz * k));
  }
  return best;
}

/** The second value at `d` on a line of points [distance, value]: the height of a flight of steps, say. */
export function along(line, d) {
  let i = 1;
  while (i < line.length - 1 && line[i][0] < d) i++;
  const [a, h] = line[i - 1], [b, k] = line[i];
  return h + (k - h) * Math.max(0, Math.min(1, (d - a) / (b - a)));
}

/** Where a point lies in the flight: metres from its upper edge, or -1 beside it. */
export function onFlight(flight, x, z) {
  if (!flight) return -1;
  const [ax, az] = flight.from, dx = flight.to[0] - ax, dz = flight.to[1] - az, len = Math.hypot(dx, dz), d = ((x - ax) * dx + (z - az) * dz) / len;
  if (d < 0 || d > len) return -1;
  const half = (flight.half.find(([to]) => d <= to) ?? flight.half.at(-1))[1];
  return Math.abs((x - ax) * dz - (z - az) * dx) / len <= half ? d : -1;
}

/** Height of the turf outside the ring: level on the shelf, then falling. */
const turfAt = ({ ring, y, bank }, x, z) => y - bank.slope * Math.max(0, reach(x, z, ring) - bank.shelf);

/** All ways down from a deck: its flight, then its ramps. */
export const waysDown = ({ flight, ramps = [] }) => (flight ? [flight, ...ramps] : ramps);

/** Height of the ground (x, z) with the deck on it, where the hill alone has the height h. The deck is in world coordinates, flight.line in metres above deck.y. */
export function deckHeight(deck, x, z, h) {
  if (h >= deck.y) return h;
  if (pointInRing(x, z, deck.ring)) return deck.y;
  let top = -Infinity; // of the ways that lead over this place: the highest carries the bike
  for (const way of waysDown(deck)) {
    const d = onFlight(way, x, z);
    if (d >= 0) top = Math.max(top, deck.y + along(way.line, d));
  }
  if (top > -Infinity) return Math.max(h, top);
  return deck.bank ? Math.max(h, turfAt(deck, x, z)) : h;
}

/** The turf of the bank as plain lists: rows of points round the ring, further and further out. `hill(x, z)` = the ground without it. */
export function bankMesh(deck, hill) {
  const { ring, bank, flight } = deck, far = bank.reach, rows = [GAP, bank.shelf];
  for (let d = bank.shelf + 0.8; d < far; d += 0.8) rows.push(d);
  let area = 0;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) area += ring[j] * ring[i + 1] - ring[i] * ring[j + 1];
  const sign = area > 0 ? 1 : -1, spots = []; // [x, z, outwards x, z]: every metre along the ring, and a fan round its corners
  const normal = (i) => { const n = ring.length, a = i % n, b = (i + 2) % n, ux = ring[b] - ring[a], uz = ring[b + 1] - ring[a + 1], l = Math.hypot(ux, uz) || 1; return [(uz / l) * sign, (-ux / l) * sign, l]; };
  for (let i = 0; i < ring.length; i += 2) {
    const n = ring.length, before = normal((i + n - 2) % n), [nx, nz, len] = normal(i), turn = Math.atan2(before[0] * nz - before[1] * nx, before[0] * nx + before[1] * nz);
    const fan = turn * sign > 0 ? Math.max(1, Math.ceil(Math.abs(turn) / 0.3)) : 1, x = ring[i], z = ring[i + 1];
    for (let k = 0; k < fan; k++) { const q = Math.atan2(before[1], before[0]) + (turn * k) / fan; spots.push([x, z, Math.cos(q), Math.sin(q)]); }
    const tx = -nz * sign, tz = nx * sign; // along the edge
    const many = Math.max(1, Math.ceil(len)), ts = Array.from({ length: many }, (_, k) => k / many);
    if (flight) for (const [, half] of flight.half) for (const s of [-1, 1]) { // the turf ends at the cheeks of the steps
      const l = Math.hypot(flight.to[0] - flight.from[0], flight.to[1] - flight.from[1]), px = flight.from[0] - ((flight.to[1] - flight.from[1]) / l) * half * s, pz = flight.from[1] + ((flight.to[0] - flight.from[0]) / l) * half * s;
      const t = ((px - x) * tx + (pz - z) * tz) / len;
      if (t > 0 && t < 1 && Math.hypot(x + tx * t * len - px, z + tz * t * len - pz) < 0.05) ts.push(t);
    }
    for (const t of ts.sort((a, b) => a - b)) spots.push([x + tx * t * len, z + tz * t * len, nx, nz]);
  }
  const position = [], normals = [], index = [], w = rows.length, shown = [], step = 0.2;
  const high = (px, pz) => turfAt(deck, px, pz);
  for (const [x, z, nx, nz] of spots) for (const d of rows) {
    const px = x + nx * d, pz = z + nz * d, h = high(px, pz), gx = (high(px + step, pz) - high(px - step, pz)) / (2 * step), gz = (high(px, pz + step) - high(px, pz - step)) / (2 * step), l = Math.hypot(gx, gz, 1);
    position.push(px, h, pz); normals.push(-gx / l, 1 / l, -gz / l); shown.push(h > hill(px, pz) - 0.05);
  }
  const mid = (...k) => [0, 2].map((c) => k.reduce((s, i) => s + position[3 * i + c], 0) / k.length);
  for (let i = 0; i < spots.length; i++) for (let k = 1; k < w; k++) {
    const a = i * w + k - 1, b = a + 1, c = ((i + 1) % spots.length) * w + k - 1, e = c + 1;
    if (!(shown[a] || shown[b] || shown[c] || shown[e])) continue;
    const [x, z] = mid(a, b, c, e);
    if (onFlight(flight, x, z) >= 0 || pointInRing(x, z, ring)) continue;
    if (sign > 0) index.push(a, c, b, b, c, e); else index.push(a, b, c, b, e, c);
  }
  return { position, normals, index };
}
