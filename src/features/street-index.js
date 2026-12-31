// Where the streets, cycleways and tracks run: shared by furniture.js and street-details.js, which
// use it to keep things off the carriageway and turn them towards it. Built once, in slices.
import { outsideTunnel, tunnelIn } from '../core/tram-tunnels.js';
import { flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { lightClass } from '../core/light-rows.js';
import { miter } from '../core/ribbons.js';
import { arcOf, cornersOf, inCorner } from '../core/street-corners.js';
import { dividedPath, highwayLanes, isHighway, isRamp, KERBED, laneCount, linesOf, noPavement, roadWidth, wornLanes } from '../core/road-width.js';
import { pathJoints, slopedPath } from '../core/path-joints.js';
import { roadTapers, tapered } from '../core/road-taper.js';
import { dashFrom, dashStarts } from '../core/dash-run.js';
import { BIKE_LANE, bikeLanesOn, withBikeLanes } from '../core/bike-lanes.js';
import { carriagewayRed, settStreet, sharedStreet, walkingArea, walkingOnly, WIDE } from '../core/street-stone.js';

/** Older way to share out time, for branches that still import it. Use ctx.spare() instead: core/spare-time.js. */
export const slice = () => 4; // ms

export const MAJOR = 0, SERVICE = 1, CYCLE = 2, RAIL = 3;
export const CARS = (1 << MAJOR) | (1 << SERVICE), M_MAJOR = 1 << MAJOR, M_RAIL = 1 << RAIL;
export const M_CUT = M_MAJOR | M_RAIL, M_MINOR = (1 << SERVICE) | (1 << CYCLE), M_ALL = 15;
export const MERGE = 2;
export { KERBED };
const NOT_MAJOR = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'unknown']);

/** Generator returning the index. Features that ask at the same time share one build. */
export function* streetIndex(ctx, segments) {
  const job = (ctx.streetIndexJob ??= { steps: indexStreets(segments, ctx.bridges, cornersOf(ctx, segments)), result: null });
  while (!job.result) {
    const { done, value } = job.steps.next();
    if (done) job.result = value;
    yield;
  }
  return job.result;
}

