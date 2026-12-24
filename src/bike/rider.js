// What the player looks like: a city bike and a rider who pedals, steers, leans into a sprint and puts a foot down.
// Looks only, no physics. Metres; forward is +z, up is +y, the rider's left is +x.
import * as THREE from 'three';
import { createLights } from './lights.js';
import { createDisplay } from './display.js';
import { ARM, CHAIN, CRANK, FRONT, GRIP, HEADLAMP, R, RAKE, REAR, STEER, TAILLAMP, alongGrip, brakeLever, chainRound, chainRun, crankset, frame, pedal, steering, wheel } from './electric-bike.js';
import { BONES, CHEST, FORE, HIP, NECK, PELVIS, SHIN, SHOULDER, THIGH, UPPER, WAIST, WRIST, body, hand, head, lids, limbBone, tail } from './rider-body.js';
import { STREET, surface } from './ground.js';
import { bikeMaterials, weather } from './materials.js';
import { photoRider } from './photo-rider.js';
import { Kit } from './shapes.js';
import { WEAR, wear } from './wear.js';
import { overLamplight } from '../core/over-lamplight.js';
import { simplifyShadows } from '../core/shadow-shape.js';

const METRES_PER_TURN = 6;                            // of the cranks: 85 rpm at full speed

/** Measures of the built rider, metres: the shoulder and the base of the head as seen from the waist, the hip from the pelvis. */
const BUILT = { upper: UPPER, fore: FORE, thigh: THIGH, shin: SHIN, hip: [HIP, 0, 0], shoulder: [SHOULDER[0], SHOULDER[1] - WAIST, SHOULDER[2]], head: [0, NECK - WAIST, 0], ankle: 0.101 };
const FOOT = [0.27, -0.05];                             // m left of and ahead of the middle of the bike: where the foot stands
const SOLE = [[0, 0], [0, 0.18], [0, -0.08], [0.05, 0.05], [-0.05, 0.05]]; // m from the ankle to the left and ahead: the middle, toe, heel and both sides
const ASIDE = [[0, 0], [0, -0.12], [0, 0.1], [0.08, 0], [-0.06, 0], [0.08, -0.12], [0, -0.24], [0, 0.2]]; // where else to put it, if it would stand half on a kerb
const READY = Math.PI - 0.6;                           // of the cranks: the right pedal 34 degrees above level, ahead
const RIM = [[0, 0], [0.2, -0.065], [0.3, -0.18]];    // m ahead of the hub, and how much higher the wheel's rim is there

