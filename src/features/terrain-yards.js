// What stands about on industrial land and building sites: rows of containers, stacks of pallets and paving stones, cable
// drums, concrete pipes, skips, barriers and heaps of sand. Where such land is comes from the map; what stands there is
// invented, but always in the same places; on the depots of yards/goods-rows.js and in the yards of yards/brunnsbo-works.js it is what the aerial photo shows. Each yard is laid out along its longest side, with lanes left to drive in.
// Everything is placed once, a little per frame. Each kind is one instanced mesh that holds what is near the camera; from farther away and from the air a few faces stand for each of them (`distant`).
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { boardLook, grain, BARE } from '../core/board-look.js';
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing, ringBounds, distSqToSegment } from '../core/geo.js';
import { byPlanks } from '../bridges/plank-shore.js';
import { onSlipway } from '../bridges/slipway.js';
import { groundNoise } from './terrain.js';
import { indexGreen } from './terrain-tree-beds.js';
import { layersOf } from '../core/spare-time.js';
import { DEPOTS } from '../yards/goods-rows.js';
import { far, YARD } from '../yards/far.js';
import { near } from '../yards/near.js';
import { GOODS as BRUNNSBO_GOODS, PAINTS, WORKS as BRUNNSBO_WORKS } from '../yards/brunnsbo-works.js';
import { GOODS as KROKSLATT_GOODS, WORKS as KROKSLATT_WORKS } from '../yards/krokslatt-yards.js';
import { GOODS as OLD_RIVER_GOODS, WORKS as OLD_RIVER_WORKS } from '../yards/old-river-yards.js';
import { FERRY_GOODS, FERRY_WORKS } from '../yards/majorna-ferry.js';
import { GOODS as FREIGHT_GOODS, WORKS as FREIGHT_WORKS } from '../yards/majorna-freight.js';
import { GOODS as RAILWAY_GOODS, WORKS as RAILWAY_WORKS } from '../yards/railway-works.js';
import { GOODS as NORTH_RAILWAY_GOODS, WORKS as NORTH_RAILWAY_WORKS } from '../yards/railway-works-north.js';
import { GOODS as LAST_GOODS, WORKS as LAST_WORKS } from '../yards/slatta-damm-last-yards.js';
import { GOODS as SLATTA_GOODS, WORKS as SLATTA_WORKS } from '../yards/slatta-damm-works-yard.js';
import { GOODS as STATION_GOODS, WORKS as STATION_WORKS } from '../yards/station-pits.js';
import { GOODS as TUVE_GOODS, WORKS as TUVE_WORKS } from '../yards/tuve-works-yard.js';
import { GOODS as RINGON_GOODS, WORKS as RINGON_WORKS } from '../yards/ringon-works.js';
import { GOODS as RINGON_YARD_GOODS, WORKS as RINGON_YARD_WORKS } from '../yards/ringon-yards.js';
import { GOODS as OLD_IRON_GOODS, WORKS as OLD_IRON_WORKS } from '../yards/steel-yards.js';
import { GOODS as QUAY_GOODS, WORKS as QUAY_WORKS } from '../yards/ringon-quays.js';
import { STORE_GOODS, STORE_WORKS } from '../yards/rail-store.js';
import { WORKS as GULLBERG_WORKS } from '../yards/gullberg-concrete.js';
import { SANDARNA_GOODS, SANDARNA_WORKS } from '../yards/sandarna-yards.js';
import { GOODS as TUVEVAGEN_GOODS, WORKS as TUVEVAGEN_WORKS } from '../yards/tuvevagen-works-yard.js';

// A new place is a file in yards/near/, not a name here: yards/near.js.
const GOODS = [...BRUNNSBO_GOODS, ...SANDARNA_GOODS, ...FERRY_GOODS, ...FREIGHT_GOODS, ...SLATTA_GOODS, ...LAST_GOODS, ...TUVE_GOODS, ...TUVEVAGEN_GOODS, ...RAILWAY_GOODS, ...NORTH_RAILWAY_GOODS, ...OLD_RIVER_GOODS, ...KROKSLATT_GOODS, ...RINGON_GOODS, ...RINGON_YARD_GOODS, ...OLD_IRON_GOODS, ...QUAY_GOODS, ...STATION_GOODS, ...STORE_GOODS, ...near('GOODS')], WORKS = [...STORE_WORKS, ...STATION_WORKS, ...BRUNNSBO_WORKS, ...SANDARNA_WORKS, FERRY_WORKS, ...FREIGHT_WORKS, ...SLATTA_WORKS, ...LAST_WORKS, ...TUVE_WORKS, ...TUVEVAGEN_WORKS, ...RAILWAY_WORKS, ...NORTH_RAILWAY_WORKS, ...OLD_RIVER_WORKS, ...KROKSLATT_WORKS, ...RINGON_WORKS, ...RINGON_YARD_WORKS, ...OLD_IRON_WORKS, ...QUAY_WORKS, ...GULLBERG_WORKS, ...near('WORKS')]; // where a photo says what stands there
const LEVELS = { standard: { large: 230, small: 100 }, cinematic: { large: 420, small: 190 } }; // m to which they are drawn
const ROOM = 220;       // at most this many of each kind, or its own `room`
const STEP = 6;         // m the camera may move before the nearest are chosen again
const MAX_ABOVE = 90;   // m above the ground from which only the few faces of `distant` are drawn
const CELL = 19;        // m; one group in each square of this size, less than 15 m wide
const HOUSE_CLEAR = 4;  // m from a wall: people have to get in and out
const CLEAR = 7;        // m from the middle of a street or path that stays free, more for wide streets
const RAIL_CLEAR = 4.5; // m from the middle of a track

