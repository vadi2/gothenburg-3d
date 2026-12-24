// Skanstorget, below Skansen Kronan: a car park, asphalt from kerb to kerb round an oval lawn. The map has the lanes and the lawn but few of
// the bays, and grass in between. The rows are those on the plan in the city's parking study of 2024 (Koucky & Partners), which found 135 to
// 151 cars on them and at the kerbs, of 166 places. street-details.js lays a kerb without a pavement towards the streets, parked.js draws the
// asphalt, the lines and the cars, roads.js leaves out the lanes, which would be stripes on the asphalt. World metres.
import { pointInRing } from '../core/geo.js';

const RING = [[-554.4, 1230.6], [-503, 1240.2], [-497.5, 1245], [-493.5, 1252], [-487.5, 1265.2], [-497.5, 1278.7], [-504.7, 1287.8], [-512.4, 1298.2], [-516.6, 1305.4], [-525.6, 1324.6], // the pavement of Sprängkullsgatan
  [-536.8, 1320.4], [-550.8, 1313.7], [-564.6, 1307], [-576.6, 1301.2], [-575.4, 1296.2]];
const LAWN = [-532, 1275.4], AROUND = 18.6; // m: its middle, and from there to the asphalt
const DEEP = 4.8, LINE = 5;                 // m: a bay, and the painted lines of parked.js
const FULL = 0.89;                          // of the bays: found by the study
// From where to where the front of a row runs, the number of bays, and on which side of it they lie.
const ROWS = [
  [-555.2, 1244.4, -572.6, 1295.3, 22, -1], [-546.1, 1247.4, -565.2, 1303.2, 24, 1],   // along the street below the hill
  [-543.5, 1236.2, -509.2, 1242.5, 15, 1], [-545.3, 1245.9, -511.2, 1252.4, 15, -1],   // along the street in the north
  [-542.9, 1255, -534.1, 1252, 4, 1], [-517.2, 1255, -506.8, 1270.6, 7, 1],            // at the lawn
  [-496.2, 1263.8, -502, 1271.2, 4, -1],                                               // at the fence
  [-550.5, 1286.4, -561.1, 1307.5, 10, -1], [-542.2, 1290.3, -552.1, 1311.6, 10, 1],   // the southern rows
  [-537.1, 1295.5, -546.7, 1314.6, 9, -1], [-527.8, 1297.3, -537.9, 1318.6, 10, 1], [-521.4, 1298.2, -531.7, 1319.3, 10, -1],
];
// Lengthwise, one by one: the side towards the lane, and on which side of it the bay lies.
const LONG = [[-531.8, 1253.6, -526.6, 1254.2, 1], [-526.3, 1254.2, -521.4, 1255, 1], [-509.6, 1274.2, -510.6, 1279.3, 1], [-501.6, 1274.2, -504.4, 1278.7, -1], [-505.7, 1279.4, -508.6, 1283.6, -1]];
const WIDE = 2.3;
const MOTORBIKES = [[-551.3, 1235.9], [-554.6, 1243.4], [-547.4, 1246.2], [-544.7, 1237.4]]; // a place for them, drawn round

const flat = RING.flat(), xs = RING.map((p) => p[0]), zs = RING.map((p) => p[1]);
const BOX = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];

/** Is this on the square? Neither the map's bays nor those along its lanes are laid here. */
export const onSkanstorget = (x, z) => x > BOX[0] && x < BOX[2] && z > BOX[1] && z < BOX[3] && pointInRing(x, z, flat);

/** The asphalt round the lawn: four corners each. */
function ground() {
  const [cx, cz] = LAWN, turns = new Set(RING.map(([x, z]) => Math.atan2(z - cz, x - cx))), quads = [];
  for (let i = 0; i < 40; i++) turns.add((i / 20 - 1) * Math.PI);
  const at = [...turns].sort((a, b) => a - b).map((a) => {
    const c = Math.cos(a), s = Math.sin(a);
    let far = 0;                              // to the edge of the square: seen from the lawn, every bit of it lies free
    for (let i = 0; i < RING.length; i++) {
      const [ax, az] = RING[i], [bx, bz] = RING[(i + 1) % RING.length], ex = bx - ax, ez = bz - az, k = c * ez - s * ex;
      if (Math.abs(k) < 1e-9) continue;
      const d = ((ax - cx) * ez - (az - cz) * ex) / k, t = ((ax - cx) * s - (az - cz) * c) / k;
      if (d > 0 && t > -1e-6 && t < 1 + 1e-6) far = Math.max(far, d);
    }
    return [cx + c * AROUND, cz + s * AROUND, cx + c * far, cz + s * far];
  });
  at.forEach((p, i) => { const q = at[(i + 1) % at.length]; quads.push([p[0], p[1], q[0], q[1], q[2], q[3], p[2], p[3]]); });
  return quads;
}

