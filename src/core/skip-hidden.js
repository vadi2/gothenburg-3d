// Shortens three.js's walks through the scene. The city is about 15,000 objects, of which nine in ten are hidden: perf.js hides
// what is too far away (layers.mask = 0), and features hide things of their own (visible = false). And nearly all of it stands
// still. three.js visits every object for its matrix, for the picture and for each shadow cascade, and works out all matrices
// anew in every frame, because the scene itself might have moved.
// Here a group with many hidden meshes holds a shorter `children` list, only while a frame is drawn (all other code sees
// the full list), and matrices are passed down only from what has moved.
import * as THREE from 'three';

const WORTH = 16; // hidden children that make a shorter list worthwhile

// Meshes with children of their own may have visible ones; moving ones keep their matrix up to date.
const far = (o) => o.layers.mask === 0 && o.children.length === 0 && !o.matrixAutoUpdate;
// This hides the children as well. Its matrix has to be right again only when it is shown. Not for groups, nor for people:
// something may ask where a part of them is.
const off = (o) => !o.visible && o.isMesh && !o.isSkinnedMesh;

export function skipHidden() {
  // parent -> {near: children to visit, off: those left out that may be shown at any time, full: children while a frame is drawn,
  // dirty, world: the matrix that the children know}
  const groups = new Map();
  let all = false; // somebody asks for every matrix: scene.updateMatrixWorld(true)

  /** Has one of those left out been shown? Nobody tells. */
  function woken(g) {
    for (let i = 0; i < g.off.length; i++) if (g.off[i].visible) return true;
    return false;
  }
  function sort(parent, g) {
    const near = [];
    g.off = [];
    for (const o of parent.children) if (off(o)) g.off.push(o); else if (!far(o)) near.push(o);
    g.near = parent.children.length - near.length >= WORTH ? near : null;
    if (!g.near) g.off = [];
    g.dirty = false;
  }

  function watch(parent) {
    if (!parent || groups.has(parent) || parent.updateMatrixWorld !== THREE.Object3D.prototype.updateMatrixWorld) return;
    const g = { near: null, off: [], full: null, dirty: true, world: parent.matrixWorld.clone() };
    parent.addEventListener('childadded', ({ child }) => { g.dirty = true; child.matrixWorldNeedsUpdate = true; });
    parent.addEventListener('childremoved', () => { g.dirty = true; });
    parent.updateMatrixWorld = function (force) {
      const top = !this.parent;
      if (top) all = force === true;
      if (this.matrixAutoUpdate) this.updateMatrix();
      if (this.matrixWorldNeedsUpdate || force) {
        if (this.matrixWorldAutoUpdate) {
          if (this.parent) this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
          else this.matrixWorld.copy(this.matrix);
        }
        this.matrixWorldNeedsUpdate = false;
      }
      const moved = all || !g.world.equals(this.matrixWorld);
      if (moved) g.world.copy(this.matrixWorld);
      if (!g.dirty && g.near && woken(g)) g.dirty = true;
      const list = moved || g.dirty || !g.near ? this.children : g.near;
      for (let i = 0; i < list.length; i++) list[i].updateMatrixWorld(moved);
      if (top) all = false;
    };
    groups.set(parent, g);
  }

  return {
    watch,
    /** Call after hiding or showing meshes with `layers`. */
    refresh() { for (const g of groups.values()) g.dirty = true; },
    /** Just before three.js collects what to draw. A camera with layers of its own may be after a hidden mesh: sky-warm.js. */
    begin(camera) {
      if (camera.layers.mask !== 1) return;
      for (const [parent, g] of groups) {
        if (g.full) continue; // a render inside a render
        if (g.dirty || (g.near && woken(g))) sort(parent, g);
        if (g.near) { g.full = parent.children; parent.children = g.near; }
      }
    },
    /** After the frame. Harmless to call again. */
    end() {
      for (const [parent, g] of groups) if (g.full) { parent.children = g.full; g.full = null; }
    },
  };
}
