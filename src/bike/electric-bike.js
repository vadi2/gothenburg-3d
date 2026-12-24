// Geometry of the player's electric city bike, in metres: forward +z, up +y, left +x, ground at y = 0. A black step-through
// with a curved main tube, the battery behind the seat tube, the motor in the front hub and a wire basket. Sizes are read off
// photos: docs/reference/ambassador-bike.md. Each function returns a Kit; rider.js turns them into meshes and moves them.
import * as THREE from 'three';
import { Kit, ball, hull, loft, pillow, pipe, slab, vec } from './shapes.js';

export const R = 0.349;                                // wheel radius: 28 inch, 40-622
export const REAR = [0, R, -0.58], FRONT = [0, R, 0.615], CRANK = [0, 0.303, -0.062];
export const ARM = 0.17;                               // crank length
export const STEER = [0, 0.83, 0.384], RAKE = Math.atan2(0.07, 0.185); // a point on the steering axis, and how far that leans back
export const GRIP = [0.275, 1.113, 0.265];             // middle of the left grip
export const HEADLAMP = [0.082, 0.553, 0.598], TAILLAMP = [0, 0.71, -0.758];
/** The glass of the display: size, and the place and angle of a plane that faces +z before it is turned to the rider. */
export const DISPLAY = { size: [0.036, 0.052], place: new THREE.Matrix4().makeTranslation(0.128, 1.16, 0.392).multiply(new THREE.Matrix4().makeRotationX(0.95)).multiply(new THREE.Matrix4().makeRotationY(Math.PI)) };

const PAINT = '#0d0e10', BLACK = '#131416', SATIN = '#1b1c1f', SHELL = '#26282b', RUBBER = '#141416', STEEL = '#c9ccd0', DARK = '#3b3d41', STRIPE = '#d6d8d4';
const TAU = Math.PI * 2, X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);

/** From a hand or grip modelled around GRIP and along z to the real grip, which turns outwards and down towards its end. s = 1 left, -1 right. */
export function alongGrip(s) {
  const at = new THREE.Vector3(s * GRIP[0], GRIP[1], GRIP[2]), back = new THREE.Matrix4().makeTranslation(-at.x, -at.y, -at.z);
  return new THREE.Matrix4().makeTranslation(at.x, at.y, at.z).multiply(new THREE.Matrix4().makeRotationY(-s * 0.6)).multiply(new THREE.Matrix4().makeRotationX(-0.13)).multiply(back);
}

/** A bar along points with an oval or boxy section: rs is half its size along `side`, rv across. Both may be (t) => size. */
function sweep(points, side, rs, rv, n = 2.6, sides = 14, steps = points.length * 5) {
  const pts = points.map(vec), curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : new THREE.LineCurve3(...pts), rings = [];
  const of = (r, t) => (typeof r === 'function' ? r(t) : r);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, v = curve.getTangentAt(t).cross(side).normalize();
    rings.push({ c: curve.getPointAt(t), u: side, v, ru: of(rs, t), rv: of(rv, t), n });
  }
  return loft(rings, sides);
}
/** Flat plate in the plane of the wheels, from x0 to x0 - depth. */
const plate = (shape, x0, depth, bevel = 0.002, curveSegments = 20) =>
  new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments }).rotateY(-Math.PI / 2).translate(x0 - bevel, 0, 0);
const barrel = (x0, x1, r, seg = 16) => new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), seg).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, 0, 0);
/** Turned part on the wheel axis from [x, radius] pairs. */
const turned = (profile, seg = 32) => new THREE.LatheGeometry(profile.map(([x, r]) => new THREE.Vector2(r, -x)), seg).rotateZ(Math.PI / 2);
const around = (at, r, t) => [0, at[1] + Math.sin(t) * r, at[2] + Math.cos(t) * r];

/** Curved sheet over a wheel: arc from a to b (0 = forward, a quarter turn = up). */
function mudguard(at, a, b, n = 28, sides = 12) {
  const rings = [];
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n, u = new THREE.Vector3(0, Math.sin(t), Math.cos(t));
    rings.push({ c: new THREE.Vector3(...at).addScaledVector(u, R + 0.014), u, v: X, ru: 0.01, rv: 0.026, n: 2.3 });
  }
  return loft(rings, sides);
}

/** Half the width of the rubber flap at the end of a mudguard: round at the bottom. */
const flap = (u) => (0.0265 + 0.004 * u) * Math.sqrt(Math.max(0.04, 1 - (Math.max(0, u - 0.62) / 0.38) ** 2 * 0.96));

