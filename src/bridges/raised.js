// Bridges over streets, railways and paths on land. The map has them as flat lines, so this works out their height:
// high enough above whatever passes below, falling away along the connected streets until it meets the ground, as
// gently as the distance to the next fixed spot allows. Streets are cut where a ramp starts, so that only the raised
// part becomes a deck; the rest stays an ordinary street. Railways and tram lines come first, because they climb least;
// then car roads; foot and cycle paths then climb over those, run along with them as their pavement, or come down from
// them (and from river bridges) where they join.
import { distSqToSegment } from '../core/geo.js';
import { roadWidth } from '../core/road-width.js';
import { DOOR, LEVEL, isUpstairs } from './indoors.js';
import { levelJoints } from './joints.js';
import { levelTracks } from './tram-decks.js';

const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']);
const DRIVE = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service']);
const MINOR = new Set(['unclassified', 'residential', 'living_street', 'service']);
const RAILS = new Set(['tram', 'standard_gauge']);
const RAIL_W = 3.2;              // deck width of one track
const ONLY_BUSES = 2;            // the field "no" of a street, see pipeline/street_access.py
const STAIRS = 3;                       // steps climb this much faster,
const STEEP = 0.62;                     // and up to this steep to reach the ground at their foot
const LOOSE = 2.5;                      // m above the ground up to which a way that just ends must come down to it. What ends higher leads to a door or a deck up there
const JOINT = 0.6;                      // m above the ground from which a path that joins a bridge gets a ramp
const STAYS = new Set(['Vegagatan', 'Kustgatan', 'Egnahemsvägen', 'Södra Ågatan']); // streets that lie on the ground on the city's aerial photo, the last by the map: a ramp comes down where it meets one, steeper if need be
const LEAVES = 25;                      // m: so close to its own bridge such a street may still be on the way down
const BY = 9;                           // m from the middle of such a street to its pavements
const JUNCTION = 5;                     // m: a joint one piece of street shorter than this away from there lies on the ground as well
const SWITCH = 150, BESIDE = 5.5;         // m along the rails from a switch on a bridge over water, and from that bridge's track, within which another track on a bridge is as high
const UNDER = 3;                        // m under a road bridge from which a path that carries straight on passes below it
const RIM = 0.9, GAP = 4.5;             // m a deck reaches beyond its street, and to a neighbour that it closes up with
const ROUTE = 250;                      // m from which a "bridge" that meets streets on the way is a walking route, not a bridge
const LESS = 12;                        // dm that the room above a street is less than above tracks, in the field "cl" of a bridge
const CELL = 50;
const TIGHT = 4.5;                      // m that a street gets below a bridge with short ramps; lower bridges need a sign
/**
 * clear: m from what passes below to the deck (the contact wire hangs at 5.5 m). gentle, steepest: slope of the ramps; a
 * bridge that would need more stays flat, unless it is high enough from bank to bank already (SPAN). reach: m, the longest ramp looked at. step: m between samples.
 */
const KINDS = [
  { on: RAILS, clear: { drive: 5.2, walk: 3.6, rail: 6.6 }, gentle: 0.035, steepest: 0.12, reach: 260, step: 6 },
  { on: DRIVE, clear: { drive: 5.2, walk: 3.3, rail: 6.4 }, gentle: 0.05, steepest: 0.12, reach: 150, step: 6 },
  { on: WALK, clear: { drive: 4.9, walk: 0, rail: 6.3 }, gentle: 0.07, steepest: 0.2, reach: 95, step: 3 },
];
// Trams that run in a street which is a bridge itself: they are where that street is, so they come after the streets.
const RIDE = { on: RAILS, clear: KINDS[0].clear, gentle: 0.12, steepest: 0.12, reach: 260, step: 6, ride: true };
const under = (s) => (s.t === 'rail' ? 'rail' : WALK.has(s.c) ? 'walk' : 'drive');
const level = (s) => s.lv ?? 0;
export const widthOf = (s) => (s.t === 'rail' ? RAIL_W : roadWidth(s));
// What becomes of a part of a cut line: it lies on the ground, is raised, is a bridge of the map, stays as it was, or runs on the deck of
// tracks (s.onTracks), which is its road too: nothing of it lies on the ground.
export const GROUND = 0, RAISED = 1, BRIDGE = 2, AS_IS = 3, CARRIED = 4;
const SLIP = [0.065, 0.085];             // slope of a slip road on its way up to the ramp that it joins: if there is room, at most
const LOW = { edge: 0.1, from: 0.75, to: 2.5, long: 45, below: 0.08 }; // m: a street on the ground doesn't fit under a deck this low, so it crosses it on the level, unless it runs under it for longer
const LOW_WALK = { from: 0.12, to: 2, below: 0.03 }; // the same for a path, which has to meet the asphalt without a step and may have an underpass
const BRISK = 0.08;                      // slope of the ramps to a bridge over `tracks` (see findRaised): gentler ones would begin before the last crossing, and lift that
const ON_TRACK = 3.5, TO_TRACK = 0.5; // m from the middle of a track that a path crosses on the ground, and m per m on the way down to it
const DIP = { long: 80, deep: 2.5 }; // m: a dip between two ramps up to this long and deep is filled in
// A bridge runs straight from bank to bank if that line is `from` m above the ground somewhere. clear: m below it that are enough as they are.
// cutting: a railway lies as deep as the ground this many metres along the bridge; the ground's grid has no steeper edges.
const SPAN = { from: 1.5, clear: { drive: 4.7, walk: 2.6, rail: 5.9 }, cutting: 12 };
const key = (p, i) => p[i] * 1e6 + p[i + 1];

const VIADUCT = { length: 1000, high: 8, over: 5.5, slope: 0.065 }; // m of motorway bridges in a row that make one, how high it stays, and above higher ground (the bank it ends on), slope at its ends

/** Motorway bridges on upper levels that join up over a long way, like Partihallsbron: one deck that stays up from end to end, across water too. */
export function findViaducts(segments) {
  const groups = new Map(), at = new Map(); // segment -> all it joins up with, vertex -> segment
  for (const s of segments) {
    if (s.t !== 'road' || !s.br || s.tu || !(level(s) >= 2) || (s.c !== 'motorway' && s.c !== 'trunk')) continue;
    groups.set(s, [s]);
    for (let i = 0; i < s.p.length; i += 2) {
      const o = at.get(key(s.p, i)), mine = groups.get(s), other = groups.get(o);
      if (other && other !== mine) for (const q of other) { mine.push(q); groups.set(q, mine); }
      at.set(key(s.p, i), s);
    }
  }
  const length = ({ p }) => { let l = 0; for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 10; return l; };
  return new Set([...new Set(groups.values())].filter((g) => g.reduce((l, s) => l + length(s), 0) > VIADUCT.length).flat());
}

/**
 * segments, boxes: all streets and their world bounds [x0, z0, x1, z1]. owned: those drawn as bridges over water, bridges:
 * their decks [{ s, pts, hw }], carryOn(pts): brings a raised track down along the bridge it leads to, viaducts: see above, fixed: the height of their vertices by key(). Cut streets are changed in place and their other parts appended to `segments`.
 * tracks: rails that are no segments, those beyond the old edge of the map (beyond-rails.json): bridges leave them room, they stay down.
 * Returns { decks: [{ s, pts: [{ x, z, y, base }] }], cuts: [{ s, parts }] }, y being the height of the deck.
 */
export function findRaised(city) {
  const decks = [], cuts = [], above = heights(), water = heights();
  for (const d of city.bridges) water.add(d, d.hw);
  const riders = findRiders(city);
  for (const kind of riders.size ? [KINDS[0], KINDS[1], RIDE, KINDS[2]] : KINDS) {
    const found = raise(kind, { ...city, riders }, above, water);
    for (const d of found.decks) { decks.push(d); above.add(d, widthOf(d.s) / 2); }
    cuts.push(...found.cuts);
    if (kind === KINDS[0]) for (const { s, pts } of found.decks) { city.carryOn(pts); riders.delete(s); } // up already, as part of a longer line
  }
  return { decks, cuts };
}

/** Tram bridges on land that lie in the bridge of a street, vertex on vertex, and the tracks that lead to them. */
function findRiders({ segments, owned }) {
  const street = new Set(), riders = new Set();
  const tram = (s) => s.t === 'rail' && s.c === 'tram' && !s.tu && !owned.has(s);
  for (const s of segments) if (s.t === 'road' && s.br && !s.tu && DRIVE.has(s.c) && !owned.has(s)) for (let i = 0; i < s.p.length; i += 2) street.add(key(s.p, i));
  for (const s of segments) if (s.br && tram(s)) {
    let on = 0;
    for (let i = 0; i < s.p.length; i += 2) if (street.has(key(s.p, i))) on++;
    if (on > 1) riders.add(s);
  }
  const ends = new Set([...riders].flatMap(({ p }) => [key(p, 0), key(p, p.length - 2)]));
  if (ends.size) for (const s of segments) if (tram(s) && (ends.has(key(s.p, 0)) || ends.has(key(s.p, s.p.length - 2)))) riders.add(s);
  return riders;
}

