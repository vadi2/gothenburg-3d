// Rays on the shared city ask only the triangles near them (lib/quick-rays.mjs): the same answers as three.js gives by itself, and far fewer triangles.
// Usage: node tests/quick-rays.mjs. No browser and no build.
// run-all: 5 s
import * as THREE from 'three';
import { quickRays } from './lib/quick-rays.mjs';

let bad = 0, seed = 7;
const check = (what, ok, more) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `\n     ${JSON.stringify(more)?.slice(0, 600)}`}`); };
const random = (from = 0, to = 1) => { seed = (seed * 16807) % 2147483647; return from + (to - from) * (seed / 2147483647); };

/** Many small triangles, some of them flat, one after another near the one before: like the houses of the city. */
function city(triangles, indexed, flat) {
  const at = new Float32Array(triangles * 9);
  for (let t = 0, x = 0, z = 0; t < triangles; t++) {
    if (t % 500 === 0) { x = random(-500, 500); z = random(-500, 500); }
    for (let k = 0; k < 3; k++) at.set([x + random(-12, 12), flat ? 3 : random(0, 20), z + random(-12, 12)], t * 9 + k * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3));
  if (indexed) g.setIndex(Array.from({ length: triangles * 3 }, (_, i) => triangles * 3 - 1 - i));
  return g;
}
const material = (side) => new THREE.MeshBasicMaterial({ side });
const meshes = [
  new THREE.Mesh(city(20000, false), material(THREE.FrontSide)), new THREE.Mesh(city(20000, true), material(THREE.DoubleSide)),
  new THREE.Mesh(city(6000, false, true), material(THREE.DoubleSide)), new THREE.Mesh(city(500, false), material(THREE.BackSide)),
  new THREE.Mesh(city(6000, true), [material(THREE.DoubleSide)]), new THREE.InstancedMesh(city(2000, false), material(THREE.DoubleSide), 3),
];
meshes[1].position.set(40, 2, -30); meshes[1].rotation.set(0.1, 0.7, 0.05); meshes[1].scale.set(1.5, 0.5, 2);
meshes[1].geometry.setDrawRange(3000, 40000);
meshes[4].geometry.addGroup(300, 9000, 0);
for (let i = 0; i < 3; i++) meshes[5].setMatrixAt(i, new THREE.Matrix4().makeTranslation(i * 50, 0, 0));
for (const m of meshes) m.updateMatrixWorld();
const rays = Array.from({ length: 300 }, (_, i) => {
  const from = new THREE.Vector3(random(-500, 500), i % 3 ? random(1, 60) : 100, random(-500, 500));
  return [from, i % 3 ? new THREE.Vector3(random(-1, 1), random(-0.3, 0.1), random(-1, 1)).normalize() : new THREE.Vector3(0, -1, 0)]; // straight down, as most tests ask
});
// How many triangles were asked: that says how quick it is on any machine.
let asked = 0;
const { intersectTriangle } = THREE.Ray.prototype;
THREE.Ray.prototype.intersectTriangle = function (...a) { asked++; return intersectTriangle.apply(this, a); };
/** What all rays meet, in full, and how many triangles they asked. */
const ask = () => {
  const caster = new THREE.Raycaster();
  asked = 0;
  const found = rays.map(([from, to], i) => { caster.set(from, to); caster.far = i % 5 ? Infinity : 60; return caster.intersectObjects(meshes, false).map((h) => [meshes.indexOf(h.object), h.faceIndex, h.distance, h.instanceId, h.face.materialIndex]); });
  return { text: JSON.stringify(found), hits: found.flat().length, asked };
};

const slow = ask(), undo = quickRays(THREE);
const quick = ask();
check(`${slow.hits} hits of ${rays.length} rays are the same`, slow.hits > 500 && quick.text === slow.text, { slow: slow.hits, quick: quick.hits });
check(`and they ask ${quick.asked} triangles instead of ${slow.asked}`, quick.asked < slow.asked / 2, [slow.asked, quick.asked]);
check('the range that is drawn is left as it was', meshes[1].geometry.drawRange.start === 3000 && meshes[1].geometry.drawRange.count === 40000, meshes[1].geometry.drawRange);
// Ground that has moved is measured again.
const { position } = meshes[0].geometry.attributes;
for (let i = 0; i < position.count; i++) position.setY(i, position.getY(i) + 70);
position.needsUpdate = true;
meshes[0].geometry.computeBoundingSphere();
const moved = ask();
undo();
const after = ask();
check('a mesh that has changed gives its new answers', moved.text === after.text && moved.text !== quick.text, { moved: moved.hits, after: after.hits });
check('and three.js can have its own way back', after.asked > quick.asked * 2, [after.asked, quick.asked]);
process.exit(bad ? 1 : 0);
