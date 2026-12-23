// Makes public/cinematic/helmet.glb and public/models/helmet.glb for src/bike/photo-rider.js out of a laser scan of a real
// bicycle helmet: "Bike Helmet" by USF IDEx - Access 3D Lab (CC BY 4.0), 3 million triangles, no colours.
//   https://sketchfab.com/3d-models/bike-helmet-fa69fe1574e14f4aba868c571ca3c9ca, as .glb
//   npm i --no-save sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node scripts/build-helmet.mjs <bike-helmet.glb> [folder for a picture of the steps]
// The scan has its loose straps lying across the left half and the crown, a clip on the right and the maker's mark at the back. So
// it is read as a map: how far the outside lies from a point inside, by direction. The clean right half serves for both sides,
// clip, buckle and mark are filled in from what is around them, and the map gives a closed shape again, with its own picture.
// Metres; up +y, forehead +z, left +x; origin in the middle, at the height of the lowest front edge.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, reorder } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const [file, debug] = process.argv.slice(2);
const INCH = 2.54;                       // the scan is in inches; centimetres from here on
const W = 768, H = 336, LOW = 115 * Math.PI / 180; // the map: columns around (middle = forehead), rows from the crown down to LOW
const DEEP = 2.3;                        // cm from the shell down to the dark behind an open vent
const RIM = [[0, 0.783], [0.11, 0.788], [0.25, 0.826], [0.37, 0.85], [0.5, 0.834], [0.56, 0.838], [0.7, 0.885], [0.78, 0.89], [0.88, 0.858], [1, 0.835]]; // lower edge: share of half round, share of the rows
const HOLES = [                          // what to fill in: share of half round from, to; share of the rows from, to
  [0.475, 0.632, 0.535, 0.81],          // clip
  [0.91, 1.001, 0.5, 0.8],               // the maker's mark
];
const LEVELS = [['public/cinematic/helmet.glb', 16000, 1024, 88], ['public/models/helmet.glb', 5000, 512, 80]]; // triangles, pixels, WebP quality
const SHELL = [226, 228, 224], FOAM = [74, 76, 80];

// --- Scan to map -----------------------------------------------------------------------------------------------
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const points = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
for (const node of (await io.read(file)).getRoot().listNodes()) for (const prim of node.getMesh()?.listPrimitives() ?? []) {
  const a = prim.getAttribute('POSITION').getArray(), m = node.getWorldMatrix(), out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i += 3) for (let k = 0; k < 3; k++) {
    const v = out[i + k] = INCH * (m[k] * a[i] + m[4 + k] * a[i + 1] + m[8 + k] * a[i + 2] + m[12 + k]);
    if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v;
  }
  points.push(out);
}
const Y0 = 10, Z0 = (lo[2] + hi[2]) / 2;
function read(x0, roll, w, h) {          // the farthest point in every direction
  const map = new Float32Array(w * h), c = Math.cos(roll), s = Math.sin(roll);
  for (const p of points) for (let i = 0; i < p.length; i += 3) {
    const u = p[i] - x0, v = p[i + 1] - Y0, x = c * u - s * v, y = s * u + c * v, z = p[i + 2] - Z0, r = Math.hypot(x, y, z);
    const row = Math.floor(Math.acos(y / r) / LOW * h); if (row >= h) continue;
    const col = Math.min(w - 1, Math.floor((Math.atan2(x, z) / (2 * Math.PI) + 0.5) * w)), wide = Math.min(w >> 1, Math.floor(0.045 / (2 * Math.PI / w * Math.max(0.01, Math.hypot(x, z)))));
    for (let j = -wide; j <= wide; j++) { const at = row * w + (col + j + w) % w; if (r > map[at]) map[at] = r; } // points lie 0.04 cm apart, cells near the crown are smaller
  }
  return map;
}
// The middle and the roll with which left and right match best (straps and clip are outliers: median)
let best = [1e9];
const unevenness = (x0, roll) => {
  const w = 128, h = 56, m = read(x0, roll, w, h), d = [];
  for (let r = 8; r < 42; r++) for (let c = 0; c < w / 2; c++) { const a = m[r * w + c], b = m[r * w + w - 1 - c]; if (a && b) d.push(Math.abs(a - b)); }
  return d.sort((a, b) => a - b)[d.length >> 1];
};
const X0 = (lo[0] + hi[0]) / 2;
for (let step = 0.6, x = X0, roll = 0; step > 0.04; step /= 2, [, x, roll] = best)
  for (const i of [-2, -1, 0, 1, 2]) for (const j of [-2, -1, 0, 1, 2]) { const t = [x + i * step, roll + j * step * 0.06], e = unevenness(...t); if (e < best[0]) best = [e, ...t]; }
