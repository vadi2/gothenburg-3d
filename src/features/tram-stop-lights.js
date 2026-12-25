// Light at the tram stops (T10): strip lights under the roofs that the map has over the platforms, and a lamp on the nearest tram pole
// where a platform lies in the dark. The glass shelters have a light of their own (street-details.js),
// which does not reach the rest of the platform. Built once the platforms are there.
import { Grid } from '../core/spatial.js';
import { distSqToSegment, flatToXZArray } from '../core/geo.js';
import { LAMPLIGHT } from '../core/over-lamplight.js';
import { hasKerb } from './sky-lamps.js';
import { ARM, armLamps } from './sky-hung-lamps.js';
import { pointAt } from './tram-platforms.js';

const AT_STOP = 24, HALF_TRAM = 15;    // m from the middle of a tram that stands there to that of a roof
const TUBE = 1.5, EVERY = 3.25;        // m: a strip light, and from one to the next under a long roof
const SPILL = 2.5;                     // m that the light reaches beyond the roof
const KERB = 0.26, LAWN = 0.15, SKIM = 0.03; // m above the ground, just over pavements (0.22) and lawns; m over platforms, streets and paths
const FOOTWAY = 2.1, BESIDE = 1;       // m of kerb and pavement beside a street; so near a thing the light lies over it already
const DARK = 13, POLE = 20;     // m to the next light from where a platform counts as dark; to the pole that gets a lamp
const TILE = 300, VIEW = 700;          // m; how far away it is still drawn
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
  while (!ctx.platforms || !ctx.lampHeads || ctx.kerbLamps?.done === false) yield true;
  const stops = new Grid(AT_STOP);
  for (const e of ctx.trams.network.edges) for (const { s } of e.stops) { const { x, z } = pointAt(e, Math.max(0, s - HALF_TRAM)); stops.insert([x, z], x, z, x, z); }
  const near = (grid, x, z, r) => { for (const p of grid.near(x, z, r)) if (Math.hypot(p[0] - x, p[1] - z) < r) return true; return false; };

  const { THREE } = ctx, tiles = new Map(), lit = new Grid(DARK);
  let roofs = 0;
  for (const b of buildings) {
    if (!b.open || b.c !== 'shelter' || b.r[0].length !== 8) continue;
    const p = flatToXZArray(b.r[0]), x = (p[0] + p[2] + p[4] + p[6]) / 4, z = (p[1] + p[3] + p[5] + p[7]) / 4;
    const roof = near(stops, x, z, AT_STOP) && ctx.roofAt(x, z);
    if (!roof) continue;
    const tile = `${Math.floor(x / TILE)},${Math.floor(z / TILE)}`;
    if (!tiles.has(tile)) tiles.set(tile, { at: [], col: [] });
    for (const [px, pz] of underRoof(ctx, tiles.get(tile), p, roof)) lit.insert([px, pz], px, pz, px, pz);
    roofs++;
    yield;
  }
  ctx.scene.add(glow(ctx, THREE, tiles.values()));

  const heads = ctx.lampHeads;
  for (let i = 0; i < heads.length; i += 3) lit.insert([heads[i], heads[i + 2]], heads[i], heads[i + 2], heads[i], heads[i + 2]);
  yield;
  const poles = ctx.posts.find((p) => p.kind === 'mast')?.items ?? [], lamps = [];
  for (const { w, kerb } of ctx.platforms) {
    yield;
    const q = kerb[kerb.length >> 1], x = q.x + (q.rx * w) / 2, z = q.z + (q.rz * w) / 2;
    if (near(lit, x, z, DARK)) continue;
    const pole = poles.map((p) => ({ p, d: Math.hypot(p.x - x, p.z - z) })).filter(({ d, p }) => d < POLE && ctx.bridges?.trackAt?.('tram', p.x, p.z, 3.5) == null).sort((a, b) => a.d - b.d)[0];
    if (!pole) continue;
    const dx = x - pole.p.x, dz = z - pole.p.z, l = pole.d || 1, lx = pole.p.x + (dx / l) * ARM, lz = pole.p.z + (dz / l) * ARM;
    if (ctx.blockedAt(lx, lz)?.kind === 'building') continue;
    lamps.push({ x: lx, z: lz, y: ctx.heightAt(pole.p.x, pole.p.z), rot: Math.atan2(dx, dz) });
    lit.insert([lx, lz], lx, lz, lx, lz);
  }
  yield* armLamps(ctx, lamps, 'platform-lamps');
  ctx.stats.stopLights = { roofs, lamps: lamps.length };
}

