// The stone table and the low round seat on the terrace of Stora Katrinelund's hill (T46). Where they stand, and what is a guess: yards/katrinelund-yard.js.
import { TERRACE } from '../yards/katrinelund-yard.js';
import { cyl, model } from './street-models.js';

const HIGH = { table: 0.7, seat: 0.42 }, DEEP = 0.5, WIDE = 0.45, PIECES = 22; // m: above the ground, into it, how deep the seat is; stones in the seat
const STONE = ['#a39f94', '#9b978c', '#aaa69b'], TOP = '#8d8a83';
const SEEN = 260; // m

export default {
  name: 'katrinelund-yard',
  order: 46,
  init(ctx) {
    const { THREE: T, scene, camera } = ctx, { x: X, z: Z, table, seat, open } = TERRACE, base = ctx.heightAt(X, Z), parts = [], stones = [];
    const from = (open[1] * Math.PI) / 180, step = ((360 - open[1] + open[0]) * Math.PI) / 180 / PIECES, long = 2 * seat * Math.sin(step / 2);
    for (let i = 0; i < PIECES; i++) {
      const a = from + step * (i + 0.5), x = X + seat * Math.cos(a), z = Z + seat * Math.sin(a), rot = -a; // its length across the way from the middle
      const top = ctx.heightAt(x, z) - base + HIGH.seat;
      parts.push([wedge(T, step, top).translate(X, 0, Z), STONE[(i * 2) % 3]]);
      stones.push({ x, z, rot });
    }
    parts.push([cyl(T, 0.5, 0.6, HIGH.table + DEEP, 12, X, (HIGH.table - DEEP) / 2, Z), STONE[1]], [cyl(T, table, table, 0.16, 24, X, HIGH.table, Z), TOP]);
    const mesh = new T.Mesh(model(T, parts), new T.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(mesh, { name: 'katrinelund-yard', castShadow: true, receiveShadow: true });
    mesh.position.y = base;
    scene.add(mesh);
    ctx.posts.push({ kind: 'barrier', items: stones, parts: () => [[0, -long / 2, 0, long / 2, WIDE / 2]] }, { kind: 'barrier', items: [{ x: X, z: Z, rot: 0 }], parts: () => [[0, 0, 0, 0, table]] });
    ctx.onUpdate(() => { const p = camera.position; mesh.visible = Math.hypot(p.x - X, p.z - Z) < SEEN; });

    /** One stone of the seat, `angle` of the ring, round the middle of the terrace. */
    function wedge(T3, angle, top) {
      const i = parts.length, a0 = from + angle * i, gap = 0.012 / seat, shape = new T3.Shape();
      shape.absarc(0, 0, seat + WIDE / 2, a0 + gap, a0 + angle - gap, false);
      shape.absarc(0, 0, seat - WIDE / 2, a0 + angle - gap, a0 + gap, true);
      const depth = HIGH.seat + DEEP;
      return new T3.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 2 }).rotateX(Math.PI / 2).translate(0, top, 0);
    }
  },
};
