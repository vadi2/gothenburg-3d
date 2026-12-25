// The wall against floods on Packhuskajen, its benches, steps and lamps: src/landmarks/flood-wall.js says where. The slabs in front of it are in street-surfaces.js.
import * as THREE from 'three';
import { BENCHES, HIGH, LAMPS, local, ORIGIN, STAIRS, THICK, TURN, wallAt, WALLS, world } from '../landmarks/flood-wall.js';
import { hash01 } from '../core/geo.js';
import { box, cyl, model } from './street-models.js';
import { announce } from './sky-hung-lamps.js';

const STONE = ['#9b877c', '#947f74', '#a18e83', '#907e74'], CAP = '#a3948b', SLATS = '#57504b', STEEL = '#1d1f20', GLOW = '#f3ead2';
const PIECE = 1.8, JOINT = 0.012, COPING = 0.14; // m: one stone of the wall, the gap to the next, and the slabs on top
const SEAT = 5.4, PROUD = 0.09;        // a bench: a box of slats round the wall's front and top
const STEP_WIDE = 1.5, RISERS = 5, TREAD = 0.28, RAIL = 1;
const POST = 4.9, BELL = 4.1, OUT = 0.62; // m: the lamp post, the light in its bells, and how far out they hang
const VIEW = 420;

export default {
  name: 'flood-wall',
  order: 12, // before the bins and people, which keep clear of it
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
    const ground = (s, t) => ctx.heightAt(...world(s, t)), reach = THICK / 2 + (RISERS - 1) * TREAD;
    for (const wall of WALLS) {
      add(model(THREE, stones(wall, ground)), stone, 'flood-wall-stone');
      solid(ctx, wall, THICK / 2);
    }
    add(model(THREE, [...BENCHES.flatMap((s) => bench(s, wallAt(s), ground)), ...STAIRS.flatMap((s) => stairs(s, wallAt(s), ground))]), plain, 'flood-wall-steel');
    for (const s of STAIRS) solid(ctx, [s, wallAt(s) - reach, s, wallAt(s) + reach], STEP_WIDE / 2);

    const lamps = new THREE.InstancedMesh(lampGeo(), plain, LAMPS.length), m = new THREE.Matrix4();
    const placed = LAMPS.map(([x, z]) => { const [s, t] = local(x, z), onWall = t < 6.4; return { x, z, s, t, onWall, y: ctx.heightAt(x, z) + (onWall ? HIGH : 0) }; });
    placed.forEach(({ s, t, y, onWall }, i) => lamps.setMatrixAt(i, m.makeRotationY(onWall ? 0 : Math.PI / 2).setPosition(s, y, t)));
    lamps.name = 'flood-wall-lamps'; lamps.castShadow = true;
    lamps.computeBoundingSphere();
    group.add(lamps);
    group.updateMatrixWorld(true);
    for (const o of [group, ...group.children]) { o.matrixAutoUpdate = false; if (o !== group) o.userData.maxDist = VIEW; }
    ctx.scene.add(group);
    ctx.posts.push({ kind: 'lamp', items: LAMPS.map(([x, z]) => ({ x, z, rot: 0 })), parts: [[0, 0, 0, 0, 0.14]] });

    let told = false;
    ctx.onUpdate(() => {
      if (told || !ctx.lampHeads) return;
      told = true;
      const n = ctx.lampHeads.length / 3;
      ctx.lampsNoPool = new Set([...(ctx.lampsNoPool ?? []), ...LAMPS.map((_, i) => n + 2 * i + 1)]); // two pools in one place would burn out the stones
      announce(ctx, placed.flatMap(({ x, z, s, t, y, onWall }) => [-OUT, OUT].map((o) => {
        const [hx, hz] = onWall ? world(s, t + o) : world(s + o, t); // the arm lies across the wall
        return { x: hx, z: hz, y, up: BELL, rot: Math.atan2(hx - x, hz - z) };
      })));
    });
  },
};

/** What is solid within `half` m of a line. */
function solid(ctx, [s0, t0, s1, t1], half) {
  const len = Math.hypot(s1 - s0, t1 - t0), a = (-(t1 - t0) / len) * half, b = ((s1 - s0) / len) * half;
  ctx.addCollider(Float64Array.from([[s0 + a, t0 + b], [s1 + a, t1 + b], [s1 - a, t1 - b], [s0 - a, t0 - b]].flatMap(([s, t]) => world(s, t))), 'landmark');
}

/** One stretch of wall: stones of PIECE m, and slabs three times as long on top. */
function stones([s0, t0, s1, t1], ground) {
  const len = Math.hypot(s1 - s0, t1 - t0), turn = Math.atan2(-(t1 - t0), s1 - s0);
  const course = (piece, low, high, colour) => {
    const n = Math.max(1, Math.round(len / piece));
    return Array.from({ length: n }, (_, i) => {
      const k = (i + 0.5) / n, s = s0 + (s1 - s0) * k, t = t0 + (t1 - t0) * k;
      return [new THREE.BoxGeometry(len / n - JOINT, high - low, THICK).rotateY(turn).translate(s, ground(s, t) + (high + low) / 2, t), colour(i)];
    });
  };
  return [...course(PIECE, -0.4, HIGH - COPING - JOINT, (i) => STONE[Math.floor(hash01(`${s0},${t0},${i}`) * 3.99)]), ...course(3 * PIECE, HIGH - COPING, HIGH, () => CAP)];
}

