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
const YIELD = 2.4;                // s: a car that will be here sooner is waited for,
const ACROSS = 1;                 // s: and one that comes less than this after r has got there. Whoever sets off from standstill needs longer
const CREEP = 1; // m/s: drivers who wait for somebody move up at 0.7
const JAM = 30;                   // times that somebody looks ahead: so long they wait for a car that stands in their way, then they walk the bike round it. Its driver may be waiting for them
const ROUND = [0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3]; // m to the left of the usual line, for that: also off the path, as far as BESIDE
const BESIDE = 2;                 // m
const ON_FOOT = 1.2;               // m/s
const GAIN = 0.9;                  // m/s²: how fast they get faster
const AIR = 0.2;                   // m closer to a car that stands than to one that drives
const ROLLS = 0.6;                 // m/s: whoever is faster than that does not stand any more
const TOUCH = 0.45;                // m: so much of a car's room is air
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
  const r = { route: [edge], on: edge, open, s: Math.max(0, s - MID), x: 0, z: 0, h: 0, v: 0, shift: 0, to: 0, limit: 99, sharp: 99, wait: 0, past: 0, over: 0, jam: 0, phase: 0, held: 0, stand: 0, crank: random() * 6.28, wheel: 0, roll: 0, push: true, height: null };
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
 * movers: [{ x, z, vx, vz, room, who }] near r, everybody but r; cars: [{ x, z, dx, dz, half, room, speed, rail }], rail: a tram; post(x, z, dx, dz, y): does something stand there? Only what is at r's height, not on a bridge above it.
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
  // Cars, as far as they matter for the line that r takes; the speed comes further down.
  const spot = (d, shift) => { onRoute(r, MID + d); at.x = at[0] - at[3] * (at.e.base - shift); at.z = at[1] + at[2] * (at.e.base - shift); };
  /** Seconds until r is d metres on, if nothing stops it. */
  const there = (d) => (r.jam < JAM ? (Math.sqrt(r.v * r.v + 2 * GAIN * Math.max(0, d)) - r.v) / GAIN : d / ON_FOOT);
  /** Does c cover at.x, at.z now, or will it soon? spare: m of air that are left out. */
  const coveredBy = (c, d, spare) => {
    const f = (at.x - c.x) * c.dx + (at.z - c.z) * c.dz, b = Math.abs((at.x - c.x) * c.dz - (at.z - c.z) * c.dx);
    return b < c.room - spare && f > -c.half - 0.4 && f < c.half + 0.5 - spare + c.speed * Math.max(YIELD, there(d) + ACROSS);
  };
  const parked = (c) => !c.rail && c.speed < (r.jam ? CREEP : 0.3); // once r waits for it: a driver who rolls on a little and stops again still stands in the way
  const blocked = (shift, from, to, air = AIR, by = () => true) => { // by a car, between so many metres on
    for (let d = from; d < to; d += 0.4) { spot(d, shift); if (cars.some((c) => by(c) && coveredBy(c, d, air))) return true; }
    return false;
  };
  // Nobody moves over into a car that stands beside the way, whether to pass somebody or to go back to the usual line.
  let boxed; // one stands in front of r as well
  const roomy = (shift) => Math.abs(shift - r.shift) < 0.05 || !blocked(shift, -1.2, 7, AIR, parked) || (boxed ??= blocked(r.shift, -1.2, 7, AIR, parked));
  const walks = r.to; // where r walks the bike to, if there is a car to get round: that may be off the path, which `way` never is
  const way = !met.length && !passed.length && Math.abs(r.shift) < 0.05 ? 0
    : [0, r.to, ...SIDES].find((w) => (!w || inside(w)) && free(w) && roomy(w) && ((!w && Math.abs(r.shift) < 0.05) || clear(w)));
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
    // Where r was going to move over to, another rider may have stopped since: in a queue r would walk into whoever stands beside it.
    const nearer = (m) => Math.abs(m.off + r.to) < Math.min(m.room, Math.abs(m.off + r.shift));
    if ([...met, ...passed].some((m) => m.who && Math.abs(m.a) < 1 && (nearer(m) || over(r.to)(m)))) r.to = r.shift;
    let first = null, rolls = null; // the nearest one in the way, and the nearest who rides on
    for (const m of met) if (hits(r.shift)(m)) {
      if (!first || m.a < first.a) first = m;
      if (m.who && m.on > ROLLS && (!rolls || m.a < rolls.a)) rolls = m;
    }
    if (first) {
      const held = first.queues ? first : met.find((m) => m.queues); // also when somebody on foot stands between them
      if (held) { r.held = held.who.held - 1; r.wait = r.past = 0; } else if (r.past) r.wait = 0; else if (r.v < 0.6) r.wait++;
      if (r.wait > 20) { r.wait = 0; r.past = 25; }
      const ahead = r.past ? rolls : first; // r.past: nobody waits for ever, but whoever set off in front of r is followed
      if (ahead) {
        const on = Math.max(0, ahead.on), gap = ahead.a - 1.9; // m to spare: less than none, and r falls back
        r.limit = Math.min(r.limit, Math.max(0, on + gap * 0.8), Math.sqrt(on * on + 4 * Math.max(0, gap))); // the second: can still stop if the one in front does
      }
      if (r.past && !clear(r.shift)) { // but never through a wall: the bike is walked aside to where nothing stands, or at least not in the next few metres. No such place: the path itself is blocked
        const spots = [r.to, ...SIDES].filter((w) => !w || inside(w)), round = spots.find((w) => clear(w, w)) ?? spots.find((w) => clear(w, w, CLOSE));
        if (round !== undefined) { r.to = round; r.limit = Math.min(r.limit, clear(round, r.shift, CLOSE) ? 0.8 : 0); }
      }
      // Somebody on foot walked into r from behind, and neither gets on: r falls back, or they would go on inside each other.
      // Not behind somebody very slow after a long wait (r.past): r would hardly get away from them.
      for (const m of passed) if (!m.who && m.on > (r.past ? 0.75 : 0.3) && Math.abs(m.a) < 1 && Math.abs(m.off + r.shift) < 0.5) r.limit = Math.min(r.limit, Math.max(0, m.on - 0.6));
    }
  }
  // Cars and trams: stop before the first place that one covers now or will soon. Whoever is on the way of one already gets off it.
  onRoute(r, MID);
  // Whoever is on a crossing already gets off it, and over the tracks or the other half of the street behind it.
  const on = light(r.x, r.z, at[2], at[3], 0);
  if (on) { r.over = OVER; r.phase = on.phase; } else if (r.over) r.over--;
  const covers = (d, spare = 0) => cars.find((c) => coveredBy(c, d, spare));
  spot(0, r.shift);
  const flee = covers(0, TOUCH); // it would hit r where r is now, or touches r already: off its way, whatever the speed
  const straight = !bend && dx * sin + dz * cos > 0.99;
  let far = 0; // m that r rides until the place that stopsAt looked at: in a sharp bend r cuts the corner, and has only half as far to go as along the path
  const stopsAt = (d) => { // is the light at at.x, at.z red when r gets there?
    far = d;
    if (on) return false;
    const red = (x, z, dx, dz) => { const lamp = light(x, z, dx, dz, far / Math.max(r.v, 1)); return !!lamp && !lamp.green && !(r.over && r.phase === lamp.phase); };
    if (straight) return red(at.x, at.z, at[2], at[3]);
    const [, , px, pz] = at, [x, z] = side(r, d, ends), ux = side(r, d + BEND, ends)[0] - x, uz = ends[1] - z, l = Math.hypot(ux, uz) || 1;
    ridden(r, d, ends);
    far = Math.min(d, Math.hypot(ends[0] - r.x, ends[1] - r.z));
    return red(...ends, ux / l, uz / l) || red(at.x, at.z, px, pz); // on the crossing behind the corner r is sooner than the path is
  };
  let jam = false, stop = false; // a car stands in the way; the light is red
  for (let d = 0.8; d < 4 + r.v * 2.2; d += 1.2) {
    spot(d, r.shift);
    const red = stopsAt(d), car = red ? null : covers(d);
    if (!red && (!car || car === flee)) continue;
    if (d < 1.5 && (red ? (r.v * r.v) / 7 > d : r.v > 1 && !blocked(r.shift, d, d + 1.3, 0.4, parked))) break; // too late to stop, or better out of the way of a car, unless it stands right there
    jam = !!car && parked(car); stop = red;
    r.held = HELD;
    if (!red) far = d;
    r.limit = Math.min(r.limit, far < 2.2 ? 0 : Math.sqrt(3.4 * (far - 2)));
    break;
  }
  const through = (shift, spare) => { // would r walk sideways through a car, from this line to that one?
    const steps = flee ? 0 : Math.ceil(Math.abs(shift - r.shift) / 0.15);
    for (let i = 1; i <= steps; i++) { spot(0, r.shift + ((shift - r.shift) * i) / steps); if (covers(0, spare)) return true; }
    return false;
  };
  const walking = r.jam >= JAM && [0, r.shift].some((w) => blocked(w, -1.2, 7, 0, parked));
  if (!walking && Math.abs(r.to - r.shift) > 0.05 && through(r.to, AIR)) r.to = r.shift; // the car that r walked round sets off: not back before it has gone
  // A car stands in the way for good: round it, on foot, where nothing else is and no light is red. Until r is past it, not only until it is no longer in front.
  if (!walking) { r.jam = r.v > 0.3 ? 0 : jam && r.jam < JAM ? r.jam + 1 : stop ? r.jam : 0; return; } // a red light in between: the time before it counts
  let red = false, phase; // of the crossing that r gets to in time: it need not stay green until r is across
  for (let d = 0.8; d < 7 && !red; d += 1.2) {
    spot(d, r.shift);
    const lamp = light(at.x, at.z, at[2], at[3], 0);
    if (lamp && lamp.phase === phase) continue;
    red = stopsAt(d); phase = lamp?.phase;
  }
  const edge = (shift) => shift <= left + BESIDE && shift >= e.base - e.mid - e.half + 0.35 - BESIDE;
  const between = (shift) => { // on the way from this line to that one: a rail, a car, or somebody beside r
    if (Math.abs(shift - r.shift) < 0.05) return false;
    for (let w = r.shift; Math.abs(shift - w) > 0.15; w += 0.15 * Math.sign(shift - w)) if (stands(0, w)) return true;
    return through(shift, TOUCH) || passed.some(hits(shift)) || [...met, ...passed].some((m) => m.a < 1.2 && (m.off + shift) * (m.off + r.shift) < 0);
  };
  const good = (shift) => edge(shift) && !between(shift) && !blocked(shift, 0, 7) && !met.some(hits(shift)) && clear(shift, shift, 7);
  const round = red ? undefined : [walks, 0, ...ROUND].find(good);
  if (round === undefined) { r.to = r.shift; r.limit = Math.min(r.limit, !flee && blocked(r.shift, 0, 2) ? 0 : ON_FOOT); return; } // not back into the car
  r.to = round; r.held = 0;
  r.limit = Math.abs(round - r.shift) < 0.05 || flee || !blocked(r.shift, 0, 1.6) ? ON_FOOT : 0; // first aside, then on
}

