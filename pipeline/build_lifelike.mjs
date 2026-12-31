// Turns a person built in Blender (pipeline/blender/people/) into <OUT>/<name>.glb for src/features/people/scanned.js: on the skeleton
// of the photographed people, so that all recorded movements fit, with three detail levels and one picture for everything.
// Usage: npm i --no-save meshoptimizer sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions
//        node pipeline/build_lifelike.mjs <folder with mesh.json>
import fs from 'node:fs';
import * as THREE from 'three';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization, EXTTextureWebP } from '@gltf-transform/extensions';
import { reorder, quantize } from '@gltf-transform/functions';
import { REACH } from '../src/features/people/face.js';

const DIR = process.argv[2], info = JSON.parse(fs.readFileSync(`${DIR}/mesh.json`)), { name, sex } = info, OUT = 'public/cinematic/people', LIKE = sex === 'f' ? 'female_01' : 'male_08';
await MeshoptSimplifier.ready; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const LEVELS = [1, 0.3, 0.075], SLOPE = (14 * Math.PI) / 180; // SLOPE: see the collarbones

// ---------- What Blender wrote. Its z is up and people look along -y.
const bin = fs.readFileSync(`${DIR}/mesh.bin`), raw = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), turn = ([x, y, z]) => V(x, z, -y);
const head = Object.fromEntries(Object.entries(info.joints).map(([k, [a]]) => [k, turn(a)]));

