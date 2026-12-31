// Where highways and railways go underground: how the road or track sinks into a cutting towards a tunnel mouth, and how deep it lies there.
// Works on the roads layer alone, without three.js or ctx.
import { distSqToSegment, flatToXZArray } from './geo.js';
import { roadWidth } from './road-width.js';
import { Grid } from './spatial.js';
import { digUnderpasses } from './underpasses.js';

const DEPTH = 5.6;        // m below the ground at the mouth: lorries need 4.7, the roof and the soil the rest
const RAIL_DEPTH = 6.7;   // m: trains need room for the wire above them
export const RAIL_HALF = 2.5;    // m from the middle of a track to the wall; two tracks side by side share one cutting
const BED = 1.6;          // m from the middle of a track on the ground, where its bed would hang over the edge
const SIDING = 100;       // m
const RAMP = 120, STEEP = 62; // m a cutting is long, if nothing crosses it; with less room than STEEP it would be too steep
const COVER = 45, RAIL_COVER = 55; // m a mouth may move out to pass below streets that cross right in front of it, or run above the track
export const TUBE = 60;          // m of the tunnel itself that is drawn; its far end is black
const DOWN = 0.03;       // slope of a track with a measured height behind its mouth, where the measuring ends
const ROOMY = 0.7;        // m that the walls of such a trough stand further out on both sides
const STEP = 4;           // m between samples
const SHOULDER = 0.6;     // m between the asphalt and the wall
const TOUCH = 0.2;        // m that two roads overlap where they count as one: from there no wall stands between them
const SLOPE = 30;         // m along the road for every metre that half its width changes
const EVEN = 0.25;        // m that one of two roads which run together may lie deeper than the other
const EASY = 0.08, HARD = 0.12; // slope of a ramp below a stretch that it shares with another road: if there is room, at most

