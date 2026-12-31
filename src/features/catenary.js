// Overhead tram wires: contact wire above every surface track, held up by the mapped catenary masts
// (arms, or span wires between opposing masts). Where no mast is mapped, span wires hang between
// facades like in the real inner city, or from a generated mast when there is no facade nearby.
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { tunnelIn } from '../core/tram-tunnels.js';
import { behindKerb, MAST } from './elbow-room.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clearLens } from '../core/lens-fade.js';
import { alsoWalked, ROAD_WIDTH } from '../core/road-width.js';
import { onBikeWay } from '../core/bike-ways.js';

export const CONTACT_H = 5.5;     // contact wire above the ground (m); a pantograph should reach this
const SPAN_CLEAR = 0.4;           // lowest point of a span wire above the contact wire
const MAST_H = 7.6;
const OVERHEAD = 4.5;             // m from the ground beside a railway in a cutting to what hangs between or on its masts: at the height of the wire it would run into the walls
const MAX_SPAN = 30;              // longest span wire (m)
const MAX_ARM = 8;                // longest bracket arm (m)
const GAP = { tram: 45, standard_gauge: 70 }; // longest stretch without a support before we add one
const TILE = 400;
const MAST_CLEAR = 2.1;           // mast centre to track centre (m): trams are 2.65 m wide and swing out in curves
const WIRE_R = { contact: 0.013, span: 0.009 }; // drawn a little thicker than the real 6 mm contact wire
const WIRE_REACH = 500;           // wires have faded out completely at this distance (m)
const FOOT = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);

export default {
  name: 'catenary',
  order: 45,
  init(ctx) {
    // Built after the game is running, a few ms at a time, so the wires never delay `ready`.
    let work = null, done = false;
    const state = (ctx.catenary = { masts: null }); // highway-rails.js goes round them
    ctx.onUpdate(() => {
      if (done) return;
      try {
        let step;
        ctx.spare(() => { step = (work ??= build(ctx)).next(); return step.done || step.value; }, 5); // true: it waits for data
        done = step?.done ?? false;
        if (done) work = null;
      } catch (err) {
        done = true; state.masts ??= { items: [], parts: MAST };
        console.error('[feature catenary]', err);
        window.__game?.errors.push(`catenary: ${err.message}`);
      }
    });
  },
};

