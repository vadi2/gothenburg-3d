// What stands on the southern field of Kärralund's camping ground: forty-two white caravans on their pitches. Where: yards/karralund-camp.js; the cars there: karralund-cars.js.
// The caravans are designed here after no maker's: a white body on one axle with a raked front, tinted windows, a door on the right, hatches in the roof.
import * as THREE from 'three';
import { ALONG, CARAVANS } from '../yards/karralund-camp.js';
import { box, cyl, model } from './street-models.js';

const WIDE = 2.25, ROUND = 0.07, FLOOR = 0.36, TOP = 2.6; // m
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
    put(cyl(THREE, 0.32, 0.32, 0.2, 18, 0, 0, 0).rotateZ(Math.PI / 2).translate(s * (w - 0.07), 0.32, -0.15), DARK);
    put(cyl(THREE, 0.19, 0.19, 0.03, 12, 0, 0, 0).rotateZ(Math.PI / 2).translate(s * (w + 0.03), 0.32, -0.15), STEEL);
    put(cyl(THREE, 0.37, 0.37, 0.03, 20, 0, 0, 0).rotateZ(Math.PI / 2).translate(s * w, 0.33, -0.15), '#141516'); // the arch round the wheel
    put(box(THREE, 0.16, 0.3, 0.03, s * (w - 0.2), 0.95, -l), '#8c1f1c');
    for (const z of [l - 0.6, -l + 0.4]) put(box(THREE, 0.05, FLOOR, 0.05, s * (w - 0.35), FLOOR / 2, z), STEEL); // the legs it is levelled on
  }
  put(box(THREE, 0.03, 1.72, 0.62, -w, FLOOR + 1.02, 0.62), '#d6d7d4'); put(box(THREE, 0.04, 0.5, 0.36, -w, 1.75, 0.62), GLASS); // the door
  put(box(THREE, 0.05, 0.05, long - 1.5, -w - 0.03, TOP - 0.17, -0.1), TRIM); // the rail of the awning
  put(box(THREE, 1.7, 0.6, 0.03, 0, 1.72, -l), GLASS);
  put(box(THREE, 1.75, 0.86, 0.03, 0, 0, 0).rotateX(-Math.atan2(0.42, 1.1)).translate(0, 1.78, l - 0.19), GLASS);
  for (const [z, size, colour] of [[l - 1.7, 0.5, '#b9c0c2'], [0.1, 0.72, '#5b6468'], [-l + 1.1, 0.4, '#b9c0c2']]) put(box(THREE, size, 0.09, size, 0, TOP + 0.03, z), colour);
  for (const s of [1, -1]) put(box(THREE, 0.07, 0.09, 1.35, 0, 0, 0).rotateY(-s * 0.42).translate(s * 0.27, FLOOR - 0.02, l + 0.5), STEEL);
  put(box(THREE, 1, 0.42, 0.42, 0, FLOOR + 0.25, l + 0.24), '#dcdcd8'); // the box for the gas
  put(cyl(THREE, 0.025, 0.025, 0.62, 6, 0.12, 0.42, l + 0.95), STEEL); put(cyl(THREE, 0.1, 0.1, 0.06, 12, 0, 0, 0).rotateZ(Math.PI / 2).translate(0.12, 0.1, l + 0.95), DARK);
  return model(THREE, parts);
}

export default {
  name: 'karralund-camp',
  order: 21, // after the terrain and the roads, before what is set out by chance: that keeps clear of these
  init(ctx) {
    if (!ctx.terrain) return;
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }), at = new THREE.Object3D(), sorts = LENGTHS.map(() => []);
    at.rotation.order = 'YXZ';
    for (const it of CARAVANS) sorts[it.long > (LENGTHS[0] + LENGTHS[1]) / 2 ? 1 : 0].push(it);
    for (const [n, list] of sorts.entries()) {
      const mesh = new THREE.InstancedMesh(caravan(LENGTHS[n]), material, list.length);
      for (const [i, { x, z, long, side }] of list.entries()) {
        const [ux, uz] = ALONG.map((v) => v * side), l = long / 2, ahead = ctx.heightAt(x + ux * l, z + uz * l), behind = ctx.heightAt(x - ux * l, z - uz * l);
        at.position.set(x, (ahead + behind) / 2, z);
        at.rotation.set(-Math.atan2(ahead - behind, long), Math.atan2(ux, uz), 0);
        at.scale.z = long / LENGTHS[n];
        at.updateMatrix();
        mesh.setMatrixAt(i, at.matrix); mesh.setColorAt(i, new THREE.Color(WHITES[Math.floor(x * 7 + z * 3) % WHITES.length]));
        const corner = (a, b) => [x + ux * a - uz * b, z + uz * a + ux * b], w = WIDE / 2;
        ctx.addCollider([...corner(l, w), ...corner(l, -w), ...corner(-l, -w), ...corner(-l, w)], 'caravan');
      }
      mesh.name = `karralund-caravans-${n}`;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      ctx.scene.add(mesh);
    }
    ctx.posts.push({ kind: 'caravan', shade: [], items: CARAVANS.map(({ x, z, long, side }) => ({ x, z, rot: Math.atan2(ALONG[0] * side, ALONG[1] * side), long })), parts: ({ long }) => [[0, long / 2, 0, long / 2 + 1, 0.12]] }); // the drawbars
  },
};
