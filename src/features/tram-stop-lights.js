// Light at the tram stops (T10): strip lights under the roofs that the map has over the platforms, and a lamp on the nearest tram pole
// where a platform lies in the dark, or on a post of its own where no pole is near: beyond the old edge of the map there are none. The glass shelters have a light of their own (street-details.js),
// which does not reach the rest of the platform. Built once the platforms are there.
import { Grid } from '../core/spatial.js';
import { distSqToSegment, flatToXZArray } from '../core/geo.js';
import { LAMPLIGHT } from '../core/over-lamplight.js';
import { hasKerb } from './sky-lamps.js';
import { ARM, armLamps, postLamps, take } from './sky-hung-lamps.js';
import { pointAt } from './tram-platforms.js';

const AT_STOP = 24, HALF_TRAM = 15;    // m from the middle of a tram that stands there to that of a roof
const TUBE = 1.5, EVERY = 3.25;        // m: a strip light, and from one to the next under a long roof
const SPILL = 2.5;                     // m that the light reaches beyond the roof
const KERB = 0.26, LAWN = 0.15, SKIM = 0.03; // m above the ground, just over pavements (0.22) and lawns; m over platforms, streets and paths
const FOOTWAY = 2.1, BESIDE = 1;       // m of kerb and pavement beside a street; so near a thing the light lies over it already
const DARK = 13, POLE = 14;     // m to the next light from where a platform counts as dark; to the pole that gets a lamp
const BACK = 0.35, OFF_RAILS = 1.9; // m from the back edge of a platform to a lamp post of its own; from there to any track
const PATH_ROOM = 1.6, WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'cycleway', 'track']); // m from the middle of a path across the platform
const ALONG = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]; // m from the middle of the platform to that post, best first
const TILE = 300, VIEW = 700;          // m; how far away it is still drawn
const PATIENCE = 900;                  // frames that it waits for the other lamps; without them (a fault there) only the roofs are lit
const WARM = [1, 0.93, 0.78];

export default {
  name: 'tram-stop-lights',
  order: 47,
  async init(ctx) {
    if (!ctx.trams) return;
    const { buildings } = await ctx.load('buildings');
    let work = null, done = false;
    ctx.onUpdate(() => {
      if (done) return;
      work ||= build(ctx, buildings);
      let step;
      ctx.spare(() => { step = work.next(); return step.done || step.value; }); // true: it waits for others
      done = step?.done ?? false;
    });
  },
};