const HIGHWAY = new Set(['motorway', 'trunk']);
const isHigh = (s) => s.t === 'road' && HIGHWAY.has(s.c);
const CARS = new Set([...HIGHWAY, 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street']);
const isTrain = (s) => s.t === 'rail' && s.c === 'standard_gauge';
const sinks = (s) => isHigh(s) || isTrain(s);
const half = (s) => (s.t === 'rail' ? RAIL_HALF : roadWidth(s) / 2 + SHOULDER);
const key = (p, i) => p[i] * 1e6 + p[i + 1];
const smooth = (t) => t * t * (3 - 2 * t);
/** Depth at a share t of the way up from the mouth: 0 = mouth, 1 = level ground. Mostly an even slope, rounded at both ends. */
const depthAt = (t, deep) => (t <= 0 ? deep : t >= 1 ? 0 : deep * (1 - (0.45 * t + 0.55 * smooth(t))));

/**
 * Cuts the highways and railways of `segments` in place where they sink: the parts get sunk: 1 (and br: 1, so that nothing meant for
 * streets on the ground is put there), those inside the tunnel tube: 1. ground(x, z): height. stop(s): roads that may not sink. wet(x, z): water.
 * Returns { runs, at(x, z, tube), on(s, x, z) }. runs: [{ s, hw, pts: [{ x, z, nx, nz: to the left, hw: middle to wall, base: ground, y: road, d: m from
 * the mouth, below 0 inside, end: a tunnel is cut off here }] }]. at() gives the lowest road over (x, z) as { y, d, run, x, z: on its middle, off: m from there, ... } or null.
 */
export function findTrenches(segments, { ground, owns = () => false, stop = () => false, wet = () => false, trams = [] }) {
  const nodes = new Map();
  for (const s of segments) if (sinks(s)) for (const i of [0, s.p.length - 2]) {
    const k = key(s.p, i);
    if (!nodes.has(k)) nodes.set(k, []);
    nodes.get(k).push({ s, first: i === 0 });
  }
  const other = (e) => key(e.s.p, e.first ? e.s.p.length - 2 : 0);
  const mouths = [...nodes.values()].filter((l) => l.some((e) => e.s.tu) && l.some((e) => !e.s.tu));
  if (!mouths.length) return { runs: [], at: () => null, on: () => undefined, mouths: 0, skipped: 0, rails: { mouths: 0, skipped: 0 } };

  // Every road that leads out of a mouth, with its distance.
  const leads = mouths.map((mouth) => {
    const out = [], seen = new Set(), todo = mouth.filter((e) => !e.s.tu).map((e) => [e, 0]);
    while (todo.length) {
      const [e, from] = todo.shift();
      if (seen.has(e.s) || from > RAMP + COVER) continue;
      seen.add(e.s);
      const len = length(e.s);
      out.push({ ...e, from, len });
      for (const n of nodes.get(other(e))) if (n.s !== e.s && !n.s.tu) todo.push([n, from + len]);
    }
    return { mouth, out, seen };
  });
  const { crossing, beside: bedBeside, under } = crossings(segments, leads.flatMap((l) => [...l.seen]));
  const measured = new Map(), ramps = new Map(), tubes = new Map(); // s -> [{ first, from: m from the mouth at that end, room }]
  let skipped = 0, rails = 0; // rails: of those, railways
  for (const { mouth, out, seen } of leads) {
    if (out.some((e) => e.from === 0 && e.s.fl)) { // measured all the way (`fl`: the height of the track at both ends of a piece, dm): neither what crosses nor how long the way up may be matters
      for (const { s, first, from } of out) if (s.fl) measured.set(s, [...(measured.get(s) ?? []), { first, from }]);
      for (const e of mouth) if (e.s.tu) {
        const { s, first } = mouth.find((o) => o.s.fl), y = s.fl[first ? 0 : 1] / 10;
        if (!tubes.has(e.s)) tubes.set(e.s, []);
        tubes.get(e.s).push({ first: e.first, from: 0, room: TUBE, y });
      }
      continue;
    }
    const hits = [], edges = []; // edges: where only the walls would meet a track
    for (const { s, first, from, len } of out) {
      if (stop(s)) hits.push(from);
      walk(s, first, (x, z, nx, nz, d) => { if (wet(x + nx * roadWidth(s) / 2, z + nz * roadWidth(s) / 2) || wet(x - nx * roadWidth(s) / 2, z - nz * roadWidth(s) / 2)) hits.push(from + d); });
      for (const d of crossing(s, seen)) hits.push(from + (first ? d : len - d));
      walk(s, first, (x, z, nx, nz, d) => { if (bedBeside(x, z, seen, half(s) + BED)) (isTrain(s) ? hits : edges).push(from + d); });
      if (isTrain(s)) walk(s, first, (x, z, nx, nz, d) => { if (under(x, z, nx, nz)) edges.push(from + d); });
    }
    const reach = Math.max(...out.map((e) => e.from + e.len));
    // The first place far enough from the next thing that crosses. Only a single road can be covered for a stretch.
    const place = (list) => {
      list.sort((a, b) => a - b);
      for (let i = -1; i < list.length; i++) {
        const at = i < 0 ? 0 : list[i] + 7, room = Math.min(Math.max(STEEP, RAMP - at), (list[i + 1] ?? Infinity) - at - 5); // up at the same place, wherever the mouth is
        if (room >= STEEP) return at > (isTrain(mouth[0].s) ? RAIL_COVER : COVER) || reach - at < STEEP || (at > 0 && out.some((e) => e.from > 0 && e.from < at + 1)) ? null : { at, room };
      }
      return null;
    };
    const found = place([...hits, ...edges]) ?? place(hits); // a wall that ends beside a track is better than no tunnel mouth
    if (!found) { skipped++; if (isTrain(mouth[0].s)) rails++; continue; }
    const { at } = found, room = Math.min(found.room, reach - at);
    for (const { s, first, from } of out) if (from < at + room) {
      if (!ramps.has(s)) ramps.set(s, []);
      ramps.get(s).push({ first, from: from - at, room });
    }
    // Into the tunnel. A short one is entered from both ends and meets in the middle.
    const down = new Set(), inside = mouth.filter((e) => e.s.tu).map((e) => [e, at]);
    while (inside.length) {
      const [e, from] = inside.shift();
      if (down.has(e.s) || from > TUBE - 1) continue;
      down.add(e.s);
      if (!tubes.has(e.s)) tubes.set(e.s, []);
      tubes.get(e.s).push({ first: e.first, from, room: TUBE });
      for (const n of nodes.get(other(e))) if (n.s !== e.s && n.s.tu) inside.push([n, from + length(e.s)]);
    }
  }

  // ---------- Cut the roads and sample them.
  const runs = [];
  const lay = (s, from, marks, at) => {
    const len = length(s), near = (m, f) => f.from + (f.first ? m : len - m);
    // Sunk from the start, up to its end, or both with level ground (or a tunnel that is not drawn) in between.
    const a = from.filter((f) => f.first).map((f) => f.room - f.from), b = from.filter((f) => !f.first).map((f) => f.room - f.from);
    const lo = a.length ? Math.min(len, Math.max(...a)) : 0, hi = b.length ? Math.max(0, len - Math.max(...b)) : len;
    const whole = lo >= hi - 1 || lo > len - 1 || hi < 1;
    const spans = whole ? [[0, len, true]] : [[0, lo, true], [lo, hi, false], [hi, len, true]].filter(([p, q]) => q - p > 0.5);
    cut(segments, s, spans, len).forEach((part, i) => {
      if (!spans[i][2]) return;
      Object.assign(part, marks);
      if (marks.br) delete part.lv;
      runs.push(sample(part, (m) => {
        const [mouth] = [...from].sort((e, f) => near(spans[i][0] + m, e) - near(spans[i][0] + m, f));
        return at(near(spans[i][0] + m, mouth), Math.min(...from.map((f) => near(spans[i][0] + m, f) / f.room)), mouth.y);
      }, from[0].y !== undefined));
    });
  };
  for (const [s, from] of ramps) lay(s, from, { br: 1, sunk: 1 }, (d, share) => ({ d, depth: depthAt(share, isTrain(s) ? RAIL_DEPTH : DEPTH) }));
  for (const [s, from] of measured) {
    const len = length(s);
    Object.assign(s, { br: 1, sunk: 1 });
    delete s.lv;
    runs.push(sample(s, (m) => ({ d: Math.min(...from.map((f) => f.from + (f.first ? m : len - m))), y: (s.fl[0] + (s.fl[1] - s.fl[0]) * m / len) / 10 }), true));
  }
  for (const [s, from] of tubes) lay(s, from, { sunk: 1, tube: 1 }, (d, _, y) => (y === undefined ? { d: -d, depth: isTrain(s) ? RAIL_DEPTH : DEPTH } : { d: -d, y: y - DOWN * d })); // still tu: only cars know their way in

  // The tunnel of the trams, [{ xz, y }] from its mouths inwards. What lies in front of those is tram-courts.js.
  for (const { xz, y } of trams) {
    const run = sample({ t: 'rail', c: 'tram', tube: 1, p: Array.from(xz, (v, i) => (i % 2 ? -v : v) * 10) }, (d) => ({ d: -d, depth: 0 }));
    for (const q of run.pts) { q.depth = q.base - y; q.y = y; }
    runs.push(Object.assign(run, { rail: true }));
  }
  const dug = digUnderpasses(segments, { ground, owns, length, cut, sample });
  runs.push(...dug.runs);

  function sample(s, at, roomy = false) {
    const pts = [], p = flatToXZArray(s.p), hw = half(s) + (roomy ? ROOMY : 0);
    let m = 0;
    for (let i = 0; i + 1 < p.length; i += 2) {
      const l = i + 3 < p.length ? Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) : 0, n = Math.max(1, Math.ceil(l / STEP));
      for (let k = 0; k < (l ? n : i ? 1 : 0); k++) {
        const t = k / n, x = p[i] + (l ? (p[i + 2] - p[i]) * t : 0), z = p[i + 1] + (l ? (p[i + 3] - p[i + 1]) * t : 0), base = ground(x, z), { d, y, depth = Math.max(0, base - y) } = at(m + l * t);
        pts.push({ x, z, hw, base, depth, y: base - depth, d, nx: 0, nz: 0 });
      }
      m += l;
    }
    // A stub of a few centimetres points anywhere, as places are rounded to a decimetre.
    for (let i = pts.length - 2; i > 0; i--) if (Math.min(Math.hypot(pts[i].x - pts[i + 1].x, pts[i].z - pts[i + 1].z), Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)) < 0.5) pts.splice(i, 1);
    // A sample right at every portal, so that the ground opens up to it and no further.
    for (let i = pts.length - 1; i > 0; i--) {
      const a = pts[i - 1], b = pts[i];
      if (a.d * b.d >= 0) continue;
      const t = a.d / (a.d - b.d), l = Math.hypot(b.x - a.x, b.z - a.z), mix = (k) => a[k] + (b[k] - a[k]) * t;
      if (l * t < 0.5) a.d = 0;
      else if (l * (1 - t) < 0.5) b.d = 0;
      else pts.splice(i, 0, { ...a, x: mix('x'), z: mix('z'), base: mix('base'), depth: mix('depth'), y: mix('y'), d: 0 });
    }
    pts.forEach((q, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      q.nx = (b.z - a.z) / l; q.nz = -(b.x - a.x) / l;
    });
    return { s, hw, pts, tube: !!s.tube, rail: isTrain(s) };
  }

  // ---------- Where one piece goes on as another, walls and surfaces meet: the same direction and width on both sides.
  const joints = new Map();
  for (const r of runs) for (const first of [true, false]) {
    const k = key(r.s.p, first ? 0 : r.s.p.length - 2), q = r.pts[first ? 0 : r.pts.length - 1];
    if (!joints.has(k)) joints.set(k, []);
    joints.get(k).push({ q, r, out: first ? 1 : -1 }); // out: which way the road leads from the joint
  }
  const onwards = (l, a) => l.filter((o) => o !== a).sort((o, p) => (o.q.nx * o.out - p.q.nx * p.out) * a.q.nx * a.out + (o.q.nz * o.out - p.q.nz * p.out) * a.q.nz * a.out)[0];
  for (const l of joints.values()) for (const a of l) a.on = onwards(l, a);
  for (const l of joints.values()) for (const a of l) {
    const b = a.on;
    if (!b || (a.q.nx * b.q.nx + a.q.nz * b.q.nz) * a.out * b.out > -0.8) continue;
    const same = a.out * b.out < 0 ? 1 : -1;
    const nx = a.q.nx + (b.was ?? b.q).nx * same, nz = a.q.nz + (b.was ?? b.q).nz * same, n = Math.hypot(nx, nz);
    a.was = { nx: a.q.nx, nz: a.q.nz };
    a.next = { nx: nx / n, nz: nz / n, hw: b.on === a ? Math.max(a.r.hw, b.r.hw) : a.r.hw }; // a ramp that joins there stays as narrow as it is
  }
  for (const l of joints.values()) for (const { q, r, next } of l) { if (next) { Object.assign(q, next); widen(r, q); } else if (r.tube && l.length === 1 && q.d < 0) q.end = true; }

  // ---------- Which road is at a place?
  const flat = levelRoads(segments, runs);
  shareDepth(runs, joints, flat);
  const on = ({ a, b }, x, z) => {
    const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
    return { x: a.x + t * dx, z: a.z + t * dz, nx: a.nx, nz: a.nz, off: Math.hypot(x - a.x - t * dx, z - a.z - t * dz), hw: a.hw + (b.hw - a.hw) * t, y: a.y + (b.y - a.y) * t, base: a.base + (b.base - a.base) * t, d: a.d + (b.d - a.d) * t };
  };
  // A path beside a street in the same underpass, which lies higher, ends where the street does: with its walls it is wider down here than on the map, and would hang over the lanes.
  const streets = runs.filter((r) => r.street).flatMap(({ pts }) => pts.slice(1).map((b, i) => ({ a: pts[i], b })));
  for (const { pts, path } of runs) if (path) for (const q of pts) {
    const s = streets.map((e) => on(e, q.x, q.z)).reduce((n, e) => (n.off < e.off ? n : e), { off: Infinity });
    const by = Math.min(s.hw + q.hw - s.off, q.hw) * Math.min(1, Math.max(0, (q.y - s.y - 0.2) / 0.3)); // where they lie level there is nothing to share out
    if (!(by > 0)) continue; // or no street at all
    const side = Math.sign((q.x - s.x) * q.nx + (q.z - s.z) * q.nz);
    q.x += q.nx * side * by / 2; q.z += q.nz * side * by / 2; q.hw -= by / 2; q.snug = true; // no room for a wall of its own
  }
  const grid = new Grid(20);
  for (const run of runs) for (let i = 0; i + 1 < run.pts.length; i++) {
    const a = run.pts[i], b = run.pts[i + 1], m = Math.max(a.hw, b.hw) + 1;
    grid.insert({ a, b, run, first: i === 0, last: i + 2 === run.pts.length }, Math.min(a.x, b.x) - m, Math.min(a.z, b.z) - m, Math.max(a.x, b.x) + m, Math.max(a.z, b.z) + m);
  }
  const past = ({ a, b, first, last }, x, z) => {
    const t = ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2 || 1);
    return (first && t < 0) || (last && t > 1);
  };
  // A short siding that ends between two sunk tracks would hang in the air there: it goes with the ground it lay on.
  for (const s of segments) if (isTrain(s) && !s.tu && !s.br && length(s) < SIDING) for (const i of [0, s.p.length - 2]) {
    const q = nodes.get(key(s.p, i))?.length === 1 && at(s.p[i] / 10, -s.p[i + 1] / 10, false, null, 2.5);
    if (q && q.base - q.y > 0.5) s.tu = 1;
  }
  const railMouths = mouths.filter((l) => isTrain(l[0].s)).length;
  return {
    runs, mouths: mouths.length - railMouths, skipped: skipped - rails, rails: { mouths: railMouths, skipped: rails }, underpasses: dug, at, level: (x, z, room = 0) => flat(x, z, room), // the railways' apart
    on(s, x, z) {
      let best = null;
      for (const e of grid.at(x, z)) if (e.run.s === s) { const q = on(e, x, z); if (!best || q.off < best.off) best = q; }
      return best?.y;
    },
  };
  /** ends: whether a road also reaches half its width past its last point. */
  function at(x, z, tube = false, but = null, wider = 0, ends = true) {
    let best = null, lid = Infinity; // how close to the middle of a covered stretch
    for (const e of grid.at(x, z)) {
      if (e.run === but || (!ends && past(e, x, z))) continue;
      const q = on(e, x, z);
      if (q.off > q.hw + wider) continue;
      if (q.d < 0 && !tube) { lid = Math.min(lid, q.off); continue; }
      if (!best || q.off - q.hw < best.off - best.hw) best = Object.assign(q, { run: e.run });
    }
    return best && lid < best.off ? null : best; // just behind a portal there is ground
  }
}

