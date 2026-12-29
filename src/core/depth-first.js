// Draws the walls close by twice: first only how far away they are, which costs next to nothing, then as always. Of
// two walls behind each other the graphics card then works out the colour of the front one only. three.js draws solid
// things material by material, not from front to back, and the houses of one block are a single mesh: without this, up
// to a third of the brick, plaster and windows it paints, the dearest surfaces of all, ends up behind other houses.
// For meshes with `userData.depthFirst = true`. Their material must not move vertices or leave holes (`discard`).
import * as THREE from 'three';

const NEAR = 150; // m; walls further away hide little: up to 600 m saved nothing more, at twice the triangles

export function depthFirst() {
  const looks = new Map(); // side -> material
  const walls = []; // { mesh, sphere, copy: what is drawn first, or null while the mesh is far away }
  const at = new THREE.Vector3();

  function look(side) {
    // A hair further away than the wall itself, so that the wall always passes the test against it.
    if (!looks.has(side)) looks.set(side, new THREE.MeshBasicMaterial({ name: 'depth-first', side, colorWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    return looks.get(side);
  }

  return {
    /** Returns the mesh that will be drawn first, so that its program can be prepared; null if `mesh` is not for us. */
    add(mesh) {
      if (!mesh.userData.depthFirst) return null;
      const g = mesh.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      const copy = new THREE.Mesh(g, look(mesh.material.side));
      copy.name = 'depth-first';
      copy.renderOrder = -1;
      copy.matrixAutoUpdate = false;
      copy.raycast = () => {};
      walls.push({ mesh, sphere: g.boundingSphere, copy });
      return copy;
    },
    /** Call when the camera has moved a few metres. Far copies are taken out: skip-hidden.js passes over meshes without children. */
    update(camera) {
      let near = 0;
      for (let i = walls.length; i-- > 0;) {
        const { mesh, sphere, copy } = walls[i];
        if (!mesh.parent) { walls.splice(i, 1); continue; }
        const close = at.copy(sphere.center).applyMatrix4(mesh.matrixWorld).distanceTo(camera) - sphere.radius < NEAR;
        if (close) near++;
        if (close === (copy.parent === mesh)) continue;
        if (close) { mesh.add(copy); copy.updateWorldMatrix(false, false, true); } else mesh.remove(copy);
      }
      return near;
    },
  };
}