/** Every bay: its middle, the way it is driven into (ax, az), its length and width. */
function bays() {
  const out = [];
  for (const [x0, z0, x1, z1, n, side] of ROWS) {
    const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, ax = -uz * side, az = ux * side;
    for (let i = 0; i < n; i++) out.push({ x: x0 + (ux * l * (i + 0.5)) / n + (ax * DEEP) / 2, z: z0 + (uz * l * (i + 0.5)) / n + (az * DEEP) / 2, ax, az, long: DEEP, wide: l / n });
  }
  for (const [x0, z0, x1, z1, side] of LONG) {
    const l = Math.hypot(x1 - x0, z1 - z0), ax = (x1 - x0) / l, az = (z1 - z0) / l;
    out.push({ x: (x0 + x1) / 2 - (az * side * WIDE) / 2, z: (z0 + z1) / 2 + (ax * side * WIDE) / 2, ax, az, long: l, wide: WIDE });
  }
  return out;
}

/** Adds the asphalt, the lines and the cars to the lists of parked.js. */
export function fillSkanstorget(ctx, cars, pick, found, random) {
  const high = ctx.groundAt ?? ctx.heightAt, me = ctx.player.position, stats = { bays: 0, cars: 0 };
  const solid = (x, z) => ctx.postAt?.(x, z, 0.5, 1, 0.01) || ctx.postAt?.(x, z, 0.5, -1, -0.01);
  const trees = (ctx.trees?.list ?? []).filter((t) => onSkanstorget(t.x, t.z));
  const line = (ax, az, bx, bz) => {
    const l = Math.hypot(bx - ax, bz - az), y0 = high(ax, az), y1 = high(bx, bz);
    found.lines.push({ x: (ax + bx) / 2, y: (y0 + y1) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), pitch: Math.atan2(y0 - y1, l), long: l / LINE });
  };
  found.strips.push(...ground(), [-546.4, 1288.2, -537.9, 1292.5, -540.3, 1297.2, -548.7, 1292.8]); // the last: two bays reach over the lawn's edge
  MOTORBIKES.forEach((p, i) => line(...p, ...MOTORBIKES[(i + 1) % 4]));
  for (const { x, z, ax, az, long, wide } of bays()) {
    stats.bays++;
    const side = (o) => line(x - (ax * long) / 2 - (az * o * wide) / 2, z - (az * long) / 2 + (ax * o * wide) / 2, x + (ax * long) / 2 - (az * o * wide) / 2, z + (az * long) / 2 + (ax * o * wide) / 2);
    side(1);
    side(-1);
    if (random() > FULL || Math.hypot(x - me.x, z - me.z) < 6) continue; // not on top of the rider
    let car = pick(random);
    for (let t = 0; t < 20 && (car.type.length > long + 0.2 || car.type.width > wide - 0.35); t++) car = pick(random);
    const { type, paint } = car, l = type.length / 2, w = type.width / 2;
    if (type.length > long + 0.2 || type.width > wide - 0.35) continue;
    const deep = (random() - 0.5) * Math.max(0, Math.min(0.5, long - type.length)), aside = (random() - 0.5) * 0.2, nose = random() < 0.72 ? 1 : -1;
    const cx = x + ax * deep - az * aside, cz = z + az * deep + ax * aside, rot = Math.atan2(ax * nose, az * nose) + (random() - 0.5) * 0.04, s = Math.sin(rot), c = Math.cos(rot);
    const under = [-0.95, -0.5, 0, 0.5, 0.95].some((u) => [-0.95, 0, 0.95].some((v) => { const px = cx + s * l * u + c * w * v, pz = cz + c * l * u - s * w * v; return ctx.blockedAt(px, pz) || solid(px, pz); }));
    if (under || trees.some((t) => Math.abs((t.x - cx) * s + (t.z - cz) * c) < l + 0.3 && Math.abs((t.x - cx) * c - (t.z - cz) * s) < w + 0.3)) continue;
    const f = type.wheelbase / 2, front = high(cx + s * f, cz + c * f), back = high(cx - s * f, cz - c * f), left = high(cx + c * 0.8, cz - s * 0.8), right = high(cx - c * 0.8, cz + s * 0.8);
    cars.push({ x: cx, z: cz, y: (front + back) / 2, rot, pitch: -Math.atan2(front - back, 2 * f), roll: Math.atan2(left - right, 1.6), type, paint, looks: random(), fade: 0.7 + 0.3 * random() });
    stats.cars++;
  }
  ctx.stats.skanstorget = stats;
}
