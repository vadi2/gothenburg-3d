// Wooden and iron frames in Trädgårdsföreningen (T46): the dome on its playground, and in the east the open hall of beams on the surveyed foot wall by the rose beds, the arbour on the gravel by the east path, and two pergolas over
// paths by the pond. Where they stand and how their beams lie is off the city's aerial photos of 2021 and 2025 (CC0); how high they are, and what of, is a guess (docs/reference/parks-and-yards-from-above.md).
import { model, box } from './street-models.js';
import { bush, leafMaterial } from '../yards/crop-models.js';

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
// The dome of iron in the middle of the playground, with roses climbing on it: after a photo and its shadow of 2021. Half as wide as r; high to the ring, top to where its ribs meet; turn: rad, so that no post touches a bench of the map.
const DOME = { at: [460.5, 305.2], r: 2.5, high: 2.45, top: 3.7, posts: 8, turn: 0.23 }, DARK = '#2b3136', LEAVES = ['#4b6238', '#3f552f', '#5c7443', '#526b3a'], FLAGS = '#8d8c86';
const HEAD = 2.45; // m under a pergola's beams
const SEEN = 260;  // m

export default {
  name: 'garden-pergolas',
  order: 46.6,
  init(ctx) {
    const solid = [];
    east(ctx, frame(ctx, ARBOUR.at, solid));
    dome(ctx, frame(ctx, DOME.at, solid));
    ctx.posts?.push({ kind: 'pole', items: solid, parts: ({ r }) => [[0, 0, 0, 0, r]] });
  },
};

/** Posts and beams, gathered in one mesh that is seen from around `at`; every post is added to `solid` as well. */
function frame(ctx, [X, Z], solid) {
  const { THREE: T } = ctx, Y = ctx.heightAt(X, Z), parts = [];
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
  const add = (shape, x, y, z, colour) => parts.push([shape.translate(x - X, y - Y, z - Z), colour]);
  /** Leaves on it: tufts as [x, y, z, how wide, how high]. */
  const grow = (tufts, colours) => {
    const leaves = [];
    tufts.forEach(([x, y, z, r, high], i) => bush(T, leaves, x - X, y - Y, z - Z, r, high, 26, 0.15, i * 0.618, colours));
    put('garden-roses', leaves, leafMaterial(T));
  };
  const put = (name, shapes, material) => {
    const mesh = new T.Mesh(model(T, shapes), material);
    Object.assign(mesh, { name, castShadow: true, receiveShadow: true });
    mesh.position.set(X, Y, Z);
    mesh.updateMatrixWorld();
    ctx.scene.add(mesh);
    ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(mesh.position) < SEEN; });
  };
  /** Call when it is whole. */
  const show = (name) => put(name, parts, new T.MeshLambertMaterial({ vertexColors: true }));
  return { post, beam, add, grow, show };
}

/** The hall, the arbour and the pergolas. */
function east(ctx, { post, beam, show }) {
  const [X, Z] = ARBOUR.at;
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
  show('garden-pergolas');
}

/** The dome: two rings on its posts, a rib from each to the crown, and there it curls outwards. */
function dome(ctx, { post, beam, add, grow, show }) {
  const { THREE: T } = ctx;
  const { at: [x0, z0], r, high, top, posts, turn } = DOME, y0 = ctx.heightAt(x0, z0);
  const tufts = [];
  const spot = (i, far, y) => { const a = turn + (i / posts) * 2 * Math.PI; return [x0 + far * Math.cos(a), y0 + y, z0 + far * Math.sin(a)]; };
  for (let i = 0; i < posts; i++) {
    const [x, , z] = spot(i, r, 0);
    post(x, z, y0 + high, 0.045, DARK);
    for (const y of [high, high - 0.35]) beam(spot(i, r, y), spot(i + 1, r, y), 0.05, 0.05, DARK);
    const rib = Array.from({ length: 7 }, (_, k) => { const t = (k / 6) * 1.42; return spot(i, r * Math.cos(t), high + (top - high) * Math.sin(t)); });
    rib.push(spot(i, 0.42, top + 0.3), spot(i, 0.62, top + 0.26));
    rib.slice(1).forEach((p, k) => beam(rib[k], p, 0.05, 0.05, DARK));
    if (i % 2) for (let k = 0; k < 14; k++) { // up the post and along the ring
      const luck = Math.abs(Math.sin(i * 12.9 + k * 78.2)) % 1, [px, py, pz] = k < 9 ? spot(i, r + 0.1 * (luck - 0.5), k * 0.27) : spot(i + (k - 11) * 0.24, r * 0.97, high - 0.25 + 0.15 * luck);
      tufts.push([px, py, pz, 0.15 + 0.12 * luck, 0.3 + 0.15 * luck]);
    }
  }
  add(box(T, 2.2, 0.1, 2.2, 0, 0, 0), x0, y0 + 0.02, z0, FLAGS);
  grow(tufts, LEAVES);
  show('garden-dome');
}
