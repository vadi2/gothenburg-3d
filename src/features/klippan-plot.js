// The cleared plot before Kungsladugården's manor house at Klippan: low kerbs of concrete left from what stood there, and a railing of
// galvanised tube along the lane. The lines are read off the city's aerial photo of 2025 (CC0), the look off street photos (docs/reference/worst-first.md);
// the heights are guesses. Its bare stone is in the data: CLEARED in pipeline/asphalt_yards.py.
import { box, cylinder, loose } from '../core/quick-shapes.js';

const RAILING = [-3430, 1945, -3421, 1952.4, -3412.6, 1959.4]; // x, z, x, z, ...
const KERBS = [
  [-3419.5, 1918.6, -3414, 1924.2, -3425.8, 1933.5],
  [-3428.5, 1940, -3420, 1946.6, -3411.5, 1953.3, -3402, 1959.6],
  [-3372.5, 1922.5, -3366.5, 1926.5, -3361.5, 1929.4],
  [-3386.8, 1936.5, -3382.2, 1930.8],
];
const HIGH = 1, TUBE = 0.024, BAY = 2.2, DEEP = 0.4; // m
const KERB = { wide: 0.16, high: 0.18, long: 1.0 };  // m
const ZINC = '#9aa0a1', CONCRETE = ['#a39f96', '#98948b', '#aca89f'];
const SEEN = 260; // m

/** Points along a line, about `step` metres apart, with every corner among them. */
function along(line, step) {
  const out = [line.slice(0, 2)];
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [ax, az, bx, bz] = line.slice(i, i + 4), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

export default {
  name: 'klippan-plot',
  order: 98.7, // the ground is level under the streets
  init(ctx) {
    const { THREE, scene, camera } = ctx, position = [], normal = [], color = [], paint = new THREE.Color();
    const m = new THREE.Matrix4(), turn = new THREE.Quaternion(), way = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), mid = new THREE.Vector3();
    /** A shape that is long along `axis`, laid from a to b. */
    const lay = (shape, axis, a, b, hex) => {
      m.compose(mid.addVectors(a, b).multiplyScalar(0.5), turn.setFromUnitVectors(axis, way.subVectors(b, a).normalize()), one);
      const [p, n] = loose(shape.pos, shape.nor, shape.index, m);
      paint.set(hex);
      for (let i = 0; i < p.length; i += 3) { position.push(p[i], p[i + 1], p[i + 2]); normal.push(n[i], n[i + 1], n[i + 2]); color.push(paint.r, paint.g, paint.b); }
    };
    const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), at = ([x, z], up) => new THREE.Vector3(x, ctx.heightAt(x, z) + up, z);
    const tube = (a, b) => lay(cylinder(TUBE, TUBE, a.distanceTo(b), 7), Y, a, b, ZINC);

    const posts = along(RAILING, BAY), items = [];
    posts.forEach((p, i) => {
      tube(at(p, -DEEP), at(p, HIGH));
      const next = posts[i + 1];
      if (!next) return;
      for (const h of [HIGH, HIGH / 2]) tube(at(p, h), at(next, h));
      const dx = next[0] - p[0], dz = next[1] - p[1];
      items.push({ x: p[0] + dx / 2, z: p[1] + dz / 2, rot: Math.atan2(-dz, dx), half: Math.hypot(dx, dz) / 2 });
    });
    ctx.posts?.push({ kind: 'fence', items, parts: ({ half }) => [[-half, 0, half, 0, 0.06]] });

    let laid = 0;
    for (const line of KERBS) {
      const stones = along(line, KERB.long);
      for (let i = 0; i + 1 < stones.length; i++) {
        const up = KERB.high / 2 - 0.12, a = at(stones[i], up), b = at(stones[i + 1], up); // half of it in the ground
        lay(box(KERB.wide, KERB.high + 0.24, a.distanceTo(b) - 0.012), Z, a, b, CONCRETE[laid++ % CONCRETE.length]);
      }
    }

    const g = new THREE.BufferGeometry();
    for (const [name, list] of Object.entries({ position, normal, color })) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    g.computeBoundingSphere();
    const material = new THREE.MeshLambertMaterial({ vertexColors: true }), mesh = new THREE.Mesh(g, material), { center } = g.boundingSphere;
    Object.assign(mesh, { name: 'klippan-plot', castShadow: true, receiveShadow: true });
    mesh.userData.noTile = true;
    scene.add(mesh);
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));

    ctx.onUpdate(() => { mesh.visible = center.distanceTo(camera.position) < SEEN; });
  },
};