/** Cuts street or track s into parts [{ p, up }], up being one of the above: it becomes the first one, the others are appended to `segments`. Returns them all. */
export function cutStreet(segments, s, parts) {
  const whole = { ...s };
  return parts.map(({ p, up }, k) => {
    const part = k ? { ...whole } : s;
    part.p = p;
    delete part.bs;
    if (whole.e) part.e = (k ? 0 : whole.e & 1) | (k < parts.length - 1 ? 0 : whole.e & 2);
    if (up === CARRIED) part.onTracks = true;
    else if (up === BRIDGE) { part.br = 1; part.lv = Math.max(1, whole.lv ?? 1); }
    // Whatever is laid along streets on the ground (kerbs, lamps, trees) leaves the ramps of car roads alone.
    else if (up !== AS_IS && !WALK.has(s.c)) { if (up) { part.ramp = !part.br; part.br = 1; } else { delete part.br; delete part.lv; } }
    if (k) segments.push(part);
    return part;
  });
}

/**
 * Cuts the bridges out of the rail lines (field bs: from, to, ... in dm along the line), so that each is a segment of its
 * own like the bridges of streets. Those over water stay in one piece with their line: plan.js shapes them by the shore.
 * Returns the cuts, like findRaised().
 */
export function cutRailBridges(segments, inWater) {
  const cuts = [];
  for (let si = 0, n = segments.length; si < n; si++) {
    const s = segments[si];
    if (!s.bs || s.t !== 'rail' || !RAILS.has(s.c) || s.tu || (s.c !== 'tram' && s.lv < 0)) continue; // not Västlänken: the rest of it is a tunnel
    const p = s.p, cum = [0];
    for (let i = 2; i < p.length; i += 2) cum.push(cum[i / 2 - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
    const len = cum[cum.length - 1], at = (d) => {
      let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
      const t = Math.max(0, Math.min(1, (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)));
      return [Math.round(p[2 * i - 2] + (p[2 * i] - p[2 * i - 2]) * t), Math.round(p[2 * i - 1] + (p[2 * i + 1] - p[2 * i - 1]) * t)];
    };
    const wet = (a, b) => { for (let d = a; d <= b; d += 40) { const [x, y] = at(d); if (inWater(x / 10, -y / 10)) return true; } return false; };
    // To a point of the map close by, if there is one: a piece of 14 cm, in whole decimetres, points up to 45 degrees off, and the rails would follow it.
    const snap = (d) => {
      const near = cum.reduce((best, c) => (Math.abs(c - d) < Math.abs(best - d) ? c : best));
      return d < 15 ? 0 : len - d < 15 ? len : Math.abs(near - d) < 15 ? near : d;
    };
    const dry = [];
    for (let i = 0; i < s.bs.length; i += 2) {
      const a = Math.max(0, s.bs[i]), b = Math.min(len, s.bs[i + 1]);
      if (b - a > 40 && !wet(Math.max(0, a - 600), Math.min(len, b + 600))) dry.push([snap(a), snap(b)]);
    }
    if (!dry.length) continue;
    const spans = [];
    let from = 0;
    for (const [a, b] of dry) { if (a > from) spans.push([from, a, AS_IS]); spans.push([a, b, BRIDGE]); from = b; }
    if (from < len) spans.push([from, len, AS_IS]);
    const parts = spans.map(([a, b, up]) => {
      const line = at(a);
      const add = (x, y) => { const n = line.length; if (x !== line[n - 2] || y !== line[n - 1]) line.push(x, y); };
      for (let i = 1; i < cum.length - 1; i++) if (cum[i] > a && cum[i] < b) add(p[2 * i], p[2 * i + 1]);
      add(...at(b));
      return { p: line, up };
    });
    cuts.push({ s, parts });
    const { bs } = s;
    // The parts in between keep their bridges over water.
    cutStreet(segments, s, parts).forEach((part, k) => {
      const [a, b, up] = spans[k];
      if (up === AS_IS) part.bs = bs.flatMap((v, i) => (i % 2 || v < a || bs[i + 1] > b ? [] : [v - a, bs[i + 1] - a]));
    });
  }
  return cuts;
}

/**
 * Bridges of car roads that got no deck, because nothing passes below them on this map or there is no room for ramps:
 * they lie on the ground like any other street, with the same markings, kerbs and wear. Those for buses on the bridge of the trams
 * stay up there with them: trackAt(x, z) is the raised track there, or null. Returns the cuts, like findRaised().
 */
export function layFlat(segments, owned, trackAt) {
  const cuts = [];
  for (const s of segments) {
    if (!s.br || s.t !== 'road' || s.tu || s.onTracks || !DRIVE.has(s.c) || owned.has(s)) continue;
    const cut = { s, parts: s.no === ONLY_BUSES ? alongTracks(s.p, trackAt) : [{ p: s.p, up: GROUND }] };
    cutStreet(segments, s, cut.parts);
    cuts.push(cut);
  }
  return cuts;
}

/** Line p of a street, cut where the raised tracks that it runs on begin and end. */
function alongTracks(p, trackAt) {
  const parts = [], up = (x, y) => (trackAt(x / 10, -y / 10) === null ? GROUND : CARRIED);
  let part = null;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 10));
    for (let k = 0; k < n; k++) { // a metre at a time
      const at = (t) => [p[i] + dx * t / n, p[i + 1] + dy * t / n].map(Math.round), is = up(...at(k + 0.5));
      if (part?.up !== is) { if (part && k) part.p.push(...at(k)); part = { p: at(k), up: is }; parts.push(part); }
    }
    part.p.push(p[i + 2], p[i + 3]);
  }
  return parts;
}

/** Heights of the decks found so far. */
function heights() {
  const C = 20, cells = new Map(), joints = new Map(), at = (x, z) => cells.get(Math.floor(x / C) * 10007 + Math.floor(z / C)) ?? [];
  return {
    points: [], // of all decks
    joints, // by key(): height at the streets' own vertices, and whether people walk there
    add(d, hw) {
      for (const p of d.pts) this.points.push(p);
      if (d.s.t === 'road' && d.s.c !== 'motorway' && d.s.c !== 'trunk') for (const p of d.pts) if (p.keep) {
        const k = Math.round(p.x * 10) * 1e6 + Math.round(-p.z * 10);
        joints.set(k, { y: p.y, walk: WALK.has(d.s.c) || !!joints.get(k)?.walk });
      }
      for (let i = 1; i < d.pts.length; i++) {
        const a = d.pts[i - 1], b = d.pts[i], q = { a, b, hw, ramp: d.ramp }, m = hw + 8;
        for (let x = Math.floor((Math.min(a.x, b.x) - m) / C); x <= Math.floor((Math.max(a.x, b.x) + m) / C); x++)
          for (let z = Math.floor((Math.min(a.z, b.z) - m) / C); z <= Math.floor((Math.max(a.z, b.z) + m) / C); z++) {
            const k = x * 10007 + z; let l = cells.get(k); if (!l) cells.set(k, (l = [])); l.push(q);
          }
      }
    },
    /** Whether a deck at about height y covers (x, z). */
    covers(x, z, y) {
      return at(x, z).some(({ a, b, hw }) => {
        const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        return Math.abs(a.y + (b.y - a.y) * t - y) < 1 && Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < hw + RIM;
      });
    },
    /** The low decks that (x, z) lies on or under: their height, and how much each runs along (ux, uz), 0..1. A deck that starts on a `ramp` of the ground doesn't reach past its end: what lies there is on that ramp. */
    low(x, z, low, ux = 0, uz = 0) {
      const out = [];
      for (const { a, b, hw, ramp } of at(x, z)) {
        const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, on = ((x - a.x) * dx + (z - a.z) * dz) / l2, t = Math.max(0, Math.min(1, on)), y = a.y + (b.y - a.y) * t;
        if (ramp && on !== t) continue;
        if (y - low > LOW.edge && y - low < LOW.to && Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < hw + RIM) out.push({ y, along: Math.abs(dx * ux + dz * uz) / Math.sqrt(l2) });
      }
      return out;
    },
    /** Highest deck whose middle lies within r of (x, z); with a direction, the nearest of those running along it, up to 6 m from their edge. */
    at(x, z, r, ux, uz) {
      let y = null, best = Infinity;
      for (const { a, b, hw } of at(x, z)) {
        const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
        if (ux !== undefined && Math.abs(dx * ux + dz * uz) < 0.9 * Math.sqrt(l2)) continue;
        const off = Math.hypot(x - a.x - dx * t, z - a.z - dz * t), h = a.y + (b.y - a.y) * t;
        if (off > (r ?? hw + 6)) continue;
        if (ux !== undefined ? off - hw < best : y === null || h > y) { y = h; best = off - hw; }
      }
      return y;
    },
  };
}