/** Tells whether (x, z) lies on the carriageway of a street on the ground, or up to `room` m beside it: level(x, z, room). Knows those near the runs. */
function levelRoads(segments, runs) {
  const CELL = 20, near = new Set(), grid = new Grid(CELL), cell = (x, z) => Math.floor(x / CELL) * 16384 + Math.floor(z / CELL);
  for (const { pts, rail } of runs) if (!rail) for (const p of pts) for (let i = -1; i < 2; i++) for (let k = -1; k < 2; k++) near.add(cell(p.x + i * CELL, p.z + k * CELL));
  for (const s of segments) {
    if (s.t !== 'road' || !CARS.has(s.c) || s.tu || s.br || s.sunk) continue;
    const { p } = s, w = roadWidth(s) / 2;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, bx = p[i + 2] / 10, bz = -p[i + 3] / 10, n = Math.ceil(Math.hypot(bx - ax, bz - az) / CELL);
      let hit = false;
      for (let k = 0; k <= n && !hit; k++) hit = near.has(cell(ax + (bx - ax) * k / (n || 1), az + (bz - az) * k / (n || 1)));
      if (hit) grid.insert({ ax, az, bx, bz, w, first: i === 0, last: i + 5 >= p.length }, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    }
  }
  return (x, z, room) => grid.near(x, z, 12 + Math.max(0, room)).some((e) => {
    const { off, t } = beside(e.ax, e.az, e.bx, e.bz, x, z);
    return off < e.w + room && !(e.first && t <= 0) && !(e.last && t >= 1); // not where it only goes on from here
  });
}
/** How far (x, z) is from a-b, and at which share t of it. */
function beside(ax, az, bx, bz, x, z) {
  const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return { t, off: Math.hypot(x - ax - t * dx, z - az - t * dz) };
}

