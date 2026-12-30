// Guard rails along the motorways and trunk roads: down the median and along the outer edge, and on ramps while they run
// beside the highway, on the outside of tight bends and where something hard or low is near. Steel W-beams on posts, one ribbon per tile. Planned and built in slices.
// Solid for the bike through ctx.posts. Railings of decks belong to bridges.js; only the barrier
// between the two halves of a viaduct is made here.
import { hash01 } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { isHighway } from '../core/road-width.js';
import { TRUNK } from './posts.js';
import { streetIndex, along, MAJOR, RAIL, M_ALL } from './street-index.js';
import { forkBeside } from '../traffic/chevrons.js';
import { groundY } from '../core/street-height.js';

const STEP = 4;          // m between posts, the usual spacing on Swedish roads
export const OUT = 0.6;         // m from the asphalt to the beam
const MEDIAN = 12;       // m between the carriageways: with more than that there is room to stop
const NARROW = 3.2;      // m: one beam for both directions
const MOSTLY = 0.75;     // of a wider median is paved: one beam in the middle of it too. With another road between them it is less
const NEAR = 7;          // m: something hard this close to the asphalt needs a rail
const DROP = 1.6;        // m: so does ground this much lower 5 m out
const SHORTEST = 24;     // m
const UNDER_BRIDGE = 48; // m: so far the aerial photo may hide that a median is paved
const STOP = 14, OPEN = 5; // m around a bus stop: no rail that isn't needed, and none at all
const SHOULDER = 0.25;   // m closer to the asphalt than usual that a rail may come to pass a lamp
const DIP = [0.72, 0.4, 0.14]; // m: a free end goes down into the ground over its last posts
const BESIDE = 9;        // m between the asphalt of a ramp and of the highway it joins or leaves: its edge is the outer edge of both
const TIGHT = 130;       // m, the radius of a ramp below which the outside of the bend has a rail
const TILE = 250, REACH = 500, POST_REACH = 160; // m
const IN_LINE = new Set(['lamp', 'signal', 'bin']); // kinds of ctx.posts that a rail goes round
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'unknown']);
// The beam in section: how far it stands out towards the road, and its height.
const BEAM = [[0, 0.44], [0.07, 0.5], [0.015, 0.6], [0.07, 0.7], [0, 0.76]];
// Which way it faces at each of these: halfway between the flats that meet there. [out, up]
const ROUND = BEAM.map((_, j) => {
  const [lo, hi] = [BEAM[Math.max(j - 1, 0)], BEAM[Math.min(j + 1, BEAM.length - 1)]], flats = [[lo, BEAM[j]], [BEAM[j], hi]].filter(([p, q]) => p !== q);
  const [out, up] = flats.reduce(([o, u], [p, q]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [o + (q[1] - p[1]) / l, u - (q[0] - p[0]) / l]; }, [0, 0]), l = Math.hypot(out, up);
  return [out / l, up / l];
});
const PATIENCE = 3000; // frames to wait for the trees and the lamps at kerbs, at most
const DIRT = [0.62, 0.86, 0.7, 1, 0.92]; // brightness: spray from the road sticks low down and in the groove

export default {
  name: 'highway-rails',
  order: 51,
  async init(ctx) {
    const [{ segments }, { points }] = await Promise.all([ctx.load('roads'), ctx.load('furniture')]);
    const photo = ctx.materials.use(['asphalt-new'], { pick: 'zinc', grain: false }); // its grain is as large as the crystals of zinc. Must be asked for before the first frame
    let work = null, done = false;
    ctx.onUpdate(() => {
      if (done) return;
      work ??= build(ctx, segments, points, photo); // from here on, so that the map of trees doesn't compete with the start
      try {
        let step;
        ctx.spare(() => { step = work.next(); return step.done || step.value; }, 2); // true: it waits for others
        done = step?.done ?? false;
        if (done) work = null; // and with it all the corners as plain numbers, 100 MB
      } catch (err) {
        console.error('[feature highway-rails]', err);
        done = true; // the roads work without rails
      }
    });
  },
};

