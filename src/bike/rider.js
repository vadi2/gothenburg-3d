// What the player looks like: a city bike and a rider who pedals, steers, leans into a sprint and puts a foot down.
// Looks only, no physics. Metres; forward is +z, up is +y, the rider's left is +x.
import * as THREE from 'three';
import { distSqToSegment } from '../core/geo.js';
import { createLights } from './lights.js';

const R = 0.34;                                       // wheel radius
const REAR = [0, R, -0.52], FRONT = [0, R, 0.55], CRANK = [0, 0.3, -0.06];
const RAKE = Math.atan2(0.19, 0.58);                  // backwards tilt of the steering axis
const ARM = 0.17;                                     // crank length
const METRES_PER_TURN = 6;                            // of the cranks: 85 rpm at full speed
const THIGH = 0.44, SHIN = 0.43, UPPER = 0.28, FORE = 0.27;
const C = {
  frame: '#b8322a', dark: '#1d1e22', steel: '#a9adb3', wicker: '#a07c50', leather: '#6b4128', light: '#fff4d0', tail: '#ff2a1c',
  coat: '#e0a51b', hood: '#b98310', reflex: '#e8ecee', jeans: '#2b3a55', shoe: '#e9e6df', sole: '#5d4a3b', skin: '#dba685', hair: '#5a3822', helmet: '#e9ebec', pack: '#28505a',
};

// How far above ctx.heightAt the ground is drawn: roads.js for streets and paths, street-details.js for pavements, terrain.js for the rest.
const STREET = 0.14, CYCLE = 0.08, PATH = 0.1, PAVEMENT = 0.22, PAVEMENT_REACH = 2.1, OPEN = -0.1;
const LAND_BRIDGE = 0.25;                             // extra for bridges over land, also from roads.js
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);
const KERBED = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified']);

function surface(ctx, x, y, z) {
  let street = -1, path = -1, pavement = false;
  // The filter hook visits every road around; the topmost one that covers this spot counts.
  ctx.nearestRoad(x, z, 12, (s) => {
    const p = s.xz;
    let d = Infinity;
    for (let i = 0; i < p.length - 2; i += 2) d = Math.min(d, distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]));
    const over = Math.sqrt(d) - s.width / 2, up = s.bridge ? LAND_BRIDGE : 0;
    if (PATHS.has(s.cls)) { if (over < 0) path = Math.max(path, PATH + up); }
    else if (over < 0) street = Math.max(street, (s.cls === 'cycleway' && !up ? CYCLE : STREET) + up);
    else if (over < PAVEMENT_REACH && KERBED.has(s.cls)) pavement = true;
    return false;
  });
  if (ctx.bridges?.deckAt(x, z, y)) return street > 0 ? STREET : PATH; // over water: heightAt is the deck itself
  if (street > 0) return Math.max(street, path);
  return pavement ? Math.max(PAVEMENT, path) : path > 0 ? path : OPEN;
}

