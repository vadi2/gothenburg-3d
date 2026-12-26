// Robot rider: a fleet of robot cyclists that ride the real game (real bike physics, real colliders)
// to random destinations and write down every place they get into trouble.
// Build must already exist (npm run build). Docs: docs/robot-rider.md
// Usage: node tests/robot-rider.mjs [--riders 240] [--seconds 300] [--pages 3] [--seed 1] [--top 20]
//        [--budget 180] [--shots 4] [--out test-results] [--only buildings,water,roads] [--max-stuck N]
import { spawn, execSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';

const { values: a } = parseArgs({ options: {
  riders: { type: 'string', default: '240' },   // robots; each lands somewhere else on the map
  seconds: { type: 'string', default: '300' },  // simulated seconds per robot
  pages: { type: 'string', default: String(Math.max(1, Math.min(3, availableParallelism() - 1))) },
  seed: { type: 'string', default: '1' },
  top: { type: 'string', default: '20' },
  budget: { type: 'string', default: '180' },   // wall-clock seconds after which no new robot starts
  shots: { type: 'string', default: '4' },      // screenshots of the worst places
  out: { type: 'string', default: 'test-results' },
  only: { type: 'string' },                     // passed on as ?only=
  'max-stuck': { type: 'string' },              // exit 1 if more stuck places than this (for CI)
} });
const opt = Object.fromEntries(['riders', 'seconds', 'pages', 'seed', 'top', 'budget', 'shots'].map((k) => {
  const n = Number(a[k]);
  if (!Number.isFinite(n) || n < 0) throw new Error(`--${k} must be a number, got "${a[k]}"`);
  return [k, n];
}));
const maxStuck = a['max-stuck'] === undefined ? Infinity : Number(a['max-stuck']);
if (Number.isNaN(maxStuck)) throw new Error('--max-stuck must be a number');
if (!existsSync('dist/index.html')) { console.error('No dist/ — run "npm run build" first.'); process.exit(1); }

// What each cause means for whoever fixes it.
const CAUSES = {
  'water-hole': 'Land inside a hole (island) of a water polygon: the collider only uses the outer ring. Test holes too.',
  'bridge-gap': 'Road is flagged as bridge but the water still blocks it: widen/lengthen the bridge pass rule.',
  'unbridged-water': 'Road crosses water without a bridge flag in the data: add a pass rule, or fix the water outline.',
  'overhead-building': 'Building part starts above the ground (min height > 0): the bike should pass underneath.',
  'canopy': 'Roof/canopy/shelter footprint: should not be a solid collider at street level.',
  'courtyard': 'Road in a courtyard: the building collider ignores its inner rings. Test holes too.',
  'bridge-over-building': 'Raised road over a building footprint: colliders ignore the road level.',
  'passage': 'Road goes through a building (portal, arcade, indoor walkway): needs a pass rule along the road.',
  'clipped-corner': 'Building footprint overlaps the edge of the road for a few metres: trim the collider or let roads win.',
  'near-wall': 'Road centreline is free but runs within bike width of the collider: robot scrapes or wedges on it.',
  'squeeze': 'Colliders on both sides closer than the bike is wide.',
  'traffic': 'A car, bus or tram stood in the way for 15 s: a jam the bike cannot get past.',
  'tree': 'A tree trunk in the way (ctx.postAt): the tree stands in the road.',
  'other-collider': 'Blocked by a collider that is neither building nor water: see its kind.',
  'no-collider': 'No static collider here: a moving object, or the robot could not steer the bend.',
};

// ------------------------------------------------------------------ code that runs inside the page

/** Runs before the game's scripts: records every road and collider the features register. */
function hookGame() {
  const rec = (window.__robot = { roads: [], water: [], updaters: [] });
  let game;
  Object.defineProperty(window, '__game', { configurable: true, get: () => game, set(g) {
    game = g;
    const { addRoad, addCollider, onUpdate } = g.ctx;
    g.ctx.onUpdate = (fn) => { rec.updaters.push(fn); return onUpdate(fn); };
    g.ctx.addRoad = (s) => { rec.roads.push(s); return addRoad(s); };
    g.ctx.addCollider = (ring, kind = 'building', data = null) => {
      if (kind === 'water') {
        let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        for (let i = 0; i < ring.length; i += 2) { x0 = Math.min(x0, ring[i]); x1 = Math.max(x1, ring[i]); z0 = Math.min(z0, ring[i + 1]); z1 = Math.max(z1, ring[i + 1]); }
        rec.water.push({ ring, data, x0, z0, x1, z1 });
      }
      return addCollider(ring, kind, data);
    };
  } });
}

/** Runs once the game is ready: builds the road graph and defines scan(), ride() and shot(). */
function setupRobot() {
  const { ctx } = window.__game, R = window.__robot, P = ctx.player;
  ctx.renderer.setAnimationLoop(null); // from here on we step the game ourselves, faster than real time
  // Nobody is watching, so 2D canvases (the maps on the signs) do not draw either. shot() turns them back on.
  const C2D = CanvasRenderingContext2D.prototype, drawing = {};
  for (const k of ['drawImage', 'fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'putImageData']) { drawing[k] = C2D[k]; C2D[k] = () => {}; }
  const DT = 1 / 30, r1 = (v) => Math.round(v * 10) / 10;
  // The bike steps at 30 Hz. Everything else (traffic, signs, culling...) steps at 10 Hz, the slowest rate
  // the real game allows, so that this tester stays fast as features are added.
  const bikeStep = R.updaters.find((fn) => String(fn).includes('autopilot'));
  if (!bikeStep) throw new Error('bike update not found: does src/bike/bike.js still read player.autopilot in ctx.onUpdate?');
  const others = R.updaters.filter((fn) => fn !== bikeStep);
  let tick = 0;
  const step = () => {
    bikeStep(DT, ctx);
    if (++tick % 3 === 0) for (const fn of others) fn(3 * DT, ctx);
  };
  const SKIP = new Set(['motorway', 'trunk', 'steps']);
  const rideable = (s) => !SKIP.has(s.cls);
  const isBridge = (s) => s.bridge || s.level > 0;
  const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));

  // --- road graph: every vertex is a node, shared vertices join segments, but not a bridge and the street below it
  const ids = new Map(), nx = [], nz = [], ny = [], adj = [];
  const spot = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`, groundAt = ctx.groundAt || ctx.heightAt;
  const deckKey = (cls, a, b) => `${cls} ${spot(...a)} ${spot(...b)}`, decks = new Map();
  for (const { cls, pts } of ctx.bridges?.list ?? []) decks.set(deckKey(cls, [pts[0].x, pts[0].z], [pts.at(-1).x, pts.at(-1).z]), new Map(pts.map((p) => [spot(p.x, p.z), p.y])));
  const node = (x, z, deck) => {
    const k = spot(x, z), y = deck?.get(k) ?? groundAt(x, z), here = ids.get(k) ?? [];
    let i = here.find((j) => Math.abs(ny[j] - y) < 1);
    if (i === undefined) { i = nx.length; here.push(i); ids.set(k, here); nx.push(x); nz.push(z); ny.push(y); adj.push([]); }
    return i;
  };
  for (const s of R.roads) {
    if (!rideable(s)) continue;
    const deck = decks.get(deckKey(s.cls, s.xz.slice(0, 2), s.xz.slice(-2)));
    for (let i = 0; i + 3 < s.xz.length; i += 2) {
      const u = node(s.xz[i], s.xz[i + 1], deck), v = node(s.xz[i + 2], s.xz[i + 3], deck);
      const d = Math.hypot(nx[u] - nx[v], nz[u] - nz[v]);
      if (u !== v) { adj[u].push(v, d); adj[v].push(u, d); }
    }
  }
  // Largest connected component, so every destination is reachable on paper.
  const comp = new Int32Array(nx.length).fill(-1);
  let main = [];
  for (let i = 0; i < nx.length; i++) {
    if (comp[i] >= 0) continue;
    const st = [i]; comp[i] = i;
    for (let h = 0; h < st.length; h++) { const e = adj[st[h]]; for (let k = 0; k < e.length; k += 2) if (comp[e[k]] < 0) { comp[e[k]] = i; st.push(e[k]); } }
    if (st.length > main.length) main = st;
  }
  const nearestNode = (x, z, y) => {
    let b = main[0], bd = Infinity;
    for (const i of main) { const d = (nx[i] - x) ** 2 + (nz[i] - z) ** 2 + (4 * (ny[i] - y)) ** 2; if (d < bd) { bd = d; b = i; } }
    return b;
  };

  /** A* over the road graph; returns [{x, y, z, s}] with s = metres from the start, or null. */
  function plan(from, to) {
    const g = new Map([[from, 0]]), prev = new Map(), done = new Set(), heap = [];
    const h = (i) => Math.hypot(nx[i] - nx[to], nz[i] - nz[to]);
    const push = (f, i) => {
      let c = heap.length; heap.push([f, i]);
      while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let p = 0; ;) {
          let c = 2 * p + 1; if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[p][0] <= heap[c][0]) break;
          [heap[p], heap[c]] = [heap[c], heap[p]]; p = c;
        }
      }
      return top;
    };
    push(h(from), from);
    while (heap.length) {
      const u = pop()[1];
      if (done.has(u)) continue; done.add(u);
      if (u === to) break;
      for (let k = 0, e = adj[u]; k < e.length; k += 2) {
        const v = e[k], d = g.get(u) + e[k + 1];
        if (d < (g.get(v) ?? Infinity)) { g.set(v, d); prev.set(v, u); push(d + h(v), v); }
      }
    }
    if (!done.has(to)) return null;
    const path = [];
    for (let i = to; i !== undefined; i = prev.get(i)) path.push({ x: nx[i], y: ny[i], z: nz[i], s: g.get(i) });
    return path.reverse();
  }
  function pointAt(path, s) {
    if (s <= 0) return path[0];
    let lo = 0, hi = path.length - 1;
    if (s >= path[hi].s) return path[hi];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path[m].s <= s) lo = m; else hi = m; }
    const p = path[lo], q = path[hi], t = (s - p.s) / (q.s - p.s || 1);
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: p.z + (q.z - p.z) * t, s };
  }
  /** Progress along the path: closest point within a window around the previous progress. A path may pass below itself (stairs
      down from a bridge, then on underneath it), so points on another level count as further away. */
  function project(path, s0, x, z, y) {
    let bs = s0, bd = Infinity, off = Infinity;
    for (let s = Math.max(0, s0 - 4); s <= Math.min(path.at(-1).s, s0 + 12); s += 0.5) {
      const p = pointAt(path, s), flat = Math.hypot(p.x - x, p.z - z), d = Math.hypot(flat, 2 * Math.max(0, Math.abs(p.y - y) - 1.5));
      if (d < bd) { bd = d; bs = s; off = flat; }
    }
    return { s: bs, off };
  }

  // --- explaining a blocked spot
  const inFlat = (x, z, flat) => { // point in a data ring (decimetres, y = north)
    const px = x * 10, py = -z * 10; let c = false;
    for (let i = 0, j = flat.length - 2; i < flat.length; j = i, i += 2)
      if ((flat[i + 1] > py) !== (flat[j + 1] > py) && px < ((flat[j] - flat[i]) * (py - flat[i + 1])) / (flat[j + 1] - flat[i + 1]) + flat[i]) c = !c;
    return c;
  };
  const inHole = (x, z, data) => Array.isArray(data?.r) && data.r.slice(1).some((h) => inFlat(x, z, h));
  const describe = (c) => c && { kind: c.kind, name: c.data?.n || null, class: c.data?.c || null, minHeight: c.data?.mh ? c.data.mh / 10 : 0, holes: Math.max(0, (c.data?.r?.length || 1) - 1) };
  const CANOPY = new Set(['roof', 'carport', 'shelter', 'canopy']);
  const moving = (c) => c?.kind === 'vehicle' || c?.kind === 'tram';
  /** runM = length of blocked centreline, 0 if the centreline itself is free. */
  function guess(x, z, c, seg, runM) {
    if (!c) return 'no-collider';
    if (c.kind === 'water') return inHole(x, z, c.data) ? 'water-hole' : seg && isBridge(seg) ? 'bridge-gap' : runM ? 'unbridged-water' : 'near-wall';
    if (moving(c)) return 'traffic';
    if (c.kind === 'tree') return 'tree';
    if (c.kind !== 'building') return 'other-collider';
    if (c.data?.mh > 0) return 'overhead-building';
    if (CANOPY.has(c.data?.c)) return 'canopy';
    if (inHole(x, z, c.data)) return 'courtyard';
    if (!runM) return 'near-wall';
    if (seg && isBridge(seg)) return 'bridge-over-building';
    return runM < 3 ? 'clipped-corner' : 'passage';
  }
  const inWater = (x, z) => R.water.some((w) => {
    if (x < w.x0 || x > w.x1 || z < w.z0 || z > w.z1) return false;
    const p = w.ring; let c = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if ((p[i + 1] > z) !== (p[j + 1] > z) && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
    return c && !inHole(x, z, w.data);
  });
  const onDeck = (x, z) => { if (ctx.bridges?.deckAt(x, z)) return true; const b = ctx.nearestRoad(x, z, 12, isBridge); return !!b && b.dist < (b.seg.width || 4) / 2 + 3; };
  const streetAt = (x, z) => {
    const near = ctx.nearestRoad(x, z, 25, rideable), named = near?.seg.name ? near : ctx.nearestRoad(x, z, 80, (s) => !!s.name);
    return { street: named?.seg.name || null, road: near ? { cls: near.seg.cls, bridge: !!near.seg.bridge, level: near.seg.level || 0, dist: r1(near.dist) } : null, seg: near?.seg || null };
  };

  /** Static check of every rideable centreline: where does a collider lie across the street? */
  R.scan = () => {
    const runs = []; let metres = 0, blockedM = 0;
    const STEP = 0.5, mode = ctx.mode, pos = P.position, saved = pos.clone();
    // Look at each spot as a rider there: below a bridge its railings are overhead, on the deck they are not.
    // Roads that are a bridge, or start where one ends, begin on the deck; all others on the ground.
    ctx.mode = 'ride';
    const key = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`, deckEnds = new Set();
    for (const { xz, ...s } of R.roads) if (isBridge(s)) deckEnds.add(key(xz[0], xz[1])).add(key(xz.at(-2), xz.at(-1)));
    const ground = ctx.groundAt || ctx.heightAt;
    for (const seg of R.roads) {
      if (!rideable(seg)) continue;
      let run = null, y = isBridge(seg) || deckEnds.has(key(seg.xz[0], seg.xz[1])) ? ctx.heightAt(seg.xz[0], seg.xz[1]) : ground(seg.xz[0], seg.xz[1]);
      const flush = () => {
        if (!run) return;
        const mid = run.pts[run.pts.length >> 1], m = Math.max(STEP, run.pts.length * STEP);
        blockedM += m;
        runs.push({ x: r1(mid[0]), z: r1(mid[1]), metres: r1(m), street: seg.name || streetAt(mid[0], mid[1]).street, road: { cls: seg.cls, bridge: !!seg.bridge, level: seg.level || 0, dist: 0 },
          cause: guess(mid[0], mid[1], run.c, seg, m), collider: describe(run.c) });
        run = null;
      };
      for (let i = 0; i + 3 < seg.xz.length; i += 2) {
        const [x0, z0, x1, z1] = [seg.xz[i], seg.xz[i + 1], seg.xz[i + 2], seg.xz[i + 3]];
        const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / STEP));
        metres += l;
        for (let k = 0; k < n; k++) {
          const x = x0 + ((x1 - x0) * (k + 0.5)) / n, z = z0 + ((z1 - z0) * (k + 0.5)) / n;
          pos.set(x, (y = ctx.heightAt(x, z, y)), z);
          const hit = ctx.blockedAt(x, z), c = moving(hit) ? null : hit; // this list is about fixed obstacles
          if (run && (!c || c !== run.c)) flush();
          if (c) (run ||= { c, pts: [] }).pts.push([x, z]);
        }
      }
      flush();
    }
    ctx.mode = mode; pos.copy(saved);
    return { runs, metres: Math.round(metres), blockedMetres: Math.round(blockedM), graphNodes: nx.length, reachableNodes: main.length };
  };

  /** Street furniture and trees standing on a rideable centreline (ctx.postAt, see features/posts.js). */
  R.scanPosts = () => {
    const seen = new Map();
    if (!ctx.postAt) return [];
    for (const seg of R.roads) {
      if (!rideable(seg)) continue;
      for (let i = 0; i + 3 < seg.xz.length; i += 2) {
        const [x0, z0, x1, z1] = [seg.xz[i], seg.xz[i + 1], seg.xz[i + 2], seg.xz[i + 3]], l = Math.hypot(x1 - x0, z1 - z0);
        if (l < 0.1) continue;
        const dx = (x1 - x0) / l, dz = (z1 - z0) / l, n = Math.ceil(l / 0.4);
        for (let k = 0; k <= n; k++) {
          const x = x0 + ((x1 - x0) * k) / n, z = z0 + ((z1 - z0) * k) / n;
          const c = ctx.postAt(x, z, 0.3, dx, dz) || ctx.postAt(x, z, 0.3, -dx, -dz);
          if (!c) continue;
          const id = `${c.kind},${Math.round(c.x / 4)},${Math.round(c.z / 4)}`; // a shelter is hit at many points
          if (!seen.has(id)) seen.set(id, { x: r1(x), z: r1(z), kind: c.kind, street: seg.name || streetAt(x, z).street, road: { cls: seg.cls, bridge: !!seg.bridge, level: seg.level || 0, dist: 0 } });
        }
      }
    }
    return [...seen.values()];
  };

  const visited = new Set();
  /** One robot: land at a random spot, ride to random destinations for `seconds` of game time. */
  R.ride = ({ id, seconds, seed }) => {
    let q = (seed * 7919 + id * 104729) >>> 0;
    const rnd = () => { q = (q + 0x6d2b79f5) >>> 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const pick = () => main[Math.floor(rnd() * main.length)];
    const out = { id, metres: 0, trips: 0, arrived: 0, bumps: 0, waits: 0, simSeconds: 0, stuck: [], water: [], landing: [] };
    const p = P.position, wall0 = performance.now();

    // Land the way a player does (click somewhere, snap to the road) and check that spot is free.
    const at = pick(), jx = nx[at] + (rnd() - 0.5) * 80, jz = nz[at] + (rnd() - 0.5) * 80;
    window.__game.land(jx, jz);
    const c0 = ctx.blockedAt(p.x, p.z);
    if (c0) { const st = streetAt(p.x, p.z); out.landing.push({ x: r1(p.x), z: r1(p.z), street: st.street, road: st.road, cause: guess(p.x, p.z, c0, st.seg, 1), collider: describe(c0) }); }

    let path = null, s = 0, best = 0, bestT = 0, waiting = 0, t = 0, lastStuck = null, wet = false, detour = null, back = null, carried = 0, here = nearestNode(p.x, p.z, p.y);
    const start = (from) => {
      path = null;
      // Mostly neighbourhood trips (back streets, courtyards), sometimes across the whole city.
      const far = rnd() < 0.15 ? Infinity : 900;
      for (let tries = 0; tries < 2000 && !path; tries++) {
        const to = pick(), d = Math.hypot(nx[to] - nx[from], nz[to] - nz[from]);
        if (d > 150 && (d < far || tries > 1000)) path = plan(from, to);
      }
      if (!path) throw new Error('no route from node ' + from);
      s = best = carried = 0; bestT = t; lastStuck = detour = back = null; out.trips++;
    };
    const place = (ss) => { // put the bike on the path facing along it
      const u = pointAt(path, ss), v = pointAt(path, ss + 1.5);
      out.bumps += P.bumps;
      P.spawn(u.x, u.z, Math.atan2(v.x - u.x, v.z - u.z));
      p.y = ctx.heightAt(u.x, u.z, u.y); // on the bridge or below it, wherever the path runs
      s = best = ss; bestT = t; detour = back = null;
    };
    const roomy = (x, z) => ![[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].some(([i, k]) => ctx.blockedAt(x + i, z + k));
    /** First spot after ss where the bike, handlebars included, has 3 clear metres, or null if none before the end. */
    const clearAfter = (ss) => {
      for (let u = ss; u < path.at(-1).s - 4; u += 0.5) {
        let ok = true;
        for (let w = 0; w <= 3 && ok; w += 0.5) { const o = pointAt(path, u + w); ok = roomy(o.x, o.z); }
        if (ok) return u;
      }
      return null;
    };
    /** What is in the way: look along the path first, then all around the bike. */
    const obstacle = () => {
      let hit = null, run = 0;
      for (let u = 0; u < 60; u += 0.5) {
        const o = pointAt(path, s + u), c = ctx.blockedAt(o.x, o.z);
        if (!hit) { if (c) hit = { c, x: o.x, z: o.z }; else if (u >= 3) break; }
        if (hit) { if (c === hit.c) run += 0.5; else break; }
      }
      if (hit) return { ...hit, run };
      let left = null, right = null, any = null;
      for (let k = 0; k < 16; k++) {
        const ang = (k / 16) * Math.PI * 2, x = p.x + Math.sin(P.heading + ang) * 0.8, z = p.z + Math.cos(P.heading + ang) * 0.8;
        const c = ctx.blockedAt(x, z);
        if (!c) continue;
        any ||= { c, x, z };
        if (k > 1 && k < 7) left = c; if (k > 9 && k < 15) right = c;
      }
      if (!any) { // trunks are not colliders, and a car may stop a bike without touching the points above
        const v = ctx.traffic?.vehicleAt(p.x, p.z, 1.5), c = ctx.postAt?.(p.x, p.z, 0.8, Math.sin(P.heading), Math.cos(P.heading)) || (v && { kind: 'vehicle' });
        if (c) any = { c, x: c.x ?? p.x, z: c.z ?? p.z };
      }
      return any ? { ...any, run: 0, squeeze: !!(left && right) } : { c: null, x: p.x, z: p.z, run: 0 };
    };

    /** Point on the path shifted sideways by `side` metres. */
    const shifted = (u, side) => {
      const o = pointAt(path, u), q0 = pointAt(path, u - 0.5), q1 = pointAt(path, u + 0.5), l = Math.hypot(q1.x - q0.x, q1.z - q0.z) || 1;
      return { x: o.x + ((q1.z - q0.z) / l) * side, z: o.z - ((q1.x - q0.x) / l) * side };
    };
    /** Smallest sideways shift that clears the next metres for the bike's width, or null: what a human would try. */
    const findDetour = () => {
      const end = path.at(-1).s - 1;
      for (const side of [0.6, -0.6, 1.2, -1.2, 2, -2, 3, -3, 4, -4]) {
        let ok = true;
        for (let u = Math.max(0, s - 3); u <= Math.min(end, s + 8) && ok; u += 0.5) { const o = shifted(u, side); ok = roomy(o.x, o.z); }
        if (ok) return { side, until: s + 8 };
      }
      return null;
    };

    start(here); place(0);
    ctx.mode = 'ride';
    while (t < seconds && performance.now() - wall0 < 60_000) {
      const pr = project(path, s, p.x, p.z, p.y); s = pr.s;
      if (s > best + 1) { best = s; bestT = t; waiting = 0; }

      if (path.at(-1).s - s < 3) { out.arrived++; here = nearestNode(p.x, p.z, p.y); start(here); place(0); continue; }

      if (t - bestT >= 3) { // no progress for 3 s: write it down
        const again = lastStuck && Math.abs(lastStuck.s - s) < 10;
        if (!again) {
          const o = obstacle(), st = streetAt(o.x, o.z);
          // Behind a car or tram: wait like a cyclist would. Only a jam that lasts counts as stuck.
          if (moving(o.c) && waiting < 12) { if (!waiting) out.waits++; waiting += 3; bestT = t; continue; }
          const f = { rider: id, t: r1(t), x: r1(p.x), z: r1(p.z), heading: r1(P.heading), hitX: r1(o.x), hitZ: r1(o.z), street: st.street, road: st.road,
            cause: o.squeeze ? 'squeeze' : guess(o.x, o.z, o.c, st.seg, o.run), blockedMetres: o.run, collider: describe(o.c), offRoute: r1(pr.off), recovered: true, wedged: false };
          out.stuck.push(f); lastStuck = { s, f };
          bestT = t + 7.5; // like a human: back up, steer around it, try once more
          detour = findDetour(); back = { x: p.x, z: p.z, t, f };
        } else { // still there: give up, carry the bike past the obstacle
          lastStuck.f.recovered = false; lastStuck = null;
          const u = clearAfter(carried = Math.max(s, carried) + 2); // always further than last time
          if (u === null) { start(pick()); place(0); } else place(u);
          continue;
        }
      }

      if (back) { // reversing until 1 m free; "wedged" = 7.5 s of reversing and wiggling the bars did not help
        const free = Math.hypot(p.x - back.x, p.z - back.z) >= 1;
        if (free || t - back.t >= 7.5) { 
          back.f.wedged = !free; back = null;
          if (!free) { const d = detour; place(Math.max(0, s - 3)); detour = d; } // free it, so the way around still gets a fair try
          bestT = t + 2;
        }
      }
      if (detour && s > detour.until) detour = null;
      const target = (u) => (detour ? shifted(u, detour.side) : pointAt(path, u));
      if (back) P.autopilot = { throttle: -1, steer: t - back.t < 1.5 ? 0 : t - back.t < 3.5 ? 1 : -1 };
      else {
        // Aim a few metres ahead on the path, closer if a corner is in the way.
        let look = 2.5 + Math.abs(P.speed) * 0.55, aim = target(s + look);
        for (; look > 1.2; look *= 0.7) {
          aim = target(s + look);
          let free = true;
          for (let k = 1; k <= 4 && free; k++) free = !ctx.blockedAt(p.x + ((aim.x - p.x) * k) / 4, p.z + ((aim.z - p.z) * k) / 4);
          if (free) break;
        }
        // Slow down for bends ahead.
        const far = pointAt(path, s + 3 + Math.abs(P.speed) * 1.2);
        const err = wrap(Math.atan2(aim.x - p.x, aim.z - p.z) - P.heading), bend = Math.abs(wrap(Math.atan2(far.x - p.x, far.z - p.z) - P.heading));
        const want = Math.abs(err) > 1 ? 1.2 : bend > 0.9 ? 2.5 : bend > 0.45 ? 4.5 : detour ? 3 : 8.5;
        P.autopilot = { throttle: P.speed < want ? 1 : P.speed > want + 1 ? -1 : 0, steer: Math.max(-1, Math.min(1, err * 2.2)) };
      }
      const x0 = p.x, z0 = p.z;
      step(); t += DT;
      out.metres += Math.hypot(p.x - x0, p.z - z0);
      visited.add(`${Math.floor(p.x / 100)},${Math.floor(p.z / 100)}`);

      // In water? Colliders should make this impossible away from a bridge.
      const w = !ctx.blockedAt(p.x, p.z) && inWater(p.x, p.z) && !onDeck(p.x, p.z);
      if (w && !wet) { const st = streetAt(p.x, p.z); out.water.push({ rider: id, x: r1(p.x), z: r1(p.z), street: st.street, road: st.road, cause: 'pass-rule-over-open-water' }); }
      wet = w;
      if (!Number.isFinite(p.x + p.y + p.z)) throw new Error(`rider ${id}: position became NaN`);
    }
    out.bumps += P.bumps; out.metres = Math.round(out.metres); out.simSeconds = Math.round(t); out.wallMs = Math.round(performance.now() - wall0);
    P.autopilot = null;
    return out;
  };
  R.visited = () => [...visited];

  /** Pose the bike at a finding and keep rendering it, for a screenshot. */
  R.shot = ({ x, z, heading }) => {
    Object.assign(C2D, drawing);
    P.spawn(x, z, heading); P.autopilot = { throttle: 0, steer: 0 }; ctx.mode = 'ride';
    for (let i = 0; i < 40; i++) ctx._update(DT);
    // Look down from behind so both the road and the obstacle are in frame.
    const y = ctx.heightAt(x, z);
    ctx.camera.position.set(x - Math.sin(heading) * 16, y + 26, z - Math.cos(heading) * 16);
    ctx.camera.lookAt(x + Math.sin(heading) * 3, y, z + Math.cos(heading) * 3);
    return new Promise((res) => { let n = 0; ctx.renderer.setAnimationLoop(() => { ctx.renderer.render(ctx.scene, ctx.camera); if (++n === 2) res(); }); });
  };
}

// ------------------------------------------------------------------ driver
let pw;
try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
mkdirSync(a.out, { recursive: true });
const t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000);
const PORT = 5200 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser, exit = 0;
try {
  await new Promise((r, j) => {
    server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
    server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
  });
  browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const url = `http://localhost:${PORT}/?ride&x=0&z=0&t=19.25${a.only ? `&only=${encodeURIComponent(a.only)}` : ''}`;
  const riders = [], visited = new Set(), pageErrors = new Set();
  let next = 0, scan = null, firstPage = null, skipped = 0;

  await Promise.all(Array.from({ length: Math.max(1, Math.min(opt.pages, opt.riders)) }, async (_, n) => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    page.on('pageerror', (e) => pageErrors.add(String(e)));
    page.setDefaultTimeout(540_000);
    await page.addInitScript(hookGame);
    await page.goto(url, { waitUntil: 'commit' });
    await page.waitForFunction(() => window.__game?.ready);
    for (const e of await page.evaluate(() => window.__game.errors)) pageErrors.add(e);
    await page.evaluate(setupRobot);
    if (n === 0) { firstPage = page; scan = await page.evaluate(() => window.__robot.scan()); console.log(`[${secs()}s] scanned ${(scan.metres / 1000).toFixed(0)} km of road centreline`); }
    while (next < opt.riders) {
      if (secs() > opt.budget) { skipped = opt.riders - next; next = opt.riders; break; }
      const id = next++;
      const r = await page.evaluate((o) => window.__robot.ride(o), { id, seconds: opt.seconds, seed: opt.seed });
      riders.push(r);
      console.log(`[${secs()}s] rider ${id}: ${(r.metres / 1000).toFixed(1)} km, ${r.arrived} arrivals, ${r.stuck.length} stuck (${(r.wallMs / 1000).toFixed(1)}s)`);
    }
    for (const v of await page.evaluate(() => window.__robot.visited())) visited.add(v);
    if (page !== firstPage) await page.close();
  }));
  const posts = await firstPage.evaluate(() => window.__robot.scanPosts()); // last: trees and furniture arrive after boot

  riders.sort((p, q) => p.id - q.id);
  const stuck = cluster(riders.flatMap((r) => r.stuck), (f) => [f.hitX, f.hitZ]);
  stuck.sort((p, q) => q.unrecovered - p.unrecovered || q.hits - p.hits || q.blockedMetres - p.blockedMetres);
  const ROAD_RANK = { primary: 6, secondary: 6, tertiary: 5, residential: 4, living_street: 4, unclassified: 4, cycleway: 4, pedestrian: 3, service: 2 };
  const score = (b) => (ROAD_RANK[b.road.cls] || 1) * Math.min(b.metres, 40);
  const blockedRoads = scan.runs.sort((p, q) => score(q) - score(p));
  const water = cluster(riders.flatMap((r) => r.water), (f) => [f.x, f.z]);
  const landing = cluster(riders.flatMap((r) => r.landing), (f) => [f.x, f.z]);
  for (const f of [...stuck, ...blockedRoads, ...water, ...landing, ...posts]) f.url = `?ride&x=${f.x}&z=${f.z}`;

  const sum = (k) => riders.reduce((n, r) => n + r[k], 0);
  const report = {
    generated: new Date().toISOString(),
    options: { ...opt, only: a.only || null },
    summary: {
      wallSeconds: 0, riders: riders.length, ridersSkippedByBudget: skipped, km: +(sum('metres') / 1000).toFixed(1), simulatedMinutes: Math.round(sum('simSeconds') / 60),
      trips: sum('trips'), arrived: sum('arrived'), bumps: sum('bumps'), trafficWaits: sum('waits'), tiles100mVisited: visited.size,
      stuckPlaces: stuck.length, stuckUnrecovered: stuck.filter((f) => f.unrecovered).length, stuckWedged: stuck.filter((f) => f.wedged).length, stuckPerKm: +(sum('metres') ? riders.reduce((n, r) => n + r.stuck.length, 0) / (sum('metres') / 1000) : 0).toFixed(2),
      stuckByCause: count(stuck), inWater: water.length, blockedLandings: landing.length,
      roadKmChecked: Math.round(scan.metres / 1000), blockedRoadRuns: blockedRoads.length, blockedRoadMetres: scan.blockedMetres, blockedRoadsByCause: count(blockedRoads), postsOnRoads: posts.length, postsByKind: count(posts, 'kind'),
    },
    causes: CAUSES, gameErrors: [...pageErrors], stuck, blockedRoads, water, landing, posts,
    riders: riders.map(({ stuck: s, water: w, landing: l, ...r }) => ({ ...r, stuck: s.length, water: w.length, landing: l.length })),
  };

  for (const [i, f] of stuck.slice(0, opt.shots).entries()) {
    await firstPage.evaluate((o) => window.__robot.shot(o), f);
    f.screenshot = `${a.out}/stuck-${i + 1}.png`;
    await firstPage.screenshot({ path: f.screenshot });
  }
  report.summary.wallSeconds = secs();
  writeFileSync(`${a.out}/stuck-report.json`, JSON.stringify(report, null, 1));
  const text = summarise(report);
  writeFileSync(`${a.out}/stuck-summary.md`, text);
  console.log('\n' + text);
  if (!riders.length || !sum('metres')) { console.error('No robot managed to ride: the report is meaningless.'); exit = 1; }
  if (stuck.length > maxStuck) { console.error(`${stuck.length} stuck places, more than --max-stuck ${maxStuck}.`); exit = 1; }
} catch (e) { console.error(e); exit = 1; }
await browser?.close();
server.kill();
process.exit(exit);