/** Dark slats round the front and the top of the wall: one sits on it as on a bench. */
function bench(s, t, ground) {
  const y = ground(s, t), face = t - THICK / 2, parts = [[box(THREE, SEAT, HIGH - 0.12, PROUD - 0.03, s, y + (HIGH + 0.08) / 2, face - (PROUD - 0.03) / 2), STEEL]];
  for (let k = 0; k < 8; k++) parts.push([box(THREE, SEAT, 0.06, 0.05, s, y + 0.15 + k * 0.088, face - PROUD + 0.01), SLATS]);
  for (let k = 0; k < 7; k++) parts.push([box(THREE, SEAT, 0.05, 0.075, s, y + HIGH + 0.03, face - PROUD + 0.03 + k * 0.105), SLATS]);
  return parts;
}

/** Black steel steps up one side of the wall and down the other, with a rail of upright bars on both sides. */
function stairs(s, t, ground) {
  const deck = HIGH + 0.08, y0 = ground(s, t), parts = [[box(THREE, STEP_WIDE, 0.06, THICK + 0.1, s, y0 + deck - 0.03, t), STEEL]];
  for (const side of [-1, 1]) {
    const foot = ground(s, t + side * (THICK / 2 + (RISERS - 1) * TREAD)), rise = y0 + deck - foot, run = (RISERS - 1) * TREAD, long = Math.hypot(run, rise), slope = side * Math.atan2(rise, run), z = t + side * (THICK / 2 + run / 2);
    for (let k = 1; k < RISERS; k++) parts.push([box(THREE, STEP_WIDE, 0.04, TREAD, s, foot + rise * (1 - k / RISERS), t + side * (THICK / 2 + (k - 0.5) * TREAD)), STEEL]);
    for (const e of [-1, 1]) {
      const x = s + (e * STEP_WIDE) / 2;
      parts.push([new THREE.BoxGeometry(0.03, 0.18, long).rotateX(slope).translate(x, foot + rise / 2, z), STEEL]);
      for (const up of [RAIL, 0.14]) parts.push([new THREE.BoxGeometry(0.045, up === RAIL ? 0.045 : 0.025, long).rotateX(slope).translate(x, foot + rise / 2 + up, z), STEEL]);
      for (let k = 0; k <= 8; k++) parts.push([box(THREE, k % 8 ? 0.014 : 0.045, RAIL, k % 8 ? 0.014 : 0.045, x, foot + rise * (1 - k / 8) + RAIL / 2, t + side * (THICK / 2 + (run * k) / 8)), STEEL]);
    }
  }
  for (const e of [-1, 1]) {
    const x = s + (e * STEP_WIDE) / 2;
    parts.push([box(THREE, 0.045, 0.045, THICK, x, y0 + deck + RAIL, t), STEEL]);
    for (let k = 1; k < 5; k++) parts.push([box(THREE, 0.014, RAIL, 0.014, x, y0 + deck + RAIL / 2, t - THICK / 2 + (THICK * k) / 5), STEEL]);
  }
  return parts;
}

/** A black post with a thick foot, a cross arm held by two rods, and a bell under either end. */
function lampGeo() {
  const arm = POST - 0.5, long = Math.hypot(OUT, 0.5), parts = [[cyl(THREE, 0.04, 0.06, POST, 10, 0, POST / 2, 0), STEEL], [cyl(THREE, 0.09, 0.11, 0.9, 10, 0, 0.45, 0), STEEL], [cyl(THREE, 0.14, 0.16, 0.08, 10, 0, 0.04, 0), STEEL],
    [cyl(THREE, 0.115, 0.115, 0.06, 10, 0, 0.92, 0), STEEL], [box(THREE, 0.045, 0.045, 2 * OUT + 0.06, 0, arm, 0), STEEL], [cyl(THREE, 0.01, 0.045, 0.16, 8, 0, POST + 0.08, 0), STEEL]];
  for (const k of [-1, 1]) {
    parts.push([new THREE.BoxGeometry(0.02, 0.02, long).rotateX(k * Math.atan2(0.5, OUT)).translate(0, arm + 0.25, (k * OUT) / 2), STEEL]);
    parts.push([cyl(THREE, 0.016, 0.016, 0.1, 6, 0, arm - 0.05, k * OUT), STEEL], [cyl(THREE, 0.05, 0.08, 0.12, 12, 0, BELL + 0.2, k * OUT), STEEL]);
    parts.push([cyl(THREE, 0.08, 0.23, 0.16, 14, 0, BELL + 0.07, k * OUT), STEEL], [cyl(THREE, 0.1, 0.07, 0.14, 10, 0, BELL - 0.07, k * OUT), GLOW]);
  }
  return model(THREE, parts);
}
