// Makes public/cinematic/backpack.glb and public/models/backpack.glb for src/bike/photo-rider.js out of a scanned school
// backpack: Google Scanned Objects (CC BY 4.0, © 2020 Google LLC). The maker's two labels are painted over and the cloth gets our colour.
//   https://app.gazebosim.org/GoogleResearch/fuel/models/Jansport_School_Backpack_Blue_Streak: meshes/model.obj and
//   materials/textures/texture.png, both in <dir>
//   npm i --no-save sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node scripts/build-backpack.mjs <dir>
// Metres; up +y, forward (towards the rider's back) +z, left +x; origin at the bottom, in the middle of the side against the back.
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, reorder, simplify, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const dir = process.argv[2];
const SCALE = [0.9, 0.95, 0.72];         // a half-full pack is flatter than the stuffed one that was scanned
const CLOTH = [54, 78, 86];              // sRGB, of cloth in full light
const LABELS = [                         // corners in the picture of 4096 pixels
  [[2354, 1252], [2495, 1348], [2308, 1604], [2179, 1506]],
  [[1439, 3054], [1591, 3096], [1561, 3174], [1412, 3131]],
];
const LEVELS = [ // file, share of the triangles, pixels, WebP quality
  ['public/cinematic/backpack.glb', 0.6, 2048, 84],
  ['public/models/backpack.glb', 0.2, 1024, 76],
];

// --- Picture ---------------------------------------------------------------------------------------------------
const { data: px, info: { width, height } } = await sharp(`${dir}/texture.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
for (const quad of LABELS) {
  const mid = [0, 1].map((k) => quad.reduce((s, p) => s + p[k], 0) / 4);
  const inner = quad.map((p) => p.map((v, k) => mid[k] + (v - mid[k]) * 0.93)); // the stitched edge stays
  const inside = (x, y) => inner.every((a, i) => { const b = inner[(i + 1) % 4]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0; });
  const [x0, x1, y0, y1] = [0, 1].flatMap((k) => [Math.min, Math.max].map((f) => Math.round(f(...quad.map((p) => p[k])))));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) {
    const thread = ((x + y) & 2 ? 2 : -2) + ((x - y) & 2 ? 2 : -2), i = 3 * (y * width + x);
    px[i] = 38 + thread; px[i + 1] = 44 + thread; px[i + 2] = 62 + thread;
  }
}
for (let i = 0; i < px.length; i += 3) { // blue cloth takes the new colour, black webbing and metal zips keep theirs
  const [r, g, b] = [px[i], px[i + 1], px[i + 2]], blue = Math.min(1, Math.max(0, (b - Math.max(r, g)) / Math.max(b, 1) - 0.05) / 0.35), light = b / 205;
  for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, px[i + k] * (1 - blue) + CLOTH[k] * light * blue);
}

// --- Shape -----------------------------------------------------------------------------------------------------
const v = [], t = [], corner = new Map(), pos = [], uv = [], index = [];
for (const line of readFileSync(`${dir}/model.obj`, 'utf8').split('\n')) {
  const [kind, ...a] = line.trim().split(/\s+/);
  if (kind === 'v') v.push(a.map(Number));
  else if (kind === 'vt') t.push(a.map(Number));
  else if (kind === 'f') for (const c of a) {
    if (!corner.has(c)) { const [p, q] = c.split('/').map((n) => n - 1); corner.set(c, pos.length / 3); pos.push(-v[p][0], v[p][2], v[p][1]); uv.push(t[q][0], 1 - t[q][1]); }
    index.push(corner.get(c));
  }
}
const label = [mid4(LABELS[0], 0) / width, mid4(LABELS[0], 1) / height];
function mid4(q, k) { return q.reduce((s, p) => s + p[k], 0) / 4; }
let near = 0; for (let i = 0; i < uv.length; i += 2) if (Math.hypot(uv[i] - label[0], uv[i + 1] - label[1]) < Math.hypot(uv[near] - label[0], uv[near + 1] - label[1])) near = i;
if (pos[near / 2 * 3 + 2] > 0) throw new Error('The front pocket should be at the back (-z)');
const depth = pos.filter((_, i) => i % 3 === 2).sort((a, b) => a - b), back = depth[Math.floor(depth.length * 0.985)], low = Math.min(...pos.filter((_, i) => i % 3 === 1));
for (let i = 0; i < pos.length; i += 3) { pos[i] = pos[i] * SCALE[0]; pos[i + 1] = (pos[i + 1] - low) * SCALE[1]; pos[i + 2] = (pos[i + 2] - back) * SCALE[2]; }

// --- Files -----------------------------------------------------------------------------------------------------
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const [file, ratio, size, quality] of LEVELS) {
  const doc = new Document(), buffer = doc.createBuffer();
  doc.createExtension(EXTTextureWebP).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  const image = await sharp(px, { raw: { width, height, channels: 3 } }).resize(size, size).webp({ quality, effort: 6 }).toBuffer();
  const material = doc.createMaterial('backpack').setRoughnessFactor(0.82).setMetallicFactor(0).setBaseColorTexture(doc.createTexture('cloth').setImage(image).setMimeType('image/webp'));
  const accessor = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const prim = doc.createPrimitive().setMaterial(material).setIndices(accessor('SCALAR', new Uint32Array(index)))
    .setAttribute('POSITION', accessor('VEC3', new Float32Array(pos))).setAttribute('TEXCOORD_0', accessor('VEC2', new Float32Array(uv)));
  doc.createScene().addChild(doc.createNode('backpack').setMesh(doc.createMesh('backpack').addPrimitive(prim)));
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.004 }), smooth, dedup(), reorder({ encoder: MeshoptEncoder }));
  const glb = await io.writeBinary(doc);
  writeFileSync(file, glb);
  console.log(file, Math.round(glb.length / 1024), 'KB, picture', Math.round(image.length / 1024), 'KB,', prim.getIndices().getCount() / 3, 'triangles');
}

/** Smooth normals, also across the seams of the picture. */
function smooth(doc) {
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
    const p = prim.getAttribute('POSITION').getArray(), ix = prim.getIndices().getArray(), sum = new Map(), key = (i) => `${p[3 * i].toFixed(5)},${p[3 * i + 1].toFixed(5)},${p[3 * i + 2].toFixed(5)}`;
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], e = [0, 1, 2].map((k) => p[3 * b + k] - p[3 * a + k]), f = [0, 1, 2].map((k) => p[3 * c + k] - p[3 * a + k]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      for (const j of [a, b, c]) { const s = sum.get(key(j)) ?? [0, 0, 0]; sum.set(key(j), s.map((w, k) => w + n[k])); }
    }
    const out = new Float32Array(p.length);
    for (let i = 0; i < p.length / 3; i++) { const s = sum.get(key(i)) ?? [0, 1, 0], l = Math.hypot(...s) || 1; out.set(s.map((w) => w / l), 3 * i); }
    prim.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(out).setBuffer(doc.getRoot().listBuffers()[0]));
  }
}