// hx, hz: half width and half length; h: height. wall: solid for the camera, too.
export const KINDS = {
  container: { hx: 1.22, hz: 3.03, h: 2.59, large: true, wall: true, room: 300 },
  hut: { hx: 1.25, hz: 3.4, h: 2.75, large: true, wall: true },
  skip: { hx: 0.95, hz: 1.9, h: 1.35, large: true, wall: true, room: 300 },
  heap: { hx: 2.7, hz: 2.7, h: 1.8, large: true },
  pallets: { hx: 0.4, hz: 0.6, h: 0.9 },
  stones: { hx: 0.45, hz: 0.6, h: 1, room: 300 }, // the yard for stone in far/hokalla.js has more: the farthest stay plain boxes
  drum: { hx: 0.45, hz: 0.8, h: 1.6 },
  pipes: { hx: 1.05, hz: 1.25, h: 1.3 },
  barrier: { hx: 0.3, hz: 1, h: 0.8 },
  timber: { hx: 0.55, hz: 2.4, h: 1.1, large: true, wall: true, room: 300 }, // a pack of planks, only where a place is given
};
// Groups: share of the squares on industrial land, on building sites and on a quay with goods, how many side by side, rows, distances between them
const GROUPS = [
  { kind: 'container', share: [0.24, 0.05, 0.7], n: [1, 5], rows: 1, dx: 2.62, dz: 0 },
  { kind: 'hut', share: [0.02, 0.09], n: [1, 4], rows: 1, dx: 2.56, dz: 0 },
  { kind: 'pallets', share: [0.12, 0.08], n: [2, 6], rows: 2, dx: 1.05, dz: 1.5 },
  { kind: 'stones', share: [0.04, 0.12], n: [2, 5], rows: 2, dx: 1.25, dz: 1.6 },
  { kind: 'drum', share: [0.05, 0.05], n: [1, 4], rows: 1, dx: 1.3, dz: 0 },
  { kind: 'pipes', share: [0.03, 0.08], n: [1, 2], rows: 1, dx: 2.7, dz: 0 },
  { kind: 'skip', share: [0.06, 0.08], n: [1, 2], rows: 1, dx: 2.5, dz: 0 },
  { kind: 'heap', share: [0.03, 0.12], n: [1, 2], rows: 1, dx: 5, dz: 0 },
  { kind: 'barrier', share: [0.05, 0.08], n: [1, 1], rows: 4, dx: 0, dz: 2.06 },
];
// Linear colours. Old paint: faded and dull.
const PAINT = [[0.135, 0.05, 0.036], [0.15, 0.062, 0.045], [0.05, 0.085, 0.135], [0.065, 0.1, 0.13], [0.065, 0.105, 0.085], [0.25, 0.25, 0.24], [0.2, 0.125, 0.06], [0.095, 0.036, 0.034]];
const TINTS = {
  container: PAINT,
  hut: [[0.5, 0.5, 0.47], [0.42, 0.42, 0.4], [0.4, 0.36, 0.27], [0.28, 0.32, 0.33]],
  skip: [[0.22, 0.13, 0.045], [0.055, 0.09, 0.125], [0.14, 0.05, 0.038], [0.07, 0.1, 0.075]],
  heap: [[0.36, 0.27, 0.17], [0.22, 0.21, 0.2], [0.11, 0.08, 0.055]], // sand, gravel, soil
};

const OWN = 2; // as red: this corner is not painted, and its colour is (green, green, blue)

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'terrain-yards',
  order: 97,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain) return;
    const reach = LEVELS[ctx.quality] ?? LEVELS.standard;
    const materials = { large: goods(THREE, reach.large), small: boardLook(ctx, goods(THREE, reach.small)), afar: goods(THREE, 1e6) }; // afar: never sinks into the ground
    const meshes = {}, model = models(THREE), shadow = shadowOf(THREE, reach.small, camera.position);
    for (const kind in KINDS) {
      const mesh = meshes[kind] = new THREE.InstancedMesh(model[kind], materials[KINDS[kind].large ? 'large' : 'small'], KINDS[kind].room ?? ROOM);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * mesh.instanceMatrix.count), 3);
      for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
      Object.assign(mesh, { name: `yard-${kind}`, count: 0, visible: false, frustumCulled: false, castShadow: true, receiveShadow: true });
      mesh.userData.noTile = true;
      if (!KINDS[kind].large) mesh.customDepthMaterial = shadow; // the large ones have a stand-in farther away, with the same shadow
      scene.add(mesh);
    }
    ctx.sky?.onChange?.((sky) => { for (const k in materials) materials[k].color.setScalar(sky.rain ? 0.75 : 1); });

    let job = null, placed = null, due = [], listed = 0;
    const at = new THREE.Vector2(Infinity, 0), m = new THREE.Matrix4(), up = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    const lean = new THREE.Quaternion(), spin = new THREE.Quaternion(), pos = new THREE.Vector3(), size = new THREE.Vector3(), n = [0, 1, 0];
    function placeOf(t, h) { // worked out once, when first seen
      if (t.y !== undefined) return new Float32Array(m.compose(pos.set(t.x, t.y, t.z), spin.setFromAxisAngle(Y, t.rot), size.set(t.wide, t.tall, t.long)).elements);
      terrain.normalAt(t.x, t.z, n, 0);
      lean.setFromUnitVectors(Y, up.set(...n)).multiply(spin.setFromAxisAngle(Y, t.rot));
      pos.set(t.x, ctx.heightAt(t.x, t.z) - 0.02, t.z).addScaledVector(up, t.level * h * t.tall);
      return new Float32Array(m.compose(pos, lean, size.set(t.wide, t.tall, t.long)).elements);
    }
    function fill(mesh, kind, items) {
      const places = mesh.instanceMatrix.array, tints = mesh.instanceColor.array;
      items.forEach((t, i) => { places.set(t.place ??= placeOf(t, KINDS[kind].h), 16 * i); tints.set(t.tint, 3 * i); });
    }
    function show(kind, x, z) {
      const mesh = meshes[kind], near = [], far = (KINDS[kind].large ? reach.large : reach.small) + STEP;
      for (const t of placed[kind].near(x, z, far)) { const d = Math.hypot(t.x - x, t.z - z); if (d < far) near.push([d, t]); }
      const room = mesh.instanceMatrix.count;
      if (near.length > room) near.sort((a, b) => a[0] - b[0]).length = room;
      fill(mesh, kind, near.map(([, t]) => t));
      mesh.count = near.length;
      mesh.visible = near.length > 0;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }

    ctx.onUpdate((dt) => {
      if (!ctx.trees) return; // planted during the first seconds
      if (!placed) {
        // After the parked cars and motorcycles, or a barrier and a car end up on one spot, depending on who was faster. And after far-yards.js, which always ends the wait: with [] if it fails.
        const there = !ctx.carsComing && !ctx.motorcyclesComing && ctx.farContainers !== null && ctx.boatsOnLand !== null; // and after the boats on land, boat-yards.js
        if (!job && (!there || ctx.postsIndexed === false || listed < 2)) { listed = there ? listed + 1 : 0; return; } // posts.js sees the cars one frame later
        job ??= place(ctx);
        let step;
        if (!ctx.spare(() => (step = job.next()).done)) return;
        job = null;
        placed = {};
        const stands = terrain.yards = step.value ?? Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, []])); // what stands where; nothing if it broke: others wait for it
        for (const kind in KINDS) { placed[kind] = new Grid(32); ctx.stats[`yard_${kind}`] = stands[kind].length; }
        for (const [kind, geometry] of Object.entries(distant(THREE))) { // still by itself, core/perf.js draws what is in view of it
          const items = stands[kind].filter((t) => !t.boxed);
          if (!items.length) continue;
          const mesh = new THREE.InstancedMesh(geometry, materials.afar, items.length);
          mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * items.length), 3);
          fill(mesh, kind, items);
          mesh.name = `yard-${kind}-far`;
          mesh.castShadow = mesh.receiveShadow = true;
          scene.add(mesh);
        }
        for (const kind in KINDS) {
          const items = stands[kind], { hx, hz, wall } = KINDS[kind], sides = (t) => [hx * t.wide, hz * t.long];
          for (const t of items) placed[kind].insert(t, t.x, t.z, t.x, t.z);
          const ground = items.filter((t) => !t.level);
          if (wall) for (const t of ground) { const [X, Z] = sides(t); ctx.addCollider(Float64Array.from([[-X, -Z], [X, -Z], [X, Z], [-X, Z]].flatMap(([a, b]) => spot(t, a, b))), kind); }
          const long = Math.max(0, hz - hx), shade = kind === 'heap' ? [] : ground.map((t) => { const [X, Z] = sides(t); return { x: t.x, z: t.z, w: X - (wall ? 0.05 : 0.25), l: Z - (wall ? 0.05 : 0.3), turn: t.rot, dark: 0.7 }; });
          ctx.posts.push({ kind, items: wall ? [] : ground, parts: [[0, -long, 0, long, Math.min(hx, hz) * (kind === 'heap' ? 0.85 : 1)]], shade });
        }
      }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { for (const k in meshes) meshes[k].visible = false; at.x = Infinity; due = []; return; }
      if (due.length) { for (const kind of due.splice(0, 2)) show(kind, x, z); return; } // a few kinds per frame
      if (Math.hypot(x - at.x, z - at.y) < STEP) return;
      at.set(x, z);
      due = Object.keys(KINDS);
    });
  },
};

