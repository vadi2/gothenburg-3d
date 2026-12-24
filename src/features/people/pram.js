import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clearLens } from '../../core/lens-fade.js';

// Prams: common in Haga and on Magasinsgatan. Two sorts share a chassis: a carrycot for a baby that lies down, and a seat that faces
// whoever pushes it, for one that sits in a footmuff. One instanced mesh; the vertex shader folds away the sort that is not
// shown, turns the wheels and sets the handle to the height of the parent's hands.
// Built around the parent: the origin is on the ground between their feet, z points ahead. Metres.
const GRIP = { y: 1.03, z: 0.34, half: 0.16 }; // where the hands of a parent of size 1 hold on: height, distance ahead, and to each side
export const POSE_PUSH = 2.7;            // both hands on the handle, + a quarter of how much higher it is than usual: see pplPose in people-body.js
const REACH = 95, MOST = 48;             // m from the camera; prams at once
const REAR = { z: 0.63, r: 0.145 }, FRONT = { z: 1.17, r: 0.105 };
const BOTH = 0, COT = 1, SEAT = 2;       // which sort a part belongs to
const PLAIN = 0, CLOTH = 1, LINING = 2;  // painted as it is; in the colour of this pram; dark inside of the hood
const METAL = '#3a3c40', RUBBER = '#1b1b1c', RIM = '#b9bcbe', FOAM = '#211d1b', MESH = '#25262a', SHEET = '#dcd8cd';

const CLOTHS = ['#24262b', '#24262b', '#25304a', '#6c6f70', '#8f8674', '#48513f', '#5d2f35', '#b3a68f', '#4c6470'];

/** Notes on a part: colour, role and sort; hub: [height, z] of the axle it turns about. */
export function part(geo, color, { role = PLAIN, sort = BOTH, hub = [0, 0] } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new THREE.Color(color);
  g.deleteAttribute('uv');
  const col = new Float32Array(n * 3), what = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { c.toArray(col, i * 3); what.set([role, sort, hub[0], hub[1]], i * 4); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aPart', new THREE.BufferAttribute(what, 4));
  return g;
}
/** Round tube through points, with soft corners. */
export function tube(points, r, steps = 10, sides = 6) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  return new THREE.TubeGeometry(curve, steps, r, sides);
}
/** Skin over a grid of points at(u, v), both 0 to 1. */
function skin(at, nu, nv) {
  const p = [], index = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...at(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}
/** Outline of a tub with well-rounded ends. */
function outline(u, half, long) {
  const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), soft = (v) => Math.sign(v) * Math.abs(v) ** 0.72;
  return [soft(c) * half, soft(s) * long];
}