/** Returns a group whose first child is what leans in corners. userData: wheels (spun by the caller), pose(dt, player, throttle). */
export function buildRider(ctx) {
  const materials = bikeMaterials(ctx.quality, ctx.materials);
  for (const m of Object.values(materials)) m.userData.town = 0.75;
  const g = new THREE.Group(), lean = new THREE.Group();
  g.add(lean);
  const place = (mesh, parent) => { mesh.castShadow = true; parent.add(mesh); return mesh; };
  const add = (kit, parent = lean, dirt = null) => { const [geo, mats] = kit.build(materials); if (dirt) wear(geo, dirt); return place(new THREE.Mesh(geo, mats), parent); };

  add(frame(), lean, WEAR.bike);
  const rear = add(wheel(false), lean, WEAR.wheel);
  rear.position.set(...REAR);
  const tilt = new THREE.Group(), fork = new THREE.Group();
  tilt.position.set(...STEER); tilt.rotation.x = -RAKE;
  lean.add(tilt); tilt.add(fork);
  // Modelled in the bike's upright space; in the fork's own space the steering axis is vertical.
  const toFork = (p) => new THREE.Vector3(...p).sub(new THREE.Vector3(...STEER)).applyAxisAngle(new THREE.Vector3(1, 0, 0), RAKE);
  // The hands apart from the bars: a photographed rider takes over from the built one, with hands of her own.
  const bars = steering(), fists = new Kit();
  for (const s of [1, -1]) { // modelled along z, then turned with the grip; the colours still go by the place before that
    const turn = alongGrip(s), back = turn.clone().invert(), p = new THREE.Vector3();
    hand({ add: (name, geometry, paint) => fists.add(name, geometry.applyMatrix4(turn), typeof paint === 'function' ? (x, y, z) => paint(...p.set(x, y, z).applyMatrix4(back)) : paint) }, s, GRIP);
  }
  const onFork = (kit) => { const mesh = add(kit, fork, WEAR.bike); mesh.geometry.translate(0, -STEER[1], -STEER[2]).rotateX(RAKE); return mesh; };
  onFork(bars);
  const hands = onFork(fists);
  const brake = brakeLever(), lever = onFork(brake.kit); // on its own: it turns when the rider brakes
  brake.axis.applyAxisAngle(new THREE.Vector3(1, 0, 0), RAKE);
  lever.position.copy(toFork(brake.pivot.toArray())); lever.geometry.translate(...lever.position.clone().negate());
  const front = add(wheel(true), fork, WEAR.wheel), display = createDisplay();
  front.position.copy(toFork(FRONT));
  display.mesh.geometry.translate(0, -STEER[1], -STEER[2]).rotateX(RAKE);
  fork.add(display.mesh);
  const cranks = add(crankset(), lean, WEAR.crank);
  cranks.position.set(...CRANK);
  const run = chainRun(), round = chainRound(), chain = [run.kit, round.kit].map((kit) => { const mesh = add(kit); mesh.castShadow = false; return mesh; });
  chain[1].position.set(...REAR);

  // The body is one skin over bones that pose() places directly.
  const [skinGeo, skinMat] = body().build(materials);
  wear(skinGeo, WEAR.body);
  const skin = place(new THREE.SkinnedMesh(skinGeo, skinMat), lean);
  const bones = BONES.map(() => { const b = new THREE.Bone(); lean.add(b); return b; });
  skin.bind(new THREE.Skeleton(bones, BONES.map((p) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]))), new THREE.Matrix4());
  skin.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.6); // room for every pose; computed bounds would be those of the rest pose
  const pelvis = bones[PELVIS], chest = bones[CHEST], skull = new THREE.Group(), face = add(head(), skull), hair = add(tail(), face);
  lean.add(skull);
  hair.position.set(0, 0.098, -0.099);
  const blink = add(lids(), face);
  blink.castShadow = false;
  const sides = [1, -1].map((s) => {
    const [upper, fore, thigh, shin, shoe] = [0, 1, 2, 3, 4].map((k) => bones[limbBone(s, k)]);
    return { s, upper, fore, thigh, shin, shoe, pedal: add(pedal(s), lean, WEAR.pedal), wrist: toFork(new THREE.Vector3(...WRIST(s, GRIP)).applyMatrix4(alongGrip(s))) };
  });

  const v = () => new THREE.Vector3();
  const hip = v(), hipAt = v(), shoulder = v(), wrist = v(), ankle = v(), ground = v(), pole = v(), joint = v(), axis = v(), DOWN = new THREE.Vector3(0, -1, 0);

  /** Hang a limb part from a so that it points at b. */
  const aim = (mesh, a, b) => { mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(DOWN, axis.copy(b).sub(a).normalize()); };
  /** Two-part limb from a to b; the joint bends towards pole. */
  function reach(first, second, a, b, l1, l2) {
    axis.copy(b).sub(a);
    const d = Math.min(axis.length(), (l1 + l2) * 0.999);
    axis.normalize();
    const along = (d * d + l1 * l1 - l2 * l2) / (2 * d);
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    joint.copy(a).addScaledVector(axis, along).addScaledVector(pole, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
    aim(first, a, joint);
    aim(second, joint, b);
  }

  /** Rain and wind on everything that uses the bike materials, the share bikes too. */
  function outdoors(dt, speed) {
    const { wet, wetSky, wind, windTime } = weather, sky = ctx.sky;
    wind.value += (THREE.MathUtils.clamp((Math.abs(speed) - 1) / 9, 0, 1) - wind.value) * (1 - Math.exp(-2.5 * dt));
    windTime.value = (windTime.value + dt * (6 + 14 * wind.value)) % 6283.1853; // whole turns for every rate in the shader
    if (!sky) return;
    if (dry === null) wet.value = sky.rain; // rains from the start
    dry = !sky.rain;
    wet.value = THREE.MathUtils.clamp(wet.value + dt * (dry ? -1 / 30 : 1 / 12), 0, 1);
    if (wet.value) wetSky.value.setFromVector3(sky.uniforms.horizon.value).convertSRGBToLinear();
  }

  // Small signs of life: blinking, looking around (more when standing still) and breathing.
  let dry = null, seed = 7, blinkIn = 2, glanceIn = 1.5, breath = 0, effort = 0, yaw = 0, nod = 0, yawTo = 0, nodTo = 0;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function live(dt, ease) {
    if ((glanceIn -= dt) < 0) {
      const ahead = chance() < 0.45, wide = 0.12 + 0.4 * stand;
      yawTo = ahead ? 0 : (chance() * 2 - 1) * wide;
      nodTo = ahead ? 0 : (chance() - 0.35) * 0.16;
      glanceIn = 1.2 + chance() * 3.5;
      if (Math.abs(yawTo - yaw) > 0.2) blinkIn = Math.min(blinkIn, 0.05); // people blink when they turn their head
    }
    yaw += (yawTo - yaw) * ease(6);
    nod += (nodTo - nod) * ease(6);
    if ((blinkIn -= dt) < -0.13) blinkIn = 1.8 + chance() * 4;
    blink.visible = blinkIn < 0;
    photo?.blink(blinkIn < 0 ? 1 : 0);
    effort += (sprint - effort) * ease(sprint > effort ? 0.4 : 0.12); // out of breath for a while after a sprint
    breath += dt * (1.6 + 2.6 * effort);
    const full = Math.sin(breath) * (0.006 + 0.008 * effort);
    chest.scale.set(1 + full * 0.5, 1 + full * 0.35, 1 + full);
  }

  // How the body is built. The photographed rider has other measures than the built one.
  let photo = null, size = BUILT;
  ctx.later('rider', async (tools) => {
    const named = { pelvis, chest, head: skull };
    for (const { s, ...m } of sides) for (const k of ['upper', 'fore', 'thigh', 'shin', 'foot']) named[k + (s > 0 ? 'L' : 'R')] = k === 'foot' ? m.shoe : m[k];
    const made = await photoRider(tools, ctx.quality, { lean, fork, rake: RAKE, bones: named, materials });
    for (const side of sides) side.wrist = made.size.wrists[side.s];
    size = made.size; photo = made;
    skin.visible = face.visible = hands.visible = false;
  }, { standard: true });

  let lights = null;
  const headlamp = toFork(HEADLAMP).toArray(), standAt = g.userData.standAt = [...FOOT]; // sky-contact.js draws the shade of that foot there
  let turn = 0, stand = 1, sprint = 0, steer = 0, stride = 0, hill = 0, step = 0, stepTo = 0, roll = 0, aside = ASIDE[0], footL = FOOT[0], footA = FOOT[1], braking = 0, lift = STREET, frontY = STREET, rearY = STREET, frontTo = STREET, rearTo = STREET, liftX = Infinity, liftZ = 0, liftH = 0, looked = 0, flow = 0;
  function pose(dt, player, throttle) {
    const speed = player.speed, ease = (rate) => 1 - Math.exp(-rate * dt);
    stand += ((speed < 0.4 && throttle <= 0 ? 1 : 0) - stand) * ease(7);
    sprint += (THREE.MathUtils.clamp((speed - 8.5) / 3, 0, 1) - sprint) * ease(4);
    // The faster, the less the bars turn for the same corner.
    steer += ((player.steer * 0.5) / (1 + Math.abs(speed) * 0.35) - steer) * ease(12);
    if (throttle > 0 && speed > 0) turn += (speed * dt * 2 * Math.PI) / METRES_PER_TURN;
    else { // coasting: pedals level; at a stop the right one ahead and a little up, ready to push off
      const rest = stand > 0.5 ? Math.round((turn - READY) / (2 * Math.PI)) * 2 * Math.PI + READY : Math.round(turn / Math.PI) * Math.PI;
      turn += THREE.MathUtils.clamp((rest - turn) * ease(4), -5 * dt, 5 * dt); // rad: feet do not whirl round
    }
    stride += speed * dt;
    braking += ((throttle < 0 && speed > 0.2 ? 1 : 0) - braking) * ease(throttle < 0 ? 16 : 9); // the hand is quicker on the lever than off it
    photo?.brake(braking);
    lever.quaternion.setFromAxisAngle(brake.axis, brake.pull * braking);
    outdoors(dt, speed);
    live(dt, ease);
    cranks.rotation.x = turn;
    g.userData.stand = stand; // sky-contact.js shades the ground under that foot
    // Two links along and back again, which looks like a chain that runs on.
    const slid = ((turn * CHAIN.perTurn) % CHAIN.repeat) - CHAIN.repeat / 2;
    chain[0].position.copy(run.along).multiplyScalar(slid);
    chain[1].rotation.x = slid / round.radius;
    fork.rotation.y = steer;
    display.show(speed);
    fork.updateMatrix(); tilt.updateMatrix();

    // Wheels on the surface that is drawn, which lies a little above the height the physics uses.
    const p = player.position;
    if (p) {
      const s = Math.sin(player.heading), c = Math.cos(player.heading), jump = Math.hypot(p.x - liftX, p.z - liftZ);
      // The bike follows the slope of the land already (terrain.js). Each wheel rests on what lies on top of it, and starts to climb a kerb when its rim touches it.
      // Standing still, it looks again now and then: the pavement around a new place takes a moment to be laid.
      if ((looked += dt) > 0.5 || jump > 0.07 || Math.abs(player.heading - liftH) > 0.1) {
        looked = 0; liftX = p.x; liftZ = p.z; liftH = player.heading;
        const way = speed < 0 ? -1 : 1;
        const floor = (at) => {
          let y = -Infinity;
          for (const [ahead, rim] of RIM) {
            const x = p.x + s * (at + ahead * way), z = p.z + c * (at + ahead * way);
            y = Math.max(y, surface(ctx, x, p.y, z, true) + rim);
          }
          return y;
        };
        frontTo = floor(FRONT[2]); rearTo = floor(REAR[2]);
        if (stand > 0.01 || speed < 1.5) { // the ground under the foot: a kerb, or a street that falls to one side
          const at = (l, a) => [p.x + c * l + s * a, p.z - s * l + c * a], over = (l, a) => { const [x, z] = at(l, a); return surface(ctx, x, p.y, z, true); };
          const level = ([l, a]) => { const all = SOLE.map(([sl, sa]) => over(FOOT[0] + l + sl, FOOT[1] + a + sa)); return Math.max(...all) - Math.min(...all) < 0.05; };
          aside = ASIDE.find(level) ?? ASIDE[0];
          const l = FOOT[0] + aside[0], a = FOOT[1] + aside[1], [x, z] = at(l, a), high = (d) => ctx.heightAt(x + c * d, z - s * d, p.y);
          stepTo = high(0) + over(l, a) - p.y - a * Math.tan(g.userData.slope ?? 0);
          roll = Math.atan((high(0.1) - high(-0.1)) / 0.2);
        }
        if (jump > 3) { frontY = frontTo; rearY = rearTo; step = stepTo; footL = FOOT[0] + aside[0]; footA = FOOT[1] + aside[1]; } // landed somewhere else
      }
      frontY += (frontTo - frontY) * ease(28); rearY += (rearTo - rearY) * ease(28); step += (stepTo - step) * ease(14);
      footL += (FOOT[0] + aside[0] - footL) * ease(14); footA += (FOOT[1] + aside[1] - footA) * ease(14);
      standAt[0] = footL; standAt[1] = footA;
      const pitch = THREE.MathUtils.clamp((frontY - rearY) / (FRONT[2] - REAR[2]), -0.4, 0.4);
      lift = rearY - pitch * REAR[2];
      lean.position.y = lift;
      lean.rotation.x = -Math.atan(pitch);
    }

    if (!lights && ctx.sky?.night > 0.05) lights = createLights(ctx, g, { front: fork, frontAt: headlamp, rear: lean, rearAt: TAILLAMP });
    lights?.(player.heading + steer, lift);

    // Uphill the rider leans into the hill, downhill sits up; with the bike in a corner the head stays nearly level.
    hill += (THREE.MathUtils.clamp((g.userData.slope ?? 0) - lean.rotation.x, -0.45, 0.4) * (1 - stand) - hill) * ease(5);
    const bob = Math.sin(turn * 2) * 0.006 * (1 - stand);
    hip.set(0, 1.0 - 0.11 * stand + bob, -0.27 + 0.14 * stand);
    const bend = Math.min(0.2 + 0.32 * sprint - 0.08 * stand + 0.75 * Math.max(hill, -0.15), 0.6);
    // The back curves: the pelvis tips less than the chest.
    pelvis.position.copy(hip);
    pelvis.rotation.set(bend * 0.6, 0, Math.sin(turn) * 0.035 * (1 - stand));
    pelvis.updateMatrix();
    chest.position.set(0, WAIST, 0).applyMatrix4(pelvis.matrix);
    chest.rotation.set(bend * 1.25, steer * 0.3, -Math.sin(turn) * 0.015 * (1 - stand));
    chest.updateMatrix();
    skull.position.set(...size.head).applyMatrix4(chest.matrix);
    skull.rotation.set(0.05 + sprint * 0.08 + hill * (hill > 0 ? 0.5 : 0.8) + nod, steer * 0.9 + player.steer * 0.25 + yaw, -0.6 * lean.rotation.z);
    // The tail of hair streams back with speed and swings with the pedalling.
    flow += (THREE.MathUtils.clamp(speed / 14, 0, 1) - flow) * ease(3);
    hair.rotation.set(flow * 0.75 + bend * 0.3 + Math.sin(turn * 2 + 1) * 0.05 * flow, 0, Math.sin(turn) * 0.1 * (1 - stand) + player.steer * 0.12);

    for (const { s, pedal: tread, wrist: grip, ...m } of sides) {
      shoulder.set(s * size.shoulder[0], size.shoulder[1], size.shoulder[2]).applyMatrix4(chest.matrix);
      wrist.copy(grip).applyMatrix4(fork.matrix).applyMatrix4(tilt.matrix);
      pole.set(s * 0.7, -1, -0.3);
      reach(m.upper, m.fore, shoulder, wrist, size.upper, size.fore);

      // Pedal under the ball of the foot; the heel lifts on the way up.
      const a = turn + (s > 0 ? 0 : Math.PI);
      let pitch = 0.12 - 0.22 * Math.sin(a) - (s < 0 ? 0.18 * stand : 0); // at a stop the right foot rests nearly flat
      tread.position.set(s * 0.071, CRANK[1] - Math.sin(a) * ARM, CRANK[2] + Math.cos(a) * ARM);
      tread.rotation.x = s > 0 ? pitch * (1 - stand) : pitch;
      ankle.set(s * 0.132, CRANK[1] - Math.sin(a) * ARM + size.ankle + pitch * 0.1, CRANK[2] + Math.cos(a) * ARM - 0.1);
      if (s > 0) { // stopped or pushing backwards: left foot on the ground
        const walk = speed < -0.05 ? stride * 5 : 0;
        ground.set(footL, 0.085 + THREE.MathUtils.clamp(step - lift, -0.12, 0.2) + Math.max(0, Math.cos(walk)) * (walk ? 0.05 : 0), footA + Math.sin(walk) * 0.12);
        ankle.lerp(ground, stand);
        pitch = pitch * (1 - stand) - lean.rotation.x * stand;
      }
      hipAt.set(s * size.hip[0], size.hip[1], size.hip[2]).applyMatrix4(pelvis.matrix);
      pole.set(s * 0.12, 0.2, 1);
      reach(m.thigh, m.shin, hipAt, ankle, size.thigh, size.shin);
      m.shoe.position.copy(ankle);
      m.shoe.rotation.set(pitch, s * 0.08, s > 0 ? roll * stand : 0);
    }
  }

  overLamplight(g);
  simplifyShadows(g, 0.015); // a shadow map pixel around the rider is 3 to 5 cm wide
  g.userData.wheels = [rear, front];
  g.userData.wheelRadius = R;
  g.userData.foot = sides[0].shoe; // the one that stands on the ground; its sole is 8.5 cm below the ankle
  g.userData.pose = pose;
  pose(1, { speed: 0, steer: 0 }, 0);
  return g;
}
