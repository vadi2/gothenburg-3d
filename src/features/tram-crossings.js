// Where a footpath crosses tram tracks on their own ground (T10): a yellow line of ribbed slabs before the first rail, with dark
// bollards that carry a yellow tram sign, and next to a stop faded yellow bars across all the tracks (docs/reference/trams-and-tracks.md, "Crossings").
// In a street the zebra does that job, and on squares people cross anywhere. Built after `ready`, a few ms at a time.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flatToXZArray, distSqToSegment, pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { roadWidth } from '../core/road-width.js';
import { outsideTunnel } from '../core/tram-tunnels.js';
import { surface } from '../bike/ground.js';
import { pointAt } from './tram-platforms.js';

const OFF = 2.3;                        // m from the middle of the track to the middle of the line: a tram is 1.33 m wide on each side
const DEEP = 0.35, JOINT = 0.012;       // m, one slab, and the gap to the next
const HIGH = 0.9, THICK = 0.05;         // m, a bollard; its radius
const MIDDLE = 1.9;                     // m, the shortest line with a bollard in the middle: bikes and prams still pass
const TOGETHER = 7;                     // m between tracks that are crossed in one go
const SQUARE_ON = 0.6;                  // sine of the smallest angle between path and track that counts as crossing it
const WALK = new Set(['footway', 'path', 'pedestrian']);
const SQUARE = new Set(['pedestrian', 'plaza']); // as in track-beds.js
const BAR = 0.7, PITCH = 1, PAST = 1.5;  // m: a bar, from one bar to the next, how far they go on past the middle of the outer track
const AT_STOP = 45;                     // m from a stop within which a crossing has bars
const TILE = 200, LINE_REACH = 260, POST_REACH = 150; // m
const YELLOW = '#e2ae1c', FADED = '#d9bd72', DARK = '#2c2c29'; // the city names a "super yellow" slab, and NCS 8502-Y for the bollards

export default {
  name: 'tram-crossings',
  order: 47, // after the platforms
  init(ctx) {
    let work = null, done = false;
    ctx.postsComing.add('tram-crossings');
    ctx.onUpdate(() => {
      if (done) return;
      try {
        let step;
        ctx.spare(() => { step = (work ??= build(ctx)).next(); return step.done || step.value; }); // true: it waits for others
        done = step?.done ?? false;
        if (done) work = null;
      } catch (err) {
        done = true;
        console.error('[feature tram-crossings]', err);
        window.__game?.errors.push(`tram-crossings: ${err.message}`);
      }
      if (done) ctx.postsComing.delete('tram-crossings');
    });
  },
};