/** The narrower road grows wide towards the end q where it goes on as a wider one, along a slope and not in one step. */
function widen({ pts, hw }, q) {
  const more = q.hw - hw, list = pts[0] === q ? pts : [...pts].reverse();
  if (more <= 0) return;
  let m = 0, all = 0;
  for (let i = 1; i < list.length; i++) all += Math.hypot(list[i].x - list[i - 1].x, list[i].z - list[i - 1].z);
  const length = Math.min(more * SLOPE, all); // a short one has its own width again at its other end
  for (let i = 1; i < list.length - 1; i++) {
    m += Math.hypot(list[i].x - list[i - 1].x, list[i].z - list[i - 1].z);
    if (m >= length) return;
    list[i].hw = Math.max(list[i].hw, hw + more * (1 - m / length));
  }
}

/**
 * Two roads whose lanes run together are as deep as the shallower of them, and level with a street on the ground: otherwise a wall
 * would stand in the lanes. From there the deeper one goes down again towards its mouth, which stays where it is.
 */
function shareDepth(runs, joints, flat) {
  const links = new Map(), link = (a, b, l) => { for (const [p, q] of [[a, b], [b, a]]) { if (!links.has(p)) links.set(p, []); links.get(p).push([q, l]); } };
  const open = runs.filter((r) => !r.rail && !r.tube && !r.path && !r.street), grid = new Grid(20), todo = [];
  for (const run of open) for (let i = 0; i + 1 < run.pts.length; i++) {
    const a = run.pts[i], b = run.pts[i + 1], m = 2 * run.hw + 6;
    link(a, b, Math.hypot(b.x - a.x, b.z - a.z));
    grid.insert({ a, b, run, first: i === 0, last: i + 2 === run.pts.length }, Math.min(a.x, b.x) - m, Math.min(a.z, b.z) - m, Math.max(a.x, b.x) + m, Math.max(a.z, b.z) + m);
  }
  for (const l of joints.values()) for (const a of l) for (const b of l) if (a !== b && !a.r.rail && !a.r.tube && !b.r.tube) link(a.q, b.q, 0);
  const deep = new Map(), least = new Map(), held = new Set(); // deep: how deep they were; least: how deep the shallowest road was that they touch; held: on a street on the ground
  const was = (q) => deep.get(q) ?? q.depth;
  const lift = (q, depth) => { // but the way down to its mouth must not get too steep
    depth = Math.max(depth, Math.min(q.depth, DEPTH - HARD * q.d));
    if (depth < q.depth - 0.01) { if (!deep.has(q)) deep.set(q, q.depth); q.depth = depth; todo.push(q); }
  };
  for (const run of open) for (const p of run.pts) for (const { a, b, run: o, first, last } of grid.at(p.x, p.z)) {
    if (o === run) continue;
    const { t, off } = beside(a.x, a.z, b.x, b.z, p.x, p.z), l = Math.hypot(b.x - a.x, b.z - a.z);
    if (off > run.hw + o.hw - TOUCH || (first && t <= 0) || (last && t >= 1)) continue;
    link(p, a, t * l); link(p, b, (1 - t) * l);
    const y = a.depth + (b.depth - a.depth) * t;
    least.set(p, Math.min(least.get(p) ?? Infinity, was(a) + (was(b) - was(a)) * t));
    lift(p, y);
    if (p.depth < y) for (const [q, m] of [[a, t * l], [b, (1 - t) * l]]) lift(q, p.depth + EASY * m);
  }
  for (const run of open) for (const p of run.pts) if (p.depth > 0 && flat(p.x, p.z, run.hw - 2 * SHOULDER)) { lift(p, 0); held.add(p); }
  while (todo.length) { const p = todo.pop(); for (const [q, l] of links.get(p) ?? []) lift(q, p.depth + EASY * l); }
  for (const l of joints.values()) { const most = Math.max(...l.map(({ q }) => least.get(q) ?? Infinity)); for (const { q } of l) least.set(q, most); } // pieces of one road stay as deep as each other
  // Close to a mouth the deeper one may not come up far enough: then the other one stays down with it.
  const sink = (q, depth) => {
    depth = Math.min(depth, was(q), Math.max((least.get(q) ?? Infinity) + EVEN, DEPTH - HARD * q.d));
    if (depth > q.depth + 0.01 && !held.has(q)) { q.depth = depth; todo.push(q); }
  };
  const spread = () => { while (todo.length) { const p = todo.pop(); for (const [q, l] of links.get(p) ?? []) sink(q, p.depth - HARD * l); } };
  todo.push(...deep.keys());
  spread();
  // And a road that went down with the one beside it doesn't come up again before it goes on down to its own mouth.
  for (const { pts } of open) {
    for (let i = 1; i < pts.length; i++) if (pts[i].d < pts[i - 1].d) sink(pts[i], pts[i - 1].depth);
    for (let i = pts.length - 2; i >= 0; i--) if (pts[i].d < pts[i + 1].d) sink(pts[i], pts[i + 1].depth);
  }
  spread();
  // Only the places that touch another road were kept from going down: here the slope between them and the next ones evens out.
  for (let k = 0; k < 2; k++) for (const { pts } of open) {
    const even = pts.map((p, i) => (i && i + 1 < pts.length && deep.has(p) && !held.has(p) ? (pts[i - 1].depth + 2 * p.depth + pts[i + 1].depth) / 4 : p.depth));
    pts.forEach((p, i) => { p.depth = even[i]; });
  }
  for (const p of deep.keys()) p.y = p.base - p.depth;
}

