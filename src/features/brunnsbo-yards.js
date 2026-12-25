// What stands in the yards of Brunnsbo (T72): on the square the kerb round its lawn, long seats and hedges, two tables for table tennis at the school, and the frames of the
// raised beds between the pale towers. Where: src/yards/brunnsbo-square.js and brunnsbo-towers.js; the ground is drawn by pitches.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HEDGES, LAWN, SEATS, TABLES } from '../yards/brunnsbo-square.js';
import { FRAMES } from '../yards/brunnsbo-towers.js';

const KERB = 0.35, HIGH = 0.4, SEAT = 0.45; // m: wide and high; the height of a seat
const STONE = new Color('#a8a39a').toArray(), PLANK = new Color('#7a6650').toArray(), GREEN = new Color('#2f7d5b').toArray(), WHITE = new Color('#d8dad8').toArray();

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
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), at = (k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
      for (let k = 0; k < n; k++) make(at(k), at(k + 1));
    };

    const [w, n, e, s] = LAWN, k = KERB / 2;
    for (const [a, b] of [[[w - k, n - KERB], [w - k, s + KERB]], [[e + k, n - KERB], [e + k, s + KERB]], [[w, n - k], [e, n - k]], [[w, s + k], [e, s + k]]]) {
      pieces(a, b, 2.2, (p, q) => bar(p, q, KERB, HIGH + 0.3, -0.3, STONE));
      solid(a, b, KERB);
    }
    for (const [a, b] of SEATS) {
      pieces(a, b, 2.4, (p, q) => {
        for (const side of [-0.165, 0, 0.165]) bar(p, q, 0.14, 0.05, SEAT - 0.05, PLANK, side);
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]), on = (d) => [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l];
        for (const d of [0.4, l - 0.6]) bar(on(d), on(d + 0.2), 0.42, SEAT + 0.15, -0.2, STONE);
      });
      solid(a, b, 0.5);
    }
    for (const [a, b] of TABLES) {
      const on = (d) => [a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d], n = [(b[1] - a[1]) / 2.7 * 0.8, (a[0] - b[0]) / 2.7 * 0.8], m = on(0.5); // n: from the middle to a side, and a little beyond
      bar(a, b, 1.52, 0.06, 0.7, GREEN);
      for (const d of [0.16, 0.72]) bar(on(d), on(d + 0.12), 1, 0.9, -0.2, STONE);
      bar([m[0] - n[0], m[1] - n[1]], [m[0] + n[0], m[1] + n[1]], 0.02, 0.15, 0.76, WHITE); // the net, of sheet
      solid(a, b, 1.52);
    }
    for (const f of FRAMES) f.forEach((a, i) => bar(a, f[(i + 1) % 4], 0.06, 0.55, -0.2, PLANK));
    for (const [[ax, az], [bx, bz], wide, h] of HEDGES) {
      solid([ax, az], [bx, bz], wide * 0.8);
      (ctx.gardenHedges ??= []).push({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), kind: 'hedge', luck: 0.5, h, wide });
    }
    const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'brunnsbo-yards';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
  },
};
