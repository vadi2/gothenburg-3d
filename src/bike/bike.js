// The player's bike: arcade physics, collision with buildings/water, chase camera.
// Input comes from the keyboard OR from ctx.player.autopilot (used by the robot rider tests).
import * as THREE from 'three';

const MAX_SPEED = 8.5;       // m/s (~30 km/h)
const BOOST_SPEED = 12.5;
const ACCEL = 4.5, BRAKE = 9, DRAG = 0.6;
const TURN_RATE = 1.9;       // rad/s at low speed
const RADIUS = 0.45;         // collision radius

export function createBike(ctx) {
  const keys = new Set();
  addEventListener('keydown', (e) => { keys.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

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
      camPos.copy(player.position).add(new THREE.Vector3(-Math.sin(heading) * 6, 3, -Math.cos(heading) * 6));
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
  };
  ctx.player = player;

  const camPos = new THREE.Vector3();
  const look = new THREE.Vector3();

  /** Room for the bike at x,z whichever way it points. */
  function clear(x, z) {
    const m = RADIUS * 2;
    return ![[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].some(([dx, dz]) => ctx.blockedAt(x + dx, z + dz));
  }

  function blocked(x, z) {
    if (ctx.blockedAt(x, z)) return true;
    const fx = Math.sin(player.heading) * RADIUS, fz = Math.cos(player.heading) * RADIUS;
    return !!(ctx.blockedAt(x + fx, z + fz) || ctx.blockedAt(x + fz, z - fx) || ctx.blockedAt(x - fz, z + fx));
  }

  ctx.onUpdate((dt) => {
    if (ctx.mode !== 'ride') return;
    const ap = player.autopilot;
    let throttle, steerIn, boost;
    if (ap) { throttle = ap.throttle ?? 0; steerIn = ap.steer ?? 0; boost = !!ap.boost; }
    else {
      throttle = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      steerIn = (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
      boost = keys.has('ShiftLeft') || keys.has('ShiftRight');
      if (keys.has('KeyR')) { player.spawnOnRoad(player.position.x, player.position.z); keys.delete('KeyR'); }
    }
    const top = boost ? BOOST_SPEED : MAX_SPEED;
    if (throttle > 0) player.speed = Math.min(top, player.speed + ACCEL * throttle * dt);
    else if (throttle < 0) player.speed = player.speed > 0 ? Math.max(0, player.speed - BRAKE * dt) : Math.max(-2, player.speed - ACCEL * 0.5 * dt);
    else player.speed -= Math.sign(player.speed) * Math.min(Math.abs(player.speed), DRAG * dt);
    if (player.speed > top) player.speed = Math.max(top, player.speed - BRAKE * dt);

    player.steer += (steerIn - player.steer) * Math.min(1, dt * 8);
    const turn = TURN_RATE * player.steer * (0.35 + 0.65 / (1 + Math.abs(player.speed) * 0.15)) * Math.sign(player.speed || 1);
    player.heading += turn * dt * Math.min(1, Math.abs(player.speed) / 1.5 + 0.2);

    const p = player.position;
    const dx = Math.sin(player.heading) * player.speed * dt, dz = Math.cos(player.heading) * player.speed * dt;
    if (!blocked(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; }
    else if (!blocked(p.x + dx, p.z)) { p.x += dx; player.speed *= 0.9; }
    else if (!blocked(p.x, p.z + dz)) { p.z += dz; player.speed *= 0.9; }
    else { if (Math.abs(player.speed) > 1) player.bumps++; player.speed = 0; }
    player.distance += Math.hypot(dx, dz);
    p.y = ctx.heightAt(p.x, p.z);

    // Model.
    model.position.copy(p);
    model.rotation.set(0, player.heading, 0);
    model.children[0].rotation.z = -player.steer * 0.25 * Math.min(1, Math.abs(player.speed) / 4); // lean
    for (const w of model.userData.wheels) w.rotation.x += (player.speed * dt) / 0.34;

    // Chase camera, pulled in if it would end up inside a building.
    const back = 5.5, up = 2.3;
    let d = back;
    for (; d > 1.5; d -= 0.5) if (!ctx.blockedAt(p.x - Math.sin(player.heading) * d, p.z - Math.cos(player.heading) * d)) break;
    const want = new THREE.Vector3(p.x - Math.sin(player.heading) * d, p.y + up, p.z - Math.cos(player.heading) * d);
    camPos.lerp(want, Math.min(1, dt * 5));
    ctx.camera.position.copy(camPos);
    look.set(p.x + Math.sin(player.heading) * 4, p.y + 1.2, p.z + Math.cos(player.heading) * 4);
    ctx.camera.lookAt(look);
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
