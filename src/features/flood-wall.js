// The wall against floods on Packhuskajen, its benches, steps and lamps: src/landmarks/flood-wall.js says where. The slabs in front of it are in street-surfaces.js.
import * as THREE from 'three';
import { BENCHES, HIGH, LAMPS, local, ORIGIN, STAIRS, THICK, TURN, WALLS, world } from '../landmarks/flood-wall.js';
import { hash01 } from '../core/geo.js';
import { box, cyl, model } from './street-models.js';
import { announce } from './sky-hung-lamps.js';

const STONE = ['#948a84', '#8d827b', '#9a8f88', '#8a817c'], SLATS = '#3a302a', STEEL = '#1d1f20', GLOW = '#f3ead2';
const PIECE = 2, JOINT = 0.012;        // m, one stone of the wall and the gap to the next
const SEAT = 2.4, SEAT_HIGH = 0.46, SEAT_DEEP = 0.45;
const STEP_WIDE = 1.4, RISERS = 4, TREAD = 0.28;
const POST = 5.4, BELL = 4.72, OUT = 0.62; // m: the lamp post, the light in its bells, and how far out they hang
const VIEW = 420;

export default {
  name: 'flood-wall',
  order: 12, // before the benches, bins and people, which keep clear of it
  init(ctx) {
    const stone = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 0.4 }), plain = new THREE.MeshLambertMaterial({ vertexColors: true });
    const group = new THREE.Group();
    group.name = 'flood-wall';
    group.position.set(ORIGIN[0], 0, ORIGIN[1]); group.rotation.y = TURN;
    const add = (geometry, material, name) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name; mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    };
    const ground = (s, t) => ctx.heightAt(...world(s, t));
    for (const wall of WALLS) add(model(THREE, stones(wall, ground)), stone, 'flood-wall-stone');
    add(model(THREE, [...BENCHES.flatMap((s) => bench(s, ground(s, 5.5))), ...STAIRS.flatMap((s) => stairs(s, ground(s, 5), ground(s, 7)))]), plain, 'flood-wall-steel');
    for (const [s0, t0, s1, t1] of WALLS) solid(ctx, Math.min(s0, s1) - THICK / 2, Math.min(t0, t1) - THICK / 2, Math.max(s0, s1) + THICK / 2, Math.max(t0, t1) + THICK / 2);
    for (const s of BENCHES) solid(ctx, s - SEAT / 2, 6 - THICK / 2 - SEAT_DEEP, s + SEAT / 2, 6);
    for (const s of STAIRS) solid(ctx, s - STEP_WIDE / 2, 6 - THICK / 2 - RISERS * TREAD, s + STEP_WIDE / 2, 6 + THICK / 2 + RISERS * TREAD);

    const lamps = new THREE.InstancedMesh(lampGeo(), plain, LAMPS.length), m = new THREE.Matrix4();
    LAMPS.forEach(([x, z], i) => { const [s, t] = local(x, z); lamps.setMatrixAt(i, m.makeRotationY(alongSide(t) ? Math.PI / 2 : 0).setPosition(s, ctx.heightAt(x, z), t)); });
    lamps.name = 'flood-wall-lamps'; lamps.castShadow = true;
    lamps.computeBoundingSphere();
    group.add(lamps);
    group.updateMatrixWorld(true);
    for (const o of [group, ...group.children]) { o.matrixAutoUpdate = false; if (o !== group) o.userData.maxDist = VIEW; }
    ctx.scene.add(group);
    ctx.posts.push({ kind: 'lamp', items: LAMPS.map(([x, z]) => ({ x, z, rot: 0 })), parts: [[0, 0, 0, 0, 0.12]] });

    let told = false;
    ctx.onUpdate(() => {
      if (told || !ctx.lampHeads) return;
      told = true;
      const n = ctx.lampHeads.length / 3;
      ctx.lampsNoPool = new Set([...(ctx.lampsNoPool ?? []), ...LAMPS.map((_, i) => n + 2 * i + 1)]); // two pools in one place would burn out the stones
      announce(ctx, LAMPS.flatMap(([x, z]) => {
        const [s, t] = local(x, z);
        return [-OUT, OUT].map((o) => {
          const [hx, hz] = alongSide(t) ? world(s + o, t) : world(s, t + o);
          return { x: hx, z: hz, y: ctx.heightAt(x, z), up: BELL, rot: Math.atan2(hx - x, hz - z) };
        });
      }));
    });
  },
};

/** Does a lamp t m from the water stand at the wall on the short side of the quay? Its arm lies across that one. */
const alongSide = (t) => t > 10;

function solid(ctx, s0, t0, s1, t1) {
  ctx.addCollider(Float64Array.from([[s0, t0], [s1, t0], [s1, t1], [s0, t1]].flatMap(([s, t]) => world(s, t))), 'landmark');
}

