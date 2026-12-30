// Wooden and iron frames in the east of Trädgårdsföreningen (T46): the open hall of beams on the surveyed foot wall by the rose beds, the arbour on the gravel by the east path, and two pergolas over
// paths by the pond. Where they stand and how their beams lie is off the city's aerial photos of 2021 and 2025 (CC0); how high they are, and what of, is a guess (docs/reference/parks-and-yards-from-above.md).
import { model, box } from './street-models.js';

const WOOD = '#5d5348', PALE = '#a5a79c', IRON = '#59655c', DEEP = 0.4; // m into the ground
// The hall: its western corner, its direction, how long and how wide it is, m. Local x runs along it, local z to its south-eastern side.
const HALL = { at: [579.2, 108.3], rot: Math.atan2(9.2, 13.7), long: 16.5, wide: 7.4, high: 2.7, beams: 18, shaded: 2.3 };
const ARBOUR = { at: [621.9, 84.4], size: 4, high: 2.2 };
export const PERGOLAS = [ // the middle of each frame, how wide they are. The second follows its path in the map, which bends more than the real one, and leaves the crossings open
  { wide: 2.4, frames: [[601.3, 144.2], [602.2, 145.6], [603.1, 147]] },
  { wide: 2.7, frames: [[602, 175.2], [601.3, 177.7], [600.95, 181.6], [600.75, 183.3], [601.4, 187.8]] },
];
/** The feet of a pergola: for each frame its two posts, across the way from the frame before it to the next. */
export const pergolaFeet = ({ wide, frames }) => frames.map(([x, z], i) => {
  const [ax, az] = frames[Math.max(0, i - 1)], [bx, bz] = frames[Math.min(frames.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az), ox = (-(bz - az) / l) * (wide / 2), oz = ((bx - ax) / l) * (wide / 2);
  return [[x - ox, z - oz], [x + ox, z + oz]];
});
const HEAD = 2.45; // m under a pergola's beams
const SEEN = 260;  // m

export default {
  name: 'garden-pergolas',
  order: 46.6,
  init(ctx) {
    const { THREE: T, scene, camera } = ctx, parts = [], solid = [], [X, Z] = ARBOUR.at, Y = ctx.heightAt(X, Z);
    const post = (x, z, top, r, colour) => {
      const y = ctx.heightAt(x, z) - DEEP;
      parts.push([box(T, 2 * r, top - y, 2 * r, x - X, (top + y) / 2 - Y, z - Z), colour]);
      solid.push({ x, z, rot: 0, len: 0, r });
    };
    /** A beam from a to b, both [x, y, z] in the world. */
    const beam = ([ax, ay, az], [bx, by, bz], w, h, colour) => {
      const flat = Math.hypot(bx - ax, bz - az), long = Math.hypot(flat, by - ay);
      parts.push([box(T, w, h, long, 0, 0, 0).rotateX(-Math.atan2(by - ay, flat)).rotateY(Math.atan2(bx - ax, bz - az)).translate((ax + bx) / 2 - X, (ay + by) / 2 - Y, (az + bz) / 2 - Z), colour]);
    };

    { // The hall: three long beams on posts, crossed by many, which reach out on the side of the beds; pale laths over the rest.
      const { at: [x0, z0], rot, long, wide, high, beams, shaded } = HALL, c = Math.cos(rot), s = Math.sin(rot);
      const spot = (u, v) => [x0 + u * c + v * s, z0 - u * s + v * c], top = high + Math.max(...[[0, 0], [long, 0], [0, wide], [long, wide]].map(([u, v]) => ctx.heightAt(...spot(u, v))));
      const at = (u, v, y) => { const [x, z] = spot(u, v); return [x, y, z]; };
      for (const v of [0.15, shaded, wide - 0.15]) {
        beam(at(0, v, top), at(long, v, top), 0.12, 0.2, WOOD);
        for (let i = 0; i <= 5; i++) post(...spot(0.15 + ((long - 0.3) * i) / 5, v), top - 0.1, 0.07, WOOD);
      }
      for (let i = 0; i < beams; i++) { const u = 0.1 + ((long - 0.2) * i) / (beams - 1); beam(at(u, -0.8, top + 0.17), at(u, wide + 0.1, top + 0.17), 0.07, 0.15, WOOD); }
      for (let v = shaded + 0.2; v < wide; v += 0.3) beam(at(1.6, v, top + 0.27), at(long - 0.6, v, top + 0.27), 0.12, 0.035, PALE);
    }
    { // The arbour: an arch on each side and two that cross, with laths between them.
      const { size, high } = ARBOUR, r = size / 2, corners = [[-r, -r], [r, -r], [r, r], [-r, r]], level = Math.max(...corners.map(([u, v]) => ctx.heightAt(X + u, Z + v)));
      for (const [u, v] of corners) post(X + u, Z + v, level + high, 0.05, IRON);
      const arch = ([ax, az], [bx, bz], rise, w) => { const p = (t) => [X + ax + (bx - ax) * t, level + high + rise * Math.sin(Math.PI * t), Z + az + (bz - az) * t]; for (let i = 0; i < 10; i++) beam(p(i / 10), p((i + 1) / 10), w, w, IRON); };
      corners.forEach((a, i) => arch(a, corners[(i + 1) % 4], 0.9, 0.06));
      arch(corners[0], corners[2], 1.5, 0.06); arch(corners[1], corners[3], 1.5, 0.06);
      for (const d of [-0.6, -0.2, 0.2, 0.6]) { const up = 1.45 - Math.abs(d) * 0.55; arch([d * r, -r], [d * r, r], up, 0.03); arch([-r, d * r], [r, d * r], up, 0.03); }
    }
    for (const pergola of PERGOLAS) {
      const foot = pergolaFeet(pergola), top = foot.map((two) => HEAD + Math.max(...two.map((p) => ctx.heightAt(...p))));
      foot.forEach(([a, b], i) => {
        for (const p of [a, b]) post(...p, top[i], 0.05, WOOD);
        const over = ([x, z], [fromX, fromZ]) => [x + (x - fromX) * 0.1, top[i] + 0.12, z + (z - fromZ) * 0.1];
        beam(over(a, b), over(b, a), 0.07, 0.14, WOOD);
        if (i) [a, b].forEach(([x, z], k) => beam([foot[i - 1][k][0], top[i - 1], foot[i - 1][k][1]], [x, top[i], z], 0.07, 0.12, WOOD));
      });
    }
    const mesh = new T.Mesh(model(T, parts), new T.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(mesh, { name: 'garden-pergolas', castShadow: true, receiveShadow: true });
    mesh.position.set(X, Y, Z);
    mesh.updateMatrixWorld();
    scene.add(mesh);
    ctx.posts?.push({ kind: 'pole', items: solid, parts: ({ r }) => [[0, 0, 0, 0, r]] });
    ctx.onUpdate(() => { mesh.visible = camera.position.distanceTo(mesh.position) < SEEN; });
  },
};