/** One step of dt seconds; pace: the speed r likes, m/s. */
export function move(r, dt, pace, random) {
  const want = Math.min(pace, r.limit, r.sharp);
  r.push = want > r.v - 0.25 && want > 0.4;
  r.v += Math.max(-3 * dt, Math.min(GAIN * dt, want - r.v));
  if (r.v < 0.05 && want <= 0) r.v = 0;
  const aside = Math.max(-DRIFT * dt, Math.min(DRIFT * dt, r.to - r.shift)) * Math.max(r.held ? 0 : 0.35, Math.min(1, r.v / 1.5)); // face to face with somebody: the bike is walked aside
  r.shift += aside;
  // The line that is ridden is the mean of BEND metres of the path: that rounds every corner, and never leads far from it.
  const go = r.v * dt, a = side(r, 0, ends), ax = a[0], az = a[1], b = side(r, BEND, ends), dx = b[0] - ax, dz = b[1] - az, per = Math.hypot(dx, dz) / BEND;
  const apart = Math.atan2(dx, dz) - r.h, turn = per > 0.05 ? Math.atan2(Math.sin(apart), Math.cos(apart)) : 0, yaw = Math.max(-TURN, Math.min(TURN, turn * 10)) * Math.min(1, r.v);
  r.sharp = Math.max(1.4, 1 / Math.max(0.01, Math.abs(turn))); // slows down to get round
  r.h += yaw * dt;
  r.s += go / Math.max(0.35, per); // so many metres on the path are `go` metres on that line
  middle(r, ends);
  const far = Math.hypot(ends[0] - r.x, ends[1] - r.z), most = 1.4 * go + Math.abs(aside), step = far > most ? most / far : 1; // where the path gets wider the line is moved over: not in one go
  r.x += (ends[0] - r.x) * step; r.z += (ends[1] - r.z) * step;
  extend(r, random);
  while (r.s > r.route[0].len) r.s -= r.route.shift().len;
  r.wheel = (r.wheel + go / 0.345) % 6.283185;
  if (r.push) r.crank = (r.crank + (go / GEAR) * 6.283185) % 6.283185;
  r.stand = Math.max(0, Math.min(1, r.stand + (r.v < 0.35 && want < 0.5 ? 2.5 : -3) * dt));
  const lean = Math.atan((r.v * yaw) / 9.8) + 0.07 * r.stand;
  r.roll += (lean - r.roll) * Math.min(1, dt * 7);
}