/** Carrycot, or the same shape shorter, tipped back and raised as a seat. The head is at the far end, looking at the parent. */
function body(sort) {
  const cot = sort === COT, long = cot ? 0.39 : 0.32, half = cot ? 0.185 : 0.175, out = [];
  const add = (geo, color, role = PLAIN) => out.push(part(geo, color, { role, sort }));
  const walls = [[0.02, 0.8, -0.005], [0, 0.86, 0], [0.05, 0.95, 0], [0.13, 0.99, 0], [0.2, 1, 0], [0.215, 1.02, 0], [0.23, 1, 0]]; // height, size
  add(skin((u, v) => { const [y, k] = walls[Math.round(v * (walls.length - 1))], [x, z] = outline(1 - u, half * k, long * k); return [x, y, z]; }, 28, walls.length - 1), '#fff', CLOTH);
  add(skin((u, v) => { const [x, z] = outline(u, half * 0.8 * v, long * 0.8 * v); return [x, 0.02, z]; }, 20, 1), MESH);
  // The apron over the legs swells a little; past it the mattress and a pillow.
  const edge = cot ? 0.02 : -0.02;
  add(skin((u, v) => {
    const z = -long + v * (long + edge), w = half * (1 - Math.abs(z / long) ** 3.2) ** (1 / 2.6), a = u * 2 - 1;
    return [a * w, 0.225 + 0.055 * (1 - a * a) * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.7)) ** 0.7, z];
  }, 12, 9), '#fff', CLOTH);
  add(skin((u, v) => { const z = edge + v * (long * 0.94 - edge), w = half * 0.97 * (1 - Math.abs(z / long) ** 3.2) ** (1 / 2.6), a = u * 2 - 1; return [a * w, 0.16 + 0.03 * v, z]; }, 8, 5), SHEET);
  add(tube([[-half * 0.95, 0.24, edge], [-half * 0.5, 0.272, edge + 0.005], [0, 0.284, edge + 0.008], [half * 0.5, 0.272, edge + 0.005], [half * 0.95, 0.24, edge]], 0.011, 10, 5), SHEET); // turned-back blanket
  // The baby: a round cap and a bit of face, deep under the hood.
  add(new THREE.SphereGeometry(0.066, 12, 9).scale(0.92, 1, 1).translate(0, cot ? 0.235 : 0.275, 0.17), '#d9a98a');
  add(new THREE.SphereGeometry(0.073, 12, 6, 0, Math.PI * 2, 0, 1.7).rotateX(0.85).translate(0, cot ? 0.238 : 0.28, 0.178), cot ? '#cfc3ae' : '#a8553f');
  // The hood: bows that swing about a hinge on each side, with cloth that sags between them.
  const hinge = [0.215, cot ? 0.05 : 0.02], tall = cot ? 0.33 : 0.36, open = cot ? 1.75 : 1.95, bows = 4;
  const bow = (u, v, swell = 0) => {
    const a = Math.PI * u, turn = v * open, k = Math.abs(Math.sin(v * bows * Math.PI)), r = tall * (1 - 0.035 * k) + swell;
    const up = Math.sin(a) ** 0.62, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * (half * 1.03 + swell);
    return [x, hinge[0] + r * up * Math.sin(turn), hinge[1] + r * up * Math.cos(turn) * (1 - 0.06 * Math.cos(turn))];
  };
  add(skin((u, v) => bow(1 - u, v), 20, 16), '#fff', CLOTH);
  add(skin((u, v) => bow(u, v, -0.008), 14, 8), '#fff', LINING);
  add(tube(Array.from({ length: 11 }, (_, i) => bow(i / 10, 1, 0.002)), 0.007, 20, 5), FOAM);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 10).rotateZ(Math.PI / 2).translate(s * (half * 1.03 + 0.008), hinge[0], hinge[1]), METAL);
  const place = cot ? new THREE.Matrix4().makeTranslation(0, 0.6, 0.93)
    : new THREE.Matrix4().makeRotationX(-0.5).setPosition(0, 0.6, 0.9);
  for (const g of out) g.applyMatrix4(place);
  return out;
}

function chassis() {
  const out = [], add = (geo, color, more) => out.push(part(geo, color, more));
  const w = 0.255, { y, z } = GRIP;
  add(tube([[-w, y - 0.16, z + 0.115], [-w, y - 0.03, z + 0.025], [-w + 0.045, y, z], [0, y, z - 0.004], [w - 0.045, y, z], [w, y - 0.03, z + 0.025], [w, y - 0.16, z + 0.115]], 0.0155, 26, 7), FOAM);
  for (const s of [-1, 1]) {
    add(tube([[s * w, y - 0.14, z + 0.1], [s * w, 0.56, 0.68], [s * 0.225, 0.3, 0.95], [s * 0.2, FRONT.r + 0.05, FRONT.z - 0.03]], 0.0125, 12, 6), METAL);
    add(tube([[s * 0.245, 0.58, 0.8], [s * 0.255, 0.36, 0.7], [s * 0.262, REAR.r, REAR.z]], 0.0115, 6, 6), METAL);
    add(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 10).rotateZ(Math.PI / 2).translate(s * 0.25, 0.575, 0.72), FOAM);
    for (const [x, { z: hubZ, r }, wide] of [[s * 0.29, REAR, 0.021], [s * 0.2, FRONT, 0.019]]) {
      const hub = [r, hubZ], at = (g) => g.rotateY(Math.PI / 2).translate(x, r, hubZ);
      add(at(new THREE.TorusGeometry(r - wide, wide, 7, 22)), RUBBER, { hub });
      add(at(new THREE.TorusGeometry(r - wide * 2.1, 0.008, 5, 20)), RIM, { hub });
      add(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 8).rotateZ(Math.PI / 2).translate(x, r, hubZ), FOAM, { hub });
      for (let k = 0; k < 5; k++) add(new THREE.BoxGeometry(0.012, r - wide * 2, 0.016).translate(0, (r - wide * 2) / 2, 0).rotateX((k / 5) * Math.PI * 2).translate(x, r, hubZ), RIM, { hub });
    }
  }
  add(new THREE.CylinderGeometry(0.009, 0.009, 0.56, 6).rotateZ(Math.PI / 2).translate(0, REAR.r, REAR.z), METAL);
  add(new THREE.CylinderGeometry(0.009, 0.009, 0.4, 6).rotateZ(Math.PI / 2).translate(0, FRONT.r + 0.05, FRONT.z - 0.03), METAL);
  // Shopping basket of dark net, open at the top.
  add(skin((u, v) => { const [x, dz] = outline(1 - u, 0.2 * (0.94 + 0.06 * v), 0.25 * (0.88 + 0.12 * v)); return [x, 0.235 + v * (0.1 + 0.035 * (dz / 0.25) ** 2), 0.88 + dz]; }, 20, 1), MESH);
  add(skin((u, v) => { const [x, dz] = outline(u, 0.188 * v, 0.22 * v); return [x, 0.235, 0.88 + dz]; }, 16, 1), MESH);
  return out;
}

