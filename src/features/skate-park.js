// The skate park by Svingeln (T46): its bowls and banks as the city's height model has them (pipeline/skate_park.py), to look at and to ride in.
// The ledges, which run over its banks, and the grey slab are off the city's aerial photo of 2025 (CC0); how high the ledges are is a guess.
import { pointInRing } from '../core/geo.js';
import { CONCRETE } from '../yards/skate-park-edge.js';
import { model } from './street-models.js';

const CELL = 0.25;       // m between the heights that the wheels know
const DEEP = 0.7;        // m that the edge reaches down into the ground
const LEDGES = [[1255.8, 515.1, 5.8, 0.6, 0.45, 0.11], [1266, 512.6, 3.6, 0.5, 0.4, 0.23], [1250.2, 538.3, 4.4, 0.45, 0.4, 0.8]]; // x, z, how long, how wide, how high, turned by
const SLAB = [1257.2, 533, 1.7, 2.4, 0.04, -0.12];

export default {
  name: 'skate-park',
  order: 9.5, // before the streets and what grows; terrain-trenches.js opens the ground
  async init(ctx) {
    if (!ctx.terrain) return;
    const { THREE: T } = ctx, flat = CONCRETE.flat(), within = (x, z) => pointInRing(x, z, flat);
    const data = await ctx.load('skate-park'), { box, at } = heights(data); // first: without it the ground stays shut
    (ctx.groundHoles ??= []).push(...holes(T));
    const others = ctx.terraceAt;
    ctx.terraceAt = (x, z) => !!others?.(x, z) || within(x, z); // nothing grows here
    const mesh = new T.Mesh(shape(T, data), ctx.materials.cover(new T.MeshLambertMaterial({ color: '#98958b' }), 'concrete'));
    const parts = [...LEDGES, SLAB].map((b) => [follow(new T.BoxGeometry(b[2], 1, b[3], Math.ceil(b[2] * 2)), at, b), '#83817a']);
    const blocks = new T.Mesh(model(T, parts), new T.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(mesh, { name: 'skate-park', receiveShadow: true, castShadow: true });
    Object.assign(blocks, { name: 'skate-park-blocks', receiveShadow: true, castShadow: true });
    ctx.scene.add(mesh, blocks);
    ctx.groundLaid = (ctx.groundLaid ?? 0) + 1; // terrain-grass.js looks again
    ctx.posts.push({ kind: 'barrier', items: LEDGES.map(([x, z, long, wide, , rot]) => ({ x, z, long, wide, rot })), shade: [] /* a flat patch would hang over the banks */, parts: ({ long, wide }) => { const a = (long - wide) / 2; return [[-a, 0, a, 0, wide / 2]]; } });
    let raised = false; // from the first frame on, when everything on the ground has been laid on the ground of the map
    ctx.onUpdate(() => {
      if (!raised) {
        raised = true;
        ctx.raiseGround((x, z, h) => (within(x, z) ? at(x, z) : h), box);
        const sunk = ctx.sunkAt; // landuse.js still knows the flat ground of the map, which is open here: wheels and feet would go by it
        if (sunk) ctx.sunkAt = (x, z) => (within(x, z) ? 0 : sunk(x, z));
      }
      const p = ctx.player.position; // bike.js lifts it over a kerb bit by bit: at speed its wheels would sink into the steepest banks
      if (ctx.mode === 'ride' && p.x > box.minx && p.x < box.maxx && p.z > box.minz && p.z < box.maxz && within(p.x, p.z)) p.y = Math.max(p.y, at(p.x, p.z));
    });
    ctx.stats.skatePark = { triangles: data.t.length / 3 };
  },
};

/** Lays a box one metre high along the concrete under its middle line. */
function follow(g, at, [x, z, , , high, turn]) {
  const p = g.attributes.position, c = Math.cos(turn), s = Math.sin(turn);
  for (let i = 0; i < p.count; i++) {
    const along = p.getX(i), across = p.getZ(i), y = at(x + along * c, z - along * s);
    p.setXYZ(i, x + along * c + across * s, p.getY(i) > 0 ? y + high : y - 0.3, z - along * s + across * c);
  }
  g.computeVertexNormals();
  return g;
}

/** The outline, a little further in, in pieces of four corners each. */
function holes(T) {
  const ring = CONCRETE.map(([x, z], i, all) => { // moved inwards along both edges beside it
    const [ax, az] = all.at(i - 1), [bx, bz] = all[(i + 1) % all.length], l = Math.hypot(bx - ax, bz - az);
    return new T.Vector2(x - (0.2 * (bz - az)) / l, z + (0.2 * (bx - ax)) / l);
  });
  return T.ShapeUtils.triangulateShape(ring, []).map((t) => { const [a, b, c] = t.map((i) => ring[i]); return [a.x, a.y, b.x, b.y, c.x, c.y, (a.x + c.x) / 2, (a.y + c.y) / 2]; });
}

/** The concrete, and round it a rim that reaches down into the ground. */
function shape(T, { p, t }) {
  const at = [], turned = [], edges = new Map();
  for (let i = 0; i < p.length; i += 3) at.push(p[i] / 100, p[i + 2] / 100, p[i + 1] / 100);
  for (let i = 0; i < t.length; i += 3) for (const [a, b] of [[t[i], t[i + 1]], [t[i + 1], t[i + 2]], [t[i + 2], t[i]]]) if (!edges.delete(`${b},${a}`)) edges.set(`${a},${b}`, [a, b]);
  for (const [a, b] of edges.values()) {
    const n = at.length / 3, corner = (i, down) => at.push(at[3 * i], at[3 * i + 1] - down, at[3 * i + 2]);
    corner(a, 0); corner(b, 0); corner(a, DEEP); corner(b, DEEP);
    turned.push(n + 1, n, n + 2, n + 1, n + 2, n + 3);
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(at, 3)).setIndex([...t, ...turned]);
  g.computeVertexNormals();
  return g;
}

/** The height at any place in it, off a grid that the triangles fill. */
function heights({ p, t }) {
  const xs = p.filter((_, i) => i % 3 === 0).map((v) => v / 100), zs = p.filter((_, i) => i % 3 === 1).map((v) => v / 100), ys = p.filter((_, i) => i % 3 === 2).map((v) => v / 100);
  const minx = Math.min(...xs), minz = Math.min(...zs), maxx = Math.max(...xs), maxz = Math.max(...zs), cols = Math.ceil((maxx - minx) / CELL) + 2, rows = Math.ceil((maxz - minz) / CELL) + 2, grid = new Float32Array(cols * rows).fill(NaN);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]], area = (xs[b] - xs[a]) * (zs[c] - zs[a]) - (xs[c] - xs[a]) * (zs[b] - zs[a]), near = (v, from) => (v - from) / CELL;
    for (let k = Math.ceil(near(Math.min(zs[a], zs[b], zs[c]), minz)); k <= near(Math.max(zs[a], zs[b], zs[c]), minz); k++) for (let j = Math.ceil(near(Math.min(xs[a], xs[b], xs[c]), minx)); j <= near(Math.max(xs[a], xs[b], xs[c]), minx); j++) {
      const x = minx + j * CELL, z = minz + k * CELL, v = ((x - xs[a]) * (zs[c] - zs[a]) - (xs[c] - xs[a]) * (z - zs[a])) / area, w = ((xs[b] - xs[a]) * (z - zs[a]) - (x - xs[a]) * (zs[b] - zs[a])) / area;
      if (v >= -1e-6 && w >= -1e-6 && v + w <= 1 + 1e-6) grid[k * cols + j] = ys[a] + (ys[b] - ys[a]) * v + (ys[c] - ys[a]) * w;
    }
  }
  for (let round = 0; round < 3; round++) { // what lies just outside takes the height beside it
    const before = grid.slice();
    for (let i = 0; i < grid.length; i++) if (Number.isNaN(before[i])) grid[i] = [i - 1, i + 1, i - cols, i + cols].map((k) => before[k]).find((v) => v > -Infinity) ?? NaN;
  }
  const at = (x, z) => {
    const u = (x - minx) / CELL, v = (z - minz) / CELL, j = Math.min(Math.max(Math.floor(u), 0), cols - 2), k = Math.min(Math.max(Math.floor(v), 0), rows - 2), n = k * cols + j, f = u - j, g = v - k;
    return (grid[n] * (1 - f) + grid[n + 1] * f) * (1 - g) + (grid[n + cols] * (1 - f) + grid[n + cols + 1] * f) * g;
  };
  return { box: { minx, minz, maxx, maxz }, at };
}