/** What lies on the ground around the roads `asked`. crossing(s, own): how far along s (one of them) streets, paths and tracks cross it, but for those in the set own. */
function crossings(segments, asked) {
  const CELL = 50, N = 512, grid = new Grid(CELL), wanted = new Uint8Array(N * N); // cells that a question can be about; what lies further out shares the last ones
  const cell = (dm) => Math.max(0, Math.min(N - 1, Math.floor(dm / (10 * CELL)) + N / 2));
  /** Marks the cells that a piece of a road touches, with room beside it, or tells whether one of them is marked. */
  const touches = (p, i, room, mark) => {
    const x1 = cell(Math.max(p[i], p[i + 2]) + room), y0 = cell(Math.min(p[i + 1], p[i + 3]) - room), y1 = cell(Math.max(p[i + 1], p[i + 3]) + room);
    for (let x = cell(Math.min(p[i], p[i + 2]) - room); x <= x1; x++) for (let y = y0; y <= y1; y++) if (mark) wanted[x * N + y] = 1; else if (wanted[x * N + y]) return true;
    return false;
  };
  for (const s of asked) for (let i = 0; i + 3 < s.p.length; i += 2) touches(s.p, i, 10 * (half(s) + (isTrain(s) ? 9 : BED)) + 10, true);
  for (const s of segments) {
    if (s.tu || (s.t !== 'road' && s.t !== 'rail') || (s.t === 'rail' && s.lv < 0) || (s.br && !(s.lv < 1) && !(s.lv === 1 && HIGHWAY.has(s.c)))) continue;
    let p = null;
    for (let i = 0, a, b = cell(s.p[0]) * N + cell(s.p[1]); i + 3 < s.p.length; i += 2) {
      a = b; b = cell(s.p[i + 2]) * N + cell(s.p[i + 3]);
      if (a === b ? !wanted[a] : !touches(s.p, i, 0, false)) continue; // most pieces lie in one cell
      p ??= flatToXZArray(s.p);
      grid.insert([s, p[i], p[i + 1], p[i + 2], p[i + 3]], Math.min(p[i], p[i + 2]), Math.min(p[i + 1], p[i + 3]), Math.max(p[i], p[i + 2]), Math.max(p[i + 1], p[i + 3]));
    }
  }
  /** Does a track that stays on the ground run so close beside a sunk one that its bed would hang over the edge? */
  const bedBeside = (x, z, own, r) => {
    for (const [o, ax, az, bx, bz] of grid.near(x, z, r)) if (o.t === 'rail' && !own.has(o) && distSqToSegment(x, z, ax, az, bx, bz) < r * r) return true;
    return false;
  };
  /** Would the cutting of a track at (x, z) take a piece out of a lane beside it? On a bridge too, if that runs the way the track does. */
  const under = (x, z, nx, nz) => grid.near(x, z, 12).some(([o, ax, az, bx, bz]) => {
    const r = o.t === 'road' && CARS.has(o.c) && RAIL_HALF + roadWidth(o) / 2 - SHOULDER;
    return r && !(o.br && Math.abs((bx - ax) * nx + (bz - az) * nz) > 0.4 * Math.hypot(bx - ax, bz - az)) && distSqToSegment(x, z, ax, az, bx, bz) < r * r;
  });
  const crossing = (s, own) => {
    const p = flatToXZArray(s.p), found = [];
    let m = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = p.subarray(i, i + 4), l = Math.hypot(bx - ax, bz - az), r = l / 2 + 1;
      for (const [o, cx, cz, dx, dz] of new Set(grid.near((ax + bx) / 2, (az + bz) / 2, r))) {
        if (own.has(o) || (o.br && !(o.lv < 1))) continue;
        const det = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx);
        if (Math.abs(det) < 1e-9) continue;
        const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / det, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / det;
        // Another highway that only starts or ends here is a ramp of ours.
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && !(isHigh(o) && (u < 0.001 || u > 0.999))) found.push(m + t * l);
      }
      m += l;
    }
    return found;
  };
  return { crossing, beside: bedBeside, under };
}

