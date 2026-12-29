// The woods beyond the map are lumps on sticks at first, 180,000 of them, then the pictures that the city's trees have from the air (above.js), which
// will do from afar. Where the player comes near, one square after the other gets the trees of the city in their place, for good: nobody pays for
// those that nobody rides to. As dense as a wood by the map.
import { Grid } from '../../core/spatial.js';
import { TRUNK } from '../posts.js';
import { BIRCH, BIRCHES, LINDEN, TOP } from './close-up.js';
import { REACH } from './by-walls.js';

const SQUARE = 60;        // m, a tenth of a cell of outskirts.js
const NEAR = { standard: 200, cinematic: 320 }; // m from the eye
const CLOSED = [9.3 / 1.2, 8.75]; // m between two stems, broad trees and evergreens: at the natural width (1.2 times it, 1) their crowns still touch; in a wood sown further apart they are as much wider
const APART = 3.2;        // m between two stems
const HOLD = 2.4;         // m from a wall or water
const TIGHT = 1.2;        // ... for a tree outside the woods, which stands where it really does
const round = (hold) => [[0, 0], ...Array.from({ length: 8 }, (_, i) => [hold * Math.cos(i * Math.PI / 4), hold * Math.sin(i * Math.PI / 4)])], IN_WOOD = round(HOLD), ALONE = round(TIGHT);

/** Always the same number, 0..1, for a place: a wood looks the same however one gets to it. */
const lot = (x, z, n) => { const v = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453; return v - Math.floor(v); };

/** What stands at x, z in woods that nobody has mapped tree by tree. The evergreens are pines, as in the woods on the map. across: how much room it has, m; widest: in parts of its natural width. */
function treeAt(x, z, evergreen, tall, across, widest, ground) {
  const luck = lot(x, z, 1), sp = !evergreen && luck < BIRCHES ? BIRCH : LINDEN, s = tall / TOP[sp];
  return { x, z, sp, s, sunk: 0, a: lot(x, z, 2) * Math.PI * 2, tint: lot(x, z, 3), pine: evergreen, wide: Math.max(evergreen ? 0.62 + luck * 0.2 : 0.9, Math.min(widest, across / (2 * REACH[sp] * s))), ground };
}

/**
 * woods: the lumps, [{ mesh, spruce, items }], items as sown. They become pictures of trees as soon as trees.js has those; `mesh` is another one then.
 * step(x, z): how far apart they were sown there, m, or 0 outside the woods. close: how far apart they should stand.
 * free(x, z): may a tree stand there? groundAt(x, z): its height, where the city's terrain does not reach. Gives what has to be called in every frame.
 */
