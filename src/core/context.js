// The shared game context handed to every feature. Features talk to the world ONLY
// through this object, so many agents can add features without editing each other's files.
import * as THREE from 'three';
import { Grid } from './spatial.js';
import { pointInRing, ringBounds, ringTester } from './geo.js';
import { createRoadIndex } from './road-index.js';
import { fetchLayer } from './layers.js';
import { readQuality } from './quality.js';
import { createLater } from './later.js';
import { createSpareTime } from './spare-time.js';
import { createMaterials } from './materials.js';

// Downloads that start immediately; keep in step with the preloads in index.html.
// 'places' is fetched on first use.
const LAYERS = ['meta', 'buildings', 'roads', 'water', 'landuse', 'furniture', 'roofs'];

export function createContext({ renderer, scene, camera, onProgress }) {
  const t0 = performance.now();
  const fetches = {};
  // Start every download immediately; features await the ones they need.
  for (const name of LAYERS) fetches[name] = fetchLayer(name);

  const updaters = [], time = createSpareTime();
  const colliders = new Grid(40);
  const roads = createRoadIndex();
  const passFns = [];
  const roofFns = [];
  const raised = new Grid(40); // {fn, box}, see raiseGround
  let heightFn = () => 0;
  /** May the bike go through this collider? A plain loop: a function made here would be garbage in every one of thousands of calls. */
  const passes = (x, z, c) => { for (const fn of passFns) if (fn(x, z, c)) return true; return false; };

  const ctx = {
    THREE, renderer, scene, camera,
    /** 'standard' | 'cinematic'. Fixed while the city runs, so read it once in init. See quality.js. */
    quality: readQuality(),
    /** Milestones in ms since page start, e.g. timings.ready. Read by tests and the "make it faster" job. */
    timings: { contextCreated: Math.round(t0) },
    /** Free-form debug counters features can fill in (shown by tests). */
    stats: {},

    /** Load a data layer: 'meta' | 'buildings' | 'roads' | 'water' | 'landuse' | 'furniture' | 'roofs' | 'places'. */
    load(name) {
      if (!fetches[name]) fetches[name] = fetchLayer(name);
      return fetches[name];
    },

    /**
     * Cinematic only: run job({ texture, model, add, pause }) after the game is playable, for heavy textures, models
     * and geometry. Does nothing in Standard. See later.js.
     */
    later(name, job, options) { extras.later(name, job, options); },
    _startLater() { extras.start(); },
    /** Photographed brick, plaster, asphalt, ... for any shader: see materials.js. */
    materials: null,

    /** Surface height (m) at world x,z, bridge decks included (see features/bridges.js: heightAt(x, z, y), groundAt). A terrain feature may replace it with setHeightFn. */
    heightAt(x, z) {
      let h = heightFn(x, z);
      for (const { fn, box } of raised.at(x, z)) if (x >= box.minx && x <= box.maxx && z >= box.minz && z <= box.maxz) h = fn(x, z, h);
      return h;
    },
    setHeightFn(fn) { heightFn = fn; },
    /** The hill alone, without what raiseGround has put on it. */
    bareAt(x, z) { return heightFn(x, z); },
    /**
     * Something to stand on above the ground, a stair or terrace: fn(x, z, below) gives the height there, `below` being what it was.
     * box: {minx, minz, maxx, maxz} round all of it; fn is asked only in there. Give one: the height is asked for thousands of times a frame.
     */
    raiseGround(fn, box) {
      if (box) return raised.insert({ fn, box }, box.minx, box.minz, box.maxx, box.maxz);
      const under = heightFn;
      heightFn = (x, z) => fn(x, z, under(x, z));
    },

    /** Register a per-frame callback fn(dt, ctx). */
    onUpdate(fn) { updaters.push(fn); },
    _update(dt) { time.frame(); for (const fn of updaters) fn(dt, ctx); },

    /**
     * For work that goes on while the player rides; call it once per frame from onUpdate. Runs step() until it returns
     * true (finished) or this feature's part of the frame is used up, and returns whether it finished. See spare-time.js.
     * weight: more than 1 for what the player misses most.
     */
    spare(step, weight = 1) {
      ctx.placing = true;
      try { return time.spare(step, weight); } finally { ctx.placing = false; }
    },
    /** True inside spare(): blockedAt leaves out trams and cars then, or a lamp would step aside for a tram that passes. */
    placing: false,

    /**
     * Static obstacles the bike cannot enter. ring: Float64Array [x,z,...] in world metres.
     * kind: 'building' | 'water' | anything else a feature wants to introduce.
     */
    addCollider(ring, kind = 'building', data = null) {
      const b = ringBounds(ring);
      colliders.insert({ ring, kind, data, ...b }, b.minx, b.minz, b.maxx, b.maxz);
    },
    /** Thin things the bike bumps into but the camera ignores (all but parked cars, see ctx.parkedAt in traffic/parked.js): push({ kind, items, parts }), see features/posts.js. */
    posts: [],
    /** Register fn(x, z, collider) => true to let the bike through a collider (e.g. bridges over water). */
    addPassRule(fn) { passFns.push(fn); },
    /** Returns the collider blocking (x, z), or null. */
    blockedAt(x, z) {
      for (const c of colliders.at(x, z)) {
        if (x < c.minx || x > c.maxx || z < c.minz || z > c.maxz) continue;
        // The river has hundreds of corners and is asked about constantly: index big rings on first use.
        if (c.ring.length > 96 ? !(c.inside ??= ringTester(c.ring))(x, z) : !pointInRing(x, z, c.ring)) continue;
        if (!passes(x, z, c)) return c;
      }
      return null;
    },

    /** fn(x, z): a roof one can ride under there, as {under, top} (heights of its two sides), or null. */
    addRoof(fn) { roofFns.push(fn); },
    /** The roof over (x, z) that one can ride under, or null under the open sky. */
    roofAt(x, z) {
      for (const fn of roofFns) { const r = fn(x, z); if (r) return r; }
      return null;
    },

    /** Road/path centrelines for snapping & names. seg: {xz: Float64Array, cls, name, bridge, ...}. */
    addRoad(seg) { roads.add(seg); },
    /** Nearest road segment within r metres: {seg, dist, x, z, dir} or null. filter(seg) optional. */
    nearestRoad(x, z, r = 50, filter = null) { return roads.nearest(x, z, r, filter); },
    /** The same for thousands of spots in rows, one close to the next (for scattered ones it is slower): const ask = ctx.roadsNearby(filter), then ask(x, z, r) => { seg, dist } or null. Read it at once: the next answer overwrites it. */
    roadsNearby(filter = null) { return roads.nearby(filter); },

    /**
     * Compile the shaders of a mesh that will only be made when the player comes near, before that: see
     * warm-programs.js. `what`: a mesh like it (`likeMesh`), or a function that compiles one program.
     * `hold`: `what` is a mesh or group about to be drawn; keep it hidden until its shaders are ready.
     */
    prepare(what, hold = false) { ctx._prepare.push([what, hold]); },
    _prepare: [],

    /** Work that goes on (in a worker) while later features build. Boot waits for it before the first frame. */
    background(name, promise) {
      promise.catch(() => {}); // reported by boot
      ctx._background.push([name, promise]);
    },
    _background: [],

    /** Shared mutable state for the player; owned by src/bike/bike.js. */
    player: null,
    /** 'loading' | 'fly' | 'landing' | 'ride' */
    mode: 'loading',

    progress(msg, frac) { onProgress?.(msg, frac); },
    mark(name) { ctx.timings[name] = Math.round(performance.now()); },
  };
  const extras = createLater(ctx);
  ctx.materials = createMaterials(ctx);
  return ctx;
}
