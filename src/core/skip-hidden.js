// Shortens three.js's walks through the scene. The city is about 15,000 objects, of which nine in ten are hidden: perf.js hides
// what is too far away (layers.mask = 0), and features hide things of their own (visible = false). Nearly all of it stands
// still, and most of it casts no shadow. three.js visits every object for its matrix, for the picture and for each shadow
// cascade, and works out all matrices anew in every frame, because the scene itself might have moved.
// Here a group with many children has a list of its own for each of these walks. Those for the picture and the shadows take the
// place of its `children` only while a frame is drawn: all other code sees the full list. The one for the matrices is used by
// its own updateMatrixWorld, which passes a matrix down only when the group has moved.
import * as THREE from 'three';

const WORTH = 16; // children left out that make lists of its own worthwhile
const STEP = 3000; // children sorted anew in one frame by renew(), about 2 ms

const standsStill = (o) => o.layers.mask === 0 && o.children.length === 0 && !o.matrixAutoUpdate;
// This hides the children as well. Its matrix has to be right again only when it is shown. Not for groups, nor for people:
// something may ask where a part of them is.
const off = (o) => !o.visible && o.isMesh && !o.isSkinnedMesh;

// Nearly all of the city stands where it was built. What has not moved for SETTLED frames, with all that is in it, is visited only in every LOOK-th frame, until it moves again:
// what begins to move after a rest is up to LOOK frames late, once. Not the scene's own children: the bike is one of them, and there are few.
const LOOK = 8, SETTLED = 120;
/** A number that changes when something in `o` moves, comes or goes. */
function stampOf(o) {
  const e = o.matrixWorld.elements;
  let sum = e[12] + 1.7 * e[13] + 2.3 * e[14] + 311 * e[0] + 419 * e[1] + 523 * e[2] + 631 * e[5] + 727 * e[8] + 829 * e[10] + 7919;
  for (let i = 0; i < o.children.length; i++) sum += (i + 1.3) * stampOf(o.children[i]);
  return sum;
}

/** Is `o` still part of the scene? A tile the rider has left keeps its parent: the group that was taken out with it. */
export function isIn(scene, o) {
  while (o.parent) o = o.parent;
  return o === scene;
}

export function skipHidden(scene) {
  // parent -> {
  //   walk, seen, cast: children to visit for their matrix, for the picture, for the shadows; null: all of them
  //   calm: those that have not moved for long and are not in `walk`, a list for each of LOOK frames
  //   casts: does anything in it cast a shadow
  //   off: those in none of these that may be shown at any time, dirty: to be sorted again, whole: every matrix has to be looked at
  //   woke: the frame in which `calm` was last looked at, full: `children`, while a frame is drawn, world: the matrix that the children know }
  const groups = new Map();
  const inside = (o) => groups.get(o)?.full ?? o.children;
  const empty = (o) => o.isMesh && o.layers.mask === 0 && inside(o).every(empty);
  const casts = (o) => {
    if (o.castShadow && o.layers.mask !== 0) return true;
    const g = groups.get(o);
    return g && !g.dirty ? g.casts : inside(o).some(casts);
  };
  let turn = 0, last = 0; const known = new WeakMap(); // child -> { stamp: see stampOf, since: the frame in which it became that, calm, turn: in which of LOOK frames it is looked at }
  function settled(o) {
    let k = known.get(o);
    if (k?.calm) return k;
    const stamp = stampOf(o);
    if (!k) known.set(o, k = { stamp, since: turn, calm: false, turn: last++ % LOOK });
    if (k.stamp !== stamp) { k.stamp = stamp; k.since = turn; }
    k.calm = turn - k.since > SETTLED;
    return k;
  }
  /** Those whose turn it is, or was since the last time: a group inside a calm one is itself come by only in every LOOK-th frame. Has one of them moved after all? */
  function wake(parent, g) {
    if (!g.calm) return;
    for (let t = Math.max(g.woke + 1, turn - LOOK + 1); t <= turn; t++) for (const o of g.calm[t % LOOK]) {
      if (o.parent !== parent) { g.dirty = true; continue; } // gone, perhaps to another group
      const k = known.get(o);
      o.updateMatrixWorld();
      if (k && o.visible && stampOf(o) === k.stamp) continue;
      known.delete(o); g.dirty = true; // sort() works out the rest
    }
    g.woke = turn;
  }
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
    const move = children.filter((o) => !off(o) && !standsStill(o));
    g.calm = Array.from({ length: LOOK }, () => []); g.walk = [];
    for (const o of g.off) known.delete(o); // hidden, it may be put somewhere else, and has to be there when it shows again
    for (const o of move) { const k = parent !== scene && o.visible && settled(o); (k?.calm ? g.calm[k.turn] : g.walk).push(o); }
    g.seen = move.filter((o) => !empty(o));
    g.cast = move.filter(casts);
    const any = g.cast.length > 0 || g.off.some(casts);
    if (any !== g.casts) { g.casts = any; touch(parent.parent); }
    if (children.length - g.cast.length < WORTH) g.seen = g.cast = null;
    if (children.length - g.walk.length < WORTH) { g.walk = null; g.calm = null; }
    if (!g.walk && !g.seen) g.off = [];
  }

  /** Something has changed at `o`: only the groups above it are sorted again. */
  function touch(o) {
    for (; o; o = o.parent) { const g = groups.get(o); if (g) g.dirty = true; }
  }
  /** Sort this one again; it is let go of if it has left the scene, or all that was ever built around the rider would stay in memory. */
  function again(parent, g) {
    g.dirty = true;
    if (isIn(scene, parent)) return;
    groups.delete(parent);
    if (g.full) parent.children = g.full;
    delete parent.updateMatrixWorld;
    parent.removeEventListener('childadded', g.added);
    parent.removeEventListener('childremoved', g.removed);
  }
  let queue = [], asked = false; // groups still to be sorted again after renew(); asked: once more after these, as those before them may have changed since

  function watch(parent) {
    if (!parent || groups.has(parent) || parent.updateMatrixWorld !== THREE.Object3D.prototype.updateMatrixWorld) return;
    const g = { walk: null, calm: null, seen: null, cast: null, off: [], casts: true, dirty: true, whole: false, full: null, woke: -1, world: new THREE.Matrix4() };
    g.world.elements.fill(NaN); // none yet: like nothing, so the first walk goes everywhere
    g.added = ({ child }) => { known.delete(child); g.dirty = g.whole = true; child.matrixWorldNeedsUpdate = true; };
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
      if (!moved) wake(this, g);
      sort(this, g);
      const list = (!moved && !g.whole && g.walk) || inside(this);
      g.whole = false;
      for (let i = 0; i < list.length; i++) list[i].updateMatrixWorld(moved);
      if (top) all = false;
    };
    groups.set(parent, g);
  }

  return {
    watch,
    /** Call after hiding or showing a mesh with `layers`, and for one that has just arrived. */
    touch,
    /** The same for all at once. */
    refresh() { for (const [parent, g] of groups) again(parent, g); },
    /** Call every few metres, as features change `castShadow` by distance and tell nobody. All are sorted again, a little in every step(). */
    renew() { asked = true; },
    /** Once per frame. */
    step() {
      turn++;
      if (asked && !queue.length) { queue = [...groups.keys()]; asked = false; }
      for (let n = 0; n < STEP && queue.length;) {
        const parent = queue.pop(), g = groups.get(parent);
        if (g) { n += inside(parent).length; again(parent, g); }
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
