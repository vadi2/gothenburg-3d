// What stands in rows on the yards of a port: containers in stacks, and new cars that wait for their ship (T61). The lists come from pipeline/port_goods.py.
import * as THREE from 'three';
import { pointInRing, rng } from '../core/geo.js';
import { boxes } from '../traffic/parked-far.js';

export const WIDE = 2.44, TALL = 2.59, LONG = 12.19, SHORT = 6.06; // m: a container
const LOWER = 0.22;                     // share of the stacks that are one container lower than those round them, by lot
const TILE = 160, NEAR = 260, FAR = 2600; // m: the cars are drawn in squares; from NEAR on the cars are plain, from FAR on nobody sees them
const ASPHALT = 0.12, COURT = 0.2;       // m: the asphalt and the COURTS of far-yards.js above the ground
const SHADES = { W: '#c9cac5', G: '#8f9495', K: '#44484a', R: '#96463d', O: '#b0704a', N: '#7d5348', Y: '#b8a478', L: '#5f8260', T: '#558583', B: '#486589', D: '#354154' };
const PAINTS = { W: '#e6e7e5', G: '#858b8f', K: '#202327', R: '#971b1e', B: '#2f4b74' };
export const paintOf = (letter) => PAINTS[letter] ?? PAINTS.W;

/** How high the ground is drawn, once the outskirts stand: function(x, z), courts: what the COURTS of src/yards/far/<place>.js there are. */
export const floorOver = (ctx, courts) => { const rings = courts.map(([, ring]) => ring.flat()); return (x, z) => ctx.terrain.drawnAt(x, z) + (rings.some((ring) => pointInRing(x, z, ring)) ? COURT : ASPHALT); };

/** One spot for each letter of a row: x, z, the letter, its place in the row. */
export const spotsOf = (x, z, turn, pitch, word) => [...word].map((letter, k) => { const s = (k - (word.length - 1) / 2) * pitch, a = turn * Math.PI / 180; return { x: x + s * Math.cos(a), z: z + s * Math.sin(a), letter, k }; });
/** The four corners of the ground under a row, for ctx.addCollider. */
export const footOf = (x, z, turn, long, wide) => {
  const a = turn * Math.PI / 180, c = Math.cos(a) * long / 2, s = Math.sin(a) * long / 2, u = -Math.sin(a) * wide / 2, v = Math.cos(a) * wide / 2;
  return [x - c - u, z - s - v, x + c - u, z + s - v, x + c + u, z + s + v, x - c + u, z - s + v];
};
export const longOf = (letter) => (letter === letter.toUpperCase() ? LONG : SHORT);

/** Things in squares of TILE m: [things of one square, ...]. */
function squares(things) {
  const tiles = new Map();
  for (const t of things) { const key = `${Math.floor(t.x / TILE)},${Math.floor(t.z / TILE)}`; if (!tiles.has(key)) tiles.set(key, []); tiles.get(key).push(t); }
  return [...tiles.values()];
}

function instances(name, geometry, material, things, place, colour, more) {
  const mesh = new THREE.InstancedMesh(geometry, material, things.length), m = new THREE.Matrix4(), c = new THREE.Color();
  things.forEach((t, i) => { mesh.setMatrixAt(i, place(m, t)); mesh.setColorAt(i, colour(c, t)); });
  mesh.computeBoundingSphere();
  return Object.assign(mesh, { name, receiveShadow: true, ...more });
}

/** The containers, one mesh: perf.js cuts it into tiles. */
export function containers(rows, floor) {
  const lot = rng(6151), all = [], turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3();
  const top = rows.map((r) => r[5]).join('').toUpperCase();
  for (const [x, z, way, pitch, tiers, word] of rows) for (const spot of spotsOf(x, z, way, pitch, word)) {
    const high = tiers > 1 && lot() < LOWER ? tiers - 1 : tiers, y = floor(spot.x, spot.z), long = longOf(spot.letter);
    for (let k = 0; k < high; k++) all.push({ x: spot.x, z: spot.z, y: y + k * TALL, way, long, worn: 0.82 + 0.3 * lot(), letter: k === high - 1 ? spot.letter.toUpperCase() : top[Math.floor(lot() * top.length)] }); // only the uppermost one is seen on the photo
  }
  const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  return instances('port-containers', geometry, sheet(), all,
    (m, t) => m.compose(at.set(t.x, t.y, t.z), turn.setFromAxisAngle(up, -t.way * Math.PI / 180), size.set(t.long, TALL - 0.02, WIDE)),
    (c, t) => c.set(SHADES[t.letter]).multiplyScalar(t.worn), { castShadow: true });
}