function* build(ctx, segments, points, photo) {
  const streets = yield* streetIndex(ctx, segments);
  let trees = null;
  ctx.load('trees').then((d) => { trees = Object.values(d.trees); }, () => { trees = []; });
  while (!trees) yield true;
  // Where a rail would be in the way, and how far around it, m.
  const things = new Grid(10);
  for (const [list, r] of [[points.bus_stop, STOP], [points.traffic_signals, 6], ...trees.map((l) => [l, 2])]) for (let i = 0; i < (list?.length ?? 0); i += 2) {
    const x = list[i] / 10, z = -list[i + 1] / 10;
    things.insert({ x, z, r }, x, z, x, z);
    if (i % 4000 === 0) yield;
  }
  streets.busy = (x, z) => { for (const o of things.near(x, z, 14)) if ((o.x - x) ** 2 + (o.z - z) ** 2 < o.r * o.r) return true; return false; };
  streets.stopAt = (x, z) => things.near(x, z, OPEN).some((o) => o.r === STOP && (o.x - x) ** 2 + (o.z - z) ** 2 < OPEN * OPEN);
  const runs = [];
  let n = 0;
  for (const line of linesOf(streets.marked)) {
    for (const side of [-1, 1]) runs.push(...plan(ctx, streets, line, side));
    if (++n % 2 === 0) yield;
  }
  for (const run of betweenDecks(ctx)) runs.push(run);
  yield;
  // Lamps, sign gantries, masts, traffic lights, litter bins and trees come first: the rail goes round them.
  const { furniture, highwaySigns, catenary, streetDetails, kerbLamps } = ctx;
  while ((furniture && !furniture.lamps) || (highwaySigns && !highwaySigns.poles) || (catenary && !catenary.masts) || (streetDetails && !streetDetails.done)) yield true;
  for (let i = 0; i < PATIENCE && (('feature:trees' in ctx.timings && !ctx.trees) || (kerbLamps && !kerbLamps.done)); i++) yield true; // the lamps at kerbs wait for the trees
  yield* makeWay(runs, [ctx.trees && { items: ctx.trees.list, parts: (t) => [[0, 0, 0, 0, TRUNK[t.sp] * t.s]] }, furniture?.lamps, highwaySigns?.poles, catenary?.masts, ...ctx.posts.filter((l) => IN_LINE.has(l.kind))]);
  streets.busy = streets.stopAt = null; // the index stays for others, these need not
  yield* draw(ctx, runs, photo);
}

/** The pieces of the street index put together again: one list per highway or ramp. */
export function linesOf(marked) {
  const lines = new Map();
  for (const p of marked) if (p.lanes || p.ramp) { if (!lines.has(p.xz)) lines.set(p.xz, []); lines.get(p.xz).push(p); }
  return lines.values();
}

/** Rails on one side of a carriageway (-1 left, 1 right): lists of { x, z, y, nx, nz (towards the road), both }. */
export function plan(ctx, streets, line, side) {
  const ground = ctx.groundAt ?? ctx.heightAt, runs = [], places = [];
  let run = null;
  const end = (atDeck) => {
    if (run && run.length > 1 && (run.length - 1) * STEP >= SHORTEST) { run.joined[1] = atDeck; runs.push(run); }
    run = null;
  };
  for (let i = 0, from = 0; i < line.length; i++) {
    const p = line[i], prev = line[i - 1] ?? p, next = line[i + 1] ?? p;
    for (; from < p.len || (i === line.length - 1 && from - p.len < STEP / 2); from += STEP) {
      const t = Math.min(from, p.len), f = t / p.len;
      // Across a bend the direction turns gradually, so that the rail bends with the edge of the road.
      const wa = Math.max(0, 0.5 - f), wb = Math.max(0, f - 0.5);
      let ux = p.ux + (prev.ux - p.ux) * wa + (next.ux - p.ux) * wb, uz = p.uz + (prev.uz - p.uz) * wa + (next.uz - p.uz) * wb;
      const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      const at = { x: p.ax + p.ux * t, z: p.az + p.uz * t, nx: -uz * side, nz: ux * side };
      places.push({ p, i, t, at, facing: side < 0 && p.lanes ? facing(ctx, streets, p, at) : null });
    }
    from -= p.len;
  }
  settle(places);
  let before = null; // why there is none just behind
  for (const { p, i, t, at, facing } of places) {
    const need = forkBeside(ctx, streets, p, at.x, at.z, side) ? null : wanted(ctx, streets, p, at, ground, side, facing) ?? alongRamp(streets, line, i, t, at, side);
    if (!need) { end(false); before = null; continue; }
    const x = at.x + at.nx * need.off, z = at.z + at.nz * need.off, stop = taken(ctx, streets, p, x, z, ground);
    if (stop) { end(stop === 'deck'); before = stop; continue; }
    if (run && run.both !== need.both) end(true);
    if (!run) { run = []; run.both = need.both; run.joined = [before === 'deck', false]; }
    before = null;
    run.push({ x, z, y: ground(x, z), nx: -at.nx, nz: -at.nz, room: need.room, front: 0, back: 0 });
  }
  end(false);
  return runs;
}

