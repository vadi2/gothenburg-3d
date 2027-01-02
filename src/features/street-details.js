// Street-level details: kerbs + pavements, zebra crossings, lane markings, traffic signals, crossing signs,
// bollards, bins, post boxes, bike racks (street-bikes.js) and bus-stop shelters.
//
// Nothing here is visible from high up, so nothing is built at load time:
//  - kerbs, pavements and painted markings are merged per TILE and built lazily around the camera;
//  - furniture is one InstancedMesh per kind, refilled with whatever stands near the camera.
import { onOldSlope } from '../bridges/eriksberg-slipway.js';
import { beforeWall } from '../landmarks/flood-wall.js';
import { besideBed } from '../yards/brunnsparken.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hash01, distSqToSegment } from '../core/geo.js';
import { onSharp } from '../core/height-field.js';
import { NumberList } from '../core/number-list.js';
import { Grid } from '../core/spatial.js';
import { arcOf, arcPoints } from '../core/street-corners.js';
import { streetIndex, along, bareSide, KERBED, MAJOR, CYCLE, MERGE, CARS, M_MAJOR, M_RAIL, M_CUT, M_MINOR, M_ALL } from './street-index.js';
import { streetY, thingY, underStreet } from '../core/street-height.js';
import { ROAD_Y, CYCLE_Y, PATH_Y } from './roads.js';
import { model, box, cyl } from './street-models.js';
import * as fine from './street-models-fine.js';
import { SLAB_JOINTS } from './street-surfaces.js';
import { wornStreets } from '../core/worn-streets.js';
import { islandTop, layIsland, trafficIslands } from './street-islands.js';
import { createWear, pavementTexture, LIFT, PAVE } from './street-wear.js';
import { miter } from '../core/ribbons.js';
import { letDown } from '../core/paving-steps.js';
import { paintLaneBikes, paintPathSymbols } from '../core/bike-lanes.js';
import { crossingPoints } from '../core/crossings.js';
import { chevrons, ofHighway } from '../traffic/chevrons.js';
import { paintCrossing } from '../core/crossing-paint.js';
import { MERGE_LINE } from '../core/road-width.js';
import { offPath, onFoot } from './furniture.js';
import { onBikeWay } from '../core/bike-ways.js';
import { elbowRoom } from './elbow-room.js';
import { frontGarden } from '../yards/front-gardens.js';
import { cadParts } from './cad-parts.js';
import { parkBikes, placeHoops } from './street-bikes.js';
import { pathSign, pathSignFine, placePathSigns } from './street-path-signs.js';
import { crossingLights, crossSignal, lampFigure, lampsOf, mayCross, phaseOf, placeCrossSignals } from './street-cross-signals.js';
import { bollardStone, placeGates, placeSeats, potGeo, crownGeo, ivyGeo, seatGeo, tubGeo, TUBS, walkSign, walkSignFine } from './street-walks.js';
import { ARSENAL, inInnerCity, onTorget } from '../core/street-stone.js';
import { typeFor } from './shops/catalog.js';
import { clearLens, dissolve } from '../core/lens-fade.js';
import { likeMesh } from '../core/warm-programs.js';
import { wideStop } from './trams/wide-stops.js'; // its shelters are all measured

const TILE = 200;            // m
const SCRAP = 8;             // m, a kerb without pavement that is shorter and stands alone is left out
const PAVED_SCRAP = 4;       // m, the same for a kerb with paving beside a tram track
const AVENYN_SCRAP = 10;     // m, on Avenyn, where the lanes that turn off leave longer ones between the rails
const VIEW = 320;            // m, how far details are shown
const FINE = 45;             // m, how far furniture has its detailed model
const MAX_ALTITUDE = 300;    // m above ground; hide everything in the high fly-over
const WHOLE_ALTITUDE = 210;  // m; kerbs, pavements and markings fade in between the two

const KERB_W = 0.2, KERB_Y = 0.24;
const PAVE_W = 1.9, PAVE_MOST = 4, PAVE_Y = 0.22; // PAVE_W: where it is not measured, see paveW()
const INSET = 0.03;         // a kerb may reach this far into another carriageway
const DROP_Y = 0.155;        // dropped kerb at crossings and driveways

export default {
  name: 'street-details',
  order: 50,
  async init(ctx) {
    const [{ segments }, { landuse }, { points }, { places }, { walls }, { buildings }, islands] = await Promise.all([ctx.load('roads'), ctx.load('landuse'), ctx.load('furniture'), ctx.load('places'), ctx.load('cemetery-walls').catch(() => ({ walls: [] })), ctx.load('buildings'), ctx.load('traffic-islands').catch((e) => { console.warn('traffic-islands.json:', e.message); return { islands: [] }; }).then(trafficIslands)]);
    const group = new ctx.THREE.Group();
    group.name = 'street-details';
    ctx.scene.add(group);
    // Asked for here and not in setup(), which may run after the photos have been loaded. Covers street-wear.js too.
    const photo = ctx.materials.use(['granite-slabs', 'setts', 'concrete-slabs', 'asphalt-new']), lawn = ctx.materials.cover(new ctx.THREE.MeshLambertMaterial({ vertexColors: true }), 'lawn'); // on an island
    const stone = ctx.materials.cover(clearLens(new ctx.THREE.MeshLambertMaterial({ vertexColors: true })), 'concrete'); // granite bollards: the grain of a cast wall
    cadParts(ctx); // its photos too

    // Bikes come after the trees and the lamps at the kerb, if there are any: they stand between them.
    const treeless = !(new URLSearchParams(location.search).get('only') ?? 'trees').split(',').includes('trees');
    let tiles = null, props = null;
    const state = (ctx.streetDetails = { done: false, laid: 0, islands, failed: false, // tram-platforms.js waits for `done`
      /** Is any of it still to come, up to the bins and bike racks (ctx.stats.streetProps)? Not if something broke, or without the trees these wait for. */
      get coming() { return !state.failed && !ctx.stats.streetProps && (!state.done || !!(ctx.trees || ctx.treesComing || treeless)); } });
    function* setup() {
      const streets = yield* streetIndex(ctx, segments);
      const worn = yield* wornStreets(segments, landuse);
      state.wornAt = (x, z) => streets.nearest(x, z, 12, M_MAJOR)?.worn; // for tests and pictures
      for (const list of [streets.worn, streets.kerbed, streets.marked]) for (const p of list) p.worn ??= worn(segments[p.id - 1]);
      for (const p of streets.worn) if (p.cls === 'layby') p.worn = !!p.street?.worn; // as the street it belongs to
      streets.shops = new Grid(16); // from the map: ctx.shops comes later, and the paving may not change once tables stand on it
      for (const [x, y, category] of places) if (typeFor(category, 0)) streets.shops.insert([x / 10, -y / 10], x / 10, -y / 10, x / 10, -y / 10);
      /** For tests: the lines of the street at x,z and its bike lanes, see bike-lanes.js. */
      state.paintAt = (x, z) => { const p = streets.nearest(x, z, 12, M_MAJOR); return p && { half: p.hw, lines: p.lines, bikes: p.bikes ?? [] }; };
      const crossings = yield* findCrossings(crossingPoints(points), streets, points.traffic_signals);
      ctx.stats.zebraCrossings = crossings.list.filter((c) => c.zebra).length;
      state.crossings = crossings.list; // for tests
      /** For tests: where the kerbs on one side of p begin and end, along their middle, and those round a corner in short pieces. */
      state.kerbs = (p, side) => {
        const frame = framesOf(p, side), d = p.hw + KERB_W / 2, at = (t) => { const [x, z, ex, ez] = frame(t); return [x + ex * d, z + ez * d]; };
        const round = arcsOf(ctx, streets, crossings, p, side).map(({ c }) => arcPoints(c, KERB_W / 2, 8)).flatMap((q) => q.slice(1).map((b, i) => [q[i], b]));
        return [...cutRuns(ctx, streets, crossings, p, side).filter((r) => r.st !== NONE && !r.corner && r.t1 > r.t0).map(({ t0, t1 }) => [at(t0), at(t1)]), ...round];
      };
      state.pavementAt = pavements(streets, (x, z) => roundCorner(ctx, streets, crossings, x, z, true));
      const levels = { 1: new Map(), [-1]: new Map() }; // side -> piece of a street -> slopedRuns(), of those that were asked for
      const runAt = (p, side, t) => {
        if (ctx.baysComing) return null; // the parking bays will still change it
        if (!levels[side].has(p)) levels[side].set(p, slopedRuns(ctx, streets, crossings, p, side));
        return levels[side].get(p).find(([t0, t1, st]) => st !== NONE && t >= t0 && t <= t1);
      };
      const ramps = { 1: new Map(), [-1]: new Map() }; // the same of slantedBack(), on Avenyn
      const slantAt = (p, side, t) => {
        if (!p.wide || ctx.baysComing) return 0;
        if (!ramps[side].has(p)) ramps[side].set(p, slantedBack(kerbRuns(ctx, streets, crossings, p, side)));
        const ramp = ramps[side].get(p).find(([from, to]) => t >= from && t <= to);
        return ramp ? rampAt(ramp, t) : 0;
      };
      /** How high the kerbs and pavements at x,z are above the ground, 0 where there are none. No tile has to be there for it: cafés put their tables on it. It still counts the scraps that kerbRuns leaves out: no table stands there. */
      state.pavedAt = (x, z) => {
        if (islands.at(x, z)) return islandTop(ctx, x, z, ROAD_Y);
        let top = roundCorner(ctx, streets, crossings, x, z)?.y ?? 0;
        const open = streets.cornerAt(x, z);
        if (open && cornerWalk(ctx, streets, crossings, open)) return top;
        for (const p of streets.kerbedNear(x, z, KERB_W + PAVE_MOST + WIDE_STEPS * STEP_W)) {
          const t = along(p, x, z) / p.len, side = (x - p.ax) * p.uz - (z - p.az) * p.ux > 0 ? -1 : 1, [cx, cz, ex, ez] = framesOf(p, side)(t);
          const d = Math.hypot(x - cx, z - cz) - p.hw;
          if (d < 0 || d > KERB_W + paveW(p, ex, ez) + (t > 0 && t < 1 || goesOn(streets, p, t >= 1) ? p.wide ? WIDE_STEPS : MAX_STEPS : 0) * STEP_W) continue;
          const st = sideState(ctx, streets, crossings, p, cx, cz, ex, ez), kind = st & 3;
          if (kind === NONE || (kind === KERB_ONLY && d >= KERB_W)) continue;
          const run = runAt(p, side, t), shape = profile(p, run && st & run[2] & OPEN ? run[2] : st, ex, ez); // deeper across a gateway
          if (d >= KERB_W + shape.width + slantAt(p, side, t)) continue;
          const level = run ? between(run[3], run[4], (t - run[0]) / (run[1] - run[0])) : shape.level;
          top = Math.max(top, d < KERB_W ? level.ky : topAt(shape, level, d - KERB_W));
        }
        return top;
      };
      yield;
      tiles = yield* createTiles(ctx, group, streets, crossings, photo, islands.list, lawn);
      yield;
      while (ctx.furniture && !ctx.furniture.done) yield true; // lamps and benches first: see elbow-room.js
      while (ctx.seating && !ctx.seating.done) yield true; // then the tables outside cafés
      props = yield* createProps(ctx, group, streets, crossings, points, walls, buildings, stone);
      state.lightAt = props.lightAt; // for cyclists.js
      state.done = true;
    }
    function* parkBikes() { yield* props.parkBikes(); ctx.stats.streetProps = props.counts; }
    // Setup runs in slices during the first frames, so it does not delay `ready`.
    let work = setup(), parking = null;

    ctx.onUpdate((dt) => {
      if (work) {
        try {
          let step;
          ctx.spare(() => { step = work.next(); return step.done || step.value; }, 2); // true: it waits for the lamps
          if (step?.done) work = null;
        } catch (err) {
          console.error('[feature street-details]', err);
          work = null; state.done = state.failed = true; // the city works without the details
        }
      }
      if (props && !ctx.stats.streetProps && !state.failed && (ctx.trees || treeless) && ctx.kerbLamps?.done !== false) {
        try {
          parking ??= parkBikes();
          ctx.spare(() => parking.next().done);
        } catch (err) {
          console.error('[feature street-details]', err);
          state.failed = true;
        }
      }
      const cam = ctx.camera.position;
      const height = cam.y - ctx.heightAt(cam.x, cam.z);
      group.visible = height < MAX_ALTITUDE;
      if (!group.visible) { if (ctx.railsLaid) ctx.railsLaid.value = 0; return; }
      tiles?.fade(Math.min(1, (MAX_ALTITUDE - height) / (MAX_ALTITUDE - WHOLE_ALTITUDE)));
      if (!work && !ctx._idle) tiles?.update(cam.x, cam.z);
      props?.update(cam.x, cam.z, dt);
    });
  },
};

function* findCrossings(places, streets, signals = []) {
  const list = [], grid = new Grid(20), lights = new Grid(20);
  for (let i = 0; i < signals.length; i += 2) { const o = { x: signals[i] / 10, z: -signals[i + 1] / 10 }; lights.insert(o, o.x, o.z, o.x, o.z); }
  let count = 0;
  for (const { x: px, z: pz, ...marks } of places) {
    if (++count % 100 === 0) yield;
    const p = streets.nearest(px, pz, 2, CARS); // skips crossings over tram tracks and cycleways only
    if (!p) continue;
    const t = along(p, px, pz), x = p.ax + p.ux * t, z = p.az + p.uz * t;
    let dup = false;
    for (const o of grid.near(x, z, 4)) if (Math.hypot(o.x - x, o.z - z) < 4 && Math.abs(o.p.ux * p.ux + o.p.uz * p.uz) > 0.7) {
      if (marks.plain || (o.zebra && marks.zebra) || ((o.bikes || o.red) && (marks.bikes || marks.red))) { dup = true; break; } // else stripes and squares side by side, each a crossing of its own
    }
    if (dup) continue;
    const c = { x, z, p, ...marks, signal: false };
    for (const o of lights.near(x, z, 6)) if (Math.hypot(o.x - x, o.z - z) < 6) c.signal = true;
    list.push(c);
    grid.insert(c, x, z, x, z);
  }
  return {
    list,
    /** painted: not those that are only a lowered kerb. */
    near(x, z, r, painted = false) {
      for (const c of grid.near(x, z, r)) if (!(painted && c.plain) && (c.x - x) ** 2 + (c.z - z) ** 2 < r * r) return c;
      return null;
    },
  };
}

