// Where the other cyclists ride: every cycle path and shared path of the map, cut where paths meet, as edges with a direction.
// Dead ends are left out, and what only leads to one, so that nobody has to turn round or vanish: what is left are loops and through routes.
import { dividedPath, roadWidth } from '../core/road-width.js';

export const CELL = 100, SPAWN = 30; // m: cells of the places where cyclists start, and how far those are apart
const SHARP = -0.5, AWAY = 120; // no turns of more than 120°; from every edge the way leads on to somewhere at least this far away, in metres
const key = (p, i) => (p[i] + 50000) * 100000 + p[i + 1] + 50000;
const underpass = (s) => !!s.tube; // core/underpasses.js; the tunnels of highways are roads of other classes
const rides = (s) => s.t === 'road' && (s.c === 'cycleway' || s.c === 'path') && (underpass(s) || (!s.tu && !(s.lv < 0))) && s.sc !== 'crosswalk';
export const cellKey = (ix, iz) => (ix + 500) * 1000 + iz + 500;

/**
 * Generator: the edges, each { xz, cum, len, own, to, back, mid, half, base }: own = a real cycle path, to = edges it may go on to,
 * mid and half: the middle of the part to ride on, in metres right of the line, and half its width; base: where one rides, keeping right.
 * Returns { edges, cells }: cells: cellKey -> [edge, metres along it, x, z, metres it stands for] of every SPAWN metres of cycle path.
 */
export function* cycleNetwork(segments) {
  const ways = segments.filter(rides), uses = new Map(), nodes = new Map(), all = [];
  yield;
  for (const { p } of ways) for (let i = 0; i < p.length; i += 2) { const k = key(p, i); uses.set(k, (uses.get(k) || 0) + (i === 0 || i === p.length - 2 ? 2 : 1)); }
  yield;
  const node = (k) => { let n = nodes.get(k); if (!n) nodes.set(k, (n = { out: [], in: [] })); return n; };
  const edge = (s, p, from, to, dir) => {
    const n = (to - from) / 2 + 1, xz = new Float32Array(n * 2), cum = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      const i = dir > 0 ? from + 2 * j : to - 2 * j;
      xz[2 * j] = p[i] / 10; xz[2 * j + 1] = -p[i + 1] / 10;
      if (j) cum[j] = cum[j - 1] + Math.hypot(xz[2 * j] - xz[2 * j - 2], xz[2 * j + 1] - xz[2 * j - 1]);
    }
    const ride = dividedPath(s)?.ride, half = (ride?.w ?? roadWidth(s)) / 2, mid = ride ? ride.off * dir : 0;
    const a = node(key(p, dir > 0 ? from : to)), b = node(key(p, dir > 0 ? to : from));
    const e = { xz, cum, len: cum[n - 1], own: s.c === 'cycleway', bridge: !!s.br, under: underpass(s), a, b, to: [], from: [], back: null, dead: false, mid, half, base: mid + (s.ow ? 0 : half * 0.5) };
    a.out.push(e); b.in.push(e); all.push(e);
    return e;
  };
  let count = 0;
  for (const s of ways) {
    const p = s.p;
    let from = 0;
    for (let i = 2; i < p.length; i += 2) {
      if (i < p.length - 2 && uses.get(key(p, i)) < 2) continue;
      if (key(p, i) !== key(p, from) || i - from > 2) {
        const there = edge(s, p, from, i, 1);
        if (!s.ow) { there.back = edge(s, p, from, i, -1); there.back.back = there; }
      }
      from = i;
    }
    if (++count % 150 === 0) yield;
  }
  // Take away what leads nowhere, and then what led only there.
  // Nobody turns back sharply either, nor rides round and round a small loop at the end of a path.
  const first = [0, 0, 0, 0], last = [0, 0, 0, 0];
  const turns = (e, o) => { along(e, e.len, last); along(o, 0, first); return last[2] * first[2] + last[3] * first[3] < SHARP; };
  for (const [i, e] of all.entries()) {
    if (i % 800 === 799) yield;
    e.to = e.len > 0 ? e.b.out.filter((o) => o !== e.back && o.len > 0 && !turns(e, o)) : [];
    for (const o of e.to) o.from.push(e);
  }
  for (const [i, e] of all.entries()) {
    if (i % 300 === 299) yield;
    const x = e.xz.at(-2), z = e.xz.at(-1), seen = new Set([e, e.back]), queue = [e];
    let away = false;
    for (let q = 0; q < queue.length && !away; q++) for (const o of queue[q].to) {
      if (seen.has(o)) continue;
      seen.add(o); queue.push(o);
      if (Math.hypot(o.xz.at(-2) - x, o.xz.at(-1) - z) > AWAY) { away = true; break; }
    }
    e.dead = !away;
  }
  const alive = (list) => list.some((e) => !e.dead);
  const check = [...all];
  for (let i = 0; i < check.length; i++) {
    if (i % 1500 === 1499) yield;
    const e = check[i];
    if (e.gone || (!e.dead && alive(e.to) && alive(e.from))) continue;
    e.dead = e.gone = true;
    check.push(...e.from, ...e.to);
  }
  yield;
  const edges = all.filter((e) => !e.dead), cells = new Map();
  for (const e of edges) {
    e.to = e.to.filter((o) => !o.dead);
    if (!e.own) continue;
    for (let s = Math.min(SPAWN, e.len) / 2; s < e.len; s += SPAWN) {
      const [x, z] = along(e, s), k = cellKey(Math.floor(x / CELL), Math.floor(z / CELL)), c = cells.get(k), place = [e, s, x, z, Math.min(SPAWN, e.len)];
      if (c) c.push(place); else cells.set(k, [place]);
    }
  }
  for (const e of all) e.a = e.b = e.from = null;
  return { edges, cells };
}

/** [x, z, dx, dz] at s metres along edge e. */
export function along(e, s, out = [0, 0, 0, 0]) {
  const { xz, cum } = e;
  let i = 1;
  while (i < cum.length - 1 && cum[i] < s) i++;
  const l = cum[i] - cum[i - 1] || 1e-6, dx = (xz[2 * i] - xz[2 * i - 2]) / l, dz = (xz[2 * i + 1] - xz[2 * i - 1]) / l, t = s - cum[i - 1];
  out[0] = xz[2 * i - 2] + dx * t; out[1] = xz[2 * i - 1] + dz * t; out[2] = dx; out[3] = dz;
  return out;
}

const ends = [0, 0, 0, 0], begins = [0, 0, 0, 0];
/** Where to after e: mostly straight on, and along cycle paths rather than other ones. */
export function onward(e, random, open) {
  if (e.to.length < 2) return e.to[0];
  const free = e.to.filter((o) => open(o)), ways = free.length ? free : e.to;
  along(e, e.len, ends);
  let sum = 0;
  const odds = ways.map((o) => { along(o, 0, begins); const w = Math.exp(2.4 * (ends[2] * begins[2] + ends[3] * begins[3])) * (o.own ? 1 : 0.12); sum += w; return w; });
  let r = random() * sum;
  for (let i = 0; i < odds.length; i++) if ((r -= odds[i]) < 0) return ways[i];
  return ways[0];
}