console.log(`left and right differ by ${best[0].toFixed(3)} cm; middle ${(best[1] - X0).toFixed(2)} cm, roll ${(best[2] * 57.3).toFixed(1)} degrees`);
const raw = read(best[1], best[2], W, H), half = W / 2, map = new Float32Array(half * H), known = new Uint8Array(half * H);
for (let r = 0; r < H; r++) for (let c = 0; c < half; c++) map[r * half + c] = raw[r * W + half + c];

// --- Clean -----------------------------------------------------------------------------------------------------
/** Position from the middle of a cell, cm, for radius 1. */
const ray = (r, c) => { const t = (r + 0.5) / H * LOW, a = (c + 0.5) / half * Math.PI; return [Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)]; };
// Single cells without a point (many near the crown, where cells are tiny): from their neighbours, two sides at least, if close by
for (let pass = 0; pass < 2; pass++) for (let r = 0; r < H; r++) {
  const reach = Math.min(half, Math.ceil(0.3 / (13 * Math.sin((r + 0.5) / H * LOW) * Math.PI / half))), was = map.slice();
  for (let c = 0; c < half; c++) if (!was[r * half + c]) {
    const seen = [0, 0, 0, 0];
    for (let d = 1; d <= reach; d++) { seen[0] ||= was[r * half + Math.max(0, c - d)]; seen[1] ||= was[r * half + Math.min(half - 1, c + d)]; }
    for (let d = 1; d <= 4; d++) { seen[2] ||= was[Math.max(0, r - d) * half + c]; seen[3] ||= was[Math.min(H - 1, r + d) * half + c]; }
    if ((seen[0] && seen[1]) || (seen[2] && seen[3])) { const v = seen.filter(Boolean).sort((a, b) => a - b); map[r * half + c] = v[v.length >> 1]; }
  }
}
known.fill(1);
for (const [a0, a1, r0, r1] of HOLES) for (let r = Math.round(r0 * H); r < r1 * H; r++) for (let c = Math.round(a0 * half); c < Math.min(half, a1 * half); c++) known[r * half + c] = 0;
for (let r = 0; r < H * 0.2; r++) for (let c = 0; c < half; c++) { // the strap and its buckle over the crown, a band from left to right
  const v = ray(r, c), z = v[2] * map[r * half + c]; if (Math.abs(z + 0.5) < 2 && v[0] * 14 < 4.5) known[r * half + c] = 0;
}
for (let r = 0; r < H; r++) for (let c = 0; c < half; c++) if (!known[r * half + c]) map[r * half + c] = 13;
for (let turn = 0; turn < 6000; turn++) for (let r = 0; r < H; r++) for (let c = 0; c < half; c++) if (!known[r * half + c]) { // as smooth as a stretched skin
  const at = r * half + c, up = r ? at - half : r * half + (half - 1 - c), side = 1 / Math.max(0.02, Math.sin((r + 0.5) / H * LOW)) ** 2 * (LOW / H / (Math.PI / half)) ** 2;
  const near = [[map[up], 1], [map[Math.min(H - 1, r + 1) * half + c], 1], [map[r * half + Math.max(0, c - 1)], side], [map[r * half + Math.min(half - 1, c + 1)], side]].filter(([v]) => v > 9);
  const s = near.reduce((n, [, w]) => n + w, 0); if (s) map[at] = near.reduce((n, [v, w]) => n + v * w, 0) / s;
}