export function plantOnApproach(ctx, woods, { step, close, free, groundAt }) {
  const near = NEAR[ctx.quality], last = new ctx.THREE.Vector3(Infinity, 0, 0), trunks = new Grid(8);
  const solid = ctx.postAt; // knows the trunks, lamps and fences that were there first
  for (const cell of woods) cell.tall = cell.items.map((it) => it[3]);
  let job = null, count = 0, drawn = false;

  /** Pictures for the lumps, cell by cell. */
  function* draw() {
    for (const cell of woods) {
      const { mesh: old, items, spruce } = cell, { array } = old.instanceMatrix, list = [];
      items.forEach(([, , across, tall], i) => { // where the mesh has it, which rounds: plant() goes by that, and has to get the same kind of tree
        const x = array[i * 16 + 12], z = array[i * 16 + 14];
        if (array[i * 16 + 5]) list.push(treeAt(x, z, spruce, tall, across, Math.max(spruce ? 1 : 1.2, step(x, z) / CLOSED[+spruce]), groundAt(x, z)));
      });
      if (!list.length) continue; // all real by now
      const mesh = cell.mesh = ctx.farTrees(list); // changes their order
      cell.tall = list.map((t) => t.s * TOP[t.sp]);
      cell.all = mesh.count;
      cell.pictures = true;
      cell.squares = null;
      mesh.computeBoundingSphere();
      mesh.name = old.name;
      mesh.matrixAutoUpdate = false;
      mesh.userData.noTile = true;
      mesh.visible = old.visible;
      old.parent.add(mesh);
      old.removeFromParent();
      old.dispose();
      items.length = 0;
      yield;
    }
  }

  function squaresOf(cell) {
    const { array } = cell.mesh.instanceMatrix, squares = new Map();
    for (let i = 0; i < cell.mesh.instanceMatrix.count; i++) {
      const x = array[i * 16 + 12], z = array[i * 16 + 14], key = `${Math.floor(x / SQUARE)} ${Math.floor(z / SQUARE)}`;
      if (!squares.has(key)) squares.set(key, { x: (Math.floor(x / SQUARE) + 0.5) * SQUARE, y: array[i * 16 + 13], z: (Math.floor(z / SQUARE) + 0.5) * SQUARE, trees: [] });
      squares.get(key).trees.push(i);
    }
    return squares;
  }
  const stands = (x, z) => free(x, z) && !solid?.(x, z, 0.8) && !(step(x, z) ? IN_WOOD : ALONE).some(([i, j]) => ctx.blockedAt(x + i, z + j)) && !trunks.near(x, z, APART).some((t) => Math.hypot(t.x - x, t.z - z) < APART);
  function tree(x, z, spruce, tall, list) { // what is a spruce from afar is a pine close by, as in the woods on the map
    if (!stands(x, z)) return;
    const t = treeAt(x, z, spruce, tall, close, spruce ? 0 : 1.4, groundAt(x, z));
    list.push(t);
    trunks.insert(t, x, z, x, z);
  }
  function* plant(todo) {
    const tiles = [];
    for (const [{ mesh, spruce, tall: heights }, { trees }] of todo) {
      const { array } = mesh.instanceMatrix, list = [];
      for (const i of trees) {
        const x = array[i * 16 + 12], z = array[i * 16 + 14], tall = heights[i], wide = step(x, z);
        tree(x, z, spruce, tall, list);
        for (let k = Math.min(6, Math.round((wide / close) ** 2) - 1); k > 0; k--) { // the lumps farther out are broad and stand wide apart
          const u = x + (lot(x, z, k + 10) - 0.5) * wide, v = z + (lot(x, z, k + 20) - 0.5) * wide;
          if (step(u, v)) tree(u, v, lot(x, z, k + 30) < (spruce ? 0.8 : 0.1), tall * (0.8 + 0.4 * lot(x, z, k + 40)), list);
        }
      }
      if (list.length) tiles.push(list);
      yield;
    }
    for (const list of tiles) { ctx.plantTile(list); for (const t of list) t.stands = true; count += list.length; yield; }
    for (const [{ mesh }, { trees }] of todo) {
      const { array } = mesh.instanceMatrix;
      for (const i of trees) { for (const k of [0, 2, 5, 8, 10]) array[i * 16 + k] = 0; mesh.instanceMatrix.addUpdateRange(i * 16, 16); } // a lump without a size
      mesh.instanceMatrix.needsUpdate = true;
    }
    ctx.stats.outskirtsReal = count;
  }

  // These trees stand in no list of ctx.posts, which is indexed as a whole.
  if (solid) ctx.postAt = (x, z, r, dx, dz, y) => {
    const hit = solid(x, z, r, dx, dz, y);
    if (hit || !count) return hit;
    for (const t of trunks.near(x, z, r + 0.5)) {
      const px = t.x - x, pz = t.z - z, thick = TRUNK[t.sp] * t.s;
      if (t.stands && Math.hypot(px, pz) < r + thick && (dx === undefined || px * dx + pz * dz > 0)) return { kind: 'tree', x: t.x, z: t.z, r: thick };
    }
    return null;
  };

  return () => {
    if (!ctx.plantTile || ctx.postsIndexed === false) return; // the city's trees and lamps come first
    if (job) { if (ctx.spare(() => job.next().done)) job = null; return; }
    if (!drawn && ctx.farTrees) { drawn = true; job = draw(); return; }
    const eye = ctx.camera.position;
    if (eye.distanceToSquared(last) < 400) return;
    last.copy(eye);
    const todo = [];
    for (const cell of woods) {
      const { center, radius } = cell.mesh.boundingSphere;
      if (eye.distanceTo(center) > radius + near) continue;
      cell.squares ??= squaresOf(cell);
      for (const [key, square] of cell.squares) if (Math.hypot(square.x - eye.x, square.y - eye.y, square.z - eye.z) < near) { todo.push([cell, square]); cell.squares.delete(key); }
    }
    if (todo.length) job = plant(todo);
  };
}
