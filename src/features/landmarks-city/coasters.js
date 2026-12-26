// The roller coasters of the amusement park: a wooden one, one that falls straight into a tunnel, one down the hill, one that is shot up it, and a small one for
// children; and the log flume round the garden on the hill, which is built like them: a trough for a track, boats for trains. Where
// their tracks run and how high comes from the city's survey, through public/data/coasters.json; how fast the trains go and how the track banks is worked out from that (pipeline/coasters.py). The colours of tracks and
// supports are read off the city's aerial photo of 2025. Guesses: the pieces of track that the survey lacks, where the supports stand, the trains' colours and shapes. No real names, no logos.
import { paint } from '../../core/landmark-kit.js';
import { Grid } from '../../core/spatial.js';
import { distSqToSegment, flatToXZArray, pointInRing } from '../../core/geo.js';
import { parkOpen } from './wheel-people.js';
import { hash } from '../../landmarks/falling-water.js';
import { buildCar } from './coaster-cars.js';
import { addFlumeBridge } from './flume-bridge.js';

const flat = (hex) => paint(hex, 0);
const PIT = flat('#15171a'), KERB = flat('#8d8b84'), STEEL = flat('#8f9290');
const TIMBER = flat('#b3a084'), BOARD = flat('#cbb393'), RAILING = flat('#a08d72');
/** `gauge`: m from the middle to a rail; `rail`: how thick; `spine`: [half its width, half its height, how far below the rails, sides], of the flume only for where its supports end; `tie`: m between two; `every`: m between two
 * supports; `trough`: half the width of the water, its depth, and how high the sides rise above it; `cars`, `gap`: how many in a train, and m from one to the next; `stop`: s in the
 * station, less than a round divided by the trains, so that the next one finds it empty. */
const RIDES = {
  wood: { track: TIMBER, tie: 0.9, cars: 5, gap: 3.1, trains: 2, stop: 40 },
  dive: { track: flat('#d8b47c'), post: flat('#a6bfca'), gauge: 0.72, rail: 0.085, spine: [0.3, 0.42, 0.95, 4], tie: 1.15, every: 13, thick: 0.45, cars: 3, gap: 2.1, trains: 3, stop: 20 },
  hill: { track: flat('#d9dbd8'), post: flat('#d4d7d4'), gauge: 0.5, rail: 0.065, spine: [0.17, 0.17, 0.5, 6], tie: 0.95, every: 9, thick: 0.2, cars: 11, gap: 1.75, trains: 3, stop: 30 },
  launch: { track: flat('#7b8c7f'), post: flat('#dde1d3'), gauge: 0.55, rail: 0.075, spine: [0.2, 0.2, 0.85, 6], tie: 1.05, every: 10, thick: 0.3, cars: 5, gap: 2.7, trains: 3, stop: 24 },
  small: { track: flat('#b8453d'), post: flat('#9fc3cf'), gauge: 0.42, rail: 0.055, spine: [0.13, 0.13, 0.34, 6], tie: 0.9, every: 6, thick: 0.14, cars: 9, gap: 1.75, trains: 1, stop: 25 },
  flume: { track: flat('#4fb9bb'), post: flat('#8d9a98'), trough: [0.8, 0.42, 0.3], spine: [0.88, 0.24, 0.3, 4], tie: 2.4, every: 6.5, thick: 0.24, cars: 1, gap: 3.4, trains: 8, stop: 18 },
};
const [WATER, RUSH, FOAM] = ['#3fb0b4', '#86cbcd', '#e2f0ef'].map((hex) => paint(hex, 'smooth')), BELT = flat('#2d3a3b'); // the flume's: still water, water that rushes, foam, and the belts that lift the boats
const PITS = [[1621.4, 1544, 5.6, 14], [1621.2, 1512.5, 5.6, 14]]; // x, z, width, length: where the track that falls goes under the ground and comes out again
const STATIONS = [[1755, 1541]]; // the house of the wooden one
const PARK = [1350, 1820, 1200, 1690]; // x from, to, z from, to
const SEE_TIES = 220, SEE_FINE = 420, SEE_TRAINS = 600; // m
const WIDE = { footway: 1.7, pedestrian: 2.6, steps: 1.7, service: 2.2, cycleway: 2 }; // m: half of a path, with room for the elbows
const ROLL = 0.8; // m/s: a waiting train on its way to the platform
const CLEAR = 1.7, TALL = 2.6; // m to either side of a train's middle, and the height of the space it needs, round 1 m above the track

