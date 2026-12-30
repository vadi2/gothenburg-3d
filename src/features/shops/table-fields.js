// Whole fields of café tables on a square: where they stand is in yards/market-tables.js. One set of a table with its chairs is drawn many times (InstancedMesh), one mesh a field,
// and from afar a plainer set. The guests come from people.js, by way of ctx.cafeTables.
import { hash01 } from '../../core/geo.js';
import { LOUNGES, SCREENS, TABLES, TUBS } from '../../yards/market-tables.js';
import { builder, FAR, SEAT, TOP } from './yard-cafes.js';

const FINE = 45;    // m from the edge of a field: up to here every leg is drawn
const GUESTS = 0.4; // share of the tables where guests may sit down: guests are what costs time to draw
const STEEL = '#25282a';
/** Colour of the table top, of the seats and of the chairs' frames. */
const LOOKS = {
  dark: ['#d8d5cc', '#33353a', STEEL], wicker: ['#dcd8cd', '#8d7354', '#4a3b2c'], red: ['#d8d5cc', '#7c3d38', STEEL], orange: ['#d59a5e', '#bd7638', '#5a4634'],
};
const CROSS = [[-0.7, 0, 0.7, 0, 0.21], [0, -0.7, 0, 0.7, 0.21]], TUB = [[0, 0, 0, 0, 0.55]], ROUND = [[0, 0, 0, 0, 0.95]];
const FOUR = [[0.68, 0], [-0.68, 0], [0, 0.68], [0, -0.68]]; // [across, back] from the table: people.js turns them to it
const SCREEN = 1.25; // m: how high the glass screens are
const SKIRT = 0.35; // m: how deep a lounge goes into the ground, which falls away under some of them
const LEAVES = ['#4d6b36', '#5d7d40', '#3f5a2f', '#6b7f45'];

