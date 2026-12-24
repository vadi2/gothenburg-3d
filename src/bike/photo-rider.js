// The rider: a photographed person who takes the place of the built one once loaded. scripts/build-rider.mjs makes the
// rider.glb of Cinematic, scripts/rider-standard.mjs that of Standard, with smaller pictures. It hangs on the bones that
// rider.js moves anyway, each with its own rest place, so it pedals, leans, looks round and blinks the same way.
// The backpack and the helmet are scanned ones (scripts/build-backpack.mjs, scripts/build-helmet.mjs). The bike, straps and shoes stay the built ones.
import * as THREE from 'three';
import { GRIP, STEER, alongGrip } from './electric-bike.js';
import { WAIST, helmetStraps, packStraps, trainer } from './rider-body.js';
import { outdoors } from './materials.js';
import { overLamplight } from '../core/over-lamplight.js';

const SOAK = { backpack: 0.25, 'rider-clothes': 0.34, 'rider-head': 0, 'rider-hair': 0.3 };
// Left hand on a grip that runs front to back (alongGrip turns it into place): out of the palm, and how far the fingers point forwards along the bar.
const PALM = new THREE.Vector3(-0.62, -0.78, 0).normalize(), SKEW = 0.45;
const OVER = 0.031, ALONG = 0.074;       // m from the middle of the bar to the bones of the hand, and from there back to the wrist
const HELMET = { at: [0, 0.147, 0.018], scale: 0.93, tilt: -0.06 }, CHIN = [0, -0.052, 0.018]; // the scanned one: its front edge; the straps under the chin
const PACK_BACK = 0.12;                  // m from the axis of the chest to the backpack, as built
const BAG = [0, 0.085, 0.004];           // m, where the scanned one hangs: its bottom, against the back

/** Where a hand rests on the bike at rest, before the fork turns: x along the fingers, y towards the index finger. */
function onGrip(s) {
  const out = new THREE.Vector3(-PALM.y, PALM.x, 0), ahead = new THREE.Vector3(0, 0, 1);
  const x = out.clone().multiplyScalar(Math.cos(SKEW)).addScaledVector(ahead, Math.sin(SKEW)), wrist = new THREE.Vector3(...GRIP).addScaledVector(PALM, -OVER).addScaledVector(x, -ALONG);
  for (const v of [x, wrist]) v.x *= s;
  const y = ahead.addScaledVector(x, -ahead.dot(x)).normalize();
  return alongGrip(s).multiply(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(wrist));
}

/** The straps of the backpack: along the jacket of this person, and into the pack at both ends. */
const straps = (size, z) => (s) => {
  const over = [[s * 0.07, 0.455, -0.14 + z]], wide = [[s, 0, 0]], p = new THREE.Vector3(), out = new THREE.Vector3(), along = new THREE.Vector3(), list = size.straps[s > 0 ? 'L' : 'R'];
  list.forEach((v, i) => {
    out.fromArray(v, 3); p.fromArray(v).addScaledVector(out, 0.006);
    along.fromArray(list[Math.min(list.length - 1, i + 1)]).sub(out.clone().fromArray(list[Math.max(0, i - 1)]));
    over.push([p.x, p.y + WAIST, p.z]); wide.push(along.cross(out.fromArray(v, 3)).normalize().multiplyScalar(-s).toArray());
  });
  over.push([s * 0.11, 0.13, -0.16 + z]); wide.push([0, 1, 0]);
  return [over, wide];
};

/**
 * body: { lean, fork, rake, bones: name -> Object3D, materials, place(mesh, parent) }.
 * Returns { size, wrists, meshes }: measures of this person for pose(), and what to show.
 */
export async function photoRider({ model, add }, quality, { lean, fork, rake, bones, materials }) {
  const dir = quality === 'cinematic' ? 'cinematic' : 'models';
  const [{ scene }, { scene: bag }, { scene: helmet }] = await Promise.all(['rider', 'backpack', 'helmet'].map((name) => model(`${dir}/${name}.glb`)));
  const found = []; let size;
  scene.traverse((o) => { if (o.isSkinnedMesh) found.push(o); if (o.userData.shoulder) size = { ...o.userData }; });
  const toFork = new THREE.Matrix4().makeRotationX(rake).multiply(new THREE.Matrix4().makeTranslation(...STEER.map((v) => -v)));
  size.wrists = {};
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
    const hand = bones[`hand${S}`] = new THREE.Bone();
    toFork.clone().multiply(onGrip(s)).decompose(hand.position, hand.quaternion, hand.scale);
    fork.add(hand);
    size.wrists[s] = hand.position.clone();
  }
  const { skeleton: made } = found[0], skeleton = new THREE.Skeleton(made.bones.map((b) => bones[b.name]), made.boneInverses);
  const group = new THREE.Group();
  group.name = 'photo-rider';
  for (const mesh of found) {
    mesh.removeFromParent();
    mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.set(1, 1, 1);
    mesh.bind(skeleton, new THREE.Matrix4());
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.6);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.material.defines = { ...mesh.material.defines, TIGHT: '', HANDS: `vec2(${['handL', 'handR'].map((name) => `${made.bones.findIndex((b) => b.name === name)}.0`)})` }; // no skirt to flap in the wind, and hands that keep their shape
    outdoors(mesh.material, SOAK[mesh.material.name] ?? 0);
    group.add(mesh);
  }
  const built = (kit, parent) => { const mesh = new THREE.Mesh(...kit.build(materials)); mesh.castShadow = true; mesh.visible = false; parent.add(mesh); return mesh; };
  const chin = built(helmetStraps(), bones.head), behind = PACK_BACK + size.back;
  const pack = built(packStraps(behind, straps(size, behind)), bones.chest), shoes = [1, -1].map((s) => built(trainer(s), bones[s > 0 ? 'footL' : 'footR']));
  chin.position.set(...CHIN); pack.position.y = -WAIST;
  bag.position.set(BAG[0], BAG[1] - WAIST, BAG[2] + size.back);
  helmet.position.set(...HELMET.at); helmet.scale.setScalar(HELMET.scale); helmet.rotation.x = HELMET.tilt;
  for (const thing of [bag, helmet]) {
    thing.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; outdoors(o.material, SOAK[o.material.name] ?? 0); } });
    await add(overLamplight(thing), new THREE.Group()); // not on the drawn rider, who is still there
  }
  await add(overLamplight(group), lean);
  bones.chest.add(bag); bones.head.add(helmet);
  for (const mesh of [chin, pack, ...shoes]) mesh.visible = true;
  const shape = (i) => (amount) => { for (const m of found) m.morphTargetInfluences[i] = amount; };
  return { size, blink: shape(0), brake: shape(1) }; // brake: two fingers of the left hand over the lever
}