/** The track as a ring: at(s) puts the place and the three directions into `out`. */
function trackOf(list) {
  const STRIDE = 7, n = list.length / STRIDE, wrap = (i) => ((i % n) + n) % n;
  const get = (i, k) => list[wrap(i) * STRIDE + k] / (k === 6 ? 10 : 100), mix = (i, t, k) => get(i, k) * (1 - t) + get(i + 1, k) * t;
  const spots = Array.from({ length: n }, (_, i) => [get(i, 0), get(i, 2), -get(i, 1)]);
  const lengths = spots.map((a, i) => { const b = spots[(i + 1) % n]; return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); });
  const step = lengths.reduce((a, b) => a + b, 0) / n;
  const at = (s, out) => {
    const f = s / step, i = Math.floor(f), t = f - i, { pos, up, way } = out;
    const p = [-1, 0, 1, 2].map((k) => spots[wrap(i + k)]);
    const curve = (k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t ** 3);
    const slope = (k) => 0.5 * (p[2][k] - p[0][k] + 2 * (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t + 3 * (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t);
    pos.set(curve(0), curve(1), curve(2));
    way.set(slope(0), slope(1), slope(2)).normalize();
    up.set(mix(i, t, 3), mix(i, t, 5), -mix(i, t, 4));
    up.addScaledVector(way, -up.dot(way)).normalize();
    out.right.crossVectors(way, up);
    return out;
  };
  const speed = (s) => { const f = s / step, i = Math.floor(f); return mix(i, f - i, 6); };
  return { length: step * n, at, speed };
}
const spot = (THREE) => ({ pos: new THREE.Vector3(), up: new THREE.Vector3(), way: new THREE.Vector3(), right: new THREE.Vector3() });
/** `m`: puts a thing whose -z is forward on the track at `f`; `back`: a vector to work with. */
const standAt = (m, f, back) => m.makeBasis(f.right, f.up, back.copy(f.way).negate()).setPosition(f.pos);

/** Where to cut the track: often in bends, seldom where it runs straight. */
function cuts(THREE, track) {
  const out = [], ds = 0.5, slack = 0.1;
  let last = null, from = 0;
  for (let s = 0; s < track.length - ds / 2; s += ds) {
    const now = track.at(s, spot(THREE));
    if (last && Math.max(now.way.angleTo(last.way), now.up.angleTo(last.up)) < slack && s - from < 8) continue;
    out.push(Object.assign(now, { s })); last = now; from = s;
  }
  return out;
}

/** A bar along the whole track. `ring`: its corners [to the right, up], counter-clockwise; round ones shade smoothly across their sides, all along the track. */
function sweep(p, frames, ring, hex, round) {
  const n = frames.length, m = ring.length, pos = [], nor = [], index = [], across = [];
  const mid = [0, 1].map((k) => ring.reduce((a, v) => a + v[k], 0) / m);
  ring.forEach(([a, b], k) => { // [corner, normal] of both edges of every side
    const [c, d] = ring[(k + 1) % m];
    across.push(...(round ? [[a, b, a - mid[0], b - mid[1]], [c, d, c - mid[0], d - mid[1]]] : [[a, b, d - b, a - c], [c, d, d - b, a - c]]));
  });
  for (const { pos: o, right, up } of frames) for (const [a, b, u, v] of across) {
    pos.push(o.x + right.x * a + up.x * b, o.y + right.y * a + up.y * b, o.z + right.z * a + up.z * b);
    const l = Math.hypot(u, v);
    nor.push((right.x * u + up.x * v) / l, (right.y * u + up.y * v) / l, (right.z * u + up.z * v) / l);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 2 * m; k += 2) {
    const j = (i + 1) % n, a = i * 2 * m + k, b = a + 1, d = j * 2 * m + k, c = d + 1;
    index.push(a, c, b, a, d, c);
  }
  p.put({ pos: Float32Array.from(pos), nor: Float32Array.from(nor), index: Uint32Array.from(index) }, hex, null, false);
}
const oval = (x, y, a, b, sides) => Array.from({ length: sides }, (_, i) => { const w = ((i + 0.5) / sides) * Math.PI * 2; return [x + Math.cos(w) * a, y + Math.sin(w) * b]; });
const bar = (x, y, w, h) => [[x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2], [x + w / 2, y - h / 2]];

/** `p`: what gives the track its shape and its shadow; `fine`: thin things, seen only from nearby. */
function rails(p, fine, frames, name) {
  const { gauge, rail, spine, track, trough } = RIDES[name];
  if (trough) {
    const [w, deep, side] = trough, o = w + 0.08;
    sweep(p, frames, [[o, -deep - 0.08], [o, side], [w, side], [w, -deep], [-w, -deep], [-w, side], [-o, side], [-o, -deep - 0.08]], track);
    return;
  }
  if (name === 'wood') {
    for (const s of [-1, 1]) {
      sweep(p, frames, bar(s * 0.6, -0.2, 0.3, 0.36), track); // layers of planks
      sweep(fine, frames, bar(s * 0.56, 0, 0.11, 0.04), STEEL); // the steel the wheels run on
      sweep(p, frames, bar(s * 1.25, -0.36, 0.42, 0.05), BOARD); // to walk on
      for (const y of [0.25, 0.68]) sweep(fine, frames, bar(s * 1.5, y, 0.05, 0.1), RAILING);
    }
    return;
  }
  for (const s of [-1, 1]) sweep(fine, frames, oval(s * gauge, 0, rail, rail, 5), track, true);
  sweep(p, frames, spine[3] === 4 ? bar(0, -spine[2], spine[0] * 2, spine[1] * 2) : oval(0, -spine[2], spine[0], spine[1], spine[3]), track, spine[3] !== 4);
}

/** The water in the trough, the belts where it climbs, with steps beside them. */
function flow(p, track, frames, [w]) {
  frames.forEach((a, i) => {
    const b = frames[(i + 1) % frames.length], fast = track.speed((a.s + (b.s > a.s ? b.s : track.length)) / 2) > 5, climbs = a.way.y > 0.1;
    const at = ({ pos: o, right }, x, y) => [o.x + right.x * x, o.y + y, o.z + right.z * x], top = (from, to, y, hex) => p.tris([...at(a, from, y), ...at(a, to, y), ...at(b, to, y), ...at(a, from, y), ...at(b, to, y), ...at(b, from, y)], hex);
    if (!climbs) {
      top(-w, w, 0, fast ? RUSH : WATER);
      const long = a.pos.distanceTo(b.pos), n = fast ? Math.ceil(long * 9) : 0; // streaks of foam, pointed at both ends
      const on = (d, x) => { const f = Math.min(1, Math.max(0, d / long)), u = at(a, x, 0.02), v = at(b, x, 0.02); return u.map((c, k) => c + (v[k] - c) * f); };
      for (let k = 0; k < n; k++) {
        const d = hash(i + 1, k + 1) * long, x = (hash(k + 1, i + 7) * 2 - 1) * (w - 0.08), half = 0.4 + hash(k + 3, i + 2) * 0.9, wide = 0.025 + hash(i + 5, k + 4) * 0.05;
        const [back, right, ahead, left] = [on(d - half, x), on(d, x + wide), on(d + half, x), on(d, x - wide)];
        p.tris([...back, ...right, ...ahead, ...back, ...ahead, ...left], FOAM);
      }
      return;
    }
    top(-w, w, 0, BELT);
    top(w + 0.1, w + 0.75, 0.05, BOARD); // to walk on
    const rail = [at(a, w + 0.72, 1), at(b, w + 0.72, 1)];
    p.limb(...rail, 0.03, 0.03, STEEL, 4); p.limb(at(a, w + 0.72, -0.1), rail[0], 0.03, 0.03, STEEL, 4);
  });
}

function buildTie(p, name) {
  const { gauge, spine, track, trough } = RIDES[name];
  if (trough) { // ribs that hold it together
    const [w, deep, side] = trough, y = -deep - 0.12;
    p.box(2 * w + 0.36, 0.1, 0.1, track, 0, y, 0);
    for (const s of [-1, 1]) p.box(0.09, deep + side + 0.12, 0.1, track, s * (w + 0.13), (side + y) / 2, 0);
    return;
  }
  if (name === 'wood') {
    p.box(3, 0.12, 0.16, BOARD, 0, -0.44, 0);
    for (const s of [-1, 1]) p.box(0.07, 1.1, 0.07, RAILING, s * 1.47, 0.12, 0);
    return;
  }
  if (name !== 'launch') p.box(gauge * 2, 0.09, 0.1, track, 0, -0.02, 0);
  for (const s of [-1, 1]) p.limb([s * gauge, 0, 0], [s * spine[0] * 0.6, -spine[2] + spine[1] * 0.6, 0], 0.045, 0.06, track, 4);
}

/** `sites`: what createSites() returned. Gives back what the test looks at: the tracks with the feet of their supports, the trains, how high the roofs are. */
export async function addCoasters(ctx, { kit, mat, group, solid }) {
  const { THREE } = ctx, [data, { buildings }, { water }, { segments }] = await Promise.all(['coasters', 'buildings', 'water', 'roads'].map((name) => ctx.load(name)));
  const rides = Object.entries(data).map(([name, list]) => ({ name, look: RIDES[name], track: trackOf(list) }));
  const inPark = (x, z) => x > PARK[0] && x < PARK[1] && z > PARK[2] && z < PARK[3];
  for (const b of buildings) if (STATIONS.some(([x, z]) => Math.abs(b.r[0][0] / 10 - x) < 60 && Math.abs(b.r[0][1] / 10 + z) < 60 && pointInRing(x, z, flatToXZArray(b.r[0])))) b.rs = 'flat'; // no chimney among the timber
  const houses = buildings.filter((b) => inPark(b.r[0][0] / 10, -b.r[0][1] / 10) && b.h > 26).map((b) => [flatToXZArray(b.r[0]), b.h / 10]);
  const roofAt = (x, z) => Math.max(0, ...houses.filter(([r]) => pointInRing(x, z, r)).map(([, h]) => h)); // m above the ground
  // On the map the flume is a stream on the ground: here it is a trough on posts.
  const flume = rides.find(({ look }) => look.trough)?.track, bed = new Grid(4), here = spot(THREE);
  if (flume) for (let s = 0; s < flume.length; s++) { const { x, z } = flume.at(s, here).pos; bed.insert([x, z], x, z, x, z); }
  const inBed = (x, z) => bed.near(x, z, 3).some(([u, v]) => Math.hypot(u - x, v - z) < 3);
  for (let i = water.length - 1; i >= 0; i--) if (water[i].l && flatToXZArray(water[i].l).every((x, k, l) => k % 2 || inBed(x, l[k + 1]))) water.splice(i, 1);
  const canal = water.filter((w) => w.r).map((w) => flatToXZArray(w.r[0])).filter((r) => r.some((x, i) => i % 2 === 0 && inPark(x, r[i + 1])));

  // Where trains pass: nothing may stand there.
  const passing = new Grid(4);
  for (const { track } of rides) for (let s = 0; s < track.length; s += 1) { const { pos, up } = track.at(s, here), x = pos.x + up.x, y = pos.y + up.y, z = pos.z + up.z; passing.insert([x, y, z], x, z, x, z); }
  const free = (x, y, z, room = CLEAR) => { for (const [u, v, w] of passing.near(x, z, room)) if ((u - x) ** 2 + (w - z) ** 2 < room * room && Math.abs(v - y) < TALL / 2) return false; return true; };
  const between = (a, b, room) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); for (let i = 0; i <= n; i++) if (!free(...a.map((v, k) => v + ((b[k] - v) * i) / n), room)) return false; return true; };
  const paths = new Grid(10); // the layer itself: ctx.nearestRoad knows the streets only later
  for (const { t, c, w, p } of segments) if (t === 'road' || t === 'rail' || t === undefined) {
    for (let i = 2, half = WIDE[c] ?? (w ? w / 20 : 3); i < p.length; i += 2) {
      const a = p[i - 2] / 10, b = -p[i - 1] / 10, u = p[i] / 10, v = -p[i + 1] / 10;
      if (Math.max(a, u) > PARK[0] && Math.min(a, u) < PARK[1] && Math.max(b, v) > PARK[2] && Math.min(b, v) < PARK[3]) paths.insert([a, b, u, v, half], Math.min(a, u) - half, Math.min(b, v) - half, Math.max(a, u) + half, Math.max(b, v) + half);
    }
  }
  const onStreet = (x, z) => paths.at(x, z).some(([a, b, u, v, half]) => distSqToSegment(x, z, a, b, u, v) < half * half);
  const ground = (x, z) => !onStreet(x, z) && !roofAt(x, z) && !canal.some((r) => pointInRing(x, z, r));

  const trains = [];
  for (const ride of rides) {
    const { name, look, track } = ride, frames = cuts(THREE, track), p = kit.parts(), fine = kit.parts();
    rails(p, fine, frames, name);
    if (look.trough) {
      flow(p, track, frames, look.trough);
      const wood = kit.parts();
      ride.bridge = addFlumeBridge(ctx, wood, track, here);
      const deck = new THREE.Mesh(wood.merge(), mat);
      deck.name = 'flume-bridge'; deck.castShadow = deck.receiveShadow = true;
      group.add(deck);
    }
    if (name === 'wood') group.add(boxes(THREE, kit, mat, lattice(ctx, track, { between, onStreet, solid })));
    else ride.feet = supports(ctx, p, track, look, { between, ground, roofAt, solid });
    if (name === 'dive') for (const [x, z, w, l] of PITS) { // the tunnel's mouths: a kerb round something dark
      const y = Math.max(...[-l / 2, 0, l / 2].map((d) => ctx.heightAt(x, z + d))), low = Math.min(...[-l / 2, 0, l / 2].map((d) => ctx.heightAt(x, z + d))) - 0.5;
      p.block(x - w / 2, x + w / 2, low, y + 0.06, z - l / 2, z + l / 2, PIT);
      for (const s of [-1, 1]) { p.block(x + s * (w / 2) - 0.15, x + s * (w / 2) + 0.15, low, y + 1.1, z - l / 2, z + l / 2, KERB); p.block(x - w / 2 - 0.15, x + w / 2 + 0.15, low, y + 1.1, z + s * (l / 2) - 0.15, z + s * (l / 2) + 0.15, KERB); }
      ctx.addCollider(Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [x + a * (w / 2 + 0.15), z + b * (l / 2 + 0.15)])), 'landmark');
    }
    const line = new THREE.Mesh(p.merge(), mat);
    line.name = `coaster-${name}`; line.castShadow = line.receiveShadow = true;
    const thin = new THREE.Mesh(fine.merge(), mat);
    thin.name = `coaster-rails-${name}`; thin.receiveShadow = true;
    line.add(thin); // one model: what is only seen close up hangs under the ride
    group.add(line);

    const tie = kit.parts(); buildTie(tie, name);
    const count = Math.round(track.length / look.tie), ties = new THREE.InstancedMesh(tie.merge(), mat, count), m = new THREE.Matrix4(), back = new THREE.Vector3();
    for (let i = 0; i < count; i++) { ties.setMatrixAt(i, standAt(m, track.at((i / count) * track.length, here), back)); }
    ties.name = `coaster-ties-${name}`; ties.receiveShadow = true; ties.computeBoundingSphere();
    line.add(ties);
    const { center, radius } = ties.boundingSphere;
    ctx.onUpdate(() => { const far = ctx.camera.position.distanceTo(center) - radius; ties.visible = far < SEE_TIES; thin.visible = far < SEE_FINE; });
    trains.push(runTrains(ctx, kit, mat, group, ride));
    clearTrees(ctx, track, here);
    fence(ctx, track, here, onStreet, ride.bridge);
  }
  ctx.stats.coasters = Object.fromEntries(rides.map(({ name, track }) => [name, Math.round(track.length)]));
  return { rides, trains, roofAt };
}