// ---------- The skeleton: names and turns of the photographed people, lengths of this one.
const glb = fs.readFileSync(`${OUT}/${LIKE}.glb`), nodes = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12))).nodes;
const bones = nodes.filter((n) => /^Bip01/.test(n.name)).map((n) => ({ name: n.name, t: V(...(n.translation ?? [0, 0, 0])), q: new THREE.Quaternion(...(n.rotation ?? [0, 0, 0, 1])), kids: n.children ?? [] }));
bones.forEach((b, i) => { for (const c of b.kids) bones[c].up = i; });
const at = (n) => bones.find((b) => b.name === `Bip01${n}`);
for (const b of bones) { // parents come first
  const p = bones[b.up]; b.Q = p ? p.Q.clone().multiply(b.q) : b.q.clone(); b.P = p ? b.t.clone().applyQuaternion(p.Q).add(p.P) : b.t.clone();
}
const MIX = { _Spine: 'Spine', _Spine1: 'Spine1', _Spine2: 'Spine2', _Neck: 'Neck', _Head: 'Head' };
for (const [s, side] of [['L', 'Left'], ['R', 'Right']]) Object.assign(MIX, { [`_${s}_Clavicle`]: `${side}Shoulder`, [`_${s}_UpperArm`]: `${side}Arm`, [`_${s}_Forearm`]: `${side}ForeArm`, [`_${s}_Hand`]: `${side}Hand`,
  [`_${s}_Thigh`]: `${side}UpLeg`, [`_${s}_Calf`]: `${side}Leg`, [`_${s}_Foot`]: `${side}Foot`, [`_${s}_Toe0`]: `${side}ToeBase`,
  ...Object.fromEntries(['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].flatMap((f, i) => [[`_${s}_Finger${i}`, `${side}Hand${f}1`], [`_${s}_Finger${i}1`, `${side}Hand${f}2`]])) });
for (const [k, m] of Object.entries(MIX)) at(k).N = head[m].clone();
const legs = (k) => at('_L_Thigh')[k].y - at('_L_Foot')[k].y, size = legs('N') / legs('P');
for (const k of ['', '_Pelvis']) at(k).N = V(0, at('_L_Thigh').N.y + (at('').P.y - at('_L_Thigh').P.y) * size, (at('_L_Thigh').N.z + at('_R_Thigh').N.z) / 2 + (at('').P.z - at('_L_Thigh').P.z) * size);
// The body and head stay upright as they were; limbs turn from the old direction to the new one; the palm of a hand counts too.
const frame = (a, b) => { const x = a.clone().normalize(), z = V().crossVectors(a, b).normalize(), y = V().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
// Feet turn only to the side (up = 0): both skeletons stand on flat soles, but their ankles and toes are not equally high in the shoe. With that slope taken over, everybody walked on tiptoe.
const to = (k, next, up = 1) => { const b = at(k), n = at(next), way = (p) => n[p].clone().sub(b[p]).multiply(V(1, up, 1)).normalize(); return new THREE.Quaternion().setFromUnitVectors(way('P'), way('N')); };
for (const b of bones) b.M = b.Q.clone();
// The collarbones: these people slope more than the photographed ones, whose movements would lift their shoulders to the ears. So what
// the movements call standing (the average of the idle clips) is, for them, how they were modelled, but SLOPE lower: drape.py turns down
// the arms alone, and with a collarbone still raised for an arm held out the shoulders looked padded.
const moves = await new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).read(`${OUT}/moves.glb`);
const standing = (bone) => {
  const sum = new THREE.Vector4(), q = [], v = new THREE.Vector4(), idle = moves.getRoot().listAnimations().filter((a) => a.getName().startsWith(`${sex}_idle`));
  for (const c of idle.flatMap((a) => a.listChannels())) {
    if (c.getTargetNode().getName() !== bone || c.getTargetPath() !== 'rotation') continue;
    const turns = c.getSampler().getOutput();
    for (let i = 0; i < turns.getCount(); i++) { v.fromArray(turns.getElement(i, q)); sum.addScaledVector(v, (v.dot(sum) < 0 ? -1 : 1) / turns.getCount()); }
  }
  if (!sum.length()) throw new Error(`moves.glb has no standing ${bone}`);
  return new THREE.Quaternion(...sum.normalize().toArray());
};
for (const s of ['L', 'R']) {
  const collar = at(`_${s}_Clavicle`); collar.M = bones[collar.up].M.clone().multiply(standing(collar.name)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, s === 'L' ? 1 : -1), SLOPE));
  for (const [k, next] of [['UpperArm', 'Forearm'], ['Forearm', 'Hand'], ['Thigh', 'Calf'], ['Calf', 'Foot']]) at(`_${s}_${k}`).M.premultiply(to(`_${s}_${k}`, `_${s}_${next}`));
  const f = (k) => { const h = at(`_${s}_Hand`)[k], g = (n) => at(`_${s}_Finger${n}`)[k].clone().sub(h); return frame(g(2), g(1).sub(g(4))); }, palm = f('N').multiply(f('P').invert());
  at(`_${s}_Hand`).M.premultiply(palm);
  const point = to(`_${s}_Foot`, `_${s}_Toe0`, 0); for (const k of ['Foot', 'Toe0']) at(`_${s}_${k}`).M.premultiply(point);
  for (let i = 0; i < 5; i++) { const q = to(`_${s}_Finger${i}`, `_${s}_Finger${i}1`); at(`_${s}_Finger${i}`).M.premultiply(q); at(`_${s}_Finger${i}1`).M.premultiply(q); }
}
for (const b of bones) { const p = bones[b.up]; b.lt = p ? b.N.clone().sub(p.N).applyQuaternion(p.M.clone().invert()) : b.N.clone(); b.lq = p ? p.M.clone().invert().multiply(b.M) : b.M.clone(); }

const back = new Map(Object.entries(MIX).map(([k, m]) => [m, bones.indexOf(at(k))]));
const boneOf = info.bones.map((n) => back.get(n) ?? (n === 'Hips' ? 1 : back.get(n.replace(/([A-Z][a-z]+)[34]$/, '$12')) ?? back.get(n.replace(/_?End$/, '')) ?? 1));

// ---------- One mesh; corners that share a place and a spot in the picture are one vertex.
const pos = [], nor = [], uv = [], ji = [], jw = [], index = [], where = [], ways = [], jaw = [];
let o = 0;
const floats = (n) => { const a = new Float32Array(raw, o, n); o += n * 4; return a; }, ints = (n) => { const a = new Uint32Array(raw, o, n); o += n * 4; return a; };
for (const { spot, vertices: n, triangles: m } of info.parts) {
  const P = floats(n * 3), J = ints(n * 4), W = floats(n * 4), M = floats(n * 8), T = ints(m * 3), U = floats(m * 6), N = new Float32Array(n * 3), seen = new Map();
  const p = (i) => turn(P.subarray(i * 3, i * 3 + 3));
  for (let t = 0; t < m; t++) { const [a, b, c] = T.subarray(t * 3, t * 3 + 3), f = p(b).sub(p(a)).cross(p(c).sub(p(a))); for (const i of [a, b, c]) { N[i * 3] += f.x; N[i * 3 + 1] += f.y; N[i * 3 + 2] += f.z; } }
  for (let k = 0; k < m * 3; k++) {
    const i = T[k], key = `${i} ${U[k * 2].toFixed(5)} ${U[k * 2 + 1].toFixed(5)}`;
    let v = seen.get(key);
    if (v === undefined) {
      seen.set(key, (v = pos.length / 3)); pos.push(...p(i)); nor.push(...V(...N.subarray(i * 3, i * 3 + 3)).normalize()); uv.push(U[k * 2], U[k * 2 + 1]); where.push(spot);
      for (const [list, q] of [[ways, 0], [jaw, 4]]) list.push(...turn(M.subarray(i * 8 + q, i * 8 + q + 3)).toArray().map((x) => Math.max(-127, Math.min(127, Math.round((x / REACH) * 127)))), M[i * 8 + q + 3]);
      const sum = new Map(); for (let q = 0; q < 4; q++) if (W[i * 4 + q] > 0.004) { const j = boneOf[J[i * 4 + q]]; sum.set(j, (sum.get(j) ?? 0) + W[i * 4 + q]); }
      const l = [...sum], all = l.reduce((s, x) => s + x[1], 0); for (let q = 0; q < 4; q++) { ji.push(l[q]?.[0] ?? 0); jw.push((l[q]?.[1] ?? 0) / all); }
    }
    index.push(v);
  }
}
// Skin is one surface, though its pieces lie apart in the picture: normals across the joins are shared.
const joins = new Map();
where.forEach((w, i) => { if (!/face|neck|mouth|hand|arm/.test(w)) return; const k = pos.slice(i * 3, i * 3 + 3).map((x) => x.toFixed(4)).join(); (joins.get(k) ?? joins.set(k, []).get(k)).push(i); });
for (const l of joins.values()) if (l.length > 1) { const s = V(); for (const i of l) s.add(V(...nor.slice(i * 3, i * 3 + 3))); s.normalize(); for (const i of l) { nor[i * 3] = s.x; nor[i * 3 + 1] = s.y; nor[i * 3 + 2] = s.z; } }
const tall = Math.max(...pos.filter((_, i) => i % 3 === 1)), low = Math.min(...pos.filter((_, i) => i % 3 === 1));

// ---------- The file.
const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene(), skin = doc.createSkin(), made = bones.map((b) => doc.createNode(b.name).setTranslation(b.lt.toArray()).setRotation(b.lq.toArray()));
bones.forEach((b, i) => { if (b.up !== undefined) made[b.up].addChild(made[i]); skin.addJoint(made[i]); });
const inverse = new Float32Array(bones.length * 16); bones.forEach((b, i) => new THREE.Matrix4().compose(b.N, b.M, V(1, 1, 1)).invert().toArray(inverse, i * 16));
skin.setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(inverse).setBuffer(buffer)).setSkeleton(made[0]); scene.addChild(made[0]);
doc.createExtension(EXTTextureWebP).setRequired(true);
const image = async (f, how) => doc.createTexture(f).setMimeType('image/webp').setImage(new Uint8Array(await how(sharp(`${DIR}/${f}.png`)).toBuffer()));
const mat = doc.createMaterial('person').setAlphaMode('MASK').setAlphaCutoff(0.5).setRoughnessFactor(0.8).setMetallicFactor(0).setDoubleSided(true)
  .setBaseColorTexture(await image('colour', (s) => s.webp({ quality: 86, alphaQuality: 92 }))).setNormalTexture(await image('normal', (s) => s.resize(1536, 1024, { kernel: 'lanczos3' }).webp({ quality: 84 })));
const F = { position: [new Float32Array(pos), 3, 'POSITION'], normal: [new Float32Array(nor), 3, 'NORMAL'], uv: [new Float32Array(uv), 2, 'TEXCOORD_0'], j: [new Uint8Array(ji), 4, 'JOINTS_0'], w: [new Float32Array(jw), 4, 'WEIGHTS_0'] }, FACE = { ways: [new Int8Array(ways), 4, '_WAYS'], jaw: [new Int8Array(jaw), 4, '_JAW'] }; // only the nearest level moves its face
const count = [], KEEP = { vest: 3, face: 1.6, hair: info.bob ? 0.4 : 1.6, brows: 3, lashes: 2, eyes: 0.8, mouth: 0.4, sockets: 0.2, rhand: 0.8, lhand: 0.8, shoes: 0.6 * Math.min(1, 6000 / (index.filter((i) => where[i] === 'shoes').length / 3)) }; // the further levels spend their triangles on the head; a bob has four times as many as it was modelled with, for locks nobody sees from there
// With fewer triangles the T-shirt comes through the shirt over it. The further levels keep only what shows of it at the collar, and 15 mm round that.
const under = new Set(), corner = (i) => V(...pos.slice(i * 3, i * 3 + 3)), pieces = (spot) => index.flatMap((_, k) => (k % 3 || where[index[k]] !== spot ? [] : [{ k, t: new THREE.Triangle(corner(index[k]), corner(index[k + 1]), corner(index[k + 2])) }]));
const vest = pieces('vest'), over = pieces('top').map(({ t }) => { const mid = t.getMidpoint(V()); return { t, mid, reach: Math.max(...[t.a, t.b, t.c].map((q) => q.distanceTo(mid))) + 0.03 }; }), ray = new THREE.Ray(), hit = V();
const bare = vest.flatMap(({ t }) => { const n = t.getNormal(V()); return [t.getMidpoint(V()), t.a, t.b, t.c].filter((p) => { ray.set(p, n); return !over.some((o) => o.mid.distanceTo(p) < o.reach && ray.intersectTriangle(o.t.a, o.t.b, o.t.c, false, hit) && hit.distanceTo(p) < 0.03); }); });
for (const { k, t } of vest) if (![t.a, t.b, t.c].some((p) => bare.some((q) => q.distanceTo(p) < 0.015))) under.add(k).add(k + 1).add(k + 2);
LEVELS.forEach((share, level) => {
  let list = [];
  if (share === 1) list = index.filter((_, k) => where[index[k - (k % 3)]] !== 'sockets');
  else for (const spot of new Set(where)) {
    if (spot === 'sockets' || spot === 'strands' || (level === 2 && /mouth|lashes/.test(spot))) continue;
    const own = new Uint32Array(index.filter((_, k) => where[index[k - (k % 3)]] === spot && !under.has(k))), attrs = new Float32Array(where.length * 5);
    for (let i = 0; i < where.length; i++) { attrs.set(nor.slice(i * 3, i * 3 + 3), i * 5); attrs.set(uv.slice(i * 2, i * 2 + 2), i * 5 + 3); }
    list.push(...MeshoptSimplifier.simplifyWithAttributes(own, F.position[0], 3, attrs, 5, level > 1 ? [0.05, 0.05, 0.05, 0.4, 0.4] : [0.15, 0.15, 0.15, 1, 1], null, Math.floor((own.length * Math.min(1, share * (KEEP[spot] ?? 1))) / 3) * 3, 0.1, [])[0]);
  }
  count.push(list.length / 3);
  const used = new Map(), out = new Uint32Array(list.length); list.forEach((i, k) => { let u = used.get(i); if (u === undefined) used.set(i, (u = used.size)); out[k] = u; });
  const prim = doc.createPrimitive().setMaterial(mat).setIndices(doc.createAccessor().setType('SCALAR').setArray(out).setBuffer(buffer));
  for (const [a, s, key] of Object.values(level ? F : { ...F, ...FACE })) { const b = new a.constructor(used.size * s); for (const [i, u] of used) for (let k = 0; k < s; k++) b[u * s + k] = a[i * s + k]; prim.setAttribute(key, doc.createAccessor().setType(`VEC${s}`).setArray(b).setNormalized(b instanceof Int8Array).setBuffer(buffer)); }
  scene.addChild(doc.createNode(`level${level}`).setMesh(doc.createMesh(`level${level}`).addPrimitive(prim)).setSkin(skin));
});
await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ pattern: /^(NORMAL|TEXCOORD|JOINTS|WEIGHTS)/, quantizeTexcoord: 16, quantizeNormal: 10 }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization, EXTTextureWebP]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(`${OUT}/${name}.glb`, doc);