/** `paved`: how high paving lies on the ground there, (x, z, y) => metres. `glass`: the material of clear screens, see terrace.js. */
export function* furnishFields(ctx, mat, paved, glass) {
  const { THREE } = ctx, room = ctx.furniture?.room, fields = new Map();
  const things = [...TABLES.map((t) => ({ ...t, parts: CROSS })), ...LOUNGES.map(([x, z]) => ({ x, z, rot: 0, look: 'lounge', field: 'lounges', parts: ROUND })), ...TUBS.map(([x, z]) => ({ x, z, rot: 0, look: 'tub', field: 'tubs', parts: TUB }))];
  // The trees are in ctx.postAt only. First who has room between the lamps, trees and doors, then all of them take their places: chairs of one field stand closer to each other than strangers' things may.
  const solid = [];
  for (const [i, it] of things.entries()) {
    if (i % 8 === 7) yield;
    const r = (k) => hash01(`field${i}${k}`);
    if (it.parts === CROSS) { it.x += 0.08 * (r('x') - 0.5); it.z += 0.08 * (r('z') - 0.5); }
    it.rot += (Math.floor(r('q') * 4) * Math.PI) / 2 + 0.16 * (r('t') - 0.5);
    const under = [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].map(([a, b]) => [it.x + a, it.z + b]), high = under.map(([x, z]) => { const y = ctx.heightAt(x, z); return y + paved(x, z, y); });
    const low = Math.min(...high), slope = Math.max(...high) - low;
    if (slope > (it.look === 'lounge' ? SKIRT : 0.16) || under.some(([x, z]) => ctx.blockedAt(x, z) || ctx.postAt?.(x, z, 0.3)) || room?.fits(it, it.parts) === false) continue;
    it.y = it.look === 'lounge' ? high[0] : low + 0.35 * slope; // as the shops' own tables
    it.tint = 0.86 + 0.22 * r('c');
    if (it.look !== 'tub' && r('g') < GUESTS) Object.assign(it, { group: 0, shuts: 0, top: TOP, seats: it.look !== 'lounge' && r('s') < 0.5 ? FOUR : [FOUR[2], FOUR[3], FOUR[0]] }); // not in the way into a lounge
    solid.push(it);
  }
  yield;
  for (const it of solid) {
    room?.add(it, it.parts);
    if (it.seats) ctx.cafeTables.items.push(it);
    if (!fields.has(it.field)) fields.set(it.field, []);
    fields.get(it.field).push(it);
  }
  if (!solid.length) return;
  putScreens(ctx, mat, paved, glass);
  yield;
  ctx.posts.push({ kind: 'field-seat', items: solid, parts: (it) => it.parts });
  const shapes = new Map(), shape = (look, fine) => { // each is made once
    const key = look + fine;
    if (!shapes.has(key)) {
      const t = builder(THREE);
      t.at({ x: 0, y: 0, z: 0, rot: 0 }, () => -0.03); // a little into the ground, which is not quite level
      if (look === 'tub') tub(t); else if (look === 'lounge') lounge(t); else set(t, ...LOOKS[look], fine);
      shapes.set(key, t.done());
    }
    return shapes.get(key);
  };
  const at = new THREE.Object3D(), tint = new THREE.Color();
  for (const [name, list] of fields) {
    yield;
    const plain = list[0].parts === CROSS, pair = (plain ? [true, false] : [true]).map((fine) => {
      const mesh = new THREE.InstancedMesh(shape(list[0].look, fine), mat, list.length);
      for (const [i, it] of list.entries()) {
        at.position.set(it.x, it.y, it.z); at.rotation.y = it.rot; at.updateMatrix();
        mesh.setMatrixAt(i, at.matrix); mesh.setColorAt(i, tint.setScalar(it.tint));
      }
      mesh.name = `table-field ${name}${fine ? '' : ', from afar'}`; mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      ctx.scene.add(mesh);
      return mesh;
    });
    const { center, radius } = pair[0].boundingSphere;
    ctx.onUpdate(() => {
      const d = ctx.camera.position.distanceTo(center) - radius, near = d < FINE || !pair[1];
      pair[0].visible = near && d < FAR;
      if (pair[1]) pair[1].visible = !near && d < FAR;
    });
  }
}

/** Screens to the chest: two rails between black posts on flat feet, and glass that ends a hand above the ground. */
function putScreens(ctx, mat, paved, glass) {
  const { THREE } = ctx, frame = builder(THREE), pane = builder(THREE), black = '#1d1f21';
  const ground = (x, z) => { const y = ctx.heightAt(x, z); return y + paved(x, z, y); };
  const items = [], parts = (it) => [[0.03 - it.half, 0, it.half - 0.03, 0, 0.03]];
  for (const [x0, z0, x1, z1] of SCREENS) {
    const long = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(long / 1.5)), w = long / n / 2, rot = Math.atan2(z0 - z1, x1 - x0), c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) { // each panel stands level, a little higher or lower than the next
      const k = (i + 0.5) / n, it = { x: x0 + k * (x1 - x0), z: z0 + k * (z1 - z0), y: 0, rot, half: w };
      it.y = Math.max(...[-w, 0, w].map((d) => ground(it.x + d * c, it.z - d * s)));
      items.push(it); ctx.furniture?.room?.add(it, parts(it));
      frame.at(it, (x, z) => ground(it.x + x * c + z * s, it.z - x * s + z * c));
      for (const e of [-1, 1]) {
        frame.box(e * (w - 0.02) - 0.02, e * (w - 0.02) + 0.02, null, SCREEN, -0.02, 0.02, black, 1);
        frame.box(e * (w - 0.05) - 0.05, e * (w - 0.05) + 0.05, null, 0.012, -0.12, 0.12, black, 1);
      }
      for (const y of [0.1, SCREEN - 0.04]) frame.box(0.04 - w, w - 0.04, y, y + 0.04, -0.02, 0.02, black, 1);
      pane.at(it, () => 0);
      pane.quad([[0.04 - w, 0.14, 0], [w - 0.04, 0.14, 0], [w - 0.04, SCREEN - 0.04, 0], [0.04 - w, SCREEN - 0.04, 0]], '#ffffff');
    }
  }
  ctx.posts.push({ kind: 'field-screen', items, parts });
  const meshes = [[frame, mat, 'frames'], [pane, glass, 'glass']].map(([shape, material, name]) => {
    const mesh = new THREE.Mesh(shape.done(), material);
    mesh.name = `table-field screens, ${name}`; mesh.castShadow = shape === frame; mesh.receiveShadow = shape === frame;
    ctx.scene.add(mesh);
    return mesh;
  });
  const { center, radius } = meshes[0].geometry.boundingSphere;
  ctx.onUpdate(() => { for (const m of meshes) m.visible = ctx.camera.position.distanceTo(center) - radius < FAR; });
}