/** No tree grows into a track that runs lower than a tree is high. */
function clearTrees(ctx, track, here) {
  let line = [];
  const end = () => { if (line.length > 1) (ctx.treeWalls ??= []).push({ r: [[...line, ...line.slice(1, -1).reverse()].flatMap(([x, z]) => [x * 10, -z * 10])], h: 150 }); line = []; };
  for (let s = 0; s < track.length; s += 4) {
    const { pos: { x, y, z } } = track.at(s, here), up = y - ctx.heightAt(x, z);
    if (up > -1 && up < 14) line.push([x, z]); else end();
  }
  end();
}

/** Where the track runs as low as a bike is high, nobody rides through it. A path gets a gap, or a `bridge` where there is one: right up to its railings. */
function fence(ctx, track, here, onStreet, bridge) {
  const LONG = 3, WIDTH = 1.1; // m
  const put = (s, long) => {
    const { pos: { x, y, z }, way } = track.at(s, here), up = y - ctx.heightAt(x, z), l = Math.hypot(way.x, way.z);
    if (up < -0.6 || up > 2 || l < 0.3 || (!bridge && onStreet(x, z))) return;
    const a = (way.x / l) * (long / 2), b = (way.z / l) * (long / 2), u = (-way.z / l) * WIDTH, v = (way.x / l) * WIDTH;
    if (bridge && [-1, 0, 1].some((i) => [-1, 0, 1].some((k) => bridge(x + a * i + u * k, z + b * i + v * k) !== undefined))) {
      if (long > 0.3) for (const by of [-long / 4, long / 4]) put(s + by, long / 2);
      return;
    }
    ctx.addCollider(Float64Array.of(x - a - u, z - b - v, x + a - u, z + b - v, x + a + u, z + b + v, x - a + u, z - b + v), 'landmark');
  };
  for (let s = 0; s < track.length; s += LONG) put(s, LONG);
}