/** A short street between two raised ends runs straight from one to the other instead of coming down to the ground between them. */
function fillDip(pts) {
  const a = pts[0], b = pts[pts.length - 1], far = [0];
  if (a.y - a.base < 0.3 || b.y - b.base < 0.3 || pts.every((p) => p.y - p.base > 0.05)) return;
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const long = far[far.length - 1], line = far.map((d) => a.y + ((b.y - a.y) * d) / long);
  if (long > DIP.long || pts.some((p, i) => line[i] - p.y > DIP.deep)) return;
  pts.forEach((p, i) => { p.y = Math.max(p.y, line[i]); });
}

/**
 * A slip road that runs together with another street at a narrow angle is as high as that one before they touch, not only where they
 * meet: without this it runs into the wall of the ramp beside it. drawn: [{ s, at, pts }], at being its vertices. Raises pts, but is
 * down again where pathAt(x, z, r) finds a footpath within r: that would have to rise as well.
 */
function levelMerges(drawn, pathAt) {
  const met = new Map();
  for (const d of drawn) for (const back of [false, true]) {
    const n = back ? d.at[d.at.length - 1] : d.at[0], way = back ? d.pts.slice().reverse() : d.pts;
    if (way.length > 1) { const l = met.get(n); if (l) l.push({ d, way }); else met.set(n, [{ d, way }]); }
  }
  const ahead = ([p, q]) => { const l = Math.hypot(q.x - p.x, q.z - p.z) || 1; return [(q.x - p.x) / l, (q.z - p.z) / l]; };
  for (const list of met.values()) for (const a of list) for (const b of list) {
    if (a.d.s.sc !== 'link' || a.d === b.d || a.way[0].y - a.way[0].base < 0.3) continue;
    const [ux, uz] = ahead(a.way), [vx, vz] = ahead(b.way);
    if (ux * vx + uz * vz < 0.8) continue;
    const room = (roadWidth(a.d.s) + roadWidth(b.d.s)) / 2 + RIM, up = [], run = [];
    let far = 0, last = 0, top = a.way[0].y;
    for (let i = 0; i < a.way.length; i++) {
      const p = a.way[i];
      if (i) far += Math.hypot(p.x - a.way[i - 1].x, p.z - a.way[i - 1].z);
      let off = Infinity, y = 0;
      if (last === i - 1 || !i) for (let k = 1; k < b.way.length; k++) {
        const q = b.way[k - 1], w = b.way[k], dx = w.x - q.x, dz = w.z - q.z, t = Math.max(0, Math.min(1, ((p.x - q.x) * dx + (p.z - q.z) * dz) / (dx * dx + dz * dz || 1)));
        const o = Math.hypot(p.x - q.x - dx * t, p.z - q.z - dz * t);
        if (o < off) { off = o; y = q.y + (w.y - q.y) * t; }
      }
      if (off < room) { last = i; top = y; far = 0; }
      up.push(Math.max(p.y, y)); // beyond the last one: see below
      run.push(far);
    }
    const end = a.way.length - 1, foot = (p) => pathAt(p.x, p.z, roadWidth(a.d.s) / 2 + 3);
    if (last >= end || a.way.some((p, i) => i <= last && up[i] - p.y > 0.3 && foot(p))) continue;
    let down = last + 1; // it has to be down here
    while (down < end && !foot(a.way[down])) down++;
    const slope = Math.max(SLIP[0], (top - a.way[down].y) / run[down]);
    if (slope > SLIP[1]) continue;
    for (let i = last + 1; i <= end; i++) up[i] = Math.max(a.way[i].y, i < down ? top - slope * run[i] : 0);
    if (!a.way.some((p, i) => up[i] - p.y >= 1)) continue; // hardly a step
    a.way.forEach((p, i) => { p.y = up[i]; });
  }
}

/**
 * Splits a long walking route (points p) where it joins or leaves the raised roads it runs along: [{ p, up, along }], or null if
 * it doesn't, or does so for most of its length and is a pavement as a whole.
 */
function routeAlong(p, above, fixed) {
  const pieces = [];
  let all = 0, over = 0;
  for (let k = 2; k < p.length; k += 2) {
    const x = p[k - 2] / 10, z = -p[k - 1] / 10, dx = p[k] / 10 - x, dz = -p[k + 1] / 10 - z, l = Math.hypot(dx, dz) || 0.1, n = Math.max(1, Math.ceil(l / 10));
    let up = 0;
    for (let i = 0; i < n; i++) if (above.at(x + (dx * (i + 0.5)) / n, z + (dz * (i + 0.5)) / n, undefined, dx / l, dz / l) !== null) up++;
    pieces.push({ l, along: up * 2 > n });
    all += l;
  }
  // Where a bridge over water joins further down than the road is, the path needs room for a ramp first.
  for (let k = 0; k <= pieces.length; k++) {
    const y = fixed.get(key(p, k * 2));
    if (y === undefined) continue;
    for (const way of [-1, 1]) for (let i = way < 0 ? k - 1 : k, v = k, d = 0; pieces[i]; i += way, v += way) {
      if ((above.at(p[v * 2] / 10, -p[v * 2 + 1] / 10) ?? y) - y <= Math.max(JOINT, d * 0.15)) break;
      pieces[i].along = false;
      d += pieces[i].l;
    }
  }
  for (const q of pieces) if (q.along) over += q.l;
  if (all < 100 || !over || over > all * 0.3) return null;
  const runs = [];
  pieces.forEach((q, i) => { const r = runs[runs.length - 1]; if (r?.along === q.along) { r.to = i + 1; r.l += q.l; } else runs.push({ from: i, to: i + 1, l: q.l, along: q.along }); });
  // Short breaks at junctions belong to the pavement, short touches do not make one.
  runs.forEach((r, i) => { if (!r.along && i && i < runs.length - 1 && r.l < 12) r.along = true; });
  const whole = [];
  for (const r of runs) { const q = whole[whole.length - 1]; if (q?.along === r.along) { q.to = r.to; q.l += r.l; } else whole.push({ ...r }); }
  for (const r of whole) if (r.l < 10) r.along = false;
  const parts = [];
  for (const r of whole) { const q = parts[parts.length - 1]; if (q?.along === r.along) q.to = r.to; else parts.push({ ...r }); }
  return parts.length < 2 ? null : parts.map(({ from, to, along }) => ({ p: p.slice(from * 2, to * 2 + 2), up: AS_IS, along }));
}

/**
 * The straight line from bank to bank, as the height at every vertex of the bridges `list` ([{ at }]): the ground at both ends is taken
 * to be as high as the bridge is there. Where several meet in the air, each pulls the others by how near its own end is. base(n): the
 * ground, or whatever else vertex n rests on; it stores that in n.y, where the heights of bridges over water are already.
 */
function spans(list, base) {
  const y = new Map(), edges = [], joins = new Map();
  for (const { at } of list) for (let i = 1, from = 0, run = [0]; i < at.length; i++) {
    run.push(run[run.length - 1] + Math.hypot(at[i].x - at[i - 1].x, at[i].z - at[i - 1].z));
    if (i < at.length - 1 && at[i].links.length === 2) continue;
    edges.push({ at: at.slice(from, i + 1), run, a: at[from], b: at[i], long: run[run.length - 1] });
    from = i; run = [0];
  }
  const held = new Set(edges.flatMap(({ a, b }) => [a, b]).filter((n) => n.y !== undefined)); // before base() fills it in
  for (const { a, b, long } of edges) for (const [n, m] of [[a, b], [b, a]]) {
    if (!joins.has(n)) { joins.set(n, []); y.set(n, base(n)); }
    joins.get(n).push([m, 1 / Math.max(1, long)]);
  }
  const loose = [...joins.keys()].filter((n) => n.links.length > 1 && !held.has(n) && n.links.every((q) => q[3]));
  for (let turn = 0, most = 1; turn < 300 && most > 0.005; turn++) {
    most = 0;
    for (const n of loose) {
      let sum = 0, all = 0;
      for (const [m, w] of joins.get(n)) { sum += y.get(m) * w; all += w; }
      most = Math.max(most, Math.abs(sum / all - y.get(n)));
      y.set(n, sum / all);
    }
  }
  for (const { at, run, a, b, long } of edges) for (let i = 1; i < at.length - 1; i++) y.set(at[i], y.get(a) + ((y.get(b) - y.get(a)) * run[i]) / (long || 1));
  return y;
}