/** The carriageway of the other direction across the median, if there is one: { width: m between them, first: does p make the rail for both?, shared: is there one rail for both, in the middle?, road: is another road there? }. */
function facing(ctx, streets, p, { x, z, nx, nz }) {
  for (let g = 0.5; g <= MEDIAN; g += 1) {
    const qx = x + nx * (p.hw + g), qz = z + nz * (p.hw + g);
    for (const o of streets.around(qx, qz)) {
      if (!o.lanes || o.ux * p.ux + o.uz * p.uz > -0.7) continue;
      const t = along(o, qx, qz), d = Math.hypot(o.ax + o.ux * t - qx, o.az + o.uz * t - qz);
      if (d > o.hw + 0.5) continue;
      const width = Math.hypot(o.ax + o.ux * t - x, o.az + o.uz * t - z) - p.hw - o.hw;
      const n = Math.ceil(width), paved = Array.from({ length: Math.max(n, 0) }, (_, k) => p.hw + (k + 0.5) * width / n).filter((m) => ctx.onMedian?.(x + nx * m, z + nz * m)).length;
      return { width, first: p.id < o.id, shared: width <= NARROW || paved > n * MOSTLY, road: !!streets.covering(x + nx * (p.hw + width / 2), z + nz * (p.hw + width / 2), M_ALL) };
    }
  }
  return null;
}
/** One rail for both or one each: neither for so short a stretch that it would get none at all. */
function settle(places) {
  const shared = (k) => places[k]?.facing?.shared; // undefined: nothing faces it
  for (const now of [false, true]) for (let i = 0, j; i < places.length; i = j) {
    for (j = i + 1; j < places.length && shared(j) === shared(i);) j++;
    if (shared(i) !== now || (j - i - 1) * STEP >= (now ? SHORTEST : UNDER_BRIDGE)) continue;
    const few = places.slice(i, j), before = shared(i - 1), after = shared(j);
    // First what lies between two stretches with one rail, if no other road is in the middle. Then short ones with one rail, where there is room for two.
    if (now ? (before === false || after === false) && few.every((o) => o.facing.width > NARROW) : before && after && few.every((o) => !o.facing.road)) for (const o of few) o.facing.shared = !now;
  }
}