/** Steel columns under a track: straight below it, and beside it with an arm where it leans too far or hangs. */
function supports(ctx, p, track, look, { between, ground, roofAt, solid }) {
  const { THREE } = ctx, f = spot(THREE), side = new THREE.Vector3(), feet = [];
  const tryAt = (s, turn) => {
    track.at(s, f);
    const q = f.pos.clone().addScaledVector(f.up, -look.spine[2]), leaning = f.up.y < 0.45;
    side.set(-f.up.x, 0, -f.up.z);
    if (side.length() < 0.3) side.set(-f.way.z, 0, f.way.x);
    side.normalize().multiplyScalar(turn);
    const off = !leaning ? 0 : f.up.y > -0.4 ? 1.5 : 2.9, x = q.x + side.x * off, z = q.z + side.z * off, roof = roofAt(x, z), y0 = ctx.heightAt(x, z) + roof, top = q.y - (leaning ? 0 : look.spine[1] * 0.7);
    if (top - y0 < (look.trough ? 0.15 : 1) || feet.some(([a, b]) => Math.hypot(a - x, b - z) < 4)) return true; // needs none, or another is near enough
    if ((!roof && !ground(x, z)) || !between([x, y0, z], [x, top - 0.5, z])) return false;
    feet.push([x, z]);
    const tall = top - y0, r = look.thick * (0.6 + Math.min(1, tall / 40) * 0.6);
    p.limb([x, y0 - 0.5, z], [x, top + (leaning ? r : 0), z], r, r * 0.85, look.post, 10);
    p.cyl(r * 1.7, r * 1.7, 0.3, 10, KERB, x, y0 + 0.1, z);
    if (leaning) p.limb([x, top, z], [q.x, q.y, q.z], r * 0.7, r * 0.6, look.post, 8);
    if (tall > 12) for (const way of [1, -1]) { // a leg that props it
      const out = tall * 0.24 * way, across = leaning ? side : { x: -f.way.z, z: f.way.x }, l = Math.hypot(across.x, across.z) || 1, a = x + (across.x / l) * out, b = z + (across.z / l) * out, foot = ctx.heightAt(a, b);
      if (!ground(a, b) || !between([a, foot, b], [x, top - 2, z], CLEAR + 0.3)) continue;
      p.limb([a, foot - 0.5, b], [x, top - 0.8, z], r * 0.75, r * 0.6, look.post, 8); p.cyl(r * 1.4, r * 1.4, 0.3, 10, KERB, a, foot + 0.1, b);
      solid(a, b, r + 0.1, 6);
      break;
    }
    if (!roof) solid(x, z, r + 0.1, 6);
    return true;
  };
  const tries = [0, 1.5, -1.5, 3, -3, 4.5, -4.5].flatMap((by) => [[by, 1], [by, -1]]);
  for (let s = 0; s < track.length; s += look.every) tries.some(([by, turn]) => tryAt(s + by, turn));
  return feet;
}

