// The ground right behind a wall that holds a terrace. In the cells with steps of 1 m the ground is as low as the wall's foot up to a metre behind it (BACK in pipeline/sharp_steps.py), or its slope would stick
// out of the front; it is up again two steps further on. This lays level ground over that ditch, from the wall to where the terrace begins, in one mesh of the same material as the ground.
// Only for the eye: ctx.heightAt still knows the ditch, and the bike stops at its edge (terrain-drops.js).
import { onSharp } from '../core/height-field.js';
import { HILL, LAWN } from '../core/terrain-mesh.js';

const STEP = 1, ACROSS = 0.2; // m between two places along a wall, and from one to the next on the way to the terrace
export const RIM = 2.2;       // m behind the wall: where the terrace is up, also for the top of the wall (plot-edges.js)
const FAR = 3.4;              // m behind it: where the ditch ends at the latest
const DEEP = 0.4;             // m: shallower ones stay
export const EVEN = 1.5;      // m to both sides along which the edge is made even, and the wall's top
const FACE = 1;               // m: where the edge climbs more than this from one place to the next, the wall runs up a rock face, which stays bare
const UNDER = 0.3;            // m that it goes on under the terrace
const PER_STEP = 50;          // walls

/**
 * The ditch behind a row { x, z, rot, len } at places along it, or null: for each where it begins, where it ends (x, z) and how high its two edges are, and whether it is to be covered from the place before it on (joins).
 * high(x, z): the ground; toLane(x, z): m to the edge of the nearest street or path, 0 or less on it. The cover ends there.
 */
export function ditchBehind(r, high, toLane) {
  const dx = Math.sin(r.rot), dz = Math.cos(r.rot), many = Math.max(1, Math.round(r.len / STEP));
  const at = (a, w) => high(r.x + dx * a + dz * w, r.z + dz * a - dx * w); // a along the wall, w across it
  let left = 0;
  for (let i = 0; i <= many; i++) { const a = (i / many - 0.5) * r.len; left += at(a, RIM) - at(a, -RIM); }
  const up = left < 0 ? -1 : 1, across = [], places = [];
  for (let i = 0; i <= many; i++) {
    const a = (i / many - 0.5) * r.len, rim = (at(a - EVEN, up * RIM) + at(a, up * RIM) + at(a + EVEN, up * RIM)) / 3;
    let w = ACROSS, low = Infinity;
    for (; w < FAR && at(a, up * w) < rim - 0.05; w += ACROSS) low = Math.min(low, at(a, up * w));
    across.push({ a, rim, w, low });
  }
  for (const [i, { a, rim, low }] of across.entries()) {
    const w = Math.max(...across.slice(Math.max(i - 1, 0), i + 2).map((q) => q.w)), spot = (v) => [r.x + dx * a + dz * up * v, r.z + dz * a - dx * up * v]; // as wide as beside it, or a corner of the ditch stays open
    const end = w + UNDER;
    let free = 0;
    for (let d; free < end && (d = toLane(...spot(free))) > 0;) free += Math.min(Math.max(d, 0.1), 1); // 1: a wide street may begin nearer than the path that is nearest
    const cut = free < end, v = cut ? free : end;
    places.push({ from: spot(0), to: spot(v), y: [rim, cut ? rim : Math.min(rim, at(a, up * end))], deep: rim - low > DEEP && v > ACROSS });
  }
  if (up > 0) places.reverse(); // so that the triangles between them face up on either side of the wall
  places.forEach((p, i) => { p.joins = i > 0 && p.deep && places[i - 1].deep && Math.abs(p.y[0] - places[i - 1].y[0]) < FACE; });
  return places.some((p) => p.joins) ? places : null;
}

export default {
  name: 'terrain-ledges',
  order: 99,
  init(ctx) {
    const { THREE, scene, terrain: T } = ctx, ground = scene.getObjectByName('terrain');
    if (!T?.fine || !ground || !scene.getObjectByName('plot-wall')) return; // without the walls nobody lists them
    const toLane = (x, z) => { const way = ctx.nearestRoad(x, z, 12); return way ? way.dist - (way.seg.halfAt?.(x, z) ?? way.seg.width / 2) : Infinity; };
    const position = [], normal = [], color = [], paved = [], index = [], [low, high] = LAWN.map((c) => new THREE.Color(c).toArray());
    let walls = null, next = 0, done = false;
    ctx.waitFor('the ground behind walls', () => !!ctx.plotEdges && !done); // no list, no wait: the yards may have failed
    const add = ([x, z], y) => { // as vertex() in src/core/terrain-mesh.js
      const hill = Math.min(Math.max(y / HILL, 0), 1);
      position.push(x, y - (ctx.sunkAt?.(x, z) ?? 0), z);
      normal.push(0, 1, 0);
      color.push(...low.map((v, i) => v + (high[i] - v) * hill));
      paved.push(T.pavedAt(x, z), T.openAt(x, z));
    };
    const step = () => {
      for (const stop = Math.min(next + PER_STEP, walls.length); next < stop; next++) {
        const places = ditchBehind(walls[next], T.heightAt, toLane) ?? [];
        places.forEach((p, i) => {
          const n = position.length / 3;
          add(p.from, p.y[0]);
          add(p.to, p.y[1]);
          if (p.joins) index.push(n - 2, n - 1, n, n, n - 1, n + 1);
        });
      }
      return next >= walls.length;
    };
    ctx.onUpdate(() => {
      if (done || !ctx.plotEdges) return;
      walls ??= ctx.plotEdges.filter((r) => (r.kind === 'wall' || r.kind === 'blocks') && !r.planks && r.rough !== 'foot' && onSharp(T, r.x, r.z));
      if (!ctx.spare(step)) return;
      done = true;
      if (!index.length) return;
      const g = new THREE.BufferGeometry();
      for (const [name, list, size] of [['position', position, 3], ['normal', normal, 3], ['color', color, 3], ['paved', paved, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
      g.setIndex(index);
      const mesh = new THREE.Mesh(g, ground.children[0].material);
      Object.assign(mesh, { name: 'terrain-ledges', receiveShadow: true, matrixAutoUpdate: false, renderOrder: ground.renderOrder });
      scene.add(mesh);
      ctx.stats.ledges = index.length / 6; // m of wall
    });
  },
};
