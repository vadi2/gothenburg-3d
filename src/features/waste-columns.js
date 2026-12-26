// The columns over waste containers that are sunk into the ground (T73): narrow ones of steel with a hatch, wide round ones with a lid. Where they stand: yards/slatta-damm-waste.js.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NARROW, WIDE } from '../yards/slatta-damm-waste.js';

const STEEL = '#8d9294', PALE = '#d3d4cf', DARK = '#2b2e30', SHELL = '#53626d', RIB = '#46545e', LID = '#7f929d';
const REACH = 260; // m to which they are drawn

export default {
  name: 'waste-columns',
  order: 53,
  init(ctx) {
    const { THREE } = ctx, material = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'waste-columns' }), at = new THREE.Matrix4();
    for (const [places, shape, r] of [[NARROW, narrow, 0.34], [WIDE, wide, 0.66]]) {
      const mesh = new THREE.InstancedMesh(shape(THREE), material, places.length);
      places.forEach(([x, z], i) => mesh.setMatrixAt(i, at.makeTranslation(x, ctx.heightAt(x, z), z)));
      mesh.name = 'waste-columns';
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.userData.maxDist = REACH;
      ctx.scene.add(mesh);
      const shade = places.map(([x, z]) => ({ x, z, top: ctx.heightAt(x, z), w: r * 0.7, l: r * 0.7, turn: 0, dark: 0.5 })); // on the paving: sky-contact.js would lay it on the lawn, which lies lower
      ctx.posts.push({ kind: 'waste-column', items: places.map(([x, z]) => ({ x, z })), shade, parts: [[0, 0, 0, 0, r]] });
    }
  },
};

/** One colour for a whole piece, moved to its place. */
function piece(THREE, geometry, color, x, y, z) {
  const c = new THREE.Color(color), n = geometry.attributes.position.count;
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  return geometry.translate(x, y, z);
}

/** A steel box on a plinth, its top sloping to the front, with a pale front, the hatch and its handle. */
function narrow(THREE) {
  const cube = (color, w, h, d, x, y, z) => piece(THREE, new THREE.BoxGeometry(w, h, d), color, x, y, z);
  const body = new THREE.BoxGeometry(0.62, 1.2, 0.62), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getZ(i) > 0) p.setY(i, 0.42);
  body.computeVertexNormals();
  return mergeGeometries([
    cube(DARK, 0.9, 0.34, 0.9, 0, -0.12, 0), // the edge of the lid in the ground
    piece(THREE, body, STEEL, 0, 0.65, 0),
    cube(PALE, 0.56, 0.5, 0.02, 0, 0.74, 0.315), cube(DARK, 0.44, 0.24, 0.02, 0, 0.8, 0.327), cube(STEEL, 0.3, 0.03, 0.05, 0, 0.71, 0.345),
    cube(PALE, 0.2, 0.14, 0.012, 0, 0.36, 0.314), // what goes in
  ]);
}

/** A round container that stands a good metre out of the ground: ribs round it, a rim, and a low lid with the hatch in it. */
function wide(THREE) {
  const N = 20, R = 0.64, drum = (color, top, foot, h, y) => piece(THREE, new THREE.CylinderGeometry(top, foot, h, N), color, 0, y, 0);
  const ribs = Array.from({ length: N }, (_, i) => {
    const a = (i + 0.5) / N * 2 * Math.PI;
    return piece(THREE, new THREE.BoxGeometry(0.035, 1.05, 0.035).rotateY(a), RIB, Math.sin(a) * R, 0.5, Math.cos(a) * R);
  });
  return mergeGeometries([
    drum(SHELL, R, R, 1.3, 0.4), ...ribs, drum(DARK, R + 0.03, R + 0.03, 0.06, 1.05), drum(LID, 0.34, R + 0.01, 0.2, 1.18),
    piece(THREE, new THREE.CylinderGeometry(0.27, 0.27, 0.08, 14), DARK, 0, 1.31, 0),
    piece(THREE, new THREE.BoxGeometry(0.3, 0.22, 0.02), PALE, 0, 0.72, R + 0.02),
  ]);
}
