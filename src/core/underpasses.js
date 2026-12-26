// Underpasses for bikes and walkers: a short tunnel of the roads layer whose floor has been measured (`fl`: its height at the first and the last point, dm,
// from pipeline/underpasses.py). Here it gets its roof below the road and its ways up. trenches.js takes the result as it takes the highways' tunnels.
// The short tunnels of ordinary streets, under a highway or through a hill, are dug the same way.
import { distSqToSegment, flatToXZArray } from './geo.js';
import { roadWidth } from './road-width.js';
import { Grid } from './spatial.js';

export const HEADROOM = 2.4;  // m from the floor to the ceiling
export const STREET_HEADROOM = 3.6; // m, the same for cars and vans
const ROOF = 0.45; // m from the ceiling up to the road above: the sheet of the ground lies up to 0.37 below a street, and must not show inside
const SLOPES = [0.06, 0.08, 0.1, 0.12, 0.15]; // of the way up: the first that comes up before the next street, and within REACH
const SOIL = 0.6; // m more on the roof where a street goes into a hillside: between its corners the ground dips a little
const REACH = 60, STEP = 0.5; // m
const BED = 2; // m: half a track's bed
const MORE = 14; // m that a tunnel may be longer than drawn, to come out from under a street
const NEAR = 1000; // dm round a tunnel where paths are looked at
const BESIDE = 1.5; // m between the end of a path and the middle of the one it joins
const PIT = 0.6; // m between the edge of a path and the wall beside it, as trenches.js digs it
const KERB = 0.4; // m that the wall may stand on the edge of a street that runs along beside it: how wide that is, is no more exact
const WALL = 0.5; // m beside a sunk path: the wall and a little air
const LEVEL = 8; // m: two paths that far from a mouth, give or take, are about as deep there
const DRIVEN = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service']);
const ON_FOOT = new Set(['cycleway', 'path', 'footway', 'pedestrian']);
/** What is dug: streets first, so that a cycle path in the same underpass finds the street beside it out of its way. on: the streets or paths that lead there. edge: m between the edge of a street above and the front of the tunnel, whose beam is a metre thick. slopes: for a street a short way up between walls is better than a gentle one. joins: they end beside each other too, not only at a common point. hill: also where no road lies above. as: what their runs are called. */
const KINDS = [
  { on: new Set(['secondary', 'tertiary', 'unclassified', 'residential', 'living_street']), head: STREET_HEADROOM, edge: 0.5, slopes: SLOPES.slice(2), joins: false, hill: true, as: { street: true } }, // on: as in pipeline/underpasses.py
  { on: ON_FOOT, head: HEADROOM, edge: 1.2, slopes: SLOPES, joins: true, hill: false, as: { path: true } },
];
const turned = (p) => { const q = []; for (let i = p.length - 2; i >= 0; i -= 2) q.push(p[i], p[i + 1]); return q; };
const steps = (len) => Array.from({ length: Math.ceil(len / STEP) + 1 }, (_, i) => Math.min(len, i * STEP));
const key = (p, i) => `${p[i]},${p[i + 1]}`;

/** The point m metres along the line p (dm, y north) as [x, z] in metres. */
function along(p, m) {
  for (let i = 0; i + 3 < p.length; i += 2) {
    const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10;
    if (m > l && i + 5 < p.length) { m -= l; continue; }
    const t = l ? Math.min(1, m / l) : 0;
    return [(p[i] + (p[i + 2] - p[i]) * t) / 10, -(p[i + 1] + (p[i + 3] - p[i + 1]) * t) / 10];
  }
  return [p[0] / 10, -p[1] / 10];
}

