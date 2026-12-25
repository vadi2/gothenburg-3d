// How the other cyclists ride: they follow the network, keep right, pass what is slower on the left if that is free, wait behind it if not,
// slow down in bends, and stop for whatever is about to drive across. No drawing here: see features/cyclists.js.
import { along, onward } from './network.js';

const AHEAD = 45;                 // m of the route that are known
const ELBOW = 0.42;               // m: half as wide as somebody on a bike, with some air
const GEAR = 5.1;                 // m per turn of the crank
const TURN = 2.2;                 // rad/s
const OVER = 30; // times that somebody looks ahead, 10 a second: that soon after a crossing no light that turns with it stops them
const HELD = 20; // the same: so many times whoever stopped counts as held. Each one behind counts one less, so that two never hold each other for good
const SOON = 1;                   // s: so far ahead whoever rides beside somebody sees that their ways join
const LEVEL = 0.5;                // m ahead or behind: two on bikes are side by side
const DRIFT = 1.1;                // m/s to the side, to pass somebody
const SIDES = [0, 0.35, 0.7, 1.05, 1.4, 1.8, 2.3, -0.3, -0.6]; // m to the left of the usual line, the best first
const CLOSE = 3;                  // m ahead that have to be clear for whoever walks the bike round something
const YIELD = 2.4;                // s: a car that will be here sooner is waited for
const SLOW = 1;                   // m/s: a car that creeps up to people, or stands
const halted = (c) => c.waits && c.speed < SLOW;
const JAM = 20;                   // times that somebody looks ahead, 10 a second: so long before a car that stands on the path, and the bike is walked round it
const at = [0, 0, 0, 0];

/** Where the route of r is, `d` metres on: [x, z, dx, dz], and in at.e the edge it is on. */
function onRoute(r, d) {
  let s = r.s + d, i = 0;
  while (i < r.route.length - 1 && s > r.route[i].len) s -= r.route[i++].len;
  along(r.route[i], s, at);
  at.e = r.route[i];
  return at;
}

const BEND = 5, LOOKS = 9, MID = BEND / 2, ends = [0, 0]; // m of the path that r's place is the mean of, from r.s on
/** Where the usual line of r is, `d` metres on. */
function side(r, d, out) {
  onRoute(r, d);
  const off = at.e.base - r.shift;
  out[0] = at[0] - at[3] * off; out[1] = at[1] + at[2] * off;
  return out;
}
/** Where r rides. */
function middle(r, out) {
  let x = 0, z = 0;
  for (let k = 0; k < LOOKS; k++) { side(r, (BEND * k) / (LOOKS - 1), out); x += out[0]; z += out[1]; }
  out[0] = x / LOOKS; out[1] = z / LOOKS;
}

/** The same `d` metres on: in a bend that is inside of the path's own line. */
function ridden(r, d, out) {
  let x = 0, z = 0;
  for (let k = 0; k < 5; k++) { side(r, d + (BEND * k) / 4, out); x += out[0]; z += out[1]; }
  out[0] = x / 5; out[1] = z / 5;
}

/** Metres that other is ahead of r on the way r takes, less than 0 behind; -Infinity on another path. Less than 8 both ways only on a loop of 16 m. */
function lead(r, other) {
  const i = r.route.indexOf(other.on);
  if (i < 0) return -Infinity;
  let d = other.s - r.s;
  for (let k = 0; k < i; k++) d += r.route[k].len;
  for (const e of other.route) { if (e === other.on) break; d -= e.len; }
  return d;
}