function raise({ on, clear, gentle, steepest, reach, step, ride = false }, { segments, boxes, ground, owned, fixed, viaducts, riders, tracks = [] }, above, water) {
  const walks = on === WALK, rails = on === RAILS, mine = (s) => s.t === (rails ? 'rail' : 'road') && on.has(s.c) && !s.tu;

  // The map calls some walking routes a bridge from end to end. Only what runs along a raised road is one: its pavement.
  const cuts = [], flat = new Set();
  if (walks) for (const s of segments.slice()) if (s.br && mine(s) && !owned.has(s) && level(s) >= 1) {
    const runs = routeAlong(s.p, above, fixed);
    if (!runs) continue;
    cuts.push({ s, parts: runs });
    cutStreet(segments, s, runs).forEach((part, k) => { if (!runs[k].along) flat.add(part); });
  }

  // Only streets near a candidate matter; the city has 36,000.
  const cells = new Set(), start = [];
  const box = (i) => {
    if (4 * i < boxes.length) return [boxes[4 * i], boxes[4 * i + 1], boxes[4 * i + 2], boxes[4 * i + 3]];
    const p = segments[i].p, b = [Infinity, Infinity, -Infinity, -Infinity];
    for (let k = 0; k < p.length; k += 2) { b[0] = Math.min(b[0], p[k] / 10); b[1] = Math.min(b[1], -p[k + 1] / 10); b[2] = Math.max(b[2], p[k] / 10); b[3] = Math.max(b[3], -p[k + 1] / 10); }
    return b;
  };
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (rails && riders.has(s) !== ride) continue;
    if (!mine(s) || owned.has(s) || flat.has(s) || (!ride && (!s.br || level(s) < 1))) continue;
    start.push(s);
    const b = box(i);
    for (let x = Math.floor((b[0] - reach) / CELL); x <= Math.floor((b[2] + reach) / CELL); x++)
      for (let z = Math.floor((b[1] - reach) / CELL); z <= Math.floor((b[3] + reach) / CELL); z++) cells.add(x * 10007 + z);
  }
  // Streets that may cross a low deck on the level.
  const { from: lowFrom, to: lowTo, below: lowBelow } = walks ? LOW_WALK : LOW;
  if (!rails) for (const p of [...above.points, ...water.points]) {
    const h = p.y - ground(p.x, p.z), x = Math.floor(p.x / CELL), z = Math.floor(p.z / CELL);
    if (h > lowFrom && h < lowTo) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) cells.add((x + i) * 10007 + z + j);
  }
  // Paths that join a raised street or a river bridge.
  const joints = new Set(), heightOf = (id) => (water.joints.has(id) ? fixed.get(id) : above.joints.get(id)?.y);
  if (walks) for (let i = 0; i < segments.length; i++) {
    const s = segments[i], p = s.p;
    if (!mine(s) || owned.has(s)) continue;
    for (let k = 0; k < p.length; k += 2) {
      const id = key(p, k), y = heightOf(id);
      if (y === undefined || joints.has(id)) continue;
      const x = p[k] / 10, z = -p[k + 1] / 10;
      if (y - ground(x, z) < JOINT) continue;
      joints.add(id);
      for (let cx = Math.floor((x - reach) / CELL); cx <= Math.floor((x + reach) / CELL); cx++)
        for (let cz = Math.floor((z - reach) / CELL); cz <= Math.floor((z + reach) / CELL); cz++) cells.add(cx * 10007 + cz);
    }
  }
  const near = (i) => {
    const known = 4 * i < boxes.length, b = known ? boxes : box(i), o = known ? 4 * i : 0;
    const x1 = Math.floor(b[o + 2] / CELL), z0 = Math.floor(b[o + 1] / CELL), z1 = Math.floor(b[o + 3] / CELL);
    for (let x = Math.floor(b[o] / CELL); x <= x1; x++) for (let z = z0; z <= z1; z++) if (cells.has(x * 10007 + z)) return true;
    return false;
  };

  // Vertices of the local network, and the pieces of everything that may pass below by cell.
  const nodes = new Map(), pieces = new Map(), paths = new Map();
  const node = (p, i) => {
    const k = key(p, i); let n = nodes.get(k);
    if (!n) nodes.set(k, (n = { x: p[i] / 10, z: -p[i + 1] / 10, links: [], street: false, tops: null, y: fixed.get(k) }));
    return n;
  };
  const base = (n) => (n.y ??= (!rails && n.street ? above.at(n.x, n.z, 1) : null) ?? ground(n.x, n.z));
  const mouths = [], doors = []; // doors: where bridges end at a house, one floor up
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i], p = s.p;
    if (walks && s.tu && WALK.has(s.c) && near(i)) for (const k of [0, p.length - 2]) { const n = node(p, k); n.street = n.lies = true; } // a path comes down to the mouth of an underpass
    if ((s.tu && s.t !== 'rail') || (s.t !== 'road' && s.t !== 'rail') || s.c === 'unknown' || !near(i)) continue;
    if (s.t === 'rail' && s.lv < 0 && s.c !== 'tram') { // a tunnel, deep below: only its mouths matter
      if (rails) mouths.push(node(p, 0), node(p, p.length - 2));
      continue;
    }
    let path = null;
    if (mine(s) && !owned.has(s)) {
      const at = [];
      for (let k = 0; k < p.length; k += 2) at.push(node(p, k));
      const cost = s.c === 'steps' ? 1 / STAIRS : 1; // metres walked per metre of ramp
      for (let k = 1; k < at.length; k++) {
        const l = Math.hypot(at[k].x - at[k - 1].x, at[k].z - at[k - 1].z);
        at[k].links.push([at[k - 1], l / cost, cost < 1, s.br]); at[k - 1].links.push([at[k], l / cost, cost < 1, s.br]);
      }
      paths.set(s, (path = { s, at, cost, along: false }));
      if (walks) continue;
    } else {
      if (isUpstairs(s)) { if (walks) doors.push(node(p, 0), node(p, p.length - 2)); }
      else if (walks || owned.has(s)) for (let k = 0; k < p.length; k += 2) node(p, k).street = true;
      if (mine(s)) continue; // over water
    }
    lay(s, path);
  }
  for (const s of rails ? [] : tracks) lay(s, null);
  /** Puts the pieces of s into their cells. */
  function lay(s, path) {
    const { p } = s;
    for (let k = 2; k < p.length; k += 2) {
      const e = { ax: p[k - 2] / 10, az: -p[k - 1] / 10, bx: p[k] / 10, bz: -p[k + 1] / 10, s, path, k: k / 2, seen: null };
      for (let x = Math.floor(Math.min(e.ax, e.bx) / CELL); x <= Math.floor(Math.max(e.ax, e.bx) / CELL); x++)
        for (let z = Math.floor(Math.min(e.az, e.bz) / CELL); z <= Math.floor(Math.max(e.az, e.bz) / CELL); z++) {
          const c = x * 10007 + z; let a = pieces.get(c); if (!a) pieces.set(c, (a = [])); a.push(e);
        }
    }
  }
  const streets = (x, z) => pieces.get(Math.floor(x / CELL) * 10007 + Math.floor(z / CELL)) ?? [];
  // A street with tram tracks in it stays down with its tracks; a bridge across tracks does not.
  const passesOver = (n, e) => n.links.some((q) => q[3]) && n.links.every(([m]) => {
    const x = m.x - n.x, z = m.z - n.z, ex = e.bx - e.ax, ez = e.bz - e.az;
    return Math.abs(x * ex + z * ez) < 0.9 * Math.hypot(x, z) * Math.hypot(ex, ez);
  });
  const laid = new Map();
  if (on === DRIVE) for (const [c, l] of pieces) { const t = l.filter((e) => e.s.t === 'rail' && !e.s.br && !(e.s.lv < 0) && !riders.has(e.s)); if (t.length) laid.set(c, t); }
  if (laid.size) for (const n of nodes.values()) if (!n.street) {
    const near = laid.get(Math.floor(n.x / CELL) * 10007 + Math.floor(n.z / CELL));
    if (near) n.street = near.some((e) => distSqToSegment(n.x, n.z, e.ax, e.az, e.bx, e.bz) < 9 && !passesOver(n, e));
  }

  // Rails stay down where they cross a street on the level or run in it; streets stay down below raised rails. Right
  // beside an abutment that is the street the bridge crosses.
  const abutments = new Set();
  if (rails) for (const { s, at } of paths.values()) if (s.br) for (const n of at) abutments.add(n);
  const ends = [...abutments], besideBridge = (x, z) => ends.some((n) => Math.abs(n.x - x) < 25 && Math.abs(n.z - z) < 25 && Math.hypot(n.x - x, n.z - z) < 25);
  if (rails) for (const { s, at } of paths.values()) if (!s.br) for (let k = 1; k < at.length; k++) {
    const a = at[k - 1], b = at[k], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / l, uz = (b.z - a.z) / l;
    for (let d = Math.min(3, l / 2); d <= l; d += 6) for (const e of streets(a.x + ux * d, a.z + uz * d)) {
      if (e.s.t !== 'road' || e.s.br || !DRIVE.has(e.s.c) || distSqToSegment(a.x + ux * d, a.z + uz * d, e.ax, e.az, e.bx, e.bz) > (roadWidth(e.s) / 2 + 1) ** 2) continue;
      if (besideBridge(a.x + ux * d, a.z + uz * d)) break;
      if (d < l / 2 || l < 30) a.street = true;
      if (d >= l / 2 || l < 30) b.street = true;
      break;
    }
  }
  for (const n of abutments) n.street = false;
  for (const n of mouths) n.street = true;
  if (on === DRIVE) for (const { s, at } of paths.values()) if (!s.br) for (const n of at) {
    // Below raised rails a street may rise as far as they leave room; on the way into a tunnel it stays down, unless it comes from a bridge.
    const rail = above.at(n.x, n.z, 9);
    if (rail !== null && rail - ground(n.x, n.z) < LOW.to && !(s.lv < 0)) continue;
    const top = rail === null ? Infinity : rail - TIGHT;
    if ((s.lv < 0 && !at.some((m) => m.links.some((q) => q[3]))) || top < ground(n.x, n.z) + 0.3) n.street = true; else if (rail !== null) n.ceil = top;
  }

  /** Returns fn(node): is it LEAVES or more from every bridge among these paths? */
  const clearOf = (list) => { const at = list.filter(({ s }) => s.br).flatMap((q) => q.at); return (n) => !at.some((b) => Math.hypot(b.x - n.x, b.z - n.z) < LEAVES); };
  if (on === DRIVE) {
    for (const s of viaducts) for (const n of paths.get(s)?.at ?? []) n.street = false;
    const own = [...paths.values()].filter(({ s }) => STAYS.has(s.n)), off = clearOf(own);
    for (const { at } of own) for (const n of at) if (off(n)) for (const m of [n, ...n.links.filter((q) => q[1] < JUNCTION).map((q) => q[0])]) m.street = m.lies = true;
  }
  if (walks) { // The pavements of such a street lie on the ground with it.
    const off = clearOf([...paths.values()]);
    for (const { s, at } of paths.values()) if (!s.br) for (const n of at) {
      const by = [-BY, BY].flatMap((d) => [...streets(n.x + d, n.z + d), ...streets(n.x + d, n.z - d)]).some((e) => STAYS.has(e.s.n) && (!e.s.br || e.s.ramp) && distSqToSegment(n.x, n.z, e.ax, e.az, e.bx, e.bz) < BY ** 2);
      if (by && off(n)) n.street = n.lies = true;
    }
  }

  /** Distances (m of ramp) from a spot between vertices to all vertices around it, over this network only, up to the first beyond reach. Steps count `tall` times. */
  function spread(from, tall = 1) {
    const dist = new Map(), queue = [...from];
    while (queue.length) {
      let b = 0;
      for (let i = 1; i < queue.length; i++) if (queue[i][1] < queue[b][1]) b = i;
      const [n, d] = queue.splice(b, 1)[0];
      if (dist.has(n)) continue;
      dist.set(n, d);
      if ((!n.street || d === 0) && d < reach) for (const [m, l, steps] of n.links) if (!dist.has(m)) queue.push([m, d + (steps ? l * tall : l)]);
    }
    return dist;
  }
  /** Sets the slope that top c needs; false if that is too steep. */
  const fits = (c) => {
    c.slope = c.e && tracks.includes(c.e.s) ? BRISK : gentle;
    for (const [n, d] of c.dist) if (d > 0 && (n.street || d >= reach || n.ceil)) c.slope = Math.max(c.slope, (c.y - (n.street ? base(n) : n.ceil ?? base(n))) / Math.max(0.1, d - c.half));
    return c.slope <= steepest;
  };
  /** Stairs lead all the way down: makes those below top c so steep that the ground is reached at their foot. way(tall) gives the distances. */
  const land = (c, way) => {
    const twice = [...c.dist.keys()].some((n) => n.links.some((q) => q[2])) && way(2);
    if (!twice) return;
    for (const [e, d] of c.dist) {
      if (d <= c.half || !e.links.some((q) => q[2]) || (e.links.length > 1 && e.links.every((q) => q[2]))) continue;
      const left = c.y - c.slope * (d - c.half) - base(e), steps = (twice.get(e) ?? d) - d; // steps: on the way to e, in m of ramp
      if (left > 0 && steps > 1) c.tall = Math.max(c.tall ?? 1, Math.min(1 + left / (c.slope * steps), STEEP / STAIRS / c.slope));
    }
    if (c.tall) c.dist = way(c.tall);
  };
  /**
   * The crossings that a bridge along vertices `at` clears if it can't clear all it crosses: railways and main roads, not
   * the driveways of a yard, except where it is still up from those. None if it isn't down again at one that it can't clear.
   */
  const part = (at, found) => {
    const far = [0];
    for (let i = 1; i < at.length; i++) far.push(far[i - 1] + Math.hypot(at[i].x - at[i - 1].x, at[i].z - at[i - 1].z));
    const pos = (c) => far[c.i - 1] + (far[c.i] - far[c.i - 1]) * c.t;
    const can = found.filter(fits), main = can.filter(({ e }) => e.s.t === 'rail' || !(WALK.has(e.s.c) || MINOR.has(e.s.c)));
    const up = (f) => main.some((c) => c.y - c.slope * Math.max(0, Math.abs(pos(c) - pos(f)) - c.half) - ground(f.x, f.z) >= 1);
    return found.some((f) => !can.includes(f) && up(f)) ? [] : can.filter((f) => main.includes(f) || up(f));
  };
  const accept = (c) => { for (const n of c.dist.keys()) (n.tops ??= []).push(c); };
  /** Height at share f of piece i (between vertices i and i + 1) of a path. */
  function height({ s, at, cost: flat, along, span, down }, i, f, x, z, y) {
    const a = at[i], b = at[i + 1], l = b ? Math.hypot(b.x - a.x, b.z - a.z) : 0, low = y;
    const reachFrom = (c) => {
      if (c.n && f > 0 && (a === c.n ? b !== c.m : b === c.n && a !== c.m)) return; // the ramp of another way off the bridge
      if ((c.n || a.lies || b?.lies) && b && (c.dist.has(a) ? a !== c.n && a.street && !c.dist.has(b) : b !== c.n && b.street)) return; // beyond the street it leads to
      if (walks && b && ((!c.dist.has(a) && c.dist.get(b) >= reach) || (!c.dist.has(b) && c.dist.get(a) >= reach))) return; // beyond the longest ramp
      const cost = flat < 1 && c.tall ? flat / c.tall : flat;
      const d = Math.min((c.dist.get(a) ?? Infinity) + (l * f) / cost, b ? (c.dist.get(b) ?? Infinity) + (l * (1 - f)) / cost : Infinity);
      const down = c.slope * Math.max(0, (c.s === s && c.i === i + 1 ? Math.min(d, (l * Math.abs(f - c.t)) / cost) : d) - c.half);
      y = Math.max(y, (walks && c.over && !lowDecks(x, z).length ? Math.min(c.y, low + c.y - ground(c.x, c.z)) : c.y) - down); // from a low deck a path goes down with the hillside
    };
    if (span) y = Math.max(y, b ? lineAt(a, b, f) : line.get(a));
    if (a.tops) for (const c of a.tops) reachFrom(c);
    if (b?.tops) for (const c of b.tops) if (!a.tops?.includes(c)) reachFrom(c);
    if (along) { const q = at[i + 1] ?? at[i - 1], h = above.at(x, z, undefined, (q.x - a.x) / (Math.hypot(q.x - a.x, q.z - a.z) || 1), (q.z - a.z) / (Math.hypot(q.x - a.x, q.z - a.z) || 1)); if (h !== null) y = Math.max(y, h); }
    if (down) for (const { low: foot, slope, far } of down) if (far.has(a) && (!b || far.has(b))) { // its loose ends come down to the ground, see below
      const from = far.get(a), m = b ? from + (far.get(b) - from) * f : from;
      y = Math.max(low, Math.min(y, foot + slope * m));
    }
    return y;
  }

  /** m to the nearest of `tracks` in the cells round (x, z), Infinity without any. */
  const offTracks = (x, z) => Math.sqrt(Math.min(Infinity, ...streets(x, z).filter((e) => tracks.includes(e.s)).map((e) => distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz))));

  function sample(path) {
    const { at } = path, pts = [], fine = crossers.has(path.s) ? 2 : step;
    for (let i = 0; i < at.length; i++) {
      const a = at[i], b = at[i + 1], n = b ? Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / fine)) : 1;
      for (let k = 0; k < n; k++) {
        const x = a.x + (b ? ((b.x - a.x) * k) / n : 0), z = a.z + (b ? ((b.z - a.z) * k) / n : 0), low = ground(x, z);
        let y = height(path, i, k / n, x, z, low);
        if (fine < step) { const c = b ?? at[i - 1], l = Math.hypot(c.x - a.x, c.z - a.z) || 1; if (lowDecks(x, z).length) y = Math.max(low, Math.min(y, belowDecks(path.s, x, z, (c.x - a.x) / l, (c.z - a.z) / l))); }
        pts.push({ x, z, y, base: low, keep: k === 0 });
      }
    }
    if (walks && tracks.length && !at.some((n) => n.links.some((q) => q[3]))) { // from short stairs it comes down to the rails all the same, but not where it leads onto a bridge
      for (const p of pts) p.y = Math.max(p.base, Math.min(p.y, p.base + (offTracks(p.x, p.z) - ON_TRACK) * TO_TRACK));
    }
    // A pavement that leaves its raised road comes down on a ramp of its own.
    if (path.along) for (const back of [false, true]) for (let k = 1; k < pts.length; k++) {
      const p = pts[back ? pts.length - 1 - k : k], q = pts[back ? pts.length - k : k - 1];
      p.y = Math.max(p.y, q.y - Math.hypot(p.x - q.x, p.z - q.z) * gentle * 1.5);
    }
    return pts;
  }

  // ---------- What passes below, and how steep the way up has to be. Upper levels stand on the lower ones.
  start.sort((a, b) => level(a) - level(b));
  let any = false;
  // A viaduct is as high all along as the way down from its ends allows.
  if (on === DRIVE) for (const s of viaducts) for (const n of paths.get(s)?.at ?? []) {
    const c = { s: null, i: -1, t: 0, half: 0, slope: VIADUCT.slope, dist: spread([[n, 0]]) };
    c.y = Math.max(VIADUCT.high, base(n) + VIADUCT.over);
    for (const [m, d] of c.dist) if (m.street || (d < reach && m.links.length < 2)) c.y = Math.min(c.y, base(m) + VIADUCT.slope * d);
    accept(c);
    any = true;
  }
  // A railway that branches off a bridge over water comes down from there, but not where it is a bridge itself, right beside that one.
  if (rails && !ride) {
    const from = (n, y) => {
      if (n.tops?.some((c) => c.y - c.slope * c.dist.get(n) > y - 0.05)) return null; // as high from another end
      const c = { s: null, i: -1, t: 0, y, half: 0, dist: spread([[n, 0]]) };
      if (!fits(c)) return null;
      accept(c);
      any = true;
      return c;
    };
    for (const [s, { at }] of paths) if (s.c !== 'tram') for (const n of [at[0], at[at.length - 1]]) {
      if (!(n.y - ground(n.x, n.z) > JOINT)) continue;
      const c = from(n, n.y);
      if (c) for (const [m, d] of c.dist) if (d > 0 && d < SWITCH) for (const [o, , , br] of m.links) {
        const l = Math.hypot(o.x - m.x, o.z - m.z), y = br && l ? water.at(m.x, m.z, BESIDE, (o.x - m.x) / l, (o.z - m.z) / l) : null;
        if (y !== null && Math.abs(y - n.y) < 0.5) from(m, y);
      }
    }
  }
  // Streets that would run into the side of a low deck: up to its height, over it, and down again.
  const crossers = new Set(), lowDecks = (x, z, ux, uz) => { // the upper ones of those: a lower one lies hidden below them
    const low = ground(x, z), all = [...above.low(x, z, low, ux, uz), ...water.low(x, z, low, ux, uz)], top = Math.max(...all.map((d) => d.y));
    return all.filter((d) => d.y > top - LOW.edge * 3);
  };
  /** Height for street s, running along (ux, uz), at which those decks and their tracks lie on top of it over its whole width; Infinity without any. */
  const belowDecks = (s, x, z, ux, uz) => Math.min(...[-0.4, -0.2, 0, 0.2, 0.4].flatMap((f) => lowDecks(x - uz * f * widthOf(s), z + ux * f * widthOf(s)).map((d) => d.y))) - lowBelow;
  if (!rails) {
    const runs = [];
    for (const [s, { at }] of paths) if (!s.br && s.c !== 'steps' && !(s.lv < 0) && s.c !== 'motorway' && s.c !== 'trunk') for (let i = 1, run = null; i < at.length; i++) {
      const a = at[i - 1], b = at[i], l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(l));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, found = lowDecks(x, z, (b.x - a.x) / l, (b.z - a.z) / l);
        if (!found.length) { run = null; continue; }
        if (!run) runs.push((run = { s, at, tops: [], long: 0, high: 0, along: 0 }));
        run.long += l / n; run.high = Math.max(run.high, ...found.map((d) => d.y - ground(x, z)));
        if (found.some((d) => d.along > 0.95)) run.along += l / n;
        run.tops.push({ s, i, t, x, z, y: belowDecks(s, x, z, (b.x - a.x) / l, (b.z - a.z) / l), half: 0.5 });
      }
    }
    const crossing = runs.filter((r) => r.high > lowFrom && r.high < lowTo + LOW.edge && r.long <= LOW.long && r.along < 0.3 * r.long);
    if (on === DRIVE) for (const { at } of crossing) for (const n of at) if (lowDecks(n.x, n.z).length) n.street = false;
    for (const { s, at, tops } of crossing) {
      const list = tops.filter((_, k) => k % 3 === 0 || k === tops.length - 1);
      for (const c of list) { const a = at[c.i - 1], b = at[c.i], l = Math.hypot(b.x - a.x, b.z - a.z); c.dist = spread([[a, l * c.t], [b, l * (1 - c.t)]]); }
      const ok = list.every(fits);
      if (ok) { for (const c of list) { c.over = s; accept(c); } crossers.add(s); any = true; }
    }
  }
  for (const n of doors) if (n.links.length) {
    const c = { s: null, i: -1, t: 0, y: ground(n.x, n.z) + DOOR, half: LEVEL, dist: spread([[n, 0]]) };
    if (fits(c)) { accept(c); any = true; }
  }
  const line = on === DRIVE ? spans(start.filter((s) => !viaducts.has(s)).map((s) => paths.get(s)), base) : null;
  const plans = start.map((s) => {
    const path = paths.get(s), { at } = path, found = [];
    let beside = 0, along = 0, count = 0, blocked = false, meets = false, long = 0;
    for (let i = 1; i < at.length && !blocked; i++) {
      const a = at[i - 1], b = at[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, seen = {};
      long += l;
      const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
      for (let k = 0, n = Math.max(1, Math.ceil(l / 10)); k < n; k++) {
        const x = a.x + (dx * (k + 0.5)) / n, z = a.z + (dz * (k + 0.5)) / n, list = streets(x, z);
        count++;
        if ((walks || ride) && above.at(x, z, undefined, dx / l, dz / l) !== null) along++;
        // Next to a bridge that stays flat (rails for now), this one has to stay flat too.
        else if (list.some((e) => {
          if (!e.s.br || riders.has(e.s) || (!walks && e.s.t !== 'rail') || (e.s.t === 'rail' && (rails || above.at(x, z, 16) !== null))) return false;
          const ex = e.bx - e.ax, ez = e.bz - e.az, el = Math.hypot(ex, ez) || 1;
          if (level(e.s) < level(s) || Math.abs(ex * dx + ez * dz) < 0.9 * el * l) return false;
          const t = ((x - e.ax) * ex + (z - e.az) * ez) / (el * el);
          return t > -0.1 && t < 1.1 && Math.abs((x - e.ax) * ez - (z - e.az) * ex) / el < (walks ? 16 : 9);
        })) beside++;
        for (const part of new Set([list, streets(a.x + (dx * k) / n, a.z + (dz * k) / n), streets(a.x + (dx * (k + 1)) / n, a.z + (dz * (k + 1)) / n)])) for (const e of part) {
          if (e.seen === seen) continue;
          e.seen = seen;
          if (ride || (on === DRIVE && riders.has(e.s))) continue;
          if (Math.max(e.ax, e.bx) < x0 || Math.min(e.ax, e.bx) > x1 || Math.max(e.az, e.bz) < z0 || Math.min(e.az, e.bz) > z1 || (level(e.s) >= level(s) && !e.s.ramp)) continue;
          const ex = e.bx - e.ax, ez = e.bz - e.az, det = dx * ez - dz * ex;
          if (!det) continue;
          const t = ((e.ax - a.x) * ez - (e.az - a.z) * ex) / det, u = ((e.ax - a.x) * dz - (e.az - a.z) * dx) / det;
          if (t < 0 || t > 1 || u < 0 || u > 1) continue;
          if (e.path && [e.path.at[e.k - 1], e.path.at[e.k]].some((n) => n === a || n === b)) continue; // they meet here
          // A foot path that shares a point with a street meets it there; a bridge over it never does.
          if (walks && [a, b].some((n) => (n.x === e.ax && n.z === e.az) || (n.x === e.bx && n.z === e.bz))) { meets = true; continue; }
          if ((owned.has(e.s) && !viaducts.has(s)) || (!rails && e.s.br && e.s.t === 'rail' && level(e.s) > 0 && above.at(a.x + dx * t, a.z + dz * t, 1.5) === null)) { blocked = true; continue; } // its own height is not known here
          const sin = Math.abs(det) / (l * Math.hypot(ex, ez)), w = widthOf(e.s);
          found.push({ s, i, t, e, u, x: a.x + dx * t, z: a.z + dz * t, half: Math.min(20, (w / 2 + 1.5) / Math.max(0.3, sin)) });
          // In an interchange the bridge leads round to the street below: that stays on the ground here.
          if (e.path && !e.s.br) for (const n of [e.path.at[e.k - 1], e.path.at[e.k]]) if (!abutments.has(n)) n.street = true;
        }
      }
    }
    return { s, path, found, beside: beside > count * 0.3, along: ride ? along > 0 : along > count * 0.3, blocked: blocked || (meets && long > ROUTE) };
  });
  const lineAt = (a, b, f) => line.get(a) + (line.get(b) - line.get(a)) * f;
  /** What passes below bridge `path`: how high it has to be there, and all distances from there. free: the line from bank to bank is high enough. */
  const measure = ({ s, path: { at, cost, span }, found }) => {
    for (const c of found) {
      const { e, x, z, i, t } = c, a = at[i - 1], b = at[i], l = Math.hypot(b.x - a.x, b.z - a.z), kind = under(e.s), floor = ground(x, z);
      let low = floor;
      if (e.path) low = height(e.path, e.k - 1, c.u, x, z, floor);
      else if (!rails) low = above.at(x, z, 1.5) ?? (viaducts.has(s) ? water.at(x, z, 1.5) : null) ?? floor;
      const known = Math.min(e.s.br ? Infinity : e.s.cl ?? Infinity, (s.cl ?? Infinity) - (kind === 'drive' ? LESS : 0)) / 10; // m that the real bridge leaves it, where that is less (pipeline/bridges_over_streets.py)
      c.y = low + Math.min(clear[kind], known);
      c.way = (tall) => spread([[a, (l * t) / cost], [b, (l * (1 - t)) / cost]], tall);
      c.dist = c.way();
      if (!span) { c.free = false; continue; }
      if (e.s.c === 'standard_gauge' && low === floor) for (const d of [-1, 1]) low = Math.min(low, ground(x + ((b.x - a.x) / l) * SPAN.cutting * d, z + ((b.z - a.z) / l) * SPAN.cutting * d));
      c.free = lineAt(a, b, t) - low >= Math.min(SPAN.clear[kind], known);
    }
  };
  /** The crossings that bridge s is raised for, or null if there is no room for it to clear what it has to. */
  const choose = ({ s, path: { at }, found }) => {
    const tight = found.filter((c) => !c.free);
    if (on === DRIVE && !tight.every(fits)) {
      const lower = (m) => { for (const c of tight) if (under(c.e.s) === 'drive') c.y -= m; };
      lower(clear.drive - TIGHT);
      if (!tight.every(fits)) lower(TIGHT - clear.drive);
    }
    if (tight.every(fits)) return tight;
    // A lane right at the end of a railway bridge is not worth keeping the whole bridge down.
    const small = ({ e, x, z }) => (e.s.c === 'service' || WALK.has(e.s.c)) && [at[0], at[at.length - 1]].some((n) => Math.hypot(n.x - x, n.z - z) < 10);
    let over = [];
    if (rails) over = tight.filter((c) => !small(c));
    else if (s.c !== 'service') over = part(at, tight);
    return over.length && over.every(fits) ? over : null;
  };
  // Bridges that meet in the air: all of them run along their line, or none, if one of them has no room for what passes below.
  const groups = new Map();
  if (line) {
    const spanning = plans.filter(({ s, path: { at }, found, beside, blocked }) => found.length && !beside && !blocked && !viaducts.has(s) && at.some((a, i) => {
      const b = at[i + 1], n = b ? Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / step) : 0;
      for (let k = 0; k < n; k++) if (lineAt(a, b, k / n) - ground(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n) > SPAN.from) return true;
      return false;
    }));
    const inAir = (n) => line.get(n) - base(n) > 0.05;
    for (const first of spanning) {
      if (groups.has(first)) continue;
      const group = new Set([first]);
      for (const { path } of group) {
        const up = new Set(path.at.filter(inAir));
        for (const p of plans) if (!viaducts.has(p.s) && p.path.at.some((n) => up.has(n))) group.add(p);
      }
      for (const p of group) groups.set(p, group);
    }
  }
  const waiting = new Set(plans.map((p) => p.path)); // bridges that haven't had their turn: they may still be raised. Some never are, but then a line too few is the safe side
  /** Whether `group` runs along its line. Asked when the first of it has its turn; not if one of them crosses a bridge that is still waiting. */
  const settle = (group) => {
    for (const p of group) { groups.delete(p); p.path.span = true; }
    const kept = (p) => { measure(p); return !p.blocked && !p.beside && !p.found.some((c) => waiting.has(c.e.path)) && choose(p)?.length === p.found.filter((c) => !c.free).length; };
    if ([...group].every(kept)) return true;
    for (const p of group) p.path.span = false;
    return false;
  };
  for (const plan of plans) {
    if (groups.has(plan) && settle(groups.get(plan))) any = true;
    waiting.delete(plan.path);
    const { path, found, beside, along, blocked } = plan, { at } = path;
    if (along) {
      // The pavement of a raised road: level with it all along, ramps beyond both ends.
      path.along = true;
      const pts = sample(path);
      const ends = [[at[0], pts[0]], [at[at.length - 1], pts[pts.length - 1]]].filter(([, p]) => p.y - p.base > 0.05)
        .map(([n, p]) => ({ s: null, i: 0, t: 0, y: p.y, half: 0, slope: 0, dist: spread([[n, 0]]), n0: n }));
      if (!ends.every(fits)) { path.along = false; continue; }
      any = true;
      for (const c of ends) land(c, (tall) => spread([[c.n0, 0]], tall));
      ends.forEach(accept);
      continue;
    }
    if (blocked || !found.length || beside) continue;
    measure(plan);
    const over = choose(plan);
    if (!over) continue;
    for (const c of over) { if (walks) land(c, c.way); accept(c); }
    any = true;
  }
  /** Ramp metres from vertex n of a bridge, at height y, along its link to m, to where the path has left the bridge. */
  function offBridge(n, m, y) {
    const seen = new Set([n]);
    let out = 0;
    const walk = (a, links, d, dry) => {
      for (const [b, l] of links) {
        if (seen.has(b)) continue;
        seen.add(b);
        const long = Math.hypot(b.x - a.x, b.z - a.z), parts = Math.max(1, Math.ceil(long * 2));
        let bare = dry, k = 1;
        for (; k <= parts && bare < GAP && d + (l * k) / parts < 20; k++) {
          const x = a.x + ((b.x - a.x) * k) / parts, z = a.z + ((b.z - a.z) * k) / parts;
          if (water.covers(x, z, y) || above.covers(x, z, y)) { bare = 0; out = Math.max(out, d + (l * k) / parts); } else bare += long / parts;
        }
        if (k > parts) walk(b, b.links, d + l, bare);
      }
    };
    walk(n, [m], 0, 0);
    return out;
  }
  // A path that is up there on one side of the road crosses it on the level.
  const pavements = new Map(), arrives = (m, y) => pavements.get(m) > y - 1 || m.tops?.some((c) => c.y - c.slope * Math.max(0, c.dist.get(m) - c.half) > y - 1);
  const tops = [];
  // Stairs and paths that leave the pavement of a raised road somewhere along the way.
  for (const path of paths.values()) if (path.along) path.at.forEach((n, k) => {
    if (n.links.length < 3) return;
    const low = ground(n.x, n.z), y = height(path, k, 0, n.x, n.z, low);
    pavements.set(n, y);
    if (k > 0 && k < path.at.length - 1 && y - low >= JOINT) tops.push({ n, y, walk: true, own: [path.at[k - 1], path.at[k + 1]] });
  });
  for (const id of joints) if (nodes.has(id)) tops.push({ n: nodes.get(id), y: heightOf(id), walk: (water.joints.get(id) ?? above.joints.get(id)).walk });
  for (const { n, y, walk, own } of tops) {
    const ways = n.links.map(([m]) => { const l = Math.hypot(m.x - n.x, m.z - n.z) || 1; return [(m.x - n.x) / l, (m.z - n.z) / l]; });
    if (y - ground(n.x, n.z) > UNDER && !walk && !n.links.some((q) => q[3] || arrives(q[0], y)) && ways.some((a) => ways.some((b) => a[0] * b[0] + a[1] * b[1] < -0.7))) continue;
    for (const link of n.links) {
      const [m, l] = link;
      if (own && (own.includes(m) || (m.street && Math.abs(base(m) - y) < 1))) continue; // nothing to climb: along the pavement, or onto its road
      const way = (tall) => spread([[m, link[2] ? l * (tall ?? 1) : l]], tall).set(n, 0);
      const c = { s: null, i: -1, t: 0, y, half: offBridge(n, link, y) + 0.5, dist: way(), n, m };
      if (!fits(c)) continue;
      // The whole way down gets as steep as its first stairs need, if that is not too much; or else only the stairs do.
      for (const [e, d] of c.dist) {
        if (d <= c.half || !e.links.some((q) => q[2]) || (e.links.length > 1 && e.links.every((q) => q[2]))) continue;
        const slope = (y - base(e)) / (d - c.half);
        if (slope > steepest) continue;
        c.slope = Math.max(c.slope, slope);
        break;
      }
      land(c, way);
      accept(c);
      any = true;
    }
  }
  /** How much steeper a path gets than a ramp may, where the ground does not. */
  const tooSteep = (path) => sample(path).reduce((most, p, i, pts) => {
    const q = pts[i - 1], l = q && Math.hypot(p.x - q.x, p.z - q.z);
    return l > 0.5 ? Math.max(most, Math.abs(p.y - q.y) / l - Math.max(steepest, Math.abs(p.base - q.base) / l) - 0.02) : most;
  }, 0);
  if (!any) return { decks: [], cuts };

  // A small way that just ends, on a square or at a pavement, less than a storey up comes down there: from its last junction on, or if that is too steep or it is a bridge,
  // all that it comes down from gets steeper, unless a larger road does too. Not beside a raised road: it belongs to that one.
  const small = (path) => WALK.has(path.s.c) || MINOR.has(path.s.c), large = new Set([...paths.values()].flatMap((path) => (small(path) ? [] : path.at)));
  for (const path of paths.values()) if (!path.span && !path.along && small(path)) for (const at of [path.at, path.at.toReversed()]) {
    const n = at.at(-1), low = base(n), end = at.length - 1, tall = (k) => { const m = at[k], y = ground(m.x, m.z); return height(path, path.at.indexOf(m), 0, m.x, m.z, y); };
    const up = tall(end) - low;
    if (n.street || n.links.length > 1 || !n.tops || up < 0.3 || up > LOOSE || (walks && (above.at(n.x, n.z) ?? low) > low + 0.3)) continue;
    const far = new Map([[n, 0]]);
    let k = end;
    do { const [a, b] = [at[k], at[--k]]; far.set(b, far.get(a) + Math.hypot(a.x - b.x, a.z - b.z)); } while (k > 0 && at[k].links.length < 3 && !at[k].street);
    const slope = (tall(k) - low) / far.get(at[k]), need = n.tops.map((c) => (c.y - low) / Math.max(0.1, c.dist.get(n) - c.half));
    if (slope <= steepest && !path.s.br) (path.down ??= []).push({ low, slope, far });
    else if (need.every((v) => v <= steepest) && !n.tops.some((c) => [...c.dist.keys()].some((m) => large.has(m)))) n.tops.forEach((c, i) => { c.slope = Math.max(c.slope, need[i]); });
  }

  // ---------- Heights along every street within reach, and the cuts.
  const out = [], drawn = [];
  if (walks) for (const path of paths.values()) {
    // A path over a low deck that also meets another ramp, or decks of several heights, may get a wall or a hole there: better a step.
    const over = new Set(path.at.flatMap((n) => n.tops ?? []).map((c) => c.over).filter(Boolean));
    const steep = over.size && path.s.c !== 'steps' ? tooSteep(path) : 0;
    if (!steep) continue;
    const kept = new Map();
    for (const n of nodes.values()) if (n.tops) { kept.set(n, n.tops); n.tops = n.tops.filter((c) => !over.has(c.over)); if (!n.tops.length) n.tops = null; }
    let now = tooSteep(path);
    if (now && crossers.delete(path.s)) now = tooSteep(path); // not even below the low deck then
    if (now < steep) continue;
    for (const [n, tops] of kept) n.tops = tops; // that was not the reason
    for (const s of over) crossers.add(s);
  }
  for (const path of paths.values()) if (path.along || path.span || path.at.some((n) => n.tops)) drawn.push({ s: path.s, at: path.at, pts: sample(path) });
  const pathAt = (x, z, r) => streets(x, z).some((e) => WALK.has(e.s.c) && distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) < r * r);
  if (rails) levelTracks(drawn);
  if (on === DRIVE) levelMerges(drawn, pathAt);
  if (on === DRIVE) {
    const pts = new Map(drawn.map((d) => [d.s, d.pts]));
    const vertex = new Set(drawn.flatMap((d) => d.at.map((n) => Math.round(n.x * 10) * 1e6 + Math.round(-n.z * 10))));
    levelJoints(drawn, ground, (p, r, ux, uz) => p.y - p.base > LOW.to && streets(p.x, p.z).some((e) => {
      if (e.s.br && !pts.has(e.s)) return false; // a pavement of the bridge itself, or tracks on it
      const x = e.bx - e.ax, z = e.bz - e.az;
      if (Math.abs(x * ux + z * uz) > 0.9 * Math.hypot(x, z) * Math.hypot(ux, uz)) return false; // beside it
      if (vertex.has(Math.round(e.ax * 10) * 1e6 + Math.round(-e.az * 10)) || vertex.has(Math.round(e.bx * 10) * 1e6 + Math.round(-e.bz * 10))) return false; // joins it
      if (distSqToSegment(p.x, p.z, e.ax, e.az, e.bx, e.bz) > (r + widthOf(e.s) / 2) ** 2) return false;
      const near = pts.get(e.s)?.reduce((a, b) => (Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a));
      return !near || p.y - near.y > LOW.to;
    }), pathAt);
  }
  for (const { s, at, pts } of drawn) {
    if (on === DRIVE && !s.br && at.slice(1, -1).every((n) => !n.street && n.links.length === 2)) fillDip(pts);
    // Runs of raised samples, with one flat sample at either end.
    const runs = [];
    for (let i = 0; i < pts.length; i++) if (pts[i].y - pts[i].base > 0.05) {
      const r = runs[runs.length - 1];
      if (r && i - 1 <= r[1] + 1) r[1] = Math.min(pts.length - 1, i + 1); else runs.push([Math.max(0, i - 1), Math.min(pts.length - 1, i + 1)]);
    }
    if (!runs.length) continue;
    const parts = [];
    let from = 0;
    for (const [a, b] of runs) { if (a > from) parts.push([from, a, false]); parts.push([a, b, true]); from = b; }
    if (from < pts.length - 1) parts.push([from, pts.length - 1, false]);
    const cut = { s, parts: parts.map(([a, b, up]) => {
      const own = pts.slice(a, b + 1), p = [];
      own.forEach((q, i) => { if (q.keep || i === 0 || i === own.length - 1) p.push(Math.round(q.x * 10), Math.round(-q.z * 10)); });
      return { p, up: up ? RAISED : GROUND, own };
    }) };
    cuts.push(cut);
    cutStreet(segments, s, cut.parts).forEach((part, k) => { if (cut.parts[k].up) out.push({ s: part, pts: cut.parts[k].own }); });
  }
  return { decks: out, cuts };
}
