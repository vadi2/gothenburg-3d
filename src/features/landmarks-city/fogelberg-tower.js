// The lookout tower in Fogelbergsparken: a small square tower of rough stone on the edge of the highest rock, sprayed with paint, with a concrete top and an iron railing.
// Place, size and turn of the top from the city's aerial photos of 2019 to 2025; the walls, the slanting slab at its foot and all heights from the photo in the parks report of 2016
// (docs/reference/city-parks.md), judged by the railing, so give or take half a metre. Guesses: the sides away from the path, and how far the rock reaches. No way up is known, so none is built.
import { noise } from '../../landmarks/klippan-rock.js';

export const TOWER = { x: -114.3, z: 1253.5, rot: 0.314, a: 1.5, b: 1.15, foot: 2.5, top: 5.75 }; // a, b: half the sides under the top; foot, top: the wall, above the path
const BATTER = 0.035; // how much wider each side is, a metre further down
const REACH = { west: 1.55, east: 3.5, north: 2.4, south: 3.7 }; // how far the rock goes on beyond the walls: steep towards the path, gentle behind
const STONES = ['#5c5b58', '#6b6661', '#4f545a', '#665a55', '#736d65', '#5a4d4a', '#54524f'], ORANGE = '#a04a34', VIOLET = '#554c68', PALE = '#a9a6ad', BLACK = '#1d1c20';
const MORTAR = '#3a3835', CAP = '#8f8a7c', IRON = '#43423f', SLAB = '#827d73', ROCK = '#7a766a', RUBBLE = ['#8f897b', '#a09a8b'];

const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
/** Triangles collected by colour: a mesh piece for each stone would be hundreds. */
const piles = () => {
  const by = new Map();
  return { face(hex, ...points) { let l = by.get(hex); if (!l) by.set(hex, l = []); for (let i = 2; i < points.length; i++) l.push(...points[0], ...points[i - 1], ...points[i]); }, each: (fn) => by.forEach((l, hex) => fn(l, hex)) };
};

/** A ring of points [x, z] round the tower, local: `t` = 0 at the walls, 1 at the edge of the rock. */
const AROUND = 52, rockRing = (t) => Array.from({ length: AROUND }, (_, i) => {
  const q = (i / AROUND) * 2 * Math.PI, c = Math.cos(q), s = Math.sin(q), round = (v) => Math.sign(v) * Math.abs(v) ** 0.6; // a square with soft corners
  const rough = 1 + 0.09 * Math.sin(q * 5 + 1) + 0.07 * Math.sin(q * 3 + 4);
  return [round(c) * (TOWER.a - 0.1 + t * rough * (c < 0 ? REACH.west : REACH.east)), round(s) * (TOWER.b - 0.1 + t * rough * (s < 0 ? REACH.north : REACH.south))];
});
const OLD_WALL = [[-3.05, 1.75], [-3, 4.7]]; // local, along its middle
const world = ([a, b]) => { const c = Math.cos(TOWER.rot), s = Math.sin(TOWER.rot); return [TOWER.x + a * c + b * s, TOWER.z - a * s + b * c]; };
export const rockOutline = () => Float64Array.from(rockRing(1).flatMap(world));
export const oldWall = () => { const [[ax, az], [bx, bz]] = OLD_WALL; return Float64Array.from([[ax - 0.26, az], [bx - 0.26, bz], [bx + 0.26, bz], [ax + 0.26, az]].flatMap(world)); };