// The shell without its vents: the farthest within 2 cm, evened out
const smoothed = (from, radius, pick) => {
  const out = new Float32Array(half * H);
  for (let r = 0; r < H; r++) {
    const rows = Math.ceil(radius / (14 * LOW / H)), cols = Math.min(half - 1, Math.ceil(radius / (14 * Math.max(0.01, Math.sin((r + 0.5) / H * LOW)) * Math.PI / half)));
    const dr = Math.max(1, rows >> 2), dc = Math.max(1, cols >> 2);
    for (let c = 0; c < half; c++) {
      let n = 0, v = 0;
      for (let i = -rows; i <= rows; i += dr) for (let j = -cols; j <= cols; j += dc) {
        if ((i / rows) ** 2 + (j / cols) ** 2 > 1) continue;
        let q = c + j; if (q < 0) q = -1 - q; if (q >= half) q = 2 * half - 1 - q;
        const w = from[Math.min(H - 1, Math.max(0, r + i)) * half + q];
        if (pick) v = Math.max(v, w); else { v += w; n++; }
      }
      out[r * half + c] = pick ? v : v / n;
    }
  }
  return out;
};
const rim = (c) => { const a = (c + 0.5) / half, i = Math.max(1, RIM.findIndex(([x]) => x >= a)), [p, q] = [RIM[i - 1], RIM[i]], t = (a - p[0]) / (q[0] - p[0]); return H * (p[1] + (q[1] - p[1]) * t * t * (3 - 2 * t)); };
const hull = smoothed(smoothed(map, 1.9, true), 1.5, false);
const shape = map.map((v, i) => Math.max(v, hull[i] - DEEP));
const depth = shape.map((v, i) => hull[i] - v);
const soft = smoothed(depth, 0.5, false);
const open = smoothed(depth.map((v) => (v > 1 ? 1 : 0)), 0.35, false).map((v) => (v > 0.5 ? 1 : 0)); // without rivets and pits
const vent = smoothed(smoothed(open, 0.32, true), 0.35, false); // up to the rounded lip, so that no edge runs down a wall

// --- Map to shape: columns all round, rows from the crown to the edge, then the edge turned in ----------------------
const pos = [], uv = [], index = [], ROWS = 260, LIP = [[0.985, 0.2], [0.94, 0.36], [0.86, 0.3], [0.8, -0.5], [0.78, -2]];
const sample = (r, c) => { // between the cells
  const q = Math.max(0, r - 0.5), i = Math.min(H - 2, Math.floor(q)), t = q - i; return shape[i * half + c] * (1 - t) + shape[(i + 1) * half + c] * t;
};
const top = shape.slice(0, half).reduce((a, b) => a + b) / half, frontRow = rim(0), front = sample(frontRow, 0) * Math.cos(frontRow / H * LOW);
const put = (r, a, y) => { pos.push(r[0] * a / 100, (r[1] * a + y - front) / 100, r[2] * a / 100); };
for (let c = 0; c <= W; c++) {
  const cell = c % W, side = cell < half ? cell : W - 1 - cell, s = cell < half ? 1 : -1, edge = rim(side), a = (side + 0.5) / half * Math.PI;
  for (let k = 0; k <= ROWS + LIP.length; k++) {
    const row = Math.min(1, k / ROWS) * edge, t = row / H * LOW, v = [s * Math.sin(t) * Math.sin(a), Math.cos(t), Math.sin(t) * Math.cos(a)], lip = LIP[k - ROWS - 1];
    const r = k ? sample(row, side) : top;
    if (lip) { put([v[0], 0, v[2]], r * lip[0], r * v[1] - lip[1]); } else put(v, r, 0);
    uv.push((c + 0.5) / (W + 1), (k + 0.5) / (ROWS + LIP.length + 1));
  }
}
const N = ROWS + LIP.length + 1;
for (let c = 0; c < W; c++) for (let k = 0; k < N - 1; k++) { const a = c * N + k, b = a + N; if (k) index.push(a, a + 1, b); index.push(b, a + 1, b + 1); }

