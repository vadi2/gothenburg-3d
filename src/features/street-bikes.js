// Bike racks and the bikes in them, for street-details.js. Placed last, when trees, lamps and bins have found their
// places, so that no hoop grows through a trunk. In the middle of town racks are longer and nearly full, as in the
// photos of Järntorget and the canal (docs/reference/street-furniture-and-lamps.md): bikes on both sides of a hoop,
// leaning against it, front or back first, and here and there one that fell over.
import { hash01 } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { hoopFits, racksOffPaths } from './furniture.js';
import { doorways } from './elbow-room.js';

const STEP = 0.7;      // m between hoops
const LENGTH = 1.9;    // m between two rows, end to end: a bike and how far it may stand askew
const TOWN = 1700;     // m from Gustaf Adolfs torg: here racks are full
const FALLEN = 1.29;   // rad: lies on its wheels and the end of the handlebar
const PAINTS = [['#1f2123', 5], ['#33373b', 3], ['#7f2b27', 2], ['#2b4766', 2], ['#cfcbbf', 2], ['#3c5c47', 1], ['#767c80', 2], ['#6d8fa3', 1], ['#b9a27a', 1], ['#58293d', 1]];
const RADIUS = { bench: 0.9, dock: 3.4, tree: 0.35, shelter: 2.2, table: 0.9, board: 0.5 }; // the rest is as thin as a lamp
// Drottningtorget's rows, which the map does not have, off the aerial photo of 2025: [x, z, x, z], from the first hoop to the last. A field of 15 rows east of the fountain, and three rows by the bus stops.
const ROWS = Array.from({ length: 15 }, (_, i) => {
  const t = i / 14, planted = i > 0 && i < 6 ? 3.4 : 0; // there a bed and a kiosk stand at the row's west end
  const a = [407.9 + 10.4 * t, -118.4 + 49 * t], b = [422.8 + 7.4 * t, -121.4 + 47.6 * t], k = planted / Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, ...b];
}).concat([[349.6, -102.5, 352.5, -90.8], [354.6, -104.2, 357.4, -93.3], [359.2, -105.8, 360.8, -96.7]]);
const LONG_TABLE = 1.45; // those with benches for six

/**
 * The hoops of all racks, clear of trunks and street furniture: [{ x, z, rot, id, fill, end }], end: ±1 where a fallen bike lies.
 * mapped: the racks of the map, already off the street. A thing in the way costs the row a hoop, not the whole rack.
 */