function buildRock(p) {
  const RINGS = 11, N = AROUND, pos = [], index = [];
  for (let k = 0; k < RINGS; k++) for (const [x, z] of rockRing((k / (RINGS - 1)) ** 0.9)) pos.push(x, rockAt(p, x, z, (k / (RINGS - 1)) ** 0.9), z);
  for (let k = 0; k + 1 < RINGS; k++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, [a, b, c, d] = [k * N + i, k * N + j, (k + 1) * N + j, (k + 1) * N + i]; index.push(a, b, c, a, c, d); }
  p.put({ pos: new Float32Array(pos), nor: roundNormals(pos, index), index: new Uint16Array(index) }, ROCK);
  // The slab of concrete that leans on the rock below the west wall, towards the path.
  const [x0, x1] = [-TOWER.a - 0.2, -TOWER.a - REACH.west - 0.35], y1 = p.ground(x1, 0) + 0.5, y0 = TOWER.foot + 0.35, plate = [[x0, y0, -1.15], [x0 - 0.1, y0 - 0.05, 1.35], [x1, y1, 1.7], [x1 + 0.12, y1 + 0.1, -0.55], [(x0 + x1) / 2, (y0 + y1) / 2 + 0.05, -1.1]];
  const slab = piles(), low = plate.map(([x, y, z]) => [x + 0.35, y - 0.45, z]);
  slab.face(SLAB, ...plate.toReversed());
  plate.forEach((a, i) => { const j = (i + 1) % plate.length; slab.face(CAP, a, plate[j], low[j], low[i]); });
  slab.each((l, hex) => p.tris(l, hex));
  // What is left of an old wall runs south from there, at the foot of the rock.
  const r = dice(77), [[ax, az], [bx, bz]] = OLD_WALL;
  for (let i = 0; i < 13; i++) {
    const n = i % 7, t = (n + (i > 6 ? 0.5 : 0) + 0.5) / 7, w = 0.46 + 0.1 * r(), h = 0.3 + 0.1 * r(), d = 0.42 + 0.14 * r(), x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    if (i > 6 && r() < 0.35) continue; // the upper course has gaps
    p.box(w, h, d, RUBBLE[i % 2], x + 0.06 * (r() - 0.5), p.ground(x, z) + (i > 6 ? 0.38 : 0.07), z);
  }
}
/** Height of the rock at a local point, `t` of the way from the walls to its edge, where it dips under the ground. */
function rockAt(p, x, z, t) {
  const edge = p.ground(x, z) - 0.35, loose = Math.min(1, t * 6, (1 - t) * 4);
  return edge + (TOWER.foot + 0.15 - edge) * (1 - t ** (x < -TOWER.a ? 1 : 1.25)) + loose * (0.32 * noise(x * 0.75, z * 0.75) + 0.12 * noise(x * 1.9 + 5, z * 1.9));
}
/** Normals of a rounded surface: each corner looks the way its faces do on average. */
export function roundNormals(pos, index) {
  const nor = new Float32Array(pos.length), v = (i) => pos.slice(3 * i, 3 * i + 3);
  for (let i = 0; i < index.length; i += 3) {
    const three = [index[i], index[i + 1], index[i + 2]], [a, b, c] = three.map(v), e = b.map((q, k) => q - a[k]), f = c.map((q, k) => q - a[k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const o of three) for (let k = 0; k < 3; k++) nor[3 * o + k] += n[k];
  }
  for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; for (let k = 0; k < 3; k++) nor[i + k] /= l; }
  return nor;
}

function buildWalls(p) {
  const { a, b, foot, top } = TOWER, low = foot - 0.9, high = top - low, pile = piles(), r = dice(4711);
  const grow = (y) => (high - y) * BATTER;
  p.walls([[-a - grow(0), -b - grow(0)], [a + grow(0), -b - grow(0)], [a + grow(0), b + grow(0)], [-a - grow(0), b + grow(0)]], low, top, MORTAR, [[-a, -b], [a, -b], [a, b], [-a, b]]);
  // Each side: [half its width, distance from the middle, direction out]. u runs to the right as one looks at it.
  for (const [half, dist, nx, nz, seed] of [[a, b, 0, 1, 1], [b, a, 1, 0, 2], [a, b, 0, -1, 3], [b, a, -1, 0, 4]]) {
    const at = (u, y, d) => { // the courses are not level: they wander, but end level at the top
      const o = dist + grow(y) + d, wander = (0.05 * Math.sin(u * 2.3 + seed * 2 + y * 0.8) + 0.03 * Math.sin(u * 5.1 + y * 2.1)) * Math.min(1, (high - y) * 1.6);
      return [nx * o + nz * u, low + y + wander, nz * o - nx * u];
    };
    const stones = [], wide = (y) => half + grow(y) + 0.05;
    for (let y = 0; y < high - 0.05;) {
      let h = 0.17 + 0.27 * r();
      if (high - y - h < 0.2) h = high - y;
      const cuts = [-1];
      while (cuts.at(-1) < 1) { const next = cuts.at(-1) + (0.18 + 0.5 * r() * r() + 0.12 * r()) / wide(y); cuts.push(next > 1 - 0.2 / wide(y) ? 1 : next); }
      for (let i = 0; i + 1 < cuts.length; i++) stones.push({ u0: cuts[i] * wide(y), u1: cuts[i + 1] * wide(y), y0: y, y1: y + h, d: 0.035 + 0.06 * r(), lean: (r() - 0.5) * 0.12, nod: (r() - 0.5) * 0.12 });
      y += h;
    }
    const depth = (s, u, y) => s.d + s.lean * (u - (s.u0 + s.u1) / 2) + s.nod * (y - (s.y0 + s.y1) / 2);
    // Years of spray: clouds of orange-red above, violet below, each [u, y, radius, colour, strength].
    const clouds = Array.from({ length: 7 }, (_, i) => [(r() * 2 - 1) * half, high * (i % 2 ? 0.25 + 0.3 * r() : 0.6 + 0.3 * r()), 0.4 + 0.4 * r(), i % 2 ? VIOLET : ORANGE, 0.35 + 0.4 * r()]);
    for (const s of stones) {
      const mu = (s.u0 + s.u1) / 2, my = (s.y0 + s.y1) / 2, j = 0.006, small = Math.min(s.u1 - s.u0, s.y1 - s.y0), cut = () => small * (0.08 + 0.26 * r() * r());
      let hex = STONES[Math.floor(r() * STONES.length)];
      for (const [u, y, size, colour, much] of clouds) { const near = 1 - Math.hypot(u - mu, y - my) / size; if (near > 0) hex = mix(hex, colour, Math.min(0.6, near * much * 1.4)); }
      const [l, q, d, u] = [s.u0 + j, s.u1 - j, s.y0 + j, s.y1 - j], corners = [[l + cut(), d], [q - cut(), d], [q, d + cut()], [q, u - cut()], [q - cut(), u], [l + cut(), u], [l, u - cut()], [l, d + cut()]];
      const front = corners.map(([cu, cy]) => { const in1 = (v, m) => v - Math.sign(v - m) * Math.min(0.022, Math.abs(v - m) * 0.4); return at(in1(cu, mu), in1(cy, my), depth(s, cu, cy)); }), back = corners.map(([cu, cy]) => at(cu, cy, -0.02));
      pile.face(hex, ...front);
      front.forEach((f, i) => { const k = (i + 1) % front.length; pile.face(hex, f, back[i], back[k], front[k]); });
    }
    // Signatures nobody can read: loops drawn from the wrist. The paint lies on the stones and skips the joints.
    const hand = dice(900 + seed * 37), PARTS = 80;
    for (const ink of [PALE, ORANGE, BLACK, VIOLET]) {
      const size = 0.3 + 0.35 * hand(), long = size * (1.4 + hand()), turns = 9 + 9 * hand(), [f, g] = [hand() * 6, hand() * 6], thick = 0.012 + size * 0.014, u0 = -half + 0.1 + hand() * Math.max(0, 2 * half - long - 0.2), y0 = high * (0.35 + 0.5 * hand());
      const pen = (v) => [u0 + v * long + 0.22 * size * Math.sin(turns * v + f), y0 + 0.36 * size * Math.sin(turns * v) + 0.2 * size * Math.sin(turns * 2.3 * v + g)];
      for (let i = 0; i < PARTS; i++) {
        const [ua, ya] = pen(i / PARTS), [ub, yb] = pen((i + 1) / PARTS), mu = (ua + ub) / 2, my = (ya + yb) / 2, s = stones.find((o) => mu > o.u0 + 0.025 && mu < o.u1 - 0.025 && my > o.y0 + 0.025 && my < o.y1 - 0.025);
        if (!s) continue;
        const l = Math.hypot(ub - ua, yb - ya), eu = (-(yb - ya) / l) * thick, ey = ((ub - ua) / l) * thick, on = (u, y) => at(u, y, depth(s, u, y) + 0.005);
        pile.face(ink, on(ua - eu, ya - ey), on(ub - eu, yb - ey), on(ub + eu, yb + ey), on(ua + eu, ya + ey));
      }
    }
  }
  pile.each((l, hex) => p.tris(l, hex));
}

