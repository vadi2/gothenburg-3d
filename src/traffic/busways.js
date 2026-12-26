// The streets of their own that buses have (class "service" with "no": 2, see pipeline/busways.py), as pieces of the lane network: which of them buses can use, and
// where a car street has to be cut because one begins in the middle of it. No three.js or ctx.
import { roadWidth } from '../core/road-width.js';

const BESIDE = 2.5, ALONG = 0.9, SHARE = 0.35; // m from a track, the cosine of the angle to it, and the share of the piece that runs so: the trams have it, and buses don't look out for those behind them
const ROOM = 3, MEET = 5.5;                    // m of width that a bus needs, and that two need to meet
const STEP = 4, CELL = 40;                     // m
const ONLY_BUSES = 2;

/** Is s a street for buses alone, and wide enough? */
const forBuses = (s) => s.t === 'road' && s.c === 'service' && s.no === ONLY_BUSES && !s.sc && !s.tu && roadWidth(s) >= (s.ow ? ROOM : MEET);
const key = (p, i) => p[i] * 1e6 + p[i + 1];

/** The pieces of line p (x, y, x, y, ...) between the points in `at`. */
function cut(p, at) {
  const pieces = [];
  let from = 0;
  for (let i = 2; i < p.length; i += 2) if (i === p.length - 2 || at.has(key(p, i))) { pieces.push(p.slice(from, i + 2)); from = i; }
  return pieces;
}

/** Tells whether a line runs along the tram tracks, not across them. All in decimetres. */
function alongTracks(segments) {
  const cells = new Map(), size = CELL * 10, id = (x, y) => Math.floor(x / size) * 1e5 + Math.floor(y / size);
  for (const { t, c, p } of segments) {
    if (t !== 'rail' || c !== 'tram') continue;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], length = Math.hypot(dx, dy) || 1, seen = new Set();
      for (let d = 0, n = Math.ceil(length / 100), k = 0; k <= n; d = (++k / n)) seen.add(id(p[i] + dx * d, p[i + 1] + dy * d));
      for (const c of seen) { if (!cells.has(c)) cells.set(c, []); cells.get(c).push([p[i], p[i + 1], dx / length, dy / length, length]); }
    }
  }
  const beside = (x, y, ux, uy) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [ax, ay, vx, vy, length] of cells.get(id(x + i * size, y + j * size)) ?? []) {
      const s = (x - ax) * vx + (y - ay) * vy;
      if (s >= 0 && s <= length && Math.abs((x - ax) * vy - (y - ay) * vx) < BESIDE * 10 && Math.abs(ux * vx + uy * vy) > ALONG) return true;
    }
    return false;
  };
  return (p) => {
    let near = 0, all = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], length = Math.hypot(dx, dy) || 1, n = Math.ceil(length / 10 / STEP);
      for (let k = 0; k < n; k++) { all += length / n; if (beside(p[i] + dx * (k + 0.5) / n, p[i + 1] + dy * (k + 0.5) / n, dx / length, dy / length)) near += length / n; }
    }
    return near > all * SHARE;
  };
}

/**
 * segments: the roads layer; drives(s): do cars or buses drive on this street anyway?
 * Returns a function: the lines of street s for the lane network, or null for one that isn't in it.
 */
export function* busways(segments, drives) {
  const own = segments.filter(forBuses), points = new Map(); // how many streets have this point
  const count = (s) => { for (let i = 0; i < s.p.length; i += 2) { const k = key(s.p, i); points.set(k, (points.get(k) ?? 0) + 1); } };
  own.forEach(count);
  const starts = new Set(points.keys()), joints = new Set(), ends = new Map(); // ends: how many pieces end at this point
  let n = 0;
  for (const s of segments) {
    if (++n % 1000 === 0) yield;
    if (drives(s)) for (let i = 0; i < s.p.length; i += 2) { const k = key(s.p, i); if (starts.has(k)) { joints.add(k); ends.set(k, Infinity); } }
  }
  for (const [k, many] of points) if (many > 1) joints.add(k);
  const onTracks = alongTracks(segments);
  yield;
  let pieces = own.flatMap((s) => cut(s.p, joints).filter((p) => !onTracks(p)).map((p) => ({ s, p, a: key(p, 0), b: key(p, p.length - 2) })));
  for (const { a, b } of pieces) for (const k of [a, b]) ends.set(k, (ends.get(k) ?? 0) + 1);
  for (let before = -1; before !== pieces.length;) { // from the loose ends on: what leads nowhere is left out
    before = pieces.length;
    pieces = pieces.filter(({ a, b }) => {
      if (ends.get(a) > 1 && ends.get(b) > 1) return true;
      for (const k of [a, b]) ends.set(k, ends.get(k) - 1);
      return false;
    });
  }
  const lines = new Map();
  for (const { s, p } of pieces) { if (!lines.has(s)) lines.set(s, []); lines.get(s).push(p); }
  const used = new Set(pieces.flatMap(({ a, b }) => [a, b]));
  return (s) => lines.get(s) ?? (drives(s) ? cut(s.p, used) : null);
}
