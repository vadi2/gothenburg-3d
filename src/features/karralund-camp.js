// What stands on the southern field of Kärralund's camping ground: forty-two white caravans on their pitches. Where: yards/karralund-camp.js; the cars there: karralund-cars.js.
// The caravans are designed here after no maker's: a white body on one axle with a raked front, tinted windows, a door on the right, hatches in the roof.
import * as THREE from 'three';
import { ALONG, CARAVANS } from '../yards/karralund-camp.js';
import { box, cyl, model } from './street-models.js';

const WIDE = 2.25, ROUND = 0.07, FLOOR = 0.36, TOP = 2.6; // m
const AXLE = -0.15, UNDER = 0.3; // m: where it is along the body, and how far legs and jockey wheel reach into the ground, which is not level
const LENGTHS = [5.9, 7.9]; // m, of the bodies modelled; each caravan is stretched a little from the nearer one
const SHELL = '#e9e9e5', TRIM = '#8f9498', GLASS = '#22292d', DARK = '#2a2c2e', STEEL = '#9a9e9f';
const WHITES = ['#ffffff', '#f7f6f1', '#fbfbfa', '#f1efe6'];

/** Its middle on the ground at 0,0,0, the drawbar towards +z. */
function caravan(long) {
  const l = long / 2, w = WIDE / 2, parts = [], put = (part, colour) => parts.push([part, colour]);
  const side = new THREE.Shape([[-l, FLOOR + 0.2], [-l + 0.12, FLOOR], [l - 0.25, FLOOR], [l, FLOOR + 0.25], [l, 1.25], [l - 0.42, 2.35], [l - 0.75, TOP - 0.03], [l - 1.2, TOP], [-l + 0.5, TOP], [-l + 0.12, TOP - 0.16], [-l, 2.1]].map(([z, y]) => new THREE.Vector2(z, y)));
  // extruded along its width, then turned so that the shape's x is the length
  put(new THREE.ExtrudeGeometry(side, { depth: WIDE - 2 * ROUND, bevelEnabled: true, bevelThickness: ROUND, bevelSize: ROUND, bevelOffset: -ROUND, bevelSegments: 2 }).translate(0, 0, -w + ROUND).rotateY(-Math.PI / 2), SHELL);
  for (const s of [1, -1]) {
    put(box(THREE, 0.02, 0.1, long - 0.7, s * w, FLOOR + 0.28, 0), TRIM);
    for (const [z, wide] of [[l - 1.35, 1.1], [-0.05 * long + 0.1, 0.9], [-l + 0.95, 1]]) for (const [out, more, colour] of [[0.02, 0.08, TRIM], [0.035, 0, GLASS]]) put(box(THREE, out, 0.58 + more, wide + more, s * w, 1.68, z), colour);
    put(cyl(THREE, 0.32, 0.32, 0.2, 18, 0, 0, 0).rotateZ(Math.PI / 2).translate(s * (w - 0.07), 0.32, AXLE), DARK);
    put(cyl(THREE, 0.19, 0.19, 0.03, 12, 0, 0, 0).rotateZ(Math.PI / 2).translate(s * (w + 0.03), 0.32, AXLE), STEEL);
    put(cyl(THREE, 0.37, 0.37, 0.03, 20, 0, 0, 0).rotateZ(Math.PI / 2).translate(s * w, 0.33, AXLE), '#141516'); // the arch round the wheel
    put(box(THREE, 0.16, 0.3, 0.03, s * (w - 0.2), 0.95, -l), '#8c1f1c');
    for (const z of [l - 0.6, -l + 0.4]) put(box(THREE, 0.05, FLOOR + UNDER, 0.05, s * (w - 0.35), (FLOOR - UNDER) / 2, z), STEEL); // the legs it is levelled on
  }
  put(box(THREE, 0.03, 1.72, 0.62, -w, FLOOR + 1.02, 0.62), '#d6d7d4'); put(box(THREE, 0.04, 0.5, 0.36, -w, 1.75, 0.62), GLASS); // the door
  put(box(THREE, 0.05, 0.05, long - 1.5, -w - 0.03, TOP - 0.17, -0.1), TRIM); // the rail of the awning
  put(box(THREE, 1.7, 0.6, 0.03, 0, 1.72, -l), GLASS);
  put(box(THREE, 1.75, 0.86, 0.03, 0, 0, 0).rotateX(-Math.atan2(0.42, 1.1)).translate(0, 1.78, l - 0.19), GLASS);
  for (const [z, size, colour] of [[l - 1.7, 0.5, '#b9c0c2'], [0.1, 0.72, '#5b6468'], [-l + 1.1, 0.4, '#b9c0c2']]) put(box(THREE, size, 0.09, size, 0, TOP + 0.03, z), colour);
  for (const s of [1, -1]) put(box(THREE, 0.07, 0.09, 1.35, 0, 0, 0).rotateY(-s * 0.42).translate(s * 0.27, FLOOR - 0.02, l + 0.5), STEEL);
  put(box(THREE, 1, 0.42, 0.42, 0, FLOOR + 0.25, l + 0.24), '#dcdcd8'); // the box for the gas
  put(cyl(THREE, 0.025, 0.025, 0.62 + UNDER / 2, 6, 0.12, 0.42 - UNDER / 4, l + 0.95), STEEL); put(cyl(THREE, 0.1, 0.1, 0.06, 12, 0, 0, 0).rotateZ(Math.PI / 2).translate(0.12, 0.05, l + 0.95), DARK);
  return model(THREE, parts);
}