function buildTop(p) {
  const { a, b, top } = TOWER, A = a + 0.1, B = b + 0.1, y = top + 0.15, RAIL = 0.98, x = a - 0.04, z = b - 0.04;
  p.block(-A, A, top - 0.02, y, -B, B, CAP);
  for (const [px, pz] of [[-x, -z], [0, -z], [x, -z], [x, z], [0, z], [-x, z]]) p.limb([px, y - 0.05, pz], [px, y + RAIL, pz], 0.024, 0.024, IRON, 6);
  for (const h of [0.5, RAIL]) for (const [f, t] of [[[-x, -z], [x, -z]], [[x, -z], [x, z]], [[x, z], [-x, z]], [[-x, z], [-x, -z]]]) p.limb([f[0], y + h, f[1]], [t[0], y + h, t[1]], 0.022, 0.022, IRON, 6);
}

export function buildFogelbergTower(p) { buildRock(p); buildWalls(p); buildTop(p); }

/** Undergrowth round the foot, thickest towards the path. */
const shrubs = () => [[-2.6, -2.3, 1.3, 1, 1.1], [-0.3, -3, 2.4, 1.5, 1.6], [2.3, -2.7, 2, 1.2, 1.4], [3.9, 1.9, 1.8, 1, 1.2]].map(([a, b, len, h, wide], i) => {
  const [x, z] = world([a, b]);
  return { x, z, rot: Math.PI / 2 + TOWER.rot + 0.3 * (i % 3), len, kind: 'shrubs', luck: 0.1 + 0.11 * i, h, wide };
});

/** `sites`: what createSites() returned. */
export function addFogelbergTower(ctx, { site }) {
  const ring = rockOutline(), walls = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => world([u * TOWER.a, v * TOWER.b])).flatMap(([x, z]) => [x * 10, -z * 10]);
  for (const o of [ring, oldWall()]) ctx.addCollider(o, 'landmark'); // no trunk grows in them either
  (ctx.treeWalls ??= []).push({ r: [walls], h: (TOWER.top + 1.2) * 10, c: null }); // branches keep clear
  (ctx.gardenHedges ??= []).push(...shrubs());
  const tower = site('Fogelbergsparken, lookout tower', TOWER.x, TOWER.z, TOWER.rot, ring, buildFogelbergTower, () => ctx.heightAt(-120, 1254)); // from the path
  tower.material = ctx.materials.cover(new ctx.THREE.MeshLambertMaterial({ vertexColors: true }), 'rock', { relief: 1.2 }); // no lamp shines on it at night
  ctx.materials.near('rock', (x, z) => Math.hypot(x - TOWER.x, z - TOWER.z) < 100);
}