// ---------- Kerbs, pavements and zebra stripes, merged per tile.
function* createTiles(ctx, group, streets, crossings, photo, islands, lawn) {
  const { THREE } = ctx;
  const key = (x, z) => `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;
  const content = new Map();
  const wear = yield* createWear(ctx, streets);
  const bucket = (x, z) => {
    const k = key(x, z);
    let t = content.get(k);
    if (!t) content.set(k, (t = { kerbs: [], lines: [], zebras: [], streets: [], tracks: [], arrows: [], islands: [] }));
    return t;
  };
  for (const p of streets.kerbed) bucket((p.ax + p.bx) / 2, (p.az + p.bz) / 2).kerbs.push(p);
  yield;
  for (const p of streets.worn) bucket((p.ax + p.bx) / 2, (p.az + p.bz) / 2).streets.push(p);
  yield;
  for (const p of streets.tracks) bucket((p.ax + p.bx) / 2, (p.az + p.bz) / 2).tracks.push(p);
  yield;
  for (const p of streets.marked) bucket((p.ax + p.bx) / 2, (p.az + p.bz) / 2).lines.push(p);
  for (const c of crossings.list) bucket(c.x, c.z).zebras.push(c);
  yield;
  for (const a of yield* chevrons(ctx, streets)) bucket(...a[0]).arrows.push(a);
  for (const o of islands) bucket(o.x, o.z).islands.push(o);
  yield;

  const fine = ctx.quality === 'cinematic', map = yield* pavementTexture(ctx);
  const mat = new THREE[fine ? 'MeshStandardMaterial' : 'MeshLambertMaterial']({
    ...(fine && { bumpMap: map, bumpScale: 2, roughness: 0.8 }), vertexColors: true, map, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const show = dissolve(ctx, mat), showLawn = dissolve(ctx, lawn);
  photographed(mat, photo);
  ctx.prepare(likeMesh(mat)); ctx.prepare(likeMesh(lawn));
  const built = new Map(); // key -> Mesh | null (empty)
  let job = null;          // the tile being built: { k, d, steps }
  let whole = false;       // not see-through, as from high up

  function* build(k) {
    const src = content.get(k);
    if (!src) return null;
    // `out` is the solid kerbs and pavements, `flat` what lies on the asphalt: later things cover earlier ones.
    const lists = () => ({ pos: new NumberList(), nor: new NumberList(), col: new NumberList(), uv: new NumberList(), down: 0 }), out = lists(), green = lists(), flat = wear.newOut();
    let n = 0;
    for (const p of src.streets) { if (++n % 8 === 0) yield; wear.street(p, flat); }
    const rails = [];
    for (const p of src.tracks) { if (++n % 8 === 0) yield; rails.push(wear.track(p, flat, crossings)); }
    for (const rail of rails) rail();
    for (const p of src.kerbs) {
      if (++n % 8 === 0) yield;
      kerbSide(ctx, streets, crossings, p, 1, out, wear, flat);
      kerbSide(ctx, streets, crossings, p, -1, out, wear, flat);
      if (p.i === 0) bend(ctx, streets, crossings, p, p.ax, p.az, out);
      if (p.i + 4 === p.xz.length) bend(ctx, streets, crossings, p, p.bx, p.bz, out);
    }
    for (const p of src.lines) {
      if (++n % 8 === 0) yield;
      for (const line of p.lines) laneLine(ctx, streets, crossings, p, line, wear, flat);
      if (p.bikes) paintLaneBikes(ctx, streets, crossings, p, wear, flat, ROAD_Y + LIFT);
      if (p.path && !p.path.shared) paintPathSymbols(ctx, streets, crossings, p, wear, flat, (x, z) => CYCLE_Y + LIFT + riseOn(ctx, p, x, z));
    }
    for (const a of src.arrows) {
      if (++n % 8 === 0) yield;
      wear.paint(flat, ...a.map(([x, z]) => [x, underStreet(ctx, x, z, ROAD_Y + LIFT) + ROAD_Y + LIFT, z]), Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]), hash01(a[0][0]));
    }
    for (const c of src.zebras) {
      paintCrossing(ctx, streets, c, wear, flat, ROAD_Y + LIFT);
      if (c.signal && !c.plain) stopLines(ctx, streets, c, wear, flat);
    }
    out.down = 0;
    for (const o of src.islands) {
      if (++n % 8 === 0) yield;
      layIsland(ctx, o, ROAD_Y, out, green, PAVE, quad);
    }
    const made = new THREE.Group();
    made.userData.beforeTrees = !ctx.trees || ctx.baysComing;
    const over = wear.meshes(flat);
    if (!out.pos.length && !over.length) return null;
    if (over.length) made.add(...over);
    group.add(made);
    ctx.prepare(made, true);
    if (!out.pos.length) return made;
    for (const [o, material] of [[out, mat], [green, lawn]]) if (o.pos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(o.pos.done(), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(o.nor.done(), 3));
      g.setAttribute('color', new THREE.BufferAttribute(o.col.done(), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(o.uv.done(), 2));
      const m = new THREE.Mesh(g, material);
      m.name = 'pavements'; // terrain-grass.js looks for it: without it grass from under the slabs grows out of the gutter
      m.receiveShadow = true;
      m.userData.read = true; // while riding, by people-floor.js
      made.add(m);
    }
    return made;
  }
  const drop = (made) => { if (!made) return; group.remove(made); for (const m of made.children) m.geometry.dispose(); };

  return {
    /** 0: nothing to see, 1: everything. */
    fade(amount) { show(amount); showLawn(amount); wear.fade(amount); whole = amount === 1; },
    update(x, z) {
      const R = Math.ceil(VIEW / TILE), cx = Math.floor(x / TILE), cz = Math.floor(z / TILE);
      const missing = [];
      for (let ix = cx - R; ix <= cx + R; ix++) for (let iz = cz - R; iz <= cz + R; iz++) {
        const k = `${ix},${iz}`;
        const dx = Math.max(ix * TILE - x, 0, x - (ix + 1) * TILE), dz = Math.max(iz * TILE - z, 0, z - (iz + 1) * TILE);
        const d = Math.hypot(dx, dz);
        if (d < VIEW && !built.has(k) && k !== job?.k) missing.push({ k, d });
      }
      // Fallen leaves need to know the trees, which are planted during the first seconds.
      if (!missing.length && !job && ctx.trees && !ctx.baysComing) for (const [k, made] of built) if (made?.userData.beforeTrees) { missing.push({ k, d: 0 }); break; }
      if (ctx.railsLaid) ctx.railsLaid.value = whole ? Math.min(60, ...[job, ...missing].map((m) => (m && !built.has(m.k) ? m.d : 60))) : 0;
      if (!group.userData.laid && !missing.length && !job) ctx.groundLaid = (ctx.groundLaid ?? 0) + 1; // terrain-grass.js looks again
      group.userData.laid = missing.length || job ? null : { x, z }; // every tile around here is there, for people-floor.js
      if (missing.length || job) {
        missing.sort((a, b) => a.d - b.d);
        let next = 0;
        ctx.spare(() => {
          job ??= next < missing.length ? { ...missing[next], steps: build(missing[next++].k) } : null;
          if (!job) return true;
          const { done, value } = job.steps.next();
          if (!done) return false;
          drop(built.get(job.k));
          built.set(job.k, value);
          ctx.streetDetails.laid++;
          job = null;
          return false;
        });
      }
      for (const [k, m] of built) {
        const [ix, iz] = k.split(',').map(Number);
        const d = Math.hypot((ix + 0.5) * TILE - x, (iz + 0.5) * TILE - z);
        if (d > VIEW + TILE * 2) { drop(m); built.delete(k); }
      }
    },
  };
}

/** Photographed stone in place of the drawn pavement of street-wear.js, in the same colours. */
function photographed(mat, photo) {
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey.call(mat), { size, setts, slabs, granite } = PAVE, f = (v) => v.toFixed(3);
  const starts = [0, setts[0], slabs[0], granite[0]], wide = [0, setts[1] - setts[0], slabs[1] - slabs[0], granite[1] - granite[0]];
  mat.onBeforeCompile = function (s, r) {
    before.call(this, s, r);
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPaveAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaveAt = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vPaveAt;
        ${photo.glsl}${SLAB_JOINTS}`)
      .replace('#include <map_fragment>', 'if (photoOn < 1.0) {\n#include <map_fragment>\n}')
      .replace('#include <color_fragment>', `#include <color_fragment>
        Photo paving = PHOTO_NONE;
        vec2 paveX = dFdx(vMapUv) * ${size}.0, paveY = dFdy(vMapUv) * ${size}.0;
        if (photoOn > 0.0) {
          // The strips begin again every ${size} m, so each picture is stretched a little to fit a whole number of times.
          float strip = floor(vMapUv.x), across = fract(vMapUv.x) * ${size}.0;
          int kind = across < ${f((PAVE.kerb[1] + setts[0]) / 2)} ? 0 : across < ${f((setts[1] + slabs[0]) / 2)} ? 1 : across < ${f((slabs[1] + granite[0]) / 2)} ? 2 : 3;
          vec4 on = vec4(kind == 0, kind == 1, kind == 2, kind == 3);
          vec2 m = vec2(across - dot(on, vec4(${starts.map(f)})) + strip * dot(on, vec4(${wide.map(f)})), vMapUv.y * ${size}.0);
          // Granite: one 60 cm slab of the picture becomes one of 0.9 x 1.33 m, each line from another column of it.
          vec2 fit = kind == 3 ? vec2(0.6667, 0.45) : vec2(1.0, kind == 0 ? 0.9 : 1.05);
          if (kind == 3) m.x += strip * 0.9;
          vec3 stone = mat4x3(vec3(0.5, 0.49, 0.47), vec3(0.31, 0.295, 0.28), vec3(0.47, 0.455, 0.43), vec3(0.4, 0.395, 0.385)) * on;
          m *= fit;
          paving = photoFixed(kind == 3 ? 0 : kind, m, paveX * fit, paveY * fit);
          if (kind == 2) stone *= slabJoints(m, paveX * fit, paveY * fit);
          if (kind == 3) stone *= 0.86 + 0.28 * fract(sin(floor(vMapUv.y * 3.0) * 12.99 + strip * 78.23) * 437.58);
          stone *= paving.tint * (0.8 + 0.4 * photoBlotch(vPaveAt * 0.35));
          diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb * stone, photoOn);
        }`)
      .replace('#include <normal_fragment_maps>', `
        vec3 flat_ = normal;
        #include <normal_fragment_maps>
        normal = mix(normal, photoBend(flat_, -vViewPosition, paveX, paveY, paving.tilt), photoOn);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, paving.occlusion, photoOn);');
  };
  mat.customProgramCacheKey = () => `${key}|paved`;
}

const NONE = 0, FULL = 1, DROPPED = 2, KERB_ONLY = 3;
// state >> 3 = extra pavement steps needed to reach the wall behind it; OPEN: there is no wall.
const OPEN = 4, STEP_W = 1.8, MAX_STEPS = 3, WIDE_STEPS = 8;
const GATEWAY = 4.5; // m along the street, at most, of a passage between houses that the paving goes on across
const AVENYN = [0.6, 0.8], TRACK_SIDE = 4; // the way it runs; m, how far a street across it keeps its paving from the trams
const BACK_Y = 0.13, OPEN_Y = 0.05; // the back of a wide footway, just above the paths, also where it is let down the most (paving-steps.js); and where the paving ends in the open
const SLOPE = 1.2; // m along the kerb, in which a pavement goes up or down to the next
const ROWS = 0.25; // m, two rows of setts
const GRANITE = [0.7, 0.69, 0.66], PAVING = [0.74, 0.73, 0.7]; // tints of the pavement texture
const SIDES = { haga: [0.78, 0.7, 0.6], dark: [0.62, 0.6, 0.58], slabs: [0.95, 0.9, 0.82], mixed: [0.66, 0.66, 0.66], pavers: [0.8, 0.78, 0.76], paversRed: [0.82, 0.66, 0.6], paversSand: [0.92, 0.84, 0.72] }, GUTTER = [0.6, 0.55, 0.48], SMOOTH = [0.7, 0.68, 0.65], SLABS = [0.84, 0.81, 0.76]; // in streets of setts: up to the wall, the gutter, and lines of slabs

// Avenyn from the kerb to the houses, after docs/reference/streets-and-paving.md: [stone, width in m, tint]
const WIDE_STRIPS = [['setts', 4.2], ['slabs', 2.8, SLABS], ['setts', ROWS], ['granite', 0.9, SLABS], ['setts', 0.6], ['slabs', 99, SLABS]];

/** Metres from the middle of the street to the wall between `from` and `to` in frame F, 0 if there is none. */
function wallAt(ctx, [x, z, ex, ez], from, to) {
  const c = ctx.blockedAt(x + ex * to, z + ez * to);
  if (c?.kind !== 'building') return 0;
  // By the outline of the house: blockedAt lets you a little way into it where a passage grazes the wall.
  let best = to;
  for (let i = 0, j = c.ring.length - 2, r = c.ring; i < r.length; j = i, i += 2) {
    const bx = r[i] - r[j], bz = r[i + 1] - r[j + 1], det = bx * ez - bz * ex, qx = r[j] - x, qz = r[j + 1] - z;
    if (Math.abs(det) < 1e-6) continue;
    const d = (bx * qz - bz * qx) / det, u = (ex * qz - ez * qx) / det;
    if (u >= 0 && u <= 1 && d > from && d < best) best = d;
  }
  return best;
}

const GARDENS = new Set(['detached', 'house', 'semidetached_house', 'terrace', 'bungalow']), SUBURBS = 1500; // m from Gustaf Adolfs torg, as in yards/plots.js
const SIDE_STREETS = new Set(['residential', 'unclassified']), FLATS = new Set(['apartments', 'residential', 'dormitory', null]), SHOP = 12; // m: the map puts a shop somewhere in its house
/**
 * A house in the suburbs with a front garden: the pavement ends at its usual width and does not run on to the wall. Villas always have one,
 * flats in a side street if they stand further back than one strip of slabs (k) and the map has no shop there, by the wall at x,z.
 */
function hasGarden(streets, { ring, data }, p, k, x, z) {
  if (frontGarden(x, z)) return true;
  if (Math.hypot(ring[0], ring[1]) <= SUBURBS) return false;
  return GARDENS.has(data?.c) || (SIDE_STREETS.has((p.street ?? p).cls) && k > 1 && FLATS.has(data?.c) && !streets.shops.near(x, z, SHOP).some((s) => Math.hypot(s[0] - x, s[1] - z) < SHOP));
}

/** m from the kerbstones to the back of the pavement on the side of the offset ex,ez, where no wall stands further back: from pipeline/pavement_widths.py. */
function paveW(p, ex, ez) {
  const measured = !p.wide && p.pv?.[ez * p.ux - ex * p.uz > 0 ? 1 : 0];
  return measured ? measured / 10 - KERB_W : PAVE_W;
}

const RAISED = 0.2; // m above the bank: lower, and a kerb still stands above the deck
/** The deck of a bridge over water that covers the paving of a street at x,z, as deckAt() finds it, else null. Not one high above: the paving passes below. */
function bridgeOver(ctx, x, z) {
  const on = ctx.bridges?.deckUnder(x, z);
  return on && !on.piece.d.land && (on.wedge || on.y - ctx.groundAt(x, z) > RAISED) && streetY(ctx, x, z) === on.y ? on : null;
}
/** Height below the paving. It stays on the ground beside a ramp, up to its wall, and doesn't climb it; and under a landmark's terrace, which has a floor of its own. */
const paveY = (ctx, x, z) => { if (ctx.terraceAt?.(x, z)) return ctx.bareAt(x, z); const on = bridgeOver(ctx, x, z); return on && !ctx.bridges.inWater(x, z) ? ctx.groundAt(x, z) : streetY(ctx, x, z); };
/** Is the ground at x,z held back by a wall (pipeline/sharp_steps.py), more than a metre above what y() gives? */
const heldBack = (ctx, x, z, y) => !!ctx.terrain && onSharp(ctx.terrain, x, z) && ctx.terrain.heightAt(x, z) > y() + 1;
/** paveY() `d` metres from the middle of the street, on the side of ex, ez, whose kerb is hw from it: paving that reaches into a wall that holds the ground back stays as low as its kerb. */
function paveAt(ctx, x, z, ex, ez, hw, d) {
  const kerb = () => paveY(ctx, x + ex * hw, z + ez * hw);
  return d > hw && heldBack(ctx, x + ex * d, z + ez * d, kerb) ? kerb() : paveY(ctx, x + ex * d, z + ez * d);
}

/** What stands beside the road at x,z (a point on the centreline), looking along the offset e. */
function sideState(ctx, streets, crossings, p, x, z, ex, ez) {
  const onStreet = (x, z, mask, inset) => streets.covering(x, z, mask, inset, null, false); // to the straight edges, corners are for kerbSide()
  const qx = (d) => x + ex * d, qz = (d) => z + ez * d;
  const paved = paveW(p, ex, ez), near = p.hw + KERB_W / 2, mid = p.hw + paved / 2, far = p.hw + KERB_W + paved;
  if (onStreet(qx(near), qz(near), M_CUT, INSET) || ctx.bays?.mouth(qx(near), qz(near)) || ctx.inChink?.(qx(near), qz(near))) return NONE; // bays: driven into from the street
  // A traffic island has a kerb of its own, and no pavement lies beside it.
  const { islands } = ctx.streetDetails;
  if (islands.near(qx(near), qz(near), 0.5)) return NONE;
  if (islands.at(qx(mid), qz(mid)) || islands.at(qx(far), qz(far))) return KERB_ONLY;
  // The way down to an underpass is open to the sky: the pavement does not run on over it.
  const pit = (d) => { const q = ctx.trenches?.at(qx(d), qz(d), false, null, 0.3); return !!(q?.run.path || q?.run.street) && q.base - q.y > 0.3; };
  if (pit(near)) return NONE;
  if (pit(mid) || pit(far) || onOldSlope(qx(far + 0.2), qz(far + 0.2))) return KERB_ONLY; // or down Eriksberg's slipway
  // A bridge that leaves at an angle begins beside the street already: its own deck is the surface there.
  if (bridgeOver(ctx, qx(near), qz(near))?.drawn) return NONE;
  if (bridgeOver(ctx, qx(mid), qz(mid))?.drawn && ctx.bridges.inWater(qx(mid), qz(mid))) return KERB_ONLY;
  // Across the mouth of a pedestrian street: no kerb, and two such streets share the paving where they cross.
  const walk = streets.walkAt(qx(near), qz(near), p);
  if (walk && p.setts) return NONE;
  // Two carriageways that meet between a pair of tram tracks: one street, no kerb between the tracks.
  if ([near - 1.6, near + 1.6].every((d) => onStreet(qx(d), qz(d), M_RAIL)) && onStreet(qx(near + 1.6), qz(near + 1.6), CARS)) return NONE;
  if (ofHighway(p) && ctx.onMedian?.(qx(near), qz(near))) return NONE; // asphalt from one carriageway of a highway to the next
  const bare = bareSide(p, x, z, ex, ez);
  if (bare === 2) return NONE;
  let state = walk || crossings.near(x, z, 2) ? DROPPED : FULL;
  for (const d of [near, mid, far]) {
    if (onStreet(qx(d), qz(d), M_CUT)) { state = KERB_ONLY; break; }
    const minor = onStreet(qx(d), qz(d), M_MINOR);
    if (!minor) continue;
    // A cycleway or service road alongside keeps its surface; one that joins gets a dropped kerb.
    if (Math.abs(minor.ux * p.ux + minor.uz * p.uz) > 0.8) { state = KERB_ONLY; break; }
    state = DROPPED;
  }
  // Collision queries are the expensive part, so they come last.
  if (ctx.blockedAt(qx(near), qz(near))) return NONE;
  if (bare || ctx.bays?.bare(qx(near), qz(near))) return state === DROPPED ? NONE : KERB_ONLY; // grass or a car park right behind the kerb, open where its lanes come out
  if (state === KERB_ONLY) return state;
  // A wide footway runs on to the houses, past trees and terraces, or as far as nothing else is paved.
  if (p.wide) {
    const across = Math.abs(p.ux * AVENYN[0] + p.uz * AVENYN[1]) < 0.4;
    let k = 0;
    for (; k < WIDE_STEPS; k++) {
      const d = far + k * STEP_W;
      if (across && streets.trackNear(qx(d + STEP_W), qz(d + STEP_W), TRACK_SIDE)) break; // slabs lie there already
      if (ctx.blockedAt(qx(d), qz(d))?.kind === 'building') return state | (k << 3);
      if (onStreet(qx(d + STEP_W), qz(d + STEP_W), M_ALL) || ctx.terrain?.pavedAt(qx(d + STEP_W), qz(d + STEP_W)) < 0.5 || ctx.bridges?.inWater(qx(d + STEP_W), qz(d + STEP_W))) break; // a street, a lawn or the moat
    }
    return state | OPEN | (k << 3);
  }
  // Slabs that run into a building end at its wall, as the rest is hidden inside it.
  const c = ctx.blockedAt(qx(far), qz(far));
  if (c) return c.kind === 'building' ? state : KERB_ONLY;
  for (let k = 1; k <= MAX_STEPS; k++) {
    const x1 = qx(far + k * STEP_W), z1 = qz(far + k * STEP_W);
    if (onStreet(x1, z1, M_ALL)) break;
    const wall = ctx.blockedAt(x1, z1);
    if (wall) return wall.kind === 'building' && !hasGarden(streets, wall, p, k, x1, z1) ? state | (k << 3) : state | OPEN;
    if (heldBack(ctx, x1, z1, () => ctx.terrain.heightAt(qx(near), qz(near)))) break; // the house stands on a terrace, behind a wall
  }
  return state | OPEN;
}

/** Point and mitred offset at the share t of p, the same as in buildRibbons, so that the kerb sits exactly on the asphalt edge. */
function framesOf(p, side) {
  const e0 = miter(p.xz, p.i / 2), e1 = miter(p.xz, p.i / 2 + 1);
  const lerp = (a, b, t) => a + (b - a) * t;
  const [f0, f1] = p.flare ?? [0, 0]; // where the street gets narrower, the point moves instead of the kerb: all that is laid along it follows
  return (t) => {
    const ex = side * lerp(e0[0], e1[0], t), ez = side * lerp(e0[1], e1[1], t), more = lerp(f0, f1, t);
    return [lerp(p.ax, p.bx, t) + ex * more, lerp(p.az, p.bz, t) + ez * more, ex, ez];
  };
}

/**
 * Returns fn(x, z): the raised pavement laid there, or null. { y: m above ctx.heightAt, d: m from the kerbstones, width,
 * ux, uz: along the street, nx, nz: away from it }. For what stands on it, like the beds of trees. It knows the tiles laid so
 * far: ask again when ctx.streetDetails.laid has changed.
 */
function pavements(streets, round) {
  return (x, z) => {
    const seen = new Set();
    let best = null;
    if (streets.cornerAt(x, z)?.laid) return best;
    const c = round(x, z);
    if (c) return { ...c, ux: c.nz, uz: -c.nx };
    for (const [a, b] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]]) for (const p of streets.around(x + a, z + b)) { // a street's cells end at its kerb
      if (!p.walks || seen.has(p)) continue;
      seen.add(p);
      const along = (x - p.ax) * p.ux + (z - p.az) * p.uz, off = (z - p.az) * p.ux - (x - p.ax) * p.uz, side = off > 0 ? 1 : -1, far = Math.abs(off);
      if (far < p.hw || far > p.hw + 20 || along < -far || along > p.len + far || !p.walks[side]?.length) continue;
      const frame = framesOf(p, side), [, , ex, ez] = frame(0), [, , fx, fz] = frame(1); // the ends are cut askew where the street bends
      const m = far * (ex * p.ux + ez * p.uz), t = (along - m) / (p.len + far * (fx * p.ux + fz * p.uz) - m);
      for (const w of p.walks[side]) {
        const d = far - w.back;
        if (t < w.t0 || t > w.t1 || d < -KERB_W || d > w.width(t) || (best && best.y >= w.top(d, t))) continue;
        best = { y: w.top(d, t), d, width: w.width(t), ux: p.ux, uz: p.uz, nx: -p.uz * side, nz: p.ux * side };
      }
    }
    return best;
  };
}

/** Stretches [t0, t1, state] of one side of p, as the ground beside it is. The very ends count too: that is where the side streets are. */
function groundRuns(ctx, streets, crossings, p, side) {
  const frame = framesOf(p, side), stateAt = (t) => sideState(ctx, streets, crossings, p, ...frame(t));
  const n = Math.max(1, Math.ceil(p.len / 2.5)), runs = [];
  let start = 0, prev = Math.min(0.02 / p.len, 0.5), state = stateAt(prev);
  for (let j = 1; j <= n; j++) {
    const t = j < n ? j / n : 1 - Math.min(0.02 / p.len, 0.5), s = stateAt(t);
    while (s !== state) { // bisect the change to ~0.1 m; there may be another state in between
      let a = prev, b = t, after = s;
      while ((b - a) * p.len > 0.1) { const m = (a + b) / 2, q = stateAt(m); if (q === state) a = m; else { b = m; after = q; } }
      const cut = after === NONE ? a : b; // never a piece too far into the other street
      runs.push([start, cut, state]);
      start = cut; state = after; prev = b;
    }
    prev = t;
  }
  runs.push([start, 1, state]);
  return runs;
}

/** The same, as it is laid. */
function kerbRuns(ctx, streets, crossings, p, side) {
  const runs = groundRuns(ctx, streets, crossings, p, side);
  // Between streets and tracks that cross, a scrap of ground is left here and there: no kerbstones lie about in the middle of a junction.
  const paved = pavedScraps(ctx, streets, crossings, p, side, runs);
  return runs.map((r, k) => {
    if (paved.has(r)) return [r[0], r[1], NONE];
    if (r[2] & OPEN) return [r[0], r[1], acrossGateway(ctx, streets, p, side, runs, k)];
    if (r[2] !== KERB_ONLY) return r;
    let len = (r[1] - r[0]) * p.len;
    for (const [next, end] of [[runs[k - 1], 0], [runs[k + 1], 1]]) {
      if (len < SCRAP) len += next ? (next[2] === NONE ? 0 : Infinity) : onwards(ctx, streets, crossings, p, side, end, SCRAP - len);
    }
    return len < SCRAP ? [r[0], r[1], NONE] : r;
  });
}

/** The state of run k, which is open. Across a gateway no wider than GATEWAY the paving goes on as deep as before the houses at both sides of it. */
function acrossGateway(ctx, streets, p, side, runs, k) {
  const [t0, t1, state] = runs[k], sides = [runs[k - 1]?.[2], runs[k + 1]?.[2]];
  if (p.wide || (t1 - t0) * p.len > GATEWAY || !sides.every((s) => (s & (3 | OPEN)) === FULL)) return state;
  const [x, z, ex, ez] = framesOf(p, side)((t0 + t1) / 2), far = p.hw + KERB_W + paveW(p, ex, ez), deep = Math.min(...sides.map((s) => s >> 3));
  for (let i = 1; i <= deep; i++) {
    const d = far + i * STEP_W, at = [x + ex * d, z + ez * d];
    if (streets.covering(...at, M_ALL, 0, null, false) || ctx.blockedAt(...at)) return state;
  }
  return state | (deep << 3);
}

/** The scraps of paving beside a tram track: the runs that belong to a pavement shorter than PAVED_SCRAP, or AVENYN_SCRAP, with the open street at both ends. */
function pavedScraps(ctx, streets, crossings, p, side, runs) {
  const found = new Set(), most = p.wide ? AVENYN_SCRAP : PAVED_SCRAP;
  for (let i = 0, j; i < runs.length; i = j + 1) {
    j = i;
    if (runs[i][2] === NONE) continue;
    while (runs[j + 1] && runs[j + 1][2] !== NONE) j++;
    const piece = runs.slice(i, j + 1);
    if ((runs[j][1] - runs[i][0]) * p.len >= most || !streets.trackNear((p.ax + p.bx) / 2, (p.az + p.bz) / 2, p.len / 2 + p.hw + PAVE_MOST + most + 3)) continue;
    const all = wholeStretch(ctx, streets, crossings, p, side, piece, i === 0, j === runs.length - 1, most);
    if (!all?.paved) continue;
    const [a, b] = all.ends, middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // Beside one track only, a corner of grass keeps its kerb.
    if (streets.trackNear(...middle, 3) && ((streets.trackNear(...a, 1) && streets.trackNear(...b, 1)) || ctx.terrain?.pavedAt(...middle) > 0.5)) for (const r of piece) found.add(r);
  }
  return found;
}

/**
 * The kerb that `piece`, runs of p, is part of, across the bends of the street: { ends: the middle of its paving at both ends, paved: is there any }. The same from
 * every one of its pieces. Null if it is `most` or longer, or goes on to where the line on the map ends: another may carry on with it there.
 */
function wholeStretch(ctx, streets, crossings, p, side, piece, atStart, atEnd, most) {
  const spot = (q, t) => { const [x, z, ex, ez] = framesOf(q, side)(t), d = q.hw + paveW(q, ex, ez) / 2; return [x + ex * d, z + ez * d]; };
  const ends = [spot(p, piece[0][0]), spot(p, piece.at(-1)[1])];
  let len = (piece.at(-1)[1] - piece[0][0]) * p.len, paved = piece.some((r) => r[2] !== KERB_ONLY);
  for (const [end, open] of [[0, atStart], [1, atEnd]]) for (let q = p, on = open; on;) {
    q = nextPiece(streets, q, end);
    if (!q) return null;
    const runs = groundRuns(ctx, streets, crossings, q, side);
    if (end === 0) runs.reverse();
    const stop = runs.findIndex((r) => r[2] === NONE), part = stop < 0 ? runs : runs.slice(0, stop);
    on = stop < 0;
    if (!part.length) break;
    paved ||= part.some((r) => r[2] !== KERB_ONLY);
    len += Math.abs(part.at(-1)[end ? 1 : 0] - part[0][end ? 0 : 1]) * q.len;
    if (len >= most) return null;
    ends[end] = spot(q, part.at(-1)[end ? 1 : 0]);
  }
  return len < most ? { ends, paved } : null;
}

/** The piece of the same street before (0) or after (1) p. */
const nextPiece = (streets, p, end) => [...streets.around(...(end ? [p.bx, p.bz] : [p.ax, p.az]))].find((o) => o.id === p.id && o.i === p.i + (end ? 2 : -2));

/** How many metres a kerb without pavement goes on beyond the start (0) or the end (1) of piece p, if it then stops in the open street. Infinity: something else follows, or it is longer than `most`. */
function onwards(ctx, streets, crossings, p, side, end, most) {
  let len = 0;
  for (;;) {
    const next = nextPiece(streets, p, end);
    if (!next) return len;
    p = next;
    const frame = framesOf(p, side);
    for (let d = Math.min(0.02, p.len / 2); d < p.len; d += 0.5) {
      const state = sideState(ctx, streets, crossings, p, ...frame(end ? d / p.len : 1 - d / p.len));
      if (state === NONE) return len + d;
      if (state !== KERB_ONLY || len + d > most) return Infinity;
    }
    len += p.len;
  }
}

/** Does the street go on, roughly straight, beyond the start or the end of piece p? Then its paving goes round the bend at full width. */
function goesOn(streets, p, end) {
  if (end ? p.i + 5 < p.xz.length : p.i > 0) return true;
  const out = end ? 1 : -1;
  return streets.armsAt(end ? p.bx : p.ax, end ? p.bz : p.az).some((a) => a.p !== p && a.p.kerb && (a.ux * p.ux + a.uz * p.uz) * out > 0.5);
}

/** Cross-section of kerb and pavement beside p, on the side of the offset ex,ez, in state st: m above the ground of the kerbstones (ky), of the paving behind them (py) and of its back (end). A level may have a `fall` of its own. */
function profile(p, st, ex, ez) {
  const low = (st & 3) === DROPPED || p.setts, flush = p.kind === undefined ? PATH_Y + 0.02 : DROP_Y; // no kerb in a street of setts
  const ky = low ? flush + (p.setts ? 0 : 0.01) : KERB_Y, py = low ? flush : PAVE_Y, width = paveW(p, ex, ez) + (st >> 3) * STEP_W;
  // The paving falls towards the back where no wall ends it, so that it does not stand there like a step.
  const from = p.wide ? 0 : 0.4, fall = p.wide ? Math.min(width, 4.2) : width - from, end = Math.min(py, p.wide ? BACK_Y : st & OPEN && !p.setts ? OPEN_Y : py);
  return { width, from, fall, level: { ky, py, end } };
}
/** m above the ground, d metres behind the kerb, of paving with this cross-section where it lies at this level. */
const topAt = (shape, { py, end, fall = shape.fall }, d) => py + (end - py) * Math.min(1, Math.max(0, (d - shape.from) / fall));
const between = (a, b, t) => ({ ky: a.ky + (b.ky - a.ky) * t, py: a.py + (b.py - a.py) * t, end: a.end + (b.end - a.end) * t, fall: a.fall ?? b.fall });

/** The state at the start (0) or end (1) of the street that goes on beyond that end of p, on the same side, or NONE. */
function stateBeyond(ctx, streets, crossings, p, side, end) {
  const q = nextPiece(streets, p, end);
  if (q) return sideState(ctx, streets, crossings, q, ...framesOf(q, side)(end ? Math.min(0.02 / q.len, 0.5) : 1 - Math.min(0.02 / q.len, 0.5)));
  const x = end ? p.bx : p.ax, z = end ? p.bz : p.az, out = end ? 1 : -1;
  const arm = streets.armsAt(x, z).find((a) => a.p !== p && a.p.kerb && (a.ux * p.ux + a.uz * p.uz) * out > 0.9995); // where it turns, bend() slopes on the outside; on the inside the two lie over each other
  return arm ? sideAt(ctx, streets, crossings, arm, x, z, -arm.uz * side * out, arm.ux * side * out) : NONE;
}
/** How much wider than hw the street is where this arm begins, at x,z: on a slope to another width. */
const moreAt = ({ p, ux, uz }) => p.flare?.[ux * p.ux + uz * p.uz > 0 ? 0 : 1] ?? 0;
/** What stands beside an arm just where it begins, at x,z. */
function sideAt(ctx, streets, crossings, arm, x, z, ex, ez) {
  const more = moreAt(arm);
  return sideState(ctx, streets, crossings, arm.p, x + arm.ux * 0.1 + ex * more, z + arm.uz * 0.1 + ez * more, ex, ez);
}

/**
 * The runs of one side of p as [t0, t1, state, level at t0, level at t1]: where pavements of different heights meet, the one slopes to the other
 * over SLOPE metres. The kerb goes down to a crossing, and the back of paving that ends in the open goes up to that along a wall.
 */
function slopedRuns(ctx, streets, crossings, p, side, runs = kerbRuns(ctx, streets, crossings, p, side)) {
  const [, , ex, ez] = framesOf(p, side)(0.5), out = [];
  const shapeOf = (st) => profile(p, st, ex, ez), levelOf = (st) => shapeOf(st).level;
  const meet = (st, own, next) => {
    if (next === NONE) return own;
    const o = levelOf(next), py = Math.min(own.py, o.py);
    if ((st & 3) !== KERB_ONLY && (next & 3) === KERB_ONLY && !p.wide) return { ky: own.ky, py: OPEN_Y, end: OPEN_Y }; // only the kerb goes on
    // Where the wall ends that a deep pavement runs back to, it goes down to what its shallower neighbour in the open is like, and to the ground behind that.
    const wallEnds = (deep, open) => !p.wide && !(deep & OPEN) && !!(open & OPEN) && deep >> 3 > open >> 3;
    if (wallEnds(st, next)) return { ky: Math.min(own.ky, o.ky), py, end: OPEN_Y, fall: shapeOf(next).fall };
    return { ky: Math.min(own.ky, o.ky), py, end: Math.min(py, (next & 3) === KERB_ONLY || wallEnds(next, st) ? own.end : Math.max(own.end, o.end)) };
  };
  const same = (a, b) => Math.abs(a.ky - b.ky) + Math.abs(a.py - b.py) + Math.abs(a.end - b.end) < 0.005;
  runs.forEach(([t0, t1, st], i) => {
    if (st === NONE) return out.push([t0, t1, st]);
    const own = levelOf(st), beyond = (end) => stateBeyond(ctx, streets, crossings, p, side, end);
    if (p.setts) return out.push([t0, t1, st, own, own]); // level everywhere
    const a = meet(st, own, i ? runs[i - 1][2] : beyond(0)), b = meet(st, own, i + 1 < runs.length ? runs[i + 1][2] : beyond(1));
    const up = !same(a, own), down = !same(b, own), s = Math.min(SLOPE / p.len, (t1 - t0) / (up && down ? 2 : 1)), ta = up ? t0 + s : t0, tb = down ? t1 - s : t1;
    if (up) out.push([t0, ta, st, a, own]);
    if (tb - ta > 1e-6) out.push([ta, tb, st, own, own]);
    if (down) out.push([tb, t1, st, own, b]);
  });
  return out;
}

/** One stretch of a pavement, which its street remembers. Not written inside kerbSide(): `top` would hold on to all that is known there, also the long lists of the whole tile, 1.5 MB for each one ridden past. */
const walkOf = (shape, t0, t1, a, b, back, more) => ({ t0, t1, back, width: (t) => shape.width + rampAt([t0, t1, ...more], t), top: (d, t) => topAt(shape, between(a, b, (t - t0) / (t1 - t0)), d) });
/** slopedRuns() as { t0, t1, st, a, b, corner, more: m that it is deeper at t0 and t1, see slantedBack() }, cut where the kerb goes round a corner: beyond the cut only what the arc doesn't reach is left, for that `corner` is set. */
function cutRuns(ctx, streets, crossings, p, side) {
  const laid = kerbRuns(ctx, streets, crossings, p, side), ramps = p.wide ? slantedBack(laid) : [];
  const cutAt = (r, t) => { const m = r.a && between(r.a, r.b, (t - r.t0) / (r.t1 - r.t0)); return [{ ...r, t1: t, b: m }, { ...r, t0: t, a: m }]; };
  let runs = slopedRuns(ctx, streets, crossings, p, side, laid).map(([t0, t1, st, a, b]) => ({ t0, t1, st, a, b, corner: null, more: [0, 0] }));
  for (const corner of p.corners ?? []) if (corner.side === side && cornerWalk(ctx, streets, crossings, corner.c)) {
    runs = runs.flatMap((r) => {
      const cut = corner.t, [first, last] = corner.atEnd ? [null, corner] : [corner, null];
      if (r.corner || cut <= r.t0) return last && !r.corner ? { ...r, corner } : r;
      if (cut >= r.t1) return first ? { ...r, corner } : r;
      return cutAt(r, cut).map((q, k) => ({ ...q, corner: k ? last : first }));
    });
  }
  for (const [from, to, m0, m1] of ramps) {
    for (const t of [from, to]) runs = runs.flatMap((r) => (t > r.t0 + 1e-6 && t < r.t1 - 1e-6 ? cutAt(r, t) : [r]));
    const more = (t) => rampAt([from, to, m0, m1], t);
    for (const r of runs) if (r.t0 > from - 1e-6 && r.t1 < to + 1e-6) r.more = [more(r.t0), more(r.t1)];
  }
  return runs;
}
/**
 * Avenyn's pavement gets deeper in steps of STEP_W, so where a path or a street passes behind it at an angle, its back went like a staircase. It runs from step to step instead: the points
 * where the street begins to be in the way lie on its edge. The ramps of `runs` as [from, to, m deeper than the run's own state at from, the same at to].
 */
function slantedBack(runs) {
  const ramps = [], steps = (r) => (r && r[2] !== NONE && (r[2] & 3) !== KERB_ONLY ? r[2] >> 3 : NaN), length = (r) => r[1] - r[0];
  runs.forEach((r, i) => {
    const own = steps(r), long = length(r);
    // A step within a flight is a ramp over its whole length. The lowest one is as long as its neighbour, at most half its own; a step on its own is a real corner.
    const ramp = (near, far, beyond) => (steps(near) !== own + 1 ? 0 : steps(beyond) === own - 1 ? long : steps(far) === own + 2 ? Math.min(long / 2, length(near)) : 0);
    const a = ramp(runs[i - 1], runs[i - 2], runs[i + 1]), b = ramp(runs[i + 1], runs[i + 2], runs[i - 1]);
    if (a) ramps.push([r[0], r[0] + a, STEP_W, 0]);
    if (b) ramps.push([r[1] - b, r[1], 0, STEP_W]);
  });
  return ramps;
}
const rampAt = ([from, to, m0, m1], t) => m0 + (m1 - m0) * Math.min(1, Math.max(0, (t - from) / (to - from || 1)));
/** The corners whose arcs are drawn with this side of p: { c, walk }. */
const arcsOf = (ctx, streets, crossings, p, side) => (p.corners ?? []).filter((o) => o.side === side && o.k === 0).map(({ c }) => ({ c, walk: cornerWalk(ctx, streets, crossings, c) })).filter((o) => o.walk);

function kerbSide(ctx, streets, crossings, p, side, out, wear, flat) {
  const frame = framesOf(p, side), walks = ((p.walks ??= {})[side] = []), runs = cutRuns(ctx, streets, crossings, p, side);
  for (const { c, walk } of arcsOf(ctx, streets, crossings, p, side)) cornerArc(ctx, streets, c, walk, out);
  out.down = letDown(p, streets);
  let start = 0; // of the run that the sloping parts belong to
  runs.forEach(({ t0, t1, st, a, b, corner, more }, i) => {
    if (st === NONE) return;
    const goesOn = (r) => r?.st === st && r.corner === corner, first = !goesOn(runs[i - 1]), last = !goesOn(runs[i + 1]);
    if (first) start = t0;
    if (last && !p.setts && !corner) wear.gutter(p, side, start * p.len, t1 * p.len, flat);
    follow(t0, t1, st, a, b, first, last, corner ? corner.c.r - KERB_W : 0, more);
  });

  /** Split a run until its straight edge stays within 2 cm of the ground. */
  function follow(t0, t1, st, a, b, first, last, inside, more) { // a, b: its levels there; first, last: is that end of it seen; inside, more: see emitRun
    const len = (t1 - t0) * p.len, tm = (t0 + t1) / 2;
    if (len > 3 && (len > 16 || Math.abs(ground(tm) - (ground(t0) + ground(t1)) / 2) > 0.02)) {
      const m = between(a, b, 0.5), deep = (more[0] + more[1]) / 2;
      follow(t0, tm, st, a, m, first, false, inside, [more[0], deep]); follow(tm, t1, st, m, b, false, last, inside, [deep, more[1]]);
    } else emitRun(t0, t1, st, a, b, first, last, inside, more);
  }
  function ground(t) {
    const f = frame(t);
    return streetY(ctx, f[0] + f[2] * p.hw, f[1] + f[3] * p.hw);
  }

  /** inside: only what lies further than this from the kerb, m. Beside a corner that is what its arc doesn't reach. more: m that it is deeper at t0 and t1 than its state says. */
  function emitRun(t0, t1, st, a, b, first, last, inside, more) {
    const A = frame(t0), B = frame(t1), va = (p.from + t0 * p.len) / PAVE.size, vb = (p.from + t1 * p.len) / PAVE.size;
    const shape = profile(p, st, A[2], A[3]), [da, db] = more.map((m) => shape.width + m), width = Math.max(da, db), hw = p.hw, back = hw + KERB_W, edge = back + width;
    const pt = (F, d, y) => { const x = F[0] + F[2] * d, z = F[1] + F[3] * d; return [x, paveAt(ctx, ...F, hw, d) + y, z]; };
    const nx = -p.uz * side, nz = p.ux * side; // away from the road
    const ky = (l) => l.ky, low = () => 0, top = (d) => (l) => topAt(shape, l, d);
    // Under the edge of every strip at an end that is seen, a face down to the ground. One across the whole pavement stood out of it like a plank where the ground is not flat.
    const close = (F, dir, d0, y0, d1, y1) => d1 > d0 && quad(out, pt(F, d0, y0), pt(F, d1, y1), pt(F, d1, 0), pt(F, d0, 0), [p.ux * dir, 0, p.uz * dir], GRANITE, MID_UV);
    const UP = [0, 1, 0];
    const strip = (d0, y0, d1, y1, nrm, c, u0, u1) => { // y0, y1: height at a level
      if (inside && d1 < back + inside + 0.01) return;
      if (inside && d0 < back + inside) { u0 += back + inside - d0; d0 = back + inside; y0 = top(inside); }
      if (nrm === UP && first) close(A, -1, d0, y0(a), Math.min(d1, back + da), y1(a));
      if (nrm === UP && last) close(B, 1, d0, y0(b), Math.min(d1, back + db), y1(b));
      if (nrm === UP && d1 > back + Math.min(da, db) + 0.001) return slanted(d0, y0, d1, y1, c, u0, u1);
      quad(out, pt(A, d0, y0(a)), pt(B, d0, y0(b)), pt(B, d1, y1(b)), pt(A, d1, y1(a)), nrm, c, [u0, va, u0, vb, u1, vb, u1, va].map((q, i) => (i % 2 ? q : q / PAVE.size)));
    };
    // The part of a strip before the slanting back of the paving: its corners [share of the way from A to B, m from the middle], cut along that line.
    const slanted = (d0, y0, d1, y1, c, u0, u1) => {
      const over = ([s, d]) => d - back - da - (db - da) * s, ring = [[0, d0], [1, d0], [1, d1], [0, d1]], left = [];
      ring.forEach((q, i) => {
        const o = ring[(i + 1) % 4], q0 = over(q), o0 = over(o), s = q0 / (q0 - o0);
        if (q0 <= 0) left.push(q);
        if (q0 * o0 < 0) left.push([q[0] + (o[0] - q[0]) * s, q[1] + (o[1] - q[1]) * s]);
      });
      const at = ([s, d]) => { const l = between(a, b, s), k = (d - d0) / (d1 - d0); return pt(frame(t0 + (t1 - t0) * s), d, y0(l) + (y1(l) - y0(l)) * k); };
      const uv = ([s, d]) => [(u0 + (u1 - u0) * (d - d0) / (d1 - d0)) / PAVE.size, va + (vb - va) * s];
      for (let i = 1; i + 1 < left.length; i += 2) { const four = [left[0], left[i], left[i + 1], left[i + 2] ?? left[0]]; quad(out, ...four.map(at), UP, c, four.flatMap(uv)); }
    };
    const stone = p.setts ? GUTTER : GRANITE, [k0, k1] = PAVE.kerb, [l0] = PAVE.setts;
    strip(hw, low, hw, ky, [-nx, 0, -nz], stone, k0, k1);            // face towards the road
    if (p.setts) strip(hw, ky, back, ky, UP, stone, l0, l0 + KERB_W); // three straight rows of setts as a gutter
    else strip(hw, ky, back, ky, UP, stone, k0, k1);               // kerbstones, 1 m each
    if (st === KERB_ONLY) { strip(back, ky, back, low, [nx, 0, nz], GRANITE, k0, k1); return; }
    walks.push(walkOf(shape, t0, t1, a, b, back, more));
    // Strips of stone side by side, d metres from the kerb.
    const lay = (kind, from, to, tint = p.setts ? SIDES[p.setts] : PAVING) => {
      const [u0, u1] = PAVE[kind], w = u1 - u0;
      for (let d = from, k = kind === 'granite' ? Math.round(from) : 0; d < to - 0.01; d += w, k++) {
        const e = Math.min(to, d + w);
        strip(back + d, top(d), back + e, top(e), UP, tint, k * PAVE.size + u0, k * PAVE.size + u0 + e - d);
      }
    };
    if (p.wide) { // Avenyn: a field of setts at the kerb, then slabs, a line of long granite slabs and slabs again
      let d = 0;
      for (const [kind, w, tint] of WIDE_STRIPS) { if (d < width) lay(kind, d, Math.min(width, d + w), tint); d += w; }
    } else if (p.setts === 'dark') { // Magasinsgatan: two lines of smooth slabs
      lay('granite', 0, 0.65, SMOOTH); lay('setts', 0.65, 0.95); lay('granite', 0.95, 1.6, SMOOTH); lay('setts', 1.6, width);
    } else if (p.setts === 'slabs') lay('granite', 0, width);
    else if (p.setts === 'mixed') { // slabs, with a band of two rows of setts between every two
      for (let d = 0; d < width; d += 1.12) { lay('granite', d, Math.min(width, d + 0.9), SLABS); if (d + 0.9 < width) lay('setts', d + 0.9, Math.min(width, d + 1.12)); }
    } else if (p.setts?.startsWith('pavers')) lay('slabs', 0, width);
    else if (p.setts) lay('setts', 0, width);
    else if (p.granite ??= inInnerCity(p.ax, p.az) ? 1 : -1, p.granite > 0) {
      // The Gothenburg footway: lines of long granite slabs with small setts between them and on both sides.
      let done = 0;
      for (const line of [0.4, 1.8, 4.2, 5.6]) if (line + 0.9 <= width) { lay('setts', done, line); lay('granite', line, line + 0.9); done = line + 0.9; }
      lay('setts', done, width);
    } else {
      // Elsewhere concrete slabs, with small setts along the foot of the wall; not where it slopes down beyond the end of that.
      const falls = a.end < a.py || b.end < b.py, wa = st & OPEN || inside || falls ? 0 : wallAt(ctx, A, back, edge) - back, wb = wa > 1 ? wallAt(ctx, B, back, edge) - back : 0;
      if (wb > 1 && Math.abs(wa - wb) < 1) {
        const w = PAVE.setts[1] - l0, [u0, u1] = PAVE.slabs, sa = wa - w, sb = wb - w;
        const band = (a0, a1, b0, b1, u, tint) => {
          if (first) close(A, -1, back + a0, a.py, back + a1, a.py);
          if (last) close(B, 1, back + b0, b.py, back + b1, b.py);
          quad(out, pt(A, back + a0, a.py), pt(B, back + b0, b.py), pt(B, back + b1, b.py), pt(A, back + a1, a.py), UP, tint,
            [u, va, u, vb, u + b1 - b0, vb, u + a1 - a0, va].map((q, i) => (i % 2 ? q : q / PAVE.size)));
        };
        for (let d = 0, k = 0; d < Math.max(sa, sb) - 0.01; d += u1 - u0, k++) {
          const e = d + u1 - u0;
          band(Math.min(d, sa), Math.min(e, sa), Math.min(d, sb), Math.min(e, sb), k * PAVE.size + u0, PAVING);
        }
        band(sa, wa, sb, wb, l0, PAVING);
        lay('slabs', Math.max(wa, wb), width); // inside the wall
      } else lay('slabs', 0, width);
    }
    if (!inside || width >= inside + 0.01) quad(out, pt(A, back + da, top(da)(a)), pt(B, back + db, top(db)(b)), pt(B, back + db, 0), pt(A, back + da, 0), [nx, 0, nz], PAVING, [l0, va, l0, vb, l0 + 0.2, vb, l0 + 0.2, va].map((q, i) => (i % 2 ? q : q / PAVE.size)));
  }
}

/**
 * The map cuts streets into parts, which are drawn with square ends. Where p ends at x,z and the next one goes on at an
 * angle, kerb and pavement on the outside of the bend are closed here, from p to its neighbour in the direction of the clock.
 */
function bend(ctx, streets, crossings, p, x, z, out) {
  if (p.setts) return;
  const arms = streets.armsAt(x, z), me = arms.find((a) => a.p === p);
  if (!me) return;
  // Streets that leave in nearly the same direction lie on top of each other there: the outer one counts.
  const beside = 0.4, turns = arms.filter((a) => a !== me).map((a) => ({ a, turn: (Math.atan2(a.uz, a.ux) - Math.atan2(me.uz, me.ux) + 4 * Math.PI) % (2 * Math.PI) })).sort((a, b) => a.turn - b.turn);
  const found = turns.find((t) => t.turn > beside);
  if (!found) return;
  const next = found.a, gap = found.turn - Math.PI, q = next.p;
  if (gap < 0.03 || gap > 1.75 || q.xz === p.xz || q.setts || !q.kerb) return;
  const side = (arm, ex, ez) => {
    const s = arm.p, st = sideAt(ctx, streets, crossings, arm, x, z, ex, ez), kind = st & 3, low = kind === DROPPED;
    return { kind, open: !!(st & OPEN), hw: s.hw + moreAt(arm), ky: low ? DROP_Y + 0.01 : KERB_Y, py: low ? DROP_Y : PAVE_Y, width: kind === KERB_ONLY ? 0 : paveW(s, ex, ez) + (st >> 3) * STEP_W };
  };
  const a = side(me, -me.uz, me.ux), b = side(next, next.uz, -next.ux);
  if (a.kind === NONE || b.kind === NONE) return;
  const from = Math.atan2(me.ux, -me.uz), steps = Math.ceil(gap / 0.3), mix = (u, v, k) => u + (v - u) * k;
  const inner = inInnerCity(x, z), [ownDown, nextDown] = [p, q].map((s) => letDown(s, streets));
  const cut = (k) => {
    const w = from + gap * k, hw = mix(a.hw, b.hw, k), width = mix(a.width, b.width, k), py = mix(a.py, b.py, k), low = mix(a.open ? Math.min(a.py, OPEN_Y) : a.py, b.open ? Math.min(b.py, OPEN_Y) : b.py, k);
    return { ex: Math.cos(w), ez: Math.sin(w), hw, width, ky: mix(a.ky, b.ky, k), down: mix(ownDown, nextDown, k), top: (d) => mix(py, low, Math.min(1, Math.max(0, (d - 0.4) / Math.max(0.1, width - 0.4)))) };
  };
  layArc(ctx, out, steps, cut, (c, d) => [x + c.ex * d, z + c.ez * d], inner);
}

/**
 * Kerb and pavement in an arc, in steps. cut(k): its cross-section at the share k of the way, { ex, ez: away from the middle of the arc, hw, width, ky, down: how far all of it is let down, top }; at(cut, d): the point there,
 * d m from where hw is measured. inwards: 1 if the pavement lies outside the arc, -1 inside it.
 */
function layArc(ctx, out, steps, cut, at, inner, inwards = 1) {
  const [u0, u1] = inner ? PAVE.setts : PAVE.slabs, [k0, k1] = PAVE.kerb, size = PAVE.size;
  const pt = (c, d, y) => { const [px, pz] = at(c, d); return [px, paveY(ctx, px, pz) + y - c.down, pz]; };
  out.down = 0; // each cut has its own
  for (let i = 0; i < steps; i++) {
    const A = cut(i / steps), B = cut((i + 1) / steps), backA = A.hw + KERB_W, backB = B.hw + KERB_W, wide = Math.max(A.width, B.width);
    const [mA, mB] = [[A, backA], [B, backB]].map(([q, d]) => at(q, d + wide / 2)), long = Math.max(0.05, Math.hypot(mA[0] - mB[0], mA[1] - mB[1])), va = i * long / size, vb = va + long / size, away = [(A.ex + B.ex) * inwards, 0, (A.ez + B.ez) * inwards], back = [-away[0], 0, -away[2]], up = [0, 1, 0];
    const kerb = [k0 / size, va, k0 / size, vb, k1 / size, vb, k1 / size, va];
    quad(out, pt(A, A.hw, 0), pt(B, B.hw, 0), pt(B, B.hw, B.ky), pt(A, A.hw, A.ky), back, GRANITE, kerb);
    quad(out, pt(A, A.hw, A.ky), pt(B, B.hw, B.ky), pt(B, backB, B.ky), pt(A, backA, A.ky), up, GRANITE, kerb);
    for (let d = 0, k = 0; d < wide - 0.01; d += u1 - u0, k++) {
      const e = d + u1 - u0, [a0, a1, b0, b1] = [Math.min(d, A.width), Math.min(e, A.width), Math.min(d, B.width), Math.min(e, B.width)], u = k + u0 / size;
      quad(out, pt(A, backA + a0, A.top(a0)), pt(B, backB + b0, B.top(b0)), pt(B, backB + b1, B.top(b1)), pt(A, backA + a1, A.top(a1)), up, PAVING,
        [u, va, u, vb, u + (b1 - b0) / size, vb, u + (a1 - a0) / size, va]);
    }
    const yA = A.width ? A.top(A.width) : A.ky, yB = B.width ? B.top(B.width) : B.ky;
    quad(out, pt(A, backA + A.width, yA), pt(B, backB + B.width, yB), pt(B, backB + B.width, 0), pt(A, backA + A.width, 0), away, PAVING, MID_UV);
  }
}

/**
 * Kerb and pavement round corner c: { width(k), top(k, d): m above the ground there, ky(k), ends }, with k from 0 to 1 along its arc and d in m behind the kerb. Null if one of
 * its streets has none there after all, for a mouth of parking bays or a way down: then the straight kerbs run on.
 */
function cornerWalk(ctx, streets, crossings, c) {
  if (c.walk !== undefined) return c.walk;
  const ends = c.sides.map((o, k) => {
    const p = c.pieces[k];
    if (!p) return null;
    const { t } = o.cut, r = slopedRuns(ctx, streets, crossings, p, o.side).find(([t0, t1]) => t >= t0 && t <= t1);
    if (!r || r[2] === NONE) return null;
    const [x, z, ex, ez] = framesOf(p, o.side)(t), shape = profile(p, r[2], ex, ez), level = between(r[3], r[4], (t - r[0]) / (r[1] - r[0]));
    return { shape, level, width: (r[2] & 3) === KERB_ONLY ? 0 : shape.width, at: (d) => [x + ex * (p.hw + d), z + ez * (p.hw + d)] };
  });
  const [a, b] = ends, mix = (u, v, k) => u + (v - u) * k;
  const walk = a && b ? { ends, width: (k) => Math.min(c.r - KERB_W, mix(a.width, b.width, k)), ky: (k) => mix(a.level.ky, b.level.ky, k), top: (k, d) => mix(topAt(a.shape, a.level, d), topAt(b.shape, b.level, d), k) } : null;
  if (!ctx.baysComing) c.walk = walk; // the parking bays may still change it
  return walk;
}

function cornerArc(ctx, streets, c, walk, out) {
  c.laid = true;
  const [a, b] = walk.ends, { from, turn } = arcOf(c), [da, db] = c.pieces.map((p) => letDown(p, streets));
  const cut = (k) => ({ ex: Math.cos(from + turn * k), ez: Math.sin(from + turn * k), hw: 0, width: walk.width(k), ky: walk.ky(k), down: da + (db - da) * k, top: (d) => walk.top(k, d), end: k ? k === 1 && b : a });
  // It begins and ends exactly as the straight pavements do, whose ends are askew by a bend of the street.
  layArc(ctx, out, Math.ceil(Math.abs(turn) / 0.25), cut, (q, d) => (q.end ? q.end.at(d) : [c.cx + q.ex * (c.r - d), c.cz + q.ez * (c.r - d)]), inInnerCity(c.x, c.z), -1);
}

/** The pavement round a corner at x,z: { y: m above the ground, d: m from the kerbstones, width, nx, nz: away from the street }, or null. laid: only where it is laid already. */
function roundCorner(ctx, streets, crossings, x, z, laid = false) {
  for (const { c, k, behind } of streets.behindCorner(x, z)) {
    if (laid && !(c.laid && c.pieces.every((p) => p.walks))) continue; // and the straight ones that it goes on into
    const walk = cornerWalk(ctx, streets, crossings, c), d = behind - KERB_W;
    if (!walk || d > walk.width(k)) continue;
    const l = Math.max(0.01, c.r - behind);
    return { y: d < 0 ? walk.ky(k) : walk.top(k, d), d, width: walk.width(k), nx: (c.cx - x) / l, nz: (c.cz - z) / l };
  }
  return null;
}

/** m that piece p of a cycle path lies higher at x,z, by a kerb. */
const riseOn = (ctx, p, x, z) => ctx.pathRise?.(x, z, p.ax, p.az, p.bx, p.bz, p.hw) ?? 0;

/** Swedish zebra: 0.5 m bars, 0.5 m gaps, 3 m long in the direction of travel. */
function laneLine(ctx, streets, crossings, p, { off: o0, to = o0, w, dash, gap }, wear, flat) { // to: its offset at the end of the piece
  const rx = -p.uz, rz = p.ux, step = dash + gap, y = (p.kind === CYCLE ? CYCLE_Y : ROAD_Y) + LIFT;
  // An edge line meets that of the next piece in a bend: across, it goes the way that the corner does.
  const [m0, m1] = gap ? [[rx, rz], [rx, rz]] : [(p.m0 ??= miter(p.xz, p.i / 2)), (p.m1 ??= miter(p.xz, p.i / 2 + 1))];
  const rise = (x, z) => riseOn(ctx, p, x, z);
  const offAt = (t) => o0 + ((to - o0) * t) / p.len;
  const stop = (t) => { const off = offAt(t); return streets.unpainted(p, p.ax + p.ux * t + rx * off, p.az + p.uz * t + rz * off, gap === 0); };
  const pt = (t, d) => { const f = t / p.len, o = offAt(t) + d, px = p.ax + p.ux * t + (m0[0] + (m1[0] - m0[0]) * f) * o, pz = p.az + p.uz * t + (m0[1] + (m1[1] - m0[1]) * f) * o; return [px, underStreet(ctx, px, pz, y) + y + (p.kind === CYCLE ? rise(px, pz) : 0), pz]; };
  for (let k = Math.floor(p.from / step); k * step < p.from + p.len; k++) {
    const from = Math.max(0, k * step - p.from), end = Math.min(p.len, k * step + dash - p.from), tm = (from + end) / 2;
    if (end - from < (gap ? (p.newLanes && from === 0) || (p.lastLanes && end === p.len) ? 1 : 0.3 : 0.01)) continue; // no stub of a dash where the lanes change
    // No paint at junctions, on tram tracks or running into a zebra crossing.
    if (crossings.near(p.ax + p.ux * tm, p.az + p.uz * tm, dash / 2 + 2.5, true)) continue;
    const mid = stop(tm), cut = !gap && (stop(from) !== mid || stop(end) !== mid); // an edge line ends right where it meets another
    const climbs = p.kind === CYCLE && [from, tm, end].some((t) => rise(p.ax + p.ux * t + rx * offAt(t), p.az + p.uz * t + rz * offAt(t)) > 0); // to a kerb
    // On a hump a flat dash of 3 m would sink into the asphalt.
    const humped = () => { const [a, b, c] = [from, tm, end].map((t) => pt(t, 0)[1]); return b - (a + c) / 2 > LIFT / 2; };
    const n = climbs ? Math.ceil((end - from) / 0.5) : cut || (gap && !mid && humped()) ? Math.ceil((end - from) / SHORT) : 1;
    for (let i = 0; i < n; i++) {
      const t0 = from + ((end - from) * i) / n, t1 = from + ((end - from) * (i + 1)) / n, no = cut ? stop((t0 + t1) / 2) : mid;
      if (no && !(no === MERGE && k % 2)) continue;
      const half = (no === MERGE ? Math.max(w, MERGE_LINE) : w) / 2;
      wear.paint(flat, pt(t0, -half), pt(t1, -half), pt(t1, half), pt(t0, half), t1 - t0, gap ? hash01(p.id + k) : 0, p.worn);
    }
  }
}
const SHORT = 0.8; // m

/** Stop lines before a crossing with lights: across the right-hand half on both approaches, or the whole of a one-way street on the one that it has. */
function stopLines(ctx, streets, { x, z, p }, wear, flat) {
  if (p.hw < 3 && !KERBED.has(p.cls)) return;
  const from = p.ow ? 0.25 - p.hw : 0.15, to = p.hw - 0.25;
  for (const dir of p.ow ? [p.ow === 1 ? 1 : -1] : [1, -1]) {
    const ux = p.ux * dir, uz = p.uz * dir;
    const pt = (r, b) => { const px = x - uz * r - ux * b, pz = z + ux * r - uz * b; return [px, underStreet(ctx, px, pz, ROAD_Y + LIFT) + ROAD_Y + LIFT, pz]; };
    // Only for traffic coming towards the junction: the street must run straight on for a bit before the line.
    const straight = [3, 7, 11].every((b) => {
      const [qx, , qz] = pt((from + to) / 2, b), o = streets.covering(qx, qz, M_MAJOR);
      return o && Math.abs(o.ux * p.ux + o.uz * p.uz) > 0.95 && !streets.unpainted(o, qx - ux * 0.01, qz - uz * 0.01);
    });
    if (!straight) continue;
    wear.paint(flat, pt(from, 2.8), pt(to, 2.8), pt(to, 3.2), pt(from, 3.2), to - from, hash01(x), p.worn);
  }
}
const MID_UV = Array(8).fill(PAVE.kerb[0] * 1.5 / PAVE.size);

/** Quad a-b-c-d (either way round), wound so that it faces `nrm`. */
function quad(out, a, b, c, d, nrm, col, uv) {
  const v = [a, b, c, d];
  const px = c[0] - a[0], py = c[1] - a[1], pz = c[2] - a[2], qx = d[0] - b[0], qy = d[1] - b[1], qz = d[2] - b[2];
  const flip = (py * qz - pz * qy) * nrm[0] + (pz * qx - px * qz) * nrm[1] + (px * qy - py * qx) * nrm[2] > 0;
  for (const k of flip ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) {
    out.pos.push(v[k][0], v[k][1] - (out.down ?? 0), v[k][2]);
    out.nor.push(nrm[0], nrm[1], nrm[2]);
    out.col.push(col[0], col[1], col[2]);
    out.uv.push(uv[2 * k], uv[2 * k + 1]);
  }
}

// ---------- Instanced furniture.
function* createProps(ctx, group, streets, crossings, points, walls, buildings, stone) {
  const { THREE } = ctx;
  const lambert = clearLens(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const SHELTER = { gone: 1.6, half: [2, 0.8] }; // a shelter is in the way when the camera is nearly under its roof
  const glass = clearLens(new THREE.MeshLambertMaterial({ color: '#bcd6dc', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }), SHELTER);
  const glow = clearLens(new THREE.MeshBasicMaterial());
  const kinds = [], all = new THREE.Object3D(); // shown once the shaders of all kinds are ready
  // Painted steel: in Cinematic it shines, and shows the sky.
  const steel = (size) => {
    if (ctx.quality !== 'cinematic') return clearLens(new THREE.MeshLambertMaterial({ vertexColors: true }), size);
    const m = clearLens(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.3 }), size);
    ctx.sky?.reflect?.(m);
    return m;
  };
  const paint = steel(), shelterPaint = steel(SHELTER), shelterFar = clearLens(new THREE.MeshLambertMaterial({ vertexColors: true }), SHELTER);
  /** near: the detailed model, for what stands within FINE; geo is for the rest. */
  const kind = (geo, mat, items, { shadow = true, near = null, nearMat = paint } = {}) => {
    if (near && items.length) { kind(near(THREE), nearMat, items).from = 0; kinds.at(-1).to = FINE; }
    if (!items.length) return null;
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    mesh.castShadow = shadow;
    mesh.frustumCulled = false; // instances always surround the camera
    mesh.count = 0;
    all.add(mesh);
    if (items[0].color) mesh.setColorAt(0, items[0].color);
    const k = { mesh, items, near: [], from: near ? FINE : 0, to: Infinity };
    kinds.push(k);
    return k;
  };
  const WALKED = (s) => s.cls !== 'steps' && !s.bridge && !(s.level > 0);
  const free = (x, z, mask = M_ALL) => !ctx.blockedAt(x, z) && !streets.covering(x, z, mask);
  const facing = (x, z) => Math.atan2(x, z); // geometry fronts point to +z

  /** Points of a class, moved off the carriageway / out of walls, facing the nearest street. */
  function* placed(cls) {
    const flat = points[cls] || [], res = [];
    for (let i = 0; i < flat.length; i += 2) {
      if (i % 300 === 298) yield;
      let x = flat[i] / 10, z = -flat[i + 1] / 10;
      if (cls === 'waste_basket') [x, z] = beforeWall(x, z);
      const p = streets.nearest(x, z, 25, CARS);
      let rot = hash01(i) * Math.PI * 2;
      if (p) {
        const t = along(p, x, z);
        const cx = p.ax + p.ux * t, cz = p.az + p.uz * t;
        const side = (x - cx) * -p.uz + (z - cz) * p.ux >= 0 ? 1 : -1;
        const nx = -p.uz * side, nz = p.ux * side;
        rot = facing(-nx, -nz);
        if (!free(x, z)) {
          // Between the kerb and the wall there is usually room; otherwise leave the item out.
          const d = [0.7, 1.2, 1.7, 2.5].find((o) => free(cx + nx * (p.hw + o), cz + nz * (p.hw + o)));
          if (d === undefined) continue;
          x = cx + nx * (p.hw + d); z = cz + nz * (p.hw + d);
        }
      } else if (!free(x, z)) continue;
      res.push({ x, z, rot, id: i });
    }
    return res;
  }

  const allBins = yield* placed('waste_basket'), allBoxes = yield* placed('post_box'), allBollards = yield* placed('bollard'), parking = yield* placed('bicycle_parking');
  for (const it of [...allBins, ...allBoxes]) {
    Object.assign(it, offPath(ctx, streets, it.x, it.z));
    [it.x, it.z] = besideBed(it.x, it.z); // the beds reach a little into the paths' room
  }
  yield;
  // A parked bike is longer than its hoop: keep its front wheel off the street where there is room behind.
  for (const r of parking) {
    const p = streets.nearest(r.x, r.z, 12, CARS);
    if (!p) continue;
    const t = along(p, r.x, r.z), dx = r.x - p.ax - p.ux * t, dz = r.z - p.az - p.uz * t, d = Math.sqrt(dx * dx + dz * dz), k = p.hw + 1.15 - d;
    if (k <= 0 || d < 0.1) continue;
    const x = r.x + (dx / d) * k, z = r.z + (dz / d) * k;
    if (free(x, z) && free(x + (dx / d) * 0.85, z + (dz / d) * 0.85)) { r.x = x; r.z = z; }
  }
  yield;
  // Solid for the bike, and in each other's way: footprints of the models below. Bike racks come last, see street-bikes.js.
  const post = (r) => [[0, 0, 0, 0, r]];
  const GLASS = [[-1.9, -0.7, 1.9, -0.7, 0.05], [-1.9, -0.7, -1.9, 0.7, 0.05], [1.9, -0.7, 1.9, 0.7, 0.05]];
  const room = ctx.furniture?.room ?? elbowRoom(ctx); // with the lamps and benches in it
  yield* room.grow();
  const aside = (it) => room.settle(it, post(0.25), (x, z) => free(x, z) && !ctx.nearestRoad(x, z, 0.4, WALKED));
  const bins = allBins.filter(aside), boxes = allBoxes.filter(aside), bollards = allBollards.filter((it) => room.settle(it, post(0.1), () => false, 0));
  kind(binGeo(THREE), lambert, bins, { near: fine.binFine });
  yield;
  kind(postBoxGeo(THREE), lambert, boxes, { near: fine.postBoxFine });
  yield;
  for (const it of bollards) it.stone = onTorget(it.x, it.z);
  kind(bollardGeo(THREE), lambert, bollards.filter((it) => !it.stone), { near: fine.bollardFine });
  kind(bollardStone(THREE, 0.9, '#7f8286'), stone, bollards.filter((it) => it.stone));

  // Where streets for walking begin: granite bollards and the sign.
  const gates = yield* placeGates(ctx, streets, bollards);
  gates.stones = gates.stones.filter((it) => room.settle(it, post(0.14), () => false, 0));
  gates.signs = gates.signs.filter((it) => room.settle(it, post(0.05), () => false, 0));
  kind(bollardStone(THREE), stone, gates.stones);
  yield;
  kind(walkSign(THREE), lambert, gates.signs, { near: walkSignFine });
  yield;

  // On the bare asphalt where streets meet a pole needs an island: is there room for one, along rot?
  const ISLAND = [[0.5, 0], [-0.5, 0], [0.3, 1.3], [0.3, -1.3], [-0.3, 1.3], [-0.3, -1.3]];
  const stands = ({ x, z, rot }) => !ctx.inChink?.(x, z) || ISLAND.every(([a, b]) => free(x + Math.cos(rot) * a + Math.sin(rot) * b, z - Math.sin(rot) * a + Math.cos(rot) * b));
  // Kerbside poles: walk back from the point, against the traffic, until clear of side streets.
  // Preferably not in the middle of a footpath: closer to the crossing or further back, or behind the path.
  function kerbside(x, z, p, dir, from) {
    const ux = p.ux * dir, uz = p.uz * dir;
    let first = null;
    for (const off of [p.hw + 0.55, p.hw + 1.5, p.hw + 2.6, p.hw + 3.8]) for (let b = from; b <= from + 12; b += 1.5) {
      if (first && b > from + 3) break;
      const qx = x - uz * off - ux * b, qz = z + ux * off - uz * b; // right-hand side
      const q = { x: qx, z: qz, rot: facing(-ux, -uz), ux, uz };
      if (!free(qx, qz) || ctx.bridges?.inWater(qx, qz) || streets.walkAt(qx, qz) || !room.fits(q, post(0.08)) || !stands(q)) continue; // on the bank, not on a bridge: free() takes the air beside its railing for deck
      if (!ctx.nearestRoad(qx, qz, 0.6, onFoot) && !onBikeWay(ctx, qx, qz) && !ctx.inChink?.(qx, qz)) return q; // inChink: bare asphalt where streets meet
      first ??= q;
    }
    // Rather on a traffic island beside it than on an island of its own.
    const to = first && ctx.inChink?.(first.x, first.z) && ctx.streetDetails.islands.onto(first.x, first.z), on = to && { ...first, x: to[0], z: to[1] };
    return on && room.fits(on, post(0.08)) ? on : first;
  }

  const signs = [];
  let count = 0;
  for (const c of crossings.list) {
    if (++count % 50 === 0) yield;
    if (c.p.kind !== MAJOR || !c.zebra) continue;
    for (const dir of [1, -1]) { const q = kerbside(c.x, c.z, c.p, dir, 2); if (q) { signs.push(q); room.add(q, post(0.05)); } }
  }
  kind(crossingSignGeo(THREE), lambert, signs, { near: fine.crossingSignFine });
  yield;
  const pathSigns = yield* placePathSigns(ctx, streets, (q) => free(q.x, q.z) && !streets.walkAt(q.x, q.z) && room.fits(q, post(0.05)));
  for (const [what, items] of Object.entries(pathSigns)) {
    for (const q of items) room.add(q, post(0.05));
    kind(pathSign(what)(THREE), lambert, items, { near: pathSignFine(what) });
  }
  const allPathSigns = Object.values(pathSigns).flat();

  const signals = [];
  const taken = new Grid(10);
  const sig = points.traffic_signals || [];
  for (let i = 0; i < sig.length; i += 2) {
    if (i % 60 === 0) yield;
    const x = sig[i] / 10, z = -sig[i + 1] / 10;
    const p = streets.nearest(x, z, 4, CARS);
    if (!p) continue;
    for (const dir of [1, -1]) {
      const q = kerbside(x, z, p, dir, 1);
      if (!q) continue;
      let clash = false;
      for (const o of taken.near(q.x, q.z, 3)) if (Math.hypot(o.x - q.x, o.z - q.z) < 3 && o.ux * q.ux + o.uz * q.uz > 0.5) clash = true;
      if (clash) continue;
      q.phase = phaseOf(q);
      signals.push(q); room.add(q, post(0.08)); taken.insert(q, q.x, q.z, q.x, q.z);
    }
  }
  const signalKind = kind(signalGeo(THREE), lambert, signals, { near: fine.signalFine });
  const lit = signals.length ? new THREE.InstancedMesh(new THREE.CircleGeometry(0.1, 12), glow, signals.length) : null;
  if (lit) { lit.frustumCulled = false; lit.count = 0; all.add(lit); }
  const crossSignals = yield* placeCrossSignals(ctx, crossings.list, signals, (q) => free(q.x, q.z) && !streets.walkAt(q.x, q.z) && room.fits(q, post(0.06)) && !ctx.inChink?.(q.x, q.z));
  const ownPoles = crossSignals.filter((s) => s.own), crossKinds = [], figures = {};
  for (const q of ownPoles) room.add(q, post(0.06));
  for (const what of ['walk', 'ride', 'both']) for (const own of [true, false]) {
    const k = kind(crossSignal(what, own)(THREE), paint, crossSignals.filter((s) => s.what === what && s.own === own));
    if (k) crossKinds.push(k);
  }
  for (const what of ['walk', 'ride']) {
    const n = crossSignals.filter((s) => s.what === what || s.what === 'both').length, m = n ? new THREE.InstancedMesh(lampFigure(THREE, what), glow, n) : null;
    if (m) { m.frustumCulled = false; m.count = 0; all.add(m); figures[what] = m; }
  }
  yield;

  // Stops: a pole everywhere, and a shelter where its footprint fits beside the street or track.
  const stops = [], shelters = [];
  // The walls round the cemeteries are built later, up to a metre beside their line where a path runs along them. Five numbers a point, see cemetery-walls.js.
  const wallLines = new Grid(20), WALL_ROOM = 1;
  for (const { p } of walls) for (let i = 0; i + 5 < p.length; i += 5) {
    const l = [p[i] / 10, -p[i + 1] / 10, p[i + 5] / 10, -p[i + 6] / 10];
    wallLines.insert(l, Math.min(l[0], l[2]), Math.min(l[1], l[3]), Math.max(l[0], l[2]), Math.max(l[1], l[3]));
  }
  const atWall = (x, z) => wallLines.near(x, z, WALL_ROOM).some((l) => distSqToSegment(x, z, ...l) < WALL_ROOM ** 2);
  const mapped = new Grid(20), MAPPED = 10; // m from the point of the stop to a corner
  for (const b of buildings) if (b.c === 'shelter') for (let i = 0, [r] = b.r; i < r.length; i += 2) mapped.insert([r[i] / 10, -r[i + 1] / 10], r[i] / 10, -r[i + 1] / 10, r[i] / 10, -r[i + 1] / 10);
  // Where buses turn on a wide field of asphalt, away from every path, none stands in the middle of it.
  const FIELD = 6, PATHWAYS = new Set(['footway', 'path', 'pedestrian', 'cycleway']); // m
  const lost = ({ x, z }) => !ctx.nearestRoad(x, z, FIELD, (s) => PATHWAYS.has(s.cls)) && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => ctx.onYard?.(x + FIELD * Math.cos(k * Math.PI / 4), z + FIELD * Math.sin(k * Math.PI / 4)));
  const bus = points.bus_stop || [];
  for (let i = 0; i < bus.length; i += 2) {
    if (i % 100 === 0) yield;
    const x = bus[i] / 10, z = -bus[i + 1] / 10;
    const p = streets.nearest(x, z, 15, M_MAJOR | M_RAIL) || streets.nearest(x, z, 15, CARS);
    if (!p) { if (!ctx.blockedAt(x, z)) stops.push({ x, z, rot: 0 }); continue; }
    const t = along(p, x, z), cx = p.ax + p.ux * t, cz = p.az + p.uz * t;
    const lateral = (x - cx) * -p.uz + (z - cz) * p.ux, side = lateral >= 0 ? 1 : -1;
    const nx = -p.uz * side, nz = p.ux * side, rot = facing(-nx, -nz);
    const at = (a, o) => [cx + p.ux * a + nx * o, cz + p.uz * a + nz * o];
    const pole = [0.6, 1.2, Math.abs(lateral) - p.hw].flatMap((o) => [at(0, p.hw + o), at(0.6, p.hw + o)]).find((q) => free(...q) && room.fits({ x: q[0], z: q[1] }, post(0.05)));
    if (pole) { stops.push({ x: pole[0], z: pole[1], rot: rot + Math.PI / 2 }); room.add(stops.at(-1), post(0.05)); }
    const o = Math.max(p.hw + 1.9, Math.abs(lateral));
    // Pavement paths often run right here, and the shelter is solid: rather stand behind the path than on it.
    let spot = null, open = false;
    for (const back of [0, 1.2, 2.4]) for (const a of [3, -3, 6, -6, 9, -9]) {
      if (open) break;
      const [sx, sz] = at(a, o + back), corners = [-2, -1, 0, 1, 2].flatMap((da) => [-0.8, 0.8].map((dd) => at(a + da, o + back + dd)));
      if (!corners.every((q) => free(...q) && !atWall(...q)) || !room.fits({ x: sx, z: sz, rot }, GLASS) || shelters.some((s) => Math.hypot(s.x - sx, s.z - sz) < 6)) continue;
      open = [...corners, [sx, sz]].every((q) => !ctx.nearestRoad(...q, 0.75, WALKED));
      if (open || !spot) spot = { x: sx, z: sz, rot };
    }
    // The map has the real one of many stops, on this side of the street: canopies.js builds that.
    const own = mapped.near(x, z, MAPPED).some(([px, pz]) => Math.hypot(px - x, pz - z) < MAPPED && ((px - cx) * nx + (pz - cz) * nz) > 0);
    if (spot && !own && !lost(spot) && !wideStop(x, z, 1, 0)) { shelters.push(spot); room.add(spot, GLASS); }
  }
  kind(stopPoleGeo(THREE), lambert, stops, { near: fine.stopPoleFine });
  yield;
  // A pole on the bare asphalt where streets meet stands on an island with a kerb.
  const islands = [];
  for (const { x, z, rot } of [...signals, ...signs]) if (ctx.inChink?.(x, z) && !ctx.streetDetails.islands.at(x, z) && !islands.some((q) => Math.hypot(q.x - x, q.z - z) < 1.4)) {
    const foot = thingY(ctx, x, z), up = Math.max(...ISLAND.map(([a, b]) => thingY(ctx, x + Math.cos(rot) * a + Math.sin(rot) * b, z - Math.sin(rot) * a + Math.cos(rot) * b))) - foot + 0.05; // level, and out of the streets round it at its highest corner
    islands.push({ x, z, rot, up });
  }
  kind(islandGeo(THREE), stone, islands);
  const cad = cadParts(ctx), shelterCad = cad.cover(steel(SHELTER));
  const farShelter = kind(shelterGeo(THREE), shelterFar, shelters, { near: fine.shelterFine, nearMat: shelterPaint }), nearShelter = kinds.at(-2);
  yield;
  const shelterGlass = kind(shelterGlassGeo(THREE), glass, shelters, { shadow: false });
  // The shelter designed in CAD takes over once it is there.
  if (farShelter) ctx.later('shelter', async ({ model, add }) => {
    const file = await model('models/shelter.glb'), near = cad.read(file, ctx.quality === 'cinematic' ? 0 : 1, 2.5), far = cad.read(file, 2, 2.5);
    const swap = async (k, geo, mat) => {
      const old = k.mesh, m = new THREE.InstancedMesh(geo, mat, old.instanceMatrix.count);
      m.castShadow = old.castShadow;
      m.frustumCulled = false;
      m.count = 0;
      m.visible = old.visible;
      await add(m, all);
      k.mesh = m;
      all.remove(old); old.geometry.dispose(); old.dispose();
    };
    const print = fine.shelterPrint(THREE);
    print.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(print.attributes.position.array.length), 3));
    await swap(nearShelter, mergeGeometries([near.solid, print]), shelterCad);
    await swap(farShelter, far.solid, shelterFar);
    await swap(shelterGlass, near.glass, glass);
    await swap(light, mergeGeometries([fine.shelterLight(THREE), fine.shelterPoster(THREE, 0.004, 0.3).deleteAttribute('normal')]), lightMat); // its light box shines
    lx = Infinity; // draw them now
  }, { standard: true });
  const lightMat = clearLens(new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), SHELTER);
  const light = kind(fine.shelterLight(THREE), lightMat, shelters, { shadow: false });
  if (light) ctx.sky?.onChange((sky) => { lightMat.color.setScalar(sky.night); light.mesh.visible = sky.night > 0.02; });

  yield;
  for (const [kind, items, parts] of [['bollard', bollards.filter((it) => !it.stone), post(0.1)], ['bollard', bollards.filter((it) => it.stone), post(0.14)],
    ['sign', signs, post(0.05)], ['sign', allPathSigns, post(0.05)], ['signal', signals, post(0.08)], ['signal', ownPoles, post(0.06)], ['stop', stops, post(0.05)], ['shelter', shelters, GLASS],
    ['bollard', gates.stones, post(0.14)], ['sign', gates.signs, post(0.05)]]) ctx.posts.push({ kind, foot: thingY, items, parts });

  const counts = { gateBollards: gates.stones.length, walkSigns: gates.signs.length, bins: bins.length, postBoxes: boxes.length, bollards: bollards.length, crossingSigns: signs.length, pathSigns: allPathSigns.length, signals: signals.length, islands: islands.length, crossSignals: crossSignals.length, stops: stops.length, shelters: shelters.length };
  function* bikes() {
    // The trees have come, some of them a step away from their place on the map: a bin or a post box in a trunk moves over.
    const trunks = new Map(), cell = (x, z) => Math.floor(x / 2) * 8192 + Math.floor(z / 2), boxed = [...bins, ...boxes];
    for (const it of boxed) for (const i of [-1, 1]) for (const j of [-1, 1]) trunks.set(cell(it.x + i, it.z + j), []);
    for (const t of ctx.trees?.list || []) trunks.get(cell(t.x, t.z))?.push(t);
    for (const it of boxed) {
      const { x, z, rot } = it, inTrunk = (u, v) => [-1, 1].some((i) => [-1, 1].some((j) => trunks.get(cell(u + i, v + j))?.some((t) => Math.hypot(t.x - u, t.z - v) < 0.8)));
      if (!inTrunk(x, z)) continue;
      const to = [1, -1, 1.6, -1.6].map((d) => [x + Math.cos(rot) * d, z - Math.sin(rot) * d]).find(([u, v]) => free(u, v) && !inTrunk(u, v) && room.fits({ x: u, z: v }, post(0.25)));
      if (to) { [it.x, it.z] = to; heights.delete(it); room.add(it, post(0.25)); }
    }
    for (const [kind, items] of [['bin', bins], ['postbox', boxes]]) ctx.posts.push({ kind, foot: thingY, items, parts: post(0.25) }); // only now: posts.js and sky-contact.js note once where a thing stands
    yield;
    const hoops = yield* placeHoops(ctx, streets, parking), all = yield* parkBikes(ctx, hoops);
    counts.bikeHoops = hoops.length; counts.parkedBikes = all.length;
    kind(rackGeo(THREE), lambert, hoops, { near: fine.rackFine });
    yield;
    kind(bikeGeo(THREE), lambert, all.filter((b) => !b.low), { near: fine.bikeFine });
    yield;
    kind(bikeGeo(THREE), lambert, all.filter((b) => b.low), { near: fine.lowBikeFine });
    ctx.posts.push({ kind: 'rack', foot: thingY, items: hoops, parts: [[0, -0.35, 0, 0.35, 0.03]] },
      { kind: 'bike', foot: thingY, items: all, parts: ({ lean }) => (Math.abs(lean) > 1 ? [[-0.4 * Math.sign(lean), -0.5, -0.4 * Math.sign(lean), 0.5, 0.35]] : [[0, -0.75, 0, 0.75, 0.08]]) });
    yield;
    const { seats, pots } = yield* placeSeats(ctx, streets);
    counts.seats = seats.length; counts.pots = pots.length;
    kind(seatGeo(THREE), lambert, seats);
    // The pots come with their leaves: a bare stem in summer would look dead.
    const tubs = TUBS.map(([along, out, turn]) => {
      const o = out + ARSENAL.half;
      return { x: ARSENAL.x + along * ARSENAL.ux - o * ARSENAL.uz, z: ARSENAL.z + along * ARSENAL.uz + o * ARSENAL.ux, rot: Math.atan2(-ARSENAL.uz, ARSENAL.ux) + turn };
    });
    ctx.posts.push({ kind: 'planter', foot: thingY, items: tubs, parts: [[-0.3, 0, 0.3, 0, 0.4]] });
    if (pots.length) ctx.later('potted-trees', async ({ texture }) => {
      const map = await texture('materials/leaves.webp', { srgb: true, anisotropy: 2 }), leaves = clearLens(new THREE.MeshLambertMaterial({ name: 'potted-leaves', map, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide }));
      kind(potGeo(THREE), lambert, pots); kind(tubGeo(THREE), lambert, tubs);
      kind(crownGeo(THREE), leaves, pots); kind(ivyGeo(THREE), leaves, tubs);
      ctx.prepare(all, true);
      ctx.posts.push({ kind: 'pot', foot: thingY, items: pots, parts: [[0, 0, 0, 0, 0.42]] });
      lx = Infinity;
    }, { standard: true });
    ctx.posts.push({ kind: 'seat', foot: thingY, items: seats, parts: [[-0.75, 0, 0.75, 0, 0.25]] });
    lx = Infinity; // draw them now
  }

  group.add(all);
  ctx.prepare(all, true);

  const o3 = new THREE.Object3D();
  const RED = new THREE.Color('#ff3020'), AMBER = new THREE.Color('#ffb020'), GREEN = new THREE.Color('#30f070');
  let lx = Infinity, lz = Infinity, clock = 0, tick = 0, known = 0, wasLaid = false;

  /** More of the same shelters, for the tram platforms (tram-platforms.js), which are laid later. rot: their open side faces +z turned by it. */
  if (farShelter) ctx.streetDetails.addShelters = (list) => {
    const more = [...shelters, ...list]; // `shelters` itself is in ctx.posts already
    for (const k of kinds) if (k.items === shelters) k.items = more;
    ctx.posts.push({ kind: 'shelter', foot: thingY, items: list, parts: GLASS });
    lx = Infinity;
  };

  /** How many of the sources of the surface's height are there: they come bit by bit while the city loads. */
  const sources = () => [ctx.floor, ctx.sunkAt, ctx.platformAt, ctx.trackBedAt, ctx.baysAt, ctx.laidAt, ctx.stairAt, ctx.indoorFloor].filter(Boolean).length;
  const heights = new Map(); // thing -> standsAt() of it
  /** Height of what a thing stands on: paving, a path, a tram platform, or a lawn, which lies lower than ctx.heightAt. */
  function standsAt(it) {
    const y = thingY(ctx, it.x, it.z);
    return y + (it.up ?? ctx.floor?.above(it.x, it.z, y) ?? 0); // up: an island under a pole, which finds its own height
  }

  function refill(x, z) {
    for (const k of kinds) {
      let n = 0;
      k.near.length = 0;
      for (const it of k.items) {
        const dx = Math.abs(it.x - x), dz = Math.abs(it.z - z), d = Math.max(dx, dz);
        if (d > VIEW) continue;
        k.near.push(it);
        if (d < k.from || d >= k.to) continue;
        if (!heights.has(it) || ctx.floor?.knows(it.x, it.z)) heights.set(it, standsAt(it)); // further away the floor doesn't know the pavements: 21 cm too low there, which nobody sees
        o3.position.set(it.x, heights.get(it), it.z);
        o3.rotation.set(0, it.rot, it.lean || 0);
        o3.scale.setScalar(it.size || 1);
        o3.updateMatrix();
        k.mesh.setMatrixAt(n, o3.matrix);
        if (it.color) k.mesh.setColorAt(n, it.color);
        n++;
      }
      k.mesh.count = n;
      k.mesh.instanceMatrix.needsUpdate = true;
      if (k.mesh.instanceColor) k.mesh.instanceColor.needsUpdate = true;
    }
  }

  function updateLights() {
    if (!lit) return;
    o3.scale.setScalar(1);
    let n = 0;
    for (const s of signalKind.near) {
      const t = (clock + s.phase) % 24;
      const [y, c] = t < 9 ? [2.55, GREEN] : t < 11 ? [2.83, AMBER] : t < 23 ? [3.11, RED] : [2.83, AMBER];
      const fx = Math.sin(s.rot), fz = Math.cos(s.rot);
      o3.position.set(s.x + fx * 0.175, heights.get(s) + y, s.z + fz * 0.175);
      o3.rotation.set(0, s.rot, 0);
      o3.updateMatrix();
      lit.setMatrixAt(n, o3.matrix);
      lit.setColorAt(n++, c);
    }
    lit.count = n;
    lit.instanceMatrix.needsUpdate = true;
    if (lit.instanceColor) lit.instanceColor.needsUpdate = true;
    for (const what in figures) figures[what].count = 0;
    for (const k of crossKinds) for (const s of k.near) {
      const green = mayCross(clock, s.phase), ground = heights.get(s);
      lampsOf(s, green, (what, x, y, z) => {
        const m = figures[what];
        o3.position.set(x, ground + y, z);
        o3.rotation.set(0, s.rot, 0);
        o3.updateMatrix();
        m.setMatrixAt(m.count, o3.matrix);
        m.setColorAt(m.count++, green ? GREEN : RED);
      });
    }
    for (const what in figures) { const m = figures[what]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  const lights = crossingLights(crossings.list);
  return {
    counts,
    lightAt: (x, z, dx, dz, later = 0) => lights(x, z, clock + later, dx, dz), // for who goes towards (dx, dz); later: in so many seconds
    parkBikes: bikes,
    update(x, z, dt) {
      clock += dt;
      const there = sources(), laid = !!ctx.floor?.knows(x, z);
      if (there !== known) heights.clear();
      if (there !== known || (laid && !wasLaid)) lx = Infinity; // set them down again
      known = there; wasLaid = laid;
      // 12 m, so that models change at least 33 m away.
      const moved = Math.hypot(x - lx, z - lz) > 12;
      if (moved) { lx = x; lz = z; refill(x, z); }
      if (moved || (tick += dt) > 0.5) { tick = 0; updateLights(); }
    },
  };
}

// ---------- Low-poly models. Fronts face +z, origin on the ground.
const binGeo = (T) => model(T, [
  [cyl(T, 0.24, 0.21, 0.8, 8, 0, 0.5, 0), '#35503f'],
  [cyl(T, 0.27, 0.27, 0.07, 8, 0, 1.02, 0), '#22332a'],
  [cyl(T, 0.05, 0.05, 1.0, 5, 0, 0.5, -0.2), '#22332a'],
]);
const postBoxGeo = (T) => model(T, [
  [box(T, 0.08, 0.9, 0.08, 0, 0.45, 0), '#4a4d50'],
  [box(T, 0.48, 0.62, 0.36, 0, 1.15, 0), '#f0b81c'],
  [box(T, 0.52, 0.06, 0.42, 0, 1.49, 0), '#d79f10'],
  [box(T, 0.32, 0.04, 0.02, 0, 1.33, 0.185), '#2a2a2a'],
]);
const bollardGeo = (T) => model(T, [
  [cyl(T, 0.08, 0.1, 0.95, 8, 0, 0.475, 0), '#2d3033'],
  [cyl(T, 0.085, 0.085, 0.1, 8, 0, 0.78, 0), '#d9d9d2'],
]);
const rackGeo = (T) => model(T, [
  [box(T, 0.05, 0.8, 0.05, 0, 0.4, -0.35), '#8b9196'], [box(T, 0.05, 0.8, 0.05, 0, 0.4, 0.35), '#8b9196'], [box(T, 0.05, 0.05, 0.75, 0, 0.8, 0), '#8b9196'],
]);
export const bikeGeo = (T) => {
  // White frame parts take the instance colour; dark ones stay dark.
  const wheel = (z) => new T.TorusGeometry(0.33, 0.022, 3, 12).rotateY(Math.PI / 2).translate(0, 0.35, z);
  const bar = (z0, y0, z1, y1, w = 0.035) => new T.BoxGeometry(w, w, Math.hypot(z1 - z0, y1 - y0)).rotateX(-Math.atan2(y1 - y0, z1 - z0)).translate(0, (y0 + y1) / 2, (z0 + z1) / 2);
  return model(T, [
    [wheel(-0.52), '#1a1a1a'], [wheel(0.52), '#1a1a1a'],
    [bar(-0.05, 0.32, -0.2, 0.86), '#ffffff'], [bar(-0.05, 0.32, 0.38, 0.78), '#ffffff'], [bar(-0.18, 0.76, 0.38, 0.82), '#ffffff'],
    [bar(-0.52, 0.35, -0.05, 0.32), '#ffffff'], [bar(-0.52, 0.35, -0.17, 0.74), '#ffffff'], [bar(0.52, 0.35, 0.36, 0.98), '#ffffff'],
    [box(T, 0.14, 0.05, 0.26, 0, 0.9, -0.22), '#1a1a1a'], [box(T, 0.52, 0.035, 0.035, 0, 1.0, 0.33), '#1a1a1a'],
  ]);
};
const crossingSignGeo = (T) => {
  const tri = new T.CircleGeometry(0.24, 3).rotateZ(Math.PI / 2).translate(0, 2.4, 0.032);
  return model(T, [
    [cyl(T, 0.03, 0.03, 2.75, 5, 0, 1.375, 0), '#8b9196'],
    [box(T, 0.6, 0.6, 0.02, 0, 2.45, 0.02), '#1f56a8'],
    [tri, '#f4f4f0'],
    // Walking figure: head, body, two legs.
    [new T.CircleGeometry(0.025, 6).translate(0.005, 2.505, 0.036), '#1a1a1a'],
    [box(T, 0.04, 0.1, 0.004, 0, 2.425, 0.035), '#1a1a1a'],
    [new T.BoxGeometry(0.025, 0.1, 0.004).rotateZ(0.45).translate(0.025, 2.335, 0.035), '#1a1a1a'],
    [new T.BoxGeometry(0.025, 0.1, 0.004).rotateZ(-0.45).translate(-0.025, 2.335, 0.035), '#1a1a1a'],
  ]);
};
const islandGeo = (T) => {
  const slab = (hw, half, y0, y1) => new T.ExtrudeGeometry(new T.Shape().absarc(0, half - hw, hw, 0, Math.PI).absarc(0, hw - half, hw, Math.PI, 2 * Math.PI), { depth: y1 - y0, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
  return model(T, [[slab(0.5, 1.4, -0.3, 0.12), '#a7a59f'], [slab(0.36, 1.26, 0.12, 0.13), '#8b8a86']]);
};
const signalGeo = (T) => {
  const parts = [
    [cyl(T, 0.055, 0.07, 3.3, 6, 0, 1.65, 0), '#5d6368'],
    [box(T, 0.32, 0.96, 0.2, 0, 2.83, 0.06), '#17191b'],
    [box(T, 0.12, 0.2, 0.1, 0, 1.1, 0.08), '#e0b21e'], // push button
  ];
  for (const y of [2.55, 2.83, 3.11]) parts.push([new T.CircleGeometry(0.1, 10).translate(0, y, 0.165), '#30363a']);
  return model(T, parts);
};
const stopPoleGeo = (T) => model(T, [
  [cyl(T, 0.035, 0.035, 2.8, 6, 0, 1.4, 0), '#6d7276'],
  [box(T, 0.5, 0.5, 0.04, 0, 2.55, 0), '#2a66a5'],
  [box(T, 0.34, 0.16, 0.05, 0, 2.57, 0), '#f4f4f0'],
  [box(T, 0.36, 0.55, 0.04, 0, 1.5, 0), '#e9e9e4'],
]);
const shelterGeo = (T) => {
  const parts = [[box(T, 4, 0.1, 1.6, 0, 2.45, 0), '#3b4146'], [box(T, 2.4, 0.06, 0.4, -0.5, 0.5, -0.45), '#8a6a45']];
  for (const x of [-1.9, 1.9]) for (const z of [-0.7, 0.7]) parts.push([box(T, 0.08, 2.4, 0.08, x, 1.2, z), '#3b4146']);
  for (const x of [-1.5, 0.5]) parts.push([box(T, 0.06, 0.5, 0.3, x, 0.25, -0.45), '#3b4146']);
  for (const y of [0.3, 2.2]) parts.push([box(T, 3.8, 0.05, 0.05, 0, y, -0.7), '#3b4146']);
  parts.push([box(T, 0.7, 0.9, 0.04, 1.35, 1.45, -0.64), '#eceae2']); // timetable
  return model(T, parts);
};
const shelterGlassGeo = (T) => model(T, [
  [box(T, 3.7, 1.85, 0.02, 0, 1.25, -0.7), '#ffffff'],
  [box(T, 0.02, 1.85, 1.3, -1.9, 1.25, 0), '#ffffff'],
  [box(T, 0.02, 1.85, 1.3, 1.9, 1.25, 0), '#ffffff'],
]);