function length(s) {
  let l = 0;
  for (let i = 2; i < s.p.length; i += 2) l += Math.hypot(s.p[i] - s.p[i - 2], s.p[i + 1] - s.p[i - 1]) / 10;
  return l;
}

/** Calls fn(x, z, nx, nz, m) every few metres along s, m from its first or its last point. */
function walk(s, first, fn) {
  const p = flatToXZArray(s.p), len = length(s);
  let m = 0;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz) || 1e-6, n = Math.ceil(l / STEP);
    for (let k = 0; k < n; k++) fn(p[i] + dx * k / n, p[i + 1] + dz * k / n, dz / l, -dx / l, first ? m + l * k / n : len - m - l * k / n);
    m += l;
  }
}

/** Cuts s at the ends of `spans` ([from, to] in m): it becomes the first part, the others are appended to segments. Returns all. */
function cut(segments, s, spans, len) {
  if (spans.length === 1) return [s];
  const { p } = s, whole = { ...s }, parts = spans.map(() => []);
  let m = 0, k = 0;
  parts[0].push(p[0], p[1]);
  for (let i = 0; i + 3 < p.length; i += 2) {
    const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10;
    while (k < spans.length - 1 && spans[k][1] <= m + l + 1e-6 && spans[k][1] < len) {
      const t = l ? (spans[k][1] - m) / l : 0, x = Math.round(p[i] + (p[i + 2] - p[i]) * t), y = Math.round(p[i + 1] + (p[i + 3] - p[i + 1]) * t);
      add(parts[k], x, y); add(parts[++k], x, y);
    }
    add(parts[k], p[i + 2], p[i + 3]);
    m += l;
  }
  return parts.map((q, i) => {
    const part = i ? { ...whole } : s;
    part.p = q;
    if (whole.e) part.e = (i ? 0 : whole.e & 1) | (i < parts.length - 1 ? 0 : whole.e & 2);
    if (i) segments.push(part);
    return part;
  });
}
const add = (q, x, y) => { if (q[q.length - 2] !== x || q[q.length - 1] !== y) q.push(x, y); };