/** open(edge): can that edge be ridden? r.on: the edge where r is, r.route and r.s begin a little behind. */
export function newRider(edge, s, random, open = () => true) {
  const r = { route: [edge], on: edge, open, s: Math.max(0, s - MID), x: 0, z: 0, h: 0, v: 0, shift: 0, to: 0, limit: 99, sharp: 99, wait: 0, past: 0, over: 0, phase: 0, held: 0, jam: 0, stand: 0, crank: random() * 6.28, wheel: 0, roll: 0, push: true, height: null };
  extend(r, random);
  middle(r, ends);
  r.x = ends[0]; r.z = ends[1];
  onRoute(r, MID);
  r.on = at.e; r.h = Math.atan2(at[2], at[3]);
  return r;
}
function extend(r, random) {
  let sum = -r.s;
  for (const e of r.route) sum += e.len;
  while (sum < AHEAD) { const e = onward(r.route.at(-1), random, r.open); r.route.push(e); sum += e.len; }
}

/**
 * Looks ahead and sets r.to (metres to the left of the usual line) and r.limit (m/s).
 * movers: [{ x, z, vx, vz, room, who }] near r, everybody but r; cars: [{ x, z, dx, dz, half, room, speed, waits }], waits: stops for whoever is in front, as trams do not; post(x, z, dx, dz, y): does something stand there? Only what is at r's height, not on a bridge above it.
 * light(x, z, dx, dz, later): { green, phase } of the light there in so many seconds, for who crosses towards (dx, dz). null: no crossing with lights.
 */
