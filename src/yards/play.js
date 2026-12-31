// Which things stand on which playground, and where. The map knows only the outline of each; what is on it is invented, always the same, but for those
// seen on photos: plikta.js, skar-play.js, heden-play.js, hogsbo-play.js, harlanda-places.js, toltorp-school-yard.js, guldheden-play.js, toltorp-west-play.js, krokslatt-play.js, karralund-play.js, olofshojd-corner.js, west-play.js, grimmered-grounds.js, lindholmstorget.js, overas-grounds.js, delsjo-grounds.js, nackros-play.js.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { doorways } from '../features/elbow-room.js';
import { SORTS, PAINTS } from './play-models.js';
import { gardenPlay } from './garden-play.js';
import { kungshojdPlay } from './kungshojd-play.js';
import { isPlikta, plikta } from './plikta.js';
import { hogsboPlay, yardThings } from './hogsbo-play.js';
import { nurseryThings, skarPlay } from './skar-play.js';
import { biskopNorthPlay } from './biskop-north-play.js';
import { skalltorpPlay } from './skalltorp-play.js';
import { slattaPlay } from './slatta-damm-play.js';
import { fjardingsPlay } from './fjardings-play.js';
import { creekPlay } from './kvillebacken-play.js';
import { lundbySchoolPlay, preschoolOutline } from './lundby-school-yard.js';
import { kalltorpNursery, kalltorpPlay } from './kalltorp-play.js';
import { karralundPlay } from './karralund-play.js';
import { grimmeredPlay } from './grimmered-grounds.js';
import { karlGustavPlay } from './karl-gustavsgatan-yard.js';
import { karlGustavCourtPlay } from './karl-gustavsgatan-court.js';
import { nordostPlay } from './nordost-deck.js';
import { seenPlay } from './seen-yards.js';
import { hagaPlay } from './haga-play.js';
import { kungsparkenPlay } from './kungsparken-play.js';
import { grimmeredPreschool } from './grimmered-preschool.js';
import { mosseSchoolPlay } from './mosse-school-yard.js';
import { harlandaPlay } from './harlanda-places.js';
import { hedenPlay, hedenYard, isHeden } from './heden-play.js';
import { entrancePlay } from './entrance-ground.js';
import { rambergYard } from './ramberg-yard-ground.js';
import { toltorpYard } from './toltorp-school-yard.js';
import { johannebergYard } from './johannebergsskolan-yard.js';
import { toltorpWestPlay } from './toltorp-west-play.js';
import { olofshojdPlay } from './olofshojd-corner.js';
import { anggardenPlay } from './anggarden-play.js';
import { guldhedenPlay, guldhedenYard } from './guldheden-play.js';
import { krokslattPlay } from './krokslatt-play.js';
import { fenceRound, fenceBars } from './preschool.js';
import { softGround, SOFT } from './soft-ground.js';
import { lindholmstorgetPlay } from './lindholmstorget.js';
import { masthuggetPlay } from './masthugget-play.js';
import { overasPlay } from './overas-grounds.js';
import { delsjoPlay } from './delsjo-grounds.js';
import { footPlay } from './skansberget-foot.js';
import { vasaparkenPlay } from './vasaparken-play.js';
import { nackrosPlay } from './nackros-play.js';
import { jubileePlay } from './jubileumsparken.js';
import { westPlay } from './west-play.js';
import { brunnsboPlay, brunnsboThings } from './brunnsbo-play.js';
import { COLORS } from '../core/landuse-mesh.js';

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
// From a small one between two blocks to a park's. m2, and what is wished for, most important first.
const KITS = [
  [60, ['sandpit', 'rocker', 'rocker']],
  [160, ['swings', 'sandpit', 'rocker', 'rocker']],
  [420, ['tower', 'swings', 'sandpit', 'rocker', 'rocker', 'logs']],
  [900, ['tower', 'swings', 'sandpit', 'nest', 'rocker', 'rocker', 'logs', 'rocker']],
  [Infinity, ['tower', 'pyramid', 'swings', 'sandpit', 'nest', 'swings', 'rocker', 'rocker', 'logs', 'rocker', 'tower', 'sandpit']],
];
const TRIES = 60, BESIDE = 30; // so many of them close to the first thing, where the ground is made soft

