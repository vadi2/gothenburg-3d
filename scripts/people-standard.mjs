// Makes public/models/people/, the photographed people for Standard, out of public/cinematic/people/ (pipeline/build_people.mjs, then pipeline/photographed_faces.mjs and pipeline/people_shade.mjs):
// fewer people, two shapes made simpler without spoiling the face, no normal map, with smaller pictures, and the movements that are seen most.
//   npm i --no-save sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node scripts/people-standard.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP, KHRMeshQuantization } from '@gltf-transform/extensions';
import { prune, reorder, resample } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { FAR, NEAR, lighter } from './people-lighter.mjs';

const FROM = 'public/cinematic/people', TO = 'public/models/people';
// Seven women, seven men, two children: no list a multiple of 5 long, see cast() in scanned.js.
const WHO = ['female_01', 'female_05', 'female_07', 'female_11', 'female_13', 'female_15', 'female_17',
  'male_02', 'male_04', 'male_06', 'male_07', 'male_08', 'male_12', 'male_20', 'female_child_01', 'male_child_01'];
const MOVES = /_(walk[1-3]|run1|idle[12]|talk[12]|listen1|phone1|sit[12])$/;
const ATLAS = [768, 512];

await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
mkdirSync(TO, { recursive: true });
let sum = 0;
const save = async (name, doc) => {
  const glb = await io.writeBinary(doc); sum += glb.length;
  writeFileSync(`${TO}/${name}.glb`, glb); console.log(name, Math.round(glb.length / 1024), 'KB');
};
for (const name of WHO) {
  const doc = await io.read(`${FROM}/${name}.glb`), root = doc.getRoot();
  console.log(name, lighter(doc, 'level0', 'level1', NEAR), '; further away', lighter(doc, 'level1', 'level2', FAR));
  for (const n of root.listNodes()) if (n.getName() === 'level0') n.dispose();
  for (const m of root.listMeshes()) if (m.getName() === 'level0') m.dispose();
  for (const m of root.listMaterials()) m.setNormalTexture(null);
  for (const m of root.listMeshes()) { // to an eighth of a millimetre: a tenth less to fetch, and nobody can see it
    const at = m.listPrimitives()[0].getAttribute('POSITION');
    at.setArray(at.getArray().map((v) => Math.round(v * 8192) / 8192));
  }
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
