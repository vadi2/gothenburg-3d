// Gives the photographed people (pipeline/build_people.mjs) faces that live: says for every corner of their nearest level how far it goes when
// the lids shut, the corners of the mouth rise and the mouth opens, and which corners belong to an eye (see src/features/people/face.js).
// The Rocketbox library has a second file of everybody with these expressions, <name>_facial.fbx.
// Usage, with the library checked out at LIB (only those files are needed), before pipeline/people_shade.mjs (which it undoes) and scripts/people-standard.mjs:
//   npm i --no-save meshoptimizer @gltf-transform/core @gltf-transform/extensions
//   node pipeline/photographed_faces.mjs LIB
import fs from 'node:fs';
globalThis.window = globalThis.self = globalThis; // FBXLoader asks for a browser, but only to load textures
globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, style: {} }) };
const THREE = await import('three');
const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
const { MeshoptDecoder, MeshoptEncoder } = await import('meshoptimizer');
const { NodeIO } = await import('@gltf-transform/core');
const { EXTMeshoptCompression, KHRMeshQuantization, EXTTextureWebP } = await import('@gltf-transform/extensions');
const { REACH } = await import('../src/features/people/face.js');

const LIB = process.argv[2], DIR = 'public/cinematic/people', CM = 0.01, CELL = 0.002;
const EXPRESSIONS = { shut: 'AU_45_Blink', smile: 'AU_12_LipCornerPuller', open: 'AK_25_JawOpen' };
const EYE = [0.204, 0.323, 0.873, 0.991]; // where both eyes lie in everybody's picture of the head (u from, to; v from, to): the bones of two women have a few corners wrong
const LIDS = 1, SKIN = 2, EYES = 3; // as faceKind() in face.js
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const folder = { a: 'Adults/', b: 'Professions/', c: 'Children/' };
const library = (name) => {
  const id = name.replace(/^(female|male)_(\d+)$/, '$1_adult_$2').replace(/(^|_)[a-z]/g, (l) => l.toUpperCase());
  return `${LIB}/Assets/Avatars/${folder[/^b/.test(name) ? 'b' : /child/.test(name) ? 'c' : 'a']}${id}/Export/${id}_facial.fbx`;
};
const byte = (metres) => Math.max(-127, Math.min(127, Math.round((metres / REACH) * 127)));

/** Every corner of the head in the library: where it is, its place in the picture, and what face.js wants to know. */
function expressions(name) {
  const bytes = fs.readFileSync(library(name)), root = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  root.updateMatrixWorld(true);
  let mesh; root.traverse((o) => { if (o.isSkinnedMesh) mesh ??= o; });
  const { position, uv } = mesh.geometry.attributes, { groups } = mesh.geometry, mats = [mesh.material].flat(), flat = new THREE.Matrix3().setFromMatrix4(mesh.bindMatrix);
  const morph = (key) => { const i = mesh.morphTargetDictionary[`blendShape1.${key}`]; if (i === undefined) throw new Error(`${name} has no ${key}`); return mesh.geometry.morphAttributes.position[i]; };
  const [shut, smile, open] = Object.values(EXPRESSIONS).map(morph);
  const eye = (side) => new THREE.Vector3().setFromMatrixPosition(mesh.skeleton.bones.find((b) => b.name.endsWith(`${side}Eye`)).matrixWorld).multiplyScalar(CM), left = eye('L'), right = eye('R');
  const head = new Uint8Array(position.count); for (const g of groups) if (/_head$/.test(mats[g.materialIndex].name)) head.fill(1, g.start, g.start + g.count);
  const cells = new Map(), p = new THREE.Vector3(), way = new THREE.Vector3(), jaw = new THREE.Vector3(), moved = (a, i, out) => out.fromBufferAttribute(a, i).applyMatrix3(flat).multiplyScalar(CM);
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).applyMatrix4(mesh.bindMatrix).multiplyScalar(CM);
    const u = uv.getX(i), v = 1 - uv.getY(i), near = p.x > 0 ? left : right;
    const ball = head[i] && u > EYE[0] && u < EYE[1] && v > EYE[2] && v < EYE[3] && p.distanceTo(near) < 0.025 ? near : null; // some hair has its place there too
    let kind = 0;
    if (ball) { way.copy(p).sub(ball); kind = EYES; jaw.set(0, 0, 0); }
    else { if (moved(shut, i, way).length() > 1e-4) kind = LIDS; else if (moved(smile, i, way).length() > 1e-4) kind = SKIN; else way.set(0, 0, 0); moved(open, i, jaw); if (!kind && jaw.length() > 1e-4) kind = SKIN; }
    const key = `${Math.floor(p.x / CELL)} ${Math.floor(p.y / CELL)} ${Math.floor(p.z / CELL)}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push({ p: p.clone(), u, v, ways: [...way.toArray().map(byte), kind], jaw: [...jaw.toArray().map(byte), 0] });
  }
  return cells;
}

for (const { name, fine } of JSON.parse(fs.readFileSync(`${DIR}/people.json`)).people) {
  if (fine) continue; // built in Blender, has all this
  const cells = expressions(name), doc = await io.read(`${DIR}/${name}.glb`), root = doc.getRoot(), prim = root.listMeshes().find((m) => m.getName() === 'level0').listPrimitives()[0];
  const at = prim.getAttribute('POSITION'), spot = prim.getAttribute('TEXCOORD_0'), n = at.getCount(), ways = new Int8Array(n * 4), jaw = new Int8Array(n * 4), p = new THREE.Vector3(), e = [], count = [0, 0, 0, 0];
  let far = 0;
  for (let i = 0; i < n; i++) {
    p.fromArray(at.getElement(i, e)); const [U, V] = spot.getElement(i, []), head = U > 2 / 3, u = head ? (U - 2 / 3) * 3 : U * 1.5, v = head ? (V % 0.5) * 2 : V;
    let best = null, least = Infinity;
    const [x, y, z] = p.toArray().map((c) => Math.floor(c / CELL));
    for (let a = x - 1; a <= x + 1; a++) for (let b = y - 1; b <= y + 1; b++) for (let c = z - 1; c <= z + 1; c++) for (const q of cells.get(`${a} ${b} ${c}`) ?? []) {
      const d = q.p.distanceTo(p) + 0.02 * Math.hypot(q.u - Math.floor(q.u) - u, q.v - Math.floor(q.v) - v); // lips touch: the picture tells the upper from the lower one
      if (d < least) { least = d; best = q; }
    }
    if (!best) throw new Error(`${name}: corner ${i} is not in the library`);
    far = Math.max(far, best.p.distanceTo(p)); ways.set(best.ways, i * 4); jaw.set(best.jaw, i * 4); count[best.ways[3]]++;
  }
  const buffer = root.listBuffers()[0];
  for (const [key, array] of [['_WAYS', ways], ['_JAW', jaw]]) prim.getAttribute(key)?.dispose(), prim.setAttribute(key, doc.createAccessor().setType('VEC4').setArray(array).setNormalized(true).setBuffer(buffer));
  await io.write(`${DIR}/${name}.glb`, doc);
  console.log(name, 'lids', count[LIDS], 'skin', count[SKIN], 'eyes', count[EYES], 'furthest from the library', (far * 1000).toFixed(2), 'mm');
}