/** Is there a reason for a rail here? Then how far from the middle of the road, and whether it serves both directions. `across`: what facing() says. */
function wanted(ctx, streets, p, { x, z, nx, nz }, ground, side, across) {
  const own = { off: p.hw + OUT, both: false, room: OUT - 0.3 };
  if (across) {
    const { width, first, shared } = across;
    if (!shared) return own;
    return first && width > 0.6 ? { off: p.hw + width / 2, both: true, room: width / 2 - 0.3 } : null; // the other carriageway makes it
  }
  if (side > 0 && p.lanes && p.cls !== 'primary') return own; // the outer edge of a motorway or trunk road always has one
  const y = ground(x, z);
  for (const g of [2, 4.5, NEAR]) {
    const qx = x + nx * (p.hw + g), qz = z + nz * (p.hw + g);
    if (ctx.blockedAt(qx, qz)) return own; // a house or water
    for (const o of streets.around(qx, qz)) {
      if (o.xz === p.xz || o.lanes || o.ramp || (o.kind !== RAIL && o.kind !== MAJOR)) continue;
      const t = along(o, qx, qz);
      if (Math.hypot(o.ax + o.ux * t - qx, o.az + o.uz * t - qz) < o.hw + 1 && Math.abs(o.ux * p.ux + o.uz * p.uz) > 0.8) return own;
    }
  }
  return y - ground(x + nx * (p.hw + 5), z + nz * (p.hw + 5)) > DROP ? own : null;
}

/** The rail of a ramp where nothing hard or low is near. It gives way to bus stops, traffic lights and trees. */
function alongRamp(streets, line, i, t, at, side) {
  const p = line[i], off = p.hw + OUT;
  if (!p.ramp || !((side > 0 && besideHighway(streets, p, at)) || bendsAway(line, i, t, side))) return null;
  return streets.busy(at.x + at.nx * off, at.z + at.nz * off) ? null : { off, both: false, room: OUT - 0.3 };
}
/** Does the highway run along the other side of this ramp, the same way? n points away from it. */
function besideHighway(streets, p, { x, z, nx, nz }) {
  for (let g = 0.5; g <= BESIDE; g += 2) {
    const qx = x - nx * (p.hw + g), qz = z - nz * (p.hw + g);
    for (const o of streets.around(qx, qz)) {
      if (!o.lanes || o.ux * p.ux + o.uz * p.uz < 0.9) continue;
      const t = along(o, qx, qz);
      if (Math.hypot(o.ax + o.ux * t - qx, o.az + o.uz * t - qz) < o.hw + 0.5) return true;
    }
  }
  return false;
}
/** Is this side the outside of a tight bend? The bend is measured from 20 m before to 20 m after. */
function bendsAway(line, i, t, side) {
  const from = heading(line, i, t - 20), to = heading(line, i, t + 20);
  const turn = Math.atan2(from.ux * to.uz - from.uz * to.ux, from.ux * to.ux + from.uz * to.uz); // positive: to the right
  return -turn * side > 40 / TIGHT;
}
function heading(line, i, t) {
  while (t < 0 && i > 0) t += line[--i].len;
  while (t > line[i].len && i < line.length - 1) t -= line[i++].len;
  return line[i];
}

/** What keeps a rail away from (x, z), if anything. */
function taken(ctx, streets, p, x, z, ground) {
  if (streets.covering(x, z, M_ALL, -0.35, p)) return 'street'; // where it narrows, its own piece behind is wider and reaches to here
  if (ctx.blockedAt(x, z)) return 'wall';
  if (streets.stopAt(x, z)) return 'stop';
  const y = ground(x, z), deck = ctx.bridges?.deckAt(x, z, y);
  if (deck && deck.y - y < 2.6) return 'deck';
  if (ctx.nearestRoad(x, z, 2, (s) => PATHS.has(s.cls) && !s.bridge && !s.level)) return 'path';
  return null;
}