/** Returns a group whose first child is what leans in corners. userData: wheels (spun by the caller), pose(dt, player, throttle). */
export function buildRider(ctx) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const g = new THREE.Group(), lean = new THREE.Group();
  g.add(lean);
  const add = (geometry, parent = lean) => {
    const m = new THREE.Mesh(geometry, material);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  add(frame());
  const wheelGeo = wheel();
  const rear = add(wheelGeo);
  rear.position.set(...REAR);
  const tilt = new THREE.Group(), fork = new THREE.Group();
  tilt.position.set(...FRONT); tilt.rotation.x = -RAKE;
  lean.add(tilt); tilt.add(fork);
  add(steering().translate(0, -FRONT[1], -FRONT[2]).rotateX(RAKE), fork);
  const front = add(wheelGeo, fork);
  const cranks = add(crankset());
  cranks.position.set(...CRANK);

  const torso = add(coat()), head = add(headAndHelmet());
  const upper = limb(UPPER, 0.057, 0.048, C.coat), fore = merge([tube([0, 0, 0], [0, -FORE, 0], 0.052, 0.042, C.coat), ball(0.045, [0, -FORE - 0.02, 0], C.skin)]);
  const thigh = limb(THIGH, 0.088, 0.062, C.jeans), shin = limb(SHIN, 0.062, 0.045, C.jeans), shoe = shoes();
  const sides = [1, -1].map((s) => ({ s, upper: add(upper), fore: add(fore), thigh: add(thigh), shin: add(shin), shoe: add(shoe) }));

  const v = () => new THREE.Vector3();
  const hip = v(), hipAt = v(), neck = v(), shoulder = v(), hand = v(), ankle = v(), ground = v(), pole = v(), joint = v(), axis = v(), DOWN = new THREE.Vector3(0, -1, 0);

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

  let lights = null;
  const headlamp = new THREE.Vector3(0, 0.72 - FRONT[1], 0.63 - FRONT[2]).applyAxisAngle(new THREE.Vector3(1, 0, 0), RAKE).toArray();
  let turn = 0, stand = 1, sprint = 0, steer = 0, stride = 0, lift = STREET, liftTo = STREET, liftX = Infinity, liftZ = 0;
  function pose(dt, player, throttle) {
    const speed = player.speed, ease = (rate) => 1 - Math.exp(-rate * dt);
    stand += ((speed < 0.4 && throttle <= 0 ? 1 : 0) - stand) * ease(7);
    sprint += (THREE.MathUtils.clamp((speed - 8.5) / 3, 0, 1) - sprint) * ease(4);
    // The faster, the less the bars turn for the same corner.
    steer += ((player.steer * 0.5) / (1 + Math.abs(speed) * 0.35) - steer) * ease(12);
    if (throttle > 0 && speed > 0) turn += (speed * dt * 2 * Math.PI) / METRES_PER_TURN;
    else turn += (Math.round(turn / Math.PI) * Math.PI - turn) * ease(4); // coasting: pedals level
    stride += speed * dt;
    cranks.rotation.x = turn;
    fork.rotation.y = steer;
    fork.updateMatrix(); tilt.updateMatrix();

    // Wheels on the surface that is drawn, which lies a little above the height the physics uses.
    const p = player.position;
    if (p && Math.hypot(p.x - liftX, p.z - liftZ) > 0.15) { liftX = p.x; liftZ = p.z; liftTo = surface(ctx, p.x, p.y, p.z); }
    lift += (liftTo - lift) * ease(14);
    lean.position.y = lift;

    if (!lights && ctx.sky?.night > 0.05) lights = createLights(ctx, g, { front: fork, frontAt: headlamp, rear: lean, rearAt: [0, 0.71, -0.765] });
    lights?.(player.heading + steer, lift);

    const bob = Math.sin(turn * 2) * 0.006 * (1 - stand);
    hip.set(0, 1.0 - 0.11 * stand + bob, -0.27 + 0.14 * stand);
    const bend = 0.2 + 0.32 * sprint - 0.08 * stand;
    torso.position.copy(hip);
    torso.rotation.set(bend, steer * 0.3, Math.sin(turn) * 0.025 * (1 - stand));
    torso.updateMatrix();
    neck.set(0, 0.55, 0).applyMatrix4(torso.matrix);
    head.position.copy(neck);
    head.rotation.set(0.05 + sprint * 0.08, steer * 0.9 + player.steer * 0.25, 0);

    for (const { s, ...m } of sides) {
      shoulder.set(s * 0.185, 0.46, 0).applyMatrix4(torso.matrix);
      hand.copy(GRIP).setX(s * GRIP.x).applyMatrix4(fork.matrix).applyMatrix4(tilt.matrix);
      pole.set(s * 0.7, -1, -0.3);
      reach(m.upper, m.fore, shoulder, hand, UPPER, FORE);

      // Pedal under the ball of the foot; the heel lifts on the way up.
      const a = turn + (s > 0 ? 0 : Math.PI);
      let pitch = 0.12 - 0.22 * Math.sin(a);
      ankle.set(s * 0.115, CRANK[1] - Math.sin(a) * ARM + 0.11 + pitch * 0.1, CRANK[2] + Math.cos(a) * ARM - 0.1);
      if (s > 0) { // stopped or pushing backwards: left foot on the ground
        const step = speed < -0.05 ? stride * 5 : 0;
        ground.set(0.27, 0.085 + Math.max(0, Math.cos(step)) * (step ? 0.05 : 0), -0.05 + Math.sin(step) * 0.12);
        ankle.lerp(ground, stand);
        pitch *= 1 - stand;
      }
      hipAt.set(s * 0.09, 0, 0).add(hip);
      pole.set(s * 0.12, 0.2, 1);
      reach(m.thigh, m.shin, hipAt, ankle, THIGH, SHIN);
      m.shoe.position.copy(ankle);
      m.shoe.rotation.set(pitch, s * 0.08, 0);
    }
  }

  g.userData.wheels = [rear, front];
  g.userData.pose = pose;
  pose(1, { speed: 0, steer: 0 }, 0);
  return g;
}

