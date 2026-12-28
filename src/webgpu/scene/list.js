// What of the three.js scene is in this picture, in the order in which three.js would draw it: solid things first, then what is laid over them.
import { roleOf } from './roles.js';

export function createList(THREE) {
  const frustum = new THREE.Frustum(), all = new THREE.Matrix4(), at = new THREE.Vector3(), sphere = new THREE.Sphere();
  const skeletons = new Set(), pool = [];
  let solid, laid, over, used, camera;

  function push(o, geometry, material, group, order, z) {
    const role = roleOf(material, o);
    if (!role) return;
    const item = pool[used] ??= {}; used++;
    item.o = o; item.geometry = geometry; item.material = material; item.group = group; item.order = order; item.renderOrder = o.renderOrder; item.z = z; item.role = role;
    (role === 'over' || role === 'shine' ? over : material.transparent ? laid : solid).push(item);
  }
  function visit(o, order) {
    if (!o.visible) return;
    if (o.layers.test(camera.layers)) {
      if (o.isGroup) order = o.renderOrder;
      else if (o.isMesh || o.isLine || o.isPoints) {
        const { geometry, material } = o;
        // As three's frustum.intersectsObject(o), whose sphere is wanted once more for the order.
        let round = o.boundingSphere;
        if (round === undefined) { if (geometry.boundingSphere === null) geometry.computeBoundingSphere(); round = geometry.boundingSphere; } else if (round === null) { o.computeBoundingSphere(); round = o.boundingSphere; }
        sphere.copy(round).applyMatrix4(o.matrixWorld);
        if (!o.frustumCulled || frustum.intersectsSphere(sphere)) {
          if (o.isSkinnedMesh) skeletons.add(o.skeleton);
          const { z } = at.copy(sphere.center).applyMatrix4(all);
          if (Array.isArray(material)) { for (const group of geometry.groups) { const m = material[group.materialIndex]; if (m?.visible) push(o, geometry, m, group, order, z); } }
          else if (material.visible) push(o, geometry, material, null, order, z);
        }
      } else if (o.isLOD && o.autoUpdate) o.update(camera);
    }
    const { children } = o;
    for (let i = 0; i < children.length; i++) visit(children[i], order);
  }
  const near = (a, b) => a.order - b.order || a.renderOrder - b.renderOrder || a.material.id - b.material.id || a.z - b.z || a.o.id - b.o.id;
  const far = (a, b) => a.order - b.order || a.renderOrder - b.renderOrder || b.z - a.z || a.o.id - b.o.id;

  /** { solid, over }: solid with what is laid over it, both ready to draw one after the other. The camera's matrices have to be up to date. */
  return function list(scene, from) {
    camera = from; solid = []; laid = []; over = []; used = 0; skeletons.clear();
    frustum.setFromProjectionMatrix(all.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    visit(scene, 0);
    pool.length = used;
    solid.sort(near); laid.sort(far); over.sort(far);
    for (const s of skeletons) s.update();
    return { surface: solid.concat(laid), over };
  };
}
