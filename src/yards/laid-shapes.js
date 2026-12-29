// Rails, posts and kerbs laid along lines that were read off a map, all in one mesh a place.
import { loose } from '../core/quick-shapes.js';

/** Points along a line, about `step` metres apart, with every corner among them. */
export function along(line, step) {
  const out = [line.slice(0, 2)];
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [ax, az, bx, bz] = line.slice(i, i + 4), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / step));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

/** An empty mesh to lay shapes of quick-shapes.js into. lay(shape, axis, a, b, hex): one that is long along `axis`, with its middle between a and b. show(ctx, name, seen): puts it all in the city, drawn within `seen` metres. */
export function laidShapes(THREE) {
  const position = [], normal = [], color = [], paint = new THREE.Color();
  const m = new THREE.Matrix4(), turn = new THREE.Quaternion(), way = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), mid = new THREE.Vector3();
  const lay = (shape, axis, a, b, hex) => {
    m.compose(mid.addVectors(a, b).multiplyScalar(0.5), turn.setFromUnitVectors(axis, way.subVectors(b, a).normalize()), one);
    const [p, n] = loose(shape.pos, shape.nor, shape.index, m);
    paint.set(hex);
    for (let i = 0; i < p.length; i += 3) { position.push(p[i], p[i + 1], p[i + 2]); normal.push(n[i], n[i + 1], n[i + 2]); color.push(paint.r, paint.g, paint.b); }
  };
  const show = (ctx, name, seen) => {
    const g = new THREE.BufferGeometry();
    for (const [key, list] of Object.entries({ position, normal, color })) g.setAttribute(key, new THREE.Float32BufferAttribute(list, 3));
    g.computeBoundingSphere();
    const material = new THREE.MeshLambertMaterial({ vertexColors: true }), mesh = new THREE.Mesh(g, material), { center } = g.boundingSphere;
    Object.assign(mesh, { name, castShadow: true, receiveShadow: true });
    mesh.userData.noTile = true;
    ctx.scene.add(mesh);
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));
    ctx.onUpdate(() => { mesh.visible = center.distanceTo(ctx.camera.position) < seen; });
  };
  return { lay, show };
}
