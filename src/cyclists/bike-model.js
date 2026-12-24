// The bikes other cyclists ride: an upright city bike and a low step-through, without any maker's look. One instanced mesh per distance;
// the vertex shader turns the wheels and the crank, keeps the pedals level and folds away what this bike does not have.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clearLens } from '../core/lens-fade.js';
import { tube } from '../features/people/pram.js';
import { BIKE } from './pose.js';

const PLAIN = 0, PAINT = 1, FRONT_LIGHT = 2, REAR_LIGHT = 3; // aKind.x
const STILL = 0, REAR = 1, FRONT = 2, CRANK = 3, LEFT = 4, RIGHT = 5; // aKind.y: what it turns with
export const ALWAYS = 0, HIGH = 1, LOW = 2, BASKET = 4, PANNIERS = 8, CHILD_SEAT = 16; // aKind.z: bits of `has`
const RUBBER = '#191a1b', RIM = '#a9adb0', STEEL = '#8d9295', BLACK = '#1d1e20', LEATHER = '#3a2a20', BAG = '#23282d', WICKER = '#6b5236';

function part(geo, color, { role = PLAIN, turns = STILL, only = ALWAYS } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new THREE.Color(color), col = new Float32Array(n * 3), kind = new Float32Array(n * 3);
  g.deleteAttribute('uv');
  for (let i = 0; i < n; i++) { c.toArray(col, i * 3); kind.set([role, turns, only], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aKind', new THREE.BufferAttribute(kind, 3));
  return g;
}

function parts(fine) {
  const out = [], { wheel, rear, front, crank, saddle, grip, pedal } = BIKE, N = fine ? 7 : 3;
  const add = (g, color, more) => out.push(part(g, color, more));
  const bar = (points, r, color, more, steps = 1) => add(points.length > 2 ? tube(points, r, fine ? steps * (points.length - 1) : points.length, N)
    : new THREE.TubeGeometry(new THREE.LineCurve3(...points.map((p) => new THREE.Vector3(...p))), 1, r, N), color, more);
  const box = (w, h, d, x, y, z, color, more) => add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), color, more);
  for (const [z, turns] of [[rear, REAR], [front, FRONT]]) {
    add(new THREE.TorusGeometry(wheel - 0.019, 0.019, fine ? 6 : 3, fine ? 34 : 14).rotateY(Math.PI / 2).translate(0, wheel, z), RUBBER, { turns });
    if (!fine) continue;
    add(new THREE.TorusGeometry(wheel - 0.045, 0.01, 4, 30).rotateY(Math.PI / 2).translate(0, wheel, z), RIM, { turns });
    add(new THREE.CylinderGeometry(0.024, 0.024, 0.07, 8).rotateZ(Math.PI / 2).translate(0, wheel, z), STEEL, { turns });
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2, l = wheel - 0.05;
      box(0.0028, l, 0.0028, 0, l / 2, 0, STEEL, { turns });
      out.at(-1).rotateX(a).translate(0, wheel, z);
    }
    // Mudguard over the top and the back of the wheel.
    const from = turns === REAR ? 0.15 : 0.7, arc = turns === REAR ? 3.1 : 2.3, rings = 14, guard = [];
    for (let i = 0; i <= rings; i++) { const a = from + (arc * i) / rings; guard.push([0, wheel + (wheel + 0.02) * Math.sin(a), z + (wheel + 0.02) * Math.cos(a)]); }
    bar(guard, 0.02, BLACK, {}, 1);
    out.at(-1).scale(1.35, 1, 1);
  }
  const paint = { role: PAINT }, seat = [0, saddle.y - 0.06, saddle.z + 0.02], bottom = [0, crank.y, 0], head = [0, 0.86, 0.36], neck = [0, 0.7, 0.41];
  bar([bottom, seat], 0.016, '#fff', paint);
  bar([bottom, neck], 0.02, '#fff', paint);
  bar([neck, [0, 0.94, 0.34]], 0.02, '#fff', paint);
  bar([[0, 0.76, -0.16], head], 0.017, '#fff', { role: PAINT, only: HIGH });
  bar([[0, 0.52, -0.075], [0, 0.42, 0.1], [0, 0.52, 0.27], [0, 0.78, 0.385]], 0.018, '#fff', { role: PAINT, only: LOW }, 4);
  for (const x of [-0.055, 0.055]) {
    bar([[x * 0.6, crank.y, -0.02], [x, wheel, rear]], 0.01, '#fff', paint);
    if (!fine) continue;
    bar([[x * 0.4, 0.74, -0.155], [x, wheel, rear]], 0.008, '#fff', paint);
    bar([[x * 0.9, 0.68, 0.417], [x, 0.5, 0.47], [x, wheel, front]], 0.012, '#fff', paint, 3);
  }
  if (!fine) bar([neck, [0, wheel, front]], 0.02, '#fff', paint);
  // Saddle on its post, handlebar on its stem, grips.
  bar([seat, [0, saddle.y - 0.02, saddle.z]], 0.013, STEEL);
  add(new THREE.SphereGeometry(1, fine ? 12 : 6, fine ? 8 : 4).scale(0.085, 0.032, 0.13).translate(0, saddle.y - 0.015, saddle.z - 0.03), LEATHER);
  bar([[0, saddle.y, saddle.z + 0.02], [0, saddle.y - 0.008, saddle.z + 0.15]], 0.024, LEATHER);
  bar([[0, 0.93, 0.343], [0, grip.y - 0.015, 0.32]], 0.013, STEEL);
  bar([[-grip.x + 0.02, grip.y - 0.012, grip.z + 0.01], [-0.17, grip.y, 0.3], [0, grip.y - 0.015, 0.325], [0.17, grip.y, 0.3], [grip.x - 0.02, grip.y - 0.012, grip.z + 0.01]], 0.011, STEEL, {}, 4);
  for (const s of [-1, 1]) bar([[s * (grip.x - 0.035), grip.y - 0.01, grip.z + 0.045], [s * (grip.x + 0.035), grip.y - 0.014, grip.z - 0.05]], 0.017, BLACK);
  // Crank, chain case, pedals (right one is on -x: the rider looks along +z).
  for (const [s, turns] of [[1, LEFT], [-1, RIGHT]]) {
    box(0.014, crank.r, 0.024, s * 0.075, crank.y + (s * crank.r) / 2, 0, STEEL, { turns: CRANK });
    box(0.085, 0.02, 0.075, s * pedal, crank.y, 0, BLACK, { turns });
  }
  bar([[-0.05, crank.y + 0.035, 0.05], [-0.05, wheel + 0.02, rear]], 0.02, BLACK); bar([[-0.05, crank.y - 0.04, 0.03], [-0.05, wheel - 0.02, rear]], 0.012, BLACK);
  // Carrier, lights, and what some have: a basket in front, bags or a child's seat behind.
  for (const x of [-0.05, 0.05]) bar([[x, 0.74, -0.2], [x, 0.735, -0.62]], 0.007, BLACK);
  if (fine) for (const x of [-0.06, 0.06]) bar([[x, 0.735, -0.56], [x, wheel, rear]], 0.005, BLACK);
  box(0.05, 0.05, 0.05, 0, 0.8, 0.425, '#e8e6df', { role: FRONT_LIGHT });
  box(0.07, 0.035, 0.02, 0, 0.7, -0.635, '#8c1510', { role: REAR_LIGHT });
  const basket = (w, d, h, x, y, z) => {
    const g = new THREE.CylinderGeometry(0.72, 0.58, h, fine ? 14 : 6, 1, true).rotateY(Math.PI / 4).scale(w, 1, d);
    add(g.translate(x, y + h / 2, z), WICKER, { only: BASKET });
    if (fine) add(new THREE.CylinderGeometry(0.58, 0.58, 0.004, 14).scale(w, 1, d).translate(x, y + 0.004, z), WICKER, { only: BASKET });
  };
  basket(0.27, 0.2, 0.23, 0, 0.87, 0.55);
  for (const s of [-1, 1]) box(0.12, 0.3, 0.3, s * 0.13, 0.57, -0.45, BAG, { only: PANNIERS });
  box(0.24, 0.05, 0.24, 0, 0.8, -0.46, '#3c4147', { only: CHILD_SEAT }); box(0.26, 0.42, 0.045, 0, 1.0, -0.59, '#3c4147', { only: CHILD_SEAT });
  for (const s of [-1, 1]) { box(0.03, 0.14, 0.22, s * 0.125, 0.88, -0.47, '#3c4147', { only: CHILD_SEAT }); box(0.05, 0.3, 0.05, s * 0.125, 0.62, -0.4, '#3c4147', { only: CHILD_SEAT }); }
  return out;
}

