// Guard rails along the motorways and trunk roads: down the median and along the outer edge, and on ramps where something
// hard or low is near. Steel W-beams on posts, one ribbon per tile. Planned and built in slices once the city runs, so that they
// don't delay `ready`. Solid for the bike through ctx.posts. Railings of decks belong to bridges.js; only the barrier
// between the two halves of a viaduct is made here.
import { hash01 } from '../core/geo.js';
import { isHighway } from '../core/road-width.js';
import { streetIndex, along, slice, MAJOR, RAIL, M_ALL } from './street-index.js';

const STEP = 4;          // m between posts, the usual spacing on Swedish roads
const OUT = 0.6;         // m from the asphalt to the beam
const MEDIAN = 12;       // m between the carriageways: with more than that there is room to stop
const NARROW = 3.2;      // m: one beam for both directions
const NEAR = 7;          // m: something hard this close to the asphalt needs a rail
const DROP = 1.6;        // m: so does ground this much lower 5 m out
const SHORTEST = 24;     // m
const TILE = 250, REACH = 500, POST_REACH = 160; // m
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'unknown']);
// The beam in section: how far it stands out towards the road, and its height.
const BEAM = [[0, 0.44], [0.07, 0.5], [0.015, 0.6], [0.07, 0.7], [0, 0.76]];
const DIRT = [0.62, 0.86, 0.7, 1, 0.92]; // brightness: spray from the road sticks low down and in the groove

export default {
  name: 'highway-rails',
  order: 51,
  async init(ctx) {
    const { segments } = await ctx.load('roads');
    const work = build(ctx, segments);
    let done = false;
    ctx.onUpdate((dt) => {
      if (done) return;
      const t0 = performance.now();
      try {
        while (!done && performance.now() - t0 < slice(dt) / 2) done = !!work.next().done;
      } catch (err) {
        console.error('[feature highway-rails]', err);
        done = true; // the roads work without rails
      }
    });
  },
};

function* build(ctx, segments) {
  const streets = yield* streetIndex(ctx, segments);
  const runs = [];
  let n = 0;
  for (const line of linesOf(streets.marked)) {
    for (const side of [-1, 1]) runs.push(...plan(ctx, streets, line, side));
    if (++n % 2 === 0) yield;
  }
  for (const run of betweenDecks(ctx)) runs.push(run);
  yield;
  yield* draw(ctx, runs);
}

/** The pieces of the street index put together again: one list per highway or ramp. */
function linesOf(marked) {
  const lines = new Map();
  for (const p of marked) if (p.lanes || p.ramp) { if (!lines.has(p.xz)) lines.set(p.xz, []); lines.get(p.xz).push(p); }
  return lines.values();
}

/** Rails on one side of a carriageway (-1 left, 1 right): lists of { x, z, y, nx, nz (towards the road), both }. */
function plan(ctx, streets, line, side) {
  const ground = ctx.groundAt ?? ctx.heightAt, runs = [];
  let run = null;
  const end = (atDeck) => {
    if (run && run.length > 1 && (run.length - 1) * STEP >= SHORTEST) { run.joined[1] = atDeck; runs.push(run); }
    run = null;
  };
  let before = null; // why there is none just behind
  for (let i = 0, from = 0; i < line.length; i++) {
    const p = line[i], prev = line[i - 1] ?? p, next = line[i + 1] ?? p;
    for (; from < p.len || (i === line.length - 1 && from - p.len < STEP / 2); from += STEP) {
      const t = Math.min(from, p.len), f = t / p.len;
      // Across a bend the direction turns gradually, so that the rail bends with the edge of the road.
      const wa = Math.max(0, 0.5 - f), wb = Math.max(0, f - 0.5);
      let ux = p.ux + (prev.ux - p.ux) * wa + (next.ux - p.ux) * wb, uz = p.uz + (prev.uz - p.uz) * wa + (next.uz - p.uz) * wb;
      const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
      const at = { x: p.ax + p.ux * t, z: p.az + p.uz * t, nx: -uz * side, nz: ux * side };
      const need = wanted(ctx, streets, p, at, ground, side);
      if (!need) { end(false); before = null; continue; }
      const x = at.x + at.nx * need.off, z = at.z + at.nz * need.off, stop = taken(ctx, streets, p, x, z, ground);
      if (stop) { end(stop === 'deck'); before = stop; continue; }
      if (run && run.both !== need.both) end(true);
      if (!run) { run = []; run.both = need.both; run.joined = [before === 'deck', false]; }
      before = null;
      run.push({ x, z, y: ground(x, z), nx: -at.nx, nz: -at.nz });
    }
    from -= p.len;
  }
  end(false);
  return runs;
}