/** A place in the item's own metres, as [x, z] in the world. */
const spot = ({ x, z, rot }, a, b) => [x + a * Math.cos(rot) + b * Math.sin(rot), z - a * Math.sin(rot) + b * Math.cos(rot)];

/** The quay with goods, see PORT in pipeline/inner_yards.py. */
const isPort = (e) => e.c === 'asphalt' && e.yard === 3;

/** Industrial land and building sites where none of this stands on the aerial photo of 2025, in m, x and z. */
const EMPTY = [
  [-916, -260, -878, -289, -745, -262, -790, -172, -842, -172, -912, -205, -918, -222], // the quay by Hugo Hammars kaj
  [838, -1222, 905, -1262, 937, -1270, 1008, -1152, 1008, -1140, 884, -1069, 838, -1150], // Gullbergsvass: a car park, a knoll and bare gravel
  [1040, -1035, 1180, -1082, 1325, -1112, 1304, -1045, 1100, -865, 1040, -950], // the old goods yard
  [120, -665, 170, -665, 200, -600, 186, -575, 148, -548, 125, -630], // the car park east of Lilla Bommen
  [844, 1123, 872, 1106, 896, 1108, 894, 1180, 868, 1166], // the blasted rock behind the art museum
  [-795, -2300, -770, -2370, -690, -2395, -655, -2392, -595, -2325, -595, -2225, -800, -2225], // the bus depot on Deltavägen, traffic/inner-depots.js
  [735, -1690, 772, -1705, 795, -1625, 760, -1612, 738, -1650], // the car park of gravel on Ringön, the same
  [48, -1434, 124, -1457, 140, -1404, 120, -1380, 105, -1378, 98, -1390], // the car park behind the halls on Ringön, pipeline/inner_car_parks.py
  [-3025, 142, -2932, 69, -2910, 84, -2910, 140, -2954, 180, -3025, 180], // the rough ground at the end of Säterigatan, far/sannegarden-courts.js
];

const APART = 2.5; // m between the points that must be free: no car fits between two of them

