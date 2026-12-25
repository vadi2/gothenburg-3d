// Leaves hidden meshes out of three.js's walks through the scene. The city is about 6000 objects, of which perf.js
// hides four in five because they are too far away (layers.mask = 0). three.js still visits every one of them for its
// matrix, for the picture and for each shadow cascade.
// Only while a frame is drawn does a group with many hidden meshes hold a shorter `children` list. All other code
// sees the full list.
import * as THREE from 'three';

const WORTH = 16; // hidden children that make a shorter list worthwhile

const before = new THREE.Matrix4();
// Meshes with children of their own may have visible ones; moving ones keep their matrix up to date.
const skippable = (o) => o.layers.mask === 0 && o.children.length === 0 && !o.matrixAutoUpdate;

/** Is `o` still part of the scene? A tile the rider has left keeps its parent: the group that was taken out with it. */
export function isIn(scene, o) {
  while (o.parent) o = o.parent;
  return o === scene;
}

export function skipHidden(scene) {
  const groups = new Map(); // parent -> {near: children to visit, full: children while a frame is drawn, dirty}

  function watch(parent) {
    if (!parent || groups.has(parent) || parent.updateMatrixWorld !== THREE.Object3D.prototype.updateMatrixWorld) return;
    const changed = () => { g.dirty = true; }, g = { near: null, full: null, dirty: true, changed };
    parent.addEventListener('childadded', changed);
    parent.addEventListener('childremoved', changed);
    // As in three.js, but children that are hidden and do not move by themselves are only updated when the group has moved.
    parent.updateMatrixWorld = function (force) {
      if (this.matrixAutoUpdate) this.updateMatrix();
      let moved = false;
      if (this.matrixWorldNeedsUpdate || force) {
        before.copy(this.matrixWorld);
        if (this.matrixWorldAutoUpdate) {
          if (this.parent) this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
          else this.matrixWorld.copy(this.matrix);
        }
        moved = !this.matrixWorldAutoUpdate || !before.equals(this.matrixWorld);
        this.matrixWorldNeedsUpdate = false;
        force = true;
      }
      const list = moved || g.dirty || !g.near ? this.children : g.near;
      for (let i = 0; i < list.length; i++) list[i].updateMatrixWorld(force);
    };
    groups.set(parent, g);
  }

  return {
    watch,
    /** Call after hiding or showing meshes. */
    refresh() {
      for (const [parent, g] of groups) {
        g.dirty = true;
        if (isIn(scene, parent)) continue;
        groups.delete(parent); // or all that was ever built around the rider would stay in memory
        delete parent.updateMatrixWorld;
        parent.removeEventListener('childadded', g.changed);
        parent.removeEventListener('childremoved', g.changed);
      }
    },
    /** Just before three.js collects what to draw. A camera with layers of its own may be after a hidden mesh: sky-warm.js. */
    begin(camera) {
      if (camera.layers.mask !== 1) return;
      for (const [parent, g] of groups) {
        if (g.full) continue; // a render inside a render
        if (g.dirty) {
          const near = parent.children.filter((o) => !skippable(o));
          g.near = parent.children.length - near.length >= WORTH ? near : null;
          g.dirty = false;
        }
        if (g.near) { g.full = parent.children; parent.children = g.near; }
      }
    },
    /** After the frame. Harmless to call again. */
    end() {
      for (const [parent, g] of groups) if (g.full) { parent.children = g.full; g.full = null; }
    },
  };
}