/** Whether (x, z) lies on the lanes of a street or the bed of a track, or up to `room` m beside it: over(x, z, room, decks, least). but: streets left out, as they lead down themselves. decks: also below one that lies on a bridge. least: not where the ground under its middle is lower than that, in m; a deck counts all the same. */
function streetsNear(segments, near, ground, but) {
  const grid = new Grid(20), far = 3;
  for (const s of segments) {
    if (s.tu || s.sunk || but.has(s) || !(s.t === 'rail' || DRIVEN.has(s.c))) continue;
    const half = s.t === 'rail' ? BED : roadWidth(s) / 2, p = flatToXZArray(s.p);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4), m = half + far;
      if (near(s.p[i], s.p[i + 1]) || near(s.p[i + 2], s.p[i + 3]) || Math.hypot(bx - ax, bz - az) > NEAR / 10) grid.insert({ ax, az, bx, bz, half, deck: !!s.br }, Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
    }
  }
  return (x, z, room, decks, least = -Infinity) => {
    for (const { ax, az, bx, bz, half, deck } of grid.at(x, z)) {
      if ((deck && !decks) || distSqToSegment(x, z, ax, az, bx, bz) >= (half + room) ** 2) continue;
      if (deck || least === -Infinity) return true;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1))); // how far along the street the place next to it is
      if (ground(ax + (bx - ax) * t, az + (bz - az) * t) >= least) return true;
    }
    return false;
  };
}

/**
 * Cuts the underpasses and the ways up from them in place, like findTrenches(), and returns { runs, skipped }.
 * tools: ground(x, z), owns(s): whether s belongs to a bridge, which nothing may cut, and from trenches.js length(s), cut(segments, s, spans, len) and sample(s, at).
 */
export function digUnderpasses(segments, tools) {
  const dug = KINDS.map((kind) => dig(segments, tools, kind));
  return { runs: dug.flatMap((d) => d.runs), skipped: dug.reduce((n, d) => n + d.skipped, 0) };
}