/** Lays out every yard; pauses often. */
function* place(ctx) {
  const { terrain } = ctx, out = Object.fromEntries(Object.keys(KINDS).map((k) => [k, []]));
  const data = yield* layersOf(ctx, ['landuse', 'roads']);
  const yards = data.landuse.landuse.filter((e) => e.c === 'industrial' || e.c === 'construction' || e.c === 'brownfield' || isPort(e));
  const onGreen = indexGreen(data.landuse.landuse);
  yield;
  const rails = new Grid(16), trees = new Grid(8), groups = new Grid(32);
  for (const s of data.roads.segments) {
    if (s.t !== 'rail') continue;
    const p = flatToXZArray(s.p);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = [p[i], p[i + 1], p[i + 2], p[i + 3]], r = RAIL_CLEAR;
      rails.insert([ax, az, bx, bz], Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
  }
  yield;
  let count = 0;
  for (const t of ctx.trees.list) { trees.insert(t, t.x - 1.5, t.z - 1.5, t.x + 1.5, t.z + 1.5); if (!(++count % 1000)) yield; }

  /** seen: on the photo it stands there, so it may be as close to a street as it is, and the photo tells what the ground is. */
  const free = (x, z, rings, seen) => {
    if ((!seen && EMPTY.some((r) => pointInRing(x, z, r))) || !pointInRing(x, z, rings[0]) || rings.slice(1).some((r) => pointInRing(x, z, r))) return false;
    if (ctx.blockedAt(x, z) || (!seen && terrain.pavedAt(x, z) < 0.6) || onGreen(x, z) || byPlanks(x, z, 2) || onSlipway(x, z)) return false;
    const road = ctx.nearestRoad(x, z, 16);
    const half = (road?.seg.width || 0) / 2;
    if (road && road.dist < (seen ? half + 0.8 : Math.max(CLEAR, half + 3))) return false;
    for (const [ax, az, bx, bz] of rails.at(x, z)) if (distSqToSegment(x, z, ax, az, bx, bz) < RAIL_CLEAR ** 2) return false;
    for (const t of trees.at(x, z)) if (Math.hypot(t.x - x, t.z - z) < 1.5) return false;
    return !ctx.postAt?.(x, z, 0.5);
  };
  const n = [0, 1, 0];
  /** Level ground, room for all of it, and room to stand beside it. */
  const fits = (t, { hx, hz }, rings, seen = false) => {
    const clear = seen ? 1 : HOUSE_CLEAR;
    terrain.normalAt(t.x, t.z, n, 0);
    if (n[1] < 0.997) return false;
    for (let i = 0; i < 12; i++) if (ctx.blockedAt(...spot(t, (hx + clear) * Math.cos(i * 0.5236), (hz + clear) * Math.sin(i * 0.5236)))) return false;
    const X = hx + 0.5, Z = hz + 0.5, nx = Math.max(2, Math.ceil(2 * X / APART)), nz = Math.max(2, Math.ceil(2 * Z / APART));
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (!free(...spot(t, (2 * i / nx - 1) * X, (2 * j / nz - 1) * Z), rings, seen)) return false;
    // The corner of a parked car does fit between two of those points, and postAt knows cars without their corners: round the outline closer together, and wider.
    const steps = Math.ceil((2 * Math.max(hx, hz)) / 0.6);
    for (let i = 0; i <= steps; i++) { const u = 2 * i / steps - 1; for (const [a, b] of [[u * hx, hz], [u * hx, -hz], [hx, u * hz], [-hx, u * hz]]) if (ctx.postAt?.(...spot(t, a, b), 0.8)) return false; }
    return true;
  };

  const worn = (tint, luck) => tint.map((v) => v * (0.8 + 0.4 * luck));
  for (const { ring, rows } of DEPOTS) for (const [kind, way, gap, paint, ...line] of rows) {
    yield;
    const [ax, az, bx, bz] = line, k = KINDS[kind], long = Math.hypot(bx - ax, bz - az), last = Math.floor(long / gap);
    const rot = Math.atan2(bx - ax, bz - az) + (way === 'side' ? Math.PI / 2 : 0);
    for (let i = 0; i <= last; i++) {
      const h = (q) => hash(Math.round(ax) + i * 7, Math.round(az), q), stack = kind === 'pallets' || kind === 'stones';
      if (stack && h(5) < 0.2) continue; // a gap
      const s = i * gap / long, off = (h(6) - 0.5) * (stack ? 0.8 : k.wall ? 0.3 : 0), ux = (bx - ax) / long, uz = (bz - az) / long; // nobody stacks along a string
      const t = { x: ax + (bx - ax) * s - uz * off, z: az + (bz - az) * s + ux * off, rot: rot + (h(8) - 0.5) * (k.wall ? 0.05 : 0.2) + (h(9) < 0.5 ? Math.PI : 0), level: 0, wide: 1, long: 1, tall: k.wall || kind === 'barrier' || kind === 'pipes' ? 1 : 0.75 + 0.45 * h(10) };
      if (!fits(t, k, [ring], true)) continue;
      const set = TINTS[kind];
      t.tint = worn(set ? paint ?? set[Math.floor(h(11) * set.length)] : [1, 1, 1], h(12));
      out[kind].push(t);
    }
  }
  for (const [kind, rot, paints, high, scale, ...places] of GOODS) for (const [i, [x, z]] of places.entries()) {
    const h = (q) => hash(x * 10, z * 10, q), [wide, tall, long] = scale ?? [1, 1, 1];
    for (let level = 0; level < high && (!level || h(20 + level) < 0.65); level++) {
      const paint = paints ? PAINTS[paints[(i + level) % paints.length]] : [1, 1, 1], worn = 0.8 + 0.4 * h(40 + level);
      out[kind].push({ x, z, rot: rot + (h(30 + level) - 0.5) * 0.02 + (h(50) < 0.5 ? Math.PI : 0), level, wide, tall, long, tint: paint.map((v) => v * worn) });
    }
  }
  if (terrain.drawnAt) for (const [kind, x, z, turn, colour, long, wide] of far('GOODS')) { // none beyond the map without its ground
    const { hx, hz } = KINDS[kind];
    out[kind].push({ x, z, y: terrain.drawnAt(x, z) + YARD, rot: (turn * Math.PI) / 180 + Math.PI / 2, level: 0, wide: wide ? wide / (2 * hx) : 1, tall: 1, long: long ? long / (2 * hz) : 1, tint: new ctx.THREE.Color(colour).toArray() });
  }
  // Those of far-yards.js: upright, at the height given there. They are solid already, so level 1: only level 0 gets a collider and a shade on the ground
  for (const { kind = 'container', x, z, y, rot, wide, tall, long, colour } of ctx.farContainers ?? []) {
    const model = KINDS[kind], turned = hash(x * 10, z * 10, 1) < 0.5 ? Math.PI : 0;
    out[kind].push({ x, z, y, rot: rot + turned, level: 1, boxed: true, wide: wide / (2 * model.hx), tall: tall / model.h, long: long / (2 * model.hz), tint: new ctx.THREE.Color(colour).toArray() });
  }
  yield;

  for (const yard of yards) {
    const rings = yard.r.map((r) => flatToXZArray(r)), ring = rings[0], b = ringBounds(ring), site = isPort(yard) ? 2 : yard.c === 'construction' ? 1 : 0;
    let long = 0, rot = 0;
    for (let i = 0; i < ring.length; i += 2) {
      const dx = ring[(i + 2) % ring.length] - ring[i], dz = ring[(i + 3) % ring.length] - ring[i + 1], l = Math.hypot(dx, dz);
      if (l > long) { long = l; rot = Math.atan2(dx, dz); }
    }
    const mid = { x: (b.minx + b.maxx) / 2, z: (b.minz + b.maxz) / 2, rot }, half = Math.ceil(Math.hypot(b.maxx - b.minx, b.maxz - b.minz) / 2 / CELL);
    for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) {
      const [cx, cz] = spot(mid, i * CELL, j * CELL), ix = Math.round(cx), iz = Math.round(cz);
      if (!pointInRing(cx, cz, ring) || [...groups.near(cx, cz, CELL * 0.8)].some((g) => Math.hypot(g[0] - cx, g[1] - cz) < CELL * 0.8) || WORKS.some((r) => pointInRing(cx, cz, r)) || DEPOTS.some((d) => pointInRing(cx, cz, d.ring))) continue; // two areas may overlap
      groups.insert([cx, cz], cx, cz, cx, cz);
      let luck = hash(ix, iz, 1);
      const group = GROUPS.find((g) => (luck -= g.share[site] ?? 0) < 0);
      if (!group) continue;
      yield;
      const { kind, dx, dz } = group, k = KINDS[kind], wide = group.n[0] + Math.floor(hash(ix, iz, 2) * (group.n[1] - group.n[0] + 1));
      const turned = kind !== 'barrier' && hash(ix, iz, 3) < 0.35 ? Math.PI / 2 : 0, base = { x: cx, z: cz, rot: rot + turned };
      const stacks = kind === 'container' || kind === 'hut', same = Math.floor(hash(ix, iz, 4) * 8);
      let before = false;
      for (let r = 0; r < group.rows; r++) for (let c = 0; c < wide; c++) {
        const h = (q) => hash(ix * 7 + c, iz * 13 + r, q), loose = k.wall ? 0.12 : 0.3;
        if (!stacks && kind !== 'barrier' && h(5) < 0.2) continue; // a gap
        const [x, z] = spot(base, (c - (wide - 1) / 2) * dx + (dx > 2 ? 0 : (h(6) - 0.5) * 0.15), (r - (group.rows - 1) / 2) * dz + (h(7) - 0.5) * loose);
        const t = { x, z, rot: base.rot + (h(8) - 0.5) * (k.wall ? 0.02 : kind === 'barrier' ? 0.05 : 0.22) + (kind !== 'hut' && h(9) < 0.5 ? Math.PI : 0), level: 0, wide: 1, long: 1, tall: k.wall || kind === 'barrier' || kind === 'drum' || kind === 'pipes' ? 1 : 0.75 + 0.45 * h(10) };
        if (!fits(t, k, rings)) { before = false; continue; }
        const set = TINTS[kind], pick = (q) => set ? set[kind === 'hut' ? same % set.length : Math.floor(h(q) * set.length)] : [1, 1, 1]; // huts come from one hirer
        t.tint = worn(pick(11), h(12));
        out[kind].push(t);
        if (stacks && h(13) < (before ? 0.5 : 0.3)) out[kind].push({ ...t, level: 1, tint: worn(pick(14), h(15)) });
        before = true;
      }
    }
  }
  return out;
}

