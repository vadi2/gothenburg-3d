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
import { loading } from './loading.js';

// Downloads that start immediately; keep in step with the preloads in index.html.
// 'places' is fetched on first use.
const LAYERS = ['meta', 'buildings', 'roads', 'water', 'landuse', 'furniture', 'roofs'];
const MANY = 96; // numbers in an outline. One with more, like the river, gets an index and goes only into the squares it touches

export function createContext({ renderer, scene, camera, onProgress }) {
  const t0 = performance.now();
  const fetches = {};
  // Start every download immediately; features await the ones they need.
  for (const name of LAYERS) { fetches[name] = fetchLayer(name); fetches[name].catch(() => {}); } // reported by who needs it

  const updaters = [], owners = [], broken = new Set(), time = createSpareTime(() => loading.active);
  let building = '', busy = ''; // the feature that is being built, and the one whose turn it is in this frame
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
     * Cinematic only: run job({ texture, model, add, pause, frame }) once the features are built, for heavy textures, models
     * and geometry. The loading screen waits for it. Does nothing in Standard. See later.js.
     */
    later(name, job, options) { extras.later(name, job, options); },
    _startLater() { extras.start(); },
    /** Photographed brick, plaster, asphalt, ... for any shader: see materials.js. */
    materials: null,

    /** Surface height (m) at world x,z, bridge decks included (see features/bridges.js: heightAt(x, z, y), groundAt). A terrain feature may replace it with setHeightFn. */
    heightAt(x, z, y) {
      let h = heightFn(x, z, y);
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
      heightFn = (x, z, y) => fn(x, z, under(x, z, y));
    },

    /** Register a per-frame callback fn(dt, ctx). name: whose it is, for stutter.js; give it only in what starts by itself, after all features are built. */
    onUpdate(fn, name = building || busy || 'other') { updaters.push(fn); owners.push(name); },
    _update(dt) {
      time.frame();
      const took = ctx._took, { programs } = renderer.info; // for stutter.js: ms each of them takes, and how many shader programs there are after it
      for (let i = 0, t = performance.now(); i < updaters.length; i++) {
        busy = owners[i];
        if (ctx._idle?.has(busy)) continue;
        // One broken feature must neither keep the city from starting nor stop the picture afterwards. It is said once, not in every frame.
        try { updaters[i](dt, ctx); } catch (err) { if (!broken.has(i)) { broken.add(i); ctx._lost.add(busy); reportError(err); } }
        const now = performance.now();
        if (took) { took[i] = now - t; ctx._built[i] = programs.length; }
        t = now;
      }
      busy = '';
    },
    _building(name) { building = name; },
    /** Runs fn as if it were that feature: what it registers is counted as its. */
    _as(name, fn) { const was = building; building = name; try { return fn(); } finally { building = was; } },
    _owners: owners, // the feature each updater belongs to
    _took: null, _built: null,
    _idle: null, // a test's Set of features that stand still, see LOOKS in tests/lib/city-page.mjs
    /** ms of work done in spare() in this frame. */
    _spared: time.spent,

    /**
     * For work that goes on while the player rides; call it once per frame from onUpdate. Runs step() until it returns
     * true (finished), says that it waits for others (waiting() in spare-time.js) or this feature's part of the frame is used up. Returns whether it finished.
     * weight: more than 1 for what the player misses most.
     */
    spare(step, weight = 1) {
      ctx.placing = true;
      try {
        if (!loading.active) return time.spare(step, weight);
        const t = performance.now(), finished = time.spare(step, weight);
        loading.did(busy, performance.now() - t, finished);
        return finished;
      } finally { ctx.placing = false; }
    },
    /** True inside spare(): blockedAt leaves out trams and cars then, or a lamp would step aside for a tram that passes. */
    placing: false,

    /**
     * Static obstacles the bike cannot enter. ring: Float64Array [x,z,...] in world metres.
     * kind: 'building' | 'water' | anything else a feature wants to introduce.
     */
    addCollider(ring, kind = 'building', data = null) {
      const c = { ring, kind, data, inside: null, ...ringBounds(ring) };
      if (ring.length <= MANY) { colliders.insert(c, c.minx, c.minz, c.maxx, c.maxz); return; }
      c.inside = ringTester(ring);
      colliders.insertRing(c, ring, c.inside);
    },
    /** Thin things the bike bumps into but the camera ignores: push({ kind, items, parts }), see features/posts.js. */
    posts: [],
    /** Names of the features whose railings and bollards along the streets are still to come, and may yet: the parked cars wait for these, and nearly all that stands beside the streets waits for the cars. */
    postsComing: new Set(),
    /** Register fn(x, z, collider) => true to let the bike through a collider (e.g. bridges over water). */
    addPassRule(fn) { passFns.push(fn); },
    /** Returns the collider blocking (x, z), or null. */
    blockedAt(x, z) {
      for (const c of colliders.at(x, z)) {
        if (x < c.minx || x > c.maxx || z < c.minz || z > c.maxz) continue;
        if (c.inside ? !c.inside(x, z) : !pointInRing(x, z, c.ring)) continue;
        if (!passes(x, z, c)) return c;
      }
      return null;
    },

    /**
     * fn(x, z): a roof one can ride under there, as {under, top} (heights of its two sides), or null.
     * box: {minx, minz, maxx, maxz} round all of it, if it stands in one place: fn is asked only in there. A landing asks for hundreds of spots.
     */
    addRoof(fn, box) { roofFns.push(box ? (x, z) => (x < box.minx || x > box.maxx || z < box.minz || z > box.maxz ? null : fn(x, z)) : fn); },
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

    /**
     * Work of your own (a worker, a promise) that goes on while later features build. Boot waits for it before it goes on, and the
     * loading screen for what comes later. Downloads, spare() and later() are waited for by themselves: see loading.js.
     */
    background(name, promise) {
      loading.wait(name, promise);
      const tell = ctx._report; // once boot has gone through its list
      promise.catch((err) => tell?.(name, err));
      if (!tell) ctx._background.push([name, promise]);
    },
    _background: [],
    _report: null,
    /**
     * Did this feature break, or was it given up? Whoever waits for something of another asks `ctx.theirs || ctx.lost('their name')`, or it
     * waits for ever, and so does all that waits for it, without a word. A limit in rounds or seconds is wrong: see tests/loading-order.mjs.
     */
    lost(name) { return ctx._lost.has(name); },
    _lost: new Set(),
    /** The loading screen stays while busy() is true: for work that has no promise. */
    waitFor(name, busy) { loading.watch(name, busy); },
    /**
     * Forgets, once the whole city stands (not if something was given up, which may still be at work), what only its building needed: clear() empties a list or a property of ctx. A function that lives on, like the one of
     * an updater, keeps everything its maker had at hand, and the browser looks at all of that whenever it clears up, which stops the picture.
     */
    whenBuilt(clear) { ctx._scraps.push(clear); },
    _scraps: [],
    /** What is still to come: see loading.js. */
    loading,

    /** Shared mutable state for the player; owned by src/bike/bike.js. */
    player: null,
    /** 'loading' | 'fly' | 'landing' | 'ride' */
    mode: 'loading',

    /** A few words for the loading screen. The bar moves by itself. */
    progress(msg) { onProgress?.(msg); },
    mark(name) { ctx.timings[name] = Math.round(performance.now()); },
  };
  const extras = createLater(ctx);
  ctx.materials = createMaterials(ctx);
  return ctx;
}
