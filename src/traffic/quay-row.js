// The unbroken row of parked cars along the canal's south quay, across from Feskekörka: slanted, their noses at the edge stone,
// as on the photo from the air in docs/reference/rosenlund-canal.md. The map has bays there too, 60 degrees to Brogatan and square at the
// corner, but only for part of the row, and under the game's streets, which are drawn down the middle of the quay. Where the quay is too
// narrow for that beside a street with traffic both ways, the row goes on lengthwise.
// parking-bays.js opens the kerb and the pavement for it, parked.js moves the traffic over and draws the cars, the asphalt and the lines.
import { distSqToSegment } from '../core/geo.js';

const EDGE = [[-698.6, 613.8], [-694.4, 616.6], [-690, 620.1], [-686.5, 624.6], [-653, 682.4], [-645.4, 693.2], [-633.8, 705.6], [-620.5, 715.5], [-607.4, 722.5], [-576, 733.7]]; // of the water
const STREETS = new Set(['Brogatan', 'Pusterviksgatan']);
const PITCH = 2.73;                 // m along the water, more where it bends or a lamp stands between two cars
const BESIDE = 0.18;                // m: half of what is free between two of them, at least
const SLANT = [[56, 60], [66, 50], [84, 50], [96, 60], [106, 90]]; // m along the water, degrees to it: flatter where the street comes closest, square at the corner
const LENGTHWISE = [129.5, 173];    // m along the water: here one behind the other
const CLEAR = 0.5, PAVED = 0.6;     // m from the water to the cars and to where the asphalt ends (the rest is the quay's own stone)
const OVER = -0.7;                  // m: how far beside the middle of Brogatan its only lane runs, away from the row

const cum = [0];
for (let i = 1; i < EDGE.length; i++) cum.push(cum[i - 1] + Math.hypot(EDGE[i][0] - EDGE[i - 1][0], EDGE[i][1] - EDGE[i - 1][1]));

/** The point s metres along the water, (dx, dz) along it (eastwards) and (nx, nz) towards the water. */
function at(s) {
  const on = (d) => {
    let i = 1;
    while (i < EDGE.length - 1 && cum[i] < d) i++;
    const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
    return [EDGE[i - 1][0] + (EDGE[i][0] - EDGE[i - 1][0]) * t, EDGE[i - 1][1] + (EDGE[i][1] - EDGE[i - 1][1]) * t];
  };
  const [x, z] = on(s), a = on(s - 3), b = on(s + 3), l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
  return { x, z, dx, dz, nx: dz, nz: -dx };
}

/** Is this the place of a bay of the row? The map's own ones are left out. */
export const onQuay = (x, z) => EDGE.some((b, i) => i && distSqToSegment(x, z, ...EDGE[i - 1], ...b) < 7 ** 2);

/** The traffic lanes beside the row: null, or how far they move over (0: not at all). */
export function besideQuay({ xz, seg, reverse }) {
  if (!STREETS.has(seg.n)) return null;
  const m = 2 * Math.floor((xz.length - 2) / 4), x = (xz[m] + xz[m + 2]) / 2, z = (xz[m + 1] + xz[m + 3]) / 2;
  if (!EDGE.some((b, i) => i && distSqToSegment(x, z, ...EDGE[i - 1], ...b) < 17 ** 2)) return null;
  return reverse ? 0 : OVER;
}

/** The asphalt from the quay's edge stone to under the carriageway: four corners each. */
export function quayGround(ctx) {
  const quads = [], street = (s) => STREETS.has(s.name);
  let last = null;
  for (let s = 0; s <= cum[cum.length - 1]; s += 2) {
    const p = at(s);
    let far = 0;
    for (let d = 3; d < 22 && !far; d += 0.25) {
      const r = ctx.nearestRoad(p.x - p.nx * d, p.z - p.nz * d, 8, street);
      if (r && r.dist < (r.seg.width || 6) / 2 - 0.35) far = d;
    }
    const now = far && [p.x - p.nx * PAVED, p.z - p.nz * PAVED, p.x - p.nx * far, p.z - p.nz * far];
    if (now && last) quads.push([last[0], last[1], now[0], now[1], now[2], now[3], last[2], last[3]]);
    last = now;
  }
  return quads;
}