// --- Picture: white shell, dark foam where it lies deeper, and less light down there ------------------------------------
const TW = W + 1, px = Buffer.alloc(TW * N * 3), rough = Buffer.alloc(TW * N * 3);
for (let c = 0; c < TW; c++) for (let k = 0; k < N; k++) {
  const cell = c % W, side = cell < half ? cell : W - 1 - cell, at = Math.min(H - 1, Math.floor(Math.min(1, k / ROWS) * rim(side))) * half + side;
  const foam = k > ROWS ? 1 : Math.min(1, Math.max(0, (vent[at] - 0.42) / 0.16)), shade = k > ROWS + 2 ? 0.4 : 1 - 0.55 * Math.min(1, Math.max(0, soft[at] - 0.25) / 1.6);
  rough[3 * (k * TW + c) + 1] = 255 * (0.17 + 0.73 * foam);
  for (let j = 0; j < 3; j++) px[3 * (k * TW + c) + j] = (SHELL[j] + (FOAM[j] - SHELL[j]) * foam) * shade;
}
if (debug) await sharp(px, { raw: { width: TW, height: N, channels: 3 } }).png().toFile(`${debug}/helmet-picture.png`);

// --- Files -----------------------------------------------------------------------------------------------------
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const normal = normals(pos, index);
for (const [name, triangles, size, quality] of LEVELS) {
  const [ix, error] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(index), new Float32Array(pos), 3, new Float32Array(normal), 3, [0.25, 0.25, 0.25], null, triangles * 3, 0.05, []);
  const used = new Map(), P = [], T = [], Q = [], I = [];
  for (const i of ix) { if (!used.has(i)) { used.set(i, used.size); P.push(...pos.slice(3 * i, 3 * i + 3)); Q.push(...normal.slice(3 * i, 3 * i + 3)); T.push(uv[2 * i], uv[2 * i + 1]); } I.push(used.get(i)); }
  const doc = new Document(), buffer = doc.createBuffer();
  doc.createExtension(EXTTextureWebP).setRequired(true);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  const image = await sharp(px, { raw: { width: TW, height: N, channels: 3 } }).resize(size, size / 2, { fit: 'fill' }).webp({ quality, effort: 6 }).toBuffer();
  const matt = await sharp(rough, { raw: { width: TW, height: N, channels: 3 } }).resize(size / 2, size / 4, { fit: 'fill' }).webp({ quality: 70, effort: 6 }).toBuffer();
  const material = doc.createMaterial('helmet').setRoughnessFactor(1).setMetallicFactor(0).setBaseColorTexture(doc.createTexture('helmet').setImage(image).setMimeType('image/webp'))
    .setMetallicRoughnessTexture(doc.createTexture('helmet-rough').setImage(matt).setMimeType('image/webp'));
  const accessor = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
  const prim = doc.createPrimitive().setMaterial(material).setIndices(accessor('SCALAR', new Uint32Array(I))).setAttribute('POSITION', accessor('VEC3', new Float32Array(P)))
    .setAttribute('NORMAL', accessor('VEC3', new Float32Array(Q))).setAttribute('TEXCOORD_0', accessor('VEC2', new Float32Array(T)));
  doc.createScene().addChild(doc.createNode('helmet').setMesh(doc.createMesh('helmet').addPrimitive(prim)));
  await doc.transform(dedup(), reorder({ encoder: MeshoptEncoder }));
  const glb = await io.writeBinary(doc);
  writeFileSync(name, glb);
  const box = [0, 1, 2].map((k) => { const v = P.filter((_, i) => i % 3 === k); return `${Math.min(...v).toFixed(3)}..${Math.max(...v).toFixed(3)}`; });
  console.log(name, Math.round(glb.length / 1024), 'KB, picture', Math.round(image.length / 1024), 'KB,', I.length / 3, 'triangles, off by', error.toFixed(4), box.join(' '));
}

/** Smooth normals, also across the seam at the back and at the crown. */
function normals(p, ix) {
  const sum = new Map(), key = (i) => `${p[3 * i].toFixed(5)},${p[3 * i + 1].toFixed(5)},${p[3 * i + 2].toFixed(5)}`, keys = Array.from({ length: p.length / 3 }, (_, i) => key(i));
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], e = [0, 1, 2].map((k) => p[3 * b + k] - p[3 * a + k]), f = [0, 1, 2].map((k) => p[3 * c + k] - p[3 * a + k]);
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const j of [a, b, c]) { const s = sum.get(keys[j]) ?? [0, 0, 0]; for (let k = 0; k < 3; k++) s[k] += n[k]; sum.set(keys[j], s); }
  }
  return keys.flatMap((k) => { const s = sum.get(k) ?? [0, 1, 0], l = Math.hypot(...s) || 1; return s.map((v) => v / l); });
}