/** A square table on one leg with a chair at each side. */
function set(t, top, seat, frame, fine) {
  t.box(-0.35, 0.35, TOP - 0.025, TOP, -0.35, 0.35, top, 1);
  t.box(-0.03, 0.03, null, TOP - 0.025, -0.03, 0.03, STEEL, 1);
  if (fine) {
    t.box(-0.24, 0.24, null, 0.02, -0.035, 0.035, STEEL, 1); t.box(-0.035, 0.035, null, 0.02, -0.24, 0.24, STEEL, 1);
    t.box(0.05, 0.15, TOP, TOP + 0.13, -0.012, 0.012, '#3a3027', 1);  // a menu, and two glasses
    t.box(-0.2, -0.145, TOP, TOP + 0.1, 0.08, 0.135, '#c9cfcc', 1); t.box(-0.08, -0.025, TOP, TOP + 0.1, -0.2, -0.145, '#c9cfcc', 1);
  }
  for (const [i, [ax, az]] of [[1, 0], [-1, 0], [0, 1], [0, -1]].entries()) {
    const out = [-0.02, -0.08, 0, -0.05][i], side = [-0.03, 0.02, 0.04, -0.03][i]; // nobody pushes them back quite the same
    const P = (a, d) => [az * (a + side) + ax * (d + out), ax * (a + side) + az * (d + out)];
    const part = (a0, a1, y0, y1, d0, d1, tone, bright = 1) => {
      const [p, q] = [P(a0, d0), P(a1, d1)];
      t.box(Math.min(p[0], q[0]), Math.max(p[0], q[0]), y0, y1, Math.min(p[1], q[1]), Math.max(p[1], q[1]), tone, bright);
    };
    part(-0.21, 0.21, SEAT - 0.03, SEAT, 0.45, 0.86, seat);
    if (!fine) { part(-0.2, 0.2, 0.58, 0.84, 0.86, 0.89, seat, 0.9); part(-0.2, 0.2, null, SEAT - 0.03, 0.5, 0.52, frame, 0.6); continue; }
    for (const e of [-1, 1]) {
      part(e * 0.19 - 0.012, e * 0.19 + 0.012, null, SEAT - 0.03, 0.46, 0.485, frame); part(e * 0.19 - 0.012, e * 0.19 + 0.012, null, 0.85, 0.855, 0.88, frame);
      part(e * 0.19 - 0.01, e * 0.19 + 0.01, 0.2, 0.216, 0.485, 0.855, frame);
    }
    // The back is bent a little: its middle stands further out than its ends.
    for (const [y0, y1] of [[0.56, 0.64], [0.68, 0.76], [0.79, 0.86]]) for (const [a0, a1, d] of [[-0.2, -0.08, 0.872], [-0.08, 0.08, 0.89], [0.08, 0.2, 0.872]]) part(a0, a1, y0, y1, d, d + 0.018, seat, 0.92);
  }
}