// Where the hands go, in the fork's own (tilted) space.
const GRIP = new THREE.Vector3(0.27, 1.1 - FRONT[1], 0.13 - FRONT[2]).applyAxisAngle(new THREE.Vector3(1, 0, 0), RAKE);

// --- Geometry ---------------------------------------------------------------------------------------------------

function paint(geometry, color) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry, c = new THREE.Color(color), n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
function merge(parts) {
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) {
    const a = new Float32Array(parts.reduce((n, p) => n + p.attributes[name].array.length, 0));
    let k = 0;
    for (const p of parts) { a.set(p.attributes[name].array, k); k += p.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(a, 3));
  }
  return out;
}
function tube(a, b, ra, rb, color, sides = 7) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), dir = to.clone().sub(from), len = dir.length();
  const g = new THREE.CylinderGeometry(rb, ra, len, sides).translate(0, len / 2, 0);
  return paint(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())).translate(...a), color);
}
const box = (w, h, d, at, color, rx = 0) => paint(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(...at), color);
const ball = (r, at, color, scale = [1, 1, 1]) => paint(new THREE.SphereGeometry(r, 10, 7).scale(...scale).translate(...at), color);
/** Part of a ring in the bike's plane, from angle a over arc (0 = forward, a quarter turn = up). */
const hoop = (r, thick, at, color, a = 0, arc = Math.PI * 2, seg = 22) => paint(new THREE.TorusGeometry(r, thick, 5, seg, arc).rotateZ(a).rotateY(-Math.PI / 2).translate(...at), color);
const limb = (len, ra, rb, color) => merge([ball(ra, [0, 0, 0], color), tube([0, 0, 0], [0, -len, 0], ra, rb, color, 9)]);

function wheel() {
  const parts = [hoop(R - 0.02, 0.02, [0, 0, 0], C.dark), hoop(R - 0.045, 0.011, [0, 0, 0], C.steel), tube([-0.045, 0, 0], [0.045, 0, 0], 0.022, 0.022, C.steel)];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    parts.push(tube([i % 2 ? 0.03 : -0.03, 0, 0], [0, Math.sin(a) * (R - 0.045), Math.cos(a) * (R - 0.045)], 0.003, 0.003, C.steel, 3));
  }
  return merge(parts);
}

function frame() {
  const seat = [0, 0.86, -0.27], low = [0, 0.62, 0.45], top = [0, 0.86, 0.38], parts = [
    tube(CRANK, seat, 0.02, 0.018, C.frame),
    tube(CRANK, low, 0.024, 0.024, C.frame), tube([0, 0.52, -0.14], [0, 0.78, 0.4], 0.018, 0.018, C.frame), // low step-through
    tube(low, top, 0.026, 0.026, C.frame),
    tube([0, 0.84, -0.265], [0, 0.93, -0.29], 0.013, 0.013, C.steel),
    ball(0.1, [0, 0.945, -0.3], C.leather, [0.95, 0.35, 1.05]), ball(0.06, [0, 0.945, -0.2], C.leather, [0.6, 0.45, 1.6]),
    hoop(R + 0.03, 0.016, REAR, C.frame, 0.25, Math.PI * 0.95, 12),
    box(0.13, 0.015, 0.36, [0, 0.76, -0.55], C.dark),
    box(0.07, 0.05, 0.03, [0, 0.71, -0.745], C.tail),
    box(0.02, 0.09, 0.5, [-0.05, 0.31, -0.28], C.dark),
  ];
  for (const s of [0.06, -0.06]) parts.push(
    tube([s * 0.4, CRANK[1], CRANK[2]], [s, R, REAR[2]], 0.012, 0.011, C.frame, 5),
    tube([s * 0.3, 0.76, -0.24], [s, R, REAR[2]], 0.011, 0.01, C.frame, 5),
    tube([s, 0.755, -0.68], [s, R, REAR[2]], 0.006, 0.006, C.dark, 4));
  return merge(parts);
}