/** Generator: pauses often. Returns [{ x, z, r, things: [{ sort, x, y, z, rot, luck, paint }], edge, soft, fence }], r being how far they reach. */
export function* placePlay(ctx, landuse) {
  // Seen on photos; some stand where the map has no playground. One that it has, or a kindergarten, with one of these things in it gets nothing invented, nor
  // timbers round the map's outline, which the photo's differs from. A kindergarten's fence stays.
  const seen = [...skarPlay(ctx), ...hogsboPlay(ctx), ...slattaPlay(ctx), ...biskopNorthPlay(ctx), ...skalltorpPlay(ctx), ...kalltorpPlay(ctx), ...karralundPlay(ctx), ...grimmeredPlay(ctx), ...harlandaPlay(ctx), ...toltorpYard(ctx), ...lundbySchoolPlay(ctx), ...creekPlay(ctx), ...fjardingsPlay(ctx), ...rambergYard(ctx), ...guldhedenPlay(ctx), toltorpWestPlay(ctx), ...mosseSchoolPlay(ctx), ...grimmeredPreschool(ctx), ...karlGustavPlay(ctx), ...karlGustavCourtPlay(ctx), ...nordostPlay(ctx), ...seenPlay(ctx), ...hagaPlay(ctx), ...kungsparkenPlay(ctx), ...johannebergYard(ctx), ...krokslattPlay(ctx), ...olofshojdPlay(ctx), ...lindholmstorgetPlay(ctx), ...masthuggetPlay(ctx), ...overasPlay(ctx), ...delsjoPlay(ctx), ...westPlay(ctx), ...footPlay(ctx), ...vasaparkenPlay(ctx), ...nackrosPlay(ctx),
    ...jubileePlay(ctx), ...gardenPlay(ctx), ...kungshojdPlay(ctx)], known = seen.flatMap((p) => p.things);
  const places = [], taken = new Grid(8), inDoorway = yield* doorways(ctx); // of the kindergarten
  // Playgrounds first: many a kindergarten has one of them in its yard.
  const areas = landuse.filter((a) => a.c === 'playground').concat(landuse.filter((a) => a.c === 'kindergarten'));
  const sandy = trodden(landuse), fences = new Map(), lines = new Grid(8);
  for (const a of areas) {
    const fence = a.c === 'kindergarten' ? yield* fenceRound(ctx, preschoolOutline(flatToXZArray(a.r[0])), inDoorway) : null;
    if (!fence) continue;
    fences.set(a, fence);
    for (const p of fenceBars(fence)) lines.insert(p, p.x, p.z, p.x, p.z);
  }
  const swings = entrancePlay(ctx); // in Slottsskogen's entrance park
  places.push(swings);
  known.push(...swings.things);
  const ways = ctx.roadsNearby((s) => s.level === 0);
  const byFence = (x, z, r) => lines.near(x, z, r + 1.3).some((p) => { const dx = Math.sin(p.rot), dz = Math.cos(p.rot), t = Math.max(-p.len / 2, Math.min(p.len / 2, (x - p.x) * dx + (z - p.z) * dz)); return Math.hypot(x - p.x - dx * t, z - p.z - dz * t) < r; });
  for (const a of areas) {
    yield;
    const rings = a.r.map((r) => flatToXZArray(r)), { minx, maxx, minz, maxz } = boundsOf(rings[0]), m2 = Math.abs(area(rings[0]));
    const inside = (x, z) => rings.reduce((on, r) => on !== pointInRing(x, z, r), false);
    if (a.c === 'playground' && isPlikta(inside)) { places.push(plikta(ctx)); continue; }
    if (a.c === 'playground' && isHeden(inside)) { places.push(hedenPlay(ctx)); continue; }
    const seed = [Math.round(minx), Math.round(maxz)], kit = KITS.find(([most]) => (a.c === 'playground' ? m2 : m2 / 5) < most)[1];
    const paint = Math.floor(hash(...seed, 1) * 0.999 * PAINTS.length), turn = longestSide(rings[0]), given = nurseryThings(ctx, inside) ?? kalltorpNursery(ctx, inside) ?? hedenYard(ctx, inside) ?? yardThings(ctx, inside) ?? guldhedenYard(ctx, inside) ?? anggardenPlay(ctx, inside) ?? (known.some((t) => inside(t.x, t.z)) ? [] : null), things = given ?? [];
    const fence = fences.get(a), posts = fence ? fenceBars(fence) : [], soft = (x, z) => !sandy(x, z);
    const brunnsbo = brunnsboThings(ctx, inside);
    if (brunnsbo) things.push(...brunnsbo);
    for (const [i, sort] of given || brunnsbo ? [] : kit.entries()) {
      yield;
      const { body, room, uneven } = SORTS[sort];
      for (let t = 0; t < TRIES; t++) {
        if (t % 12 === 11) yield;
        let x = minx + (maxx - minx) * hash(seed[0] + t, seed[1], 10 + i), z = minz + (maxz - minz) * hash(seed[0], seed[1] + t, 40 + i);
        const first = things[0];
        if (first?.soft && t < BESIDE) { // one patch of sand for all of them, the sandpit and the logs just outside it
          const angle = 6.283 * hash(seed[0] + t, seed[1], 70 + i), far = 0.9 * (first.room + room) + (SOFT.has(sort) ? 0 : 1.8) + t * 0.25;
          x = first.x + Math.cos(angle) * far; z = first.z + Math.sin(angle) * far;
        }
        if (!inside(x, z) || byFence(x, z, body + 0.4) || inDoorway([x, z, x, z, body]) || taken.near(x, z, room + 3).some((o) => Math.hypot(o.x - x, o.z - z) < 0.88 * (o.room + room))) continue;
        const y = standsOn(ctx, x, z, body, uneven, inside);
        if (y === null) continue;
        const onLawn = soft(x, z), it = { sort, x, y, z, rot: turn + Math.floor(hash(x, z, 3) * 4) * (Math.PI / 2) + (onLawn ? 0.06 : 0.24) * (hash(x, z, 4) - 0.5), luck: hash(x, z, 5), paint, room, soft: onLawn };
        things.push(it);
        taken.insert(it, x, z, x, z);
        break;
      }
    }
    if (!things.length && !fence) continue;
    const clear = (x, z) => { if (!inside(x, z) || !soft(x, z) || ctx.blockedAt(x, z)) return false; const r = ways(x, z, 5); return !(r && r.dist < (r.seg.width || 2) / 2 + 0.3) && !byFence(x, z, 0.25); };
    const bed = yield* softGround(things.filter((t) => t.soft), turn, clear);
    const edge = a.c === 'playground' ? edges(ctx, rings) : [];
    const all = [...things, ...posts], x = all.reduce((s, t) => s + t.x, 0) / all.length, z = all.reduce((s, t) => s + t.z, 0) / all.length;
    places.push({ x, z, r: Math.max(...all.map((t) => Math.hypot(t.x - x, t.z - z))) + 4, things, edge, soft: bed, fence, posts });
  }
  places.push(...seen);
  return places.concat(brunnsboPlay(ctx));
}

