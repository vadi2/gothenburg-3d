// The shared game context handed to every feature. Features talk to the world ONLY
// through this object, so many agents can add features without editing each other's files.
import * as THREE from 'three';
import { Grid } from './spatial.js';
import { pointInRing, ringBounds, ringTester, distSqToSegment } from './geo.js';
import { fetchLayer } from './layers.js';
import { readQuality } from './quality.js';
import { createLater } from './later.js';

// Downloads that start immediately; keep in step with the preloads in index.html.
// 'places' is fetched on first use.
const LAYERS = ['meta', 'buildings', 'roads', 'water', 'landuse', 'furniture'];

export function createContext({ renderer, scene, camera, onProgress }) {
  const t0 = performance.now();
  const fetches = {};
  // Start every download immediately; features await the ones they need.
  for (const name of LAYERS) fetches[name] = fetchLayer(name);

  const updaters = [];
  const colliders = new Grid(40);
  const roadIndex = new Grid(30);
  const passFns = [];
  const roofFns = [];
  let heightFn = () => 0;

  const ctx = {
    THREE, renderer, scene, camera,
    /** 'standard' | 'cinematic'. Fixed while the city runs, so read it once in init. See quality.js. */
    quality: readQuality(),
    /** Milestones in ms since page start, e.g. timings.ready. Read by tests and the "make it faster" job. */
    timings: { contextCreated: Math.round(t0) },
    /** Free-form debug counters features can fill in (shown by tests). */
    stats: {},

    /** Load a data layer: 'meta' | 'buildings' | 'roads' | 'water' | 'landuse' | 'furniture' | 'places'. */
    load(name) {
      if (!fetches[name]) fetches[name] = fetchLayer(name);
      return fetches[name];
    },

    /**
     * Cinematic only: run job({ texture, model, add, pause }) after the game is playable, for heavy textures, models
     * and geometry. Does nothing in Standard. See later.js.
     */
    later(name, job) { extras.later(name, job); },
    _startLater() { extras.start(); },

    /** Surface height (m) at world x,z, bridge decks included (see features/bridges.js: heightAt(x, z, y), groundAt). A terrain feature may replace it with setHeightFn. */
    heightAt: (x, z) => heightFn(x, z),
    setHeightFn(fn) { heightFn = fn; },

    /** Register a per-frame callback fn(dt, ctx). */
    onUpdate(fn) { updaters.push(fn); },
    _update(dt) { for (const fn of updaters) fn(dt, ctx); },

    /**
     * Static obstacles the bike cannot enter. ring: Float64Array [x,z,...] in world metres.
     * kind: 'building' | 'water' | anything else a feature wants to introduce.
     */
    addCollider(ring, kind = 'building', data = null) {
      const b = ringBounds(ring);
      colliders.insert({ ring, kind, data, ...b }, b.minx, b.minz, b.maxx, b.maxz);
    },
    /** Thin things the bike bumps into but the camera ignores: push({ kind, items, parts }), see features/posts.js. */
    posts: [],
    /** Register fn(x, z, collider) => true to let the bike through a collider (e.g. bridges over water). */
    addPassRule(fn) { passFns.push(fn); },
    /** Returns the collider blocking (x, z), or null. */
    blockedAt(x, z) {
      for (const c of colliders.at(x, z)) {
        if (x < c.minx || x > c.maxx || z < c.minz || z > c.maxz) continue;
        // The river has hundreds of corners and is asked about constantly: index big rings on first use.
        if (c.ring.length > 96 ? !(c.inside ??= ringTester(c.ring))(x, z) : !pointInRing(x, z, c.ring)) continue;
        if (passFns.some((fn) => fn(x, z, c))) continue;
        return c;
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
    addRoad(seg) {
      const b = ringBounds(seg.xz);
      roadIndex.insert(seg, b.minx - 1, b.minz - 1, b.maxx + 1, b.maxz + 1);
    },
    /** Nearest road segment within r metres: {seg, dist, x, z} or null. filter(seg) optional. */
    nearestRoad(x, z, r = 50, filter = null) {
      let best = null, bd = r * r;
      const seen = new Set();
      for (const s of roadIndex.near(x, z, r)) {
        if (seen.has(s)) continue; seen.add(s);
        if (filter && !filter(s)) continue;
        const p = s.xz;
        for (let i = 0; i < p.length - 2; i += 2) {
          const d = distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]);
          if (d < bd) {
            bd = d;
            const ax = p[i], az = p[i + 1], dx = p[i + 2] - ax, dz = p[i + 3] - az;
            const l2 = dx * dx + dz * dz;
            const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
            best = { seg: s, dist: Math.sqrt(d), x: ax + t * dx, z: az + t * dz, dir: Math.atan2(dx, dz) };
          }
        }
      }
      return best;
    },

    /**
     * Compile the shaders of a mesh that will only be made when the player comes near, before that: see
     * warm-programs.js. `what`: a mesh like it (`likeMesh`), or a function that compiles one program.
     */
    prepare(what) { ctx._prepare.push(what); },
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
  return ctx;
}