/** The gap between the two halves of a viaduct is closed by bridges.js; a barrier stands in it. */
function betweenDecks(ctx) {
  const runs = [], decks = ctx.bridges?.list ?? [], order = new Map();
  for (const { pts } of decks) for (const p of pts) if (p.piece) { order.set(p.piece.d, order.size); break; }
  for (const { pts } of decks) {
    const d = pts.find((p) => p.piece)?.piece.d;
    if (!d || !isHighway(d.s)) continue;
    for (const side of [-1, 1]) {
      let run = null;
      const end = () => { if (run && run.length > 2) runs.push(run); run = null; };
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], gap = a.piece?.[side > 0 ? 'gapL' : 'gapR'];
        if (!gap) { end(); continue; }
        const o = side * (d.hw + gap + 0.8), other = ctx.bridges.deckAt((a.x + b.x) / 2 + a.nx * o, (a.z + b.z) / 2 + a.nz * o, a.y, d)?.piece;
        const facing = other?.d.s && isHighway(other.d.s) && (other.b.x - other.a.x) * (b.x - a.x) + (other.b.z - other.a.z) * (b.z - a.z) < 0;
        if (!facing || order.get(other.d) < order.get(d)) { end(); continue; }
        // The two halves may lie at different heights, with sloping concrete between them.
        const post = (p) => {
          const far = ctx.bridges.deckAt(p.x + p.nx * o, p.z + p.nz * o, p.y, d), q = far?.piece;
          // Halfway between the edges, measured: the stored gap comes in steps of half a metre.
          const apart = q ? Math.abs((p.x - q.a.x) * (q.b.z - q.a.z) - (p.z - q.a.z) * (q.b.x - q.a.x)) / (Math.hypot(q.b.x - q.a.x, q.b.z - q.a.z) || 1) : 0;
          // Where a half gets narrower towards the next bridge, the barrier runs over with its edge line (slim: bridges/tapers.js).
          const mine = d.hw - (p.slim ?? 0), its = q ? q.d.hw - ((q.a.slim ?? 0) + (q.b.slim ?? 0)) / 2 : 0;
          const m = side * (apart > mine + its && q ? (apart + mine - its) / 2 : d.hw + gap / 2 + 0.2);
          return { x: p.x + p.nx * m, z: p.z + p.nz * m, y: far && Math.abs(far.y - p.y) < 1.5 ? (p.y + d.hw * side * p.tilt + far.y) / 2 : p.y + m * p.tilt, nx: -p.nx * side, nz: -p.nz * side };
        };
        if (!run) { run = [post(a)]; run.both = run.deck = true; run.joined = [true, true]; }
        run.push(post(b));
      }
      end();
    }
  }
  return runs;
}

/**
 * Where a lamp, a gantry or a mast stands in the line of a rail: a rail for one direction passes in front of it, the two beams of a
 * rail for both directions pass on either side. Sets how far out they go at the posts before and after, `front` and `back`,
 * as far as there is room beside the asphalt.
 */