function dig(segments, { ground, owns = () => false, length, cut, sample }, kind) {
  const runs = [], tunnels = segments.filter((s) => s.fl && s.tu && kind.on.has(s.c)), room = kind.head + ROOF;
  let skipped = 0;
  if (!tunnels.length) return { runs, skipped };
  const nodes = new Map(), cells = new Set(), cell = (x, y) => Math.floor(x / NEAR) * 4096 + Math.floor(y / NEAR);
  for (const { p } of tunnels) for (const i of [-NEAR, 0, NEAR]) for (const k of [-NEAR, 0, NEAR]) cells.add(cell(p[0] + i, p[1] + k));
  const near = (x, y) => cells.has(cell(x, y));
  const local = segments.filter(({ p }) => {
    for (let i = 0; i < p.length; i += 2) if (near(p[i], p[i + 1]) || (i && Math.abs(p[i] - p[i - 2]) + Math.abs(p[i + 1] - p[i - 1]) > NEAR)) return true;
    return false;
  });
  const paths = local.filter((s) => s.t === 'road' && kind.on.has(s.c) && !s.tu && !s.br && !owns(s));
  // Where a path ends on another one, that one is cut there. Not every such place is a corner of it: the end may lie a little beside it.
  const pieces = new Grid(20), marks = new Map(paths.map((s) => [s, []]));
  if (kind.joins) for (const s of paths) {
    const p = flatToXZArray(s.p);
    for (let i = 0, m = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az);
      if (near(s.p[i], s.p[i + 1]) || near(s.p[i + 2], s.p[i + 3])) pieces.insert({ s, ax, az, bx, bz, l, m }, Math.min(ax, bx) - BESIDE, Math.min(az, bz) - BESIDE, Math.max(ax, bx) + BESIDE, Math.max(az, bz) + BESIDE);
      m += l;
    }
  }
  for (const [k, [x, z]] of new Map([...paths, ...tunnels].flatMap((s) => [0, s.p.length - 2].map((i) => [key(s.p, i), [s.p[i] / 10, -s.p[i + 1] / 10]])))) for (const { s, ax, az, bx, bz, l, m } of pieces.at(x, z)) {
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l * l || 1))), off = Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z);
    if (off < BESIDE && k !== key(s.p, 0) && k !== key(s.p, s.p.length - 2)) marks.get(s).push({ k, m: m + t * l, off });
  }
  for (const s of paths) {
    const ends = [key(s.p, 0), key(s.p, s.p.length - 2)], len = length(s);
    const at = [{ k: ends[0], m: 0 }];
    for (const q of marks.get(s).sort((a, b) => a.off - b.off)) if (q.m > 1 && q.m < len - 1 && !at.some((o) => Math.abs(o.m - q.m) < 1)) at.push(q);
    at.sort((a, b) => a.m - b.m).push({ k: ends[1], m: len });
    cut(segments, s, at.slice(1).map((q, i) => [at[i].m, q.m]), len).forEach((part, i) => {
      for (const [here, there, first] of [[at[i].k, at[i + 1].k, true], [at[i + 1].k, at[i].k, false]]) nodes.set(here, [...(nodes.get(here) ?? []), { s: part, first, here, there }]);
    });
  }
  const own = new Set(!kind.hill ? [] : tunnels.flatMap((s) => [0, s.p.length - 2].flatMap((i) => ways(key(s.p, i), 0).map((w) => w.s))));
  const over = streetsNear(local, near, ground, own), plans = [], other = new Grid(20), gone = new Set();
  /** Notes where path s lies, for blocked(). */
  const note = (s) => {
    const p = flatToXZArray(s.p), half = roadWidth(s) / 2;
    for (let i = 0, m = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az);
      if (near(s.p[i], s.p[i + 1]) || near(s.p[i + 2], s.p[i + 3])) other.insert({ s, ax, az, bx, bz, half, m, l }, Math.min(ax, bx) - half, Math.min(az, bz) - half, Math.max(ax, bx) + half, Math.max(az, bz) + half);
      m += l;
    }
  };
  for (const s of new Set([...local.filter((s) => s.t === 'road' && ON_FOOT.has(s.c) && !s.tu && !s.br && owns(s)), ...[...nodes.values()].flat().map((w) => w.s)])) note(s);
  /** Whether another path crosses there that is not about as far down: d metres from the mouth of these ways. */
  const blocked = (points, d, list, own) => points.some(([x, z]) => {
    for (const { s, ax, az, bx, bz, half, m, l } of other.at(x, z)) {
      if (s === own || gone.has(s) || distSqToSegment(x, z, ax, az, bx, bz) >= half * half) continue;
      const w = list.find((o) => o.s === s), k = m + Math.max(0, Math.min(l, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l || 1)));
      if (!w || Math.abs(w.d + (w.first ? k : w.len - k) - d) > LEVEL) return true;
    }
    return false;
  });
  /** The points m metres along p: its middle and both edges. */
  const across = (p, half, m, len) => {
    const [x, z] = along(p, m), [ax, az] = along(p, Math.max(0, m - 1)), [bx, bz] = along(p, Math.min(len, m + 1)), l = Math.hypot(bx - ax, bz - az) || 1;
    const nx = (bz - az) / l * half, nz = -(bx - ax) / l * half;
    return [[x, z], [x + nx, z + nz], [x - nx, z - nz]];
  };
  const below = (s, m, len, room, decks, least) => across(s.p, roadWidth(s) / 2, m, len).some(([x, z]) => over(x, z, room, decks, least));
  /** Makes tunnel s longer at its first or last point, along the only path that goes on there, until it is out from under the streets. Returns by how much, or null. */
  function lengthen(s, first, stays) {
    const at = key(s.p, first ? 0 : s.p.length - 2), list = nodes.get(at) ?? [], [w] = list;
    if (list.length !== 1) return null;
    const len = length(w.s);
    let m = 0;
    for (let k = STEP; k < Math.min(len, MORE); k += STEP) if (stays(w.s, w.first ? k : len - k, len, -k)) m = k + STEP;
    if (!m) return 0;
    if (m >= Math.min(len, MORE)) return null;
    const bits = cut(segments, w.s, w.first ? [[0, m], [m, len]] : [[0, len - m], [len - m, len]], len), taken = bits[w.first ? 0 : 1];
    let left = bits[w.first ? 1 : 0];
    const p = w.first === first ? turned(taken.p) : taken.p;
    s.p = first ? [...p.slice(0, -2), ...s.p] : [...s.p, ...p.slice(2)];
    segments.splice(segments.indexOf(taken), 1);
    if (left === w.s) { left = { ...left }; segments[segments.indexOf(w.s)] = left; } // cut() keeps the first part in the old object, which is noted at its old length
    gone.add(w.s); note(left);
    const here = key(s.p, first ? 0 : s.p.length - 2);
    nodes.delete(at);
    nodes.set(here, [...(nodes.get(here) ?? []), { ...w, s: left, here }]);
    nodes.set(w.there, nodes.get(w.there).map((o) => (o.s === w.s && o.there === at ? { ...o, s: left, there: here } : o)));
    return m;
  }
  /** A tunnel that can't be dug stays as it is drawn: what it was lengthened by is a path again. */
  function giveUp(s, more) {
    skipped++;
    const len = length(s), [a, b] = more.map((m) => m ?? 0), spans = [[0, a], [a, len - b], [len - b, len]].filter(([p, q]) => q - p > 0.05);
    cut(segments, s, spans, len).forEach((part, i) => { if (spans[i][0] !== a) for (const k of ['tu', 'lv', 'fl']) delete part[k]; });
  }
  const long = tunnels.map((s) => { // all of them first: what is planned below must not change any more
    const len = length(s), decks = !steps(len).some((m) => below(s, m, len, 0, false)); // only a bridge above: it does as well
    const reach = [0, s.p.length - 2].map((i) => ways(key(s.p, i), 0));
    /** Whether the tunnel has to go on there: below a street, or below a path that crosses. A street hardly higher than its floor is the one the path comes out on. */
    const stays = (e) => (w, m, l, d) => below(w, m, l, kind.edge, decks, s.fl[e] / 10 + kind.head / 2) || blocked(across(w.p, roadWidth(w) / 2 + PIT, m, l), -d, reach[e], w);
    const more = [true, false].map((first, e) => lengthen(s, first, stays(e)));
    return { s, drawn: len, decks, more };
  });
  for (const { s, drawn, decks, more } of long) {
    const len = length(s), [a, b] = s.fl, reach = [0, s.p.length - 2].map((i) => ways(key(s.p, i), 0));
    const at = (m) => Math.min(...across(s.p, roadWidth(s) / 2 + PIT, m, len).map(([x, z]) => ground(x, z))); // the lowest ground across the path there
    const measured = (m) => (a + (b - a) * Math.max(0, Math.min(1, (m - more[0]) / drawn))) / 10, hill = (m) => kind.hill && at(m) >= measured(m) + room + SOIL;
    if (more.includes(null) || !steps(len).some((m) => below(s, m, len, 0, decks) || hill(m))) { giveUp(s, more); continue; }
    const covering = steps(len).filter((m) => hill(m) || below(s, m, len, kind.edge, decks) || blocked(across(s.p, roadWidth(s) / 2 + PIT, m, len), 0, reach[m < len / 2 ? 0 : 1], s));
    let from = covering[0], to = covering.at(-1);
    const lower = Math.max(0, ...covering.map((m) => measured(m) + room - at(m))); // our ground is not everywhere as high as the road is
    const floor = (m) => measured(m) - lower, covered = (m) => at(m) >= floor(m) + room + (kind.hill ? SOIL : -0.01);
    while (from > 0 && covered(from - STEP)) from = Math.max(0, from - STEP);
    while (to < len && covered(to + STEP)) to = Math.min(len, to + STEP);
    plans.push({ s, more, len, from, to, floor, lower, ups: [[0, from], [s.p.length - 2, len - to]].map(([i, gone], e) => ({ ways: ways(key(s.p, i), gone), gone, y: floor(e ? to : from) })) });
  }
  /** Every path that leads away from a mouth, with its distance from there. */
  function ways(k, from) {
    const out = [], seen = new Set(), todo = [[k, from]];
    while (todo.length) {
      const [at, d] = todo.shift();
      for (const e of d < REACH ? nodes.get(at) ?? [] : []) {
        if (seen.has(e.s)) continue;
        seen.add(e.s);
        const len = length(e.s);
        out.push({ ...e, d, len });
        todo.push([e.there, d + len]);
      }
    }
    return out;
  }
  /** How far each way has to be sunk if it climbs that steeply, [[way, m]], or null if a street is in the way. */
  const climb = ({ ways: list, y }, slope) => {
    const out = [], open = new Set();
    for (const w of list) {
      if (w !== list[0] && w.d > list[0].d && !open.has(w.here)) continue; // that one begins where the ground has been reached
      let m = 0;
      for (; m < w.len; m += STEP) {
        const k = w.first ? m : w.len - m;
        if (Math.max(...across(w.s.p, kind.hill ? roadWidth(w.s) / 2 : 0, k, w.len).map(([x, z]) => ground(x, z))) <= y + slope * (w.d + m) + (kind.hill ? 0.08 : 0.02)) break; // a street up to both edges
        if (below(w.s, k, w.len, PIT - KERB, false) || blocked(across(w.s.p, roadWidth(w.s) / 2 + PIT, k, w.len), w.d + m, list, w.s)) return null;
      }
      if (w.d + m > REACH) return null;
      if (m >= w.len) {
        if (!list.some((o) => o !== w && o.here === w.there && o.s !== w.s)) return null; // it ends down there
        open.add(w.there);
      }
      if (m > 0) out.push([w, Math.min(m, w.len)]);
    }
    return out;
  };
  for (const { s, more, len, from, to, floor, ups } of plans) {
    const climbs = ups.map((u) => { for (const slope of kind.slopes) { const list = climb(u, slope); if (list) return { slope, list }; } return null; });
    const twice = climbs.every(Boolean) && climbs[0].list.some(([w]) => climbs[1].list.some(([o]) => o.s === w.s)); // one path leads up from both mouths
    if (twice || !climbs.every(Boolean) || climbs.some(({ list }) => list.some(([w]) => w.s.sunk || Math.abs(length(w.s) - w.len) > 0.1))) { giveUp(s, more); continue; }
    const lay = (part, d, y) => {
      const run = sample(part, () => ({ d: 1, depth: 0 }));
      let m = 0;
      run.pts.forEach((q, i) => {
        if (i) m += Math.hypot(q.x - run.pts[i - 1].x, q.z - run.pts[i - 1].z);
        // Lengths differ by a few cm after the cut, as corners are kept in dm: nothing of a way up may count as covered.
        q.d = part.tube ? Math.min(0, d(m)) : Math.max(0, d(m)); q.y = Math.min(q.base, y(m, q.d)); q.depth = q.base - q.y;
      });
      runs.push(Object.assign(run, kind.as));
    };
    const spans = [[0, from], [from, to], [to, len]].filter(([p, q]) => q - p > 0.05), opened = { br: 1, sunk: 1 };
    const parts = cut(segments, s, spans, len);
    spans.forEach(([p, q], i) => {
      const part = parts[i];
      delete part.fl;
      if (p === from) { Object.assign(part, { sunk: 1, tube: 1 }); lay(part, (m) => -Math.min(m, q - p - m), (m) => floor(p + m)); return; }
      delete part.tu; delete part.lv;
      const e = p ? 1 : 0;
      lay(Object.assign(part, opened), (m) => (e ? m : q - m), (m, d) => ups[e].y + climbs[e].slope * d);
    });
    climbs.forEach(({ slope, list }, e) => {
      for (const [w, m] of list) {
        const whole = m > w.len - 0.5, cuts = whole ? [[0, w.len]] : w.first ? [[0, m], [m, w.len]] : [[0, w.len - m], [w.len - m, w.len]];
        const bits = cut(segments, w.s, cuts, w.len), part = bits[whole || w.first ? 0 : 1], l = whole ? w.len : m;
        delete part.lv;
        lay(Object.assign(part, opened), (k) => w.d + (w.first ? k : l - k), (k, d) => ups[e].y + slope * d);
      }
    });
  }
  trim();
  return { runs, skipped };
  /** Stairs that lead down to such a path end at its wall, not above the heads of those down there. */
  function trim() {
    const over = (x, z) => runs.some(({ pts, tube }) => !tube && pts.some((q, i) => i && Math.max(q.depth, pts[i - 1].depth) > 0.3 && distSqToSegment(x, z, pts[i - 1].x, pts[i - 1].z, q.x, q.z) < (q.hw + WALL) ** 2));
    for (const s of local) if (s.c === 'steps' && !s.tu && !s.br && !owns(s)) {
      const len = length(s), free = steps(len).filter((m) => !over(...along(s.p, m)));
      if (free.length < 2 || free.length === steps(len).length) continue;
      const from = free[0], spans = [[0, from], [from, free.at(-1)], [free.at(-1), len]].filter(([p, q]) => q > p);
      s.p = cut([], { ...s }, spans, len)[spans.findIndex(([p]) => p === from)].p;
    }
  }
}