/** motor: the front wheel, with the motor and the brake disc in it. */
export function wheel(motor) {
  const k = new Kit(), ring = (r, tube, seg = 56, sides = 8, sx = 1) => new THREE.TorusGeometry(r, tube, sides, seg).rotateY(Math.PI / 2).scale(sx, 1, 1);
  k.add('rubber', ring(R - 0.0195, 0.0195, 64, 12), RUBBER);
  for (const s of [1, -1]) {
    k.add('rubber', ring(R - 0.0265, 0.0021, 64, 5).translate(s * 0.0177, 0, 0), STRIPE); // reflecting stripe
    // Tread: grooves cut into the shoulders at a slant, with a kink.
    const pos = [], n = 72, on = (t, w) => { const r = R - 0.0195 + Math.cos(w) * 0.01975, x = s * Math.sin(w) * 0.01975; return [x, Math.sin(t) * r, Math.cos(t) * r]; };
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU, line = [[0, 0.1], [0.045, 0.55], [0.03, 1.0]], w = 0.0042;
      for (let j = 0; j < 2; j++) {
        const [a, b] = [line[j], line[j + 1]], p = [on(t + a[0], a[1]), on(t + a[0] + w, a[1]), on(t + b[0] + w, b[1]), on(t + b[0], b[1])];
        for (const q of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) pos.push(...p[q]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    k.add('rubber', g, '#050506');
  }
  k.add('anodised', turned([[-0.0125, R - 0.037], [-0.0135, R - 0.043], [-0.011, R - 0.052], [0, R - 0.056], [0.011, R - 0.052], [0.0135, R - 0.043], [0.0125, R - 0.037]], 64), SATIN);
  const flange = motor ? 0.068 : 0.034, wide = motor ? 0.024 : 0.03, n = 36, cross = motor ? 0.42 : 1.1;
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, a = ((i + 0.5) / n) * TAU, h = a + ((i >> 1) % 2 ? 1 : -1) * cross;
    const from = [s * wide, Math.sin(h) * flange, Math.cos(h) * flange], to = [0, Math.sin(a) * (R - 0.055), Math.cos(a) * (R - 0.055)], near = from.map((v, j) => to[j] + (v - to[j]) * 0.045);
    k.add('chrome', pipe([from, near], 0.0012, 3, 1), DARK).add('chrome', pipe([near, to], 0.0021, 4, 1), STEEL);
  }
  k.add('chrome', pipe([[0, 0.055 - R, 0], [0, 0.088 - R, 0]], 0.0028, 6, 1), STEEL).add('rubber', pipe([[0, 0.078 - R, 0], [0, 0.092 - R, 0]], 0.0036, 7, 1), BLACK); // valve
  if (motor) {
    const half = [[0.043, 0.012], [0.0435, 0.03], [0.0415, 0.034], [0.041, 0.047], [0.037, 0.057], [0.029, 0.0625], [0.028, 0.073], [0.021, 0.073], [0.02, 0.064]];
    k.add('anodised', turned([...half.map(([x, r]) => [-x, r]), ...half.reverse()], 40), SATIN);
    for (let i = 0; i < 8; i++) for (const s of [1, -1]) { const a = (i / 8) * TAU + 0.2; k.add('chrome', barrel(s * 0.027, s * 0.0305, 0.0032, 6).translate(0, Math.sin(a) * 0.0675, Math.cos(a) * 0.0675), '#8b8e92'); }
    // Brake disc on the left: a wavy ring with two rows of holes.
    const disc = new THREE.Shape(), hole = new THREE.Path();
    for (let i = 0; i <= 96; i++) { const a = (i / 96) * TAU, r = 0.0795 + 0.0016 * Math.cos(a * 12); disc[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    hole.absarc(0, 0, 0.056, 0, TAU, true); disc.holes.push(hole);
    k.add('chrome', plate(disc, 0.0485, 0.002, 0, 24), '#b4b8bc');
    for (let i = 0; i < 48; i++) {
      const a = ((i + (i % 2) * 0.35) / 48) * TAU, r = i % 2 ? 0.0735 : 0.066;
      for (const s of [1, -1]) k.add('anodised', new THREE.CircleGeometry(0.0028, 6).rotateY(s * Math.PI / 2).translate(0.0475 + s * 0.0012, Math.sin(a) * r, Math.cos(a) * r), '#0a0a0b');
    }
  } else {
    k.add('chrome', turned([[-0.036, 0.01], [-0.034, 0.04], [-0.027, 0.04], [-0.025, 0.031], [0, 0.029], [0.025, 0.031], [0.027, 0.04], [0.034, 0.04], [0.036, 0.024], [0.043, 0.02], [0.044, 0.008]], 24), '#7c7f84');
  }
  return k;
}

const PITCH = 0.0127, SPROCKET = 0.0475, CHAINRING = 0.0885, TOP = 0.4; // m; TOP: height of the chain behind the guard
/** After this much the chain looks the same again: a wide link and a narrow one. And the chain passed per radian of the cranks. */
export const CHAIN = { repeat: 2 * PITCH, perTurn: CHAINRING };

/** A roller chain along straight pieces between points: narrow and wide links in turn, the first one at the start. */
function chain(k, points) {
  const x = -0.0455, curve = new THREE.CurvePath(), p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 1; i < points.length; i++) curve.add(new THREE.LineCurve3(vec(points[i - 1]), vec(points[i])));
  const n = Math.round(curve.getLength() / PITCH);
  for (let i = 0; i < n; i++) {
    curve.getPointAt(i / n, p); curve.getPointAt((i + 1) / n, q);
    const turn = -Math.atan2(q.y - p.y, q.z - p.z), out = i % 2;
    for (const s of [1, -1]) k.add('chrome', slab(0.0011, 0.0062, 0.0155, [s * (out ? 0.0036 : 0.0025), 0, 0]).rotateX(turn).translate(x, (p.y + q.y) / 2, (p.z + q.z) / 2), out ? '#c3c6ca' : '#8f9297');
    k.add('chrome', barrel(-0.0046, 0.0046, 0.0036, 6).translate(x, p.y, p.z), '#a9acb0');
  }
}
/** The straight run under the guard, from the cranks back to the rear hub. along: the way it moves. */
export function chainRun() {
  const k = new Kit(), from = [0, CRANK[1] - CHAINRING, CRANK[2] - 0.02], to = [0, R - SPROCKET, REAR[2] - 0.007];
  chain(k, [from, to]);
  return { kit: k, along: vec(to).sub(vec(from)).normalize() };
}
/** The part round the rear sprocket and up behind the guard, with the sprocket; origin at the hub. radius: of the chain. */
export function chainRound() {
  const k = new Kit(), wrap = [];
  for (let i = -1; i <= 16; i++) { const a = -Math.PI / 2 - 0.1 - i * 0.235; if (a > -Math.PI * 1.5 - 0.35) wrap.push([0, Math.sin(a) * SPROCKET, Math.cos(a) * SPROCKET]); }
  chain(k, wrap);
  const teeth = new THREE.Shape(), n = 19;
  for (let i = 0; i <= n * 4; i++) { const a = (i / (n * 4)) * TAU, r = SPROCKET + [-0.0035, 0.001, 0.0035, 0.001][i % 4]; teeth[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  k.add('chrome', plate(teeth, -0.0445, 0.002, 0), '#6e7175');
  return { kit: k, radius: SPROCKET };
}

export function frame() {
  const k = new Kit(), t = (pts, r, sides = 12, steps) => k.add('lacquer', pipe(pts, r, sides, steps), PAINT), bolt = (x, y, z, r = 0.005, d = 0.004) => k.add('chrome', barrel(x - d / 2, x + d / 2, r, 6).translate(0, y, z), STEEL);
  // The curved main tube, deep and flat-sided, the step tube that runs into it, and the strut under the head.
  k.add('lacquer', sweep([[0, 0.31, -0.05], [0, 0.365, 0.038], [0, 0.425, 0.1], [0, 0.51, 0.174], [0, 0.605, 0.25], [0, 0.7, 0.305], [0, 0.8, 0.344], [0, 0.862, 0.362]], X, 0.0215, (u) => 0.027 - 0.004 * u, 3, 20, 34), PAINT);
  k.add('lacquer', sweep([[0, 0.452, -0.1], [0, 0.452, 0.015], [0, 0.463, 0.075], [0, 0.489, 0.14], [0, 0.52, 0.18]], X, 0.0185, 0.0145, 2.8, 16, 20), PAINT);
  k.add('lacquer', sweep([[0, 0.785, 0.392], [0, 0.742, 0.366], [0, 0.69, 0.33], [0, 0.63, 0.292]], X, 0.014, (u) => 0.02 - 0.008 * u, 2.6, 12, 14), PAINT);
  // Head tube with the rings of the headset.
  const [, sy, sz] = STEER, head = (y) => [0, y, sz - ((y - sy) * 0.07) / 0.185];
  t([head(0.742), head(0.905)], 0.0228, 22, 1);
  for (const [a, b, r] of [[0.735, 0.744, 0.0245], [0.903, 0.925, 0.0245]]) k.add('anodised', pipe([head(a), head(b)], r, 22, 1), SATIN);
  // Seat tube, its clamp, the post.
  const seat = (y) => [0, y, -0.062 - ((y - 0.303) * 0.138) / 0.417];
  k.add('lacquer', sweep([seat(0.31), seat(0.69)], X, 0.0175, 0.0175, 2.6, 18, 1), PAINT);
  t([seat(0.68), seat(0.768)], 0.0163, 18, 1);
  k.add('anodised', pipe([seat(0.764), seat(0.78)], 0.0192, 18, 1), BLACK).add('anodised', slab(0.016, 0.014, 0.024, [0, 0.772, -0.198]), BLACK); bolt(0.009, 0.772, -0.19); bolt(-0.009, 0.772, -0.19);
  k.add('anodised', pipe([seat(0.77), seat(0.885)], 0.0136, 16, 1), BLACK);
  k.add('lacquer', barrel(-0.036, 0.036, 0.0235, 22).translate(0, CRANK[1], CRANK[2]), PAINT);
  // Seat stays: one tube, round the front of the seat tube and down to both ends of the axle.
  const stay = [[0.024, 0.722, -0.187], [0.041, 0.702, -0.214], [0.049, 0.64, -0.276], [0.056, 0.41, -0.52], [0.058, 0.365, -0.556]];
  t([...stay.map(([x, y, z]) => [-x, y, z]).reverse(), [0, 0.727, -0.1775], ...stay], 0.0108, 12, 62);
  for (const s of [1, -1]) {
    k.add('lacquer', sweep([[s * 0.044, 0.308, -0.185], [s * 0.05, 0.322, -0.33], [s * 0.058, 0.35, -0.545]], X, 0.0105, 0.0135, 2.4, 12, 12), PAINT);
    k.add('lacquer', barrel(s * 0.03, s * 0.056, 0.0172, 18).translate(0, 0.307, -0.193), PAINT);
    k.add('lacquer', sweep([[s * 0.04, 0.306, -0.2], [s * 0.034, 0.303, -0.075]], X, 0.009, 0.017, 2.8, 12, 2), PAINT);
    k.add('lacquer', pillow(0.0045, 0.028, 0.042, [s * 0.058, 0.36, -0.566], 3.4, 16), PAINT); // dropout
    k.add('chrome', barrel(s * 0.03, s * 0.076, 0.0048, 8).translate(0, R, REAR[2]), STEEL).add('chrome', barrel(s * 0.063, s * 0.071, 0.0092, 6).translate(0, R, REAR[2]), STEEL);
    bolt(s * 0.0665, 0.353, -0.54, 0.0058, 0.008); bolt(s * 0.0655, 0.374, -0.578);
    // Wire stay of the mudguard, front legs of the rack.
    k.add('chrome', pipe([[s * 0.027, ...around(REAR, R + 0.012, 2.4).slice(1)], [s * 0.064, 0.374, -0.578]], 0.002, 5, 1), DARK);
    k.add('anodised', pipe([[s * 0.058, 0.732, -0.503], [s * 0.066, 0.372, -0.537]], 0.0062, 9, 1), BLACK);
  }
  battery(k);
  // Rack: one tube up from the axle, along the side, up into a hoop in front and back the same way; rails and bars between.
  const half = [[0.067, 0.36, -0.55], [0.066, 0.41, -0.572], [0.061, 0.69, -0.72], [0.0595, 0.722, -0.722], [0.059, 0.7365, -0.7], [0.0585, 0.735, -0.6], [0.0585, 0.733, -0.43], [0.056, 0.74, -0.408], [0.05, 0.757, -0.386]];
  k.add('anodised', pipe([...half.map(([x, y, z]) => [-x, y, z]), [0, 0.76, -0.383], ...half.reverse()], 0.0066, 9, 120), BLACK);
  // Rails and bars are flattened tubes: flat ones all mirror the moon at once and shine like a white ladder.
  for (const x of [-0.031, 0.031]) k.add('anodised', sweep([[x, 0.732, -0.7], [x, 0.732, -0.43]], X, 0.006, 0.004, 2.1, 10, 1), BLACK);
  for (const z of [-0.695, -0.61, -0.52, -0.437]) k.add('anodised', sweep([[-0.0585, 0.728, z], [0.0585, 0.728, z]], Z, 0.007, 0.0036, 2.1, 10, 1), BLACK);
  k.add('anodised', slab(0.028, 0.026, 0.012, [0, 0.713, -0.437]), BLACK);
  // Mudguard with its flap, tail light with reflector.
  k.add('lacquer', mudguard(REAR, -0.13, 2.47, 40), PAINT);
  k.add('rubber', sweep([[0, 0.592, -0.86], [0, 0.55, -0.888], [0, 0.507, -0.94]], X, flap, (u) => 0.012 - 0.0095 * u, 2.6, 14, 18), BLACK);
  k.add('anodised', pillow(0.047, 0.024, 0.013, [0, 0.709, -0.735], 5, 18), BLACK).add('lens', pillow(0.043, 0.02, 0.008, [0, 0.709, -0.7455], 5, 18), '#a80f0a');
  k.add('anodised', slab(0.024, 0.02, 0.03, [0, 0.7, -0.722]), BLACK);
  // Chain guard: a flat ring around the chainring with an arm back over the chain, and its rear piece.
  const [, cy, cz] = CRANK, guard = new THREE.Shape(), open = new THREE.Path();
  guard.absarc(cz, cy, 0.109, Math.PI / 2, 2.72 - TAU, true); guard.lineTo(-0.345, 0.388); guard.lineTo(-0.345, 0.4125); guard.closePath();
  open.absarc(cz, cy, 0.079, 0, TAU, true); guard.holes.push(open);
  k.add('anodised', plate(guard, -0.041, 0.0155, 0.003, 40), SATIN);
  k.add('anodised', sweep([[-0.0485, 0.4005, -0.338], [-0.0485, 0.401, -0.462], [-0.0485, 0.402, -0.482]], X, 0.0092, (u) => (u > 0.97 ? 0.009 : 0.0155), 6, 14, 12), SATIN);
  bolt(-0.059, 0.402, -0.455); k.add('anodised', slab(0.003, 0.05, 0.012, [-0.053, 0.378, -0.458]), BLACK);
  // The chain that goes in behind the guard, and the cap on the hub. The rest of the chain moves: chainRun, chainRound.
  chain(k, [[0, TOP - 0.004, -0.55], [0, TOP, -0.46]]);
  k.add('anodised', barrel(-0.0465, -0.0505, 0.031, 24).translate(0, R, REAR[2]), SATIN);
  lock(k);
  // Side stand on the left, folded up.
  k.add('anodised', pillow(0.011, 0.02, 0.031, [0.058, 0.29, -0.337], 5, 14), BLACK).add('anodised', slab(0.013, 0.055, 0.03, [0.063, 0.252, -0.338]), BLACK); bolt(0.0705, 0.296, -0.321); bolt(0.0705, 0.232, -0.337, 0.007);
  k.add('anodised', pipe([[0.066, 0.234, -0.338], [0.072, 0.214, -0.39], [0.078, 0.214, -0.42], [0.086, 0.226, -0.53]], 0.0088, 10, 16), BLACK);
  k.add('anodised', sweep([[0.086, 0.226, -0.52], [0.09, 0.237, -0.61], [0.091, 0.24, -0.645]], X, (u) => 0.0115 + 0.004 * u, (u) => 0.0115 + 0.011 * u * u, 3.5, 12, 8), SHELL);
  // Arm of the back-pedal brake on the left, and the cables that come out of the frame.
  k.add('chrome', sweep([[0.05, R, -0.58], [0.0535, 0.344, -0.5], [0.054, 0.334, -0.43]], X, 0.0022, 0.0085, 5, 8, 6), '#7c7f84');
  k.add('rubber', pipe([[0.026, 0.302, -0.2], [0.032, 0.283, -0.26], [0.045, 0.3, -0.35], [0.04, 0.335, -0.5]], 0.0026, 5, 14), BLACK);
  k.add('rubber', pillow(0.006, 0.02, 0.013, [0.02, 0.8, 0.348], 2.4, 12), '#0a0a0b'); // where they go in
  saddle(k);
  return k;
}

/** Battery standing between seat tube and rear wheel, in a rail along the tube, with the handle at the top and the foot it slides onto. */
function battery(k) {
  const at = (y, off = 0) => [0, y, -0.158 - (y - 0.41) * 0.33 + off];
  k.add('anodised', sweep([at(0.315), at(0.322), at(0.655), at(0.664)], X, (u) => (u < 0.01 || u > 0.99 ? 0.034 : 0.0375), (u) => (u < 0.01 || u > 0.99 ? 0.032 : 0.0355), 5.5, 28, 20), SHELL);
  k.add('anodised', sweep([at(0.31, 0.0425), at(0.685, 0.0425)], X, 0.0125, 0.0065, 6, 12, 1), BLACK);          // rail in front
  for (const s of [1, -1]) k.add('anodised', sweep([at(0.33, -0.012), at(0.645, -0.012)].map(([, y, z]) => [s * 0.0372, y, z]), X, 0.0012, 0.0035, 4, 8, 1), '#0c0c0d'); // groove
  k.add('anodised', pipe([[0, 0.31, -0.214], [0, 0.43, -0.243], [0, 0.66, -0.2885]], 0.003, 6, 8), BLACK);
  k.add('anodised', pillow(0.039, 0.042, 0.043, [0, 0.273, -0.153], 7, 22), SATIN);                              // foot with the electronics
  const top = new THREE.Shape();
  top.moveTo(-0.196, 0.655); top.lineTo(-0.213, 0.698); top.quadraticCurveTo(-0.222, 0.71, -0.245, 0.7135); top.lineTo(-0.279, 0.7175); top.quadraticCurveTo(-0.292, 0.715, -0.288, 0.704);
  top.lineTo(-0.268, 0.7015); top.quadraticCurveTo(-0.25, 0.695, -0.2545, 0.682); top.quadraticCurveTo(-0.258, 0.676, -0.278, 0.667); top.lineTo(-0.274, 0.653); top.closePath();
  k.add('anodised', plate(top, 0.026, 0.052, 0.004, 6), SHELL);
  k.add('chrome', barrel(-0.0385, -0.0365, 0.0075, 14).translate(...at(0.62, 0.016)), STEEL).add('anodised', slab(0.0006, 0.007, 0.0016, [-0.0388, 0.62, at(0.62, 0.016)[2]]), '#0a0a0b'); // keyhole
  // Charge: four small lamps on the left, one of them out.
  for (let i = 0; i < 4; i++) k.add(i < 3 ? 'screen' : 'anodised', new THREE.CylinderGeometry(0.0021, 0.0021, 0.0012, 8).rotateZ(Math.PI / 2).translate(0.0378, 0.63, at(0.63)[2] + 0.012 - i * 0.0085), i < 3 ? '#3fae5a' : '#0c0c0d');
}

/** Frame lock: a horseshoe round the tyre, on top of the seat stays. */
function lock(k) {
  const d = new THREE.Vector3(0, -0.685, -0.728), n = new THREE.Vector3(0, 0.728, -0.685), o = new THREE.Vector3(0, 0.57, -0.35).addScaledVector(n, 0.027);
  const p = (x, along) => new THREE.Vector3(x, 0, 0).add(o).addScaledVector(d, along);
  k.add('anodised', sweep([p(0.047, 0.075), p(0.05, 0.03), p(0.05, -0.03), p(0.038, -0.072), p(0, -0.088), p(-0.038, -0.072), p(-0.05, -0.03), p(-0.05, 0.03), p(-0.047, 0.075)], n, 0.0125, 0.0125, 4, 12, 40), SATIN);
  const key = p(-0.05, -0.062);
  k.add('anodised', new THREE.CylinderGeometry(0.0165, 0.0165, 0.026, 18).rotateZ(Math.PI / 2).translate(-0.052, key.y, key.z), SATIN).add('chrome', barrel(-0.0645, -0.0665, 0.0085, 14).translate(0, key.y, key.z), '#7c7f84');
}

function saddle(k) {
  const up = 0.03, back = -0.01, y = (v) => v + up, z = (v) => v + back;
  const shade = (_, h) => { const w = h > y(0.908) ? 1 : 0.7; return [0.0125 * w, 0.0125 * w, 0.0135 * w]; };
  k.add('leather', hull([[-0.394, 0.03, 0.9, 0.927], [-0.388, 0.058, 0.897, 0.935], [-0.36, 0.088, 0.89, 0.94], [-0.32, 0.092, 0.885, 0.9385], [-0.28, 0.072, 0.882, 0.932], [-0.24, 0.046, 0.888, 0.9295], [-0.2, 0.031, 0.891, 0.931], [-0.16, 0.024, 0.894, 0.93], [-0.142, 0.017, 0.898, 0.925], [-0.135, 0.007, 0.905, 0.918]].map(([a, w, lo, hi]) => [z(a), w, y(lo), y(hi), 2.6]), 26, 30,
    (a, t) => (Math.sin(a) > 0 ? -0.0045 * Math.exp(-((Math.cos(a) / 0.16) ** 2)) * Math.min(1, t * 8) * Math.min(1, (1 - t) * 5) : 0)), shade); // a hollow along the middle
  for (const s of [1, -1]) {
    k.add('chrome', pipe([[s * 0.03, y(0.893), z(-0.352)], [s * 0.022, y(0.874), z(-0.3)], [s * 0.021, y(0.874), z(-0.23)], [s * 0.012, y(0.893), z(-0.185)]], 0.0035, 6, 16), DARK);
    k.add('chrome', barrel(s * 0.02, s * 0.026, 0.0062, 8).translate(0, y(0.863), z(-0.212)), STEEL);
  }
  // Tilting head of the seat post, with the lever that frees it.
  k.add('anodised', barrel(-0.024, 0.024, 0.0145, 18).translate(0, y(0.866), z(-0.266)), BLACK).add('anodised', sweep([[0, y(0.862), z(-0.275)], [0, y(0.852), z(-0.245)], [0, y(0.862), z(-0.205)]], X, 0.0165, 0.0105, 4, 12, 8), BLACK);
  k.add('anodised', sweep([[-0.012, y(0.871), z(-0.28)], [-0.014, y(0.866), z(-0.32)], [-0.016, y(0.846), z(-0.372)]], X, 0.007, 0.0045, 4, 10, 8), BLACK);
}

/** Everything that turns with the bars, in the bike's upright space. */
export function steering() {
  const k = new Kit();
  // Stem: a bent post, the joint that sets its angle, and the arm to the bars.
  k.add('anodised', sweep([[0, 0.915, 0.352], [0, 0.965, 0.334], [0, 1.0, 0.323], [0, 1.034, 0.327]], X, (u) => 0.0145 + 0.0025 * u, (u) => 0.0145 + 0.0035 * u, 2.4, 16, 14), SATIN);
  k.add('anodised', sweep([[0, 1.034, 0.327], [0, 1.068, 0.352], [0, 1.1, 0.386]], X, 0.0165, (u) => 0.0175 - 0.004 * u, 3, 14, 10), SATIN);
  k.add('anodised', barrel(-0.022, 0.022, 0.0185, 22).translate(0, 1.034, 0.328), SATIN).add('anodised', barrel(-0.021, 0.021, 0.0175, 20).translate(0, 1.1, 0.385), SATIN);
  for (const s of [1, -1]) k.add('chrome', barrel(s * 0.022, s * 0.0245, 0.0075, 6).translate(0, 1.034, 0.328), '#7c7f84');
  // Fork: crown, legs, ends of the axle.
  k.add('lacquer', pipe([[0, 0.737, 0.419], [0, 0.7, 0.433]], 0.0232, 20, 1), PAINT).add('lacquer', pillow(0.052, 0.018, 0.021, [0, 0.702, 0.437], 3, 20), PAINT);
  for (const s of [1, -1]) {
    k.add('lacquer', pipe([[s * 0.03, 0.714, 0.431], [s * 0.047, 0.69, 0.446], [s * 0.056, 0.63, 0.476], [s * 0.062, 0.372, 0.604]], (u) => 0.0158 - 0.0055 * u, 14, 18), PAINT);
    k.add('lacquer', pillow(0.005, 0.02, 0.0135, [s * 0.062, 0.354, 0.612], 3, 14), PAINT);
    k.add('chrome', barrel(s * 0.04, s * 0.078, 0.0055, 8).translate(0, R, FRONT[2]), STEEL).add('chrome', barrel(s * 0.067, s * 0.0755, 0.0098, 6).translate(0, R, FRONT[2]), STEEL);
    k.add('chrome', pipe([[s * 0.027, ...around(FRONT, R + 0.012, Math.PI + 0.1).slice(1)], [s * 0.069, 0.352, 0.6]], 0.002, 5, 1), DARK).add('chrome', barrel(s * 0.066, s * 0.072, 0.0048, 6).translate(0, 0.352, 0.598), STEEL);
    k.add('chrome', pipe([[s * 0.046, 0.762, 0.628], [s * 0.056, 0.72, 0.626], [s * 0.07, 0.405, 0.6175], [s * 0.071, 0.365, 0.616]], 0.0026, 6, 12), DARK); // carries the basket
  }
  k.add('lacquer', mudguard(FRONT, 1.6, Math.PI * 1.045, 30), PAINT);
  k.add('anodised', sweep([[0, 0.7125, 0.6], [0, 0.7135, 0.64], [0, 0.7165, 0.678]], X, (u) => 0.0265 - 0.006 * u * u, (u) => 0.0075 - 0.0055 * u, 2.6, 14, 6), BLACK);
  k.add('rubber', sweep([[0, 0.308, 0.254], [0, 0.26, 0.262], [0, 0.198, 0.248]], X, flap, (u) => 0.0115 - 0.009 * u, 2.6, 14, 18), BLACK);
  bars(k);
  // Brake on the left leg, lamp on a bracket beside the wheel, with a white reflector under it.
  k.add('anodised', pillow(0.017, 0.031, 0.021, [0.052, 0.392, 0.541], 4.5, 16), BLACK).add('anodised', slab(0.008, 0.07, 0.014, [0.064, 0.405, 0.566]), BLACK);
  const [lx, ly, lz] = HEADLAMP;
  k.add('anodised', sweep([[lx, ly, lz - 0.054], [lx, ly + 0.001, lz - 0.03], [lx, ly, lz - 0.004]], X, (u) => 0.017 + 0.007 * u, (u) => 0.017 + 0.0065 * u, 3.6, 18, 8), BLACK);
  k.add('lens', pillow(0.0212, 0.0205, 0.005, [lx, ly, lz - 0.0035], 3.6, 18), '#f1f1ea').add('chrome', pillow(0.013, 0.0085, 0.0058, [lx, ly + 0.005, lz - 0.003], 3, 12), '#ffffff');
  k.add('anodised', slab(0.007, 0.038, 0.011, [lx, ly - 0.036, lz - 0.031]), BLACK).add('anodised', slab(0.022, 0.008, 0.05, [lx - 0.008, ly - 0.036, lz - 0.055]), BLACK);
  k.add('anodised', slab(0.021, 0.036, 0.003, [lx, ly - 0.05, lz - 0.0225]), BLACK).add('lens', slab(0.018, 0.032, 0.002, [lx, ly - 0.05, lz - 0.0205]), '#c9ccca');
  // Hose to the brake, cable to the motor, wire to the lamp.
  k.add('rubber', pipe([[0.03, 0.79, 0.412], [0.044, 0.72, 0.415], [0.066, 0.62, 0.462], [0.07, 0.47, 0.534], [0.056, 0.424, 0.546]], 0.0026, 5, 22), BLACK);
  k.add('rubber', pipe([[-0.03, 0.79, 0.412], [-0.044, 0.72, 0.415], [-0.068, 0.62, 0.464], [-0.0725, 0.45, 0.548], [-0.074, 0.37, 0.592], [-0.07, 0.343, 0.622]], 0.0031, 5, 24), BLACK).add('anodised', pipe([[-0.0705, 0.6, 0.474], [-0.0725, 0.52, 0.514]], 0.0055, 8, 1), BLACK);
  k.add('rubber', pipe([[0.056, 0.66, 0.445], [0.078, 0.6, 0.5], [lx, ly + 0.004, lz - 0.052]], 0.0018, 4, 12), BLACK);
  basket(k);
  return k;
}

/** The brake lever, and how it turns: about `pivot` along `axis`, by `pull` radians to where two fingers hold it (LEVER in scripts/build-rider.mjs). */
export function brakeLever() {
  const turn = alongGrip(1), on = (x, y, z) => new THREE.Vector3(GRIP[0] + x, GRIP[1] + y, GRIP[2] + z).applyMatrix4(turn);
  const kit = new Kit().add('anodised', sweep([on(0.024, -0.008, 0.083), on(0.043, -0.012, 0.065), on(0.051, -0.018, 0.02), on(0.049, -0.022, -0.03), on(0.054, -0.024, -0.052)], new THREE.Vector3(0, 1, 0), (u) => 0.0072 - 0.001 * u, (u) => 0.0042 + (u > 0.95 ? 0.0016 : 0), 3, 10, 22), SATIN);
  return { kit, pivot: on(0.024, -0.008, 0.083), axis: new THREE.Vector3(0, 1, 0).transformDirection(turn), pull: 0.1 };
}

function bars(k) {
  const g = GRIP;
  for (const s of [1, -1]) {
    const turn = alongGrip(s), on = (x, y, z) => new THREE.Vector3(s * (g[0] + x), g[1] + y, g[2] + z).applyMatrix4(turn), put = (name, geometry, color) => k.add(name, geometry.translate(s * g[0], g[1], g[2]).applyMatrix4(turn), color);
    k.add('anodised', pipe([[0, 1.1, 0.385], [s * 0.05, 1.101, 0.39], [s * 0.105, 1.122, 0.411], [s * 0.16, 1.137, 0.405], on(0, 0, 0.12), on(0, 0, 0.085), on(0, 0, 0)], 0.0112, 12, 36), SATIN);
    const round = (z0, z1, r, seg = 20) => new THREE.CylinderGeometry(typeof r === 'number' ? r : r[1], typeof r === 'number' ? r : r[0], z1 - z0, seg).rotateX(Math.PI / 2).translate(0, 0, (z0 + z1) / 2);
    // Grip: soft rubber with a shallow pattern, a ring that clamps it and a cap.
    k.add('rubber', pipe([on(0, 0, -0.06), on(0, 0, 0), on(0, 0, 0.056)], (t) => 0.0164 + 0.0009 * Math.cos(t * Math.PI * 2) + (t > 0.12 && t < 0.88 ? 0.0005 * Math.sin(t * 63) : 0), 14, 60), '#2c2d2f');
    put('anodised', round(-0.069, -0.059, 0.0174), BLACK); put('anodised', round(-0.0705, -0.0685, 0.0125), '#0b0b0c');
    if (s < 0) { // twist shifter, bell
      put('anodised', round(0.058, 0.078, [0.0185, 0.0215]), SHELL); put('anodised', round(0.078, 0.106, [0.0245, 0.0225]), BLACK);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; put('anodised', slab(0.0022, 0.0022, 0.018, [Math.cos(a) * 0.0205, Math.sin(a) * 0.0205, 0.068]), BLACK); }
      put('anodised', pillow(0.009, 0.013, 0.013, [0.004, 0.018, 0.095], 4, 12), BLACK);
      put('screen', new THREE.PlaneGeometry(0.008, 0.014).rotateX(-Math.PI / 2).translate(0.004, 0.0312, 0.095), '#6d6f6c');
      const b = [-0.148, 1.17, 0.407];
      k.add('anodised', slab(0.018, 0.024, 0.02, [b[0], b[1] - 0.024, b[2]]), BLACK).add('lacquer', new THREE.LatheGeometry([[0.0235, -0.012], [0.0232, -0.004], [0.021, 0.008], [0.015, 0.0155], [0.0075, 0.0182], [0, 0.0188]].map((p) => new THREE.Vector2(...p)), 24).translate(...b), PAINT);
      k.add('rubber', pipe([on(0.012, -0.012, 0.1), on(0.012, -0.012, 0.14), [-0.16, 1.105, 0.478], [-0.1, 1.05, 0.487], [-0.03, 0.96, 0.425], [-0.016, 0.88, 0.405], [-0.02, 0.8, 0.366]], 0.0025, 5, 34), BLACK);
    } else { // hydraulic brake (brakeLever() is what moves), thumb buttons, display
      put('anodised', round(0.068, 0.082, 0.0165), BLACK);
      k.add('anodised', pipe([on(0.012, -0.004, 0.075), on(0.024, -0.008, 0.088), on(0.02, -0.01, 0.125)], (t) => 0.0098 - 0.002 * t, 12, 12), BLACK);
      put('anodised', pillow(0.0115, 0.0075, 0.0155, [-0.022, 0.006, 0.066], 5, 14), BLACK);
      for (const z of [0.0585, 0.0665, 0.0745]) put('reflex', pillow(0.0055, 0.0018, 0.0028, [-0.022, 0.0135, z], 3, 8), '#8d9092');
      const { size, place } = DISPLAY, at = new THREE.Vector3().setFromMatrixPosition(place).toArray();
      k.add('lacquer', pillow(size[0] / 2 + 0.006, size[1] / 2 + 0.009, 0.0065, [0, -0.002, -0.0069], 7, 22).applyMatrix4(place), PAINT);
      k.add('anodised', slab(0.014, 0.022, 0.018, [at[0], at[1] - 0.021, at[2] + 0.008]), BLACK);
      k.add('rubber', pipe([on(0.02, -0.01, 0.122), on(0.018, -0.008, 0.15), [0.15, 1.115, 0.477], [0.09, 1.05, 0.475], [0.036, 0.96, 0.428], [0.026, 0.86, 0.408], [0.03, 0.79, 0.412]], 0.0027, 5, 34), BLACK);
      k.add('rubber', pipe([[at[0], at[1] - 0.012, at[2] + 0.022], [0.11, 1.12, 0.445], [0.05, 1.04, 0.43], [0.014, 0.95, 0.395], [0.012, 0.88, 0.402], [0.018, 0.8, 0.366]], 0.0021, 5, 26), BLACK);
    }
  }
}

/** Black wire basket, higher in front, with a plastic tray in the bottom. */
function basket(k) {
  // Rows from the rim down: half width, back z, front z, y at the back, y in front.
  const rows = [[0.174, 0.42, 0.678, 0.962, 1.004], [0.168, 0.433, 0.678, 0.906, 0.948], [0.162, 0.446, 0.677, 0.85, 0.889], [0.156, 0.459, 0.676, 0.796, 0.831], [0.148, 0.474, 0.67, 0.742, 0.773]];
  const at = ([w, z0, z1, y0, y1], a, out = 0) => {
    const c = Math.cos(a), d = Math.sin(a), e = 0.46, u = 0.5 + 0.5 * Math.sign(d) * Math.abs(d) ** e * (1 + (2 * out) / (z1 - z0));
    return [Math.sign(c) * Math.abs(c) ** e * (w + out), y0 + (y1 - y0) * u, z0 + (z1 - z0) * u];
  };
  rows.forEach((row, i) => k.add('anodised', pipe(Array.from({ length: 40 }, (_, j) => at(row, (j / 40) * TAU)), i ? 0.0036 : 0.0044, 7, 96, true), BLACK));
  for (const a of [0.02, 0.42, 1.0, 1.32, Math.PI / 2 + 0.25, Math.PI - 1.0, Math.PI - 0.42, Math.PI - 0.02, Math.PI + 0.42, -Math.PI + 0.98, -Math.PI / 2 - 0.2, -Math.PI / 2 + 0.2, -0.98, -0.42])
    k.add('anodised', pipe(rows.map((row) => at(row, a, -0.0045)), 0.0032, 6, 8), BLACK);
  for (const x of [-0.09, -0.03, 0.03, 0.09]) k.add('anodised', pipe([[x, 0.742, 0.476], [x, 0.7728, 0.668]], 0.003, 6, 1), BLACK);
  // Tray: outside, over the edge, inside, floor.
  const lie = new THREE.Vector3(0, 0.155, 0.988), ring = ([w, z0, z1, y0, y1], inset, up) => ({ c: new THREE.Vector3(0, (y0 + y1) / 2 + up, (z0 + z1) / 2), u: X, v: lie, ru: w - inset, rv: (z1 - z0) / 2 - inset, n: 4.3 });
  k.add('anodised', loft([ring(rows[4], 0.012, 0.005), ring(rows[4], 0.007, 0.012), ring(rows[3], 0.0085, -0.004), ring(rows[3], 0.0115, -0.004), ring(rows[4], 0.0115, 0.014)], 40), SATIN);
  // Plate that holds it to the head of the frame.
  k.add('anodised', slab(0.098, 0.075, 0.004, [0, 0, 0]).rotateX(-0.23).translate(0, 0.905, 0.4265), BLACK);
  for (const s of [1, -1]) k.add('chrome', new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 6).rotateX(Math.PI / 2 - 0.23).translate(s * 0.028, 0.915, 0.431), STEEL).add('anodised', pipe([[s * 0.028, 0.912, 0.426], [s * 0.026, 0.918, 0.4], [s * 0.02, 0.914, 0.362]], 0.0042, 7, 8), BLACK);
}

/** Left crank forward at rotation 0, origin at the axle. With the chainring, which shows through the guard. */
export function crankset() {
  const k = new Kit();
  k.add('chrome', barrel(-0.077, 0.077, 0.0085, 12), DARK);
  for (const s of [1, -1]) {
    const x = s * 0.071;
    k.add('anodised', hull([[-0.021, 0.004, -0.009, 0.009], [-0.013, 0.0085, -0.0185, 0.0185], [0.02, 0.0085, -0.0165, 0.0165], [0.09, 0.0068, -0.0125, 0.0125], [0.155, 0.0065, -0.0125, 0.0125], [ARM + 0.012, 0.006, -0.012, 0.012], [ARM + 0.019, 0.003, -0.005, 0.005]], 14, 22, null, x).rotateX(s > 0 ? 0 : Math.PI), SATIN);
    k.add('chrome', barrel(s * 0.078, s * 0.0815, 0.0085, 12), '#7c7f84');
  }
  const ring = new THREE.Shape(), hole = new THREE.Path();
  ring.absarc(0, 0, 0.0885, 0, TAU); hole.absarc(0, 0, 0.069, 0, TAU, true); ring.holes.push(hole);
  k.add('chrome', plate(ring, -0.0445, 0.003, 0, 30), DARK);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.3;
    k.add('anodised', sweep([[-0.047, 0, 0], [-0.047, 0, 0.04], [-0.047, 0, 0.074]], X, 0.0028, (u) => 0.019 - 0.021 * u + 0.012 * u * u, 4, 10, 8).rotateX(a), SATIN);
    k.add('chrome', barrel(-0.0495, -0.0515, 0.0042, 6).translate(0, -Math.sin(a) * 0.071, Math.cos(a) * 0.071), STEEL);
  }
  k.add('anodised', barrel(-0.044, -0.054, 0.0245, 22), SATIN);
  return k;
}

/** Origin at the pedal axle, s = 1 left, -1 right. */
export function pedal(s) {
  const k = new Kit();
  k.add('chrome', barrel(s * -0.005, s * 0.115, 0.006, 8), DARK);
  for (const z of [1, -1]) {
    k.add('rubber', pillow(0.047, 0.0125, 0.012, [s * 0.066, 0, z * 0.034], 5, 14), BLACK).add('lens', slab(0.04, 0.012, 0.003, [s * 0.066, 0, z * 0.0455]), '#ff8a1c');
    for (let i = -2; i <= 2; i++) k.add('rubber', slab(0.004, 0.0035, 0.02, [s * (0.066 + i * 0.018), 0.0125, z * 0.034]), '#2b2c2f');
  }
  for (const e of [0.019, 0.113]) k.add('anodised', pillow(0.0055, 0.0105, 0.044, [s * e, 0, 0], 5, 10), BLACK);
  k.add('lens', slab(0.002, 0.011, 0.034, [s * 0.1188, 0, 0]), '#d8dad6').add('anodised', pillow(0.047, 0.0085, 0.009, [s * 0.066, 0, 0], 4, 10), SHELL);
  return k;
}
