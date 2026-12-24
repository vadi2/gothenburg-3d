// The parked cars of the whole city as seen from the air and from far away: one plain shape of 20 triangles each, in tiles that never change.
// Up to HAND_OVER metres from the camera parked.js draws them properly, and these fold up in the vertex shader.
const TILE = 600;              // m
export const HAND_OVER = 250;  // m
const LEAST = 700, MOST = 2600, PER_METRE = 6; // m: how far they show from the street and at most, and how much further for every metre up

/** How far away from an eye that high above the ground a parked car, and the asphalt under it, is worth drawing. */
export const farReach = (height) => Math.min(MOST, Math.max(LEAST, height * PER_METRE));

/** A car of 4.6 x 1.8 x 1.5 m: sides, bonnet and boot, dark windows, roof. No underside, and no wheels, which are in the dark. */
function shape(THREE) {
  const position = [], normal = [], color = [];
  const quad = (a, b, c, d, shade) => {
    const u = b.map((v, k) => v - a[k]), v = d.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    for (const p of [a, b, c, a, c, d]) { position.push(...p); normal.push(...n.map((w) => w / l)); color.push(shade, shade, shade); }
  };
  /** Four sides and a lid between two rectangles: half width, back, front, height. */
  const box = ([w0, b0, f0, y0], [w1, b1, f1, y1], sides, lid) => {
    const lo = [[-w0, y0, f0], [w0, y0, f0], [w0, y0, b0], [-w0, y0, b0]], hi = [[-w1, y1, f1], [w1, y1, f1], [w1, y1, b1], [-w1, y1, b1]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo[i], lo[j], hi[j], hi[i], sides); }
    quad(...hi, lid);
  };
  box([0.89, -2.3, 2.28, 0.22], [0.84, -2.22, 2.1, 0.92], 1, 1);
  box([0.8, -2.1, 1.05, 0.92], [0.6, -1.75, 0.2, 1.48], 0.03, 1);
  const geo = new THREE.BufferGeometry();
  for (const [name, a] of [['position', position], ['normal', normal], ['color', color]]) geo.setAttribute(name, new THREE.Float32BufferAttribute(a, 3));
  return geo;
}

/** Generator: cars: [{ x, z, matrix, type, paint }], sizeOf(type): how much larger than the shape. Returns { show(eye, reach) }. */
export function* createParkedFar(ctx, cars, sizeOf) {
  const { THREE } = ctx, geo = shape(THREE), tiles = new Map();
  const mat = new THREE.MeshLambertMaterial({ name: 'parked-far', vertexColors: true });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `if (distance((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, cameraPosition) < ${HAND_OVER.toFixed(1)}) transformed = vec3(0.0);
      #include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.34, 0.39), 0.2);'); // the sky in the paint and the windows
  };
  for (const c of cars) {
    const key = `${Math.floor(c.x / TILE)},${Math.floor(c.z / TILE)}`;
    if (!tiles.has(key)) tiles.set(key, []);
    tiles.get(key).push(c);
  }
  const meshes = [];
  for (const list of tiles.values()) {
    const m = new THREE.InstancedMesh(geo, mat, list.length), to = m.instanceMatrix.array;
    list.forEach((c, i) => {
      const size = sizeOf(c.type);
      for (let k = 0; k < 16; k++) to[i * 16 + k] = c.matrix[k] * (k < 12 ? size[k >> 2] : 1);
      m.setColorAt(i, c.paint);
    });
    m.computeBoundingSphere();
    m.name = 'parked-far'; m.visible = false;
    ctx.scene.add(m);
    meshes.push(m);
    yield;
  }
  return {
    show(eye, reach) {
      for (const m of meshes) { const { center, radius } = m.boundingSphere; m.visible = Math.hypot(center.x - eye.x, center.z - eye.z) < radius + reach; }
    },
  };
}