function* makeWay(runs, lists) {
  const things = new Grid(10), cell = (x, z) => Math.floor(x / 10) * 65536 + Math.floor(z / 10), cells = new Set();
  let n = 0;
  for (const run of runs) for (const { x, z } of run) for (const i of [-10, 0, 10]) for (const j of [-10, 0, 10]) cells.add(cell(x + i, z + j));
  yield;
  for (const { items, parts } of lists.filter(Boolean)) for (const it of items) {
    if (++n % 2000 === 0) yield;
    const { x, z } = it;
    if (cells.has(cell(x, z))) things.insert({ x, z, r: (typeof parts === 'function' ? parts(it) : parts)[0][4] }, x, z, x, z);
  }
  const POST = 0.07, FACE = 0.14; // m from the line to the back of a post and to the front of a beam, with a little air
  for (const run of runs) for (let i = 0; i + 1 < run.length && !run.deck; i++) {
    if (++n % 500 === 0) yield;
    const a = run[i], b = run[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    const turn = -dz * a.nx + dx * a.nz > 0 ? 1 : -1, nx = (-dz / l) * turn, nz = (dx / l) * turn; // towards the road
    for (const o of things.near((a.x + b.x) / 2, (a.z + b.z) / 2, l / 2 + 1)) {
      const t = ((o.x - a.x) * dx + (o.z - a.z) * dz) / l, e = (o.x - a.x) * nx + (o.z - a.z) * nz;
      if (t < -o.r || t > l + o.r || e - o.r > FACE || e + o.r < (run.both ? -FACE : -POST)) continue; // clear of it as it is
      const front = Math.max(0, e + o.r + POST), back = run.both ? Math.max(0, o.r + POST - e) : 0;
      if (Math.max(front, back) > Math.min(a.room, b.room) + SHOULDER) continue;
      for (const p of [a, b]) { p.front = Math.max(p.front, front); p.back = Math.max(p.back, back); }
    }
  }
}

function* draw(ctx, runs, photo) {
  const { THREE } = ctx, fine = ctx.quality === 'cinematic';
  const steel = (name, color) => Object.assign(fine
    ? new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide, vertexColors: true })
    : new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, vertexColors: true }), { name });
  const beam = steel('guard-rail', '#a4acb3'), post = steel('guard-rail-post', '#6f7475');
  galvanised(beam, photo);
  const tiles = new Map(), solid = [], above = [];
  const tile = (x, z) => {
    const k = `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;
    if (!tiles.has(k)) tiles.set(k, { beams: { pos: [], nor: [], col: [], at: [], index: [] }, posts: { pos: [], nor: [], col: [], index: [] } });
    return tiles.get(k);
  };
  let metres = 0, n = 0;
  for (const run of runs) {
    const low = (i) => Math.max((!run.joined[0] && DIP[i]) || 0, (!run.joined[1] && DIP[run.length - 1 - i]) || 0);
    for (let i = 0; i < run.length; i++) {
      const a = run[i], b = run[i + 1];
      if (low(i) < DIP[0]) { // where the beams part, each has posts of its own
        pole(tile(a.x, a.z).posts, a, a.front ?? 0, low(i));
        if (a.front + a.back > 0.1 && run.both) pole(tile(a.x, a.z).posts, a, -a.back, low(i));
      }
      if (!b) break;
      const { beams } = tile(a.x, a.z), len = Math.hypot(b.x - a.x, b.z - a.z);
      ribbon(beams, a, b, low(i), low(i + 1), 1);
      if (run.both) ribbon(beams, a, b, low(i), low(i + 1), -1);
      const parted = run.both && Math.max(a.front + a.back, b.front + b.back) > 0.1;
      for (const s of parted ? [1, -1] : [1]) {
        const [oa, ob] = [a, b].map((p) => (s > 0 ? p.front : -p.back) || 0), x = a.x + a.nx * oa, z = a.z + a.nz * oa;
        (run.deck ? above : solid).push({ x, z, y: a.y, bx: b.x + b.nx * ob - x, bz: b.z + b.nz * ob - z });
      }
      metres += len;
    }
    if (++n % 8 === 0) yield;
  }
  const group = new THREE.Group();
  group.name = 'highway-rails';
  for (const { beams, posts } of tiles.values()) {
    for (const [soup, mat, reach] of [[beams, beam, REACH], [posts, post, POST_REACH]]) {
      if (!soup.index.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(soup.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(soup.nor, 3));
      g.setAttribute('color', new THREE.Uint8BufferAttribute(soup.col, 3, true));
      if (soup.at) g.setAttribute('plate', new THREE.Float32BufferAttribute(soup.at, 3));
      g.setIndex(soup.index);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat);
      m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = fine && soup === beams;
      m.userData.maxDist = reach;
      group.add(m);
    }
    yield;
  }
  tiles.clear(); // or `parts`, which stays, would keep all these numbers with it: 75 MB
  ctx.scene.add(group);
  const parts = ({ bx, bz }) => [[0, 0, bx, bz, 0.1]];
  ctx.posts.push({ kind: 'rail', foot: groundY, items: solid, shade: [], parts }, { kind: 'barrier', items: above, shade: [], parts, onDeck: true });
  ctx.stats.guardRailMetres = Math.round(metres);
}

/** Hot-dip galvanised steel: blotched zinc, and at every post the end of one plate over the next, with its bolts. `plate`: m along, m up, length. */
function galvanised(mat, photo) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, photo.uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 plate; varying vec3 vPlate;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlate = plate;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPlate;\n${photo.glsl}`).replace('#include <color_fragment>', `#include <color_fragment>
      vec2 dx = dFdx(vPlate.xy), dy = dFdy(vPlate.xy);
      float fine = max(abs(dx.x) + abs(dy.x), abs(dx.y) + abs(dy.y)); // m per pixel
      if (photoOn > 0.0 && fine < 0.1) diffuseColor.rgb *= mix(1.0, dot(zincFixed(0, vPlate.xy + vPlate.z * 7.3, dx, dy).tint, vec3(0.3333)), 0.14 * photoOn);
      float post = vPlate.x < 0.5 * vPlate.z ? vPlate.x : vPlate.x - vPlate.z; // m from the nearest one
      if (fine < 0.03 && abs(post) < 0.4) {
        float near = 1.0 - smoothstep(0.01, 0.03, fine), y = vPlate.y - 0.6;
        // Two rows of bolts on either side of the post, in the flats, and the one that holds the beam to it, in the groove.
        vec2 q = vec2(abs(abs(post) - 0.08) - 0.03, abs(abs(y) - 0.09) - 0.04);
        float bolt = min(length(q), length(vec2(post, y)) - 0.004), edge = post - 0.16;
        float head = 1.0 - smoothstep(0.011, 0.013 + fine, bolt), ring = (1.0 - smoothstep(0.013, 0.02 + fine, bolt)) * (1.0 - head);
        float lap = (1.0 - smoothstep(0.0, 0.004 + fine, abs(edge))) + 0.35 * step(0.0, edge) * (1.0 - smoothstep(0.0, 0.03, edge));
        diffuseColor.rgb *= 1.0 + near * (0.18 * head - 0.4 * ring - 0.5 * min(lap, 1.0));
      }`);
  };
}

