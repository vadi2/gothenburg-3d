// The raised beds of Brunnsparken: rims of granite at the height of a seat, soil, shrubs, and two long benches. Where: src/yards/brunnsparken.js.
import { bedRows } from '../yards/bed-rows.js';
import { BEDS, besideStanding, HIGH, LONG_BENCHES, sidesOf, THICK } from '../yards/brunnsparken.js';

const STONE = '#9a968e', SOIL = '#403c2c', WOOD = '#7d6a55';
const SINK = 0.3, SOIL_LOW = 0.07; // m: how deep a rim goes into the ground, and the soil below its top
const SEAT = { high: 0.45, thick: 0.09, wide: 0.5 }, LEG = 2.4; // m; the last: from one foot of a long bench to the next

export default {
  name: 'brunnsparken-beds',
  order: 41,
  init(ctx) {
    const { THREE, heightAt } = ctx, pos = [], col = [], c = new THREE.Color();
    const face = (hex, ...corners) => { c.set(hex); for (const p of corners) { pos.push(...p); col.push(c.r, c.g, c.b); } };
    const quad = (hex, p, q, r, s) => face(hex, p, q, r, p, r, s);
    const solid = [];

    const plants = BEDS.flatMap((ring, n) => {
      const sides = sidesOf(ring), top = Math.max(...ring.map(([x, z]) => heightAt(x, z))) + HIGH; // level all round
      const inner = sides.map((s, i) => { // the corner between this side and the one before, THICK inside both
        const p = sides.at(i - 1), k = THICK / (1 + p.nx * s.nx + p.nz * s.nz);
        return [s.a[0] - k * (p.nx + s.nx), s.a[1] - k * (p.nz + s.nz)];
      });
      const mid = ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]), at = ([x, z], y) => [x, y, z];
      sides.forEach(({ a, b, dx, dz, nx, nz, long }, i) => {
        const p = inner[i], q = inner[(i + 1) % ring.length], foot = Math.min(heightAt(...a), heightAt(...b)) - SINK, soil = top - SOIL_LOW;
        quad(STONE, at(b, foot), at(a, foot), at(a, top), at(b, top));
        quad(STONE, at(a, top), at(p, top), at(q, top), at(b, top));
        quad(STONE, at(p, soil), at(q, soil), at(q, top), at(p, top));
        face(SOIL, at(p, soil), at(mid, soil), at(q, soil));
        solid.push({ x: (a[0] + b[0] - nx * THICK) / 2, z: (a[1] + b[1] - nz * THICK) / 2, rot: Math.atan2(dx, dz), len: long, r: THICK / 2 });
      });
      return besideStanding(bedRows([inner])).map(([x, z, dx, dz, len], i) => {
        const rot = Math.atan2(dx, dz), luck = (n * 0.382 + i * 0.618) % 1;
        solid.push({ x, z, rot, len, r: 0.5 });
        return { x, z, rot, len, wide: 1, h: 0.45 + 0.35 * luck, kind: 'shrubs', luck, loose: true, top: top - SOIL_LOW - 0.04 };
      });
    });
    (ctx.gardenHedges ??= []).push(...plants);

    const geometry = new THREE.BufferGeometry();
    for (const [name, list] of [['position', pos], ['color', col]]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    geometry.computeVertexNormals();
    const rims = new THREE.Mesh(geometry, ctx.materials.cover(new THREE.MeshLambertMaterial({ name: 'brunnsparken-beds', vertexColors: true }), 'granite-slabs'));

    const boxes = LONG_BENCHES.flatMap(([a, b]) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, rot = Math.atan2(b[0] - a[0], b[1] - a[1]), y = Math.max(heightAt(...a), heightAt(...b)), feet = Math.round(long / LEG) + 1;
      solid.push({ x, z, rot, len: long, r: SEAT.wide / 2 });
      const box = (w, y0, y1, l, v) => ({ x, z, rot, y, w, y0, y1, l, v });
      return [box(SEAT.wide, SEAT.high - SEAT.thick, SEAT.high, long, 0), ...Array.from({ length: feet }, (_, i) => box(SEAT.wide - 0.1, -SINK, SEAT.high - SEAT.thick, 0.12, (i / (feet - 1) - 0.5) * (long - 0.5)))];
    });
    const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ name: 'brunnsparken-benches', color: WOOD }), boxes.length), o = new THREE.Object3D();
    boxes.forEach(({ x, z, rot, y, w, y0, y1, l, v }, i) => {
      o.position.set(x + Math.sin(rot) * v, y + (y0 + y1) / 2, z + Math.cos(rot) * v); o.rotation.y = rot; o.scale.set(w, y1 - y0, l); o.updateMatrix();
      seats.setMatrixAt(i, o.matrix);
    });
    for (const mesh of [rims, seats]) { mesh.name = mesh.material.name; mesh.castShadow = mesh.receiveShadow = true; ctx.scene.add(mesh); }
    // Solid for the bike and for people on foot, and no wall for the camera.
    ctx.posts.push({ kind: 'planting', items: solid, shade: [], parts: ({ len, r }) => [[0, r - len / 2, 0, len / 2 - r, r]] });
  },
};