/** One entry per straight piece of street/cycleway/track at ground level. */
function* indexStreets(segments, bridges, corners) {
  const grid = new Grid(20), walkGrid = new Grid(20), cornerGrid = new Grid(20), round = new Map(), Piece = lightClass('ax', 'az', 'bx', 'bz', 'len', 'ux', 'uz', 'hw', 'from');
  for (const c of corners) {
    c.pieces = [];
    const xs = [c.x, c.cx, c.ends[0][0], c.ends[1][0]], zs = [c.z, c.cz, c.ends[0][1], c.ends[1][1]];
    cornerGrid.insert(c, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
    c.sides.forEach((o, k) => { if (round.has(o.s)) round.get(o.s).push([c, k, o]); else round.set(o.s, [[c, k, o]]); });
  }
  const kerbed = [], bays = [], marked = [], worn = [], tracks = [], paths = [];
  const onWalk = walkingArea(segments), tapers = roadTapers(segments, bridges?.owns), joints = pathJoints(segments), starts = dashStarts(segments);
  let count = 0;
  for (const s of segments) {
    if (++count % 2000 === 0) yield;
    // A deck has its own markings and railings; where a "bridge" lies on the ground, it is a street or track like any other.
    const deck = bridges?.owns(s);
    const open = s.c === 'tram' && s.lv < 0 && tunnelIn(flatToXZArray(s.p)) ? outsideTunnel(flatToXZArray(s.p)) : null; // the trams' long tunnel: its tracks run on the ground in front of the mouths
    if (s.tu || (!deck && !open && (s.t === 'rail' ? s.lv < 0 : s.br))) continue; // a track of level 1 without a deck runs on the ground
    const setts = s.t === 'road' ? settStreet(s) : null;
    let kind;
    if (s.t === 'rail') kind = RAIL;
    else if (s.t !== 'road') continue;
    else if (s.c === 'service') kind = SERVICE;
    else if (s.c === 'cycleway' || (s.c === 'path' && s.w)) kind = CYCLE; // a path with a width is one for bikes, of slabs or gravel
    else if (NOT_MAJOR.has(s.c) || (setts && walkingOnly(s))) { if (!setts) continue; }
    else kind = MAJOR;
    const hw = kind === RAIL ? 1.4 : roadWidth(s) / 2;
    const hasKerb = kind === MAJOR && (KERBED.has(s.c) || setts);
    const lines = linesOf(s), ramp = isRamp(s), lanes = isHighway(s) ? highwayLanes(s) : null, driven = kind === MAJOR && !lanes && !(ramp && laneCount(s) < 2) && s.c !== 'layby' ? wornLanes(s) : null;
    // A road in a cutting (tunnel-mouths.js) only keeps other things away.
    const runs = deck && !s.sunk ? bridges.onGround(s) : open ?? [flatToXZArray(s.p)], ground = runs.length;
    if (deck && !s.sunk && kind === RAIL) runs.push(...bridges.lowRuns(s)); // on a bank: it too only keeps other things away
    for (let k = 0; k < runs.length; k++) {
      const taper = tapers.has(s) ? tapered(s, runs[k], tapers.get(s)) : null, joint = joints.has(s) && !deck ? slopedPath(s, runs[k], joints.get(s)) : null, xz = (taper ?? joint)?.xz ?? runs[k];
      const path = s.c === 'cycleway' ? { parts: dividedPath(s), shared: s.f === 1, oneWay: !!s.ow, laid: !!s.s, run: { len: 0 } } : undefined;
      let from = dashFrom(starts.get(s), s, xz); // distance along the whole street, so that dashes run on across bends
      for (let i = 0; i + 3 < xz.length; i += 2) {
        const ax = xz[i], az = xz[i + 1], bx = xz[i + 2], bz = xz[i + 3];
        const len = Math.hypot(bx - ax, bz - az);
        if (len < 0.01) continue;
        if (kind === CYCLE && onWalk((ax + bx) / 2, (az + bz) / 2)) { from += len; continue; } // there it has no asphalt or paint of its own, see roads.js
        const half = taper ? (taper.halves[i / 2] + taper.halves[i / 2 + 1]) / 2 : hw;
        const p = Object.assign(new Piece(ax, az, bx, bz, len, (bx - ax) / len, (bz - az) / len, half, from), { kind, xz, i, cls: s.c, id: count, ramp, lines: (taper ?? joint)?.lines[i / 2] ?? lines, lanes: taper?.lanes[i / 2] ?? lanes, driven: taper && driven ? { at: driven.at.map((d) => d * half / hw), w: driven.w * half / hw } : driven, ow: s.ow ?? 0, setts, stone: !!setts || !!carriagewayRed(s), shared: sharedStreet(s), wide: kind === MAJOR && WIDE.has(s.n) });
        if (taper) p.flare = [taper.halves[i / 2] - half, taper.halves[i / 2 + 1] - half]; // how much wider than hw it is at both ends, to each side
        if (taper) { const n = (k) => taper.lanes[k]?.lanes ?? p.lanes?.lanes; p.newLanes = n(i / 2 - 1) !== p.lanes?.lanes; p.lastLanes = n(i / 2 + 1) !== p.lanes?.lanes; }
        for (const [c, k, o] of round.get(s) ?? []) if ((taper ? taper.index[o.i] : o.i) === i / 2 + (o.dir > 0 ? 0 : 1)) { // t: the share of it where its straight kerb begins, or ends if atEnd
          const lean = (e) => o.side * half * (e[0] * p.ux + e[1] * p.uz), l0 = lean(miter(xz, i / 2)), l1 = lean(miter(xz, i / 2 + 1)); // m that its edge is ahead of its middle at both ends, where the street bends
          const t = Math.min(1, Math.max(0, ((o.dir > 0 ? o.to : len - o.to) - l0) / (len + l1 - l0)));
          c.pieces[k] = p;
          (p.corners ??= []).push(c.sides[k].cut = { c, k, side: o.side, t, atEnd: o.dir < 0 });
        }
        from += len;
        if (s.np && (!deck || s.np.length === 2)) p.np = s.np; // the stretches of a deck on the ground are not measured from its start
        if (s.pv) p.pv = s.pv;
        if (path) { p.path = path; path.run.len = from; }
        const bikes = kind === MAJOR ? bikeLanesOn(p) : null;
        if (bikes) { p.bikes = bikes; p.lines = withBikeLanes(p.lines, bikes, half, !!s.ow); }
        if (kind === undefined) { // a pedestrian street: only its paving is of interest
          kerbed.push(p);
          walkGrid.insert(p, Math.min(ax, bx) - hw, Math.min(az, bz) - hw, Math.max(ax, bx) + hw, Math.max(az, bz) + hw);
          continue;
        }
        const most = half + Math.max(0, ...p.flare ?? []);
        grid.insert(p, Math.min(ax, bx) - most, Math.min(az, bz) - most, Math.max(ax, bx) + most, Math.max(az, bz) + most);
        if (s.c === 'layby') bays.push(p);
        p.deck = k >= ground && !!bridges.deckUnder((ax + bx) / 2, (az + bz) / 2); // the low runs hold those on the ground once more
        if (s.sunk || k >= ground) continue;
        if (hasKerb) { kerbed.push(p); p.kerb = true; }
        if (kind === MAJOR) worn.push(p);
        if (kind === RAIL) tracks.push(p);
        if (path) paths.push(p);
        if (lines.length || p.bikes || (path && !path.shared)) marked.push(p);
      }
    }
  }
  Piece.trim();
  for (const p of bays) { // the street it belongs to: that says how wide the road is and what kind
    const x = (p.ax + p.bx) / 2, z = (p.az + p.bz) / 2;
    let best = 3;
    for (const o of grid.near(x, z, 10)) {
      if (o.kind !== MAJOR || o.cls === 'layby' || Math.abs(o.ux * p.ux + o.uz * p.uz) < 0.6) continue;
      const d = Math.sqrt(distSq(o, x, z)) - o.hw;
      if (d < best) { best = d; p.street = o; }
    }
  }
  return {
    kerbed, marked, worn, tracks,
    /** Pieces of cycle paths of asphalt on the ground. Their `path`: { parts: see dividedPath, shared: by everybody, without a line, oneWay, laid: of slabs or reddish asphalt where people walk, run: { len } of the whole line }. */
    paths,
    /** Pieces near x,z, streets for walking too: those whose bounds reach the same 20 m cell. */
    around: (x, z) => { const walk = walkGrid.at(x, z); return walk.length ? [...grid.at(x, z), ...walk] : grid.at(x, z); },
    /** Every piece with a kerb or paving of its own whose bounds come within about r metres of x,z. */
    kerbedNear: (x, z, r) => new Set([...grid.near(x, z, r), ...walkGrid.near(x, z, r)].filter((p) => p.kerb || p.kind === undefined)),
    /** First piece of one of the kinds (bit mask) whose surface, shrunk by `inset`, covers x,z. `but`: a street that doesn't count. round: with the asphalt that its corners are rounded with. */
    covering(x, z, mask, inset = 0, but = null, round = true) {
      for (const p of grid.at(x, z)) {
        if (!(mask & (1 << p.kind)) || (but && p.xz === but.xz)) continue;
        if (p.flare && pastJoint(p, x, z)) continue;
        const r = halfOf(p, x, z) - inset;
        if (distSq(p, x, z) < r * r) return p;
      }
      return (round && mask & M_MAJOR && this.cornerAt(x, z, inset)?.pieces[0]) || null;
    },
    /** The rounded corner of two streets on whose asphalt x,z lies, outside the straight edges of both, or undefined. See core/street-corners.js. walk is null where the straight kerbs run on after all: street-details.js. */
    cornerAt: (x, z, inset = 0) => cornerGrid.at(x, z).find((c) => c.walk !== null && inCorner(c, x, z, inset)),
    /** The rounded corners behind whose arc x,z lies, up to its centre: { c, k: from 0 to 1 along the arc, behind: m from the front of the kerb }. */
    behindCorner(x, z) {
      const out = [];
      for (const c of cornerGrid.at(x, z)) {
        const dx = x - c.cx, dz = z - c.cz, behind = c.r - Math.hypot(dx, dz), { from, turn } = arcOf(c), w = Math.atan2(dz, dx) - from, k = Math.atan2(Math.sin(w), Math.cos(w)) / turn;
        if (behind >= 0 && k >= 0 && k <= 1) out.push({ c, k, behind });
      }
      return out;
    },
    /** Is there a track within r metres of x,z, measured from the edge of its bed? */
    trackNear: (x, z, r) => [...grid.near(x, z, r)].some((p) => p.kind === RAIL && distSq(p, x, z) < (p.hw + r) ** 2),
    /** The pieces of streets and cycleways that begin or end at x,z: { p, ux, uz } with the direction away from there. */
    armsAt(x, z) {
      const out = [];
      for (const p of grid.at(x, z)) {
        if (p.kind === RAIL) continue;
        if (Math.hypot(p.ax - x, p.az - z) < 0.15) out.push({ p, ux: p.ux, uz: p.uz });
        else if (Math.hypot(p.bx - x, p.bz - z) < 0.15) out.push({ p, ux: -p.ux, uz: -p.uz });
      }
      return out;
    },
    /**
     * Would paint of street p at x,z be wrong? True on tracks, at junctions, and where p merges with a
     * parallel street: edge lines stop there, and of two overlapping streets only one keeps its dashes.
     * MERGE where a ramp joins or leaves the highway p: its edge line is broken there.
     */
    unpainted(p, x, z, isEdge = false) {
      let merge = false;
      for (const o of grid.at(x, z)) {
        if (o.xz === p.xz || (o.kind === CYCLE && p.kind !== CYCLE)) continue;
        const r = o.hw + (o.kind === MAJOR && p.kind === MAJOR ? 1 : 0), d = distSq(o, x, z);
        if (d >= r * r || (isEdge && o.kind !== RAIL && d >= insideOf(o, x, z) ** 2)) continue; // outside its edge line: the two lines run on until they meet
        if (o.kind === RAIL || Math.abs(o.ux * p.ux + o.uz * p.uz) < 0.8) return true;
        const t = along(o, x, z);
        if (t <= 0 || t >= o.len || d >= o.hw * o.hw) continue; // merely the next part of the same street
        if (isEdge && o.ramp && !p.ramp) { merge = MERGE; continue; }
        if (isEdge || o.hw > p.hw || (o.hw === p.hw && o.id < p.id)) return true;
      }
      return merge;
    },
    /** The pedestrian street, other than p's own line, whose middle covers x,z. */
    walkAt(x, z, p = null) {
      for (const o of walkGrid.at(x, z)) if (o.xz !== p?.xz && distSq(o, x, z) < o.hw * o.hw) return o;
      return null;
    },
    /** Is x,z on a bike lane that is painted on a street? */
    inBikeLane: (x, z) => grid.at(x, z).some((p) => p.bikes?.some((b) => {
      const off = b.side * ((z - p.az) * p.ux - (x - p.ax) * p.uz), t = (x - p.ax) * p.ux + (z - p.az) * p.uz;
      return b.own && t > 0 && t < p.len && off > p.hw - BIKE_LANE - 1 && off < p.hw;
    })),
    /** Nearest piece of the given kinds within r metres of its centreline. */
    nearest(x, z, r, mask) {
      let best = null, bd = r * r;
      for (const p of grid.near(x, z, r)) {
        if (!(mask & (1 << p.kind))) continue;
        const d = distSq(p, x, z);
        if (d < bd) { bd = d; best = p; }
      }
      return best;
    },
  };
}
/** How far from the drawn line of a street its edge line on the side of x,z ends those of others: just inside it. */
function insideOf(o, x, z) {
  o.inside ??= [o.lines.find((l) => !l.gap), o.lines.findLast((l) => !l.gap)].map((l) => Math.abs(l?.off ?? Infinity) - 0.1);
  return o.inside[(z - o.az) * o.ux - (x - o.ax) * o.uz > 0 ? 1 : 0];
}
/** Has the street p no pavement beside x,z, on the side of the offset ex,ez? 0: it has, 1: only a kerb, 2: no kerb either. From pipeline/no_pavements.py. */
export function bareSide(p, x, z, ex, ez) {
  if (!p.np) return 0;
  const sides = noPavement(p.np, p.from + along(p, x, z));
  return sides & (ez * p.ux - ex * p.uz > 0 ? 2 : 1) ? (sides & 4 ? 2 : 1) : 0;
}
export function along(p, x, z) {
  return Math.max(0, Math.min(p.len, (x - p.ax) * p.ux + (z - p.az) * p.uz));
}
/** Half the width of piece p beside x,z: hw, but on a slope to another width what it is there. */
function halfOf(p, x, z) {
  if (!p.flare) return p.hw;
  const t = along(p, x, z) / p.len;
  return p.hw + p.flare[0] * (1 - t) + p.flare[1] * t;
}
/** Does x,z lie beyond an end of p where the street goes on in its next piece? On a slope that one is narrower or wider: it says itself how far it reaches. Not in the wedge outside a bend, which is beside neither. */
function pastJoint(p, x, z) {
  const t = (x - p.ax) * p.ux + (z - p.az) * p.uz, k = t < 0 ? p.i - 2 : p.i + 4; // k: the far end of that next piece
  if ((t >= 0 && t <= p.len) || k < 0 || k >= p.xz.length) return false;
  const ex = t < 0 ? p.ax : p.bx, ez = t < 0 ? p.az : p.bz;
  return (x - ex) * (p.xz[k] - ex) + (z - ez) * (p.xz[k + 1] - ez) > 0;
}
function distSq(p, x, z) {
  const t = along(p, x, z), dx = p.ax + p.ux * t - x, dz = p.az + p.uz * t - z;
  return dx * dx + dz * dz;
}