function* build(ctx) {
  const { THREE } = ctx;
  let data = null, lost = null;
  Promise.all([ctx.load('roads'), ctx.load('furniture')]).then((d) => { data = d; }, (err) => { lost = err; });
  while (!data) { if (lost) throw lost; yield true; }
  const [{ segments }, { points }] = data;
  const H = ctx.heightAt;
  // Where a railway is raised on a bridge, its wires follow the track, and masts within reach stand on the edge of its deck.
  const trackAt = ctx.bridges?.trackAt ?? (() => null);
  const railH = (cls, x, z) => trackAt(cls, x, z) ?? H(x, z);
  const footH = (x, z) => trackAt('tram', x, z, 3.5) ?? trackAt('standard_gauge', x, z, 3.5) ?? H(x, z);

  // ---------- Tracks, indexed per straight piece
  // A railway may already be covered some way before its tunnel begins.
  const covered = new Map();
  for (const { s, pts, rail, tube } of ctx.trenches?.runs ?? []) if (rail && !tube) {
    let m = 0, from = Infinity, to = 0;
    pts.forEach((p, i) => { if (i) m += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z); if (p.d <= 0) { from = Math.min(from, m); to = m; } });
    if (to - from > 1) covered.set(s, [from < 1 ? -1 : from, to + 1]);
  }
  /** How many metres of a main-line track, from its first point, lie in a shed or a station hall: no wire goes in there. */
  const indoors = (xz) => {
    let m = 0;
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], l = Math.hypot(dx, dz);
      for (let d = 0.5; d < l; d++) {
        const c = ctx.blockedAt(xz[i] + dx * d / l, xz[i + 1] + dz * d / l);
        if (c?.kind !== 'building' || c.data?.mh) return m + d - 0.5;
      }
      m += l;
    }
    return m;
  };
  const backwards = (xz) => xz.map((_, i) => xz[xz.length - 2 - i + 2 * (i % 2)]);
  const tracks = [], trackGrid = new Grid(30);
  for (const s of segments) {
    if (s.t !== 'rail' || !GAP[s.c] || s.tu || (s.lv < 0 && s.c !== 'tram')) continue; // tram tracks below level 0 are mostly cuttings: core/tram-tunnels.js
    const xz = flatToXZArray(s.p), cum = [0];
    const hole = (s.lv < 0 && tunnelIn(xz)) || covered.get(s);
    const [shed0, shed1] = s.c === 'standard_gauge' ? [indoors(xz), indoors(backwards(xz))] : [0, 0];
    for (let i = 0; i + 3 < xz.length; i += 2) cum.push(cum.at(-1) + Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]));
    const len = cum.at(-1);
    const tr = { xz, cum, cls: s.c, len, sup: [], inTunnel: (d) => (!!hole && d > hole[0] && d < hole[1]) || d < shed0 || d > len - shed1 };
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const ax = xz[i], az = xz[i + 1], bx = xz[i + 2], bz = xz[i + 3];
      const s0 = cum[i / 2], l = cum[i / 2 + 1] - s0;
      if (!tr.inTunnel(s0 + l / 2)) trackGrid.insert({ tr, ax, az, bx, bz, l, s0 }, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    }
    if (tracks.push(tr) % 100 === 0) yield;
  }

  function nearestTrack(x, z, r) {
    let best = null, bd = r;
    for (const p of trackGrid.near(x, z, r)) {
      if (!p.l) continue;
      const dx = (p.bx - p.ax) / p.l, dz = (p.bz - p.az) / p.l;
      const t = Math.max(0, Math.min(p.l, (x - p.ax) * dx + (z - p.az) * dz));
      const px = p.ax + dx * t, pz = p.az + dz * t, d = Math.hypot(px - x, pz - z);
      if (d < bd) { bd = d; best = { d, x: px, z: pz, dx, dz }; }
    }
    return best;
  }

  /** Tracks crossed going from (x, z) along unit (nx, nz) for len metres, nearest first. */
  function crossings(x, z, nx, nz, len) {
    const out = [], seen = new Set();
    for (const p of trackGrid.near(x + nx * len / 2, z + nz * len / 2, len / 2 + 1)) {
      if (seen.has(p) || !p.l) continue;
      seen.add(p);
      const ex = p.bx - p.ax, ez = p.bz - p.az, det = ex * nz - ez * nx;
      if (Math.abs(det) < 0.3 * p.l) continue; // nearly parallel
      const qx = x - p.ax, qz = z - p.az;
      const u = (qx * nz - qz * nx) / det, d = (qx * ez - qz * ex) / det;
      if (u < 0 || u > 1 || d < 0 || d > len) continue;
      out.push({ tr: p.tr, s: p.s0 + u * p.l, d, x: x + nx * d, z: z + nz * d });
    }
    return out.sort((a, b) => a.d - b.d);
  }

  /** Distance to the first facade tall enough to carry a wire; Infinity if none (or a too low one). */
  function facade(x, z, nx, nz, max) {
    for (let d = 1; d <= max; d += 1.6) {
      const c = ctx.blockedAt(x + nx * d, z + nz * d);
      if (c?.kind !== 'building') continue;
      if (!((c.data?.h ?? 0) >= 75) || c.data.mh) return Infinity;
      let lo = d - 1.6, hi = d;
      for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (ctx.blockedAt(x + nx * m, z + nz * m)?.kind === 'building') hi = m; else lo = m; }
      return hi;
    }
    return Infinity;
  }
  const inBuilding = (x, z) => ctx.blockedAt(x, z)?.kind === 'building';
  const clear = (x, z, nx, nz, len) => {
    for (let d = 1; d < len - 0.5; d += 1.5) if (inBuilding(x + nx * d, z + nz * d)) return false;
    return true;
  };

  // ---------- Output buffers
  const tiles = new Map(), masts = [], arms = [], insulators = [];
  function line(ax, ay, az, bx, by, bz, r = WIRE_R.span) {
    const k = Math.floor(ax / TILE) + ',' + Math.floor(az / TILE);
    let t = tiles.get(k);
    if (!t) tiles.set(k, (t = []));
    t.push(ax, ay, az, bx, by, bz, r);
  }
  const support = (c) => c.tr.sup.push(c.s);
  let spans = 0;
  const between = []; // where a span wire passes between a pair of tram tracks

  /** How high wires and brackets have to be over the feet of their masts, where a railway lies in a cutting below them; elsewhere the wire itself decides. */
  const beside = (cs, feet) => {
    const foot = Math.max(...feet.map(([x, z]) => footH(x, z)));
    return cs.some(({ tr, x, z }) => tr.cls === 'standard_gauge' && foot - railH(tr.cls, x, z) > 2) ? foot + OVERHEAD : -Infinity;
  };

  /** Sagging wire from (x, z) along n for len, with a dropper to each track it crosses. */
  function span(x, z, nx, nz, len, cs) {
    const sag = len * 0.02;
    let y = -Infinity;
    for (const c of cs) y = Math.max(y, railH(c.tr.cls, c.x, c.z));
    y = Math.max(y + CONTACT_H + SPAN_CLEAR, beside(cs, [[x, z], [x + nx * len, z + nz * len]])) + sag;
    const at = (d) => y - 4 * sag * (d / len) * (1 - d / len);
    const N = 6;
    for (let i = 0; i < N; i++) {
      const a = (len * i) / N, b = (len * (i + 1)) / N;
      line(x + nx * a, at(a), z + nz * a, x + nx * b, at(b), z + nz * b);
    }
    for (const c of cs) { line(c.x, at(c.d), c.z, c.x, railH(c.tr.cls, c.x, c.z) + CONTACT_H, c.z); support(c); }
    const trams = cs.filter((c) => c.tr.cls === 'tram');
    if (trams.length === 2) { const d = (trams[0].d + trams[1].d) / 2; between.push({ x: x + nx * d, y: at(d), z: z + nz * d, nx, nz }); }
    for (const d of [0.7, len - 0.7]) insulators.push({ x: x + nx * d, y: at(d), z: z + nz * d, nx, nz });
    spans++;
  }

  /** Rigid bracket from a mast over the tracks it carries, with a stay wire from the mast top. */
  function arm(x, z, nx, nz, cs) {
    const last = cs[cs.length - 1], len = last.d + 0.3;
    let y = -Infinity;
    for (const c of cs) y = Math.max(y, railH(c.tr.cls, c.x, c.z));
    y = Math.max(y + CONTACT_H + SPAN_CLEAR, beside(cs, [[x, z]]));
    arms.push({ x, y, z, nx, nz, len });
    line(x, Math.max(footH(x, z) + MAST_H - 0.2, y + 0.4), z, last.x, y, last.z);
    for (const c of cs) {
      // Steady arm: a short rod down to the wire, slightly off to the side.
      line(c.x - nx * 0.5, y, c.z - nz * 0.5, c.x, railH(c.tr.cls, c.x, c.z) + CONTACT_H, c.z, 0.014);
      support(c);
    }
    insulators.push({ x: x + nx * 0.45, y, z: z + nz * 0.45, nx, nz });
  }

  // ---------- Mapped masts
  yield;
  let moved = 0, dropped = 0, offLane = 0;
  /** Masts are often mapped on or beside the rails: slide them sideways until trams can pass. */
  const afloat = (x, z) => !!ctx.bridges?.inWater(x, z) && !ctx.bridges.deckAt(x, z);
  function clearOfTrams(m) {
    const t = nearestTrack(m.x, m.z, MAST_CLEAR);
    if (!t) return true;
    for (let d = 0.2; d <= 5; d += 0.2) for (const k of [d, -d]) {
      const x = m.x - t.dz * k, z = m.z + t.dx * k;
      if (nearestTrack(x, z, MAST_CLEAR) || inBuilding(x, z) || afloat(x, z)) continue;
      m.x = x; m.z = z; moved++;
      return true;
    }
    return false;
  }
  const lane = (s) => (ROAD_WIDTH[s.cls] >= 5 || s.cls === 'layby') && s.cls !== 'pedestrian' && !s.bridge;
  const inLane = (x, z, by) => { const r = ctx.nearestRoad(x, z, 10, lane); return r && r.dist < r.seg.width / 2 - by ? r : null; };
  /** Is this in the lanes of a street that crosses the track, which runs along dx, dz? */
  const crossing = (x, z, dx, dz) => {
    const seen = new Set();
    for (let r; (r = ctx.nearestRoad(x, z, 10, (s) => lane(s) && !seen.has(s))); seen.add(r.seg)) {
      if (r.dist < r.seg.width / 2 - 0.3 && Math.abs(Math.sin(r.dir) * dx + Math.cos(r.dir) * dz) < 0.8) return true;
    }
    return false;
  };
  const { stations = [], halfLen, halfDepth } = ctx.bikeShare ?? {};
  const atDocks = (x, z) => stations.some((s) => {
    const dx = x - s.x, dz = z - s.z, sin = Math.sin(s.heading), cos = Math.cos(s.heading);
    return Math.abs(dx * sin + dz * cos) < halfLen + 0.4 && Math.abs(dx * cos - dz * sin) < halfDepth + 0.4;
  });
  const outOfDocks = (m) => {
    for (let d = 0.4; d <= 6; d += 0.4) for (let a = 0; a < 16; a++) {
      const x = m.x + Math.cos(a * Math.PI / 8) * d, z = m.z + Math.sin(a * Math.PI / 8) * d;
      if (atDocks(x, z) || inLane(x, z, -0.4) || nearestTrack(x, z, MAST_CLEAR) || ctx.blockedAt(x, z) || afloat(x, z) || onBikeWay(ctx, x, z)) continue;
      m.x = x; m.z = z;
      return;
    }
  };
  /** Streets are drawn wider or narrower than they are: a mast in a lane goes to the kerb. False if there is no room: the wires then
   *  hang from something else. Between two tracks along the street it may stay, as in reality. */
  function clearOfLanes(m) {
    const r = inLane(m.x, m.z, 0.3);
    if (!r) return true;
    const nx = Math.cos(r.dir), nz = -Math.sin(r.dir);
    const move = (dx, dz) => {
      const x = m.x + dx, z = m.z + dz;
      if (inLane(x, z, -0.4) || nearestTrack(x, z, MAST_CLEAR) || ctx.blockedAt(x, z) || afloat(x, z) || atDocks(x, z)) return false;
      m.x = x; m.z = z; offLane++;
      return true;
    };
    for (let d = 0.2; d <= 12; d += 0.2) if (move(nx * d, nz * d) || move(-nx * d, -nz * d)) return true;
    // At a crossing the kerb is not straight across the street: the nearest corner, whichever way it lies.
    for (let d = 1; d <= 12; d += 0.5) for (let a = 0; a < 24; a++) if (move(Math.cos(a * Math.PI / 12) * d, Math.sin(a * Math.PI / 12) * d)) return true;
    const t = nearestTrack(m.x, m.z, 5);
    return !!t && !crossing(m.x, m.z, t.dx, t.dz) && !!nearestTrack(2 * m.x - t.x, 2 * m.z - t.z, 1.5);
  }
  const mastGrid = new Grid(30), mapped = [];
  const flat = points.catenary_mast || [];
  for (let i = 0; i < flat.length; i += 2) {
    if (i % 40 === 38) yield;
    const m = { x: flat[i] / 10, z: -flat[i + 1] / 10, used: false };
    if (inBuilding(m.x, m.z) || afloat(m.x, m.z)) continue;
    if (!clearOfTrams(m)) { dropped++; continue; }
    if (!clearOfLanes(m)) { dropped++; continue; }
    Object.assign(m, behindKerb(ctx, m.x, m.z, (x, z) => !nearestTrack(x, z, MAST_CLEAR) && !afloat(x, z) && !atDocks(x, z) && !onBikeWay(ctx, x, z)));
    if (atDocks(m.x, m.z)) outOfDocks(m);
    if (mastGrid.near(m.x, m.z, 2).some((o) => Math.hypot(o.x - m.x, o.z - m.z) < 2)) { dropped++; continue; } // one of them is enough: some were moved to the same kerb
    mapped.push(m); masts.push(m);
    mastGrid.insert(m, m.x, m.z, m.x, m.z);
  }
  for (const m of mapped) {
    yield;
    if (m.used) continue;
    const t = nearestTrack(m.x, m.z, 16);
    if (!t) continue;
    // Across the track, pointing from the mast to it.
    let nx = -t.dz, nz = t.dx;
    if ((t.x - m.x) * nx + (t.z - m.z) * nz < 0) { nx = -nx; nz = -nz; }
    const back = crossings(m.x, m.z, -nx, -nz, 5);
    if (!back.length) {
      // An opposing mast on the far side of the track(s)?
      let best = null, bl = MAX_SPAN;
      for (const o of mastGrid.near(m.x, m.z, MAX_SPAN)) {
        if (o === m || o.used) continue;
        const dx = o.x - m.x, dz = o.z - m.z, along = dx * nx + dz * nz;
        if (along < 5 || Math.abs(dx * nz - dz * nx) > Math.min(5, along * 0.35)) continue;
        const l = Math.hypot(dx, dz);
        if (l >= bl) continue;
        const cs = crossings(m.x, m.z, dx / l, dz / l, l);
        if (!cs.length || !clear(m.x, m.z, dx / l, dz / l, l)) continue;
        bl = l; best = { o, nx: dx / l, nz: dz / l, l, cs };
      }
      if (best) {
        span(m.x, m.z, best.nx, best.nz, best.l, best.cs);
        m.used = best.o.used = true;
        continue;
      }
    }
    const front = crossings(m.x, m.z, nx, nz, MAX_ARM);
    if (front.length && clear(m.x, m.z, nx, nz, front.at(-1).d)) { arm(m.x, m.z, nx, nz, front); m.used = true; }
    if (back.length && clear(m.x, m.z, -nx, -nz, back.at(-1).d)) { arm(m.x, m.z, -nx, -nz, back); m.used = true; }
    if (m.used) continue;
    const f = facade(m.x, m.z, nx, nz, MAX_SPAN);
    const cs = f < Infinity ? crossings(m.x, m.z, nx, nz, f) : [];
    if (cs.length) { span(m.x, m.z, nx, nz, f, cs); m.used = true; }
  }

  // ---------- Fill stretches with no mapped mast
  const { furniture } = ctx;
  while (furniture && furniture.placed === undefined) yield true; // the new masts look for a spot clear of lamps and benches
  const bins = new Grid(10), bin = points.waste_basket || []; // they come later, up to 2 m from where the map has them
  for (let i = 0; i < bin.length; i += 2) { const o = { x: bin[i] / 10, z: -bin[i + 1] / 10 }; bins.insert(o, o.x, o.z, o.x, o.z); }
  const vacant = (x, z) => (furniture?.room?.fits({ x, z }, MAST, furniture.placed) ?? true) && !bins.near(x, z, 2.5).some((o) => Math.hypot(o.x - x, o.z - z) < 2.5);
  const drivable = (s) => !FOOT.has(s.cls) && !alsoWalked(s.way);
  let pathsToo = false; // a mast stands on a cycle path only where nothing else will hold the wire
  /** Distance along n to a free spot for a generated mast (off the carriageway, clear of every track), or null. */
  function mastSpot(x, z, nx, nz, max) {
    for (let d = MAST_CLEAR; d <= max; d += 0.9) {
      const px = x + nx * d, pz = z + nz * d;
      if (ctx.blockedAt(px, pz)) return null;
      if (nearestTrack(px, pz, MAST_CLEAR)) continue;
      const r = ctx.nearestRoad(px, pz, 8, drivable);
      if ((!r || r.dist > (r.seg.width || 4) / 2 + 0.3) && !inLane(px, pz, -0.3) && vacant(px, pz) && (pathsToo || !onBikeWay(ctx, px, pz))) return d; // a path may be nearer than the street that covers this spot
    }
    return null;
  }
  /** A mast in the middle between this track and the one beside it, with an arm to either side. */
  function centreMast(x, z, nx, nz) {
    for (const k of [1, -1]) {
      const c = crossings(x + k * nx, z + k * nz, k * nx, k * nz, 7)[0], d = c && (c.d + 1) / 2;
      if (!c || d < 1.75) continue; // no room for a mast between two trams
      const px = x + k * nx * d, pz = z + k * nz * d;
      if (ctx.blockedAt(px, pz) || nearestTrack(px, pz, 1.7) || crossing(px, pz, -nz, nx) || !vacant(px, pz)) continue;
      const t = nearestTrack(px, pz, 5); // among several, as where lines part
      if (t && crossing(px, pz, t.dx, t.dz)) continue;
      if (d > 2.6 && inLane(px, pz, 0.3)) continue; // tracks this far apart have a lane between them
      addMast(px, pz);
      for (const e of [1, -1]) arm(px, pz, e * nx, e * nz, crossings(px, pz, e * nx, e * nz, d + 0.5));
      return true;
    }
    return false;
  }
  const standing = new Grid(10);
  for (const m of mapped) standing.insert(m, m.x, m.z, m.x, m.z);
  /** The mast that stands so near x, z already that another beside it would look silly. */
  function neighbour(x, z) {
    let best = null, bd = 2.5;
    for (const o of standing.near(x, z, bd)) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
    return best;
  }
  function addMast(x, z) {
    if (standing.near(x, z, 0.5).some((o) => Math.hypot(o.x - x, o.z - z) < 0.5)) return; // the wires on both sides of a joint share one
    const m = { x, z };
    masts.push(m); standing.insert(m, x, z, x, z);
  }

  const pt = { x: 0, z: 0, dx: 0, dz: 0 };
  function pointAt(tr, s) {
    let i = 1;
    while (i < tr.cum.length - 1 && tr.cum[i] < s) i++;
    const l = tr.cum[i] - tr.cum[i - 1] || 1, p = tr.xz, k = 2 * i;
    pt.dx = (p[k] - p[k - 2]) / l; pt.dz = (p[k + 1] - p[k - 1]) / l;
    pt.x = p[k - 2] + pt.dx * (s - tr.cum[i - 1]); pt.z = p[k - 1] + pt.dz * (s - tr.cum[i - 1]);
    return pt;
  }
  /** Hold up the wire at s; wide: accept spans right across a square and masts on the far pavement. */
  function fill(tr, s, wide) {
    const { x, z, dx, dz } = pointAt(tr, s);
    const nx = -dz, nz = dx;
    if (inBuilding(x, z)) return false; // track under a building/roof: nothing to hang from
    const limit = wide ? 46 : MAX_SPAN + 6, side = wide ? 24 : 13;
    const reach = tr.cls === 'tram' ? (wide ? 30 : 16) : 0; // main-line wires never hang from facades
    let a = facade(x, z, nx, nz, reach), b = facade(x, z, -nx, -nz, reach);
    let ma = false, mb = false;
    if (a === Infinity) { a = mastSpot(x, z, nx, nz, side); ma = a != null; }
    if (b === Infinity) { b = mastSpot(x, z, -nx, -nz, side); mb = b != null; }
    // One mast with an arm where the track is right beside it...
    const useA = ma && (!mb || a <= b), d = useA ? a : mb ? b : Infinity;
    if (d <= 3.6 || (d <= MAX_ARM && (a == null || b == null || a + b > limit))) {
      const k = useA ? 1 : -1, px = x + k * nx * d, pz = z + k * nz * d;
      const o = neighbour(px, pz), shared = o ? crossings(o.x, o.z, -k * nx, -k * nz, MAX_ARM) : [];
      if (shared.length) { arm(o.x, o.z, -k * nx, -k * nz, shared); return true; }
      const cs = crossings(px, pz, -k * nx, -k * nz, MAX_ARM);
      if (cs.length) { addMast(px, pz); arm(px, pz, -k * nx, -k * nz, cs); return true; }
    }
    // ...else a span wire right across...
    if (a != null && b != null && a + b <= limit) {
      const A = ma && neighbour(x + nx * a, z + nz * a), B = mb && neighbour(x - nx * b, z - nz * b);
      if (A || B) { // from a mast that is there
        const ax = A ? A.x : x + nx * a, az = A ? A.z : z + nz * a, bx = B ? B.x : x - nx * b, bz = B ? B.z : z - nz * b;
        const l = Math.hypot(ax - bx, az - bz), ux = (ax - bx) / l, uz = (az - bz) / l, cs = crossings(bx, bz, ux, uz, l);
        if (cs.length && clear(bx + ux * 0.3, bz + uz * 0.3, ux, uz, l - 0.6)) {
          if (ma && !A) addMast(ax, az);
          if (mb && !B) addMast(bx, bz);
          span(bx, bz, ux, uz, l, cs);
          return true;
        }
      }
      const ox = x - nx * b, oz = z - nz * b;
      const cs = crossings(ox, oz, nx, nz, a + b);
      if (cs.length && clear(ox + nx * 0.3, oz + nz * 0.3, nx, nz, a + b - 0.6)) {
        if (ma) addMast(x + nx * a, z + nz * a);
        if (mb) addMast(ox, oz);
        span(ox, oz, nx, nz, a + b, cs);
        return true;
      }
    }
    // ...else a mast between the two tracks.
    return centreMast(x, z, nx, nz);
  }
  for (const tr of tracks) {
    const max = GAP[tr.cls];
    const sup = [-15, ...tr.sup, tr.len + 15].sort((p, q) => p - q);
    for (let i = 1; i < sup.length; i++) {
      const gap = sup[i] - sup[i - 1];
      if (gap <= max) continue;
      const n = Math.ceil(gap / (max * 0.8));
      for (let k = 1; k < n; k++) {
        const s = sup[i - 1] + (gap * k) / n;
        // A span for the neighbouring track may already have covered this spot.
        if (s < 0 || s > tr.len || tr.inTunnel(s) || tr.sup.some((q) => Math.abs(q - s) < 14)) continue;
        yield;
        // Nothing to hold on to right here? Look a little up and down the track, then wider.
        const step = Math.min(6, gap / n / 5);
        tries: for (const [wide, last] of [[false, false], [true, false], [false, true], [true, true]]) for (const k of [0, 1, -1, 2, -2]) {
          const q = s + k * step;
          pathsToo = last;
          if (q > 0 && q < tr.len && !tr.inTunnel(q) && fill(tr, q, wide)) break tries;
        }
      }
    }
  }

  // ---------- Contact wires (plus a sagging messenger wire on main-line rail)
  let wireLen = 0;
  /** Contact wire along a straight piece of track, split only where the ground is not straight too. */
  function contact(tr, s0, ax, az, ha, s1, bx, bz, hb) {
    const l = s1 - s0, mx = (ax + bx) / 2, mz = (az + bz) / 2, hm = railH(tr.cls, mx, mz), sm = (s0 + s1) / 2;
    const bent = l > 4 && (l > 40 || tr.inTunnel(s0) !== tr.inTunnel(s1) || Math.abs(hm - (ha + hb) / 2) > 0.02
      || Math.abs(railH(tr.cls, (ax + mx) / 2, (az + mz) / 2) - (3 * ha + hb) / 4) > 0.02 || Math.abs(railH(tr.cls, (bx + mx) / 2, (bz + mz) / 2) - (3 * hb + ha) / 4) > 0.02);
    if (bent) {
      contact(tr, s0, ax, az, ha, sm, mx, mz, hm);
      contact(tr, sm, mx, mz, hm, s1, bx, bz, hb);
    } else if (!tr.inTunnel(sm)) {
      line(ax, ha + CONTACT_H, az, bx, hb + CONTACT_H, bz, WIRE_R.contact);
      wireLen += l;
    }
  }
  for (const tr of tracks) {
    yield;
    const p = tr.xz;
    for (let i = 0; i + 3 < p.length; i += 2) {
      contact(tr, tr.cum[i / 2], p[i], p[i + 1], railH(tr.cls, p[i], p[i + 1]), tr.cum[i / 2 + 1], p[i + 2], p[i + 3], railH(tr.cls, p[i + 2], p[i + 3]));
    }
    if (tr.cls !== 'standard_gauge') continue;
    const sup = tr.sup.sort((a, b) => a - b);
    for (let i = 1; i < sup.length; i++) {
      const gap = sup[i] - sup[i - 1];
      if (gap < 10 || gap > 90 || tr.inTunnel((sup[i] + sup[i - 1]) / 2)) continue;
      const n = Math.max(4, Math.round(gap / 9));
      let prev = null;
      for (let k = 0; k <= n; k++) {
        const t = k / n, q = pointAt(tr, sup[i - 1] + gap * t);
        const cy = railH(tr.cls, q.x, q.z) + CONTACT_H, y = cy + 1.3 - 3.6 * t * (1 - t);
        if (prev) line(prev[0], prev[1], prev[2], q.x, y, q.z);
        if (k && k < n) line(q.x, y, q.z, q.x, cy, q.z);
        prev = [q.x, y, q.z];
      }
    }
  }

  // ---------- Meshes
  yield;
  const group = new THREE.Group();
  group.name = 'catenary';
  /** Adds a tile's mesh; core/perf.js hides it while all of it is more than `reach` metres away. */
  function addTile(mesh, reach) {
    mesh.matrixAutoUpdate = false;
    mesh.userData.maxDist = reach;
    group.add(mesh);
  }
  const wire = wireMaterial(ctx);
  let pieces = 0;
  for (const t of tiles.values()) {
    yield;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', wire.quad); g.setIndex([0, 1, 2, 2, 1, 3]);
    const buf = new THREE.InstancedInterleavedBuffer(new Float32Array(t), 7);
    g.setAttribute('wireA', new THREE.InterleavedBufferAttribute(buf, 3, 0));
    g.setAttribute('wireB', new THREE.InterleavedBufferAttribute(buf, 3, 3));
    g.setAttribute('wireR', new THREE.InterleavedBufferAttribute(buf, 1, 6));
    g.instanceCount = t.length / 7;
    pieces += g.instanceCount;
    const box = new THREE.Box3(), v = new THREE.Vector3();
    for (let i = 0; i < t.length; i += 7) { box.expandByPoint(v.set(t[i], t[i + 1], t[i + 2])); box.expandByPoint(v.set(t[i + 3], t[i + 4], t[i + 5])); }
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    addTile(new THREE.Mesh(g, wire.material), WIRE_REACH);
  }

  yield;
  // One for what has a colour per instance, one for the rest: sharing it, three.js would look up the shader again at every change.
  const [tinted, plain] = [0, 1].map(() => clearLens(new THREE.MeshLambertMaterial({ vertexColors: true })));
  const o = new THREE.Object3D(), geo = supportGeometries(THREE);
  yield;
  // Instances per tile so they can be culled.
  function* instances(g, items, size, reach, shadow, place, tint) {
    const byTile = new Map();
    for (const it of items) {
      const k = Math.floor(it.x / size) + ',' + Math.floor(it.z / size);
      if (!byTile.has(k)) byTile.set(k, []);
      byTile.get(k).push(it);
    }
    for (const list of byTile.values()) {
      yield;
      const im = new THREE.InstancedMesh(g, tint ? tinted : plain, list.length);
      list.forEach((it, i) => { place(it); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (tint) im.setColorAt(i, tint(it)); });
      im.castShadow = shadow; im.receiveShadow = true;
      im.computeBoundingSphere();
      addTile(im, reach);
    }
  }
  const along = (a) => { o.position.set(a.x, a.y, a.z); o.rotation.set(0, Math.atan2(a.nx, a.nz), 0); };
  // Only the bare pole casts a shadow and is seen from afar; the trim is for looking at from the street.
  const stand = (m) => o.position.set(m.x, footH(m.x, m.z), m.z);
  // Järntorget has thick, pale grey poles (docs/reference/street-furniture-and-lamps.md); the rest of the city dark ones.
  const pale = ({ x, z }) => Math.hypot(x + 850, z - 880) < 110, PALE = new THREE.Color(2.1, 1.95, 2), AS_IS = new THREE.Color(1, 1, 1);
  const standThick = (m) => { stand(m); const w = pale(m) ? 1.15 : 1; o.scale.set(w, 1, w); }, tint = (m) => (pale(m) ? PALE : AS_IS);
  const poles = masts.filter((m) => !ctx.bridges?.ownMast(m.x, m.z));
  yield* instances(geo.pole, poles, TILE / 2, 900, true, standThick, tint);
  yield* instances(geo.trim, poles, TILE / 4, 90, false, standThick, tint);
  o.scale.set(1, 1, 1);
  ctx.posts.push({ kind: 'mast', items: masts, parts: MAST, foot: (_, x, z) => footH(x, z) }); // solid for the bike, those on a viaduct up there and not in the street below
  ctx.catenary.masts = { items: masts, parts: MAST };
  yield* instances(geo.arm, arms, TILE / 2, 500, false, (a) => { along(a); o.scale.set(1, 1, a.len); });
  o.scale.set(1, 1, 1);
  yield* instances(geo.insulator, insulators, TILE / 4, 60, false, along);
  ctx.prepare(group, true);
  ctx.scene.add(group);
  ctx.onUpdate(wire.update);

  yield;
  let unsupported = 0; // metres of wire in stretches much longer than planned, not counting tracks under a roof
  for (const tr of tracks) {
    const q = [0, ...tr.sup, tr.len].sort((m, n) => m - n);
    for (let i = 1; i < q.length; i++) {
      const gap = q[i] - q[i - 1], mid = pointAt(tr, (q[i] + q[i - 1]) / 2);
      if (gap > GAP[tr.cls] * 1.3 && !tr.inTunnel((q[i] + q[i - 1]) / 2) && !inBuilding(mid.x, mid.z)) unsupported += gap;
    }
  }
  ctx.stats.catenary = {
    unsupportedM: Math.round(unsupported),
    wireKm: Math.round(wireLen / 100) / 10, mappedMasts: mapped.length, movedMasts: moved, mastsOffLanes: offLane, droppedMasts: dropped, addedMasts: masts.length - mapped.length,
    arms: arms.length, spans, wirePieces: pieces,
  };
  ctx.tramSpans = between; // for street-dome-lamps.js
  ctx.mark('catenaryBuilt');
}