/** Adds the cars and the lines between them to the lists of parked.js. */
export function fillQuay(ctx, cars, pick, found, random) {
  const ground = ctx.groundAt ?? ctx.heightAt, me = ctx.player.position;
  const solid = (x, z) => ctx.postAt?.(x, z, 0.5, 1, 0.01) || ctx.postAt?.(x, z, 0.5, -1, -0.01);
  const street = (s) => STREETS.has(s.name), row = [];
  const box = (x, z, ax, az, type) => ({ x, z, ax, az, l: type.length / 2 + BESIDE, w: type.width / 2 + BESIDE });
  const reach = (o, x, z) => o.l * Math.abs(o.ax * x + o.az * z) + o.w * Math.abs(o.az * x - o.ax * z);
  const touch = (a, b) => [[a.ax, a.az], [a.az, -a.ax], [b.ax, b.az], [b.az, -b.ax]].every(([x, z]) => Math.abs((a.x - b.x) * x + (a.z - b.z) * z) < reach(a, x, z) + reach(b, x, z));
  /** Is there room for the car? Then it stands there. */
  const place = (x, z, ax, az, type, paint) => {
    const long = type.length / 2, wide = type.width / 2;
    for (const u of [-1, -0.5, 0, 0.5, 1]) for (const w of [-1, 0, 1]) {
      const px = x + ax * long * u - az * wide * w, pz = z + az * long * u + ax * wide * w;
      if (ctx.blockedAt(px, pz) || solid(px, pz)) return false;
      const q = ctx.nearestRoad(px, pz, 5, street);
      if (q && q.dist < (q.seg.width || 6) / 2 - 0.1) return false; // its tail would stand in the street
    }
    const mine = box(x, z, ax, az, type);
    if (row.some((o) => touch(o, mine))) return false;
    row.push(mine);
    if (Math.hypot(x - me.x, z - me.z) < 6) return true; // not on top of the rider
    const f = type.wheelbase / 2;
    const front = ground(x + ax * f, z + az * f), back = ground(x - ax * f, z - az * f), left = ground(x + az * 0.8, z - ax * 0.8), right = ground(x - az * 0.8, z + ax * 0.8);
    cars.push({ x, z, y: (front + back) / 2, rot: Math.atan2(ax, az), pitch: -Math.atan2(front - back, 2 * f), roll: Math.atan2(left - right, 1.6), type, paint, looks: random(), fade: 0.8 + 0.2 * random(), quay: true });
    return true;
  };
  const line = (x, z, ax, az, long) => {
    const y0 = ground(x, z), y1 = ground(x - ax * long, z - az * long);
    found.lines.push({ x: x - (ax * long) / 2, y: (y0 + y1) / 2, z: z - (az * long) / 2, rot: Math.atan2(ax, az), pitch: Math.atan2(y1 - y0, long), long: long / 5 });
  };
  /** Where the nose of a car points: slanted for those who come from the east, with the water on their right. */
  const nose = (p, s) => {
    const i = SLANT.findIndex(([d]) => d > s), [d0, a0] = SLANT[i < 0 ? SLANT.length - 1 : Math.max(0, i - 1)], [d1, a1] = SLANT[i] ?? [d0 + 1, a0];
    const a = ((a0 + (a1 - a0) * Math.max(0, (s - d0) / (d1 - d0))) * Math.PI) / 180, c = Math.cos(a), k = Math.sin(a);
    return { ax: -p.dx * c + p.nx * k, az: -p.dz * c + p.nz * k, c, k };
  };
  let last = null;                             // where the one before stands
  for (let s = 0.5; s < LENGTHWISE[0] - PITCH / 2;) {
    const p = at(s), { ax, az, c, k } = nose(p, s), turn = (random() - 0.5) * 0.04, inside = random() * 0.12;
    let there = false;
    for (let t = 0; t < 20 && !there; t++) {   // some are too long for the narrow places
      const { type, paint } = pick(random), back = (CLEAR + (type.length / 2) * k + (type.width / 2) * c + inside) / k;
      there = place(p.x - ax * back, p.z - az * back, ax - az * turn, az + ax * turn, type, paint);
    }
    if (!there) { s += 0.25; continue; }
    for (const e of last === null || s - last > PITCH * 1.6 ? [s - PITCH / 2, s + PITCH / 2] : [s + PITCH / 2]) { // the line on either side
      const q = at(e), n = nose(q, e), start = (CLEAR + 0.3) / n.k;
      line(q.x - n.ax * start, q.z - n.az * start, n.ax, n.az, 4.8);
    }
    last = s;
    s += PITCH * (random() < 0.04 ? 2 : 1);    // somebody just left
  }
  for (let s = LENGTHWISE[0] + 3; s < LENGTHWISE[1]; s += 5.9) {
    if (random() < 0.06) continue;
    const { type, paint } = pick(random), p = at(s), deep = CLEAR + 0.3 + type.width / 2 + random() * 0.08;
    place(p.x - p.nx * deep, p.z - p.nz * deep, -p.dx, -p.dz, type, paint);
  }
}