// ---------- Models: plain geometry with a colour per corner; the paint comes from the instance ----------

/** What both the models and what stands for them from afar are made with. */
const shaping = (THREE) => {
  /** Triangles or quads [a, b, c, (d)], each flat, anticlockwise seen from outside. */
  const faces = (list) => {
    const pos = [], nor = [], col = [], u = new THREE.Vector3(), v = new THREE.Vector3();
    for (const [k, ...p] of list) {
      u.set(p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]);
      v.set(p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]);
      u.cross(v).normalize();
      for (const i of p.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) { pos.push(...p[i]); nor.push(u.x, u.y, u.z); col.push(...(k.length ? k : [k, k, k])); }
    }
    const g = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries({ position: pos, normal: nor, color: col })) g.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
    return g;
  };
  const dye = (g, k) => {
    g = g.index ? g.toNonIndexed() : g;
    g.userData.uv = g.attributes.uv; // for the wood grain
    g.deleteAttribute('uv');
    const c = typeof k === 'number' ? [k, k, k] : k, a = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < a.length; i++) a[i] = c[i % 3];
    return g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  };
  return { faces, dye };
};

export function models(THREE) {
  const { faces, dye } = shaping(THREE);
  /** From corner to corner. */
  const box = (x0, y0, z0, x1, y1, z1, k = 1) => dye(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), k);
  const both = (fn) => [-1, 1].flatMap(fn);

  function container() {
    const X = 1.22, Z = 3.03, H = 2.59, list = [], parts = [], deep = 0.045, w = 0.28;
    // A corrugated wall from a to b (along its foot), pressed inwards along (nx, nz) by turns.
    const wall = (ax, az, bx, bz, nx, nz) => {
      const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, count = Math.round(l / w), s = l / count;
      let last = [0, 0];
      const to = (t, d) => {
        const P = ([q, e], y) => [ax + ux * q - nx * e, y, az + uz * q - nz * e], next = [t, d];
        const slope = d !== last[1];
        if (t > last[0]) list.push([slope ? 0.86 : d ? 0.88 : 1, P(last, 0.16), P(next, 0.16), P(next, H - 0.1), P(last, H - 0.1)]);
        last = next;
      };
      for (let i = 0; i < count; i++) { to((i + 0.33) * s, 0); to((i + 0.5) * s, deep); to((i + 0.83) * s, deep); to((i + 1) * s, 0); }
    };
    const x = X - 0.03, z = Z - 0.03;
    wall(x, z, x, -z, 1, 0); wall(-x, -z, -x, z, -1, 0); wall(x, -z, -x, -z, 0, -1);
    list.push([0.9, [-x, H - 0.03, z], [x, H - 0.03, z], [x, H - 0.03, -z], [-x, H - 0.03, -z]]);
    parts.push(faces(list), box(-0.05, 0.18, Z - 0.13, 0.05, H - 0.12, Z - 0.09, 0.15)); // dark behind the slit between the doors
    for (const a of [-1, 1]) {
      const A = (v) => a * v, span = (p, q) => [Math.min(A(p), A(q)), Math.max(A(p), A(q))], [x0, x1] = span(X - 0.12, X), [z0, z1] = span(Z - 0.12, Z);
      for (const b of [-1, 1]) { const [q0, q1] = [Math.min(b * Z, b * (Z - 0.15)), Math.max(b * Z, b * (Z - 0.15))]; parts.push(box(x0, 0, q0, x1, H, q1, 0.92)); }
      parts.push(box(x0, 0.03, -Z + 0.1, x1, 0.18, Z - 0.1, 0.85), box(x0, H - 0.12, -Z + 0.1, x1, H - 0.01, Z - 0.1, 0.92));
      parts.push(box(-X + 0.1, 0.03, z0, X - 0.1, 0.18, z1, 0.85), box(-X + 0.1, H - 0.12, z0, X - 0.1, H - 0.01, z1, 0.92));
      // One leaf of the doors, with two bars and their handles
      const [d0, d1] = span(0.015, X - 0.12);
      parts.push(box(d0, 0.18, Z - 0.1, d1, H - 0.12, Z - 0.05, 0.95));
      for (const h of [0.3, 1.0, 1.7]) parts.push(box(d0 + 0.08, 0.18 + h, Z - 0.05, d1 - 0.08, 0.26 + h, Z - 0.03, 0.85));
      for (const p of [0.25, 0.8]) parts.push(box(A(p) - 0.018, 0.1, Z - 0.03, A(p) + 0.018, H - 0.06, Z + 0.005, 1.25), box(A(p) - 0.03, 0.95, Z - 0.01, A(p) + 0.22, 0.99, Z + 0.02, 1.25));
    }
    return mergeGeometries(parts);
  }

  function hut() { // for the builders: flat panels, windows, a door at the front with a step
    const X = 1.25, Z = 3.4, H = 2.75, parts = [box(-X + 0.04, 0.15, -Z + 0.04, X - 0.04, H - 0.05, Z - 0.04, 1)], glass = [OWN, 0.07, 0.075], frame = 1.5;
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) parts.push(box(a * X - (a > 0 ? 0.1 : 0), 0, b * Z - (b > 0 ? 0.1 : 0), a * X + (a > 0 ? 0 : 0.1), H, b * Z + (b > 0 ? 0 : 0.1), 0.6));
      for (const [y0, y1] of [[0.05, 0.2], [H - 0.16, H]]) parts.push(box(a * X - 0.03, y0, -Z + 0.1, a * X + 0.005, y1, Z - 0.1, 0.6), box(-X + 0.1, y0, a * Z - 0.03, X - 0.1, y1, a * Z + 0.005, 0.6));
      for (let z = -2.7; z < 3; z += 0.6) parts.push(box(a * (X - 0.035) - 0.008, 0.2, z - 0.01, a * (X - 0.035) + 0.008, H - 0.16, z + 0.01, 0.7)); // joints
      for (const z of [-1.7, 1.5]) parts.push(box(a * (X - 0.03) - 0.02, 1.05, z - 0.6, a * (X - 0.03) + 0.02, 2.1, z + 0.6, frame), box(a * (X - 0.02) - 0.02, 1.1, z - 0.55, a * (X - 0.02) + 0.02, 2.05, z - 0.03, glass), box(a * (X - 0.02) - 0.02, 1.1, z + 0.03, a * (X - 0.02) + 0.02, 2.05, z + 0.55, glass));
    }
    const end = (x0, y0, x1, y1, z, k, t = 0.02) => parts.push(box(x0, y0, z - t, x1, y1, z + t, k));
    end(-0.75, 1.05, 0.75, 2.1, -Z + 0.03, frame); end(-0.7, 1.1, -0.03, 2.05, -Z + 0.02, glass); end(0.03, 1.1, 0.7, 2.05, -Z + 0.02, glass);
    end(-0.95, 0.18, 0, 2.2, Z - 0.03, 0.55); end(-0.9, 0.2, -0.05, 2.15, Z - 0.02, 0.8); end(-0.72, 1.35, -0.23, 1.95, Z - 0.015, glass); end(-0.16, 1.05, -0.08, 1.1, Z + 0.01, 0.2, 0.03);
    end(0.25, 1.05, 0.95, 2.1, Z - 0.03, frame); end(0.3, 1.1, 0.9, 2.05, Z - 0.02, glass);
    return mergeGeometries(parts);
  }

  function skip() { // open at the top, both ends slope
    const L = 1.9, l = 1.25, W = 0.95, w = 0.8, H = 1.35, t = 0.05, list = [];
    const shell = (d, out, k) => {
      const [a, b, c, e, y0] = [l - d, L - d, w - d, W - d, 0.1 + d];
      const f = [[-c, y0, -a], [c, y0, -a], [c, y0, a], [-c, y0, a]], g = [[-e, H, -b], [e, H, -b], [e, H, b], [-e, H, b]];
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; list.push(out ? [k, f[j], f[i], g[i], g[j]] : [k, f[i], f[j], g[j], g[i]]); }
      list.push(out ? [k, f[0], f[1], f[2], f[3]] : [k * 0.8, f[3], f[2], f[1], f[0]]);
    };
    shell(0, true, 1); shell(t, false, 0.5);
    const parts = [faces(list)];
    for (const a of [-1, 1]) {
      parts.push(box(a * W - 0.05, H - 0.08, -L, a * W + 0.05, H, L, 1.05), box(-W, H - 0.08, a * L - 0.05, W, H, a * L + 0.05, 1.05), box(-w, 0, a * 0.9 - 0.08, w, 0.12, a * 0.9 + 0.08, 0.6));
      for (const z of [-1.1, 0, 1.1]) parts.push(box(a * 0.87 - 0.06, 0.25, z - 0.05, a * 0.95 + 0.05, H - 0.05, z + 0.05, 0.92)); // ribs
    }
    // Rubble inside
    const fill = new THREE.PlaneGeometry(1.6, 3, 5, 9).rotateX(-Math.PI / 2), p = fill.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.92 + 0.3 * hash(i, 1, 21) - 0.12 * Math.abs(p.getZ(i)));
    const rubble = fill.toNonIndexed();
    rubble.computeVertexNormals();
    parts.push(dye(rubble, [OWN, 0.16, 0.12]));
    return mergeGeometries(parts);
  }

  function heap() {
    const R = 3.1, rings = [0, 0.12, 0.28, 0.46, 0.64, 0.82, 1], around = 26, P = (i, j) => {
      const a = (j % around) / around * 2 * Math.PI, r = rings[i], edge = 1 + 0.13 * Math.sin(2 * a + 1) + 0.07 * Math.sin(5 * a) + 0.04 * Math.sin(9 * a + 2);
      const y = 1.85 * (1 - r) ** 0.92 * (1 + (r && 0.1 * Math.sin(3 * a + 5 * r) + 0.06 * Math.sin(8 * a - 7 * r))) - (r === 1 ? 0.12 : 0) - 0.12 * Math.exp(-r * r * 60);
      return [Math.cos(a) * r * R * edge, y, Math.sin(a) * r * R * edge];
    };
    const pos = [], index = [];
    for (let i = 0; i < rings.length; i++) for (let j = 0; j < around; j++) pos.push(...P(i, j));
    for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < around; j++) {
      const a = i * around + j, b = i * around + (j + 1) % around, c = a + around, d = b + around;
      index.push(a, d, c); if (i) index.push(a, b, d);
    }
    const smooth = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setIndex(index);
    smooth.computeVertexNormals();
    return dye(smooth, 1);
  }

  const WOOD = [0.215, 0.17, 0.12], GREY_WOOD = [0.165, 0.15, 0.13], CONCRETE = [0.3, 0.295, 0.28];
  /** 80 x 120 cm: three runners with a deck of five boards. */
  const pallet = (y, k, dx = 0) => [-0.35, 0, 0.35].map((x) => box(x - 0.05 + dx, y, -0.6, x + 0.05 + dx, y + 0.1, 0.6, k.map((v) => v * 0.7)))
    .concat([-0.53, -0.265, 0, 0.265, 0.53].map((z, i) => box(-0.4 + dx, y + 0.1, z - 0.07, 0.4 + dx, y + 0.125 + 0.02, z + 0.07, k.map((v) => v * (0.88 + 0.06 * ((i * 3) % 5))))));

  function drum() { // on its rim, axle along x
    const parts = both((a) => [
      dye(new THREE.CylinderGeometry(0.8, 0.8, 0.07, 24).rotateZ(Math.PI / 2).translate(a * 0.4, 0.8, 0), WOOD),
      dye(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 10).rotateZ(Math.PI / 2).translate(a * 0.41, 0.8, 0), [0.03, 0.03, 0.03]),
      ...[0, 1, 2].map((i) => dye(new THREE.BoxGeometry(0.02, 1.5, 0.05).rotateX(i * Math.PI / 3).translate(a * 0.443, 0.8, 0), GREY_WOOD)),
    ]);
    for (let i = 0; i < 7; i++) parts.push(dye(new THREE.CylinderGeometry(0.6 + 0.025 * (i % 2), 0.6 + 0.025 * (i % 2), 0.107, 20, 1, true).rotateZ(Math.PI / 2).translate(-0.32 + i * 0.107, 0.8, 0), [0.02, 0.02, 0.022]));
    return mergeGeometries(parts);
  }

  function pipes() { // three below, two above
    const parts = [], R = 0.34, r = 0.27;
    for (const [x, y] of [[-0.7, R], [0, R], [0.7, R], [-0.35, R + 0.6], [0.35, R + 0.6]]) {
      parts.push(dye(new THREE.CylinderGeometry(R, R, 2.5, 18, 1, true).rotateX(Math.PI / 2).translate(x, y, 0), CONCRETE));
      const inside = new THREE.CylinderGeometry(r, r, 2.5, 14, 1, true).rotateX(Math.PI / 2).scale(-1, 1, 1).toNonIndexed(), n = inside.attributes.normal;
      for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
      parts.push(dye(inside.translate(x, y, 0), CONCRETE.map((v) => v * 0.35)));
      for (const a of [0, Math.PI]) parts.push(dye(new THREE.RingGeometry(r, R, 18).translate(0, 0, 1.25).rotateY(a).translate(x, y, 0), CONCRETE.map((v) => v * 1.1)));
    }
    return mergeGeometries(parts);
  }

  function barrier() { // the usual profile: a wide foot and a narrow top
    const side = [[0.3, 0], [0.3, 0.1], [0.14, 0.32], [0.09, 0.8]], ring = [...side, ...side.map(([x, y]) => [-x, y]).reverse()], list = [], Z = 1;
    for (let i = 0; i + 1 < ring.length; i++) { const [a, b] = [ring[i], ring[i + 1]]; list.push([CONCRETE, [a[0], a[1], Z], [a[0], a[1], -Z], [b[0], b[1], -Z], [b[0], b[1], Z]]); }
    for (let i = 0; i < 3; i++) for (const e of [1, -1]) {
      const [a, b] = [side[i], side[i + 1]], q = [[-a[0] * e, a[1], e * Z], [a[0] * e, a[1], e * Z], [b[0] * e, b[1], e * Z], [-b[0] * e, b[1], e * Z]];
      list.push([CONCRETE.map((v) => v * 0.9), ...q]);
    }
    return faces(list);
  }

  function timber() { // five layers on two bearers, the boards seen at the ends, a strap at either third
    const parts = [-1.5, 1.5].map((z) => box(-0.5, 0, z - 0.05, 0.5, 0.1, z + 0.05, 0.6));
    for (let y = 0; y < 5; y++) parts.push(box(-0.52 - 0.012 * (y % 2), 0.1 + 0.2 * y, -2.36 - 0.03 * hash(y, 1, 34), 0.52 + 0.012 * (y % 3), 0.285 + 0.2 * y, 2.36 + 0.03 * hash(y, 2, 34), 0.88 + 0.06 * ((y * 3) % 5)));
    for (const x of [-0.26, 0, 0.26]) parts.push(box(x - 0.008, 0.1, -2.395, x + 0.008, 1.08, 2.395, 0.35));
    for (const z of [-0.9, 0.9]) parts.push(box(-0.54, 0.09, z - 0.015, 0.55, 1.095, z + 0.015, 0.3));
    return mergeGeometries(parts);
  }

  const wooden = (parts, isWood) => grain(THREE, mergeGeometries(parts), parts.map((g) => [g]), (_, i) => (isWood(i) ? BARE : 0));
  const stones = [...pallet(0, WOOD)], onPallet = stones.length;
  for (let y = 0; y < 5; y++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
    const k = 0.8 + 0.3 * hash(i + 2 * j, y, 31), o = 0.012 * (hash(j, y + 9 * i, 32) - 0.5);
    stones.push(box(-0.4 + i * 0.4 + o, 0.15 + y * 0.165, -0.57 + j * 0.38 + o, -0.006 + i * 0.4 + o, 0.308 + y * 0.165, -0.196 + j * 0.38 + o, CONCRETE.map((v) => v * k)));
  }
  return {
    container: container(), hut: hut(), skip: skip(), heap: heap(), drum: drum(), pipes: pipes(), barrier: barrier(), timber: timber(), stones: wooden(stones, (i) => i < onPallet),
    pallets: wooden([0, 1, 2, 3, 4, 5].flatMap((i) => pallet(i * 0.147, i % 3 === 1 ? WOOD : GREY_WOOD, 0.03 * (hash(i, 0, 33) - 0.5))), () => true),
  };
}