/** One length of beam on the side `s` of the posts (1 towards the road). */
function ribbon({ pos, nor, col, at, index }, a, b, lowA, lowB, s) {
  const plate = 0.8 + 0.2 * hash01(Math.round(a.x * 7 + a.z * 13)); // no two plates have weathered alike
  const long = Math.hypot(b.x - a.x, b.z - a.z);
  // Counter-clockwise seen from the road, whichever side that is on.
  const flip = ((b.x - a.x) * a.nz - (b.z - a.z) * a.nx) * s > 0;
  for (let k = 0; k < BEAM.length - 1; k++) {
    const v = pos.length / 3, [o0, y0] = BEAM[k], [o1, y1] = BEAM[k + 1], l = Math.hypot(o1 - o0, y1 - y0), side = (y1 - y0) / l, up = -(o1 - o0) / l;
    const facing = (j, q) => 0.35 * ROUND[j][q] + 0.65 * [side, up][q]; // rolled steel: the folds are round, the flats between them flat
    for (const [p, low] of [[a, lowA], [b, lowB]]) for (const j of [k, k + 1]) {
      const out = s * (((s > 0 ? p.front : p.back) || 0) + 0.06 + BEAM[j][0]), c = 255 * plate * DIRT[j];
      pos.push(p.x + p.nx * out, p.y + BEAM[j][1] - low, p.z + p.nz * out);
      nor.push(p.nx * facing(j, 0) * s, facing(j, 1), p.nz * facing(j, 0) * s);
      at.push(p === a ? 0 : long, BEAM[j][1], long);
      col.push(c, c, c * 0.985);
    }
    if (flip) index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); else index.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
  }
}

/** A post, `off` metres from the line of the rail towards the road and `low` metres shorter than most: a box without top or bottom. */
function pole({ pos, nor, col, index }, { x: px, y, z: pz, nx, nz }, off, low) {
  const w = 0.05, top = 0.72 - low, x = px + nx * off, z = pz + nz * off;
  for (const [ux, uz] of [[nx, nz], [-nz, nx], [-nx, -nz], [nz, -nx]]) {
    const v = pos.length / 3, tx = -uz, tz = ux;
    for (const [s, h] of [[1, -0.2], [-1, -0.2], [-1, top], [1, top]]) { pos.push(x + (ux + tx * s) * w, y + h, z + (uz + tz * s) * w); nor.push(ux, 0, uz); const c = h > 0 ? 235 : 120; col.push(c, c * 0.97, c * 0.92); }
    index.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
}
