// Turns people of the Microsoft Rocketbox library (MIT, github.com/microsoft/Microsoft-Rocketbox) into public/cinematic/people/:
//   <name>.glb   one rigged person: three detail levels on one skeleton, one colour and one normal atlas
//   moves.glb    walking, waiting, talking, sitting ... for the same skeleton
//   people.json  who they are, and how fast each walk is
// Usage, with the library checked out at LIB (only the files named below are needed):
//   npm i --no-save meshoptimizer sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions
//   node pipeline/build_people.mjs LIB [name ...]
// Then pipeline/photographed_faces.mjs, which gives the new files faces that move, pipeline/people_shade.mjs, and scripts/people-standard.mjs.
import fs from 'node:fs';
import path from 'node:path';
globalThis.window = globalThis.self = globalThis; // FBXLoader asks for a browser, but only to load textures
globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, style: {} }) };
const THREE = await import('three');
const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
const { TGALoader } = await import('three/addons/loaders/TGALoader.js');
const { mergeVertices } = await import('three/addons/utils/BufferGeometryUtils.js');
const { MeshoptSimplifier, MeshoptEncoder } = await import('meshoptimizer');
const { default: sharp } = await import('sharp');
const { Document, NodeIO } = await import('@gltf-transform/core');
const { EXTMeshoptCompression, KHRMeshQuantization, EXTTextureWebP } = await import('@gltf-transform/extensions');
const { reorder, quantize, resample } = await import('@gltf-transform/functions');

const [LIB, ...only] = process.argv.slice(2), OUT = 'public/cinematic/people';
fs.mkdirSync(OUT, { recursive: true });
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

// Everyday clothes for a cool summer evening, nothing with a logo (see COVER).
const adults = (sex, ids) => ids.map((i) => `Adults/${sex}_Adult_${String(i).padStart(2, '0')}`);
const WHO = [...adults('Female', [1, 4, 5, 6, 7, 9, 11, 13, 14, 15, 17]), 'Professions/Business_Female_02',
  ...adults('Male', [2, 3, 4, 6, 7, 8, 11, 12, 13, 14, 20]), 'Professions/Business_Male_04', 'Children/Female_Child_01', 'Children/Male_Child_01'];
const LEVELS = [1, 0.35, 0.13];     // share of the triangles kept
const FPS = 15;
// name in the game: [file, seconds kept]. Walks loop; the others are played to and fro.
const MOVES = { walk1: ['xy/$_walk_neutral'], walk2: ['xy/$_walk_neutral_01'], walk3: ['xy/$_walk_neutral_02'], walk4: ['xy/$_walk_neutral_03'], walk5: ['xy/$_walk_stroll_01'], run1: ['xy/$_run_neutral'],
  idle1: ['static/$_idle_neutral_01', 10], idle2: ['static/$_idle_neutral_03', 10], idle3: ['static/$_idle_breathe_01', 8], idle4: ['static/$_idle_look_around_01', 10],
  talk1: ['static/$_gestic_talk_neutral_01', 12], talk2: ['static/$_gestic_talk_neutral_02', 12], talk3: ['static/$_gestic_talk_relaxed_01', 12],
  listen1: ['static/$_gestic_listen_neutral_01', 10], listen2: ['static/$_gestic_listen_accept_01', 10], phone1: ['static/$_cell_phone_textmessage', 12],
  sit1: ['static/$_sit_chair_idle_neutral_01', 12], sit2: ['static/$_sit_chair_idle_relaxed_01', 12], sit3: ['static/$_sit_chair_idle_look_around', 12] };