/** Returns fn(x, z): is the trodden sand of a playground drawn here, and no lawn over it? The later of two areas lies on top. */
function trodden(landuse) {
  const grid = new Grid(60);
  landuse.forEach((a, n) => {
    if (!COLORS[a.c]) return;
    const f = a.r[0]; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < f.length; i += 2) { x0 = Math.min(x0, f[i]); x1 = Math.max(x1, f[i]); y0 = Math.min(y0, f[i + 1]); y1 = Math.max(y1, f[i + 1]); }
    grid.insert({ n, a, rings: null }, x0 / 10, -y1 / 10, x1 / 10, -y0 / 10);
  });
  return (x, z) => {
    let top = null;
    for (const g of grid.at(x, z)) if (!(top?.n > g.n) && (g.rings ??= g.a.r.map((r) => flatToXZArray(r))).reduce((on, r) => on !== pointInRing(x, z, r), false)) top = g;
    return top?.a.c === 'playground';
  };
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
      if (high - low > 1.4 * uneven || !inside(px, pz) || ctx.blockedAt(px, pz) || ctx.postAt?.(px, pz, 0.45)) return null;
      const road = ctx.nearestRoad(px, pz, 4);
      if (road && road.dist < (road.seg.width || 2) / 2 + 0.3) return null;
    }
  }
  return ctx.heightAt(x, z);
}

function boundsOf(p) { let minx = Infinity, maxx = -Infinity, minz = Infinity, maxz = -Infinity; for (let i = 0; i < p.length; i += 2) { minx = Math.min(minx, p[i]); maxx = Math.max(maxx, p[i]); minz = Math.min(minz, p[i + 1]); maxz = Math.max(maxz, p[i + 1]); } return { minx, maxx, minz, maxz }; }
function area(p) { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n; a += p[i] * p[k + 1] - p[k] * p[i + 1]; } return a / 2; }
function longestSide(p) { let best = 0, dir = 0; for (let i = 0, n = p.length; i < n; i += 2) { const k = (i + 2) % n, dx = p[k] - p[i], dz = p[k + 1] - p[i + 1], l = Math.hypot(dx, dz); if (l > best) { best = l; dir = Math.atan2(dx, dz); } } return dir; }
