// Fills a car park whose bays are known one by one: skanstorget.js, kungstorget.js, hogsbo-deck.js. Adds the lines and the cars to the lists of parked.js.
import { ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

const LINE = 5; // m: the painted lines of parked.js

const NONE = [], grids = new WeakMap(); // for each list of trees
/** The city's trees in this box. There are thousands of car parks: to go through all trees for each took a quarter of the time the city needs to load. */
function treesIn(ctx, { minx, minz, maxx, maxz }) {
  const list = ctx.trees?.list ?? NONE;
  let grid = grids.get(list);
  if (!grid) { grids.set(list, grid = new Grid(40)); for (const t of list) grid.insert(t, t.x, t.z, t.x, t.z); ctx.whenBuilt?.(() => grids.delete(list)); }
  return grid.near((minx + maxx) / 2, (minz + maxz) / 2, Math.max(maxx - minx, maxz - minz) / 2).filter((t) => t.x > minx && t.x < maxx && t.z > minz && t.z < maxz);
}

/** bays: [{ x, z: the middle, ax, az: the way it is driven into, long, wide, painted: has it lines already? }]; full: how many of them are taken (0 to 1), on(x, z): is this on
 * the square, off(x, z): no car here, floor: how far the ground they stand on lies above the asphalt that parked.js lays elsewhere. Returns { bays, cars }. */
export function fillBays(ctx, { bays, full, on, off = () => false, floor = 0 }, cars, pick, found, random) {
  const high = ctx.groundAt ?? ctx.heightAt, me = ctx.player.position, stats = { bays: bays.length, cars: 0 };
  // Round the bays, with room to spare for any car and a trunk that touches it: only few of the city's trees need the look at the square.
  const box = ringBounds(bays.flatMap(({ x, z, long, wide }) => { const r = long + wide + 5; return [x - r, z - r, x + r, z + r]; }));
  const trees = treesIn(ctx, box).filter((t) => on(t.x, t.z));
  const solid = (x, z) => ctx.postAt?.(x, z, 0.5);
  for (const { x, z, ax, az, long, wide, painted } of bays) {
    const dx = (ax * long) / 2, dz = (az * long) / 2; // from the middle to the far end
    if (!painted) for (const o of [1, -1]) {
      const ox = (az * o * wide) / 2, oz = (ax * o * wide) / 2;
      paintLine(ctx, found, x - dx - ox, z - dz + oz, x + dx - ox, z + dz + oz, floor);
    }
    if (random() > full || Math.hypot(x - me.x, z - me.z) < 6) continue; // not on top of the rider
    const tooBig = ({ type }) => type.length > long + 0.2 || type.width > wide - 0.35;
    let car = pick(random);
    for (let t = 0; t < 20 && tooBig(car); t++) car = pick(random);
    if (tooBig(car)) continue;
    const { type, paint } = car, l = type.length / 2, w = type.width / 2;
    const deep = (random() - 0.5) * Math.max(0, Math.min(0.5, long - type.length)), aside = (random() - 0.5) * 0.2, nose = random() < 0.72 ? 1 : -1;
    const cx = x + ax * deep - az * aside, cz = z + az * deep + ax * aside, rot = Math.atan2(ax * nose, az * nose) + (random() - 0.5) * 0.04, s = Math.sin(rot), c = Math.cos(rot);
    const under = [-0.95, -0.5, 0, 0.5, 0.95].some((u) => [-0.95, 0, 0.95].some((v) => { const px = cx + s * l * u + c * w * v, pz = cz + c * l * u - s * w * v; return ctx.blockedAt(px, pz) || solid(px, pz) || off(px, pz); }));
    if (under || trees.some((t) => Math.abs((t.x - cx) * s + (t.z - cz) * c) < l + 0.3 && Math.abs((t.x - cx) * c - (t.z - cz) * s) < w + 0.3)) continue;
    const f = type.wheelbase / 2, front = high(cx + s * f, cz + c * f), back = high(cx - s * f, cz - c * f), left = high(cx + c * 0.8, cz - s * 0.8), right = high(cx - c * 0.8, cz + s * 0.8);
    cars.push({ x: cx, z: cz, y: (front + back) / 2 + floor, rot, pitch: -Math.atan2(front - back, 2 * f), roll: Math.atan2(left - right, 1.6), type, paint, looks: random(), lot: true });
    stats.cars++;
  }
  return stats;
}

/** A white line on the ground from a to b. */
export function paintLine(ctx, found, ax, az, bx, bz, floor = 0) {
  const high = ctx.groundAt ?? ctx.heightAt, l = Math.hypot(bx - ax, bz - az), y0 = high(ax, az), y1 = high(bx, bz);
  found.lines.push({ x: (ax + bx) / 2, y: (y0 + y1) / 2 + floor, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), pitch: Math.atan2(y0 - y1, l), long: l / LINE });
}
