// How the other cyclists ride: they follow the network, keep right, pass what is slower on the left if that is free, wait behind it if not,
// slow down in bends, and stop for whatever is about to drive across. No drawing here: see features/cyclists.js.
import { along, onward } from './network.js';

const AHEAD = 45;                 // m of the route that are known
const ELBOW = 0.42;               // m: half as wide as somebody on a bike, with some air
const GEAR = 5.1;                 // m per turn of the crank
const YIELD = 2.4;                // s: a car that will be here sooner is waited for
const at = [0, 0, 0, 0];

/** Where the route of r is, `d` metres on: [x, z, dx, dz], and in at.e the edge it is on. */
function onRoute(r, d) {
  let s = r.s + d, i = 0;
  while (i < r.route.length - 1 && s > r.route[i].len) s -= r.route[i++].len;
  along(r.route[i], s, at);
  at.e = r.route[i];
  return at;
}

/** open(edge): can that edge be ridden? */
export function newRider(edge, s, random, open = () => true) {
  const r = { route: [edge], open, s, x: 0, z: 0, h: 0, v: 0, shift: 0, to: 0, limit: 99, sharp: 99, wait: 0, past: 0, stand: 0, crank: random() * 6.28, wheel: 0, roll: 0, push: true, height: null };
  extend(r, random);
  const [x, z, dx, dz] = onRoute(r, 0);
  r.x = x - dz * edge.base; r.z = z + dx * edge.base; r.h = Math.atan2(dx, dz);
  return r;
}
function extend(r, random) {
  let sum = -r.s;
  for (const e of r.route) sum += e.len;
  while (sum < AHEAD) { const e = onward(r.route.at(-1), random, r.open); r.route.push(e); sum += e.len; }
}

/**
 * Looks ahead and sets r.to (metres to the left of the usual line) and r.limit (m/s).
 * movers: [{ x, z, vx, vz, room, who }] near r, everybody but r; cars: [{ x, z, dx, dz, half, room, speed }]; post(x, z, dx, dz): does something stand there?
 */
export function think(r, movers, cars, post) {
  const e = r.route[0], left = e.base - e.mid + e.half - 0.35; // how far to the left there is still path
  r.limit = 99;
  if (r.past) r.past--; // waited long enough: past it, whatever it is
  // Bends: as fast as it takes 2 m/s² to the side.
  onRoute(r, 0.5);
  let dx = at[2], dz = at[3];
  for (const d of [4, 8]) {
    onRoute(r, d);
    const turn = Math.acos(Math.max(-1, Math.min(1, dx * at[2] + dz * at[3])));
    if (turn > 0.15) r.limit = Math.min(r.limit, Math.max(1.8, Math.sqrt(9 / turn)));
    dx = at[2]; dz = at[3];
  }
  // Whoever and whatever is on the way, in metres ahead and to the right of the line.
  const sin = Math.sin(r.h), cos = Math.cos(r.h), met = [];
  for (const m of movers) {
    const a = (m.x - r.x) * sin + (m.z - r.z) * cos;
    if (a > 26 || a < (m.who && m.who.seed > r.seed ? -0.5 : 0.3)) continue; // side by side where paths meet: one of the two drops back
    onRoute(r, a);
    const across = (at[0] - m.x) * at[3] - (at[1] - m.z) * at[2], on = m.vx * at[2] + m.vz * at[3];
    if (a > 2.5 + Math.max(1, r.v - on) * 2.6) continue;
    met.push({ a, off: across, on, room: m.room + ELBOW });
  }
  for (const a of [2, 3.5, 5, 6.5]) {
    onRoute(r, a);
    const off = at.e.base - r.shift, x = at[0] - at[3] * off, z = at[1] + at[2] * off;
    if (post(x, z, at[2], at[3])) met.push({ a, off, on: 0, room: 0.75 });
  }
  const free = (shift) => !met.some((m) => Math.abs(m.off - (e.base - shift)) < m.room);
  const ways = [r.to, 0, 0.35, 0.7, 1.05, 1.4, 1.8, 2.3, -0.3, -0.6];
  const way = met.length ? ways.find((w) => w <= left && w >= e.base - e.mid - e.half + 0.35 && free(w)) : 0;
  if (way !== undefined) { r.to = Math.abs(way) < 0.05 ? 0 : way; if (way && free(0)) r.to = 0; r.wait = 0; } else {
    let first = null;
    for (const m of met) if (Math.abs(m.off - (e.base - r.shift)) < m.room && (!first || m.a < first.a)) first = m;
    if (first) {
      r.wait = r.past ? 0 : r.v < 0.6 ? r.wait + 1 : r.wait;
      if (r.wait > 20) { r.wait = 0; r.past = 25; }
      if (!r.past) r.limit = Math.min(r.limit, Math.max(0, first.on) + Math.max(0, first.a - 1.9) * 0.8); // else past it after all: nobody waits for ever
    }
  }
  // Cars and trams: stop before the first place that one covers now or will soon. Whoever is on the way of one already gets off it.
  if (cars.length) for (let d = 0.8; d < 4 + r.v * 2.2; d += 1.2) {
    onRoute(r, d);
    const x = at[0] - at[3] * (at.e.base - r.shift), z = at[1] + at[2] * (at.e.base - r.shift);
    let hit = false;
    for (const c of cars) {
      const f = (x - c.x) * c.dx + (z - c.z) * c.dz, b = Math.abs((x - c.x) * c.dz - (z - c.z) * c.dx);
      if (b < c.room && f > -c.half - 0.4 && f < c.half + 0.5 + c.speed * YIELD) { hit = true; break; }
    }
    if (!hit) continue;
    if (d < 1.5 && r.v > 1) break;
    r.limit = Math.min(r.limit, d < 2.2 ? 0 : Math.sqrt(3.4 * (d - 2)));
    break;
  }
}