/** How the caravan of `modelled` m stands at `it`: level with the ground under its rear, its wheels and the wheel of its drawbar, and clear of any hump between them. */
function standing(ctx, { x, z, long, rot }, modelled) {
  const s = Math.sin(rot), c = Math.cos(rot), ground = (a, b) => { const px = x + s * a + c * b, pz = z + c * a - s * b; return ctx.heightAt(px, pz) - (ctx.sunkAt?.(px, pz) ?? 0); }; // a towards the drawbar, b to its left
  const l = long / 2, w = WIDE / 2, nose = l + 0.95, climb = (ground(nose, 0) - ground(-l, 0)) / (nose + l), lean = (ground(AXLE, w - 0.1) - ground(AXLE, 0.1 - w)) / (WIDE - 0.2);
  let y = (ground(AXLE, w - 0.1) + ground(AXLE, 0.1 - w)) / 2 - climb * AXLE;
  for (let a = -l; a <= l; a += l / 4) for (const b of [-w, 0, w]) y = Math.max(y, ground(a, b) - climb * a - lean * b - FLOOR + 0.06);
  const at = new THREE.Object3D();
  at.rotation.set(-Math.atan(climb), rot, Math.atan(lean), 'YXZ');
  at.position.set(x, y, z);
  at.scale.z = long / modelled;
  at.updateMatrix();
  return at.matrix;
}

export default {
  name: 'karralund-camp',
  order: 21, // after the terrain and the roads, before what is set out by chance: that keeps clear of these
  init(ctx) {
    if (!ctx.terrain) return;
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }), items = CARAVANS.map((it) => ({ ...it, rot: Math.atan2(ALONG[0] * it.side, ALONG[1] * it.side) }));
    for (const { x, z, long, side } of items) {
      const [ux, uz] = ALONG.map((v) => v * side), l = long / 2, w = WIDE / 2, corner = (a, b) => [x + ux * a - uz * b, z + uz * a + ux * b];
      ctx.addCollider([...corner(l, w), ...corner(l, -w), ...corner(-l, -w), ...corner(-l, w)], 'caravan');
    }
    ctx.posts.push({ kind: 'caravan', shade: [], items, parts: ({ long }) => [[0, long / 2, 0, long / 2 + 1, 0.12]] }); // the drawbars
    const meshes = LENGTHS.map((long, n) => {
      const list = items.filter((it) => n === (it.long > (LENGTHS[0] + LENGTHS[1]) / 2 ? 1 : 0)), mesh = new THREE.InstancedMesh(caravan(long), material, list.length);
      mesh.name = `karralund-caravans-${n}`;
      mesh.castShadow = mesh.receiveShadow = true;
      return { long, list, mesh };
    });
    // They stand on the lawn as it is drawn, a hand below the ground of the terrain: that is known once terrain-drape.js has laid it.
    let placed = false;
    const known = () => !ctx.sunkAt || !!ctx.lawnTop;
    ctx.waitFor('caravans', () => !placed && known());
    ctx.onUpdate(() => {
      if (placed || !known()) return;
      placed = true;
      for (const { long, list, mesh } of meshes) {
        for (const [i, it] of list.entries()) { mesh.setMatrixAt(i, standing(ctx, it, long)); mesh.setColorAt(i, new THREE.Color(WHITES[Math.floor(it.x * 7 + it.z * 3) % WHITES.length])); }
        mesh.computeBoundingSphere();
        ctx.scene.add(mesh);
      }
    });
  },
};
