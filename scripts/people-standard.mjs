// Makes public/models/people/, the photographed people for Standard, out of public/cinematic/people/ (pipeline/build_people.mjs):
// fewer people, the finest shape made simpler without spoiling the face, no normal map, with smaller pictures, and the movements that are seen most.
//   npm i --no-save sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node scripts/people-standard.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization } from '@gltf-transform/extensions';
import { prune, reorder, resample } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const FROM = 'public/cinematic/people', TO = 'public/models/people';
// Seven women, seven men, two children: no list a multiple of 5 long, see cast() in scanned.js.
const WHO = ['female_01', 'female_05', 'female_07', 'female_11', 'female_13', 'female_15', 'female_17',
  'male_02', 'male_04', 'male_06', 'male_07', 'male_08', 'male_12', 'male_20', 'female_child_01', 'male_child_01'];
const MOVES = /_(walk[1-3]|run1|idle[12]|talk[12]|listen1|phone1|sit[12])$/;
const ATLAS = [768, 512];
const FACE = 2000, REST = 0.4; // triangles for the head, and the share kept of body and hair. At an even 35% mouths tear and foreheads get corners

await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
mkdirSync(TO, { recursive: true });
let sum = 0;
/** Makes level1 anew from level0: first the body gets simpler with the face held still, then the face with the body held still. */
function lighter(doc) {
  const root = doc.getRoot(), prim = (n) => root.listMeshes().find((m) => m.getName() === n).listPrimitives()[0], from = prim('level0'), to = prim('level1');
  const read = (a) => { const size = a.getElementSize(), out = new Float32Array(a.getCount() * size), e = []; for (let i = 0; i < a.getCount(); i++) out.set(a.getElement(i, e), i * size); return out; };
  const pos = read(from.getAttribute('POSITION')), nor = read(from.getAttribute('NORMAL')), uv = read(from.getAttribute('TEXCOORD_0')), n = pos.length / 3;
  const face = Uint8Array.from({ length: n }, (_, i) => +(uv[i * 2] > 0.6667 && uv[i * 2 + 1] < 0.5)), rest = face.map((f) => 1 - f);
  const attrs = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) { attrs.set(nor.subarray(i * 3, i * 3 + 3), i * 5); attrs.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
  let idx = new Uint32Array(from.getIndices().getArray());
  const faces = () => { let c = 0; for (let k = 0; k < idx.length; k += 3) c += face[idx[k]]; return c; };
  const all = idx.length / 3, f0 = faces();
  idx = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attrs, 5, [0.15, 0.15, 0.15, 1, 1], face, Math.floor(f0 + (all - f0) * REST) * 3, 0.1, [])[0];
  const others = idx.length / 3 - faces();
  idx = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attrs, 5, [0.3, 0.3, 0.3, 1.5, 1.5], rest, (others + FACE) * 3, 0.1, [])[0];
  const used = new Map(), out = new Uint16Array(idx.length);
  idx.forEach((i, k) => { let u = used.get(i); if (u === undefined) used.set(i, (u = used.size)); out[k] = u; });
  to.getIndices().setArray(out);
  for (const key of to.listSemantics()) {
    const a = from.getAttribute(key), b = to.getAttribute(key), size = a.getElementSize(), src = a.getArray(), arr = new src.constructor(used.size * size);
    for (const [i, u] of used) for (let k = 0; k < size; k++) arr[u * size + k] = src[i * size + k];
    b.setArray(arr).setNormalized(a.getNormalized());
  }
  return `${out.length / 3} triangles, ${faces()} of them the head`;
}
const save = async (name, doc) => {
  const glb = await io.writeBinary(doc); sum += glb.length;
  writeFileSync(`${TO}/${name}.glb`, glb); console.log(name, Math.round(glb.length / 1024), 'KB');
};
for (const name of WHO) {
  const doc = await io.read(`${FROM}/${name}.glb`), root = doc.getRoot();
  console.log(name, lighter(doc));
  for (const n of root.listNodes()) if (n.getName() === 'level0') n.dispose();
  for (const m of root.listMeshes()) if (m.getName() === 'level0') m.dispose();
  for (const m of root.listMaterials()) m.setNormalTexture(null);
  await doc.transform(prune(), reorder({ encoder: MeshoptEncoder }));
  for (const t of root.listTextures()) t.setImage(new Uint8Array(await sharp(t.getImage()).resize(...ATLAS, { kernel: 'lanczos3' }).webp({ quality: 76, alphaQuality: 80, effort: 6 }).toBuffer()));
  await save(name, doc);
}
const moves = await io.read(`${FROM}/moves.glb`);
for (const a of moves.getRoot().listAnimations()) if (!MOVES.test(a.getName())) { a.listChannels().forEach((c) => c.dispose()); a.listSamplers().forEach((s) => s.dispose()); a.dispose(); }
await moves.transform(resample({ tolerance: 0.002 }), prune({ keepLeaves: true }));
await save('moves', moves);
const info = JSON.parse(readFileSync(`${FROM}/people.json`));
info.people = WHO.map((n) => info.people.find((p) => p.name === n));
info.moves = Object.fromEntries(Object.entries(info.moves).filter(([n]) => MOVES.test(n)));
writeFileSync(`${TO}/people.json`, JSON.stringify(info));
copyFileSync(`${FROM}/LICENSE.txt`, `${TO}/LICENSE.txt`);
console.log('in all', Math.round(sum / 1024), 'KB');