/** What stands for each kind from afar: always drawn, and close by hidden inside the model. */
function distant(THREE) {
  const { faces, dye } = shaping(THREE);
  /** Shares of the width and length, and the height of its foot: behind the ribs and the slit between the doors, above the bearers. */
  const block = ({ hx, hz, h }, wide, long, y = 0) => {
    const g = new THREE.BoxGeometry(2 * hx * wide, h - 0.08 - y, 2 * hz * long).translate(0, (h - 0.08 + y) / 2, 0);
    return dye(g.setIndex([...g.index.array].filter((_, i) => i < 18 || i >= 24)), 0.9); // no underside
  };
  const skip = () => {
    const ring = (w, y, l) => [[-w, y, -l], [w, y, -l], [w, y, l], [-w, y, l]];
    const band = (k, a, b) => a.map((_, i) => [k, a[i], b[i], b[(i + 1) % 4], a[(i + 1) % 4]]);
    const inside = ring(0.91, 1.3, 1.86), rubble = ring(0.86, 0.7, 1.55);
    return faces([
      ...band(1, ring(0.77, 0.12, 1.22), ring(0.92, 1.3, 1.87)), // its walls
      ...band(1.05, ring(0.99, 1.3, 1.94), inside), // the rim round it
      ...band(0.5, inside, rubble), // the inside of the walls
      [[OWN, 0.16, 0.12], ...[...rubble].reverse()],
    ]);
  };
  return {
    container: block(KINDS.container, 0.928, 0.954), hut: block(KINDS.hut, 0.94, 0.975), timber: block(KINDS.timber, 0.9, 0.975, 0.11),
    skip: skip(), heap: dye(new THREE.ConeGeometry(2.5, 1.5, 9, 1, true).translate(0, 0.75, 0), 1),
  };
}