/**
 * Wires as camera-facing strips with a real thickness. Far away they stay one pixel wide and fade
 * instead, so they neither shimmer nor turn into black bars.
 */
export function wireMaterial({ THREE, renderer, camera }) {
  const pixel = { value: 0.002 }; // size of one pixel at 1 m distance
  const material = new THREE.MeshBasicMaterial({ color: '#23262a', transparent: true, depthWrite: false, side: THREE.DoubleSide });
  material.onBeforeCompile = (sh) => {
    sh.uniforms.wirePixel = pixel;
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'attribute vec3 wireA, wireB;\nattribute float wireR;\nuniform float wirePixel;\nvarying float vWireAlpha;\nvoid main() {')
      .replace('#include <project_vertex>', `
        vec3 wa = (modelViewMatrix * vec4(wireA, 1.0)).xyz, wb = (modelViewMatrix * vec4(wireB, 1.0)).xyz;
        vec4 mvPosition = vec4(mix(wa, wb, position.y), 1.0);
        vec3 across = cross(wb - wa, mvPosition.xyz);
        float halfW = max(wireR, 0.55 * wirePixel * max(-mvPosition.z, 0.1));
        vWireAlpha = sqrt(wireR / halfW) * (1.0 - smoothstep(0.5, 1.0, -mvPosition.z / ${WIRE_REACH.toFixed(1)}));
        mvPosition.xyz += across * (position.x * halfW / max(length(across), 1e-5));
        gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', 'varying float vWireAlpha;\nvoid main() {')
      .replace('#include <opaque_fragment>', 'diffuseColor.a *= vWireAlpha;\n#include <opaque_fragment>');
  };
  const size = new THREE.Vector2();
  return {
    material,
    quad: new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3),
    update() { pixel.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / renderer.getDrawingBufferSize(size).y; },
  };
}

/** Mast in two parts (y up from the ground), bracket arm (unit length along +z) and insulator (centred, along z). */
function supportGeometries(THREE) {
  const paint = (g, color) => {
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) c.toArray(a, 3 * i);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    g.deleteAttribute('uv');
    return g;
  };
  const STEEL = '#59645f', DARK = '#3b4441', CONCRETE = '#8f8d86', PORCELAIN = '#6b3a2a';
  const tube = (r0, r1, y0, y1, n, color, open = true) => paint(new THREE.CylinderGeometry(r1, r0, y1 - y0, n, 1, open).translate(0, (y0 + y1) / 2, 0), color);
  return {
    pole: tube(0.13, 0.085, 0, MAST_H, 6, STEEL),
    trim: mergeGeometries([
      tube(0.3, 0.27, -0.6, 0.12, 8, CONCRETE, false), // reaches below ground: masts also stand on slopes
      tube(0.16, 0.16, 0.1, 1.1, 8, DARK),
      tube(0.16, 0.12, 1.1, 1.18, 8, DARK),
      tube(0.1, 0.02, MAST_H, MAST_H + 0.12, 6, DARK),
    ]),
    arm: paint(new THREE.CylinderGeometry(0.032, 0.038, 1, 5, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5), STEEL),
    insulator: mergeGeometries([-0.09, 0, 0.09].map((z) =>
      paint(new THREE.CylinderGeometry(0.03, 0.065, 0.08, 6).rotateX(Math.PI / 2).translate(0, 0, z), PORCELAIN))),
  };
}