/** Is there a reason for a rail here? Then how far from the middle of the road, and whether it serves both directions. */
function wanted(ctx, streets, p, { x, z, nx, nz }, ground, side) {
  const own = { off: p.hw + OUT, both: false };
  if (side < 0 && p.lanes) {
    for (let g = 0.5; g <= MEDIAN; g += 1) {
      const qx = x + nx * (p.hw + g), qz = z + nz * (p.hw + g);
      for (const o of streets.around(qx, qz)) {
        if (!o.lanes || o.ux * p.ux + o.uz * p.uz > -0.7) continue;
        const t = along(o, qx, qz), d = Math.hypot(o.ax + o.ux * t - qx, o.az + o.uz * t - qz);
        if (d > o.hw + 0.5) continue;
        const width = Math.hypot(o.ax + o.ux * t - x, o.az + o.uz * t - z) - p.hw - o.hw;
        if (width > NARROW) return own;
        return p.id < o.id && width > 0.6 ? { off: p.hw + width / 2, both: true } : null; // the other carriageway makes it
      }
    }
  }
  if (side > 0 && p.lanes) return own; // the outer edge of a highway always has one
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

/** What keeps a rail away from (x, z), if anything. */
function taken(ctx, streets, p, x, z, ground) {
  if (streets.covering(x, z, M_ALL, -0.35)) return 'street';
  if (ctx.blockedAt(x, z)) return 'wall';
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
        const facing = other && isHighway(other.d.s) && (other.b.x - other.a.x) * (b.x - a.x) + (other.b.z - other.a.z) * (b.z - a.z) < 0;
        if (!facing || order.get(other.d) < order.get(d)) { end(); continue; }
        // The two halves may lie at different heights, with sloping concrete between them.
        const post = (p) => {
          const far = ctx.bridges.deckAt(p.x + p.nx * o, p.z + p.nz * o, p.y, d), q = far?.piece;
          // Halfway between the edges, measured: the stored gap comes in steps of half a metre.
          const apart = q ? Math.abs((p.x - q.a.x) * (q.b.z - q.a.z) - (p.z - q.a.z) * (q.b.x - q.a.x)) / (Math.hypot(q.b.x - q.a.x, q.b.z - q.a.z) || 1) : 0;
          const m = side * (apart > d.hw + q?.d.hw ? (apart + d.hw - q.d.hw) / 2 : d.hw + gap / 2 + 0.2);
          return { x: p.x + p.nx * m, z: p.z + p.nz * m, y: far && Math.abs(far.y - p.y) < 1.5 ? (p.y + far.y) / 2 : p.y, nx: -p.nx * side, nz: -p.nz * side };
        };
        if (!run) { run = [post(a)]; run.both = run.deck = true; run.joined = [true, true]; }
        run.push(post(b));
      }
      end();
    }
  }
  return runs;
}

function* draw(ctx, runs) {
  const { THREE } = ctx, fine = ctx.quality === 'cinematic';
  const steel = (name, color) => Object.assign(fine
    ? new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide, vertexColors: true })
    : new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, vertexColors: true }), { name });
  const beam = steel('guard-rail', '#a4acb3'), post = steel('guard-rail-post', '#6f7475');
  const tiles = new Map(), solid = [], above = [];
  const tile = (x, z) => {
    const k = `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;
    if (!tiles.has(k)) tiles.set(k, { beams: { pos: [], nor: [], col: [], index: [] }, posts: { pos: [], nor: [], col: [], index: [] } });
    return tiles.get(k);
  };
  let metres = 0, n = 0;
  for (const run of runs) {
    // A free end dips into the ground over the last stretch.
    const low = (i) => (!run.joined[0] && i === 0) || (!run.joined[1] && i === run.length - 1) ? 0.72 : 0;
    for (let i = 0; i < run.length; i++) {
      const a = run[i], b = run[i + 1];
      if (!low(i)) pole(tile(a.x, a.z).posts, a);
      if (!b) break;
      const { beams } = tile(a.x, a.z), len = Math.hypot(b.x - a.x, b.z - a.z);
      ribbon(beams, a, b, low(i), low(i + 1), 1);
      if (run.both) ribbon(beams, a, b, low(i), low(i + 1), -1);
      (run.deck ? above : solid).push({ x: a.x, z: a.z, y: a.y, bx: b.x - a.x, bz: b.z - a.z });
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
      g.setIndex(soup.index);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat);
      m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = fine && soup === beams;
      m.userData.maxDist = reach;
      group.add(m);
    }
    yield;
  }
  ctx.scene.add(group);
  const parts = ({ bx, bz }) => [[0, 0, bx, bz, 0.1]];
  ctx.posts.push({ kind: 'rail', items: solid, shade: [], parts }, { kind: 'barrier', items: above, shade: [], parts, onDeck: true });
  ctx.stats.guardRailMetres = Math.round(metres);
}

/** One length of beam on the side `s` of the posts (1 towards the road). */
function ribbon({ pos, nor, col, index }, a, b, lowA, lowB, s) {
  const plate = 0.8 + 0.2 * hash01(Math.round(a.x * 7 + a.z * 13)); // no two plates have weathered alike
  // Counter-clockwise seen from the road, whichever side that is on.
  const flip = ((b.x - a.x) * a.nz - (b.z - a.z) * a.nx) * s > 0;
  for (let k = 0; k < BEAM.length - 1; k++) { // every fold has its own shade, so that the groove shows
    const v = pos.length / 3, [o0, y0] = BEAM[k], [o1, y1] = BEAM[k + 1], l = Math.hypot(o1 - o0, y1 - y0), side = ((y1 - y0) / l) * s, up = -(o1 - o0) / l;
    for (const [p, low] of [[a, lowA], [b, lowB]]) for (const j of [k, k + 1]) {
      const out = s * (0.06 + BEAM[j][0]), c = 255 * plate * DIRT[j];
      pos.push(p.x + p.nx * out, p.y + BEAM[j][1] - low, p.z + p.nz * out);
      nor.push(p.nx * side, up, p.nz * side);
      col.push(c, c, c * 0.985);
    }
    if (flip) index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); else index.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
  }
}

/** A post: a box without top or bottom. */
function pole({ pos, nor, col, index }, { x, y, z, nx, nz }) {
  const w = 0.05;
  for (const [ux, uz] of [[nx, nz], [-nz, nx], [-nx, -nz], [nz, -nx]]) {
    const v = pos.length / 3, tx = -uz, tz = ux;
    for (const [s, h] of [[1, -0.2], [-1, -0.2], [-1, 0.72], [1, 0.72]]) { pos.push(x + (ux + tx * s) * w, y + h, z + (uz + tz * s) * w); nor.push(ux, 0, uz); const c = h > 0 ? 235 : 120; col.push(c, c * 0.97, c * 0.92); }
    index.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
}