const read = (f) => { const b = fs.readFileSync(path.join(LIB, 'Assets', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const fbx = (f) => { const g = new FBXLoader().parse(read(f), ''); g.traverse((o) => { o.name = o.name.replace(/^Bip02/, 'Bip01'); }); g.updateMatrixWorld(true); return g; }; // children are Bip02

// ---------- Skeleton: no bones for the face (see photographed_faces.mjs), and the last joint of a finger follows the one before.
const FACE = /Eye|Jaw|Tongue|Lip|Mouth|Masseter|Caninus|lip$|Cheek|Nose/;
const keeps = (n) => /^Bip01/.test(n) && !FACE.test(n) && !/Finger\d2$|Footsteps|Nub$/.test(n);
const PARENT = (o) => { let p = o.parent; while (p && !keeps(p.name)) p = p.parent; return p; };
const CM = 0.01, m4 = () => new THREE.Matrix4();
/** World matrix of a bone, in metres and without scale. */
function worldOf(bone) {
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  bone.matrixWorld.decompose(p, q, s);
  return m4().compose(p.multiplyScalar(CM), q, new THREE.Vector3(1, 1, 1));
}
function skeletonOf(root) {
  const bones = [];
  root.traverse((o) => { if (keeps(o.name) && !bones.some((b) => b.name === o.name)) bones.push(o); });
  return bones;
}
const local = (bone) => { const p = PARENT(bone); return p ? worldOf(p).invert().multiply(worldOf(bone)) : worldOf(bone); };
const legOf = (bones) => { const at = (n) => new THREE.Vector3().setFromMatrixPosition(local(bones.find((b) => b.name === n))).length(); return at('Bip01_L_Calf') + at('Bip01_L_Foot'); };

// ---------- Atlas: body on the left, face and hair on the right.
const ATLAS = [1536, 1024], SPOT = { body: [0, 0, 1024], head: [1024, 0, 512], opacity: [1024, 512, 512] };
// Labels and prints with a name on them, painted out: [x, y, width, height, and how far away the cloth to cover them with is], in texels.
const COVER = { Female_Adult_17: [[1080, 1138, 80, 46, 0, 60], [1190, 1562, 82, 40, 0, -60]], Female_Child_01: [[1168, 1450, 80, 60, 0, -70], [1764, 1318, 32, 32, 0, 36]],
  Male_Adult_06: [[1222, 1650, 46, 50, -60, 0]], Male_Child_01: [[890, 1094, 270, 322, 0, -700]] };
function cover(px, width, [x0, y0, w, h, dx, dy]) {
  const src = Buffer.from(px), at = (x, y, k) => src[(y * width + x) * 4 + k];
  // How much lighter the cloth is at the edge of the hole than at the edge of the patch, evened out along the edge.
  const gap = (x, y, k, along) => { let s = 0; for (let i = -6; i <= 6; i++) { const X = x + (along ? i : 0), Y = y + (along ? 0 : i); s += at(X, Y, k) - at(X + dx, Y + dy, k); } return s / 13; };
  for (let k = 0; k < 3; k++) {
    const L = [], R = [], T = [], B = [];
    for (let j = 0; j < h; j++) { L.push(gap(x0 - 1, y0 + j, k, false)); R.push(gap(x0 + w, y0 + j, k, false)); }
    for (let i = 0; i < w; i++) { T.push(gap(x0 + i, y0 - 1, k, true)); B.push(gap(x0 + i, y0 + h, k, true)); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const a = 1 / (i + 1), b = 1 / (w - i), c = 1 / (j + 1), d = 1 / (h - j);
      px[((y0 + j) * width + x0 + i) * 4 + k] = Math.max(0, Math.min(255, at(x0 + i + dx, y0 + j + dy, k) + (L[j] * a + R[j] * b + T[i] * c + B[i] * d) / (a + b + c + d)));
    }
  }
}
async function atlas(dir, prefix, kind, scale) {
  const layers = [];
  for (const [part, [x, y, size]] of Object.entries(SPOT)) {
    const f = `${dir}/Textures/${prefix}_${part}_${kind}.tga`;
    if (!fs.existsSync(path.join(LIB, 'Assets', f))) continue;
    const { data, width, height } = new TGALoader().parse(read(f)), px = Buffer.from(data.buffer, data.byteOffset, data.length);
    if (part === 'body' && kind === 'color') for (const spot of COVER[path.basename(dir)] ?? []) cover(px, width, spot);
    if (part === 'opacity') { // the colour goes on under what is clear, or hair gets a dark rim in the distance
      const sum = Buffer.from(px);
      for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) sum[i + k] = (px[i + k] * px[i + 3]) / 255;
      const small = await sharp(sum, { raw: { width, height, channels: 4 } }).resize(64, 64, { kernel: 'cubic', fit: 'fill' }).blur(1).raw().toBuffer();
      const near = await sharp(small, { raw: { width: 64, height: 64, channels: 4 } }).resize(width, height, { fit: 'fill' }).raw().toBuffer();
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 200 && near[i + 3] > 3) for (let k = 0; k < 3; k++) px[i + k] += (Math.min(255, (near[i + k] * 255) / near[i + 3]) - px[i + k]) * (1 - px[i + 3] / 200);
        px[i + 3] = Math.max(3, px[i + 3]); // WebP forgets the colour of what is quite clear
      }
    } else for (let i = 3; i < px.length; i += 4) px[i] = 255;
    const s = size * scale;
    layers.push({ input: await sharp(px, { raw: { width, height, channels: 4 } }).resize(s, s, { kernel: 'lanczos3', fit: 'fill' }).png().toBuffer(), left: x * scale, top: y * scale });
  }
  const flat = kind === 'normal' ? { r: 128, g: 128, b: 255, alpha: 1 } : { r: 90, g: 80, b: 75, alpha: 1 };
  const img = sharp({ create: { width: ATLAS[0] * scale, height: ATLAS[1] * scale, channels: 4, background: flat } }).composite(layers.map((l) => ({ ...l, blend: 'over' })));
  if (kind === 'normal') return sharp(await img.png().toBuffer()).removeAlpha().webp({ quality: 82 }).toBuffer();
  // 'over' would mix hair with the background: put the colours and the alpha of the hair in as they are.
  const raw = await img.raw().toBuffer(), W = ATLAS[0] * scale, hair = layers.find((l) => l.top > 0);
  if (hair) {
    const { data, info } = await sharp(hair.input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let y = 0; y < info.height; y++) data.copy(raw, ((y + hair.top) * W + hair.left) * 4, y * info.width * 4, (y + 1) * info.width * 4);
  }
  const webp = await sharp(raw, { raw: { width: W, height: ATLAS[1] * scale, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toBuffer();
  return Object.assign(webp, { raw });
}

const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization, EXTTextureWebP]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
async function save(doc, file, how) {
  await doc.transform(...how);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(file, doc);
  return Math.round(fs.statSync(file).size / 1024);
}
/** The bones as nodes of a glTF file, at rest. */
function nodesOf(doc, bones) {
  const nodes = new Map(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  for (const b of bones) {
    local(b).decompose(p, q, s);
    const n = doc.createNode(b.name).setTranslation(p.toArray()).setRotation(q.toArray());
    nodes.set(b.name, n);
    const up = PARENT(b);
    if (up) nodes.get(up.name).addChild(n);
  }
  return nodes;
}

async function person(who) {
  const id = who.split('/')[1], dir = `Avatars/${who}`, name = id.toLowerCase().replace('_adult', '');
  const root = fbx(`${dir}/Export/${id}.fbx`), bones = skeletonOf(root), index = new Map(bones.map((b, i) => [b.name, i]));
  let mesh; root.traverse((o) => { if (o.isSkinnedMesh) mesh ??= o; });
  const all = mesh.skeleton.bones, remap = all.map((b) => index.get(keeps(b.name) ? b.name : PARENT(b).name));
  const src = mesh.geometry, n = src.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), ji = new Uint8Array(n * 4), jw = new Float32Array(n * 4);
  const spots = [src.groups.length ? src.groups : [{ start: 0, count: n, materialIndex: 0 }]].flat(), mats = [mesh.material].flat();
  const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(mesh.bindMatrix);
  let outside = 0, tall = 0, low = 1;
  const spotOf = (g) => SPOT[/glass/i.test(mats[g.materialIndex].name) ? '' : mats[g.materialIndex].name.split('_').pop()];
  const kept = []; // corners of triangles to keep; glasses have a texture of their own and are left out
  for (const g of spots) {
    if (!spotOf(g)) { console.log(name, 'without', mats[g.materialIndex].name); continue; }
    const [ox, oy, size] = spotOf(g);
    for (let i = g.start; i < g.start + g.count; i++) {
      kept.push(i);
      v.fromBufferAttribute(src.attributes.position, i).applyMatrix4(mesh.bindMatrix).multiplyScalar(CM).toArray(pos, i * 3);
      tall = Math.max(tall, v.y); low = Math.min(low, v.y);
      v.fromBufferAttribute(src.attributes.normal, i).applyMatrix3(nm).normalize().toArray(nor, i * 3);
      let a = src.attributes.uv.getX(i), b = 1 - src.attributes.uv.getY(i);
      if (a < -0.001 || a > 1.001 || b < -0.001 || b > 1.001) outside++;
      a -= Math.floor(Math.min(a, 0.9999)); b -= Math.floor(Math.min(b, 0.9999));
      uv[i * 2] = (ox + a * size) / ATLAS[0]; uv[i * 2 + 1] = (oy + b * size) / ATLAS[1];
      const sum = new Map();
      for (let k = 0; k < 4; k++) { const w = src.attributes.skinWeight.getComponent(i, k), j = remap[src.attributes.skinIndex.getComponent(i, k)]; if (w > 0.004) sum.set(j, (sum.get(j) || 0) + w); }
      const l = [...sum].sort((x, y) => y[1] - x[1]).slice(0, 4), total = l.reduce((t, x) => t + x[1], 0);
      l.forEach(([j, w], k) => { ji[i * 4 + k] = j; jw[i * 4 + k] = w / total; });
    }
  }
  let geo = new THREE.BufferGeometry();
  for (const [k, a, size] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['skinIndex', ji, 4], ['skinWeight', jw, 4]]) geo.setAttribute(k, new THREE.BufferAttribute(a, size));
  geo.setIndex(kept);
  geo = mergeVertices(geo, 1e-4);

  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene();
  const nodes = nodesOf(doc, bones), skin = doc.createSkin();
  const inverse = new Float32Array(bones.length * 16);
  bones.forEach((b, i) => { skin.addJoint(nodes.get(b.name)); worldOf(b).invert().toArray(inverse, i * 16); });
  skin.setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(inverse).setBuffer(buffer)).setSkeleton(nodes.get('Bip01'));
  scene.addChild(nodes.get('Bip01'));
  doc.createExtension(EXTTextureWebP).setRequired(true);
  const image = (nm2, data) => doc.createTexture(nm2).setMimeType('image/webp').setImage(new Uint8Array(data));
  const colour = await atlas(dir, texturePrefix(dir), 'color', 1);
  const mat = doc.createMaterial('person').setAlphaMode('MASK').setAlphaCutoff(0.5).setRoughnessFactor(0.8).setMetallicFactor(0).setDoubleSided(true)
    .setBaseColorTexture(image('colour', colour)).setNormalTexture(image('normal', await atlas(dir, texturePrefix(dir), 'normal', 0.5)));
  const count = [];
  LEVELS.forEach((share, level) => {
    let idx = new Uint32Array(geo.index.array);
    if (share < 1) {
      const attrs = new Float32Array(geo.attributes.position.count * 5);
      for (let i = 0; i < attrs.length / 5; i++) { attrs.set(geo.attributes.normal.array.subarray(i * 3, i * 3 + 3), i * 5); attrs.set(geo.attributes.uv.array.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
      idx = MeshoptSimplifier.simplifyWithAttributes(idx, geo.attributes.position.array, 3, attrs, 5, level > 1 ? [0.05, 0.05, 0.05, 0.4, 0.4] : [0.15, 0.15, 0.15, 1, 1], null, Math.floor((idx.length * share) / 3) * 3, 0.1, ['Prune'])[0];
    }
    count.push(idx.length / 3);
    const used = new Map(), out = new Uint32Array(idx.length); // each level gets its own, shorter list of vertices
    idx.forEach((i, k) => { let u = used.get(i); if (u === undefined) used.set(i, (u = used.size)); out[k] = u; });
    const part = (key, type, Kind) => {
      const a = geo.attributes[key], s = a.itemSize, arr = new Kind(used.size * s);
      for (const [i, u] of used) for (let k = 0; k < s; k++) arr[u * s + k] = a.array[i * s + k];
      return doc.createAccessor().setType(type).setArray(arr).setBuffer(buffer);
    };
    const prim = doc.createPrimitive().setMaterial(mat).setIndices(doc.createAccessor().setType('SCALAR').setArray(out).setBuffer(buffer))
      .setAttribute('POSITION', part('position', 'VEC3', Float32Array)).setAttribute('NORMAL', part('normal', 'VEC3', Float32Array)).setAttribute('TEXCOORD_0', part('uv', 'VEC2', Float32Array))
      .setAttribute('JOINTS_0', part('skinIndex', 'VEC4', Uint8Array)).setAttribute('WEIGHTS_0', part('skinWeight', 'VEC4', Float32Array));
    scene.addChild(doc.createNode(`level${level}`).setMesh(doc.createMesh(`level${level}`).addPrimitive(prim)).setSkin(skin));
  });
  const kb = await save(doc, `${OUT}/${name}.glb`, [reorder({ encoder: MeshoptEncoder }), quantize({ pattern: /^(NORMAL|TEXCOORD|JOINTS|WEIGHTS)/, quantizeTexcoord: 14, quantizeNormal: 10 })]);
  console.log(name, 'triangles', count.join('/'), 'tall', tall.toFixed(2), 'low', low.toFixed(3), 'bones', bones.length, 'uv outside', outside, kb, 'KB');
  // Average colours, for the simple figure that stands in for this person in the distance, and for dyeing the clothes.
  const sums = { top: [0, 0, 0, 0], legs: [0, 0, 0, 0], skin: [0, 0, 0, 0], hair: [0, 0, 0, 0] }, G = geo.attributes, hem = tall * 0.53;
  for (let i = 0; i < G.position.count; i++) {
    const bone = bones[G.skinIndex.getX(i)].name, y = G.position.getY(i), body = G.uv.getX(i) < 2 / 3;
    const part = body && /Hand|Finger/.test(bone) ? 'skin' : body && /Spine|Clavicle|UpperArm/.test(bone) && y > hem && y < tall * 0.8 ? 'top' : body && /Thigh|Calf/.test(bone) && y < hem - 0.08 && y > 0.25 ? 'legs' : y > tall - 0.05 ? 'hair' : null;
    if (!part) continue;
    const o = (Math.min(ATLAS[1] - 1, Math.floor(G.uv.getY(i) * ATLAS[1])) * ATLAS[0] + Math.min(ATLAS[0] - 1, Math.floor(G.uv.getX(i) * ATLAS[0]))) * 4;
    if (colour.raw[o + 3] < 128) continue;
    for (let k = 0; k < 3; k++) sums[part][k] += colour.raw[o + k];
    sums[part][3]++;
  }
  const hex = ([r, g, b, n]) => '#' + [r, g, b].map((c) => Math.round(c / Math.max(1, n)).toString(16).padStart(2, '0')).join('');
  return { name, ...Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, hex(v)])), sex: /Female/.test(id) ? 'f' : 'm', child: /Child/.test(id), tall: +tall.toFixed(3), leg: +legOf(bones).toFixed(4) };
}
const texturePrefix = (dir) => fs.readdirSync(path.join(LIB, 'Assets', dir, 'Textures')).find((f) => /_body_color\.tga$/.test(f)).replace('_body_color.tga', '');

