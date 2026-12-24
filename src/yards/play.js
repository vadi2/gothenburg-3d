// Which things stand on which playground, and where. The map knows only the outline of each; what is on it is invented, always the same.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { doorways } from '../features/elbow-room.js';
import { SORTS, PAINTS } from './play-models.js';
import { isPlikta, plikta } from './plikta.js';

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
// From a small one between two blocks to a park's. m2, and what is wished for, most important first.
const KITS = [
  [60, ['sandpit', 'rocker', 'rocker']],
  [160, ['swings', 'sandpit', 'rocker', 'rocker']],
  [420, ['tower', 'swings', 'sandpit', 'rocker', 'rocker', 'logs']],
  [900, ['tower', 'swings', 'sandpit', 'nest', 'rocker', 'rocker', 'logs', 'rocker']],
  [Infinity, ['tower', 'pyramid', 'swings', 'sandpit', 'nest', 'swings', 'rocker', 'rocker', 'logs', 'rocker', 'tower', 'sandpit']],
];
const TRIES = 60;

/** Generator: pauses often. Returns [{ x, z, r, things: [{ sort, x, y, z, rot, luck, paint }], edge }], r being how far they reach. */
export function* placePlay(ctx, landuse) {
  const places = [], taken = new Grid(8), inDoorway = yield* doorways(ctx); // of the kindergarten
  // Playgrounds first: many a kindergarten has one of them in its yard.
  const areas = landuse.filter((a) => a.c === 'playground').concat(landuse.filter((a) => a.c === 'kindergarten'));
  for (const a of areas) {
    yield;
    const rings = a.r.map((r) => flatToXZArray(r)), { minx, maxx, minz, maxz } = boundsOf(rings[0]), m2 = Math.abs(area(rings[0]));
    const inside = (x, z) => rings.reduce((on, r) => on !== pointInRing(x, z, r), false);
    if (a.c === 'playground' && isPlikta(inside)) { places.push(plikta(ctx)); continue; }
    const seed = [Math.round(minx), Math.round(maxz)], kit = KITS.find(([most]) => (a.c === 'playground' ? m2 : m2 / 5) < most)[1];
    const paint = Math.floor(hash(...seed, 1) * 0.999 * PAINTS.length), turn = longestSide(rings[0]), things = [];
    for (const [i, sort] of kit.entries()) {
      yield;
      const { body, room, uneven } = SORTS[sort];
      for (let t = 0; t < TRIES; t++) {
        if (t % 12 === 11) yield;
        const x = minx + (maxx - minx) * hash(seed[0] + t, seed[1], 10 + i), z = minz + (maxz - minz) * hash(seed[0], seed[1] + t, 40 + i);
        if (!inside(x, z) || inDoorway([x, z, x, z, body]) || taken.near(x, z, room + 3).some((o) => Math.hypot(o.x - x, o.z - z) < 0.88 * (o.room + room))) continue;
        const y = standsOn(ctx, x, z, body, uneven, inside);
        if (y === null) continue;
        const it = { sort, x, y, z, rot: turn + Math.floor(hash(x, z, 3) * 4) * (Math.PI / 2) + 0.24 * (hash(x, z, 4) - 0.5), luck: hash(x, z, 5), paint, room };
        things.push(it);
        taken.insert(it, x, z, x, z);
        break;
      }
    }
    if (!things.length) continue;
    const edge = a.c === 'playground' ? edges(ctx, rings) : [];
    const x = things.reduce((s, t) => s + t.x, 0) / things.length, z = things.reduce((s, t) => s + t.z, 0) / things.length;
    places.push({ x, z, r: Math.max(...things.map((t) => Math.hypot(t.x - x, t.z - z))) + 4, things, edge });
  }
  return places;
}

/** The timbers around the sand, [x0, z0, x1, z1] each, with gaps where a path comes in or a wall stands. */
function edges(ctx, rings) {
  const list = [];
  const clear = (x, z) => { const r = ctx.nearestRoad(x, z, 12, (s) => s.level === 0); return !ctx.blockedAt(x, z) && !(r && r.dist < (r.seg.width || 2) / 2 + 0.5); };
  for (const p of rings) for (let i = 0, n = p.length; i < n; i += 2) {
    const k = (i + 2) % n, dx = p[k] - p[i], dz = p[k + 1] - p[i + 1], l = Math.hypot(dx, dz), many = Math.max(1, Math.round(l / 2.4));
    if (l < 0.3) continue;
    for (let j = 0; j < many; j++) {
      const at = [j / many, (j + 0.5) / many, (j + 1) / many].map((f) => [p[i] + dx * f, p[i + 1] + dz * f]);
      if (at.every(([x, z]) => clear(x, z))) list.push([...at[0], ...at[2]]);
    }
  }
  return list;
}

/** The height of the ground, or null where something is in the way within `body` m, or the ground is too steep. */
function standsOn(ctx, x, z, body, uneven, inside) {
  let low = Infinity, high = -Infinity;
  for (let r = body; r >= 0; r -= 0.75) {
    const n = Math.max(1, Math.ceil((r * 6.28) / 0.8));
    for (let i = 0; i < n; i++) {
      const px = x + r * Math.cos((i / n) * 6.283), pz = z + r * Math.sin((i / n) * 6.283), y = ctx.heightAt(px, pz);
      low = Math.min(low, y); high = Math.max(high, y);
      if (high - low > 1.4 * uneven || !inside(px, pz) || ctx.blockedAt(px, pz) || ctx.postAt?.(px, pz, 0.45, 1, 0.01) || ctx.postAt?.(px, pz, 0.45, -1, -0.01)) return null;
      const road = ctx.nearestRoad(px, pz, 4);
      if (road && road.dist < (road.seg.width || 2) / 2 + 0.3) return null;
    }
  }
  return ctx.heightAt(x, z);
}

function boundsOf(p) { let minx = Infinity, maxx = -Infinity, minz = Infinity, maxz = -Infinity; for (let i = 0; i < p.length; i += 2) { minx = Math.min(minx, p[i]); maxx = Math.max(maxx, p[i]); minz = Math.min(minz, p[i + 1]); maxz = Math.max(maxz, p[i + 1]); } return { minx, maxx, minz, maxz }; }
function area(p) { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n; a += p[i] * p[k + 1] - p[k] * p[i + 1]; } return a / 2; }
function longestSide(p) { let best = 0, dir = 0; for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n, dx = p[k] - p[i], dz = p[k + 1] - p[i + 1], l = Math.hypot(dx, dz); if (l > best) { best = l; dir = Math.atan2(dx, dz); } } return dir; }