const VERTEX = /* glsl */`
attribute vec4 aPart, aPram; // role, sort, axle y and z | sort shown, turn of the wheels, share dissolved, height of the hands
attribute vec3 aDye; attribute vec2 aLamp;
vec3 pramTurn(vec3 p, bool at) {
  if (aPart.z > 0.0) {
    float a = aPram.y / aPart.z, s = sin(a), c = cos(a);
    vec3 o = at ? vec3(0.0, aPart.zw) : vec3(0.0);
    p -= o; p.yz = mat2(c, s, -s, c) * p.yz; p += o;
  }
  return p;
}
vec3 pramPlace(vec3 p) {
  if (aPart.y > 0.5 && abs(aPart.y - aPram.x) > 0.5) return vec3(0.0);
  p = pramTurn(p, true);
  if (aPart.y < 0.5) p.y += (aPram.w - ${GRIP.y.toFixed(3)}) * smoothstep(0.62, ${(GRIP.y - 0.05).toFixed(3)}, p.y);
  return p;
}`;

function material(rich, night, name) {
  const mat = rich ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.name = name; mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = night;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTEX}\nvarying float vGone; varying vec3 vLamp;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = pramTurn(normal, false);')
      .replace('#include <begin_vertex>', `vec3 transformed = pramPlace(position);
        vGone = aPram.z;
        vec3 toLamp = vec3(aLamp.x, 5.9 - transformed.y, aLamp.y);
        float away = max(0.0, 1.0 - dot(aLamp, aLamp) / 72.0);
        vLamp = vec3(1.0, 0.70, 0.38) * (0.12 + 0.88 * max(0.0, dot(normalize(mat3(instanceMatrix) * objectNormal), normalize(toLamp)))) * away * away * 0.9;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        if (aPart.x > 0.5) vColor.rgb = aPart.x > 1.5 ? aDye * 0.4 : aDye;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGone; varying vec3 vLamp; uniform float uNight;')
      .replace('#include <color_fragment>', `if (vGone > 0.005 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) < vGone) discard;
        #include <color_fragment>`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vLamp * uNight;');
  };
  mat.customProgramCacheKey = () => 'prams';
  return clearLens(mat); // goes together with whoever pushes it
}

/** Which pram, if any, goes with parent p: sort and colour hang on who it is. */
export function choosePram(p) {
  const r = (k) => (p.seed * k) % 1;
  return { sort: r(17.9) < 0.45 ? COT : SEAT, dye: new THREE.Color(CLOTHS[(r(29.3) * CLOTHS.length) | 0]), tilt: null, x: 0, z: 0, shift: 0, hands: 0 };
}

/** Is it more than a step away from where it was drawn last? Then the height of its wheels from back then means nothing. */
export function moved(it, x, z) {
  const far = Math.abs(x - it.x) + Math.abs(z - it.z) > 1;
  it.x = x; it.z = z;
  return far;
}

/** Draws things on wheels in one go. put(sort, turn of the wheels, share dissolved, height of the handle, dye, lamp x, z) after
 *  writing the 16 numbers of the matrix to m, from n() * 16 on. */