/** One step of dt seconds; pace: the speed r likes, m/s. */
export function move(r, dt, pace, random) {
  const want = Math.min(pace, r.limit, r.sharp);
  r.push = want > r.v - 0.25 && want > 0.4;
  r.v += Math.max(-3 * dt, Math.min(0.9 * dt, want - r.v));
  if (r.v < 0.05 && want <= 0) r.v = 0;
  r.shift += Math.max(-1.1 * dt, Math.min(1.1 * dt, r.to - r.shift)) * Math.min(1, r.v / 1.5);
  // Steers for a point a little way ahead, as one does: that rounds the corners.
  const far = 1.9 + r.v * 0.42;
  onRoute(r, far);
  const off = at.e.base - r.shift, x = at[0] - at[3] * off - r.x, z = at[1] + at[2] * off - r.z;
  const apart = Math.atan2(x, z) - r.h, turn = Math.atan2(Math.sin(apart), Math.cos(apart)), yaw = Math.max(-1.6, Math.min(1.6, (r.v * 2 * Math.sin(turn)) / Math.max(1, Math.hypot(x, z))));
  r.sharp = Math.max(1.8, 6 / Math.max(0.1, Math.abs(turn) - 0.3)); // slows down to get round
  r.h += yaw * dt;
  const go = r.v * dt;
  r.x += Math.sin(r.h) * go; r.z += Math.cos(r.h) * go;
  // The nearest place on the route a little further on; always further on, so that nobody circles round a corner that was missed.
  let next = 0, best = Infinity;
  for (let k = 1; k <= 6 && go > 0; k++) {
    onRoute(r, (k * go) / 2);
    const d = (r.x - at[0]) ** 2 + (r.z - at[1]) ** 2;
    if (d < best) { best = d; next = (k * go) / 2; }
  }
  r.s += next;
  extend(r, random);
  while (r.s > r.route[0].len) r.s -= r.route.shift().len;
  r.wheel = (r.wheel + go / 0.345) % 6.283185;
  if (r.push) r.crank = (r.crank + (go / GEAR) * 6.283185) % 6.283185;
  r.stand = Math.max(0, Math.min(1, r.stand + (r.v < 0.35 && want < 0.5 ? 2.5 : -3) * dt));
  const lean = Math.atan((r.v * yaw) / 9.8) + 0.07 * r.stand;
  r.roll += (lean - r.roll) * Math.min(1, dt * 7);
}