/** The timber under the wooden track, as [a, b, thickness] of every beam: posts in rows across it, tied to each other at the same heights everywhere. */
function lattice(ctx, track, { between, onStreet, solid }) {
  const { THREE } = ctx, f = spot(THREE), beams = [], ROW = 2.75, FLOOR = 2.9, count = Math.round(track.length / ROW), rows = [];
  const put = (a, b, thick) => { if (between(a, b, 1.55)) beams.push([a, b, thick]); };
  for (let i = 0; i < count; i++) {
    const { right, way } = track.at((i / count) * track.length, f), pos = f.pos.clone(), l = Math.hypot(way.x, way.z), across = [-way.z / l, way.x / l], lean = right.y / Math.hypot(right.x, right.z);
    const foot = ctx.heightAt(pos.x, pos.z), top = pos.y - 0.55, tall = top - foot;
    if (tall < 0.4 || onStreet(pos.x, pos.z)) { rows.push(null); continue; }
    const wide = tall > 9 ? 0.1 : 0; // high rows stand with their legs apart
    const at = (side, y) => { const o = side * (1.25 + (top - y) * wide); return [pos.x + across[0] * o, y + side * 1.25 * lean * Math.max(0, 1 - (top - y) / FLOOR), pos.z + across[1] * o]; };
    const levels = [];
    for (let y = Math.ceil((foot + 0.8) / FLOOR) * FLOOR; y < top - 0.9; y += FLOOR) levels.push(y);
    const cut = [foot - 0.4, ...levels, top];
    for (const side of [-1, 1]) for (let k = 1; k < cut.length; k++) put(at(side, cut[k - 1]), at(side, cut[k]), 0.24);
    if (wide) for (let k = 1; k < cut.length; k++) put([pos.x, cut[k - 1], pos.z], [pos.x, cut[k], pos.z], 0.2);
    levels.forEach((y) => put(at(-1.08, y), at(1.08, y), 0.17));
    put(at(-1.08, top), at(1.08, top), 0.24);
    for (let k = 1; k < cut.length; k++) { const s = (k + i) % 2 ? 1 : -1; put(at(s, cut[k - 1]), at(-s, cut[k]), 0.14); }
    if (tall < 2.2 + FLOOR || i % 2 === 0) { const [a, , b] = at(-1, foot), [c, , d] = at(1, foot); for (const [x, z] of [[a, b], [c, d]]) solid(x, z, 0.35, 4); }
    rows.push({ at, levels, top, foot });
  }
  rows.forEach((row, i) => { // along the track
    const next = rows[(i + 1) % count];
    if (!row || !next) return;
    for (const side of [-1, 1]) {
      row.levels.forEach((y, k) => {
        if (!next.levels.includes(y)) return;
        if (k % 2 === 0) put(row.at(side, y), next.at(side, y), 0.15);
        const above = y + FLOOR;
        if ((i + k) % 3 === 0 && row.levels.includes(above) && next.levels.includes(above)) put(row.at(side, y), next.at(side, above), 0.13);
      });
    }
  });
  return beams;
}