const f = (v) => v.toFixed(4);
const VERTEX = /* glsl */`
attribute vec3 aKind; // role, what it turns with, what it belongs to
attribute vec4 aRide; // angle of the wheels, of the left crank, what this bike has, share dissolved
attribute vec3 aDye; attribute vec2 aLamp;
vec3 bikeTurn(vec3 p, float a) { float s = sin(a), c = cos(a); p.yz = vec2(p.y * c - p.z * s, p.z * c + p.y * s); return p; }
bool bikeHas() { return aKind.z < 0.5 || mod(floor(aRide.z / aKind.z), 2.0) > 0.5; }
vec3 bikePlace(vec3 p) {
  if (!bikeHas()) return vec3(0.0);
  if (aKind.y > 3.5) { // a pedal goes round with the crank and stays level
    float a = aRide.y + (aKind.y > 4.5 ? 3.14159 : 0.0);
    p.yz += ${f(BIKE.crank.r)} * vec2(cos(a), sin(a));
  } else if (aKind.y > 0.5) {
    vec3 o = aKind.y > 2.5 ? vec3(0.0, ${f(BIKE.crank.y)}, 0.0) : vec3(0.0, ${f(BIKE.wheel)}, aKind.y > 1.5 ? ${f(BIKE.front)} : ${f(BIKE.rear)});
    p = bikeTurn(p - o, aKind.y > 2.5 ? aRide.y : aRide.x) + o;
  }
  return p;
}`;

