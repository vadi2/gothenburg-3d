// What stands in the garden before the maritime museum (T39): low curved edges, benches of thick planks, a clipped hedge, beds of shrubs, and the sculpture "ONE (rising tide falling star)" by
// Ohlsson/Dit-Cilinn, 2022. Where: src/yards/museum-forecourt.js. Of the sculpture we know the name, the place, the pale base and a shadow of dark points: that it is a star on its points is a guess.
import { ExtrudeGeometry, Mesh, MeshLambertMaterial, Shape, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { likeMesh } from '../core/warm-programs.js';
import { kit } from '../yards/machines.js';
import { BENCHES, CURBS, MUSEUM_HEDGES, MUSEUM_SHRUBS, SCULPTURE } from '../yards/museum-forecourt.js';

const SEEN = 420; // m: from how far away it is drawn
const EDGE = '#a29d91', PLANK = '#6e4533', FOOT = '#26272a', BASE = '#a9a59b', STAR = '#3a403f';

const curbs = (ctx, solid) => CURBS.flatMap(({ line, wide, high }) => {
  const [x0, z0] = line[0], bars = [];
  solid.push({ x: x0, z: z0, rot: 0, bars }); // one thing from end to end
  return line.slice(1).flatMap(([bx, bz], i) => {
    const [ax, az] = line[i], long = Math.hypot(bx - ax, bz - az), from = ctx.heightAt(ax, az), to = ctx.heightAt(bx, bz), turn = Math.atan2(bx - ax, bz - az), k = kit((ax + bx) / 2, (from + to) / 2, (az + bz) / 2, turn);
    k.box(wide, high + 0.5, Math.hypot(long, to - from) + 0.12, 0, (high - 0.5) / 2, 0, EDGE, -Math.atan2(to - from, long));
    bars.push([ax - x0, az - z0, bx - x0, bz - z0, wide / 2]);
    return k.parts;
  });
});
const benches = (ctx, solid) => BENCHES.flatMap(([x, z, back]) => {
  const k = kit(x, ctx.heightAt(x, z), z, 0), long = 1.9;
  for (const u of [-0.2, 0, 0.2]) k.box(0.17, 0.09, long, u, 0.43, 0, PLANK);
  for (const v of [-0.65, 0.65]) k.box(0.5, 0.6, 0.08, 0, 0.09, v, FOOT);
  if (back) {
    for (const v of [-0.65, 0.65]) k.box(0.06, 0.6, 0.08, -0.29, 0.6, v, FOOT);
    for (const y of [0.63, 0.82]) k.box(0.06, 0.15, long, -0.24, y, 0, PLANK);
  }
  solid.push({ x, z, rot: 0, bars: [[0, 0.3 - long / 2, 0, long / 2 - 0.3, 0.3]] });
  return k.parts;
});
function sculpture(ctx, solid) {
  const [x, z] = SCULPTURE, k = kit(x, ctx.heightAt(x, z), z, 0), tall = 1.25;
  const star = new Shape(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? tall * 0.42 : tall, a = (i * Math.PI) / 5; return new Vector2(Math.sin(a) * r, Math.cos(a) * r); }));
  k.box(2.2, 0.7, 1, 0, -0.1, 0, BASE);
  k.part(new ExtrudeGeometry(star, { depth: 0.16, bevelThickness: 0.14, bevelSize: 0.16, bevelOffset: -0.16, bevelSegments: 2 }).translate(0, 0.22 + tall * 0.81, -0.08), STAR);
  solid.push({ x, z, rot: 0, bars: [[-0.6, 0, 0.6, 0, 0.5]] });
  return k.parts;
}

export default {
  name: 'museum-forecourt',
  order: 42,
  init(ctx) {
    const solid = [], parts = [...curbs(ctx, solid), ...benches(ctx, solid), ...sculpture(ctx, solid)].map((g) => (g.index ? g.toNonIndexed() : g)), material = new MeshLambertMaterial({ vertexColors: true, name: 'museum-forecourt' });
    const mesh = new Mesh(mergeGeometries(parts), material);
    mesh.name = 'museum-forecourt';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.geometry.computeBoundingSphere();
    ctx.scene.add(mesh);
    ctx.prepare(likeMesh(material));
    ctx.onUpdate(() => { mesh.visible = mesh.geometry.boundingSphere.center.distanceTo(ctx.camera.position) < SEEN; });

    (ctx.gardenHedges ??= []).push(...MUSEUM_HEDGES, ...MUSEUM_SHRUBS);
    const line = (r) => ({ len }) => [[0, 0.3 - len / 2, 0, len / 2 - 0.3, r]];
    ctx.posts.push({ kind: 'seat', items: solid, parts: ({ bars }) => bars }); // solid for the bike, and no wall for the camera
    ctx.posts.push({ kind: 'planting', items: MUSEUM_HEDGES, shade: [], parts: line(0.6) }, { kind: 'planting', items: MUSEUM_SHRUBS, shade: [], parts: line(0.3) });
  },
};