function* build(ctx) {
  const { THREE } = ctx;
  let data = null, lost = null;
  Promise.all([ctx.load('roads'), ctx.load('landuse')]).then((d) => { data = d; }, (err) => { lost = err; });
  // Bollards keep off everything else, and the line lies on paving that has to be there.
  while (!data || !ctx.trackBedAt || !ctx.platformAt || ctx.postsIndexed === false) {
    if (lost) throw lost;
    if ((!ctx.trackBedAt && !ctx.trackBedsComing) || (!ctx.platformAt && !ctx.postsComing.has('tram-platforms'))) return; // without them no crossings
    yield true;
  }
  const [{ segments }, { landuse }] = data;

  const tracks = new Grid(20), streets = new Grid(20), cycles = new Grid(20), walks = new Grid(20), squares = new Grid(60), paths = [];
  const lay = (grid, s, r, p = flatToXZArray(s.p)) => {
    for (let i = 0; i < p.length - 2; i += 2) {
      const [ax, az, bx, bz] = [p[i], p[i + 1], p[i + 2], p[i + 3]];
      grid.insert({ ax, az, bx, bz, r }, Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
  };
  let n = 0;
  for (const s of segments) {
    if (++n % 400 === 0) yield;
    if (s.tu || s.br) continue;
    if (s.t === 'rail') { if (s.c === 'tram') for (const p of outsideTunnel(flatToXZArray(s.p))) lay(tracks, s, OFF - 0.3, p); }
    else if (s.t === 'road' && WALK.has(s.c)) { paths.push(s); lay(walks, s, roadWidth(s) / 2); }
    else if (s.t === 'road' && s.c === 'cycleway') lay(cycles, s, roadWidth(s) / 2 + 0.3);
    else if (s.t === 'road' && s.c !== 'steps') lay(streets, s, roadWidth(s) / 2 + 0.3);
  }
  for (const a of landuse) if (SQUARE.has(a.c)) { const ring = flatToXZArray(a.r[0]), b = ringBounds(ring); squares.insert({ ring }, b.minx, b.minz, b.maxx, b.maxz); }
  yield;
  const within = (grid, x, z) => { for (const { ax, az, bx, bz, r } of grid.at(x, z)) if (distSqToSegment(x, z, ax, az, bx, bz) < r * r) return true; return false; };
  const elsewhere = (x, z) => within(streets, x, z) || [...squares.at(x, z)].some(({ ring }) => pointInRing(x, z, ring));

  const stops = (ctx.trams?.network.edges ?? []).flatMap((e) => e.stops.map(({ s }) => pointAt(e, Math.max(0, s - 16)))); // the middle of a tram that stands there
  const lines = [], posts = [], bars = [];
  for (const s of paths) {
    const p = flatToXZArray(s.p), width = Math.min(roadWidth(s), 6), hits = []; // the tracks it crosses on their own ground
    for (let i = 0, d = 0; i < p.length - 2; i += 2) {
      const [x, z] = [p[i], p[i + 1]], dx = p[i + 2] - x, dz = p[i + 3] - z, l = Math.hypot(dx, dz);
      if (l < 0.01) continue;
      const seen = new Set(tracks.near(x + dx / 2, z + dz / 2, l / 2));
      for (const { ax, az, bx, bz } of seen) {
        const ex = bx - ax, ez = bz - az, turn = dx * ez - dz * ex, m = Math.hypot(ex, ez);
        if (Math.abs(turn) < SQUARE_ON * l * m) continue;
        const t = ((ax - x) * ez - (az - z) * ex) / turn, u = ((ax - x) * dz - (az - z) * dx) / turn;
        if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
        const hx = x + dx * t, hz = z + dz * t;
        if (!elsewhere(hx, hz)) hits.push({ at: d + t * l, x: hx, z: hz, ux: dx / l, uz: dz / l, tx: ex / m, tz: ez / m, sine: Math.abs(turn) / l / m });
      }
      d += l;
    }
    if (!hits.length) continue;
    hits.sort((a, b) => a.at - b.at);
    for (let i = 0, first = 0; i < hits.length; i++) {
      const h = hits[i];
      if (!(h.at - hits[i - 1]?.at < TOGETHER)) first = i;
      if (first === i) mark(h, -1, width, p);
      if (hits[i + 1]?.at - h.at < TOGETHER) continue;
      mark(h, 1, width, p);
      if (stops.some(({ x, z }) => Math.hypot(x - h.x, z - h.z) < AT_STOP)) zebra(hits[first], h, width, p);
    }
    yield;
  }

  /** A line across the path before (-1) or after (1) the crossing h, parallel to the rails. */
  function mark(h, side, width, p) {
    const off = side * OFF / h.sine, [x, z] = along(p, h.at + off), half = (width / 2 - 0.12) / h.sine;
    const at = (o) => [x + h.tx * o, z + h.tz * o], ends = [-half, half];
    // Not in the next track, a street, on a platform or where the path has ended.
    if ([...ends, 0].some((o) => { const [a, b] = at(o); return within(tracks, a, b) || elsewhere(a, b) || ctx.platformAt(a, b) || ctx.blockedAt(a, b); })) return;
    if (within(cycles, x, z) || !within(walks, x, z) || !within(walks, ...along(p, h.at + off + side * 0.5))) return;
    if (lines.some((l) => Math.hypot(l.x - x, l.z - z) < Math.max(l.half, half) + 0.3)) return; // two paths side by side: one line
    lines.push({ x, z, half, tx: h.tx, tz: h.tz });
    for (const o of [...ends, ...(2 * half > MIDDLE ? [0] : [])]) {
      const [a, b] = at(o);
      if (within(cycles, a, b) || ctx.postAt?.(a, b, 0.3, 1, 0.01) || ctx.postAt?.(a, b, 0.3, -1, -0.01)) continue;
      posts.push({ x: a, z: b, rot: Math.atan2(h.ux * side, h.uz * side) });
    }
  }
  /** Yellow bars parallel to the rails, from the first track that is crossed to the last. */
  function zebra(a, b, width, p) {
    const from = a.at - PAST / a.sine, to = b.at + PAST / b.sine, step = PITCH / b.sine, n = Math.round((to - from) / step), half = (width / 2 - 0.12) / b.sine;
    for (let i = 0; i < n; i++) {
      const [x, z] = along(p, from + (i + 0.5) * (to - from) / n);
      if (elsewhere(x, z) || ctx.platformAt(x, z) || bars.some((o) => Math.hypot(o.x - x, o.z - z) < BAR)) continue;
      bars.push({ x, z, half, tx: b.tx, tz: b.tz });
    }
  }
  if (!lines.length && !bars.length) return;

  const top = (x, z) => { const y = ctx.heightAt(x, z); return y + surface(ctx, x, y, z); };
  const group = new THREE.Group();
  group.name = 'tram-crossings';
  const tiles = new Map();
  const strips = [...lines.map((l) => [l, DEEP, JOINT, YELLOW]), ...bars.map((l) => [l, BAR, 0, FADED])];
  for (const [l, deep, joint, colour] of strips) {
    const key = Math.floor(l.x / TILE) + ',' + Math.floor(l.z / TILE);
    if (!tiles.has(key)) tiles.set(key, []);
    tiles.get(key).push(slabs(THREE, l, top, deep, joint, colour));
    yield;
  }
  const slab = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'concrete');
  slab.name = 'crossing-line';
  for (const parts of tiles.values()) {
    const paint = new THREE.Mesh(mergeGeometries(parts), slab);
    paint.receiveShadow = true;
    paint.userData.maxDist = LINE_REACH;
    group.add(paint);
  }
  const post = new THREE.InstancedMesh(bollard(THREE), new THREE.MeshLambertMaterial({ vertexColors: true }), posts.length), m = new THREE.Matrix4();
  for (let i = 0; i < posts.length; i++) {
    const { x, z, rot } = posts[i];
    post.setMatrixAt(i, m.makeRotationY(rot).setPosition(x, top(x, z), z));
    if (i % 50 === 49) yield;
  }
  post.castShadow = true;
  post.userData.maxDist = POST_REACH;
  group.add(post);
  ctx.prepare(group, true);
  ctx.scene.add(group);
  ctx.posts.push({ kind: 'bollard', items: posts, parts: [[0, 0, 0, 0, THICK]] });
  ctx.stats.tramCrossings = { lines: lines.length, bars: bars.length, bollards: posts.length };
}

/** The place d metres along the path p; past its ends straight on. */
function along(p, d) {
  for (let i = 0; ; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz);
    if (d <= l || i >= p.length - 4) return [p[i] + dx * d / (l || 1), p[i + 1] + dz * d / (l || 1)];
    d -= l;
  }
}

