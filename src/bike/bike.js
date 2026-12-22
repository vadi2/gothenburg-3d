// The player's bike: arcade physics, collision with buildings/water, chase camera.
// Input comes from the keyboard OR from ctx.player.autopilot (used by the robot rider tests).
import * as THREE from 'three';
import { keys } from '../core/keys.js';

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
const POST_RADIUS = 0.3;     // the same against tree trunks: a near miss is a miss
const STEP = 1 / 60;         // longest physics step; slower frames are split up
const PROBES = [0, 0.6, -0.6, 1.2, -1.2]; // where the front half of the bike's circle is tested, from its direction of travel
const SLIDES = [0.15, 0.3, 0.45, 0.6, 0.8, 1, 1.2, 1.4]; // rad a blocked move may be bent to follow a wall

const CAM = { back: 5.5, up: 2.3, near: 1.2, room: 0.5, fov: 60, fovFast: 9 };

export function createBike(ctx) {
  const model = buildModel();
  model.visible = false;
  ctx.scene.add(model);

  const player = {
    position: new THREE.Vector3(),
    heading: 0,          // forward = (sin h, 0, cos h)
    speed: 0,
    steer: 0,
    bumps: 0,            // collisions since spawn (tests read this)
    distance: 0,         // metres ridden
    model,
    /** Set to {throttle: -1..1, steer: -1..1, boost: bool} to drive without a keyboard. */
    autopilot: null,
    /** Place the bike at world x,z facing heading (radians). */
    spawn(x, z, heading = 0) {
      player.position.set(x, ctx.heightAt(x, z), z);
      player.heading = heading; player.speed = 0; player.bumps = 0; player.distance = 0;
      model.visible = true;
      cam.yaw = cam.aim = heading; cam.y = player.position.y; cam.back = freeBack(heading, CAM.back); cam.backV = 0; lean = 0;
    },
    /** Snap to the nearest rideable road near x,z. */
    spawnOnRoad(x, z) {
      const rideable = (s) => !['motorway', 'trunk', 'steps'].includes(s.cls) && s.level === 0;
      let r = ctx.nearestRoad(x, z, 400, rideable);
      // Some streets run through a building or water (passages, piers): the bike would be stuck there for good.
      // Look for the nearest clear street point in growing circles; keep the first answer if there is none.
      for (let d = 6; r && !clear(r.x, r.z) && d < 250; d *= 1.5) {
        let best = null, bd = Infinity;
        for (let a = 0; a < 12; a++) {
          const q = ctx.nearestRoad(x + Math.sin(a * Math.PI / 6) * d, z + Math.cos(a * Math.PI / 6) * d, 60, rideable);
          const qd = q ? Math.hypot(q.x - x, q.z - z) : Infinity;
          if (qd < bd && clear(q.x, q.z)) { best = q; bd = qd; }
        }
        if (best) r = best;
      }
      if (r) player.spawn(r.x, r.z, r.dir); else player.spawn(x, z, 0);
      return !!r;
    },
    /** Write where the chase camera sits and what it looks at (main.js ends the landing here). */
    chaseView(eye, target) {
      const p = player.position;
      const x = p.x - Math.sin(cam.yaw) * cam.back, z = p.z - Math.cos(cam.yaw) * cam.back;
      const up = CAM.up + Math.max(0, CAM.back - cam.back) * 0.25; // squeezed in: look over the rider's shoulder
      eye.set(x, Math.max(cam.y + up, ctx.heightAt(x, z, p.y) + 1), z);
      target.set(p.x + Math.sin(cam.aim) * 4, cam.y + 1.2, p.z + Math.cos(cam.aim) * 4);
    },
  };
  ctx.player = player;

  const cam = { yaw: 0, aim: 0, y: 0, back: CAM.back, backV: 0 };
  const look = new THREE.Vector3();
  let lean = 0;        // radians into the corner

  /** Room for the bike at x,z whichever way it points. */
  function clear(x, z) {
    const m = RADIUS * 2;
    return ![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].some(([dx, dz]) => ctx.blockedAt(x + dx, z + dz));
  }

  /** How far behind the rider the camera can go before a wall gets in between. Water does not block the view. */
  function freeBack(yaw, want) {
    const { x, z } = player.position, sx = -Math.sin(yaw), sz = -Math.cos(yaw);
    for (let d = CAM.near; d < want + CAM.room; d += 0.5) {
      const c = ctx.blockedAt(x + sx * d, z + sz * d);
      if (c && c.kind !== 'water') return Math.max(CAM.near, d - CAM.room);
    }
    return want;
  }

  function moveCamera(dt) {
    const p = player.position, h = player.heading, v = Math.abs(player.speed), ease = (rate) => 1 - Math.exp(-rate * dt);
    const behind = (yaw) => Math.atan2(Math.sin(h - yaw), Math.cos(h - yaw));
    cam.yaw += behind(cam.yaw) * ease(4);  // where the camera stands...
    cam.aim += behind(cam.aim) * ease(10); // ...and, sooner, where it looks
    cam.y += (p.y - cam.y) * ease(10); // kerbs and steps
    const free = freeBack(cam.yaw, CAM.back + v * 0.12);
    // Critically damped spring: starts and stops softly. Quickly out of a wall, gently back.
    const w = free < cam.back ? 9 : 3, gap = cam.back - free, k = (cam.backV + w * gap) * dt, e = Math.exp(-w * dt);
    cam.backV = (cam.backV - w * k) * e;
    cam.back = Math.max(CAM.near, free + (gap + k) * e);
    player.chaseView(ctx.camera.position, look);
    ctx.camera.lookAt(look);
    setFov(ctx.camera.fov + (CAM.fov + CAM.fovFast * Math.min(1, v / BOOST_SPEED) ** 2 - ctx.camera.fov) * ease(3));
  }
  function setFov(fov) {
    if (Math.abs(ctx.camera.fov - fov) < 0.01) return;
    ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix();
  }

  /** Would a step from the bike's position in direction dir hit something? Moving along or away from a wall is always free. */
  function blocked(dir, dist) {
    const x = player.position.x + Math.sin(dir) * dist, z = player.position.z + Math.cos(dir) * dist;
    if (ctx.blockedAt(x, z) || ctx.postAt?.(x, z, POST_RADIUS, Math.sin(dir), Math.cos(dir))) return true;
    for (const a of PROBES) if (ctx.blockedAt(x + Math.sin(dir + a) * RADIUS, z + Math.cos(dir + a) * RADIUS)) return true;
    return false;
  }

  function move(dt) {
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
    player.position.y = ctx.heightAt(player.position.x, player.position.z, player.position.y);
  }

  ctx.onUpdate((dt) => {
    if (ctx.mode !== 'ride') { setFov(CAM.fov); return; }
    const ap = player.autopilot;
    let throttle, steerIn, boost;
    if (ap) { throttle = ap.throttle ?? 0; steerIn = ap.steer ?? 0; boost = !!ap.boost; }
    else {
      throttle = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      steerIn = (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
      boost = keys.has('ShiftLeft') || keys.has('ShiftRight');
      if (keys.has('KeyR')) { player.spawnOnRoad(player.position.x, player.position.z); keys.delete('KeyR'); }
    }
    for (let n = Math.ceil(dt / STEP), h = dt / n; n > 0; n--) ride(h, throttle, steerIn, boost);
    const p = player.position;

    // Model.
    model.position.copy(p);
    model.rotation.set(0, player.heading, 0);
    model.children[0].rotation.z = -lean;
    for (const w of model.userData.wheels) w.rotation.x += (player.speed * dt) / 0.34;

    moveCamera(dt);
  });

  return player;
}

function buildModel() {
  const g = new THREE.Group();
  const lean = new THREE.Group();
  g.add(lean);
  const metal = new THREE.MeshLambertMaterial({ color: '#c23b2e' });
  const black = new THREE.MeshLambertMaterial({ color: '#1d1d1f' });
  const wheels = [];
  for (const z of [-0.55, 0.55]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 20), black);
    w.rotation.y = Math.PI / 2;
    const holder = new THREE.Group();
    holder.position.set(0, 0.34, z);
    holder.add(w);
    // Rotate the holder around x for rolling (torus lies in the yz plane after rotation.y).
    lean.add(holder);
    wheels.push(holder);
  }
  const bar = (len, x, y, z, rx) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 5), metal); m.position.set(x, y, z); m.rotation.x = rx; lean.add(m); };
  bar(1.0, 0, 0.62, 0, Math.PI / 2);
  bar(0.55, 0, 0.55, -0.32, 0.5);
  bar(0.55, 0, 0.55, 0.38, -0.35);
  // Rider.
  const shirt = new THREE.MeshLambertMaterial({ color: '#2b5d8a' });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.5, 4, 8), shirt);
  body.position.set(0, 1.25, -0.05); body.rotation.x = 0.35; lean.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshLambertMaterial({ color: '#e0b08f' }));
  head.position.set(0, 1.68, 0.12); lean.add(head);
  const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.55, 4, 6), new THREE.MeshLambertMaterial({ color: '#2a2a33' }));
  legs.position.set(0, 0.78, -0.05); legs.rotation.x = -0.2; lean.add(legs);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData.wheels = wheels;
  return g;
}
