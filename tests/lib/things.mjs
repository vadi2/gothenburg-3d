// Rectangles for what stands in a yard, and which of them stand in one another, in houses or in streets: tests/goods-yard.mjs, crane-yard.mjs.
const DEG = 180 / Math.PI, SIZE = { container: [6.06, 2.44], skip: [3.8, 1.9], pallets: [1.2, 0.8] }; // m, length and width: KINDS in features/terrain-yards.js
/** `way` in degrees from east to north. */
export const thing = (name, x, z, way, long, wide) => { const c = Math.cos(way / DEG), s = Math.sin(way / DEG); return { name, x, z, u: [c, -s], v: [s, c], l: long / 2, w: wide / 2, r: Math.hypot(long, wide) / 2 }; };
export const between = (name, [ax, az], [bx, bz], wide, long = Math.hypot(bx - ax, bz - az)) => thing(name, (ax + bx) / 2, (az + bz) / 2, Math.atan2(az - bz, bx - ax) * DEG, long, wide);
/** Rows as INNER_CARS of traffic/inner-depots.js, and as GOODS of yards/brunnsbo-works.js. */
export const parked = (name, sets, long, wide) => sets.flatMap(([[ax, az], places]) => places.map(([x, z]) => thing(name, x, z, Math.atan2(-az, ax) * DEG, long, wide)));
export const goods = (rows) => rows.flatMap(([kind, rot, , , size, ...places]) => places.map(([x, z]) => thing(kind, x, z, rot * DEG - 90, SIZE[kind][0] * (size?.[2] ?? 1), SIZE[kind][1] * (size?.[0] ?? 1))));

const spots = ({ x, z, u, v, l, w }) => Array.from({ length: 121 }, (_, i) => { const a = l * ((i % 11) / 5 - 1), b = w * (Math.floor(i / 11) / 5 - 1); return [x + u[0] * a + v[0] * b, z + u[1] * a + v[1] * b]; });
/** Do two rectangles overlap? Not if one of their four directions keeps them apart. */
const meet = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) < p.r + q.r && [p.u, p.v, q.u, q.v].every(([ax, az]) => {
  const reach = (t) => t.l * Math.abs(t.u[0] * ax + t.u[1] * az) + t.w * Math.abs(t.v[0] * ax + t.v[1] * az);
  return Math.abs((p.x - q.x) * ax + (p.z - q.z) * az) < reach(p) + reach(q) - 0.02;
});
export const pairs = (list) => list.filter((p, i) => list.some((q, j) => j > i && meet(p, q)));
export const inside = (list, at) => list.filter((t) => spots(t).some(([x, z]) => at(x, z)));
export const say = (list) => (list.length ? ': ' + list.map((t) => `${t.name} at ${t.x.toFixed(1)}, ${t.z.toFixed(1)}`).join('; ') : '');