/**
 * Cuts holes into a ground mesh. quads: convex, as [x, z, x, z, x, z, x, z]. attrs: [{ array, size }], the first of them the positions.
 * lists: lists of corner numbers, three per triangle. bounds: { lo, hi }, x y z per list, where they are known. Returns { attrs, lists } with the new corners at the end of the arrays, or null where nothing is hit.
 */
export function cutHoles(quads, attrs, lists, bounds = null) {
  const cell = 40, grid = new Grid(cell), pos = attrs[0].array, count = pos.length / 3, boxes = [];
  let X0 = Infinity, Z0 = Infinity, X1 = -Infinity, Z1 = -Infinity;
  for (const q of quads) {
    let area = 0;
    for (let i = 0; i < 8; i += 2) area += q[i] * q[(i + 3) % 8] - q[(i + 2) % 8] * q[i + 1];
    const c = area < 0 ? [q[6], q[7], q[4], q[5], q[2], q[3], q[0], q[1]] : q;
    const xs = [c[0], c[2], c[4], c[6]], zs = [c[1], c[3], c[5], c[7]], box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    grid.insert({ c, box }, ...box);
    boxes.push(box);
    X0 = Math.min(X0, box[0]); Z0 = Math.min(Z0, box[1]); X1 = Math.max(X1, box[2]); Z1 = Math.max(Z1, box[3]);
  }
  // Which squares of the map a hole can touch: nearly every triangle is far from all of them.
  const FINE = 16, wide = Math.floor((X1 - X0) / FINE) + 1, deep = Math.floor((Z1 - Z0) / FINE) + 1, holed = new Uint8Array(quads.length ? wide * deep : 0);
  for (const b of boxes) {
    const i1 = Math.floor((b[2] - X0) / FINE), k1 = Math.floor((b[3] - Z0) / FINE);
    for (let k = Math.floor((b[1] - Z0) / FINE); k <= k1; k++) for (let i = Math.floor((b[0] - X0) / FINE); i <= i1; i++) holed[k * wide + i] = 1;
  }
  const maybe = (x0, z0, x1, z1) => {
    if (!(x1 > X0 && x0 < X1 && z1 > Z0 && z0 < Z1)) return false;
    const i0 = x0 > X0 ? Math.floor((x0 - X0) / FINE) : 0, i1 = x1 < X1 ? Math.floor((x1 - X0) / FINE) : wide - 1, k1 = z1 < Z1 ? Math.floor((z1 - Z0) / FINE) : deep - 1;
    for (let k = z0 > Z0 ? Math.floor((z0 - Z0) / FINE) : 0; k <= k1; k++) for (let i = i0; i <= i1; i++) if (holed[k * wide + i]) return true;
    return false;
  };
  const width = attrs.reduce((n, a) => n + a.size, 0), extra = [];
  const corner = (i) => { const v = []; for (const { array, size } of attrs) for (let k = 0; k < size; k++) v.push(array[i * size + k]); return v; };
  let hit = false;
  const out = lists.map((list, n) => {
    if (bounds && !maybe(bounds.lo[3 * n], bounds.lo[3 * n + 2], bounds.hi[3 * n], bounds.hi[3 * n + 2])) return list;
    const cuts = []; // the triangles that are cut, and for each the corners of what replaces it
    let more = 0;
    for (let t = 0; t < list.length; t += 3) {
      const a = 3 * list[t], b = 3 * list[t + 1], c = 3 * list[t + 2];
      const ax = pos[a], az = pos[a + 2], bx = pos[b], bz = pos[b + 2], cx = pos[c], cz = pos[c + 2];
      const x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx), z0 = Math.min(az, bz, cz), z1 = Math.max(az, bz, cz);
      if (!maybe(x0, z0, x1, z1)) continue;
      const r = Math.max(x1 - x0, z1 - z0) / 2;
      const near = r > 1000 ? [] : [...new Set(grid.near((x0 + x1) / 2, (z0 + z1) / 2, r))].filter(({ c: q, box }) => box[0] < x1 && box[2] > x0 && box[1] < z1 && box[3] > z0 && !apart(q, ax, az, bx, bz, cx, cz));
      let polys = null;
      if (near.length) {
        polys = [[corner(list[t]), corner(list[t + 1]), corner(list[t + 2])]];
        let changed = false;
        for (const { c: q } of near) {
          const next = [];
          for (const poly of polys) {
            const pieces = [];
            let rest = poly;
            for (let i = 0; i < 8 && rest.length; i += 2) {
              const [outside, inside] = split(rest, q[i], q[i + 1], q[(i + 2) % 8], q[(i + 3) % 8]);
              if (outside.length > 2) pieces.push(outside);
              rest = inside;
            }
            if (rest.length > 2) { next.push(...pieces); changed = true; } else next.push(poly);
          }
          polys = next;
        }
        if (!changed) polys = null;
      }
      if (!polys) continue;
      hit = true;
      const made = [];
      for (const poly of polys) {
        const first = count + extra.length / width;
        for (const v of poly) for (const x of v) extra.push(x);
        for (let i = 2; i < poly.length; i++) made.push(first, first + i - 1, first + i);
      }
      cuts.push([t, made]);
      more += made.length - 3;
    }
    if (!cuts.length) return list;
    const kept = new Uint32Array(list.length + more);
    let from = 0, o = 0;
    for (const [t, made] of cuts) {
      kept.set(list.subarray(from, t), o);
      kept.set(made, o += t - from);
      o += made.length; from = t + 3;
    }
    kept.set(list.subarray(from), o);
    return kept;
  });
  if (!hit) return null;
  const n = extra.length / width;
  let o = 0;
  const grown = attrs.map(({ array, size }) => {
    const g = new array.constructor(array.length + n * size);
    g.set(array);
    for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) g[array.length + i * size + k] = extra[i * width + o + k];
    o += size;
    return g;
  });
  return { attrs: grown, lists: out };
}