/** Merge findings within 8 m of each other with the same cause. */
function cluster(list, at) {
  const out = [];
  for (const f of list) {
    const [x, z] = at(f);
    let c = out.find((o) => { const [ox, oz] = at(o); return o.cause === f.cause && Math.hypot(ox - x, oz - z) < 8; });
    if (!c) out.push((c = { ...f, hits: 0, unrecovered: 0, wedged: 0 }));
    c.hits++; if (f.recovered === false) c.unrecovered++; if (f.wedged) c.wedged++;
    delete c.recovered;
  }
  return out;
}
function count(list, key = 'cause') {
  const m = {};
  for (const f of list) m[f[key]] = (m[f[key]] || 0) + 1;
  return Object.fromEntries(Object.entries(m).sort((p, q) => q[1] - p[1]));
}
function summarise(r) {
  const s = r.summary, L = [];
  const what = (c) => (c ? [c.kind, c.class, c.name && `"${c.name}"`].filter(Boolean).join(' ') : '-');
  const road = (f) => `${f.street || '(unnamed)'}${f.road ? ` [${f.road.cls}${f.road.bridge ? ', bridge' : ''}]` : ''}`;
  L.push('# Robot rider report', '',
    `${s.riders} robots, ${s.km} km, ${s.simulatedMinutes} simulated minutes in ${s.wallSeconds} s. ${s.arrived} of ${s.trips} trips arrived (the rest ran out of time or hit a dead end).${s.ridersSkippedByBudget ? ` ${s.ridersSkippedByBudget} robots skipped (time budget).` : ''}`,
    `- Stuck places: **${s.stuckPlaces}** (${s.stuckUnrecovered} could not be passed even after backing up and steering around, ${s.stuckWedged} trapped the bike so that only R helps), ${s.stuckPerKm} per km`,
    `- Waited behind traffic: ${s.trafficWaits} times (not counted as stuck unless it lasted 15 s)`,
    `- In open water: **${s.inWater}**, landings inside a collider: **${s.blockedLandings}**`,
    `- Colliders across a street: **${s.blockedRoadRuns}** runs, ${s.blockedRoadMetres} m of ${s.roadKmChecked} km`,
    `- Posts, trees and street furniture on a road's centreline: **${s.postsOnRoads}** ${JSON.stringify(s.postsByKind)}`, '');
  if (r.gameErrors.length) L.push('Game errors:', ...r.gameErrors.map((e) => `- ${e}`), '');
  L.push('| Cause | Stuck | Blocked road runs | Meaning |', '|---|---|---|---|');
  for (const c of Object.keys(CAUSES)) if (s.stuckByCause[c] || s.blockedRoadsByCause[c]) L.push(`| ${c} | ${s.stuckByCause[c] || 0} | ${s.blockedRoadsByCause[c] || 0} | ${CAUSES[c]} |`);
  const table = (title, list, size) => {
    if (!list.length) return;
    L.push('', `## ${title} (${Math.min(opt.top, list.length)} of ${list.length})`, '', '| x, z | Street | Cause | Obstacle | Size |', '|---|---|---|---|---|');
    for (const f of list.slice(0, opt.top)) L.push(`| ${f.x}, ${f.z} | ${road(f)} | ${f.cause} | ${what(f.collider)} | ${size(f)} |`);
  };
  table('Where robots got stuck', r.stuck, (f) => `${f.hits} hit${f.hits > 1 ? 's' : ''}${f.blockedMetres ? `, ${f.blockedMetres} m blocked` : ''}${f.unrecovered ? ', impassable' : ''}${f.wedged ? ', wedged' : ''}`);
  table('Streets with a collider across them', r.blockedRoads, (f) => `${f.metres} m`);
  table('Riding on open water', r.water, (f) => `${f.hits} hits`);
  table('Landings inside a collider', r.landing, (f) => `${f.hits} hits`);
  return L.join('\n') + '\n';
}