/** The slabs of one line, or the paint of one bar, in pieces that each follow the paving below. */
function slabs(THREE, { x, z, half, tx, tz }, top, deep, joint, colour) {
  const n = Math.max(1, Math.round(2 * half / DEEP)), wide = 2 * half / n, pos = [], idx = [];
  const column = (o) => { for (const w of [-deep / 2, deep / 2]) { const a = x + tx * o - tz * w, b = z + tz * o + tx * w; pos.push(a, top(a, b) + 0.012, b); } };
  for (let i = 0; i < n; i++) {
    const from = -half + i * wide;
    if (joint || !i) column(from); // paint goes on where the last piece ended
    column(from + wide - joint);
    const v = pos.length / 3 - 4;
    idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const { r, g: green, b } = new THREE.Color(colour);
  g.setAttribute('color', new THREE.Float32BufferAttribute(pos.map((_, i) => [r, green, b][i % 3]), 3));
  g.setIndex(idx);
  return g;
}

/** A dark post with a domed top and a yellow band; on it, to both sides, the front of a tram. */
function bollard(THREE) {
  const parts = [], add = (g, colour) => {
    const c = new THREE.Color(colour);
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c.toArray()).flat(), 3));
    parts.push(g);
  };
  add(new THREE.CylinderGeometry(THICK, THICK, HIGH - 0.02, 12, 1, true).translate(0, (HIGH - 0.02) / 2, 0), DARK);
  add(new THREE.ConeGeometry(THICK, 0.02, 12, 1, true).translate(0, HIGH - 0.01, 0), DARK);
  add(new THREE.CylinderGeometry(THICK + 0.002, THICK + 0.002, 0.15, 12, 1, true).translate(0, 0.76, 0), '#f0c020');
  for (const s of [1, -1]) {
    const face = (w, h, y, z, colour) => add(new THREE.PlaneGeometry(w, h).rotateY(s > 0 ? 0 : Math.PI).translate(0, y, s * (THICK + z)), colour);
    face(0.044, 0.075, 0.757, 0.004, '#111111');
    face(0.032, 0.026, 0.772, 0.006, '#f0c020'); // its window
    face(0.05, 0.005, 0.82, 0.004, '#111111');   // the wire
  }
  return mergeGeometries(parts);
}