export function* placeHoops(ctx, streets, mapped) {
  const racks = yield* racksOffPaths(ctx, streets, mapped);
  const inDoorway = yield* doorways(ctx);
  const things = new Grid(8), wanted = new Set(), cell = (x, z) => things.key(Math.floor(x / 8), Math.floor(z / 8));
  const alongRows = ROWS.flatMap(([x0, z0, x1, z1]) => [{ x: x0, z: z0 }, { x: (x0 + x1) / 2, z: (z0 + z1) / 2 }, { x: x1, z: z1 }]); // with the cells round them, the whole row
  for (const r of [...racks, ...alongRows]) for (const i of [-8, 0, 8]) for (const j of [-8, 0, 8]) wanted.add(cell(r.x + i, r.z + j));
  let n = 0;
  for (const { kind, items } of [...ctx.posts, { kind: 'tree', items: ctx.trees?.list || [] }]) for (const { x, z, long } of items) {
    if (++n % 4000 === 0) yield;
    if (!wanted.has(cell(x, z))) continue;
    const r = long ? LONG_TABLE : RADIUS[kind] ?? 0.25;
    things.insert({ x, z, r }, x - r, z - r, x + r, z + r);
  }
  const hoops = [], own = new Grid(4);
  // Next to a hoop of the same row there is room, in front of it only a bike's length away: the bikes of two rows must not meet.
  const meets = (h, x, z, sin, cos) => { const dx = h.x - x, dz = h.z - z, v = Math.abs(dx * sin + dz * cos); return Math.abs(dx * cos - dz * sin) < STEP - 0.05 && v < LENGTH; };
  const clear = (x, z, sin, cos) => !own.near(x, z, LENGTH).some((h) => Math.hypot(h.x - x, h.z - z) < STEP - 0.05 || meets(h, x, z, sin, cos) || meets({ x, z }, h.x, h.z, Math.sin(h.rot), Math.cos(h.rot)))
    && !things.near(x, z, 1).some((t) => { const dx = t.x - x, dz = t.z - z; return Math.abs(dx * cos - dz * sin) < 0.3 + t.r && Math.abs(dx * sin + dz * cos) < 0.85 + t.r; });
  /** Hoop i of the row through r; the five in the middle are on the map. */
  const add = (r, i) => {
    const sin = Math.sin(r.rot), cos = Math.cos(r.rot), x = r.x + cos * i * STEP, z = r.z - sin * i * STEP;
    if ([-0.5, 0, 0.5].some((v) => ctx.blockedAt(x + sin * v, z + cos * v))) return; // the rack ends at a wall
    if (inDoorway([x - 0.9 * sin, z - 0.9 * cos, x + 0.9 * sin, z + 0.9 * cos, 0.24])) return; // a parked bike is longer than its hoop, and stands beside it
    if (!clear(x, z, sin, cos) || (Math.abs(i) > 2 && !hoopFits(ctx, streets, x, z, r.rot))) return;
    const h = { x, z, rot: r.rot, id: `${r.id}:${i}`, fill: r.fill };
    hoops.push(h); own.insert(h, x, z, x, z);
  };
  for (let k = 0; k < racks.length; k++) {
    if (k % 20 === 0) yield;
    const r = racks[k], town = Math.hypot(r.x, r.z) < TOWN;
    r.fill = (town ? 0.4 : 0.1) + 0.55 * hash01(`${r.id}:fill`);
    r.more = town ? [1, -1].map((s) => Math.floor(7 * hash01(`${r.id}:row${s}`))) : [0, 0];
    for (let i = -2; i <= 2; i++) add(r, i);
  }
  // Longer rows in town, once every rack of the map has its place.
  for (let k = 0; k < racks.length; k++) {
    if (k % 5 === 0) yield;
    racks[k].more.forEach((m, s) => { for (let i = 3; i < 3 + m; i++) add(racks[k], s ? -i : i); });
  }
  for (const [k, [x0, z0, x1, z1]] of ROWS.entries()) {
    yield;
    const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / STEP), r = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, rot: Math.atan2(z0 - z1, x1 - x0), id: `drottningtorget:${k}`, fill: 0.2 + 0.35 * hash01(`drottningtorget:${k}:fill`) };
    for (let i = 0; i <= n; i++) add(r, i - n / 2);
  }
  // At some ends of rows there is room for a bike that fell over, away from the last hoop.
  for (const h of hoops) {
    if (hash01(`${h.id}:fell`) > 0.12) continue;
    yield;
    const sin = Math.sin(h.rot), cos = Math.cos(h.rot);
    h.end = [1, -1].find((s) => [1, 1.7].every((k) => { const x = h.x + cos * k * STEP * s, z = h.z - sin * k * STEP * s; return clear(x, z, sin, cos) && !inDoorway([x - 0.5 * sin, z - 0.5 * cos, x + 0.5 * sin, z + 0.5 * cos, 0.35]) && hoopFits(ctx, streets, x, z, h.rot); }));
  }
  return hoops;
}

/** Bikes for those hoops: [{ x, z, rot, lean, size, low, color }]. */
export function* parkBikes(ctx, hoops) {
  const total = PAINTS.reduce((a, [, w]) => a + w, 0), colors = PAINTS.flatMap(([c, w]) => Array(w).fill(new ctx.THREE.Color(c)));
  const bikes = [];
  let n = 0;
  for (const p of hoops) {
    if (++n % 200 === 0) yield;
    const h = (k) => hash01(`${p.id}:${k}`), sin = Math.sin(p.rot), cos = Math.cos(p.rot);
    const at = (u, v) => [p.x + cos * u + sin * v, p.z - sin * u + cos * v];
    const taken = [-1, 1].filter((side) => h(side) < p.fill);
    for (const side of taken) {
      const back = h(`b${side}`) > 0.5, [x, z] = at(side * 0.16, (h(`v${side}`) - 0.5) * 0.3);
      if (ctx.blockedAt(x, z)) continue; // the rack ends at a wall
      // The top leans towards the hoop; a bike that is turned round leans the other way in its own metres.
      bikes.push({ x, z, rot: p.rot + (back ? Math.PI : 0) + (h(`t${side}`) - 0.5) * 0.16, lean: side * (back ? -1 : 1) * (0.03 + 0.07 * h(`l${side}`)),
        size: 0.95 + 0.08 * h(`s${side}`), low: h(`m${side}`) < 0.42, color: colors[Math.floor(h(`c${side}`) * total)] });
    }
    if (p.end) {
      const [x, z] = at(p.end * 0.38, 0.1);
      bikes.push({ x, z, rot: p.rot + 0.12, lean: -p.end * FALLEN, size: 1, low: h('fm') < 0.42, color: colors[Math.floor(h('fc') * total)] });
    }
  }
  for (const { x, z, rot, id } of ctx.yardBikes ?? []) { // those leaning at a café: see shops/yard-cafes.js
    const h = (k) => hash01(`${id}:${k}`);
    bikes.push({ x, z, rot: rot + (h('t') - 0.5) * 0.12, lean: (h('b') > 0.5 ? 1 : -1) * (0.05 + 0.06 * h('l')), size: 0.95 + 0.08 * h('s'), low: h('m') < 0.42, color: colors[Math.floor(h('c') * total)] });
  }
  return bikes;
}
