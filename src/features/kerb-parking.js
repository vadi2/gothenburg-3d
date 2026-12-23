// Cars parked elsewhere than in the car parks of src/traffic/parked.js: a row along one kerb of the side streets between the
// blocks, where the lanes of the traffic move over, and two gatherings of old ones by the water. Found once, a little per
// frame, by the generator given to ctx.parking; parked.js draws them with its own and makes them solid.
import { Grid } from '../core/spatial.js';
import { distSqToSegment, flatToXZArray, rng } from '../core/geo.js';

// Owners of old ones like to meet by the water on a summer evening: middle of the row, which way they face, and who is there.
const MEETS = [
  { x: -362, z: 2, rot: 5 * Math.PI / 12, cars: ['amazon2', 'pv', 'p1800', 'amazonEstate', 's144'] },   // Packhusplatsen
  { x: -1640, z: 44, rot: 7 * Math.PI / 12, cars: ['pv', 'tourer', 'amazon', 'p1800'] },          // Lindholmen, not far from where the first one left the works in 1927
];
const KERB = { width: 2.1, junction: 11, zebra: 8, wall: 13 }; // m: what a row takes of the street, how far it stays from corners and zebras, how near the houses are
const ROAD_Y = 0.14, LIFT = 0.08; // top of the asphalt; what parked.js adds to y

export default {
  name: 'kerb-parking',
  order: 61, // after the traffic
  async init(ctx) {
    if (!ctx.traffic) return;
    const { segments } = await ctx.load('roads');
    let lanes = [], moved = 0;
    ctx.parking.push(function* (cars, pick) {
      while (!ctx.traffic.network) yield 'wait';
      const rails = new Grid(16), found = [];
      let count = 0;
      for (const s of segments) {
        if (!(++count % 3000)) yield;
        if (s.t !== 'rail') continue;
        const p = flatToXZArray(s.p);
        for (let i = 0; i + 3 < p.length; i += 2) rails.insert(p.subarray(i, i + 4), Math.min(p[i], p[i + 2]) - 5, Math.min(p[i + 1], p[i + 3]) - 5, Math.max(p[i], p[i + 2]) + 5, Math.max(p[i + 1], p[i + 3]) + 5);
      }
      gather(ctx, found, pick);
      const free = cars.filter((c) => !found.some((f) => Math.hypot(c.x - f.x, c.z - f.z) < 5)); // the gathering has this corner of the car park
      cars.length = 0; for (const c of free) cars.push(c);
      yield;
      lanes = yield* alongKerbs(ctx, rails, found, pick);
      const me = ctx.player.position;
      for (const c of found) if (Math.hypot(c.x - me.x, c.z - me.z) > 5) cars.push(c); // not on top of the rider
      ctx.stats.kerbCars = found.length;
    });
    ctx.onUpdate((dt) => {
      if (!lanes.length || moved === 1 || !ctx.stats.parked) return;
      moved = Math.min(1, moved + dt / 2); // the traffic makes room, over two seconds
      for (const { lane, from, to } of lanes) lane.offset = from + (to - from) * moved;
    });
  },
};

/** A car as parked.js wants it, with its wheels on the ground. up: how far what it stands on lies above that. */
function standing({ heightAt }, x, z, rot, type, paint, random, up = 0) {
  const s = Math.sin(rot), c = Math.cos(rot), half = type.wheelbase / 2, front = heightAt(x + s * half, z + c * half), back = heightAt(x - s * half, z - c * half);
  const roll = Math.atan2(heightAt(x + c * 0.8, z - s * 0.8) - heightAt(x - c * 0.8, z + s * 0.8), 1.6);
  return { x, z, y: (front + back) / 2 + up - LIFT, rot, pitch: -Math.atan2(front - back, half * 2), roll, type, paint, looks: random(), fade: 0.7 + 0.3 * random() };
}

function gather(ctx, out, pick) {
  for (const { x, z, rot, cars } of MEETS) {
    const random = rng(Math.round(x * 7 + z)), s = Math.sin(rot), c = Math.cos(rot);
    cars.forEach((name, i) => {
      const side = (i - (cars.length - 1) / 2) * 3.1, along = (random() - 0.5) * 0.5, { type, paint } = pick(random, name);
      const car = standing(ctx, x + side * c + along * s, z - side * s + along * c, rot + (random() - 0.5) * 0.12, type, paint, random, 0.02);
      if (![-1.8, 0, 1.8].some((d) => ctx.blockedAt(car.x + d * s, car.z + d * c) || ctx.postAt?.(car.x + d * s, car.z + d * c, 0.5, 1, 0.01))) out.push(car);
    });
  }
}