function* build(ctx, buildings) {
  while (!ctx.platforms) yield true;
  const stops = new Grid(AT_STOP);
  for (const e of ctx.trams.network.edges) for (const { s } of e.stops) { const { x, z } = pointAt(e, Math.max(0, s - HALF_TRAM)); take(stops, x, z); }
  const near = (grid, x, z, r) => { for (const p of grid.near(x, z, r)) if (Math.hypot(p[0] - x, p[1] - z) < r) return true; return false; };

  const tiles = new Map(), lit = new Grid(DARK);
  let roofs = 0; const under = []; // x, y, z of every tube
  for (const b of buildings) {
    if (!b.open || b.c !== 'shelter' || b.r[0].length !== 8) continue;
    const p = flatToXZArray(b.r[0]), x = (p[0] + p[2] + p[4] + p[6]) / 4, z = (p[1] + p[3] + p[5] + p[7]) / 4;
    const roof = near(stops, x, z, AT_STOP) && ctx.roofAt(x, z);
    if (!roof) continue;
    const tile = `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;
    if (!tiles.has(tile)) tiles.set(tile, { tubes: { at: [], col: [] }, thrown: { at: [], col: [] } });
    for (const [px, py, pz] of underRoof(ctx, tiles.get(tile), roof)) { take(lit, px, pz); under.push(px, py, pz); }
    roofs++;
    yield;
  }
  ctx.scene.add(glow(ctx, [...tiles.values()]));
  ctx.ceilingLamps = [...ctx.ceilingLamps ?? [], ...under]; // for src/webgpu, which works out what they throw; always a new list

  for (let n = 0; n < PATIENCE && (!ctx.lampHeads || ctx.kerbLamps?.done === false); n++) yield true;
  const heads = ctx.lampHeads;
  if (!heads) return;
  for (let i = 0; i < heads.length; i += 3) take(lit, heads[i], heads[i + 2]);
  yield;
  const poles = ctx.posts.find((p) => p.kind === 'mast')?.items ?? [], lamps = [], own = [];
  for (const { w, kerb, train } of ctx.platforms) {
    yield;
    if (train) continue; // lit by train-platforms.js
    const q = kerb[kerb.length >> 1], x = q.x + (q.rx * w) / 2, z = q.z + (q.rz * w) / 2;
    if (near(lit, x, z, DARK)) continue;
    let pole = null, l = POLE, enough = false;
    for (const p of poles) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d >= POLE) continue;
      if (near(lit, p.x, p.z, ARM + 0.3)) enough = true; // it has a lamp
      else if (d < l && d > ARM && ctx.bridges?.trackAt?.('tram', p.x, p.z, 3.5) == null) { pole = p; l = d; }
    }
    if (!pole && enough) continue;
    if (!pole) {
      const lamp = ownPost(ctx, w, kerb);
      if (lamp) { own.push(lamp); take(lit, lamp.x, lamp.z); }
      continue;
    }
    const dx = x - pole.x, dz = z - pole.z, lx = pole.x + (dx / l) * ARM, lz = pole.z + (dz / l) * ARM;
    if (ctx.blockedAt(lx, lz)?.kind === 'building') continue;
    lamps.push({ x: lx, z: lz, y: ctx.heightAt(pole.x, pole.z), rot: Math.atan2(dx, dz) });
    take(lit, lx, lz);
  }
  yield* armLamps(ctx, lamps, 'platform-lamps');
  yield* postLamps(ctx, own, 'platform-posts');
  ctx.stats.stopLights = { roofs, lamps: lamps.length + own.length };
}

/** Does a path run across the platform here? One along it is its own. */
function onCrossing(ctx, x, z, { rx, rz }) {
  let hit = false;
  ctx.nearestRoad(x, z, PATH_ROOM, ({ cls, xz }) => { // looks at all of them and picks none
    if (WALK.has(cls)) for (let i = 0; i + 3 < xz.length; i += 2) {
      const [ax, az, bx, bz] = [xz[i], xz[i + 1], xz[i + 2], xz[i + 3]], over = Math.abs((bx - ax) * rx + (bz - az) * rz) > 0.5 * Math.hypot(bx - ax, bz - az);
      if (over && distSqToSegment(x, z, ax, az, bx, bz) < PATH_ROOM ** 2) hit = true;
    }
    return false;
  });
  return hit;
}

/** A lamp on a post at the back of a platform, its arm towards the track; null where none fits, and on a viaduct. */
function ownPost(ctx, w, kerb) {
  for (const i of ALONG) {
    const q = kerb[(kerb.length >> 1) + i];
    if (!q) continue;
    const px = q.x + q.rx * (w - BACK), pz = q.z + q.rz * (w - BACK), y = ctx.heightAt(px, pz);
    if (ctx.highPlatformAt?.(px, pz) !== undefined || ctx.blockedAt(px, pz) || ctx.roofAt(px, pz) || ctx.postAt?.(px, pz, BACK) || onCrossing(ctx, px, pz, q)) continue;
    if ([...ctx.trams.network.grid.near(px, pz, OFF_RAILS)].some(([ax, az, bx, bz]) => distSqToSegment(px, pz, ax, az, bx, bz) < OFF_RAILS ** 2)) continue;
    return { x: px - q.rx * ARM, z: pz - q.rz * ARM, y, rot: Math.atan2(-q.rx, -q.rz), px, pz };
  }
  return null;
}

/** Adds the light of one roof with four corners: strips along its middle, its underside, and the ground below. Returns where the strips hang. */
function underRoof(ctx, { tubes: bright, thrown }, roof) {
  const p = roof.o, d = (i, j) => Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1]), turn = d(1, 2) > d(0, 1) ? 1 : 0;
  const [ax, az, bx, bz, cx, cz, ex, ez] = Array.from({ length: 8 }, (_, k) => p[(2 * turn + k) % 8]); // a to b is a long side, b to c a short one
  const L = Math.hypot(bx - ax, bz - az), W = Math.hypot(cx - bx, cz - bz), leftwards = (bx - ax) * (cz - bz) - (bz - az) * (cx - bx) > 0;
  /** s m along from the middle and o m across, by the four corners: not every roof has right angles. */
  const place = (s, o) => {
    const u = s / L + 0.5, v = o / W + 0.5, mix = (a, b, c, e) => (a + (b - a) * u) * (1 - v) + (e + (c - e) * u) * v;
    return [mix(ax, bx, cx, ex), mix(az, bz, cz, ez)];
  };
  const ceiling = roof.ceiling ?? (() => roof.under);
  const n = L > 2 * EVERY ? Math.floor((L - TUBE) / EVERY) : 1, long = Math.min(TUBE, L * 0.6);
  const tubes = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * EVERY);
  const from = (s, o, r) => Math.max(0, 1 - Math.hypot(Math.max(0, Math.min(...tubes.map((t) => Math.abs(s - t))) - long / 2), o) / r) ** 2;
  /** A sheet from (s0, o0) to (s1, o1) in n x m pieces: y(x, z, s, o) its height, much(s, o) its brightness. */
  const sheet = ({ at, col }, s0, o0, s1, o1, k, m, y, much, down) => {
    const corner = (i, j) => { const s = s0 + ((s1 - s0) * i) / k, o = o0 + ((o1 - o0) * j) / m, [x, z] = place(s, o); return [x, y(x, z, s, o), z, much(s, o)]; };
    const grid = Array.from({ length: k + 1 }, (_, i) => Array.from({ length: m + 1 }, (__, j) => corner(i, j)));
    for (let i = 0; i < k; i++) for (let j = 0; j < m; j++) {
      const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      // Seen from below or from above; the corners run round either way, as the map has it.
      for (const a of leftwards === !!down ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { at.push(q[a][0], q[a][1], q[a][2]); col.push(...WARM.map((v) => v * q[a][3])); }
    }
  };
  const top = (x, z, s, o) => ceiling(x, z, o / (W / 2)), floor = (x, z) => ctx.heightAt(x, z, roof.high ? Infinity : undefined);
  for (const t of tubes) sheet(bright, t - long / 2, -0.05, t + long / 2, 0.05, 1, 1, (x, z, s) => top(x, z, s, 0) - 0.09, () => 1, true);
  const k = Math.ceil(L), a = L / 2, b = W / 2;
  sheet(thrown, -a, -b, a, b, k, 8, (x, z, s, o) => top(x, z, s, o) - 0.045, (s, o) => 0.06 + 0.22 * from(s, o, 1.3), true);
  if (roof.ceiling) sheet(thrown, -a, -b, a, b, k, 8, (x, z, s, o) => top(x, z, s, o) + 0.045, (s, o) => 0.05 + 0.1 * from(s, o, 1.3), false); // the milky sheet lets some through
  sheet(thrown, -a - SPILL, -b - SPILL, a + SPILL, b + SPILL, Math.ceil(L + 2 * SPILL), Math.ceil(W + 2 * SPILL),
    (x, z) => { const y = floor(x, z); return y + lift(ctx, x, z, roof.high ? y : undefined); }, (s, o) => 0.16 * from(s, o, b + SPILL), false);
  return tubes.map((t) => { const [x, z] = place(t, 0); return [x, top(x, z, t, 0) - 0.1, z]; });
}

/** How far above the ground light at x,z must lie to clear what it shines on, there and close by. Lower things look washed out by it. */
function lift(ctx, x, z, y) {
  let up = LAWN;
  for (const [i, j] of [[0, 0], [BESIDE, 0], [-BESIDE, 0], [0, BESIDE], [0, -BESIDE]]) up = Math.max(up, ctx.platformAt(x + i, z + j, y) + SKIM);
  ctx.nearestRoad(x, z, 14, (road) => { // looks at all of them and picks none
    if (road.level < 0) return false;
    const off = (r) => { const { xz } = road; for (let i = 0; i + 3 < xz.length; i += 2) if (distSqToSegment(x, z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3]) < r * r) return true; return false; };
    const half = road.width / 2 + BESIDE;
    if (up < KERB && hasKerb(road) && off(half + FOOTWAY)) up = KERB;
    if (up < road.top + SKIM && off(half)) up = road.top + SKIM;
    return false;
  });
  return Math.max(up, (ctx.trackBedAt?.(x, z) || 0) + SKIM);
}

function glow(ctx, tiles) {
  const { THREE } = ctx, group = new THREE.Group(), tubes = new THREE.MeshBasicMaterial({ name: 'stop-tubes', vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  // Haze takes light away and adds none of its own, or it would be there twice. It also has to have fog for VIEW to count (core/perf.js).
  tubes.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', `
      vec3 bare = gl_FragColor.rgb;
      #include <fog_fragment>
      #ifdef USE_FOG
        gl_FragColor.rgb = bare * (1.0 - fogFactor);
      #endif`);
  };
  tubes.customProgramCacheKey = () => 'tram-stop-lights';
  const thrown = tubes.clone(); // src/webgpu leaves this one out by its name: it works out what the tubes throw
  thrown.name = 'stop-light-thrown'; thrown.onBeforeCompile = tubes.onBeforeCompile; thrown.customProgramCacheKey = tubes.customProgramCacheKey;
  group.name = 'tram-stop-lights';
  for (const [{ at, col }, material] of tiles.flatMap((t) => [[t.thrown, thrown], [t.tubes, tubes]])) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, material);
    mesh.renderOrder = LAMPLIGHT; mesh.matrixAutoUpdate = false; mesh.raycast = () => {}; mesh.userData.maxDist = VIEW;
    group.add(mesh);
  }
  ctx.sky.onChange(({ night }) => { tubes.color.setScalar(night); thrown.color.setScalar(night); group.visible = night > 0.02; });
  return group;
}
