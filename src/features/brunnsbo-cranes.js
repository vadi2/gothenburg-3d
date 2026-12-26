// The yard of the crane firm by the river north-east of Brunnsbo (T72): masts and jibs of tower cranes, taken apart and laid in rows. Where they lie, how long and
// how wide they are is read off the city's aerial photo of 2025, to about half a metre; how high they are, off their shadows. One bay of a lattice, repeated along each piece.
import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FRAMES } from '../yards/brunnsbo-crane-yard.js';

const YELLOW = ['#d9a514', '#cf9a1a', '#e0b02c'], BLUE = ['#2f6ea8'], RUST = ['#8a5a3c'];
/** From, to (metres, east and south, the middle line), width, height of one piece, how many on top of each other, colours. */
export const PIECES = [
  // masts along the cars before the halls, two rows
  [[1421.9, -2582.2], [1435, -2579.5], 1.6, 1.6, 1, YELLOW], [[1421.6, -2580.7], [1434.8, -2577.4], 1.6, 1.6, 1, YELLOW],
  [[1437.9, -2577.2], [1450.2, -2574.8], 1.6, 1.6, 1, YELLOW], [[1437.7, -2575.7], [1450, -2572.3], 1.6, 1.6, 1, YELLOW],
  [[1441, -2593.4], [1455.2, -2589.9], 1.9, 1.9, 2, YELLOW], [[1443, -2590.2], [1440.2, -2580.8], 1.7, 1.7, 1, YELLOW],
  // jibs in the east
  [[1472.8, -2585.7], [1468.5, -2571.5], 1.3, 1.4, 2, YELLOW], [[1471.4, -2585], [1467.4, -2572.4], 0.9, 1, 1, BLUE],
  [[1486.5, -2589.5], [1485, -2582.2], 1.2, 1.3, 3, YELLOW], [[1484.8, -2589.3], [1483.4, -2582.3], 1.2, 1.3, 2, YELLOW], [[1483, -2589.2], [1481.6, -2582.8], 1.1, 1.3, 1, YELLOW],
  [[1482.8, -2580], [1479.2, -2568.8], 1.2, 1.3, 2, YELLOW], [[1481.1, -2579], [1478, -2570.5], 1.2, 1.3, 3, YELLOW], [[1478.5, -2578.5], [1476.5, -2571], 1.1, 1.3, 1, YELLOW],
  // thin ones along the fence to the street
  [[1409, -2599.2], [1427, -2604.5], 1, 1.1, 1, YELLOW], [[1417, -2600.2], [1431.5, -2604], 0.9, 1, 1, YELLOW],
  // short frames: by the masts, and one after the other along the lane in the west
  [[1436.3, -2588.8], [1437, -2584.6], 2, 1.6, 1, YELLOW], [[1435.9, -2578.8], [1436.9, -2575.4], 1.6, 2, 1, YELLOW], [[1452.4, -2573.7], [1456.6, -2570.4], 1.8, 1.2, 1, YELLOW],
  ...FRAMES,
  [[1382.7, -2564.8], [1389, -2564.8], 2.3, 2.4, 1, YELLOW], [[1383.8, -2553.9], [1390.3, -2553.9], 2.4, 2.4, 1, YELLOW], [[1384.3, -2550.6], [1390.7, -2550.6], 2.9, 2.4, 1, YELLOW],
  [[1382.2, -2583], [1383, -2579], 1.8, 1.8, 1, YELLOW], [[1384.4, -2582.5], [1391.5, -2580.3], 2.2, 1.6, 1, YELLOW], [[1382.2, -2571.5], [1388.6, -2570.8], 2, 1.4, 1, RUST], [[1383, -2561.3], [1389, -2561.3], 1.6, 1.3, 1, RUST],
];
const SEEN = 700, BASE = 0.2; // m: from how far away they are drawn; the timber they lie on

/** One bay, 1 x 1 x 1 m, its middle at the origin of x and z and its foot at y 0: four chords, a frame, and a diagonal on every side. */
function bay() {
  const parts = [], bar = (a, b, thick) => {
    const from = new Vector3(...a), way = new Vector3(...b).sub(from), long = way.length();
    parts.push(new BoxGeometry(thick, thick, long).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), way.normalize())).translate(...from.addScaledVector(way, long / 2).toArray()));
  };
  const corners = [[-0.46, 0.04], [0.46, 0.04], [0.46, 0.96], [-0.46, 0.96]];
  corners.forEach(([x, y], i) => {
    const [u, v] = corners[(i + 1) % 4];
    bar([x, y, -0.5], [x, y, 0.5], 0.08);
    bar([x, y, -0.46], [u, v, -0.46], 0.05);
    bar(i % 2 ? [x, y, -0.46] : [u, v, -0.46], i % 2 ? [u, v, 0.46] : [x, y, 0.46], 0.05);
  });
  return mergeGeometries(parts);
}

export default {
  name: 'brunnsbo-cranes',
  order: 41,
  init(ctx) {
    const bays = [], colour = new Color(), up = new Vector3(0, 1, 0);
    PIECES.forEach(([a, b, wide, high, stack, paints], k) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], long = Math.hypot(dx, dz), n = Math.max(1, Math.round(long / Math.max(wide, 1.3)));
      const turn = new Quaternion().setFromAxisAngle(up, Math.atan2(dx, dz)), y = ctx.heightAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + BASE;
      for (let s = 0; s < stack; s++) for (let i = 0; i <= n; i++) { // the last one, pressed flat, closes the open end
        const t = i < n ? (i + 0.5) / n : 1, deep = i < n ? long / n : 0.1;
        bays.push([new Matrix4().compose(new Vector3(a[0] + dx * t, y + s * (high + 0.1), a[1] + dz * t), turn, new Vector3(wide, high, deep)), paints[(k + s) % paints.length]]);
      }
      const u = dz / long * wide / 2, v = -dx / long * wide / 2;
      ctx.addCollider(Float64Array.of(a[0] + u, a[1] + v, b[0] + u, b[1] + v, b[0] - u, b[1] - v, a[0] - u, a[1] - v), 'landmark');
    });
    const mesh = new InstancedMesh(bay(), new MeshLambertMaterial(), bays.length);
    bays.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, colour.set(c)); });
    mesh.name = mesh.material.name = 'brunnsbo-cranes';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    ctx.scene.add(mesh);
    const { center, radius } = mesh.boundingSphere;
    ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < SEEN + radius; });
  },
};