/** A low round table in a ring of upholstered seats, open at one place. */
function lounge(t) {
  const N = 14, tone = '#d8702c', ring = (r, i, y) => [r * Math.cos((2 * Math.PI * i) / N), y, r * Math.sin((2 * Math.PI * i) / N)];
  for (let i = 0; i < N; i++) {
    const wall = (r, y0, y1, out, colour, bright) => t.quad(out ? [ring(r, i + 1, y0), ring(r, i, y0), ring(r, i, y1), ring(r, i + 1, y1)] : [ring(r, i, y0), ring(r, i + 1, y0), ring(r, i + 1, y1), ring(r, i, y1)], colour, bright);
    const flat = (r0, r1, y, colour, bright) => t.quad([ring(r0, i + 1, y), ring(r1, i + 1, y), ring(r1, i, y), ring(r0, i, y)], colour, bright, [0, 1, 0]);
    wall(0.3, TOP - 0.04, TOP, true, '#e4ddd0', 0.9); flat(0, 0.3, TOP, '#e4ddd0', 1);
    if (i < 2) continue; // the way in
    const shade = 0.92 + 0.12 * (i % 2);
    wall(0.95, -SKIRT, 0.72, true, tone, 0.86 * shade); flat(0.82, 0.95, 0.72, tone, shade); wall(0.82, 0.44, 0.72, false, tone, 0.95 * shade);
    flat(0.48, 0.82, 0.44, tone, 1.05 * shade); wall(0.48, -SKIRT, 0.44, false, tone, 0.7);
  }
  for (const i of [2, N]) { const e = i === 2 ? 1 : -1; for (const [r0, r1, y] of [[0.48, 0.82, 0.44], [0.82, 0.95, 0.72]]) { const q = [ring(r0, i, -SKIRT), ring(r1, i, -SKIRT), ring(r1, i, y), ring(r0, i, y)]; t.quad(e < 0 ? q : [q[1], q[0], q[3], q[2]], tone, 0.8); } }
  t.box(-0.035, 0.035, null, TOP - 0.04, -0.035, 0.035, STEEL, 1); t.box(-0.2, 0.2, null, 0.02, -0.2, 0.2, STEEL, 1);
}

/** A round tub of dark metal with a clipped bush. */
function tub(t) {
  const N = 12, p = (r, y, i) => [r * Math.cos((2 * Math.PI * i) / N), y, r * Math.sin((2 * Math.PI * i) / N)];
  for (let i = 0; i < N; i++) {
    t.quad([p(0.45, -0.04, i + 1), p(0.45, -0.04, i), p(0.52, 0.6, i), p(0.52, 0.6, i + 1)], '#4a4e50', 1);
    t.quad([p(0, 0.56, i + 1), p(0.52, 0.56, i + 1), p(0.52, 0.56, i), p(0, 0.56, i)], '#3a2d22', 1, [0, 1, 0]);
  }
  for (let i = 0; i < 420; i++) { // leaves on and in a ball
    const up = 1 - (2 * (i + 0.5)) / 420, a = i * 2.39996, k = (0.5 + 0.09 * hash01(`tub${i}`)), side = Math.sqrt(1 - up * up), n = [side * Math.cos(a), up, side * Math.sin(a)];
    const c = [n[0] * k, 0.98 + n[1] * k * 0.9, n[2] * k], w = 0.055 + 0.03 * hash01(`leaf${i}`), g = 6.28 * hash01(`turn${i}`), U = [-Math.sin(a), 0, Math.cos(a)], V = [-up * Math.cos(a), side, -up * Math.sin(a)];
    const q = (x, y) => [0, 1, 2].map((j) => c[j] + w * ((x * Math.cos(g) - y * Math.sin(g)) * U[j] + (x * Math.sin(g) + y * Math.cos(g)) * V[j]) + n[j] * 0.03 * y);
    t.quad([q(0, 0.6), q(1, 0), q(0, -0.6), q(-1, 0)], LEAVES[i % 4], 0.62 + 0.42 * (up * 0.5 + 0.5), n);
  }
}
