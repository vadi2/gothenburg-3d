// What stands in the yards of Brunnsbo (T72): long seats on the square, two tables for table tennis at the school, and the frames of the
// raised beds between the pale towers, with those round Kyrkbyn (T28). Where: src/yards/brunnsbo-square.js, brunnsbo-towers.js and kyrkbyn-yards.js; the ground is drawn by pitches.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SEATS, TABLES } from '../yards/brunnsbo-square.js';
import { between, FRAMES } from '../yards/brunnsbo-towers.js';
import { KYRKBYN_FRAMES, SOIL_UP } from '../yards/kyrkbyn-yards.js';

const SEAT = 0.45; // m, its height
const SOIL = new Color('#4b4337').toArray(), STONE = new Color('#a8a39a').toArray(), PLANK = new Color('#7a6650').toArray(), GREEN = new Color('#2f7d5b').toArray(), WHITE = new Color('#d8dad8').toArray();

export default {
  name: 'brunnsbo-yards',
  order: 41,
  init(ctx) {
    const parts = [];
    /** A bar from a to b, `wide` and `high` m, its lower side `up` m above the ground. */
    const bar = ([ax, az], [bx, bz], wide, high, up, colour, side = 0) => {
      const long = Math.hypot(bx - ax, bz - az), rot = Math.atan2(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2;
      const g = new BoxGeometry(wide, high, long).translate(side, up + high / 2, 0).rotateY(rot).translate(x, ctx.heightAt(x, z), z);
      g.deleteAttribute('uv');
      parts.push(g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => colour[i % 3]), 3)));
    };
    const solid = ([ax, az], [bx, bz], wide) => {
      const l = Math.hypot(bx - ax, bz - az), u = (bx - ax) / l * wide / 2, v = (bz - az) / l * wide / 2;
      ctx.addCollider(Float64Array.of(ax + v, az - u, bx + v, bz - u, bx - v, bz + u, ax - v, az + u), 'landmark');
    };
    const pieces = (a, b, step, make) => { // follows the ground
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      for (let k = 0; k < n; k++) make(between(a, b, k / n), between(a, b, (k + 1) / n));
    };

    for (const [a, b, wall] of SEATS) {
      pieces(a, b, 2.4, (p, q) => {
        for (const side of [-0.165, 0, 0.165]) bar(p, q, 0.14, 0.05, SEAT - 0.05, PLANK, side);
        if (wall) return bar(p, q, 0.42, SEAT + 0.15, -0.2, STONE);
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        for (const d of [0.4, l - 0.6]) bar(between(p, q, d / l), between(p, q, (d + 0.2) / l), 0.42, SEAT + 0.15, -0.2, STONE);
      });
      solid(a, b, 0.5);
    }
    for (const [a, b] of TABLES) {
      bar(a, b, 1.52, 0.06, 0.7, GREEN);
      for (const d of [0.16, 0.72]) bar(between(a, b, d), between(a, b, d + 0.12), 1, 0.9, -0.2, STONE);
      // the net, of sheet: across the middle and a little beyond both sides
      const [x, z] = between(a, b, 0.5), u = (b[1] - a[1]) / 2.7 * 0.8, v = (a[0] - b[0]) / 2.7 * 0.8;
      bar([x - u, z - v], [x + u, z + v], 0.02, 0.15, 0.76, WHITE);
      solid(a, b, 1.52);
    }
    for (const f of [...FRAMES, ...KYRKBYN_FRAMES]) f.forEach((a, i) => bar(a, f[(i + 1) % 4], 0.06, 0.55, -0.2, PLANK));
    for (const [a, b, c, d] of KYRKBYN_FRAMES) { // full of earth
      const from = between(a, d, 0.5), to = between(b, c, 0.5), wide = Math.hypot(d[0] - a[0], d[1] - a[1]);
      bar(from, to, wide - 0.06, SOIL_UP + 0.2, -0.2, SOIL);
      solid(from, to, wide);
    }
    const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'brunnsbo-yards';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
  },
};
