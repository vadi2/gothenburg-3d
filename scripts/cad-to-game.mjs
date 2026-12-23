#!/usr/bin/env node
// Turns the meshes that a CAD design exports into a small .glb for the game: see docs/3d-builds.md.
//   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node scripts/cad-to-game.mjs models/cad/bench <folder with one STL per body>
//
// game.json beside the design says what to do with each body:
//   { "out": "public/models/x.glb",
//     "materials": { "<name>": { "color", "roughness", "metalness", "opacity" } },
//     "parts": [{ "body": "<name of the .stl>", "material", "at": [[x, y, z] mm, ...], "grain": true, "error": [mm, mm, mm] }] }
// * error: how far the surface may move in each level of detail, in millimetres; null leaves the body out of that level.
// * smooth: a sculpted body (a tree, a person): no edges, and its shading may change more, so that fine parts can lose triangles.
// * at: where copies of the body stand, if not at the origin.
// * grain: a board of wood. Each separate piece gets a tone of its own, and texture coordinates in photo widths of `wood-panel`:
//   along the board, and across within one of the photo's 21 planks. Other materials have no texture coordinates.
//
// CAD is millimetres with z up and the front at -y; the game is metres with y up and the front at +z.
// The file has a scene node per level (lod0, lod1, lod2) with one mesh per material.
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, reorder } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const CREASE = Math.cos((32 * Math.PI) / 180); // sharper than this between two faces is an edge, not a curve
const PHOTO = 2400, PLANKS = 21;               // mm, wood-panel in src/core/material-table.js
const [dir, stls] = process.argv.slice(2);
if (!stls) { console.error('usage: node scripts/cad-to-game.mjs <design folder> <folder with STL files>'); process.exit(2); }
const plan = JSON.parse(readFileSync(join(dir, 'game.json')));
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);

/** Triangles of a binary STL as corners into a list of points, in the game's axes, still in mm. */
function readStl(file) {
  const b = readFileSync(file), n = b.readUInt32LE(80);
  if (b.length !== 84 + n * 50) throw new Error(`${file}: not a binary STL`);
  const points = [], ids = new Map(), tris = [];
  for (let t = 0; t < n; t++) {
    const tri = [];
    for (let c = 0; c < 3; c++) {
      const o = 84 + t * 50 + 12 + c * 12, x = b.readFloatLE(o), y = b.readFloatLE(o + 4), z = b.readFloatLE(o + 8);
      const key = `${Math.round(x * 500)},${Math.round(y * 500)},${Math.round(z * 500)}`;
      let id = ids.get(key);
      if (id === undefined) { ids.set(key, (id = points.length)); points.push([x, z, -y]); }
      tri.push(id);
    }
    if (tri[0] !== tri[1] && tri[1] !== tri[2] && tri[0] !== tri[2]) tris.push(tri);
  }
  return { points, tris };
}

/** Which separate piece each point belongs to. */
function pieces({ points, tris }) {
  const up = points.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (const [a, b, c] of tris) { up[root(a)] = root(b); up[root(b)] = root(c); }
  const number = new Map();
  return points.map((_, i) => { const r = root(i); if (!number.has(r)) number.set(r, number.size); return number.get(r); });
}

/** Normals that are smooth over curves and split at edges. Large faces weigh most, so flat faces stay flat up to the rounding. */
function shade({ points, tris }, crease = CREASE) {
  const faces = tris.map(([a, b, c]) => {
    const p = points[a], u = points[b].map((v, k) => v - p[k]), w = points[c].map((v, k) => v - p[k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
    return { n: n.map((v) => v / l), area: l };
  });
  const around = points.map(() => []);
  tris.forEach((t, f) => t.forEach((p) => around[p].push(f)));
  const pos = [], nor = [], from = [], index = [], known = new Map();
  tris.forEach((t, f) => t.forEach((p) => {
    const s = [0, 0, 0], me = faces[f].n;
    for (const g of around[p]) {
      const { n, area } = faces[g];
      if (n[0] * me[0] + n[1] * me[1] + n[2] * me[2] > crease) for (let k = 0; k < 3; k++) s[k] += n[k] * area;
    }
    const l = Math.hypot(...s) || 1, m = s.map((v) => v / l), key = `${p}|${m.map((v) => Math.round(v * 200))}`;
    let i = known.get(key);
    if (i === undefined) { known.set(key, (i = from.length)); from.push(p); pos.push(...points[p]); nor.push(...m); }
    index.push(i);
  }));
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), from, index: new Uint32Array(index) };
}

/** The same surface with fewer triangles: it may move by `error` mm, and keeps its shading. */
function simplify({ pos, nor, index }, error, smooth) {
  const scale = MeshoptSimplifier.getScale(pos, 3), w = (smooth ? 0.12 : 0.5) * error / scale; // a normal that is off by a radian counts like half of the error
  return MeshoptSimplifier.simplifyWithAttributes(index, pos, 3, nor, 3, [w, w, w], null, 0, error / scale, ['Prune'])[0];
}

