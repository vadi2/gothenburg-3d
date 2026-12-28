// The three ski jumps on the slope in the wood at (4455, 1216): the ramps of planks on posts, the tower at the top of the long one, and the boards along the mats, which are in yards/far/kalltorp-from-above.js (T68).
// Where they lie and how wide they are: the city's aerial photo of 2025 (CC0). How high the ramps stand is a guess, from the slope of the ground and what jumps of this size need.
import { Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kit } from '../yards/machines.js';

const SEEN = 700; // m: from how far away they are drawn
const CLEAR = 0.5; // m: a ramp is nowhere lower than this over the ground
const PLANKS = '#8a857c', POSTS = '#6b6156', RAIL = '#79736a', TRACK = '#4c5052', BOARD = '#3f3a35';
/** From the top to the edge where one jumps: [x, z] of both, width, and along the way [share of it, metres above the ground at the edge]. `deck`: the length of the platform at the top. */
const RAMPS = [
  { from: [4404, 1234], to: [4440, 1216.6], wide: 2.6, deck: 5.5, line: [[0, 17.4], [0.14, 17.2], [0.24, 14.3], [0.62, 4.6], [0.72, 2.9], [0.84, 1.8], [1, 1.3]] },
  { from: [4437, 1242], to: [4463.5, 1229], wide: 1.8, deck: 2.5, line: [[0, 10.4], [0.1, 10.2], [0.65, 3.7], [0.8, 2.5], [1, 1.2]] },
  { from: [4456.5, 1222], to: [4470.5, 1214.6], wide: 1.4, deck: 1.5, line: [[0, 7.4], [0.1, 7.2], [0.65, 2.9], [0.82, 1.6], [1, 0.9]] },
];
/** Boards on edge along the mats. */
const BOARDS = [
  [[4440.5, 1214.6], [4450, 1208.4], [4460, 1202.4], [4472, 1196.2], [4483, 1190.4]], [[4443, 1218.5], [4460, 1210], [4473, 1203.2], [4482, 1198.2]],
  [[4471.4, 1212.4], [4479, 1208.6]], [[4472.6, 1215.4], [4480, 1211.8]], [[4465.3, 1225.6], [4485, 1216.3]],
];

/** One ramp: planks with a dark track for the skis, a rail on both sides, and posts wherever it stands clear of the ground. */
function ramp(ctx, { from, to, wide, deck, line }) {
  const dx = to[0] - from[0], dz = to[1] - from[1], long = Math.hypot(dx, dz), sill = ctx.heightAt(...to);
  const k = kit(from[0], 0, from[1], Math.atan2(dx, dz)), ground = (u, v) => ctx.heightAt(...k.world(u, v)), side = wide / 2, n = Math.round(long / 1.5);
  const planned = (t) => { const i = Math.max(1, line.findIndex(([w]) => w >= t)), [a, b] = [line[i - 1], line[i]]; return sill + a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); };
  const at = Array.from({ length: n + 1 }, (_, i) => [i / n * long, Math.max(planned(i / n), ...[-side, 0, side].map((u) => ground(u, i / n * long) + CLEAR))]);
  for (let i = 1; i < at.length; i++) {
    const [[az, ay], [bz, by]] = [at[i - 1], at[i]], beam = (u, lift, w, h, col) => k.beam(u, [ay + lift, az], [by + lift, bz], w, h, col);
    beam(0, -0.15, wide, 0.3, PLANKS);
    for (const s of [-1, 1]) { beam(s * side * 0.3, 0.02, 0.2, 0.06, TRACK); beam(s * side, 0.25, 0.08, 0.5, RAIL); beam(s * side, 0.95, 0.08, 0.1, RAIL); }
  }
  for (let v = deck; v < long - 0.5; v += 3.2) {
    const top = at[Math.round(v / long * n)][1];
    for (const s of [-1, 1]) {
      const foot = ground(s * side, v) - 0.4;
      if (top - foot > 0.7) k.box(0.16, top - foot - 0.2, 0.16, s * side, (top + foot - 0.2) / 2, v, POSTS);
      k.box(0.07, 0.95, 0.07, s * side, top + 0.45, v, RAIL);
    }
    if (top - ground(0, v) > 2) k.box(wide, 0.12, 0.1, 0, (top + ground(0, v)) / 2, v, POSTS);
  }
  // The platform on four posts, a rail round three sides
  const top = at[0][1], half = side + 0.7;
  k.box(half * 2, 0.25, deck, 0, top - 0.15, deck / 2 - 0.4, PLANKS);
  k.box(half * 2, 0.1, 0.1, 0, top + 1, -0.4, RAIL); k.box(half * 2, 0.1, 0.1, 0, top + 0.5, -0.4, RAIL);
  for (const s of [-1, 1]) {
    k.box(0.1, 0.1, deck, s * half, top + 1, deck / 2 - 0.4, RAIL); k.box(0.1, 0.1, deck, s * half, top + 0.5, deck / 2 - 0.4, RAIL);
    for (const v of [-0.3, deck - 0.6]) { const foot = ground(s * half, v) - 0.4; k.box(0.2, top + 1 - foot, 0.2, s * half, (top + 1 + foot) / 2, v, POSTS); }
    const low = ground(s * half, deck / 2) + 0.3; // a brace from corner to corner
    k.beam(s * half, [low, -0.3], [top - 0.3, deck - 0.6], 0.1, 0.12, POSTS);
  }
  k.block(ctx, -half, -0.4, half, deck);
  k.block(ctx, -side, deck, side, long); // too low to ride under, or full of posts
  return k.parts;
}

function boards(ctx, line) {
  const parts = [];
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 3), k = kit(ax, 0, az, Math.atan2(bx - ax, bz - az)), step = Math.hypot(bx - ax, bz - az) / n;
    for (let j = 0; j < n; j++) k.beam(0, [ctx.heightAt(...k.world(0, j * step)) + 0.3, j * step], [ctx.heightAt(...k.world(0, (j + 1) * step)) + 0.3, (j + 1) * step], 0.08, 0.7, BOARD);
    parts.push(...k.parts);
  }
  return parts;
}

export default {
  name: 'kalltorp-ski-jump',
  order: 41,
  init(ctx) {
    const mesh = new Mesh(mergeGeometries([...RAMPS.flatMap((r) => ramp(ctx, r)), ...BOARDS.flatMap((b) => boards(ctx, b))]), new MeshLambertMaterial({ vertexColors: true, name: 'kalltorp-ski-jump' }));
    mesh.name = 'kalltorp-ski-jump';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.geometry.computeBoundingSphere();
    ctx.scene.add(mesh);
    const { center } = mesh.geometry.boundingSphere;
    ctx.onUpdate(() => { mesh.visible = ctx.camera.position.distanceTo(center) < SEEN; });
  },
};