/** Everything that turns with the bars, drawn in the bike's upright space. */
function steering() {
  const parts = [
    tube([0, 0.7, 0.43], [0, 1.05, 0.317], 0.015, 0.015, C.steel), tube([-0.075, 0.71, 0.43], [0.075, 0.71, 0.43], 0.018, 0.018, C.frame),
    hoop(R + 0.03, 0.016, FRONT, C.frame, 0.7, Math.PI * 0.75, 11),
    box(0.36, 0.02, 0.27, [0, 0.79, 0.62], C.wicker), box(0.36, 0.2, 0.02, [0, 0.89, 0.76], C.wicker), box(0.36, 0.2, 0.02, [0, 0.89, 0.49], C.wicker),
    ball(0.045, [0, 0.72, 0.6], C.light, [1, 1, 0.7]),
  ];
  for (const s of [1, -1]) parts.push(
    tube([s * 0.065, 0.71, 0.43], [s * 0.05, R, FRONT[2]], 0.014, 0.01, C.frame, 5),
    box(0.02, 0.2, 0.27, [s * 0.18, 0.89, 0.625], C.wicker),
    tube([0, 1.05, 0.317], [s * 0.2, 1.1, 0.28], 0.012, 0.012, C.steel), tube([s * 0.2, 1.1, 0.28], [s * 0.27, 1.1, 0.19], 0.012, 0.012, C.steel),
    tube([s * 0.265, 1.1, 0.2], [s * 0.275, 1.1, 0.08], 0.018, 0.018, C.dark));
  return merge(parts);
}

/** Left crank forward at rotation 0. */
function crankset() {
  const parts = [tube([-0.055, 0, 0], [-0.045, 0, 0], 0.085, 0.085, C.steel, 16), tube([-0.08, 0, 0], [0.08, 0, 0], 0.02, 0.02, C.steel)];
  for (const s of [1, -1]) parts.push(tube([s * 0.075, 0, 0], [s * 0.075, 0, s * ARM], 0.012, 0.01, C.steel, 5), box(0.09, 0.025, 0.08, [s * 0.125, 0, s * ARM], C.dark));
  return merge(parts);
}

/** Rain coat and backpack, origin at the hips. */
function coat() {
  const body = new THREE.LatheGeometry([[0, -0.1], [0.165, -0.1], [0.172, 0], [0.155, 0.14], [0.165, 0.3], [0.175, 0.42], [0.13, 0.5], [0.06, 0.535], [0, 0.54]].map((p) => new THREE.Vector2(...p)), 14);
  const band = new THREE.CylinderGeometry(0.164, 0.159, 0.035, 14, 1, true).translate(0, 0.17, 0);
  return merge([
    paint(body.scale(1.15, 1, 0.78), C.coat), paint(band.scale(1.17, 1, 0.8), C.reflex),
    ball(0.1, [0, 0.5, -0.07], C.hood, [1.1, 0.7, 0.8]),
    ball(0.15, [0, 0.27, -0.17], C.pack, [0.92, 1.25, 0.6]), ball(0.1, [0, 0.19, -0.235], C.pack, [1, 0.85, 0.5]), box(0.12, 0.018, 0.01, [0, 0.25, -0.281], C.reflex),
    ...[1, -1].flatMap((s) => [tube([s * 0.1, 0.54, -0.04], [s * 0.1, 0.5, 0.075], 0.014, 0.014, C.pack, 4), tube([s * 0.1, 0.5, 0.075], [s * 0.105, 0.42, 0.12], 0.014, 0.014, C.pack, 4),
      tube([s * 0.105, 0.42, 0.12], [s * 0.11, 0.26, 0.112], 0.014, 0.014, C.pack, 4), tube([s * 0.11, 0.26, 0.112], [s * 0.185, 0.17, 0.0], 0.014, 0.014, C.pack, 4)]),
  ]);
}

/** Origin at the base of the neck. */
function headAndHelmet() {
  const shell = new THREE.SphereGeometry(0.128, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.52).scale(0.92, 0.95, 1.12).rotateX(-0.12).translate(0, 0.185, 0);
  return merge([
    tube([0, -0.04, -0.01], [0, 0.09, 0.005], 0.05, 0.048, C.skin),
    ball(0.105, [0, 0.155, 0.015], C.skin, [0.88, 1.12, 1]), ball(0.02, [0, 0.145, 0.122], C.skin, [0.8, 1.2, 1]),
    ball(0.107, [0, 0.14, -0.018], C.hair, [0.95, 1.05, 0.92]),
    box(0.016, 0.012, 0.01, [0.036, 0.165, 0.111], C.dark), box(0.016, 0.012, 0.01, [-0.036, 0.165, 0.111], C.dark),
    paint(shell, C.helmet),
  ]);
}

/** Origin at the ankle, sole 8.5 cm below. */
const shoes = () => merge([
  tube([0, 0.03, 0], [0, -0.04, 0], 0.045, 0.048, C.jeans), ball(0.05, [0, -0.045, 0.06], C.shoe, [0.85, 0.65, 2]), box(0.085, 0.02, 0.24, [0, -0.075, 0.05], C.sole),
]);