const dice = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Tone and texture coordinates for boards. The grain runs along the longest side of each piece. */
function grain(mesh, shaded) {
  const piece = pieces(mesh), box = [];
  mesh.points.forEach((p, i) => { const b = (box[piece[i]] ??= [[...p], [...p]]); p.forEach((v, k) => { b[0][k] = Math.min(b[0][k], v); b[1][k] = Math.max(b[1][k], v); }); });
  const uv = [], tone = [];
  shaded.from.forEach((id, i) => {
    const n = piece[id], [lo, hi] = box[n], size = hi.map((v, k) => v - lo[k]), p = mesh.points[id];
    const long = size.indexOf(Math.max(...size)), across = [0, 1, 2].filter((k) => k !== long);
    // Across the board: along whichever of the two sides the surface runs here.
    const [a, b] = across.map((k) => Math.abs(shaded.nor[i * 3 + k])), k = a < b ? across[0] : across[1];
    const plank = Math.floor(dice(n) * (PLANKS - 1)), width = PHOTO / PLANKS;
    const inside = Math.min(1, (p[k] - lo[k]) / Math.max(size[k], 1)) * Math.min(size[k], width * 0.8) + width * 0.1;
    uv.push(((p[long] - lo[long]) / PHOTO + dice(n + 50) * (1 - Math.min(1, size[long] / PHOTO))), (plank * width + inside) / PHOTO);
    const t = 0.86 + 0.14 * dice(n + 9);
    tone.push(t, t, t, 1);
  });
  return { uv, tone };
}

const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene(plan.out.match(/([^/]+)\.glb$/)[1]);
const srgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const materials = Object.fromEntries(Object.entries(plan.materials).map(([name, m]) => [name, doc.createMaterial(name)
  .setBaseColorFactor([...srgb(m.color), m.opacity ?? 1]).setRoughnessFactor(m.roughness ?? 0.7).setMetallicFactor(m.metalness ?? 0)
  .setAlphaMode(m.opacity ? 'BLEND' : 'OPAQUE')]));
const bodies = plan.parts.map((part) => {
  const file = join(stls, `${part.body}.stl`);
  if (!existsSync(file)) throw new Error(`${file} is missing: export the body "${part.body}" as STL`);
  const mesh = readStl(file), shaded = shade(mesh, part.smooth ? -1 : CREASE);
  return { ...part, shaded, raw: mesh.tris.length, ...(part.grain ? grain(mesh, shaded) : {}) };
});
const table = [];
for (let lod = 0; lod < 3; lod++) {
  const groups = {}; // material -> what its mesh is made of
  for (const b of bodies) {
    if (b.error[lod] === null) continue;
    const index = simplify(b.shaded, b.error[lod], b.smooth), g = (groups[b.material] ??= { pos: [], nor: [], uv: [], tone: [], index: [] }), { pos, nor } = b.shaded;
    for (const [x, y, z] of b.at ?? [[0, 0, 0]]) {
      const known = new Map();
      for (const i of index) {
        if (!known.has(i)) {
          known.set(i, g.pos.length / 3);
          g.pos.push((pos[i * 3] + x) / 1000, (pos[i * 3 + 1] + z) / 1000, (pos[i * 3 + 2] - y) / 1000);
          g.nor.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]);
          if (b.uv) { g.uv.push(b.uv[i * 2], b.uv[i * 2 + 1]); g.tone.push(...b.tone.slice(i * 4, i * 4 + 4)); }
        }
        g.index.push(known.get(i));
      }
    }
    table.push([lod, b.body, b.raw * (b.at?.length ?? 1), (index.length / 3) * (b.at?.length ?? 1)]);
  }
  const mesh = doc.createMesh(`lod${lod}`);
  for (const [name, g] of Object.entries(groups)) {
    const list = (type, data, Kind = Float32Array) => doc.createAccessor().setType(type).setArray(new Kind(data)).setBuffer(buffer);
    const p = doc.createPrimitive().setMaterial(materials[name]).setIndices(list('SCALAR', g.index, Uint32Array)).setAttribute('POSITION', list('VEC3', g.pos)).setAttribute('NORMAL', list('VEC3', g.nor));
    if (g.uv.length) p.setAttribute('TEXCOORD_0', list('VEC2', g.uv)).setAttribute('COLOR_0', list('VEC4', g.tone));
    mesh.addPrimitive(p);
  }
  scene.addChild(doc.createNode(`lod${lod}`).setMesh(mesh));
}
await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 12, quantizeTexcoord: 14 }));
doc.createExtension(KHRMeshQuantization).setRequired(true);
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
mkdirSync(dirname(plan.out), { recursive: true });
await new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }).write(plan.out, doc);

console.log('level  body        exported  in the game');
for (const [lod, body, raw, now] of table) console.log(`lod${lod}   ${body.padEnd(12)}${String(raw).padStart(8)}${String(now).padStart(13)}`);
for (let lod = 0; lod < 3; lod++) console.log(`lod${lod}   total ${table.filter((r) => r[0] === lod).reduce((s, r) => s + r[3], 0)} triangles`);
console.log(`${plan.out}: ${(statSync(plan.out).size / 1024).toFixed(1)} kB`);
