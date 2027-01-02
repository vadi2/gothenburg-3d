// What stands in four yards in Sandarna and Majorna (T39): the broad steps to sit on and the ledges under the blasted rock, the cloth and the parasols in the care home's yard, the garden house behind the wall by the
// slip road, the glass house in a yard by Bruksgatan, and the loader in the materials yard; also the glass house at Olofshöjd in Krokslätt (T65). Where: src/yards/sandarna-yards.js; how high they are, is a guess.
import { ConeGeometry, CylinderGeometry, ExtrudeGeometry, Mesh, MeshLambertMaterial, Shape, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { likeMesh } from '../core/warm-programs.js';
import { kit, loader } from '../yards/machines.js';
import { GLASS_HOUSE } from '../yards/linnefabriken-yards.js';
import { ARBOUR, CLOTH, LEDGES, PARASOLS, SANDARNA_LOADER, SEATS } from '../yards/sandarna-yards.js';

const OLOFSHOJD_GLASS_HOUSE = [1684.8, 2210, 5.4, 5.2, 0.17]; // in Krokslätt (T65), off the aerial photo of 2025: middle, width, length, turn
const SEEN = 420; // m: from how far away they are drawn
const CAST = '#aaa79d', LEDGE = '#b9b5a8', STEEL = '#6f7476', LINEN = '#d9d8d2', CREAM = '#d8c7a8', TIMBER = '#6d5a47', TILES = '#4b4a4a', TABLE = '#9a8468', PANES = '#8ea3aa', BARS = '#3c4144';

function seats(ctx) {
  const { at: [x, z], along: [ax, az], long, deep, high, n } = SEATS, k = kit(x, 0, z, Math.atan2(ax, az)); // z of the frame along the steps, -x up the slope
  const ground = [];
  for (let u = -long / 2; u <= long / 2; u += 1) ground.push(ctx.heightAt(...k.world(deep, u)));
  const foot = Math.max(...ground), low = Math.min(...ground) - 1;
  for (let i = 0; i < n; i++) {
    const top = foot + high * (i + 1);
    k.box(deep, top - low, long, -i * deep, (top + low) / 2, 0, CAST);
  }
  k.block(ctx, -(n - 0.5) * deep, -long / 2, deep / 2, long / 2);
  return k.parts;
}
const ledges = (ctx) => LEDGES.flatMap((line) => line.slice(1).flatMap(([bx, bz], i) => {
  const [ax, az] = line[i], long = Math.hypot(bx - ax, bz - az), many = Math.max(1, Math.round(long / 1.6)), turn = Math.atan2(bx - ax, bz - az);
  return Array.from({ length: many }, (_, j) => { // in pieces, as the ground bends
    const spot = (t) => [ax + (bx - ax) * t, az + (bz - az) * t], [from, to] = [j / many, (j + 1) / many].map((t) => ctx.heightAt(...spot(t)));
    const [x, z] = spot((j + 0.5) / many), l = long / many, k = kit(x, (from + to) / 2, z, turn);
    k.box(0.45, 0.95, Math.hypot(l, to - from) + 0.02, 0, 0, 0, LEDGE, -Math.atan2(to - from, l));
    k.solid(ctx, 0.22, -l / 2, l / 2);
    return k.parts;
  }).flat();
}));
function shades(ctx) {
  const [x, z, half] = CLOTH, k = kit(x, ctx.heightAt(x, z), z, 0.74);
  k.box(2 * half, 0.12, 2 * half, 0, 2.75, 0, LINEN);
  for (const u of [-1, 1]) for (const v of [-1, 1]) { const w = half - 0.65; /* clear of the footway beside it */ k.box(0.09, 3.1, 0.09, u * w, 1.2, v * w, STEEL); k.block(ctx, u * w - 0.1, v * w - 0.1, u * w + 0.1, v * w + 0.1); }
  return [...k.parts, ...PARASOLS.flatMap(([px, pz, r]) => {
    const q = kit(px, ctx.heightAt(px, pz), pz, 0);
    q.part(new ConeGeometry(r, 0.5, 8).translate(0, 2.55, 0), CREAM); q.part(new CylinderGeometry(0.03, 0.03, 2.6, 6).translate(0, 1.2, 0), STEEL);
    q.part(new CylinderGeometry(0.5, 0.5, 0.05, 12).translate(0, 0.72, 0), TABLE); q.solid(ctx, 0.4, -0.4, 0.4);
    return q.parts;
  })];
}
function arbour(ctx) {
  const { at: [x, z], turn, half: [a, b] } = ARBOUR, k = kit(x, ctx.heightAt(x, z), z, turn);
  k.part(new ConeGeometry(Math.SQRT2, 1.1, 4, 1).rotateY(Math.PI / 4).scale(b + 0.25, 1, a + 0.25).translate(0, 3.05, 0), TILES);
  k.box(2 * b, 0.14, 2 * a, 0, 2.45, 0, TIMBER);
  for (const u of [-1, 1]) for (const v of [-1, 1]) k.box(0.12, 2.9, 0.12, u * (b - 0.1), 1, v * (a - 0.1), TIMBER);
  for (const u of [-1, 1]) k.box(0.05, 0.75, 2 * a - 0.2, u * (b - 0.1), 0.5, 0, TIMBER); // open at both ends
  k.block(ctx, -b, -a, b, a);
  return k.parts;
}
/** A small glass house in dark bars, its ridge to the south. How high it is, is a guess. */
function glassHouse(ctx, [x, z, w, l, turn = 0]) {
  const k = kit(x, ctx.heightAt(x, z), z, turn), eaves = 2, top = 3, bays = 5;
  const front = (grow, foot) => new Shape([[-w / 2 - grow, foot], [w / 2 + grow, foot], [w / 2 + grow, eaves], [0, top + grow], [-w / 2 - grow, eaves]].map(([u, v]) => new Vector2(u, v)));
  const slab = (grow, foot, from, long, col) => k.part(new ExtrudeGeometry(front(grow, foot), { depth: long, bevelEnabled: false }).translate(0, 0, from), col);
  slab(0, -0.3, -l / 2, l, PANES);
  for (let i = 0; i <= bays; i++) slab(0.03, -0.3, -l / 2 + (i * (l + 0.06)) / bays - 0.06, 0.06, BARS); // a hoop of bars round each bay
  k.box(w + 0.08, 0.6, l + 0.08, 0, 0, 0, BARS); // the plinth
  k.block(ctx, -w / 2, -l / 2, w / 2, l / 2);
  return k.parts;
}
const machine = (ctx) => { const [x, z, turn] = SANDARNA_LOADER, k = kit(x, ctx.heightAt(x, z), z, turn, 0.75); loader(ctx, k); return k.parts; };

export default {
  name: 'sandarna-yards',
  order: 42,
  init(ctx) {
    const material = new MeshLambertMaterial({ vertexColors: true, name: 'sandarna-yards' }), concrete = new MeshLambertMaterial({ vertexColors: true, name: 'sandarna-concrete' }), meshes = [];
    ctx.materials?.cover(concrete, 'concrete');
    for (const [name, make] of Object.entries({ 'rock-yard': (c) => [...seats(c), ...ledges(c)], 'care-yard': shades, arbour, 'glass-house': (c) => glassHouse(c, GLASS_HOUSE), 'olofshojd-glass-house': (c) => glassHouse(c, OLOFSHOJD_GLASS_HOUSE), loader: machine })) {
      const parts = make(ctx).map((g) => (g.index ? g.toNonIndexed() : g)), mesh = new Mesh(mergeGeometries(parts), name === 'rock-yard' ? concrete : material);
      mesh.name = `sandarna-${name}`;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.geometry.computeBoundingSphere();
      ctx.scene.add(mesh);
      meshes.push(mesh);
    }
    ctx.prepare(likeMesh(material)); ctx.prepare(likeMesh(concrete));
    ctx.onUpdate(() => { for (const mesh of meshes) mesh.visible = mesh.geometry.boundingSphere.center.distanceTo(ctx.camera.position) < SEEN; });
  },
};
