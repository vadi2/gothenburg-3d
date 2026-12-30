// The dashes between the lanes of a highway run on from one piece of road into the next, on the ground and on decks. No three.js.
import { DASH, isHighway } from './road-width.js';

const cache = new WeakMap(), PERIOD = DASH.dash + DASH.gap;

/** Map of highway → how far into the pattern of dashes it begins, m: it goes on where the highway before it ended. */
export function dashStarts(segments) {
  if (cache.has(segments)) return cache.get(segments);
  const highways = segments.filter((s) => s.t === 'road' && isHighway(s)), ending = new Map(), out = new Map();
  for (const s of highways) { const k = s.p.slice(-2).join(); if (ending.has(k)) ending.get(k).push(s); else ending.set(k, [s]); }
  const way = (p, i) => { const x = p[i + 2] - p[i], y = p[i + 3] - p[i + 1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  /** The highway that runs most directly into s. */
  const before = (s) => {
    const [x, y] = way(s.p, 0), on = (o) => { const [u, v] = way(o.p, o.p.length - 4); return u * x + v * y; };
    return (ending.get(s.p.slice(0, 2).join()) ?? []).filter((o) => o !== s && on(o) > 0.5).sort((a, b) => on(b) - on(a))[0];
  };
  for (const s of highways) {
    const chain = [];
    let o = s;
    while (o && !out.has(o) && !chain.includes(o)) { chain.push(o); o = before(o); }
    let at = o && out.has(o) ? out.get(o) + runLength(o.p) : 0; // a ring begins anywhere
    for (const q of chain.reverse()) { out.set(q, at % PERIOD); at += runLength(q.p); }
  }
  cache.set(segments, out);
  return out;
}

/** Length in m of a line in dm, as roads.json has it. */
export function runLength(p) {
  let l = 0;
  for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  return l / 10;
}
/** Where a part of highway s (x, z in m) that lies on the ground beside its decks begins in the pattern: the last part ends where s does. */
export function dashFrom(start, s, xz) {
  if (start === undefined) return 0;
  const n = xz.length, { p } = s, ends = Math.hypot(xz[n - 2] - p[p.length - 2] / 10, xz[n - 1] + p[p.length - 1] / 10) < 0.2;
  let l = 0;
  if (ends) for (let i = 2; i < n; i += 2) l += Math.hypot(xz[i] - xz[i - 2], xz[i + 1] - xz[i - 1]);
  return ends ? start + Math.max(0, runLength(p) - l) : start;
}