function material(rich, night) {
  const mat = rich ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.name = 'cyclists-bikes'; mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = night;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX}\nvarying float vGone, vRole; varying vec3 vLamp;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = aKind.y > 0.5 && aKind.y < 3.5 ? bikeTurn(normal, aKind.y > 2.5 ? aRide.y : aRide.x) : normal;')
      .replace('#include <begin_vertex>', `vec3 transformed = bikePlace(position);
        vGone = aRide.w; vRole = aKind.x;
        float away = max(0.0, 1.0 - dot(aLamp, aLamp) / 72.0);
        vLamp = vec3(1.0, 0.70, 0.38) * (0.12 + 0.88 * max(0.0, dot(normalize(mat3(instanceMatrix) * objectNormal), normalize(vec3(aLamp.x, 5.9 - transformed.y, aLamp.y))))) * away * away * 0.9;`)
      .replace('#include <color_vertex>', '#include <color_vertex>\nif (aKind.x > 0.5 && aKind.x < 1.5) vColor.rgb = aDye;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGone, vRole; varying vec3 vLamp; uniform float uNight;')
      .replace('#include <color_fragment>', `if (vGone > 0.005 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) < vGone) discard;
        #include <color_fragment>`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * vLamp * uNight;
        if (vRole > 1.5) totalEmissiveRadiance += (vRole > 2.5 ? vec3(1.6, 0.05, 0.03) : vec3(1.9, 1.8, 1.5)) * uNight;`);
  };
  mat.customProgramCacheKey = () => 'cyclists-bikes';
  return clearLens(mat);
}

/** Bikes as one instanced mesh of at most `most`. put(matrix, wheel, crank, has, gone, dye, lamp x, z). */
export function bikeMesh(ctx, night, fine, most, mat = material(ctx.quality === 'cinematic', night)) {
  const geo = mergeGeometries(parts(fine));
  const own = (key, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(most * size), size).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(key, a); return a; };
  const ride = own('aRide', 4), dye = own('aDye', 3), lamp = own('aLamp', 2), mesh = new THREE.InstancedMesh(geo, mat, most);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name = fine ? 'cyclists-bikes' : 'cyclists-bikes-far'; mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = fine;
  const depth = mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  depth.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX}`).replace('#include <begin_vertex>', 'vec3 transformed = bikePlace(position);'); };
  depth.customProgramCacheKey = () => 'cyclists-bikes-depth';
  let n = 0;
  return {
    mesh, mat,
    begin() { n = 0; },
    put(m, wheel, crank, has, gone, colour, lx, lz) {
      m.toArray(mesh.instanceMatrix.array, n * 16);
      ride.array.set([wheel, crank, has, gone], n * 4);
      colour.toArray(dye.array, n * 3);
      lamp.array[n * 2] = lx; lamp.array[n * 2 + 1] = lz;
      n++;
    },
    end() {
      mesh.count = n;
      for (const a of [mesh.instanceMatrix, ride, dye, lamp]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; }
    },
  };
}
