// The mini-golf by Nya Allén (T46): the rolling turf, to look at and to ride over, and what stands round it. Where all of it is, and what is a guess: yards/nya-allen-golf.js.
import { BAR, BOARDS, COURSE, HUT, LAMPS, onCourse, turfOver } from '../yards/nya-allen-golf.js';
import { box, cyl, model } from './street-models.js';

const CELL = 0.5; // m between the corners of the turf
const DEEP = 0.4; // m into the ground
const SEEN = 300; // m

export default {
  name: 'mini-golf',
  order: 9.6, // before what grows
  init(ctx) {
    const { THREE: T, scene, camera } = ctx, xs = COURSE.map(([x]) => x), zs = COURSE.map(([, z]) => z);
    const edge = { minx: Math.min(...xs), minz: Math.min(...zs), maxx: Math.max(...xs), maxz: Math.max(...zs) }, X = (edge.minx + edge.maxx) / 2, Z = (edge.minz + edge.maxz) / 2;
    const others = ctx.terraceAt;
    ctx.terraceAt = (x, z) => !!others?.(x, z) || onCourse(x, z); // no grass grows through it

    const turf = new T.Mesh(turfShape(T, ctx, edge), ctx.materials.cover(new T.MeshLambertMaterial({ color: '#6f9a63' }), 'lawn'));
    const parts = [], solid = [], ground = (x, z) => ctx.heightAt(x, z);
    /** A box on the ground at x, z: size, height of its lower side over the lowest corner, colour. */
    const block = ({ x, z, rot }, [w, h, d], y, colour, dx = 0, dz = 0) => parts.push([box(T, w, h, d, dx, y + h / 2, dz).rotateY(rot).translate(x, 0, z), colour]);
    for (const [x, z, rot] of BOARDS) block({ x, z, rot }, [1.5, 0.14, 0.14], ground(x, z) + turfOver(x, z) - 0.02, '#b9ab8d');
    for (const [x, z] of LAMPS) {
      const y = ground(x, z);
      parts.push([cyl(T, 0.09, 0.09, 0.8 + DEEP, 10, x, y + (0.8 - DEEP) / 2, z), '#26282a'], [cyl(T, 0.12, 0.12, 0.06, 10, x, y + 0.83, z), '#3a3d40']);
      solid.push({ x, z, rot: 0, long: 0, r: 0.12 });
    }
    { // The hut: dark boards, a flat roof with a pale edge, a hatch towards the course.
      const y = ground(HUT.x, HUT.z), at = (...rest) => block(HUT, ...rest);
      at([HUT.long, HUT.high + DEEP, HUT.wide], y - DEEP, '#4a4d49');
      at([HUT.long + 0.5, 0.18, HUT.wide + 0.5], y + HUT.high, '#5d6468');
      at([HUT.long + 0.6, 0.1, HUT.wide + 0.6], y + HUT.high - 0.06, '#9a9d9a');
      at([0.05, 1.1, 3.4], y + 1.05, '#1f2426', -HUT.long / 2 - 0.02);
      at([0.4, 0.06, 3.6], y + 1, '#8d7a5c', -HUT.long / 2 - 0.2);
      at([0.05, 2.05, 0.9], y + 0.05, '#2f3a36', -HUT.long / 2 - 0.02, 2.6);
    }
    { // The bar: white, with its long side open towards the course.
      const y = ground(BAR.x, BAR.z), at = (...rest) => block(BAR, ...rest);
      at([BAR.long, BAR.high + DEEP, BAR.wide], y - DEEP, '#c9cac4');
      at([BAR.long + 0.2, 0.08, BAR.wide + 0.2], y + BAR.high, '#dcddd8');
      at([BAR.long - 1.6, 1.1, 0.05], y + 1.05, '#23282a', 0, -BAR.wide / 2 - 0.02);
      at([BAR.long - 1.4, 0.06, 0.45], y + 1, '#8d7a5c', 0, -BAR.wide / 2 - 0.22);
    }
    const things = new T.Mesh(model(T, parts), new T.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(turf, { name: 'mini-golf-turf', receiveShadow: true });
    Object.assign(things, { name: 'mini-golf-things', castShadow: true, receiveShadow: true });
    scene.add(turf, things);
    for (const { x, z, long, wide, rot } of [HUT, BAR]) {
      const c = Math.cos(rot), s = Math.sin(rot);
      ctx.addCollider([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => { const u = (i * long) / 2, v = (j * wide) / 2; return [x + u * c + v * s, z - u * s + v * c]; }), 'building');
    }
    ctx.posts?.push({ kind: 'pole', items: solid, parts: ({ r }) => [[0, 0, 0, 0, r]] });

    ctx.onUpdate(function raise() { // from the first frame on, when everything else has been laid on the ground of the map
      if (!raise.done) { raise.done = true; ctx.raiseGround((x, z, h) => (onCourse(x, z) ? h + turfOver(x, z) : h), edge); }
      const p = camera.position;
      things.visible = Math.hypot(p.x - X, p.z - Z) < SEEN;
    });
    ctx.stats.miniGolf = { triangles: turf.geometry.index.count / 3 };
  },
};

/** A grid over the course. Corners that would lie outside move to its edge. */
function turfShape(T, ctx, { minx, minz, maxx, maxz }) {
  const cols = Math.ceil((maxx - minx) / CELL) + 1, rows = Math.ceil((maxz - minz) / CELL) + 1, corner = new Map(), at = [], index = [];
  const inside = (i, j) => onCourse(minx + i * CELL, minz + j * CELL);
  const point = (i, j) => {
    const key = j * (cols + 1) + i;
    if (!corner.has(key)) {
      let x = minx + i * CELL, z = minz + j * CELL;
      if (!inside(i, j)) [x, z] = nearestOnEdge(x, z);
      corner.set(key, at.length / 3);
      at.push(x, ctx.heightAt(x, z) + turfOver(x, z), z);
    }
    return corner.get(key);
  };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (![[0, 0], [1, 0], [1, 1], [0, 1]].some(([a, b]) => inside(i + a, j + b))) continue;
    const a = point(i, j), b = point(i + 1, j), c = point(i + 1, j + 1), d = point(i, j + 1);
    index.push(a, d, c, a, c, b);
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(at, 3)).setIndex(index);
  g.computeVertexNormals();
  return g;
}

function nearestOnEdge(x, z) {
  let best = [x, z], near = Infinity;
  COURSE.forEach(([ax, az], i) => {
    const [bx, bz] = COURSE[(i + 1) % COURSE.length], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), p = [ax + dx * t, az + dz * t], d = Math.hypot(x - p[0], z - p[1]);
    if (d < near) { near = d; best = p; }
  });
  return best;
}