/** Adds the light of one roof: strips along its middle, its underside, and the ground below. p: its four corners. Returns where the strips hang. */
function underRoof(ctx, { at, col }, p, roof) {
  const d = (i, j) => Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1]), turn = d(1, 2) > d(0, 1) ? 1 : 0, c = (k) => p[(2 * (turn + (k >> 1)) + (k & 1)) % 8];
  const L = d(turn, turn + 1), W = d(turn + 1, (turn + 2) % 4), ux = (c(2) - c(0)) / L, uz = (c(3) - c(1)) / L, nx = (c(4) - c(2)) / W, nz = (c(5) - c(3)) / W;
  const mx = (p[0] + p[2] + p[4] + p[6]) / 4, mz = (p[1] + p[3] + p[5] + p[7]) / 4;
  const place = (s, o) => [mx + ux * s + nx * o, mz + uz * s + nz * o];
  const ceiling = roof.ceiling ?? (() => roof.under);
  const n = L > 2 * EVERY ? Math.floor((L - TUBE) / EVERY) : 1, long = Math.min(TUBE, L * 0.6);
  const tubes = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * EVERY);
  const from = (s, o, r) => Math.max(0, 1 - Math.hypot(Math.max(0, Math.min(...tubes.map((t) => Math.abs(s - t))) - long / 2), o) / r) ** 2;
  /** A sheet from (s0, o0) to (s1, o1) in n x m pieces: y(x, z, s, o) its height, much(s, o) its brightness. */
  const sheet = (s0, o0, s1, o1, k, m, y, much, down) => {
    const corner = (i, j) => { const s = s0 + ((s1 - s0) * i) / k, o = o0 + ((o1 - o0) * j) / m, [x, z] = place(s, o); return [x, y(x, z, s, o), z, much(s, o)]; };
    const grid = Array.from({ length: k + 1 }, (_, i) => Array.from({ length: m + 1 }, (__, j) => corner(i, j)));
    for (let i = 0; i < k; i++) for (let j = 0; j < m; j++) {
      const q = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      // Seen from below or from above; (ux, uz) and (nx, nz) turn either way, as the map has it.
      for (const a of (ux * nz - uz * nx > 0) === !!down ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { at.push(q[a][0], q[a][1], q[a][2]); col.push(...WARM.map((v) => v * q[a][3])); }
    }
  };
  const top = (x, z, s, o) => ceiling(x, z, o / (W / 2));
  for (const t of tubes) sheet(t - long / 2, -0.05, t + long / 2, 0.05, 1, 1, (x, z, s) => top(x, z, s, 0) - 0.09, () => 1, true);
  const k = Math.ceil(L), a = L / 2, b = W / 2;
  sheet(-a, -b, a, b, k, 8, (x, z, s, o) => top(x, z, s, o) - 0.045, (s, o) => 0.06 + 0.22 * from(s, o, 1.3), true);
  if (roof.ceiling) sheet(-a, -b, a, b, k, 8, (x, z, s, o) => top(x, z, s, o) + 0.045, (s, o) => 0.05 + 0.1 * from(s, o, 1.3), false); // the milky sheet lets some through
  sheet(-a - SPILL, -b - SPILL, a + SPILL, b + SPILL, Math.ceil(L + 2 * SPILL), Math.ceil(W + 2 * SPILL),
    (x, z) => ctx.heightAt(x, z) + lift(ctx, x, z), (s, o) => 0.16 * from(s, o, b + SPILL), false);
  return tubes.map((t) => place(t, 0));
}

/** How far above the ground light at x,z must lie to clear what it shines on, there and close by. Lower things look washed out by it. */
function lift(ctx, x, z) {
  let up = LAWN;
  for (const [i, j] of [[0, 0], [BESIDE, 0], [-BESIDE, 0], [0, BESIDE], [0, -BESIDE]]) up = Math.max(up, ctx.platformAt(x + i, z + j) + SKIM);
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

function glow(ctx, THREE, tiles) {
  const group = new THREE.Group(), material = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  group.name = 'tram-stop-lights';
  for (const { at, col } of tiles) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, material);
    mesh.renderOrder = LAMPLIGHT; mesh.matrixAutoUpdate = false; mesh.raycast = () => {}; mesh.userData.maxDist = VIEW;
    group.add(mesh);
  }
  ctx.sky.onChange(({ night }) => { material.color.setScalar(night); group.visible = night > 0.02; });
  return group;
}
