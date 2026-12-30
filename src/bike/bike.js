// The player's bike: arcade physics and collision with buildings/water. The chase camera is in camera.js.
// Input comes from the keyboard OR from ctx.player.autopilot (used by the robot rider tests).
import * as THREE from 'three';
import { keys } from '../core/keys.js';
import { buildRider } from './rider.js';
import { createChaseCamera } from './camera.js';
import { createLook } from './look.js';
import { createWalk, readWalking, storeWalking } from './walk.js';
import { lensOnFoot } from '../core/lens-fade.js';
import { keepRight, roomAhead } from './keep-right.js';

const MAX_SPEED = 8.5;       // m/s (~30 km/h)
const BOOST_SPEED = 12.5;
const WALK_BACK = 2;
const ACCEL = 4.5, EASE = 2; // push off hard, then ease into the target pace (1/s)
const BRAKE = 8;
const ROLL = 0.3, AIR = 0.01, G = 9.81; // coasting: rolling resistance + air drag * v^2, against gravity
const CLIMB = 4;             // share of pace lost per unit of slope: a 10% hill costs 40%
const TURN_RATE = 1.9;       // rad/s at low speed
const GRIP = 0.85 * G;       // most sideways force in a corner: the faster, the wider the turn
const RADIUS = 0.45;         // collision radius
const WALL_TURN = 2.5;       // rad/s at most that a wall turns the bike
const DEAD_END = 12, WAY_OUT = 20; // m: with less than this ahead a landing turns round, if there is this much the other way
const BESIDE = 4;            // m: what is nearer than this one need not turn towards
const FAR_STREET = 150;      // m: a landing goes to no street that is further away, if there is open ground by the place itself
const POST_RADIUS = 0.3;     // the same against trunks, lamps and other posts: a near miss is a miss
const CHANGE = 0.7;          // s for the camera from the saddle to one's own eyes, and back
const STEP = 1 / 60;         // longest physics step; slower frames are split up
const PROBES = [0, 0.6, -0.6, 1.2, -1.2]; // where the front half of the bike's circle is tested, from its direction of travel
// No gateway may be over the bike or, whichever way it faces, over the camera coming down 6 m behind: m east and south.
const UNROOFED = [[0, 0], ...[3, 5, 7].flatMap((d) => Array.from({ length: 5 * d }, (_, i) => [Math.sin(i * 1.2566 / d) * d, Math.cos(i * 1.2566 / d) * d]))];
const SLIDES = [0.15, 0.3, 0.45, 0.6, 0.8, 1, 1.2, 1.4]; // rad a blocked move may be bent to follow a wall

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function createBike(ctx) {
  const model = buildRider(ctx);
  model.visible = false;
  ctx.scene.add(model);

  const player = {
    position: new THREE.Vector3(),
    heading: 0,          // forward = (sin h, 0, cos h)
    speed: 0,
    steer: 0,
    bumps: 0,            // collisions since spawn (tests read this)
    distance: 0,         // metres ridden
    throttle: 0,         // what the rider asks for: > 0 pedalling, 0 coasting, < 0 braking (audio reads this)
    wall: 0,             // rad the path was bent to follow a wall in the last step, 0 = nothing touched
    model,
    /** Set to {throttle: -1..1, steer: -1..1, boost: bool} to drive without a keyboard. */
    autopilot: null,
    walking: readWalking(), // off the bike: walk.js moves the player then
    look: createLook(),  // which way you look, relative to the way ahead
    /** Place the bike at world x,z facing heading (radians). */
    spawn(x, z, heading = 0, y = ctx.heightAt(x, z)) {
      player.position.set(x, y, z);
      player.heading = heading; player.speed = 0; player.bumps = 0; player.distance = 0;
      model.visible = !player.walking;
      model.position.copy(player.position); model.rotation.set(0, heading, 0); // there already while the camera lands
      lean = 0;
      player.look.reset(); player.look.limits();
      chase.reset(); // on foot too: a landing asks what it would see
      if (player.walking) walk.reset();
    },
    /** After spawnOnRoad(x, z), which ends right beside the place: back along the street, or beyond it and facing the other way, until the place lies ahead at an angle. Else one looks straight across the street, from behind its trees and lamps. */
    stepBack(x, z) {
      const { x: px, y, z: pz } = player.position, h = player.heading, off = Math.hypot(x - px, z - pz), d = Math.min(Math.max(off, 10), 30);
      if (off < BESIDE || Math.cos(Math.atan2(x - px, z - pz) - h) > 0.7) return;
      /** m from the first wall on the way to the place: 0 in the open, more if it is inside a house or behind one. */
      const hidden = () => {
        const dx = x - player.position.x, dz = z - player.position.z, far = Math.hypot(dx, dz);
        for (let m = 1; m < far; m++) if (ctx.blockedAt(player.position.x + dx * m / far, player.position.z + dz * m / far)) return far - m;
        return 0;
      };
      const most = hidden() * 1.5 + 3; // at an angle the same wall is further from what is behind it
      for (const way of [h, h + Math.PI]) {
        const tx = px - Math.sin(way) * d, tz = pz - Math.cos(way) * d;
        player.spawnOnRoad(tx, tz, way, true);
        if (Math.hypot(player.position.x - tx, player.position.z - tz) < 7 && Math.cos(player.heading - way) > 0.7 && hidden() < most) return;
      }
      player.spawn(px, pz, h, y);
    },
    /** Turns the view, not the bike, towards what stands at x,z, till one rides on. */
    faceTo(x, z) {
      const dx = x - player.position.x, dz = z - player.position.z;
      if (Math.hypot(dx, dz) < BESIDE) return;
      player.look.turn(Math.atan2(dx, dz) - player.heading, 0);
      chase.reset();
    },
    /** Snap to the nearest rideable road near x,z, on the right-hand side. facing: the way to go along it, if it
     *  matters. outside: not under a roof, nor right beside one (for landings from the air). here: at this very place, if it is free. */
    spawnOnRoad(x, z, facing = null, outside = false, here = false) {
      const rideable = (s) => !['motorway', 'trunk', 'steps', 'layby'].includes(s.cls) && s.level === 0;
      let r = ctx.nearestRoad(x, z, 400, rideable);
      const eyeInCar = () => [player.position.y, eye.y].some((h) => ctx.parkedAt?.(eye.x, eye.z, h, 0.3)); // on a steep slope the car behind you stands higher than you
      // Beyond the streets of the map: where you asked, or the nearest spot round it on the same level that is clear of walls, posts and parked cars, the camera too. From there you look at what you asked for.
      const openGround = () => {
        const from = facing !== null && !outside && !here ? player.position.y : undefined; // starting over while riding: not up on the bridge above you
        const level = ctx.heightAt(x, z, from), ring = Array.from({ length: 8 }, (_, i) => [Math.sin(i * Math.PI / 4) * RADIUS, Math.cos(i * Math.PI / 4) * RADIUS]); // a thin wall slips between the points of clear()
        const free = (px, pz) => {
          const y = ctx.heightAt(px, pz, from), h = px === x && pz === z ? facing ?? 0 : Math.atan2(x - px, z - pz);
          player.position.set(px, y, pz); player.heading = h; // the walls ask how high the rider is
          const car = (d) => ctx.parkedAt?.(px + Math.sin(h) * d, pz + Math.cos(h) * d, y, 1); // not in an empty bay or across an aisle, a car before you and one behind
          if ([2, 4, 5.5].some(car) && [-2, -4, -5.5].some(car)) return false;
          if (Math.abs(y - level) > 1 || !clear(px, pz) || ring.some(([i, j]) => ctx.blockedAt(px + i, pz + j)) || ctx.parkedAt?.(px, pz, y, 1)
            || ctx.penAt?.(px, pz) || ctx.roofAt(px, pz) || ctx.postAt?.(px, pz, RADIUS)
            || ctx.nearestRoad(px, pz, 12, (s) => ['motorway', 'trunk'].includes(s.cls))) return false; // Älvsborgsbron
          player.spawn(px, pz, h, y); chase.view(eye, aim); // last: the camera costs more than all of the rest
          return !eyeInCar();
        };
        if (free(x, z)) return true;
        for (const [ways, near, far] of [[12, 3, 90], [48, 3, 90], [12, 93, 150], [48, 93, 150]]) for (let d = near; d <= far; d += 3) for (let a = 0; a < ways; a++) { // on a steep slope the ground on the same level is a narrow strip: then in finer steps
          const turn = (a * Math.PI * 2) / ways, spot = (far) => [x + Math.sin(turn) * far, z + Math.cos(turn) * far];
          if (!free(...spot(d))) continue;
          let back = 0; // right before a wall you see only that: up to 12 m back, as far as the ground is open
          while (back < 12 && free(...spot(d + back + 3))) back += 3;
          free(...spot(d + back));
          return true;
        }
        return false;
      };
      if ((!r || here || ((outside || facing === null) && r.dist > FAR_STREET)) && openGround()) return;
      const fits = ({ x: px, z: pz, seg }) => clear(px, pz) && !ctx.penAt?.(px, pz) && !ctx.parkedAt?.(px, pz, surfaceOf(seg, px, pz)) && !(outside && UNROOFED.some(([i, j]) => ctx.roofAt(px + i, pz + j)));
      // Starting over while riding: a street at your own height, not the bridge above you or the road below.
      if (r && facing !== null && !outside) {
        const other = new Set();
        for (let q = r; q && other.size < 8; q = ctx.nearestRoad(x, z, 15, (s) => rideable(s) && !other.has(s))) {
          if (Math.abs(surfaceOf(q.seg, q.x, q.z) - player.position.y) < 2) { r = q; break; }
          other.add(q.seg);
        }
      }
      // Some streets run through a building or water (passages, piers), or behind the shut gates of the animal park: the bike would be stuck there for good. Some lanes run through parked cars.
      // Look for the nearest clear street point in growing circles; keep the first answer if there is none.
      for (let d = 6; r && !fits(r) && d < 250; d *= 1.5) {
        let best = null, bd = Infinity;
        for (let a = 0; a < 12; a++) {
          const q = ctx.nearestRoad(x + Math.sin(a * Math.PI / 6) * d, z + Math.cos(a * Math.PI / 6) * d, 60, rideable);
          const qd = q ? Math.hypot(q.x - x, q.z - z) : Infinity;
          if (qd < bd && fits(q)) { best = q; bd = qd; }
        }
        if (best) r = best;
      }
      if (r) {
        const free = (px, pz, h) => clear(px, pz) && !ctx.postAt?.(px, pz, POST_RADIUS, Math.sin(h), Math.cos(h), surfaceOf(r.seg, px, pz));
        const parked = (px, pz, by) => ctx.parkedAt?.(px, pz, surfaceOf(r.seg, px, pz), by);
        let at = keepRight(ctx, r, facing, free, parked);
        // Coming down to a dead end, a yard or the foot of a gangway: rather face the open street than the wall.
        if ((outside || facing === null) && roomAhead(ctx, at, DEAD_END) < DEAD_END) {
          const back = keepRight(ctx, r, at.heading + Math.PI, free, parked);
          if (roomAhead(ctx, back, WAY_OUT) === WAY_OUT) at = back;
        }
        // The camera comes down behind the bike. With a wall there, start a little further along the street.
        const walled = (q) => outside && [2, 4, 6].some((d) => ctx.blockedAt(q.x - Math.sin(q.heading) * d, q.z - Math.cos(q.heading) * d));
        const first = at, along = (d) => {
          const q = ctx.nearestRoad(first.x + Math.sin(first.heading) * d, first.z + Math.cos(first.heading) * d, 6, rideable);
          if (!q || !fits(q) || Math.abs(surfaceOf(q.seg, q.x, q.z) - surfaceOf(first.seg, first.x, first.z)) > 3) return null; // the street beside a ramp, not on it
          const next = keepRight(ctx, q, first.heading, free, parked);
          return !walled(next) && Math.cos(next.heading - first.heading) > 0.9 ? next : null; // not round a corner
        };
        for (let d = 3; d <= 15 && walled(at); d += 3) at = along(d) ?? at;
        const start = (q) => player.spawn(q.x, q.z, q.heading, surfaceOf(q.seg, q.x, q.z));
        // Nor over a parked car. It leans to the open side of the street, so ask where it is.
        const overCar = (q) => { start(q); chase.view(eye, aim); return eyeInCar(); };
        if (overCar(at)) {
          let better = null; // metre by metre: cars side by side stand about 3 m apart, and steps of 3 m went from one to the next. Rarely further than 6 m: only where cars stand on both sides of a long row
          for (let d = 1; d <= 45 && !better; d++) better = [d, -d].map(along).find((q) => q && !overCar(q));
          if (!better) better = [keepRight(ctx, r, at.heading + Math.PI, free, parked)].find((q) => !overCar(q)); // a path too short for that: face the other way
          start(better ?? at);
        }
      } else player.spawn(x, z, facing ?? 0);
    },
    /** Write where the chase camera sits and what it looks at (the landing ends here). */
    chaseView(eye, target) { (player.walking ? walk : chase).view(eye, target); },
    /** What the player stands on went from one place to another ({ x, z, heading } each: a ferry): along with it, the camera too. */
    carry(from, to) {
      const turn = to.heading - from.heading, { camera } = ctx;
      for (const v of [player.position, camera.position, ...(change ? [change.position] : [])]) {
        const x = v.x - from.x, z = v.z - from.z;
        v.x = to.x + x * Math.cos(turn) + z * Math.sin(turn); v.z = to.z - x * Math.sin(turn) + z * Math.cos(turn);
      }
      player.heading += turn;
      model.position.copy(player.position); model.rotation.y = player.heading;
      const q = round.setFromAxisAngle(camera.up, turn);
      camera.quaternion.premultiply(q); change?.quaternion.premultiply(q);
    },
    /** Off the bike or on it again, right here; from the air: how the next landing ends. */
    walk(on = !player.walking) {
      if (on === player.walking || ctx.mode === 'landing' || ctx.loading.active) return;
      player.walking = on;
      storeWalking(on);
      if (ctx.mode !== 'ride') return;
      if (!calm.matches) change = { t: 0, position: ctx.camera.position.clone(), quaternion: ctx.camera.quaternion.clone() };
      const { x, y, z } = player.position;
      player.spawn(x, z, player.heading, y);
    },
  };
  ctx.player = player;
  const walk = createWalk(ctx, player), { spawnOnRoad } = player;
  player.spawnOnRoad = (...where) => { spawnOnRoad(...where); if (player.walking) walk.toPavement(); };

  const chase = createChaseCamera(ctx, player), eye = new THREE.Vector3(), aim = new THREE.Vector3();
  let lean = 0;        // radians into the corner
  const round = new THREE.Quaternion();
  let change = null;   // from where the camera glides to its new place, off the bike or on it

  function glide(dt) {
    if (!change) return;
    change.t = Math.min(1, change.t + dt / CHANGE);
    const k = THREE.MathUtils.smootherstep(change.t, 0, 1), { position, quaternion } = ctx.camera;
    position.lerpVectors(change.position, position, k);
    quaternion.slerp(change.quaternion, 1 - k);
    if (change.t === 1) change = null;
  }

  /** Height to stand at on street `seg` itself: up on its ramp or bridge, or under the one that crosses it. */
  function surfaceOf(seg, x, z) {
    return ctx.heightAt(x, z, ctx.bridges ? ctx.bridges.heightOn(seg.way, x, z) ?? ctx.groundAt(x, z) : undefined);
  }

  /** Room for the bike at x,z whichever way it points. */
  function clear(x, z) {
    const m = RADIUS * 2;
    return ![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].some(([dx, dz]) => ctx.blockedAt(x + dx, z + dz));
  }

  /** Would a step from the bike's position in direction dir hit something? Moving along or away from a wall is always free. */
  function blocked(dir, dist) {
    const x = player.position.x + Math.sin(dir) * dist, z = player.position.z + Math.cos(dir) * dist;
    if (ctx.blockedAt(x, z) || ctx.postAt?.(x, z, POST_RADIUS, Math.sin(dir), Math.cos(dir), player.position.y) || ctx.dropAt?.(player.position.x, player.position.z, x, z, player.position.y)) return true;
    for (const a of PROBES) if (ctx.blockedAt(x + Math.sin(dir + a) * RADIUS, z + Math.cos(dir + a) * RADIUS)) return true;
    return false;
  }

  function move(dt) {
    player.wall = 0;
    const dist = Math.abs(player.speed) * dt;
    if (!dist) return;
    const dir = player.heading + (player.speed < 0 ? Math.PI : 0);
    let bend = 0;
    if (blocked(dir, dist)) {
      // Follow the wall: take the smallest detour that is free, and turn the bike that way.
      const first = player.steer < 0 ? -1 : 1;
      for (const a of SLIDES) {
        if (!blocked(dir + a * first, dist)) { bend = a * first; break; }
        if (!blocked(dir - a * first, dist)) { bend = -a * first; break; }
      }
      if (!bend) { if (Math.abs(player.speed) > 1) player.bumps++; player.speed = 0; return; }
      player.wall = Math.abs(bend);
      player.heading += THREE.MathUtils.clamp(bend * 10, -WALL_TURN, WALL_TURN) * dt;
      player.speed *= 1 - Math.min(1, (1 - Math.cos(bend)) * dt * 8);
    }
    const d = dist * Math.cos(bend);
    player.position.x += Math.sin(dir + bend) * d;
    player.position.z += Math.cos(dir + bend) * d;
    player.distance += d;
  }

  /** Uphill slope along the heading. */
  function slope() {
    const { x, y, z } = player.position, dx = Math.sin(player.heading), dz = Math.cos(player.heading);
    return THREE.MathUtils.clamp((ctx.heightAt(x + dx, z + dz, y) - ctx.heightAt(x - dx, z - dz, y)) / 2, -0.25, 0.25);
  }

  function ride(dt, throttle, steerIn, boost) {
    let v = player.speed;
    const hill = slope();
    // Throttle sets the pace to hold, so half a push is half the speed. Hills change that pace.
    const pace = (boost ? BOOST_SPEED : MAX_SPEED) * throttle * THREE.MathUtils.clamp(1 - CLIMB * hill, 0.4, 1.35);
    if (throttle < 0) v = v > 0 ? Math.max(0, v - BRAKE * dt) : Math.max(-WALK_BACK, v - ACCEL * 0.5 * dt);
    else if (v < 0) v = Math.min(0, v + BRAKE * dt);
    else if (v < pace) v += Math.min(ACCEL, (pace - v) * EASE) * dt;
    else if (v < 0.3) v = 0; // a foot on the ground
    else v = Math.max(pace, 0, v - (ROLL + AIR * v * v + G * hill) * dt);
    player.speed = v;

    player.steer += (steerIn - player.steer) * (1 - Math.exp(-8 * dt));
    const turn = TURN_RATE * player.steer * (0.35 + 0.65 / (1 + Math.abs(v) * 0.15)) * (v < 0 ? -1 : 1);
    const most = GRIP / Math.max(1, Math.abs(v));
    const rate = THREE.MathUtils.clamp(turn * Math.min(1, Math.abs(v) / 1.5 + 0.4), -most, most);
    player.heading += rate * dt;
    lean = Math.atan((v * rate) / G) * 0.65;
    move(dt);
    // Kerbs and bridge ends lift the bike quickly, but not in one frame.
    const gap = ctx.heightAt(player.position.x, player.position.z, player.position.y) - player.position.y, rise = (2.5 + Math.abs(v) / 2) * dt;
    player.position.y += THREE.MathUtils.clamp(gap, -rise, rise);
  }

  ctx.onUpdate((dt) => {
    lensOnFoot(player.walking, dt);
    if (ctx.mode !== 'ride') {
      change = null;
      if (player.walking && ctx.mode === 'landing') walk.rest(dt); else chase.rest();
      return;
    }
    if (player.walking) { walk.update(dt); glide(dt); return; }
    const ap = player.autopilot;
    let throttle, steerIn, boost;
    if (ap) { throttle = ap.throttle ?? 0; steerIn = ap.steer ?? 0; boost = !!ap.boost; }
    else {
      throttle = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      steerIn = (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
      boost = keys.has('ShiftLeft') || keys.has('ShiftRight');
      if (keys.has('KeyR')) { player.spawnOnRoad(player.position.x, player.position.z, player.heading); keys.delete('KeyR'); }
    }
    player.throttle = throttle;
    for (let n = Math.ceil(dt / STEP), h = dt / n; n > 0; n--) ride(h, throttle, steerIn, boost);
    const p = player.position;

    // Model.
    model.position.copy(p);
    model.rotation.set(0, player.heading, 0);
    model.children[0].rotation.z = -lean;
    for (const w of model.userData.wheels) w.rotation.x += (player.speed * dt) / model.userData.wheelRadius;

    player.look.step(dt, player.speed);
    chase.update(dt, lean, BOOST_SPEED);
    model.userData.pose(dt, player, throttle);
    glide(dt);
  });

  return player;
}
