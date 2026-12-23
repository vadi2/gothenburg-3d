// Makes public/models/rider.glb, the rider for Standard, out of public/cinematic/rider.glb (build-rider.mjs):
// the same shape and bones, with smaller pictures.
//   npm i --no-save sharp @gltf-transform/core @gltf-transform/extensions meshoptimizer
//   node scripts/rider-standard.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const OUT = 'public/models/rider.glb';
const PX = { clothes: [1024, 80], 'clothes-normal': [512, 85], 'clothes-rough': [256, 80], head: [512, 86], 'head-normal': [512, 85], 'head-rough': [128, 80], hair: [512, 84] }; // pixels, quality
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read('public/cinematic/rider.glb');
for (const t of doc.getRoot().listTextures()) {
  const [px, quality] = PX[t.getName()];
  t.setImage(await sharp(t.getImage()).resize(px, px).webp({ quality, alphaQuality: 90, effort: 6 }).toBuffer());
  console.log(t.getName(), px, Math.round(t.getImage().length / 1024), 'KB');
}
const glb = await io.writeBinary(doc);
mkdirSync('public/models', { recursive: true });
writeFileSync(OUT, glb);
console.log(OUT, Math.round(glb.length / 1024), 'KB');