/** Rows along one kerb of the residential streets between houses. Adds the cars to `out`; returns the lanes that have to move over. */
function* alongKerbs(ctx, rails, out, pick) {
  const moved = [], done = new Set(), FOOT = new Set(['footway', 'path', 'cycleway', 'pedestrian', 'steps', 'track', 'bridleway']);
  for (const lane of ctx.traffic.network.lanes) {
    const { xz, cum, length, seg, half, zebras } = lane;
    if (seg.c !== 'residential' || !seg.n || !lane.reverse || done.has(lane.reverse) || lane.bridge || seg.tu || length < 2 * KERB.junction + 10 || half < 3.2) continue;
    done.add(lane);
    yield;
    const random = rng(Math.abs(Math.round(xz[0] * 31 + xz[1] * 17)) + 1), at = {}, before = out.length;
    const point = (s) => {
      let i = 0; while (i < cum.length - 2 && cum[i + 1] < s) i++;
      const j = 2 * i, l = cum[i + 1] - cum[i] || 1, t = (s - cum[i]) / l;
      at.dx = (xz[j + 2] - xz[j]) / l; at.dz = (xz[j + 3] - xz[j + 1]) / l; at.x = xz[j] + at.dx * t * l; at.z = xz[j + 1] + at.dz * t * l;
      return at;
    };
    // Between the blocks, not among villas: walls close by on both sides along much of the street.
    let near = 0, all = 0;
    for (let s = 5; s < length; s += 9) { const p = point(s); for (const side of [-1, 1]) { all++; for (let d = half + 1.5; d <= KERB.wall; d += 2.5) if (ctx.blockedAt(p.x - p.dz * side * d, p.z + p.dx * side * d)) { near++; break; } } }
    if (near < all * 0.45) continue;
    const m = point(length / 2), side = -m.dz * 0.6 + m.dx * 0.8 > 0 ? 1 : -1; // the same kerb all along a straight street, whichever way its parts are drawn
    const others = (r) => r.level === 0 && r.name !== seg.n, road = (r) => others(r) && !FOOT.has(r.cls), foot = (r) => others(r) && FOOT.has(r.cls);
    for (let s = KERB.junction; s < length - KERB.junction;) {
      let kind = pick(random); while (kind.type.width > 1.95) kind = pick(random);
      const { type, paint } = kind, l = type.length, mid = s + l / 2, gap = 0.6 + random() * 1.1;
      s += l + gap;
      if (s > length - KERB.junction) break;
      if (random() < 0.16 || zebras.some((z) => Math.abs(z - mid) < KERB.zebra)) continue;
      const { dx, dz } = point(Math.max(0, mid - l / 2 - 5)), after = point(Math.min(length, mid + l / 2 + 5));
      if (dx * after.dx + dz * after.dz < 0.992) continue; // in a bend the others would graze it
      const p = point(mid), off = side * (half - 0.14 - random() * 0.12 - type.width / 2), x = p.x - p.dz * off, z = p.z + p.dx * off;
      const hits = [-l / 2, -l / 4, 0, l / 4, l / 2].some((d) => {
        const px = x + p.dx * d, pz = z + p.dz * d;
        return ctx.blockedAt(px, pz) || ctx.postAt?.(px, pz, 0.9, 1, 0.01) || ctx.postAt?.(px, pz, 0.9, -1, -0.01);
      });
      if (hits || ctx.roofAt?.(x, z)) continue;
      const r = ctx.nearestRoad(x, z, 12, road), f = ctx.nearestRoad(x, z, 4, foot);
      if ((r && r.dist < (r.seg.width || 4) / 2 + l / 2 + 2) || (f && f.dist < l / 2 + 0.3)) continue;
      if (rails.at(x, z).some(([ax, az, bx, bz]) => distSqToSegment(x, z, ax, az, bx, bz) < 12)) continue;
      out.push({ ...standing(ctx, x, z, Math.atan2(p.dx * side, p.dz * side) + (random() - 0.5) * 0.03, type, paint, random, ROAD_Y), kerb: true });
    }
    if (out.length === before) continue;
    const middle = (2 * half - KERB.width) / 4, over = KERB.width / 2 * side; // what is left is shared by the two lanes
    moved.push({ lane, from: lane.offset, to: middle - over }, { lane: lane.reverse, from: lane.reverse.offset, to: middle + over });
  }
  return moved;
}