/** Does the whole triangle a, b, c lie clearly outside one side of the hole q? Then nothing is cut. */
function apart(q, ax, az, bx, bz, cx, cz) {
  for (let i = 0; i < 8; i += 2) {
    const x = q[i], z = q[i + 1], dx = q[(i + 2) % 8] - x, dz = q[(i + 3) % 8] - z;
    if (dx * (az - z) - dz * (ax - x) < -1e-3 && dx * (bz - z) - dz * (bx - x) < -1e-3 && dx * (cz - z) - dz * (cx - x) < -1e-3) return true;
  }
  return false;
}

/** Parts of a convex polygon to the right (outside) and to the left (inside) of the line a-b, seen with x to the right and z up. */
export function split(poly, ax, az, bx, bz) {
  const n = poly.length, dx = bx - ax, dz = bz - az, side = [];
  let left = true, right = true;
  for (let i = 0; i < n; i++) {
    const d = dx * (poly[i][2] - az) - dz * (poly[i][0] - ax);
    if (d < -1e-6) left = false;
    if (d > 1e-6) right = false;
    side.push(d);
  }
  if (left) return [[], poly];
  if (right) return [poly, []];
  const outside = [], inside = [];
  for (let i = 0; i < n; i++) {
    const v = poly[i], w = poly[(i + 1) % n], d = side[i], e = side[(i + 1) % n];
    if (d <= 0) outside.push(v);
    if (d >= 0) inside.push(v);
    if ((d < 0 && e > 0) || (d > 0 && e < 0)) {
      const t = d / (d - e), m = [];
      for (let k = 0; k < v.length; k++) m.push(v[k] + (w[k] - v[k]) * t);
      outside.push(m); inside.push(m);
    }
  }
  return [outside, inside];
}