/** Corrugated sheet in a frame: ribs on all sides but the doors, the bars of those, dirt. All by the shader, for there are thousands. */
function sheet() {
  const mat = new THREE.MeshLambertMaterial({ name: 'port-containers' });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot; varying vec3 vSide; varying vec3 vSize; varying float vLot;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vSpot = position * vSize; vSide = normal; vLot = fract(dot(instanceMatrix[3].xyz, vec3(0.137, 0.731, 0.219)));`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSpot; varying vec3 vSide; varying vec3 vSize; varying float vLot;
      float spotOf(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
      float dirt(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(spotOf(i), spotOf(i + vec2(1, 0)), f.x), mix(spotOf(i + vec2(0, 1)), spotOf(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 side = abs(vSide);
      bool end = side.x > 0.5, roof = side.y > 0.5;
      vec2 on = end ? vec2(vSpot.z + vSize.z * 0.5, vSpot.y) : roof ? vec2(vSpot.x + vSize.x * 0.5, vSpot.z + vSize.z * 0.5) : vec2(vSpot.x + vSize.x * 0.5, vSpot.y);
      vec2 full = end ? vSize.zy : roof ? vSize.xz : vSize.xy;
      vec2 rim = min(on, full - on);
      float px = max(fwidth(on.x), fwidth(on.y)), edge = min(rim.x, rim.y), inside = smoothstep(0.09 - px, 0.09 + px, edge);
      float wave = sin(on.x * 6.2832 / 0.28), ribs = (1.0 - smoothstep(0.06, 0.16, px)) * inside;
      if (end && vSide.x > 0.0) { // the doors: a seam in the middle and four bars
        float bar = min(abs(abs(on.x - full.x * 0.5) - 0.32), abs(abs(on.x - full.x * 0.5) - 0.86));
        diffuseColor.rgb *= mix(1.0, 0.55, 1.0 - smoothstep(0.012, 0.012 + px, abs(on.x - full.x * 0.5)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42), (1.0 - smoothstep(0.02, 0.02 + px, bar)) * 0.8 * inside);
      } else diffuseColor.rgb *= 1.0 + wave * ribs * (roof ? 0.09 : 0.17);
      diffuseColor.rgb *= mix(0.72, 1.0, inside);
      float worn = dirt(on * vec2(1.3, 0.9) + vLot * 91.0) * 0.6 + dirt(on * vec2(9.0, 2.0) + vLot * 57.0) * 0.4;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.075, 0.05), smoothstep(0.62, 0.95, worn) * 0.55);
      diffuseColor.rgb *= 0.86 + 0.24 * worn;`);
  };
  return mat;
}

/** A car of 4.6 x 1.8 x 1.5 m: near by with wheels, lamps and a boot, from afar only body, windows and roof. */
function car(near) {
  const made = boxes(), { box } = made, DARK = 0.012;
  box([0.8, -2.2, 2.2, 0.05], [0.8, -2.2, 2.2, 0.3], DARK, undefined, false); // the shade under it
  if (near) for (const z of [-1.35, 1.38]) box([0.9, z - 0.33, z + 0.33, 0], [0.91, z - 0.31, z + 0.31, 0.62], DARK, undefined, false);
  box([0.84, -2.2, 2.2, 0.22], [0.89, -2.3, 2.28, 0.55], 1, undefined, false);
  box([0.89, -2.3, 2.28, 0.55], [0.82, -2.2, 2.06, 0.94], 1);
  if (near) for (const s of [-1, 1]) for (const [z, y, shade] of [[2.2, 0.62, 0.75], [-2.3, 0.7, 0.18]]) lamp(box, s * 0.62, z, y, shade);
  box([0.8, -2.12, 1.05, 0.94], [0.65, -1.8, 0.22, 1.38], 0.02, undefined, false);
  box([0.67, -1.88, 0.26, 1.38], [0.56, -1.7, 0.1, 1.5], 1);
  if (near) for (const [low, high] of [[-1.95, -1.68], [-1.1, -1], [-0.16, -0.12]]) box([0.808, low - 0.05, low + 0.05, 0.94], [0.662, high - 0.05, high + 0.05, 1.4], 0.8, undefined, false); // between the windows
  const geometry = new THREE.BufferGeometry();
  for (const [name, a] of [['position', made.position], ['normal', made.normal], ['color', made.color]]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
  return geometry;
}
/** boxes() are the same to the left and to the right: this one is moved aside. */
function lamp(box, x, z, y, shade) { box([0.17, z - 0.05, z + 0.07, y], [0.17, z - 0.05, z + 0.05, y + 0.14], shade, undefined, shade, x); }

/** New cars, [{ x, z, turn, letter, size: [width, height, length] of the shape's }], a near and a far mesh for each square. Returns [[near, far], ...]: show one of the two, see showCars. */
export function newCars(cars, floor) {
  const material = new THREE.MeshLambertMaterial({ name: 'port-cars', vertexColors: true }), shapes = [car(true), car(false)];
  material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.34, 0.39), 0.16);'); }; // the sky in the paint and the windows
  const turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3();
  return squares(cars).map((list) => shapes.map((geometry, i) => instances('port-cars', geometry, material, list,
    (m, t) => m.compose(at.set(t.x, floor(t.x, t.z), t.z), turn.setFromAxisAngle(up, t.rot), size.set(...t.size)),
    (c, t) => c.set(paintOf(t.letter)), { castShadow: !i, visible: false, userData: { noTile: true } })));
}

/** Shows of each square the mesh that is right from there. */
export function showCars(pairs, eye) {
  for (const [near, far] of pairs) {
    const { center, radius } = near.boundingSphere, away = center.distanceTo(eye) - radius;
    near.visible = away < NEAR; far.visible = away >= NEAR && away < FAR;
  }
}
