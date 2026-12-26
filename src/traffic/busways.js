// The streets of their own that buses have (class "service" with "no": 2, see pipeline/busways.py), as pieces of the lane network: which of them buses can use, and
// where a car street has to be cut because one begins in the middle of it. No three.js or ctx.
import { isRamp, roadWidth } from '../core/road-width.js';

const BESIDE = 2.5, ALONG = 0.9, SHARE = 0.35; // m from a track, the cosine of the angle to it, and the share of the piece that runs so: the trams have it, and buses don't look out for those behind them
const ROOM = 3, MEET = 5.5, LINK = 80;         // m of width that a bus needs, and that two need to meet; a shorter link in both directions than LINK may be narrower: most have no width in the data
const STEP = 4, CELL = 40;                     // m
const SHARPEST = 2.6, LOOK = 12;               // radians that a bus can turn from one street into the next, and over how many metres its direction is measured
const ONLY_BUSES = 2;

const lengthOf = (p) => { let sum = 0; for (let i = 0; i + 3 < p.length; i += 2) sum += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10; return sum; };
/** Is s a street for buses alone, and wide enough? */
const forBuses = (s) => s.t === 'road' && s.c === 'service' && s.no === ONLY_BUSES && !s.sc && !s.tu && roadWidth(s) >= (s.ow || lengthOf(s.p) < LINK ? ROOM : MEET);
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

/** Which way line p runs from its point i on, over the next LOOK metres. step: 2 forwards, -2 backwards. */
function heading(p, i, step) {
  let j = i, d = 0;
  while (d < LOOK * 10 && j + step >= 0 && j + step < p.length) { d += Math.hypot(p[j + step] - p[j], p[j + step + 1] - p[j + 1]); j += step; }
  return Math.atan2(p[j + 1] - p[i + 1], p[j] - p[i]);
}
const oneWay = (s) => !!s.ow || s.c === 'motorway' || s.c === 'trunk' || isRamp(s);
/** The ways a bus takes: small streets (no `good`) only where there is nothing else, as chooseNext in features/traffic.js has it. */
const taken = (ways) => (ways.some((w) => w.good) ? ways.filter((w) => w.good) : ways);
/** Can a bus going in direction `way` come from one of these, or go on by one of them? */
const goesOn = (way, ways) => taken(ways).some((w) => Math.abs(Math.atan2(Math.sin(way - w.way), Math.cos(way - w.way))) < SHARPEST);

/**
 * segments: the roads layer; drives(s): do cars or buses drive on this street anyway? goodFor(s): do buses drive on it by choice?
 * Returns a function: the lines of street s for the lane network, or null for one that isn't in it.
 */
export function* busways(segments, drives, goodFor) {
  const own = segments.filter(forBuses), points = new Map(); // how many of them have this point
  for (const { p } of own) for (let i = 0; i < p.length; i += 2) { const k = key(p, i); points.set(k, (points.get(k) ?? 0) + 1); }
  const joints = new Set(), others = new Map(); // others: which ways one comes from and goes on by the streets that are driven on anyway
  let n = 0;
  for (const s of segments) {
    if (++n % 1000 === 0) yield;
    if (!drives(s)) continue;
    for (let { p } = s, i = 0; i < p.length; i += 2) {
      const k = key(p, i);
      if (!points.has(k)) continue;
      joints.add(k);
      if (s.no && s.no !== ONLY_BUSES) continue;
      if (!others.has(k)) others.set(k, { come: [], go: [] });
      const { come, go } = others.get(k), good = goodFor(s), at = (list, way) => list.push({ way, good }), before = i > 0, after = i < p.length - 2;
      if (!oneWay(s) || s.ow !== 2) { if (before) at(come, heading(p, i, -2) + Math.PI); if (after) at(go, heading(p, i, 2)); }
      if (!oneWay(s) || s.ow === 2) { if (after) at(come, heading(p, i, 2) + Math.PI); if (before) at(go, heading(p, i, -2)); }
    }
  }
  for (const [k, many] of points) if (many > 1) joints.add(k);
  const onTracks = alongTracks(segments);
  yield;
  let pieces = own.flatMap((s) => cut(s.p, joints).filter((p) => !onTracks(p)).map((p) => {
    const last = p.length - 2, there = { from: key(p, 0), to: key(p, last), go: heading(p, 0, 2), come: heading(p, last, -2) + Math.PI };
    const back = { from: there.to, to: there.from, go: heading(p, last, -2), come: heading(p, 0, 2) + Math.PI };
    return { s, p, ways: s.ow === 2 ? [back] : s.ow ? [there] : [there, back] };
  }));
  // What leads nowhere is left out, or only back round a corner that no bus gets round; and so is what is left then without a joint with another street.
  const none = { come: [], go: [] };
  for (let before = -1; before !== pieces.length;) {
    before = pieces.length;
    const at = new Map();
    for (const q of pieces) for (const w of q.ways) for (const [k, what] of [[w.from, 'go'], [w.to, 'come']]) { if (!at.has(k)) at.set(k, { come: [], go: [] }); at.get(k)[what].push({ q, way: w[what], good: true }); }
    const ways = (k, what, q) => [...(others.get(k) ?? none)[what], ...at.get(k)[what].filter((o) => o.q !== q)];
    pieces = pieces.filter((q) => q.ways.every((w) => goesOn(w.come, ways(w.to, 'go', q)) && goesOn(w.go, ways(w.from, 'come', q))));
    const reached = new Set(others.keys());
    for (let size = -1; size !== reached.size;) { size = reached.size; for (const { ways: [{ from, to }] } of pieces) if (reached.has(from) || reached.has(to)) reached.add(from).add(to); }
    pieces = pieces.filter(({ ways: [w] }) => reached.has(w.from));
  }
  const lines = new Map(), used = new Set();
  for (const { s, p, ways: [{ from, to }] } of pieces) { if (!lines.has(s)) lines.set(s, []); lines.get(s).push(p); used.add(from).add(to); }
  return (s) => lines.get(s) ?? (drives(s) ? cut(s.p, used) : null);
}