// ---------- Average colours, for the simple figure in the distance. The skin: nose and cheeks beside it, for hair puts its shade on all around them.
const spots = { top: [100, 100, 1080, 1080], legs: [1400, 400, 500, 800], skin: [2490, 440, 60, 150], hair: [2200, 1100, 700, 500] }, hex = {};
for (const [k, [left, top, width, height]] of Object.entries(spots)) {
  const { data } = await sharp(`${DIR}/colour.png`).ensureAlpha().extract({ left, top, width, height }).resize(64, 64, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true }), s = [[], [], []];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) for (let c = 0; c < 3; c++) s[c].push(data[i + c]);
  hex[k] = '#' + s.map((l) => l.sort((a, b) => a - b)[l.length >> 1].toString(16).padStart(2, '0')).join('');
}
// The hip height of a movement is scaled by leg: as much as puts these soles on the ground where the photographed people have theirs.
const length = (k) => at('_L_Thigh')[k].distanceTo(at('_L_Calf')[k]) + at('_L_Calf')[k].distanceTo(at('_L_Foot')[k]);
const leg = (length('P') * (length('N') + at('_L_Foot').N.y - low)) / (length('P') + at('_L_Foot').P.y), file = `${OUT}/people.json`, list = JSON.parse(fs.readFileSync(file)), me = { name, ...hex, sex, child: false, tall: +tall.toFixed(3), leg: +leg.toFixed(4), fine: true, ...(info.bare && { bare: true }) };
const i = list.people.findIndex((p) => p.name === name); if (i < 0) list.people.push(me); else list.people[i] = me;
fs.writeFileSync(file, JSON.stringify(list, null, 1) + '\n');
console.log(name, 'triangles', count.join('/'), 'tall', tall.toFixed(3), 'low', low.toFixed(3), 'leg', leg.toFixed(3), Math.round(fs.statSync(`${OUT}/${name}.glb`).size / 1024), 'KB', hex);