function boxes(THREE, kit, mat, beams) {
  const p = kit.parts(), m = new THREE.Matrix4(), a = new THREE.Vector3(), d = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const h = 0.5, sides = [[-h, h], [h, h], [h, -h], [-h, -h]]; // no ends: those are inside another beam or in the ground
  p.tris(sides.flatMap(([x, z], i) => { const [u, w] = sides[(i + 1) % 4]; return [x, -h, z, u, -h, w, u, h, w, x, -h, z, u, h, w, x, h, z]; }), TIMBER);
  const mesh = new THREE.InstancedMesh(p.merge(), mat, beams.length);
  beams.forEach(([from, to, thick], i) => {
    const l = d.set(...to).sub(a.set(...from)).length();
    a.addScaledVector(d, 0.5); turn.setFromUnitVectors(up, d.divideScalar(l));
    mesh.setMatrixAt(i, m.compose(a, turn, size.set(thick, l, thick)));
  });
  mesh.name = 'coaster-timber'; mesh.castShadow = mesh.receiveShadow = true; mesh.computeBoundingSphere();
  return mesh;
}

/** The trains go round while the park is open and leave at even times, if one stands at the platform; whichever comes in waits behind the others. */
function runTrains(ctx, kit, mat, group, { name, look, track }) {
  const { THREE } = ctx, p = kit.parts(), { cars, gap, trains, stop } = look, long = cars * gap;
  buildCar(p, name);
  const mesh = new THREE.InstancedMesh(p.merge(), mat, trains * cars);
  mesh.name = `coaster-train-${name}`; mesh.castShadow = true; mesh.frustumCulled = false; // the cars move, so its bounds would be out of date
  // When a train is where: about every metre of the way, and the wait at its end.
  const metres = track.length, steps = Math.round(metres), step = metres / steps, times = new Float64Array(steps + 1);
  for (let i = 1; i <= steps; i++) times[i] = times[i - 1] + step / Math.max(0.8, track.speed((i - 0.5) * step));
  const round = times[steps] + stop;
  const where = (t) => { // m along the track, t seconds after a train has left
    if (t >= times[steps]) return metres;
    let a = 0, b = steps;
    while (b - a > 1) { const k = (a + b) >> 1; if (times[k] <= t) a = k; else b = k; }
    return (a + (t - times[a]) / (times[b] - times[a])) * step;
  };
  const f = spot(THREE), m = new THREE.Matrix4(), back = new THREE.Vector3(), middle = new THREE.Vector3();
  track.at(track.length / 2, f); middle.copy(f.pos);
  track.at(0, f); middle.lerp(f.pos, 0.5);
  const place = (i, s) => {
    for (let k = 0; k < cars; k++) { mesh.setMatrixAt(i * cars + k, standAt(m, track.at(s - k * gap + track.length, f), back)); }
  };
  const open = () => !ctx.sky || parkOpen(ctx.sky), apart = long + 1.5; // m from the front of one that waits to the next one's
  const out = Array.from({ length: trains }, (_, i) => (i * round) / trains), rest = []; // s since a train has left; m along the track where one waits
  const row = []; // the trains that wait, the first at the platform
  let since = 0, last = 0; // s since a train has left, and which
  if (!open()) for (let i = 0; i < trains; i++) { rest[i] = metres - i * apart; row.push(i); }
  for (let i = 0; i < trains; i++) place(i, rest[i] ?? where(out[i]));
  const update = (dt) => {
    since += dt;
    if (row.length && open() && since >= round / trains && rest[row[0]] === metres) { out[last = row.shift()] = -dt; since = 0; }
    const free = Math.min(metres, metres + where(out[last]) - apart); // behind the one that is just leaving
    row.forEach((i, k) => place(i, rest[i] = Math.max(rest[i], Math.min(k ? rest[row[k - 1]] - apart : free, rest[i] + ROLL * dt))));
    for (let i = 0; i < trains; i++) if (!row.includes(i)) {
      const at = where(out[i] += dt), end = row.length ? rest[row.at(-1)] - apart : free;
      if (at >= end) { rest[i] = end; row.push(i); }
      place(i, Math.min(at, end));
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  ctx.onUpdate((dt) => {
    mesh.visible = ctx.camera.position.distanceTo(middle) < SEE_TRAINS;
    if (mesh.visible) update(dt);
  });
  group.add(mesh);
  return { round, mesh };
}