async function moves() {
  const doc = new Document(), buffer = doc.createBuffer(), info = {};
  let nodes = null;
  for (const sex of ['f', 'm']) for (const [move, [file, keep]] of Object.entries(MOVES)) {
    const root = fbx(`Animations/all_animations_max_motextr_${file.replace('$', sex)}.max.fbx`), clip = root.animations[0], bones = skeletonOf(root);
    if (!nodes) { nodes = nodesOf(doc, bones); doc.createScene().addChild(nodes.get('Bip01')); }
    const mixer = new THREE.AnimationMixer(root); mixer.clipAction(clip).setLoop(THREE.LoopOnce).play().clampWhenFinished = true;
    const seconds = Math.min(keep || 99, clip.duration), frames = keep ? Math.round(seconds * FPS) : Math.round(clip.duration * FPS * 1.4), times = new Float32Array(frames + 1);
    const turn = bones.map(() => new Float32Array((frames + 1) * 4)), hip = new Float32Array((frames + 1) * 3);
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    for (let f = 0; f <= frames; f++) {
      times[f] = (f / frames) * seconds;
      mixer.setTime(Math.min(times[f], clip.duration - 1e-4)); root.updateMatrixWorld(true);
      bones.forEach((b, i) => {
        local(b).decompose(p, q, s);
        const o = turn[i];
        if (f && q.x * o[f * 4 - 4] + q.y * o[f * 4 - 3] + q.z * o[f * 4 - 2] + q.w * o[f * 4 - 1] < 0) q.set(-q.x, -q.y, -q.z, -q.w);
        q.toArray(o, f * 4);
        if (b.name === 'Bip01') p.toArray(hip, f * 3);
      });
    }
    // The game moves people itself: take the way out of the walk, keep the sway.
    const way = keep ? 0 : hip[frames * 3 + 2] - hip[2];
    const z0 = keep ? 0 : hip[2];
    if (!keep) for (let f = 0; f <= frames; f++) hip[f * 3 + 2] -= z0 + (way * f) / frames;
    const anim = doc.createAnimation(`${sex}_${move}`), input = doc.createAccessor().setType('SCALAR').setArray(times).setBuffer(buffer);
    const track = (node, target, type, arr) => {
      const sampler = doc.createAnimationSampler().setInput(input).setOutput(doc.createAccessor().setType(type).setArray(arr).setBuffer(buffer)).setInterpolation('LINEAR');
      anim.addSampler(sampler).addChannel(doc.createAnimationChannel().setTargetNode(node).setTargetPath(target).setSampler(sampler));
    };
    bones.forEach((b, i) => track(nodes.get(b.name), 'rotation', 'VEC4', turn[i]));
    track(nodes.get('Bip01'), 'translation', 'VEC3', hip);
    info[`${sex}_${move}`] = { seconds: +seconds.toFixed(3), way: +way.toFixed(3), leg: +legOf(bones).toFixed(4), loop: !keep };
    console.log(sex, move, 'frames', frames, 'way', way.toFixed(2), 'hip', hip[1].toFixed(3), 'bones', bones.length);
  }
  console.log('moves', await save(doc, `${OUT}/moves.glb`, [resample(), quantize()]), 'KB');
  return info;
}

const file = `${OUT}/people.json`, old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { people: [], moves: {} };
if (!only.length || only.includes('moves')) old.moves = await moves();
for (const who of WHO) {
  const name = who.split('/')[1].toLowerCase().replace('_adult', '');
  if (only.length && !only.includes(name)) continue;
  const p = await person(who), at = old.people.findIndex((o) => o.name === name);
  if (at < 0) old.people.push(p); else Object.assign(old.people[at], p);
  fs.writeFileSync(file, JSON.stringify(old, null, 1) + '\n');
}
fs.writeFileSync(file, JSON.stringify(old, null, 1) + '\n');
