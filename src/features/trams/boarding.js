// Getting on and off the trams that stop near the camera.
//
// Whoever is outside belongs to people.js, whoever is inside to trams.js: at the sill one hands the person over to the
// other with the same looks. People who wait at the stop walk to a door, let the others off first, and go to a free seat
// or a place to stand, two who came together to a double seat; passengers get up, step down, and join a footpath or wait on the platform for another tram.
// Places inside are local to a module (+z ahead, doors on the side of -x), like the spots of tram-model.js.
import { takeSpot } from '../tram-model.js';

const NEAR = 70;                       // m from the camera within which people get on and off
const SILL = -1.3, KERB = -2.05;       // local x: where a person changes hands, and where they stand clear of the tram
const CLOSING = 2, CROSS = 2.4;        // s of dwell left when the doors start to shut, and time it takes to pass one
const HOLD = 7;                        // s a tram waits at most for people who are at its doors
const STRIDE = 1.42, GAP = 0.95;       // m per walk cycle (people.js); s between two people at a door
const SEATED = 6, UP = 0.98;           // pose of tram-model.js, and the fraction that means standing
const REACH = 13, HOME = 22;           // m: from how far people come to a door, and how far a footpath may be
const REFILL = 1.5;                    // s between two people who come to a platform to wait

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** modelOf(t): its tramModel(); boarded(t): the passengers of a tram. Returns { update(dt), changed } - changed: passengers moved, came or went. */
export function createBoarding(ctx, { modelOf, trams, boarded, rand }) {
  const visits = new Set(), between = (a, b) => a + (b - a) * rand();
  const self = { update, changed: false };
  let clock = 0, refill = 0;

  // ---------- Places
  const world = (c, x, z) => [c.x + c.dx * z + c.dz * x, c.z + c.dz * z - c.dx * x];
  const heading = (c, yaw) => Math.atan2(c.dx, c.dz) + yaw;
  /** From just inside a door to a place inside, past whoever stands at the poles. */
  function route(dz, s) {
    if (s.stand) return [[-0.65, dz]];
    const d = Math.sign(s.z - dz) || 1;
    return Math.abs(s.z - dz) < 1.05 ? [[-0.65, dz], [0, dz]] : [[-0.65, dz], [-0.6, dz + d * 0.7], [0, dz + d * 1.05]];
  }
  const inDoorway = (s) => s.stand && Math.abs(s.x) > 0.5;
  /** The seat at the window can be reached only while nobody sits beside it. */
  const boxedIn = (t, m, s) => !s.stand && Math.abs(s.x) > 0.8 && t.riders.some((r) => r.module === m && !r.leaves && !r.spot.stand && r.spot.z === s.z && Math.sign(r.spot.x) === Math.sign(s.x) && r.spot !== s);

  // ---------- Outside: groups of people.js in mode 'led'
  function lead(g, dt, turnTo) {
    let x = g.x - g.px, z = g.z - g.pz;
    const to = g.way[g.k], c = g.car;
    if (c) g.rise = smooth(-1.8, SILL - 0.06, (x - c.x) * c.dz - (z - c.z) * c.dx);
    if (!to) {
      g.speed = 0;
      if (g.faces != null) g.h = turnTo(g.h, g.faces, Math.min(1, dt * 5));
      if (!g.ended && (g.faces == null || Math.abs(Math.sin((g.h - g.faces) / 2)) < 0.05)) { g.ended = true; g.arrive(g); }
      return [x, z];
    }
    const dx = to[0] - x, dz = to[1] - z, d = Math.hypot(dx, dz);
    if (to.gate && d < 0.15) {
      if (to.gate(g)) { g.k++; return [x, z]; }
      g.speed = 0; g.v *= 1 - Math.min(1, dt * 8);
      g.h = turnTo(g.h, to.look, Math.min(1, dt * 5));
      return [x, z];
    }
    g.speed = g.pace;
    const step = g.v * dt;
    if (d <= Math.max(0.05, step)) { g.k++; return [to[0], to[1]]; }
    g.h = turnTo(g.h, Math.atan2(dx, dz), Math.min(1, dt * 7));
    x += (dx / d) * step; z += (dz / d) * step;
    return [x, z];
  }
  function send(g, way, arrive, faces = null) {
    Object.assign(g, { mode: 'led', lead, way, k: 0, arrive, faces, ended: false, waiting: false, pause: 0, ax: 0, az: 0, hold: 9, pace: g.pace ?? between(1.15, 1.45) });
    for (const p of g.members) p.pose = 0;
  }
  function wait(g) {
    Object.assign(g, { mode: 'stand', waiting: true, speed: 0, idle: g.car ? clock : g.idle, car: null, rise: 0 });
    if (g.members.length > 1) g.members[0].pose = 2; // talks to the other
    else g.members[0].pose = rand() < 0.45 ? 1 : 0;
  }
  function stroll(g, p) {
    Object.assign(g, { mode: 'path', e: p.e, s: p.s, i: p.i, dir: p.dir, lane: p.lane, y: p.e.y, run: false, speed: g.pace, car: null, rise: 0, it: null });
  }

  /** A way on foot from a to b; round an obstacle beside the straight line if need be. One try per frame. */
  function* wayTo(ax, az, bx, bz) {
    const { wayFree } = ctx.crowd;
    if (wayFree(ax, az, bx, bz)) return [[bx, bz]];
    const l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l;
    if (l > 2) for (const o of [1.2, -1.2, 2.6, -2.6]) {
      yield;
      const x = (ax + bx) / 2 - uz * o, z = (az + bz) / 2 + ux * o;
      if (wayFree(ax, az, x, z) && wayFree(x, z, bx, bz)) return [[x, z], [bx, bz]];
    }
    return null;
  }
  const platformUp = (x, z) => ctx.highPlatformAt?.(x, z);
  /** Where somebody who gets off goes: { way, arrive, faces, it, place } or null. */
  function* goal(door) {
    const [x, z] = door.clear, { it } = door, high = platformUp(...door.out);
    if (!it || rand() < 0.75) for (const p of ctx.crowd.pathsNear(x, z, HOME).filter(({ e }) => high === undefined || e.from === Infinity).slice(0, 5)) { // from a viaduct nobody steps down onto the street
      const { e, i } = p, dir = rand() < 0.5 ? 1 : -1, lane = between(0, 0.8);
      const l = (e.cum[i + 1] - e.cum[i] || 1) * dir, ux = (e.xz[2 * i + 2] - e.xz[2 * i]) / l, uz = (e.xz[2 * i + 3] - e.xz[2 * i + 1]) / l;
      const way = yield* wayTo(x, z, p.x - uz * lane * e.hw, p.z + ux * lane * e.hw);
      if (way) return { way, arrive: (g) => stroll(g, { ...p, dir, lane }), faces: null };
      yield;
    }
    if (!it) return null;
    yield;
    const place = ctx.crowd.platformSpot(it, false), way = place && (yield* wayTo(x, z, place.x, place.z));
    if (way) return { way, arrive: wait, faces: place.h, it, place };
    if (place) it.taken.splice(it.taken.indexOf(place), 1);
    return null;
  }

  // ---------- A stop
  function* plan(t, v) {
    const model = modelOf(t), riders = boarded(t), booked = new Set(), { crowd } = ctx;
    v.booked = booked;
    model.doors.forEach((doors, m) => doors.forEach((dz) => {
      const c = t.cars[m], out = world(c, KERB, dz);
      if (!c.visible || c.depth || crowd.badSpot(...out)) return; // a car lane, a wall: nobody gets off here
      const it = crowd.stops.find(({ on }) => on.kerb.some((k) => Math.hypot(k.x - out[0], k.z - out[1]) < 1.3)) || null;
      const clear = [-3.1, -2.8, -2.5].map((x) => world(c, x, dz)).find((q) => crowd.wayFree(...out, ...q)) || out; // past those who wait
      v.doors.push({ t, c, m, dz, out, clear, it, off: 0, queue: [], last: -9, deckY: c.y + c.slope * dz + model.floors[m] + 0.02 });
    }));
    yield;
    const waits = (g) => g.mode === 'stand' && g.waiting && g.members.length < 3 && !g.members.some((p) => p.child) && crowd.isOut(g) && clock - (g.idle ?? -99) > 25; // not who just got off: they want another line
    const nearest = (g) => v.doors.reduce((best, door) => { const d = Math.hypot(g.x - door.out[0], g.z - door.out[1]); return d < best[0] ? [d, door] : best; }, [REACH, null]);
    // About as many get off as get on, at doors all along the tram.
    let leave = Math.round(between(1, 3) + between(0.6, 1.2) * crowd.groups.filter((g) => waits(g) && nearest(g)[1]).length);
    for (const door of [...v.doors].sort(() => rand() - 0.5)) {
      // Off: whoever stands in the doorway first, then the others at the door, then a few who sit.
      const here = riders.filter((r) => r.module === door.m && !r.spot.driver && !r.walk && !r.leaves
        && Math.abs(r.spot.z - door.dz) <= Math.min(...model.doors[door.m].map((z) => Math.abs(r.spot.z - z))) + 1e-3);
      here.sort((a, b) => inDoorway(b.spot) - inDoorway(a.spot) || b.spot.stand - a.spot.stand || Math.abs(a.spot.x) - Math.abs(b.spot.x));
      for (const r of here) {
        if (door.off >= 3 || (leave <= 0 && !inDoorway(r.spot))) break;
        if (rand() > (inDoorway(r.spot) ? 1 : r.spot.stand ? 0.45 : 0.16) || boxedIn(t, door.m, r.spot)) continue;
        const to = yield* goal(door);
        if (!to) break;
        const way = route(door.dz, r.spot).reverse();
        way[way.length - 1].gate = () => t.door === 1 && t.dwell > CLOSING + CROSS && clock - door.last > GAP && !!(door.last = clock);
        way.push([SILL, door.dz]);
        r.leaves = to;
        r.walk = { way, k: 0, v: 0, phase: 0, sit: r.spot.stand ? 0 : 1, rise: !r.spot.stand, after: door.off * 0.5, door };
        door.off++; leave--;
        yield;
      }
    }
    const spots = model.spots.map((l) => l.filter((s) => !s.driver));
    // On: each goes to the nearest door. Somebody may still arrive while the doors are open.
    const asked = new Set();
    for (let next = 0; t.dwell > CLOSING + CROSS; yield) {
      if (clock < next) continue;
      next = clock + 0.7;
      const near = [];
      for (const g of crowd.groups) {
        if (asked.has(g) || g.shown < 1 || !waits(g)) continue;
        const [d, door] = nearest(g);
        if (!door) continue;
        asked.add(g);
        if (rand() < 0.8) near.push([d, g, door]);
      }
      near.sort((a, b) => a[0] - b[0]);
      for (const [d, g, door] of near) {
        if (g.members.length < 2) yield* invite(t, v, g, door, d, spots);
        else for (const one of yield* invitePair(t, v, g, door, d, spots)) asked.add(one);
      }
    }
  }

  /** Is there time to get to this door, room beside it, and nobody in it who stays there? */
  function canCome(t, door, d) {
    if (door.queue.length >= 4 || d / 1.2 > t.dwell - CLOSING - CROSS + HOLD * 0.6) return false;
    return !t.riders.some((r) => r.module === door.m && !r.leaves && inDoorway(r.spot) && Math.abs(r.spot.z - door.dz) < 1);
  }
  /** Where the k-th person waits on one side of a door, so that others can get off, and how they get there; null if they cannot. */
  function* besideDoor(door, x, z, side, k) {
    const line = world(door.c, -2.2, door.dz + side * (1 + 0.75 * k));
    if (door.queue.some((q) => Math.hypot(q.line[0] - line[0], q.line[1] - line[1]) < 0.5)) return null;
    const way = yield* wayTo(x, z, ...line);
    return way && { line, way };
  }
  /** Two who wait together: to a double seat, whoever sits at the window first. They stay unless there is a way for both. */
  function* invitePair(t, v, g, door, d, spots) {
    if (door.queue.length > 1 || !canCome(t, door, d + 1)) return [];
    const seats = spots[door.m].filter((s) => !s.stand && !v.booked.has(s) && !t.riders.some((r) => r.spot === s && !r.leaves)), doubles = [];
    for (const s of seats) {
      const aisle = Math.abs(s.x) > 0.8 && seats.find((o) => o !== s && o.z === s.z && o.x * s.x > 0);
      if (aisle && !boxedIn(t, door.m, s)) doubles.push([s, aisle]);
    }
    if (!doubles.length) return [];
    doubles.sort((a, b) => Math.abs(a[0].z - door.dz) - Math.abs(b[0].z - door.dz));
    const [inner, aisle] = doubles[Math.floor(rand() * Math.min(3, doubles.length))], [a, b] = ctx.crowd.placesOf(g);
    for (const [side, other, k] of [[1, 1, 1], [-1, -1, 1], [1, -1, 0]]) { // both on one side of the door if possible
      const first = yield* besideDoor(door, ...a, side, 0), second = first && (yield* besideDoor(door, ...b, other, k));
      yield;
      if (g.mode !== 'stand' || t.state !== 'dwell') return [];
      if (!second) continue;
      const two = ctx.crowd.part(g);
      goTo(t, v, two[1], door, aisle, second, goTo(t, v, two[0], door, inner, first));
      return two;
    }
    return [];
  }
  /** Sends somebody who waits to a door, if there is a place inside, time and a clear way. */
  function* invite(t, v, g, door, d, spots) {
    const { riders } = t, { booked } = v, n = door.queue.length;
    if (g.mode !== 'stand' || !canCome(t, door, d)) return;
    const free = spots[door.m].filter((s) => !inDoorway(s) && !booked.has(s) && !riders.some((r) => r.spot === s && !r.leaves) && !boxedIn(t, door.m, s)
      && (s.stand || !spots[door.m].some((o) => booked.has(o) && o.z === s.z && o.x * s.x > 0)));
    free.sort((a, b) => Math.abs(a.z - door.dz) - Math.abs(b.z - door.dz));
    const seats = free.filter((s) => !s.stand).slice(0, 5), stands = free.filter((s) => s.stand && Math.abs(s.z - door.dz) < 1);
    const from = stands.length && (!seats.length || rand() < 0.35) ? stands : seats, spot = from[Math.floor(rand() * from.length)];
    if (!spot) return;
    let at = null;
    for (const side of n % 2 ? [-1, 1] : [1, -1]) if ((at = yield* besideDoor(door, g.x - g.px, g.z - g.pz, side, n >> 1))) break;
    yield;
    if (at && g.mode === 'stand' && t.state === 'dwell') goTo(t, v, g, door, spot, at);
    yield;
  }
  function goTo(t, v, g, door, spot, { line, way }, after = null) {
    v.booked.add(spot);
    const q = { g, line, spot, door, after, home: { x: g.x - g.px, z: g.z - g.pz, h: g.h }, state: 'comes' };
    door.queue.push(q);
    const last = way[way.length - 1];
    last.look = heading(door.c, Math.PI / 2); // to the tram, on the left of its doors' side
    last.gate = () => mayEnter(t, door, q);
    way.push(world(door.c, KERB + 0.1, door.dz), world(door.c, SILL + 0.02, door.dz));
    Object.assign(g, { car: door.c, deckY: door.deckY });
    send(g, way, () => { q.state = 'in'; });
    return q;
  }
  const held = (q) => q.after?.state === 'comes'; // the other one takes the seat at the window
  function mayEnter(t, door, q) {
    if (t.state !== 'dwell' || t.door < 1 || t.dwell < CLOSING + CROSS || door.off || clock - door.last < GAP || held(q)) return false;
    if (door.queue.some((o) => o !== q && !held(o) && o.state === 'comes' && o.atDoor && o.since < q.since)) return false;
    door.last = clock; q.state = 'enters';
    ctx.crowd.leavePlace(q.g);
    return true;
  }

  /** The person of people.js as a passenger, and the other way round. */
  function asRider(g, { spot, door }) {
    const p = g.members[0], at = takeSpot(spot, p.size, rand);
    return {
      module: door.m, spot, x: SILL, z: door.dz, yaw: g.h - heading(door.c, 0), size: p.size, girth: p.girth,
      anim: [0, 0, 0, p.seed], look: [p.flags, p.head, 1e3, 1e3], col: [p.shirt, p.trousers, p.skin, p.hair], body: [p.hips, p.belly, p.style, p.top + 8 * p.legs],
      walk: { way: [...route(door.dz, spot), spot.stand ? [at.x, at.z] : [0, spot.z]], k: 0, v: g.v, phase: g.phase, sit: 0, at },
    };
  }
  function asGroup(r, door) {
    const [x, z] = world(door.c, SILL, door.dz), [hips, belly, style, dress] = r.body, [shirt, trousers, skin, hair] = r.col, w = r.walk;
    const g = ctx.crowd.add({
      x, z, y: 0.1, at: platformUp(...door.out), h: heading(door.c, r.yaw), phase: w.phase, v: w.v, rank: 0, shown: 1, car: door.c, deckY: door.deckY, rise: 1,
      members: [{ woman: hips > 0.5, child: false, gone: 0, near: 1, side: 0, back: 0, yaw: 0, pose: 0, size: r.size, girth: r.girth ?? 1, flags: r.look[0], head: r.look[1],
        seed: r.anim[3], hips, belly, style, top: dress % 8, legs: Math.floor(dress / 8), shirt, trousers, skin, hair }],
    });
    if (!g) return;
    const { way, arrive, faces, it, place } = r.leaves;
    if (it) Object.assign(g, { it, place });
    send(g, [door.out, door.clear, ...way], arrive, faces);
  }

  /** One step of a passenger who walks, gets up or sits down. True when there. */
  function walk(r, dt) {
    const w = r.walk, turn = (to, k) => { r.yaw += Math.atan2(Math.sin(to - r.yaw), Math.cos(to - r.yaw)) * Math.min(1, dt * k); };
    if ((w.after -= dt) > 0) return false;
    let there = false, want = 0;
    if (w.rise) {
      w.sit = Math.max(0, w.sit - dt / 1.5);
      if (!w.sit) w.rise = false;
    } else if (w.k < w.way.length) {
      const to = w.way[w.k], dx = to[0] - r.x, dz = to[1] - r.z, d = Math.hypot(dx, dz);
      if (d < Math.max(0.04, w.v * dt)) { if (!to.gate || to.gate()) w.k++; } else {
        want = 1.05;
        turn(Math.atan2(dx, dz), 8);
        const s = Math.min(d, w.v * dt) / d;
        r.x += dx * s; r.z += dz * s;
      }
      if (w.k === w.way.length && w.at) w.from = [r.x, r.z];
    } else if (!w.at) there = true;
    else if (r.spot.stand) {
      turn(w.at.yaw, 5);
      there = Math.abs(Math.sin((r.yaw - w.at.yaw) / 2)) < 0.04;
    } else {
      w.sit = Math.min(1, w.sit + dt / 1.5);
      turn(w.at.yaw, 6);
      there = w.sit === 1;
    }
    w.v += (want - w.v) * Math.min(1, dt * 6);
    w.phase += ((w.v * dt) / STRIDE) * Math.PI * 2;
    if (w.sit > 0 || w.rise) {
      w.seat ||= w.at || { x: r.x, z: r.z, yaw: r.yaw };
      const u = smooth(0, 0.55, w.sit);
      r.x = w.seat.x * u; r.z = r.spot.z + (w.seat.z - r.spot.z) * u;
    }
    const down = smooth(0.45, 1, w.sit);
    r.anim[0] = w.phase / r.size + r.anim[3]; r.anim[1] = Math.min(1, w.v / 1.2 + (w.sit > 0.05 && w.sit < 0.5 ? 0.25 : 0)); r.anim[2] = down > 0 ? SEATED + UP * (1 - down) : 0;
    if (there && w.at) { Object.assign(r, { x: w.at.x, z: w.at.z, yaw: w.at.yaw, walk: null }); r.anim[1] = 0; r.anim[2] = w.at.pose; }
    return there;
  }

  // ---------- Each frame
  function update(dt) {
    clock += dt; self.changed = false;
    const { crowd } = ctx;
    if (!crowd || ctx.mode === 'fly' && !visits.size && ctx.camera.position.y > 200) return;
    const cam = ctx.camera.position;
    for (const t of trams) if (t.state === 'dwell' && !t.visit && t.dwell > 5 && Math.hypot(t.x - cam.x, t.z - cam.z) < NEAR) {
      t.visit = { doors: [], held: t.extra }; // who stands longer anyway waits that much less for people
      t.visit.plan = plan(t, t.visit);
      visits.add(t);
    }
    for (const t of visits) {
      const v = t.visit;
      if (t.state === 'dwell' && v.plan?.next().done) v.plan = null;
      let busy = false, inDoor = false;
      for (const door of v.doors) {
        for (const q of door.queue) {
          const { g } = q;
          if (q.state === 'in') {
            crowd.remove(g);
            t.riders.push(asRider(g, q));
            q.state = 'done'; self.changed = true;
          } else if (q.state === 'comes') {
            const far = Math.hypot(g.x - q.line[0], g.z - q.line[1]);
            if (far < 0.3 && !q.atDoor) { q.atDoor = true; q.since = clock; }
            if (t.state !== 'dwell' || t.dwell < CLOSING) { // too late
              const way = crowd.wayFree(g.x - g.px, g.z - g.pz, q.home.x, q.home.z) ? [[q.home.x, q.home.z]] : [];
              q.state = 'done'; v.booked.delete(q.spot);
              g.car = null; g.rise = 0;
              send(g, way, wait, q.home.h);
            } else if (far < 4) busy = true;
          } else if (q.state === 'enters') inDoor = true;
        }
      }
      for (let i = t.riders.length - 1; i >= 0; i--) {
        const r = t.riders[i];
        if (!r.walk) continue;
        self.changed = true;
        const { door } = r.walk;
        if (r.leaves && r.walk.k < r.walk.way.length) {
          if (r.walk.k === r.walk.way.length - 1) inDoor = true;
          else if (t.state === 'dwell' && t.dwell > CLOSING) busy = true;
          else { // missed the stop: back to the place
            const { it, place } = r.leaves, at = takeSpot(r.spot, r.size, rand);
            if (place) { const k = it.taken.indexOf(place); if (k >= 0) it.taken.splice(k, 1); }
            const back = r.walk.way.slice(0, r.walk.k).reverse();
            if (r.walk.rise) Object.assign(r, { ...at, walk: null }), r.anim[1] = 0, r.anim[2] = at.pose;
            else r.walk = { way: [...back, r.spot.stand ? [at.x, at.z] : [0, r.spot.z]], k: 0, v: r.walk.v, phase: r.walk.phase, sit: 0, at };
            r.leaves = null; door.off--;
            continue;
          }
        }
        if (walk(r, dt) && r.leaves) { t.riders.splice(i, 1); door.off--; door.last = clock; asGroup(r, door); }
      }
      if (inDoor && t.state === 'dwell' && t.dwell < CLOSING + 0.2 && v.held < 2 * HOLD) { v.held += dt; t.dwell = CLOSING + 0.2; }
      if (busy && v.held < HOLD && t.state === 'dwell' && t.dwell < CLOSING + CROSS + 0.6) { v.held += dt; t.dwell = CLOSING + CROSS + 0.6; }
      if (t.state !== 'dwell' && !t.riders.some((r) => r.walk)) { visits.delete(t); t.visit = null; }
    }
    // The next ones come from the footpaths around.
    if ((refill -= dt) < 0 && crowd.stops.length) {
      refill = REFILL;
      const thin = crowd.stops.filter((it) => Math.hypot(it.x - cam.x, it.z - cam.z) < NEAR && it.taken.length < it.pop * 0.7);
      const it = thin[Math.floor(rand() * thin.length)];
      if (!it) return;
      const high = platformUp(it.x, it.z); // on a viaduct only those who are up there: others pass on the street below
      const g = crowd.groups.find((g) => g.mode === 'path' && !(Math.abs(g.at - high) > 1) && !g.run && !g.pram && !g.cases && !g.e.cross && g.members.length <= (it.on.w > 1.7 ? 2 : 1) && !g.members.some((p) => p.child) && g.shown === 1
        && it.on.kerb.some((k) => Math.hypot(g.x - k.x, g.z - k.z) < 12) && !(clock - (g.asked ?? -99) < 40) && (g.asked = clock));
      const place = g && crowd.platformSpot(it, g.members.length > 1), free = place && crowd.wayFree(g.x - g.px, g.z - g.pz, place.x, place.z);
      if (free) { g.pace = g.speed; Object.assign(g, { it, place }); send(g, [[place.x, place.z]], wait, place.h); }
      else if (place) it.taken.splice(it.taken.indexOf(place), 1);
    }
  }
  return self;
}