/** One stretch of wall as stones of PIECE m, level on top as long as the ground is. */
function stones([s0, t0, s1, t1], ground) {
  const len = Math.hypot(s1 - s0, t1 - t0), n = Math.max(1, Math.round(len / PIECE)), turn = Math.atan2(-(t1 - t0), s1 - s0);
  return Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n, s = s0 + (s1 - s0) * k, t = t0 + (t1 - t0) * k;
    return [new THREE.BoxGeometry(len / n - JOINT, HIGH + 0.4, THICK).rotateY(turn).translate(s, ground(s, t) + (HIGH - 0.4) / 2, t), STONE[Math.floor(hash01(`${s0},${t0},${i}`) * 3.99)]];
  });
}

/** A seat of dark slats on the side of the water, let into the wall, with a low back of the same. */
function bench(s, y) {
  const face = 6 - THICK / 2, parts = [[box(THREE, SEAT, 0.06, SEAT_DEEP - 0.08, s, y + SEAT_HIGH - 0.09, face - SEAT_DEEP / 2), STEEL]];
  for (let k = 0; k < 5; k++) parts.push([box(THREE, SEAT, 0.045, 0.07, s, y + SEAT_HIGH - 0.03, face - 0.05 - k * 0.09), SLATS]);
  for (let k = 0; k < 3; k++) parts.push([box(THREE, SEAT, 0.07, 0.04, s, y + SEAT_HIGH + 0.1 + k * 0.1, face - 0.02), SLATS]);
  for (const e of [-1, 0, 1]) parts.push([box(THREE, 0.05, SEAT_HIGH - 0.1, SEAT_DEEP - 0.12, s + e * (SEAT / 2 - 0.1), y + (SEAT_HIGH - 0.1) / 2, face - SEAT_DEEP / 2), STEEL]);
  return parts;
}

/** Black steel steps up one side of the wall and down the other, with a rail on both sides. */
function stairs(s, front, back) {
  const parts = [[box(THREE, STEP_WIDE, 0.05, THICK + 0.1, s, front + HIGH + 0.03, 6), STEEL]];
  for (const [side, y] of [[-1, front], [1, back]]) {
    for (let k = 1; k < RISERS; k++) parts.push([box(THREE, STEP_WIDE, 0.04, TREAD, s, y + HIGH * (1 - k / RISERS), 6 + side * (THICK / 2 + (k - 0.5) * TREAD)), STEEL]);
    for (const e of [-1, 1]) {
      const run = (RISERS - 1) * TREAD, long = Math.hypot(run, HIGH * 0.75), slope = side * Math.atan2(HIGH * 0.75, run), z = 6 + side * (THICK / 2 + run / 2), x = s + (e * STEP_WIDE) / 2;
      parts.push([new THREE.BoxGeometry(0.03, 0.16, long).rotateX(slope).translate(x, y + HIGH * 0.6, z), STEEL]);
      parts.push([new THREE.BoxGeometry(0.035, 0.035, long).rotateX(slope).translate(x, y + HIGH * 0.62 + 0.9, z), STEEL]);
      parts.push([box(THREE, 0.035, 0.95, 0.035, x, y + HIGH * 0.25 + 0.47, 6 + side * (THICK / 2 + run)), STEEL], [box(THREE, 0.035, 0.95, 0.035, x, y + HIGH + 0.47, 6 + side * (THICK / 2)), STEEL]);
    }
  }
  for (const e of [-1, 1]) parts.push([box(THREE, 0.035, 0.035, THICK, s + (e * STEP_WIDE) / 2, front + HIGH + 0.93, 6), STEEL]);
  return parts;
}

/** A tall black post with a cross arm over the wall and a bell under either end. */
function lampGeo() {
  const parts = [[cyl(THREE, 0.045, 0.07, POST, 10, 0, POST / 2, 0), STEEL], [cyl(THREE, 0.1, 0.11, 0.9, 10, 0, 0.45, 0), STEEL], [box(THREE, 0.05, 0.05, 2 * OUT + 0.06, 0, POST - 0.12, 0), STEEL], [cyl(THREE, 0.01, 0.045, 0.16, 8, 0, POST + 0.08, 0), STEEL]];
  for (const k of [-1, 1]) {
    parts.push([cyl(THREE, 0.018, 0.018, 0.2, 6, 0, POST - 0.24, k * OUT), STEEL], [cyl(THREE, 0.05, 0.09, 0.12, 12, 0, BELL + 0.4, k * OUT), STEEL]);
    parts.push([cyl(THREE, 0.09, 0.22, 0.34, 14, 0, BELL + 0.17, k * OUT), STEEL], [cyl(THREE, 0.17, 0.13, 0.07, 10, 0, BELL - 0.02, k * OUT), GLOW]);
  }
  return model(THREE, parts);
}