export function think(r, movers, cars, post, light = () => null) {
  onRoute(r, MID);
  const e = (r.on = at.e), left = e.base - e.mid + e.half - 0.35; // how far to the left there is still path
  r.limit = 99;
  if (r.past) r.past--; // waited long enough: past it, whatever it is
  // Bends: as fast as it takes 2 m/s² to the side.
  onRoute(r, MID + 0.5);
  let dx = at[2], dz = at[3];
  for (const d of [4, 8]) {
    onRoute(r, MID + d);
    const turn = Math.acos(Math.max(-1, Math.min(1, dx * at[2] + dz * at[3])));
    if (turn > 0.15) r.limit = Math.min(r.limit, Math.max(1.8, Math.sqrt(9 / turn)));
    dx = at[2]; dz = at[3];
  }
  // Whoever and whatever is on the way, in metres ahead and to the right of the line that is ridden there: where paths join, that may lie elsewhere on the path than here.
  const same = r.route.every((e) => e.base === r.on.base);
  const beside = (x, z, d) => { // d: metres ahead
    let base = same ? r.on.base * LOOKS : 0;
    if (!same) for (let k = 0; k < LOOKS; k++) { onRoute(r, d + (BEND * k) / (LOOKS - 1)); base += at.e.base; } // as in middle()
    onRoute(r, MID + d);
    return (at[0] - x) * at[3] - (at[1] - z) * at[2] - base / LOOKS;
  };
  const sin = Math.sin(r.h), cos = Math.cos(r.h), bend = r.limit < 99 || dx * sin + dz * cos < 0.7, met = [], passed = []; // bend: ahead, or r still has 45° to turn. passed: beside r or just behind, in the way of whoever moves over
  for (const m of movers) {
    let a = (m.x - r.x) * sin + (m.z - r.z) * cos;
    if (a > 26 || a < (m.who ? -2.4 : -1.4)) continue;
    let aside = null; // m to the right of the line r rides, where that is in a bend
    const ahead = bend && m.who ? lead(r, m.who) : 0;
    if (a < 8 && ahead > LEVEL && ahead < 8) { // on the same way, also if they are beside r now
      let least = Infinity;
      ridden(r, 0, ends);
      for (let d = 0, end = Math.max(a, 0) + 5; d < end; d += 0.7) {
        const [x, z] = ends;
        ridden(r, d + 0.7, ends);
        const dx = ends[0] - x, dz = ends[1] - z, l = Math.hypot(dx, dz) || 1, far = Math.hypot(x - m.x, z - m.z);
        if (far < least) { least = far; aside = ((x - m.x) * dz - (z - m.z) * dx) / l; }
      }
      if (least < 1.5) a = Math.hypot(m.x - r.x, m.z - r.z); else aside = null; // the way there is longer, but in a hairpin they touch long before its end
    }
    if (a < (m.who ? (m.who.seed > r.seed ? -LEVEL : LEVEL) : 0.3)) { // side by side where paths meet: one of the two drops back, never both
      const off = beside(m.x, m.z, a);
      passed.push({ a, off, soon: off, on: m.vx * at[2] + m.vz * at[3], room: m.room + ELBOW, who: m.who });
      continue;
    }
    if (aside === null && r.limit < 99 && a < 8) { // a bend ahead: whoever is behind it is as far away as the way there is long
      let least = Infinity;
      for (let d = 0, end = a + 3; d < end; d += 0.7) {
        side(r, MID + d, ends);
        const far = Math.hypot(ends[0] - m.x, ends[1] - m.z);
        if (far < least) { least = far; a = d; }
      }
    }
    let off = beside(m.x, m.z, a);
    const on = aside === null ? m.vx * at[2] + m.vz * at[3] : m.who.v; // m/s on the way r takes
    if (aside !== null && Math.abs(aside) < Math.abs(off + r.shift)) off = aside - r.shift;
    if (a > 2.5 + Math.max(1, r.v - on) * 2.6) continue;
    const together = m.who && Math.cos(m.who.h - r.h) > 0.5;
    let soon = off; // where two paths run into one, whoever is level with r now is in its way a moment later
    if (together && a < 3) soon = beside(m.x + m.vx * SOON, m.z + m.vz * SOON, a + on * SOON);
    met.push({ a, off, soon, on, room: m.room + ELBOW, who: m.who, queues: (together || aside !== null) && m.who.held > 1 });
  }
  const stands = (a, shift) => { // is there a post or a wall `a` metres on, that far to the left?
    onRoute(r, MID + a);
    const off = at.e.base - shift;
    return post(at[0] - at[3] * off, at[1] + at[2] * off, at[2], at[3], r.height ?? undefined);
  };
  for (let a = 1.4; a < 7.5; a += 0.35) if (stands(a, r.shift)) met.push({ a, off: -r.shift, soon: -r.shift, on: 0, room: 0.75 });
  const hits = (shift) => (m) => Math.min(Math.abs(m.off + shift), Math.abs(m.soon + shift)) < m.room;
  const over = (shift) => (m) => m.who && m.a < 1.2 && (m.off + shift) * (m.off + r.shift) < 0; // to the other side of somebody who is beside r
  const free = (shift) => !met.some(hits(shift)) && !met.some(over(shift)) && !(Math.abs(shift - r.shift) > 0.05 && passed.some(hits(shift)));
  let past = 5; // m on, where whoever is passed has been left behind: until there the way has to be clear
  for (const m of met) if (m.on > -1 && m.on < r.v) past = Math.max(past, m.a + 9);
  const clear = (shift, from = r.shift, far = past) => { // on the slanting way over there too
    for (let a = 0.25; a < far; a += a < 2 ? 0.25 : 0.5) {
      const over = (DRIFT * a) / Math.max(1.5, r.v);
      if (stands(a, from + Math.max(-over, Math.min(over, shift - from)))) return false;
    }
    return true;
  };
  const inside = (shift) => shift <= left && shift >= e.base - e.mid - e.half + 0.35;
  r.held = 0; // by a light or by traffic, or behind somebody who is
  const way = !met.length && !passed.length && Math.abs(r.shift) < 0.05 ? 0
    : [0, r.to, ...SIDES].find((w) => (!w || inside(w)) && free(w) && ((!w && Math.abs(r.shift) < 0.05) || clear(w)));
  const lights = () => { // is there a crossing with lights soon?
    for (let d = 2; d < 28; d += 3) { onRoute(r, MID + d); if (light(at[0], at[1], at[2], at[3], 0)) return true; }
    return false;
  };
  // There nobody starts to pass others on bikes, or they may have to wait side by side; unless those just stand there, or somebody on foot does.
  const stay = way > Math.max(r.to, r.shift) + 0.05 && r.wait < 10 && met.some((m) => m.who && hits(0)(m)) && !met.some((m) => !m.who && hits(r.shift)(m)) && lights();
  if (way !== undefined && !stay) {
    r.to = way;
    if (r.v > 0.6) r.wait = 0; // not for whoever stands and finds now this way, now that one
  } else {
    let first = null;
    for (const m of met) if (hits(r.shift)(m) && (!first || m.a < first.a)) first = m;
    if (first) {
      const held = first.queues ? first : met.find((m) => m.queues); // also when somebody on foot stands between them
      if (held) { r.held = held.who.held - 1; r.wait = r.past = 0; } else if (r.past) r.wait = 0; else if (r.v < 0.6) r.wait++;
      if (r.wait > 20) { r.wait = 0; r.past = 25; }
      const on = Math.max(0, first.on), gap = first.a - 1.9; // m to spare: less than none, and r falls back
      if (!r.past) r.limit = Math.min(r.limit, Math.max(0, on + gap * 0.8), Math.sqrt(on * on + 4 * Math.max(0, gap))); // the second: can still stop if the one in front does. r.past: nobody waits for ever
      if (r.past && !clear(r.shift)) { // but never through a wall: the bike is walked aside to where nothing stands, or at least not in the next few metres. No such place: the path itself is blocked
        const spots = [r.to, ...SIDES].filter((w) => !w || inside(w)), round = spots.find((w) => clear(w, w)) ?? spots.find((w) => clear(w, w, CLOSE));
        if (round !== undefined) { r.to = round; r.limit = Math.min(r.limit, clear(round, r.shift, CLOSE) ? 0.8 : 0); }
      }
      // Somebody on foot walked into r from behind, and neither gets on: r falls back, or they would go on inside each other.
      // Not behind somebody very slow after a long wait (r.past): r would hardly get away from them.
      for (const m of passed) if (!m.who && m.on > (r.past ? 0.75 : 0.3) && Math.abs(m.a) < 1 && Math.abs(m.off + r.shift) < 0.5) r.limit = Math.min(r.limit, Math.max(0, m.on - 0.6));
    }
  }
  // A car stands across the path and waits for r, who waits for it: r walks the bike round it, if there is a way.
  let round;
  if (r.jam > JAM) {
    const covered = (x, z, spare) => cars.some((c) => halted(c) && Math.abs((x - c.x) * c.dx + (z - c.z) * c.dz) < c.half + spare && Math.abs((x - c.x) * c.dz - (z - c.z) * c.dx) < c.room - 0.55 + spare);
    const open = (shift, far, spare) => {
      const now = r.shift;
      let ok = true;
      r.shift = shift;
      for (let a = 0.4; a < far && ok; a += 0.4) { ridden(r, a, ends); ok = !covered(ends[0], ends[1], spare) && !stands(a, shift); }
      r.shift = now;
      return ok;
    };
    // Up to 0.4 m beside the path if need be. The line r is on already may be a little closer to the car: or r would go to and fro between two that are only just free.
    const fits = (w) => (r.jam > 5 * JAM || free(w)) && open(w, 8, w === r.shift ? 0.15 : 0.3);
    round = [r.shift, ...SIDES.filter(inside), left + 0.4, e.base - e.mid - e.half - 0.05].find(fits);
    if (round !== undefined) { r.to = round; r.held = 0; r.limit = Math.min(r.limit, open(r.shift, CLOSE, 0.15) ? 1.2 : 0); }
  }
  // Cars and trams: stop before the first place that one covers now or will soon. Whoever is on the way of one already gets off it.
  onRoute(r, MID);
  // Whoever is on a crossing already gets off it, and over the tracks or the other half of the street behind it.
  const on = light(r.x, r.z, at[2], at[3], 0);
  if (on) { r.over = OVER; r.phase = on.phase; } else if (r.over) r.over--;
  let stood = false;
  for (let d = 0.8; d < 4 + r.v * 2.2; d += 1.2) {
    onRoute(r, MID + d);
    const x = at[0] - at[3] * (at.e.base - r.shift), z = at[1] + at[2] * (at.e.base - r.shift);
    const lamp = on ? null : light(x, z, at[2], at[3], d / Math.max(r.v, 1)), red = !!lamp && !lamp.green && !(r.over && r.phase === lamp.phase);
    let hit = red;
    for (const c of cars) {
      if (round !== undefined && halted(c)) continue;
      const f = (x - c.x) * c.dx + (z - c.z) * c.dz, b = Math.abs((x - c.x) * c.dz - (z - c.z) * c.dx);
      if (b < c.room && f > -c.half - 0.4 && f < c.half + 0.5 + c.speed * YIELD) { hit = true; stood = halted(c); break; }
    }
    if (!hit) continue;
    if (d < 1.5 && (red ? (r.v * r.v) / 7 > d : r.v > 1)) break; // too late to stop, or better out of the way of a car
    r.held = HELD;
    r.limit = Math.min(r.limit, d < 2.2 ? 0 : Math.sqrt(3.4 * (d - 2)));
    break;
  }
  r.jam = stood ? r.jam + (r.v < 0.3) : round !== undefined && cars.some((c) => halted(c) && Math.hypot(c.x - r.x, c.z - r.z) < c.half + 4) ? r.jam : 0;
}

