// Shortens three.js's walks through the scene. The city is about 15,000 objects, of which nine in ten are hidden: perf.js hides
// what is too far away (layers.mask = 0), and features hide things of their own (visible = false). Nearly all of it stands
// still, and most of it casts no shadow. three.js visits every object for its matrix, for the picture and for each shadow
// cascade, and works out all matrices anew in every frame, because the scene itself might have moved.
// Here a group with many children has a list of its own for each of these walks. Those for the picture and the shadows take the
// place of its `children` only while a frame is drawn: all other code sees the full list. The one for the matrices is used by
// its own updateMatrixWorld, which passes a matrix down only when the group has moved.
import * as THREE from 'three';

const WORTH = 16; // children left out that make lists of its own worthwhile

const standsStill = (o) => o.layers.mask === 0 && o.children.length === 0 && !o.matrixAutoUpdate;
// This hides the children as well. Its matrix has to be right again only when it is shown. Not for groups, nor for people:
// something may ask where a part of them is.
const off = (o) => !o.visible && o.isMesh && !o.isSkinnedMesh;

/** Is `o` still part of the scene? A tile the rider has left keeps its parent: the group that was taken out with it. */
export function isIn(scene, o) {
  while (o.parent) o = o.parent;
  return o === scene;
}

export function skipHidden(scene) {
  // parent -> {
  //   move, seen, cast: children to visit for their matrix, for the picture, for the shadows; null: all of them
  //   off: those in none of these that may be shown at any time, dirty: to be sorted again, whole: every matrix has to be looked at
  //   full: `children`, while a frame is drawn, world: the matrix that the children know }
  const groups = new Map();
  const inside = (o) => groups.get(o)?.full ?? o.children;
  const empty = (o) => o.isMesh && o.layers.mask === 0 && inside(o).every(empty);
  const casts = (o) => (o.castShadow && o.layers.mask !== 0) || inside(o).some(casts);
  let all = false; // somebody asks for every matrix: scene.updateMatrixWorld(true)

  /** Has one of those left out been shown? Nobody tells. */
  function woken(g) {
    for (let i = 0; i < g.off.length; i++) if (g.off[i].visible) return true;
    return false;
  }
  function sort(parent, g) {
    if (!g.dirty && !woken(g)) return;
    g.dirty = false;
    const children = inside(parent);
    g.off = children.filter(off);
    g.move = children.filter((o) => !off(o) && !standsStill(o));
    g.seen = g.move.filter((o) => !empty(o));
    g.cast = g.move.filter(casts);
    if (children.length - g.cast.length < WORTH) { g.move = g.seen = g.cast = null; g.off = []; }
  }

  function watch(parent) {
    if (!parent || groups.has(parent) || parent.updateMatrixWorld !== THREE.Object3D.prototype.updateMatrixWorld) return;
    const g = { move: null, seen: null, cast: null, off: [], dirty: true, whole: false, full: null, world: new THREE.Matrix4() };
    g.world.elements.fill(NaN); // none yet: like nothing, so the first walk goes everywhere
    g.added = ({ child }) => { g.dirty = g.whole = true; child.matrixWorldNeedsUpdate = true; };
    g.removed = () => { g.dirty = true; };
    parent.addEventListener('childadded', g.added);
    parent.addEventListener('childremoved', g.removed);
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
      sort(this, g);
      const list = (!moved && !g.whole && g.move) || inside(this);
      g.whole = false;
      for (let i = 0; i < list.length; i++) list[i].updateMatrixWorld(moved);
      if (top) all = false;
    };
    groups.set(parent, g);
  }

  return {
    watch,
    /** Something has changed at `o` alone: `layers`, `castShadow`, or it has just arrived. Only the groups above it are sorted again. */
    touch(o) {
      for (; o; o = o.parent) { const g = groups.get(o); if (g) g.dirty = true; }
    },
    /** Call every few metres, as features change `castShadow` by distance, and after hiding or showing meshes with `layers`. */
    refresh() {
      for (const [parent, g] of groups) {
        g.dirty = true;
        if (isIn(scene, parent)) continue;
        groups.delete(parent); // or all that was ever built around the rider would stay in memory
        if (g.full) parent.children = g.full;
        delete parent.updateMatrixWorld;
        parent.removeEventListener('childadded', g.added);
        parent.removeEventListener('childremoved', g.removed);
      }
    },
    /** Just before three.js collects what to draw. A camera with layers of its own may be after a hidden mesh: sky-warm.js. */
    begin(camera) {
      if (camera.layers.mask !== 1) return;
      for (const [parent, g] of groups) {
        sort(parent, g);
        if (g.seen) { g.full ??= parent.children; parent.children = g.seen; } // `full` is there already in a render inside a render
        else if (g.full) { parent.children = g.full; g.full = null; }
      }
    },
    /** The picture is collected, and three.js goes on to the shadows. */
    shadows() {
      for (const [parent, g] of groups) if (g.full) parent.children = g.cast ?? g.full;
    },
    /** The shadows are done. The water may now draw the scene once more, without begin(): water-mirror.js. */
    picture() {
      for (const [parent, g] of groups) if (g.full) parent.children = g.seen ?? g.full;
    },
    /** After the frame. Harmless to call again. */
    end() {
      for (const [parent, g] of groups) if (g.full) { parent.children = g.full; g.full = null; }
    },
  };
}
