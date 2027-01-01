// The parked cars of the whole city as seen from the air and from far away: one of three plain shapes of 18 to 34 triangles, in tiles that never change.
// Up to HAND_OVER metres from the camera parked.js draws them properly, and these fold up in the vertex shader.
import { PART } from './models.js';

const TILE = 600;              // m
export const HAND_OVER = 250;  // m
const LEAST = 700, MOST = 1900, PER_METRE = 6; // m: how far they show at least (from the street) and at most; in between, this many metres for every metre of height. At MOST a car is 1.5 pixels long

/** How far away from an eye that high above the ground a parked car, and the asphalt under it, is worth drawing. */
export const farReach = (height) => Math.min(MOST, Math.max(LEAST, height * PER_METRE));

/** Collects the triangles of plain car shapes, here and in parked.js. */
export function boxes() {
  const position = [], normal = [], color = [], part = [];
  const quad = (a, b, c, d, shade, p) => {
    const [ux, uy, uz] = b.map((v, k) => v - a[k]), [vx, vy, vz] = d.map((v, k) => v - a[k]), n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n);
    for (const q of [a, b, c, a, c, d]) { position.push(...q); normal.push(...n.map((v) => v / l)); color.push(shade, shade, shade); part.push(p); }
  };
  /** Four sides and a lid between two rectangles: half width, back, front, height. lid: its shade, false: none; aside: m to the left. */
  const box = ([w0, b0, f0, y0], [w1, b1, f1, y1], sides, p, lid = sides, aside = 0) => {
    const [lo, hi] = [[w0, b0, f0, y0], [w1, b1, f1, y1]].map(([w, b, f, y]) => [[aside - w, y, f], [aside + w, y, f], [aside + w, y, b], [aside - w, y, b]]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[i], lo[j], hi[j], hi[i], sides, p); }
    if (lid !== false) quad(...hi, lid, p);
  };
  return { position, normal, color, part, box };
}

/** A car of 4.6 x 1.8 x 1.5 m: sides, bonnet and boot, dark windows, roof. No underside, and no wheels, which are in the dark. */
function car() {
  const made = boxes(), { box } = made;
  box([0.89, -2.3, 2.28, 0.22], [0.84, -2.22, 2.1, 0.92], 1);
  box([0.8, -2.1, 1.05, 0.92], [0.6, -1.75, 0.2, 1.48], 0.03, undefined, 1); // dark windows, painted roof
  return made;
}

function shape(THREE, { position, normal, color }) {
  const geo = new THREE.BufferGeometry();
  for (const [name, a] of [['position', position], ['normal', normal], ['color', color]]) geo.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
  return geo;
}

/** A lorry, a tractor or a trailer, as large as the car above: a box over a dark gap with the wheels. */
export function crate() {
  const made = boxes();
  made.box([0.8, -2.2, 2.2, 0.06], [0.8, -2.2, 2.2, 0.42], 0.012, PART.FIXED, false);
  made.box([0.9, -2.3, 2.3, 0.42], [0.9, -2.3, 2.3, 1.5], 1, PART.PAINTED);
  return made;
}

/** A bus: the same with dark windows all around. */
export function coach() {
  const made = boxes();
  made.box([0.8, -2.2, 2.2, 0.06], [0.8, -2.2, 2.2, 0.2], 0.012, PART.FIXED, false);
  made.box([0.9, -2.3, 2.3, 0.2], [0.9, -2.3, 2.3, 0.62], 1, PART.PAINTED, false);
  made.box([0.89, -2.29, 2.29, 0.62], [0.87, -2.28, 2.27, 1.3], 0.02, PART.FIXED, false);
  made.box([0.87, -2.28, 2.27, 1.3], [0.84, -2.25, 2.2, 1.5], 1, PART.PAINTED);
  return made;
}

/** Which of these plain shapes a vehicle has: 0 a car, 1 a crate, 2 a bus. */
export const plainShape = ({ tall, bus }) => (bus ? 2 : tall ? 1 : 0);

/** Generator: cars: [{ x, z, at, type, paint, farPaint }], matrices: 16 numbers from `at` on for each, sizeOf(type): how much larger than the shape. Returns the meshes, one a tile; parked.js shows those within farReach. */
export function* createParkedFar(ctx, cars, matrices, sizeOf) {
  const { THREE } = ctx, geos = [shape(THREE, car()), shape(THREE, crate()), shape(THREE, coach())], tiles = new Map();
  const mat = new THREE.MeshLambertMaterial({ name: 'parked-far', vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `if (distance((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, cameraPosition) < ${HAND_OVER.toFixed(1)}) transformed = vec3(0.0);
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.34, 0.39), 0.2);'); // the sky in the paint and the windows
  };
  for (const c of cars) {
    const key = `${Math.floor(c.x / TILE)},${Math.floor(c.z / TILE)},${plainShape(c.type.spec)}`;
    if (!tiles.has(key)) tiles.set(key, []);
    tiles.get(key).push(c);
  }
  const meshes = [];
  for (const list of tiles.values()) {
    const m = new THREE.InstancedMesh(geos[plainShape(list[0].type.spec)], mat, list.length), to = m.instanceMatrix.array;
    list.forEach((c, i) => {
      const size = sizeOf(c.type);
      for (let k = 0; k < 16; k++) to[i * 16 + k] = matrices[c.at + k] * (k < 12 ? size[k >> 2] : 1);
      m.setColorAt(i, c.farPaint ?? c.paint);
    });
    m.computeBoundingSphere();
    m.name = 'parked-far'; m.visible = false;
    m.userData.noTile = true; // perf.js would hide them from some 600 m on
    m.userData.still = true;
    ctx.scene.add(m);
    meshes.push(m);
    yield;
  }
  return meshes;
}