/** One step of dt seconds; pace: the speed r likes, m/s. */
export function move(r, dt, pace, random) {
  const want = Math.min(pace, r.limit, r.sharp);
  r.push = want > r.v - 0.25 && want > 0.4;
  r.v += Math.max(-3 * dt, Math.min(0.9 * dt, want - r.v));
  if (r.v < 0.05 && want <= 0) r.v = 0;
  r.shift += Math.max(-DRIFT * dt, Math.min(DRIFT * dt, r.to - r.shift)) * Math.max(r.held ? 0 : 0.35, Math.min(1, r.v / 1.5)); // face to face with somebody: the bike is walked aside
  // The line that is ridden is the mean of BEND metres of the path: that rounds every corner, and never leads far from it.
  const go = r.v * dt, a = side(r, 0, ends), ax = a[0], az = a[1], b = side(r, BEND, ends), dx = b[0] - ax, dz = b[1] - az, per = Math.hypot(dx, dz) / BEND;
  const apart = Math.atan2(dx, dz) - r.h, turn = per > 0.05 ? Math.atan2(Math.sin(apart), Math.cos(apart)) : 0, yaw = Math.max(-TURN, Math.min(TURN, turn * 10)) * Math.min(1, r.v);
  r.sharp = Math.max(1.4, 1 / Math.max(0.01, Math.abs(turn))); // slows down to get round
  r.h += yaw * dt;
  r.s += go / Math.max(0.35, per); // so many metres on the path are `go` metres on that line
  middle(r, ends);
  const far = Math.hypot(ends[0] - r.x, ends[1] - r.z), step = far > 1.4 * go ? (1.4 * go) / far : 1; // where the path gets wider the line is moved over: not in one go
  r.x += (ends[0] - r.x) * step; r.z += (ends[1] - r.z) * step;
  extend(r, random);
  while (r.s > r.route[0].len) r.s -= r.route.shift().len;
  r.wheel = (r.wheel + go / 0.345) % 6.283185;
  if (r.push) r.crank = (r.crank + (go / GEAR) * 6.283185) % 6.283185;
  r.stand = Math.max(0, Math.min(1, r.stand + (r.v < 0.35 && want < 0.5 ? 2.5 : -3) * dt));
  const lean = Math.atan((r.v * yaw) / 9.8) + 0.07 * r.stand;
  r.roll += (lean - r.roll) * Math.min(1, dt * 7);
}