export function wheeled(ctx, night, parts, name, MOST) {
  const geo = mergeGeometries(parts);
  const own = (key, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MOST * size), size).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(key, a); return a; };
  const pram = own('aPram', 4), dye = own('aDye', 3), lamp = own('aLamp', 2);
  const mesh = new THREE.InstancedMesh(geo, material(ctx.quality === 'cinematic', night, name), MOST);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name = name; mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const depth = mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  depth.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX}`).replace('#include <begin_vertex>', 'vec3 transformed = pramPlace(position);');
  };
  depth.customProgramCacheKey = () => 'prams-depth';
  let n = 0;
  return {
    mesh, m: mesh.instanceMatrix.array,
    n: () => n,
    begin() { n = 0; },
    put(sort, turn, gone, high, colour, lx, lz) {
      const a = pram.array, i = n * 4;
      a[i] = sort; a[i + 1] = turn; a[i + 2] = gone; a[i + 3] = high;
      colour.toArray(dye.array, n * 3);
      lamp.array[n * 2] = lx; lamp.array[n * 2 + 1] = lz;
      n++;
    },
    end() {
      mesh.count = n;
      for (const a of [mesh.instanceMatrix, pram, dye, lamp]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; }
    },
  };
}

export function createPrams(ctx, night) {
  const all = wheeled(ctx, night, [...chassis(), ...body(COT), ...body(SEAT)], 'prams', MOST), { m } = all;
  const spots = [], shown = ctx.pramSpots = []; // where they stand: sky-contact.js puts a soft shadow there
  return {
    mesh: all.mesh,
    begin() { all.begin(); shown.length = 0; },
    /** The pram of p, who stands at (x, y, z) facing h, d metres from the camera. ground(x, z): height of what is drawn there. */
    add(g, p, x, y, z, h, d, dt, ground) {
      const n = all.n();
      if (d > REACH || n === MOST) return;
      const { sort, dye: c, shift } = p.pram, sin = Math.sin(h), cos = Math.cos(h), rear = REAR.z + shift, front = FRONT.z + shift, high = GRIP.y * p.size, y0 = ground(x + sin * rear, z + cos * rear), y1 = ground(x + sin * front, z + cos * front);
      // Rolls up and down kerbs instead of jumping; but whoever was out of sight and is somewhere else now starts afresh.
      if (!p.pram.tilt || moved(p.pram, x, z)) p.pram.tilt = [y0, y1];
      const t = p.pram.tilt, k = Math.min(1, dt * 10);
      t[0] += (y0 - t[0]) * k; t[1] += (y1 - t[1]) * k;
      const slope = Math.max(-0.35, Math.min(0.35, (t[1] - t[0]) / (front - rear))), l = 1 / Math.hypot(1, slope), base = t[0] - slope * REAR.z, o = n * 16;
      // On a slope it tilts: the handle stays as far ahead as the arms like it, and the hands follow it up and down.
      p.pram.shift = GRIP.z * (p.size - l) + slope * l * high;
      p.pram.hands = Math.max(-0.25, Math.min(0.25, (base + l * (high + slope * GRIP.z) - y) / p.size - GRIP.y));
      m[o] = cos; m[o + 1] = 0; m[o + 2] = -sin; m[o + 3] = 0;
      m[o + 4] = -sin * slope * l; m[o + 5] = l; m[o + 6] = -cos * slope * l; m[o + 7] = 0;
      m[o + 8] = sin * l; m[o + 9] = slope * l; m[o + 10] = cos * l; m[o + 11] = 0;
      m[o + 12] = x + sin * shift; m[o + 13] = base; m[o + 14] = z + cos * shift; m[o + 15] = 1;
      const spot = (spots[n] ??= {}), mid = (rear + front) / 2;
      spot.x = x + sin * mid; spot.y = (t[0] + t[1]) / 2; spot.z = z + cos * mid; spot.h = h;
      if (g.shown > 0.5 && p.gone < 0.5) shown.push(spot);
      all.put(sort, (g.phase / (Math.PI * 2)) * 1.42, 1 - g.shown * (1 - p.gone), high, c, g.lx - x, g.lz - z);
    },
    end: all.end,
  };
}
export { GRIP };