/** Sinks into the ground at the end of its reach. */
const shrink = (eye) => `transformed *= 1.0 - smoothstep(yardReach * 0.85, yardReach, distance((instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz, ${eye}.xz));`;

/** The shadow shrinks with the thing itself. eye: where the rider's camera is, because cameraPosition is the sun's here. */
function shadowOf(THREE, reach, eye) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { yardReach: { value: reach }, yardEye: { value: eye } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float yardReach; uniform vec3 yardEye;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${shrink('yardEye')}`);
  };
  return m;
}

/** Faded paint, wood and concrete with stains and rust that run down, and dirt thrown up from the ground. Sinks into the ground at the end of its reach. */
export function goods(THREE, reach) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.name = 'yard-goods';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { groundNoise: { value: groundNoise(THREE) }, yardReach: { value: reach } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSpot; varying vec4 vYard; uniform float yardReach;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        vec4 yardAt = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        ${shrink('cameraPosition')}
        vSpot = position + vec3(fract(yardAt.x * 0.37) * 9.0, 0.0, fract(yardAt.z * 0.53) * 9.0);
        vYard = vec4(normal, position.y);
        if (color.r > 1.9) vColor.rgb = color.ggb;
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSpot; varying vec4 vYard; uniform sampler2D groundNoise;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 flat2 = abs(vYard.y) > 0.6 ? vSpot.xz : vec2(vSpot.x + vSpot.z, vSpot.y);
        vec3 fine = texture2D(groundNoise, flat2 * 0.6).rgb - 0.5;
        vec3 streak = texture2D(groundNoise, vec2(flat2.x * 0.55, flat2.y * 0.035 + 0.3)).rgb - 0.5;
        float side = 1.0 - smoothstep(0.5, 0.8, abs(vYard.y));
        diffuseColor.rgb *= 1.0 + fine.r * 0.35 + streak.g * 0.9 * side;
        float dirt = clamp((0.55 - vYard.w) * 1.1 + fine.g * 0.5, 0.0, 0.7);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(0.12, 0.1, 0.08), dirt * 0.6);
        float paint = smoothstep(0.03, 0.09, max(vColor.r, max(vColor.g, vColor.b)) - min(vColor.r, min(vColor.g, vColor.b))); // concrete and white panels do not rust
        float rust = smoothstep(0.1, 0.24, streak.r * side + fine.b * 0.3) * paint;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(0.13, 0.055, 0.025) * (1.0 + fine.g), rust * 0.6);`);
  };
  return m;
}
