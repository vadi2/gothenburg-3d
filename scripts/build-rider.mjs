// Makes public/cinematic/rider.glb: a photographed person from Microsoft Rocketbox (MIT, © 2020 Microsoft) for src/bike/photo-rider.js.
//   git clone --depth 1 --filter=blob:none --no-checkout https://github.com/microsoft/Microsoft-Rocketbox <dir>
//   git -C <dir> checkout HEAD -- Assets/Avatars/Adults/Female_Adult_05
//   npm i --no-save sharp @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
//   node scripts/build-rider.mjs <dir>
// The shoes stay behind: nobody cycles in these heels. photo-rider.js puts trainers on.
// Its 81 bones become the few that rider.js moves. The fingers are closed for good, as round a handlebar grip; a second shape puts two on the brake.
// Metres; forward +z, up +y, left +x, origin between the hips, as in rider-body.js.
import { readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import sharp from 'sharp';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, reorder, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const NAME = 'Female_Adult_05', ID = 'f005', OUT = 'public/cinematic/rider.glb';
const dir = `${process.argv[2]}/Assets/Avatars/Adults/${NAME}`;
const LEAN = 0.14;                       // rad: this person stands with the shoulders behind the hips, a cyclist does not
const WAIST = 0.2;                       // rider-body.js
const CURL = [1.15, 1.35, 0.75];         // rad: bend of the three joints of each finger
// The bar in the hand, as onGrip() in photo-rider.js lays it: m from its middle to the bones, and on to the wrist; rad across the palm. thumb: m from there to each joint.
const GRIP = { over: 0.031, along: 0.074, skew: 0.45, thumb: [0.03, 0.028, 0.025] }, THUMB_TIP = 0.026;
// The brake lever before that grip, as in electric-bike.js, in the space of the grip: [along the bar, out, up]. And how thick lever and finger are.
const PULL = 0.1, PIVOT = [0.083, 0.024]; // rad the lever is pulled, and about which point [along, out]: brakeLever() there
const LEVER = [[0.065, 0.043, -0.012], [0.02, 0.051, -0.018], [-0.03, 0.049, -0.022]].map(([z, x, y]) => [PIVOT[0] + (z - PIVOT[0]) * Math.cos(PULL) - (x - PIVOT[1]) * Math.sin(PULL), PIVOT[1] + (x - PIVOT[1]) * Math.cos(PULL) + (z - PIVOT[0]) * Math.sin(PULL), y]);
const PALM = [-0.62, -0.78], REACH = 0.0135;
const JACKET = [158, 120, 62], HAIR = [1.75, 1.3, 1.05]; // our mustard; black hair a little browner

// --- The person as delivered -----------------------------------------------------------------------------------
globalThis.window = globalThis.self = globalThis;
globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, style: {} }) }; // the loader asks for pictures
const fbx = readFileSync(`${dir}/Export/${NAME}.fbx`);
const person = new FBXLoader().parse(fbx.buffer.slice(fbx.byteOffset, fbx.byteOffset + fbx.byteLength), '');
person.scale.multiplyScalar(0.01);
person.updateMatrixWorld(true);
let mesh; const bone = {};
person.traverse((o) => { if (o.isSkinnedMesh) mesh = o; if (o.isBone) bone[o.name.replace('Bip01_', '')] = o; });
const V = (...a) => new THREE.Vector3(...a), at = (name) => bone[name].getWorldPosition(V());
const hips = at('L_Thigh').add(at('R_Thigh')).multiplyScalar(0.5);
const joint = (name) => at(name).sub(hips);

// --- Joints: where each bone rests, and how it is turned there ---------------------------------------------------
const DOWN = V(0, -1, 0), I = V(1, 1, 1), joints = {}, size = {};
const rest = (name, p, q = new THREE.Quaternion()) => { joints[name] = new THREE.Matrix4().compose(p, q, I); };
rest('pelvis', V());
rest('chest', V(0, WAIST, -0.004), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -LEAN));
rest('head', joint('Head'));
const inChest = (p) => p.applyMatrix4(joints.chest.clone().invert()).toArray().map((v) => +v.toFixed(4));
size.head = inChest(joint('Head'));
const hand = {};
for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
  const part = (name, from, to) => { const a = joint(`${S}_${from}`), b = joint(`${S}_${to}`); rest(name + S, a, new THREE.Quaternion().setFromUnitVectors(DOWN, b.clone().sub(a).normalize())); return +a.distanceTo(b).toFixed(4); };
  size.upper = part('upper', 'UpperArm', 'Forearm'); size.fore = part('fore', 'Forearm', 'Hand');
  size.thigh = part('thigh', 'Thigh', 'Calf'); size.shin = part('shin', 'Calf', 'Foot');
  rest(`foot${S}`, joint(`${S}_Foot`));
  if (s > 0) { size.shoulder = inChest(joint('L_UpperArm')); size.hip = joint('L_Thigh').toArray().map((v) => +v.toFixed(4)); }
  // The hand: x along the fingers, y from the little finger to the index, z out of the palm (left) or the back (right).
  const w = joint(`${S}_Hand`), x = joint(`${S}_Finger2`).sub(w).normalize(), y = joint(`${S}_Finger1`).sub(joint(`${S}_Finger4`));
  y.addScaledVector(x, -y.dot(x)).normalize();
  const z = V().crossVectors(x, y);
  joints[`hand${S}`] = new THREE.Matrix4().makeBasis(x, y, z).setPosition(w);
  hand[S] = { y, palm: z.clone().multiplyScalar(s) };
}
size.ankle = +(joint('L_Foot').y + hips.y).toFixed(4);

// Close the fingers towards the palm; the thumb goes round the other side.
const turn = (b, axis, angle) => {
  const parent = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), q = b.getWorldQuaternion(new THREE.Quaternion());
  b.quaternion.copy(parent.multiply(new THREE.Quaternion().setFromAxisAngle(axis, angle)).multiply(q)); b.updateMatrixWorld(true);
};
const open = Object.fromEntries(Object.entries(bone).map(([name, b]) => [name, b.quaternion.clone()])); // before the fingers close
for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
  const { y } = hand[S];
  for (const f of [1, 2, 3, 4]) CURL.forEach((a, i) => turn(bone[`${S}_Finger${f}${i || ''}`], y, -a * s));
  // The thumb closes round the other side of the bar: each joint turns about it until the next one rests on it.
  const w = joint(`${S}_Hand`), x = joint(`${S}_Finger2`).sub(w).normalize(), { palm } = hand[S];
  const bar = x.clone().multiplyScalar(Math.sin(GRIP.skew)).addScaledVector(y, Math.cos(GRIP.skew)).normalize(), middle = w.clone().addScaledVector(x, GRIP.along).addScaledVector(palm, GRIP.over);
  const off = (p) => { const d = p.clone().sub(middle); return d.addScaledVector(bar, -d.dot(bar)).length(); };
  const round = (p) => { const d = p.clone().sub(middle); return Math.atan2(d.dot(palm), -d.dot(x)); }; // 0 towards the wrist, a quarter turn below the bar, half a turn towards the fingers
  ['Finger0', 'Finger01', 'Finger02'].forEach((f, i, all) => {
    const from = joint(`${S}_${f}`), tip = () => (i < 2 ? joint(`${S}_${all[i + 1]}`) : from.clone().sub(joint(`${S}_Finger01`)).setLength(THUMB_TIP).add(from)), end = V();
    if (i === 1) { // straight across, clear of the shifter and the buttons beside the hand
      const way = tip().sub(from).normalize(), across = way.clone().addScaledVector(bar, -0.1 - way.dot(bar)).normalize();
      turn(bone[`${S}_${f}`], V().crossVectors(way, across).normalize(), way.angleTo(across));
    }
    const to = tip();
    let best = 0, least = Infinity;
    for (let a = -1.6; a <= 1.6; a += 0.01) {
      end.copy(to).sub(from).applyAxisAngle(bar, a * s).add(from);
      const miss = Math.abs(off(end) - GRIP.thumb[i]) + (round(end) > round(from) ? 0 : 1);
      if (miss < least) { least = miss; best = a; }
    }
    turn(bone[`${S}_${f}`], bar, best * s);
  });
}
mesh.skeleton.update();

// --- Which of our bones moves what -------------------------------------------------------------------------------
const ORDER = Object.keys(joints);
const FOLLOWS = { Bip01: { pelvis: 1 }, Pelvis: { pelvis: 1 }, Spine: { pelvis: 0.6, chest: 0.4 }, Spine1: { pelvis: 0.15, chest: 0.85 }, Spine2: { chest: 1 }, Neck: { chest: 0.5, head: 0.5 } };
const follows = (name) => {
  const [, S, part] = name.match(/^([LR])_(\w+)$/) ?? [];
  if (!S) return FOLLOWS[name] ?? { head: 1 };
  if (part === 'Clavicle') return { chest: 1 };
  const to = { UpperArm: 'upper', Forearm: 'fore', Thigh: 'thigh', Calf: 'shin', Foot: 'foot', Toe0: 'foot' }[part] ?? 'hand';
  return { [to + S]: 1 };
};
const maps = mesh.skeleton.bones.map((b) => follows(b.name.replace('Bip01_', '')));
const lid = mesh.skeleton.bones.map((b) => /EyeBlinkTop/.test(b.name));

const g = mesh.geometry, n = g.attributes.position.count, p = V(), q = V();
const position = new Float32Array(n * 3), brake = new Float32Array(n * 3), brakeNormal = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), blink = new Float32Array(n * 3), index = new Uint8Array(n * 4), weight = new Float32Array(n * 4);
const posed = (v, i) => { mesh.applyBoneTransform(i, v); return v.applyMatrix4(mesh.matrixWorld).sub(hips); };
const mostly = (i) => ORDER[index[i * 4]];
for (let i = 0; i < n; i++) {
  q.fromBufferAttribute(g.attributes.position, i).addScaledVector(V().fromBufferAttribute(g.attributes.normal, i), 0.01);
  posed(p.fromBufferAttribute(g.attributes.position, i), i); posed(q, i);
  p.toArray(position, i * 3); q.sub(p).normalize().toArray(normal, i * 3);
  uv[i * 2] = g.attributes.uv.getX(i); uv[i * 2 + 1] = 1 - g.attributes.uv.getY(i);
  const sum = {}; let shut = 0;
  for (let k = 0; k < 4; k++) {
    const w = g.attributes.skinWeight.getComponent(i, k), b = g.attributes.skinIndex.getComponent(i, k);
    if (!w) continue;
    if (lid[b]) shut += w;
    for (const [to, share] of Object.entries(maps[b])) sum[to] = (sum[to] ?? 0) + w * share;
  }
  blink.set([0, -0.0105 * shut, 0.0012 * shut], i * 3);
  const best = Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 4), all = best.reduce((t, [, w]) => t + w, 0);
  best.forEach(([to, w], k) => { index[i * 4 + k] = ORDER.indexOf(to); weight[i * 4 + k] = w / all; });
}

// Braking: index and middle finger of the left hand let go of the grip and hook over the lever. The kept shape is how far each point moves.
{
  const { y, palm } = hand.L, w = joint('L_Hand'), x = joint('L_Finger2').sub(w).normalize(), bar = x.clone().multiplyScalar(Math.sin(GRIP.skew)).addScaledVector(y, Math.cos(GRIP.skew)).normalize();
  const middle = w.clone().addScaledVector(x, GRIP.along).addScaledVector(palm, GRIP.over), out = x.clone().addScaledVector(bar, -x.dot(bar)).normalize(), k = Math.hypot(...PALM), px = PALM[0] / k, py = PALM[1] / k;
  const right = out.clone().multiplyScalar(-py).addScaledVector(palm, px), up = out.clone().multiplyScalar(px).addScaledVector(palm, py);
  const flat = (p) => { const d = p.clone().sub(middle); return [d.dot(bar), d.dot(right), d.dot(up)]; }; // in the space of the grip
  const lever = (z) => { const i = z > LEVER[1][0] ? 0 : 1, [a, b] = [LEVER[i], LEVER[i + 1]], t = Math.min(1.2, Math.max(0, (z - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  /** Distance of a point from the line a-b, across the bar. */
  const gap = ([x0, y0], [ax, ay], [bx, by]) => { const t = Math.min(1, Math.max(0, ((x0 - ax) * (bx - ax) + (y0 - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x0 - ax - t * (bx - ax), y0 - ay - t * (by - ay)); };
  for (const f of ['1', '2']) {
    const names = ['', '1', '2'].map((i) => `L_Finger${f}${i}`), set = (angles) => names.forEach((name, i) => { bone[name].quaternion.copy(open[name]); bone[name].updateMatrixWorld(true); turn(bone[name], y, -angles[i]); });
    let best = null, least = Infinity;
    for (let a = -0.55; a <= 1.2; a += 0.05) for (let b = 0; b <= 1.6; b += 0.05) {
      const c = 0.6 * b; // the last joint follows the one before it
      set([a, b, c]);
      const p = names.map((name) => flat(joint(name))), at = lever(p[2][0]), last = p[2].slice(1);
      const way = bone[names[2]].getWorldQuaternion(new THREE.Quaternion()); // the tip goes on along the last bone
      const along = V(1, 0, 0).applyQuaternion(way), t = flat(joint(names[2]).addScaledVector(along, 0.021)), [, x1, y1] = t;
      const pad = gap(at, last, [x1, y1]), before = Math.min(gap(at, p[1].slice(1), last), gap(at, p[0].slice(1), p[1].slice(1))), free = Math.min(...p.map((q) => Math.hypot(q[1], q[2])));
      // The pad lies on the lever, the tip beyond and below it; nothing passes through lever or grip.
      const miss = 3 * Math.abs(pad - REACH) + 6 * Math.max(0, REACH - before) + 6 * Math.max(0, 0.024 - free) + Math.max(0, y1 - at[1] + 0.004) + Math.max(0, at[0] + 0.006 - x1) + 0.0005 * (a + b);
      if (miss < least) { least = miss; best = { p, angles: [a, b, c], pad, before, free, tip: t, lever: at }; }
    }
    set(best.angles);
    console.log(`finger ${f} on the lever`, JSON.stringify(best, (_, v) => (typeof v === 'number' ? +v.toFixed(4) : v)));
  }
  mesh.skeleton.update();
  for (let i = 0; i < n; i++) {
    if (ORDER[index[i * 4]] !== 'handL') continue;
    q.fromBufferAttribute(g.attributes.position, i).addScaledVector(V().fromBufferAttribute(g.attributes.normal, i), 0.01);
    posed(p.fromBufferAttribute(g.attributes.position, i), i); posed(q, i); q.sub(p).normalize();
    p.toArray(brake, i * 3); q.toArray(brakeNormal, i * 3);
    for (let c = 0; c < 3; c++) { brake[i * 3 + c] -= position[i * 3 + c]; brakeNormal[i * 3 + c] -= normal[i * 3 + c]; }
  }
}

// Hair and scalp keep inside the helmet: above its edge everything moves in towards the middle of the head.
const inside = (v, y, c) => { const k = 0.1 * Math.min(1, Math.max(0, (v.y - y) / 0.03)); v.x -= (v.x - c.x) * k; v.z -= (v.z - c.z) * k; v.y -= Math.max(0, v.y - y - 0.03) * k; };
{ const skull = joint('Head').add(V(0, 0, 0.015)); for (let i = 0; i < n; i++) if (index[i * 4] === ORDER.indexOf('head')) { p.fromArray(position, i * 3); inside(p, skull.y + 0.125, skull); p.toArray(position, i * 3); } }

// Where the straps of the backpack run over the jacket, in the space of the chest bone: from behind over the shoulder,
// down the chest and back under the arm. Each point: place and the direction away from the cloth. And where the back is.
{
  const back = joints.chest.clone().invert(), tris = [], ray = new THREE.Ray(), hit = V();
  for (let t = 0; t < n; t += 3) if ([0, 1, 2].every((k) => /chest|pelvis/.test(mostly(t + k)))) tris.push([0, 1, 2].map((k) => V().fromArray(position, (t + k) * 3).applyMatrix4(back)));
  /** The outermost place of the jacket from a point inside it. */
  const reach = (from, to) => {
    let far = 0, best = null; ray.origin.copy(from); ray.direction.copy(to).normalize();
    for (const [u, v, w] of tris) if (ray.intersectTriangle(u, v, w, false, hit) && hit.distanceTo(from) > far) { far = hit.distanceTo(from); best = hit.clone(); }
    return best;
  };
  const spread = (from, to, count) => Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));
  size.straps = {};
  for (const [s, S] of [[1, 'L'], [-1, 'R']]) {
    const rays = [
      ...spread(2.75, 0.3, 14).map((a, i) => [V(s * (0.075 + 0.0007 * i), 0.2, -0.01), V(0, Math.sin(a), Math.cos(a))]), // over the shoulder
      ...spread(0.19, 0.0, 9).map((y, i) => [V(s * (0.085 + 0.003 * i), y, -0.01), V(0, 0, 1)]),                    // down the chest
      ...spread(0.8, 2.2, 9).map((a, i) => [V(0, -0.02 - 0.004 * i, 0), V(s * Math.sin(a), 0, Math.cos(a))]),        // round the side
    ];
    let path = rays.map(([from, to]) => reach(from, to)).filter(Boolean);
    for (let k = 0; k < 2; k++) path = path.map((v, i) => (i && i < path.length - 1 ? v.clone().multiplyScalar(2).add(path[i - 1]).add(path[i + 1]).multiplyScalar(0.25) : v));
    size.straps[S] = path.map((v, i) => {
      const along = path[Math.min(path.length - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize(), out = v.clone().sub(V(s * 0.06, Math.min(v.y, 0.17), -0.01));
      out.addScaledVector(along, -out.dot(along)).normalize();
      return [...v.toArray(), ...out.toArray()].map((x) => +x.toFixed(4));
    });
  }
  size.back = +Math.min(...[0.02, 0.08, 0.14, 0.2].map((y) => reach(V(0, y, 0), V(0, 0, -1)).z)).toFixed(4);
}

// --- Pictures ----------------------------------------------------------------------------------------------------
/** Uncompressed TGA, 24 or 32 bits, rows from the bottom. */
function tga(file) {
  const b = readFileSync(`${dir}/Textures/${ID}_${file}.tga`), w = b.readUInt16LE(12), h = b.readUInt16LE(14), c = b[16] / 8, from = 18 + b[0], up = b[17] & 32;
  if (b[2] !== 2) throw new Error(`${file}: compressed TGA`);
  const data = Buffer.alloc(w * h * c);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = from + ((up ? y : h - 1 - y) * w + x) * c, o = (y * w + x) * c;
    data[o] = b[i + 2]; data[o + 1] = b[i + 1]; data[o + 2] = b[i]; if (c === 4) data[o + 3] = b[i + 3];
  }
  return { data, w, h, c };
}
const webp = ({ data, w, h, c }, px, quality = 82) => sharp(data, { raw: { width: w, height: h, channels: c } }).resize(px, px).webp({ quality, alphaQuality: 90 }).toBuffer();
/** Where in the picture the triangles lie that a test picks. */
function covered({ w, h }, test) {
  const mask = new Uint8Array(w * h);
  for (let t = 0; t < n; t += 3) {
    if (!test(t)) continue;
    const [a, b, c] = [0, 1, 2].map((k) => [uv[(t + k) * 2] * w, uv[(t + k) * 2 + 1] * h]), xs = [a[0], b[0], c[0]], ys = [a[1], b[1], c[1]], pad = 6;
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (!area) continue;
    const long = Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys), slack = (pad * long) / Math.abs(area);
    for (let y = Math.max(0, Math.floor(Math.min(...ys) - pad)); y < Math.min(h, Math.max(...ys) + pad); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs) - pad)); x < Math.min(w, Math.max(...xs) + pad); x++) {
      const u = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area, v = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
      if (u > -slack && v > -slack && 1 - u - v > -slack) mask[y * w + x] = 1;
    }
  }
  return mask;
}
const groupOf = (t) => mesh.material[g.groups.find((r) => t >= r.start && t < r.start + r.count).materialIndex].name.replace(`${ID}_`, '');

const body = tga('body_color');
{
  const cloth = covered(body, (t) => groupOf(t) === 'body' && (/pelvis|chest|upper|fore|thigh/.test(mostly(t))
    || [0, 1, 2].every((k) => uv[(t + k) * 2 + 1] > 0.27 && uv[(t + k) * 2 + 1] < 0.53))); // the cuffs move with the hands
  const pink = (o) => body.data[o] - body.data[o + 2] > 22 && body.data[o] > 60;
  let sum = 0, count = 0;
  const lum = (o) => 0.3 * body.data[o] + 0.59 * body.data[o + 1] + 0.11 * body.data[o + 2];
  const isJacket = new Uint8Array(cloth.length);
  // Its trousers and belt are further down the picture, left and right of it.
  for (let i = 0; i < cloth.length; i++) { const x = (i % body.w) / body.w, y = Math.floor(i / body.w) / body.h; if (cloth[i] && !(y > 0.53 && (x < 0.3 || x > 0.7)) && pink(i * 3)) { isJacket[i] = 1; sum += lum(i * 3); count++; } }
  const mean = sum / count;
  for (let i = 0; i < cloth.length; i++) if (isJacket[i]) { const l = Math.min(1.35, (lum(i * 3) / mean) ** 1.15); for (let k = 0; k < 3; k++) body.data[i * 3 + k] = Math.min(255, JACKET[k] * l); }
}
const brown = (t, face) => { // hair is the only thing this dark and this grey outside the face
  for (let i = 0; i < t.w * t.h; i++) {
    const o = i * t.c, x = (i % t.w) / t.w, y = Math.floor(i / t.w) / t.h, l = Math.max(t.data[o], t.data[o + 1], t.data[o + 2]);
    if (face && (y > 0.58 || Math.hypot((x - 0.5) / 0.16, (y - 0.3) / 0.13) < 1)) continue;
    const k = Math.min(1, Math.max(0, (110 - l) / 40)); for (let c = 0; c < 3; c++) t.data[o + c] = Math.min(255, t.data[o + c] * (1 + (HAIR[c] - 1) * k));
  }
  return t;
};
const headColour = brown(tga('head_color'), true), cards = brown(tga('opacity_color'), false);
/** glTF keeps roughness in green and metalness in blue. */
const rough = (file, lo, hi) => { const t = tga(file); for (let i = 0; i < t.w * t.h; i++) { const o = i * t.c, s = t.data[o] / 255; t.data[o] = 255; t.data[o + 1] = 255 * Math.max(lo, hi - s * 0.9); t.data[o + 2] = 0; } return t; };

// --- glTF ----------------------------------------------------------------------------------------------------------
await MeshoptEncoder.ready;
const doc = new Document(), buffer = doc.createBuffer(), out = doc.createScene();
doc.createExtension(EXTTextureWebP).setRequired(true);
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const picture = async (name, t, px, quality) => doc.createTexture(name).setMimeType('image/webp').setImage(await webp(t, px, quality));
const shoe = (t) => [0, 1, 2].every((k) => /foot/.test(mostly(t + k))); // with the bare ankles
const materials = {
  body: doc.createMaterial('rider-clothes').setBaseColorTexture(await picture('clothes', body, 2048, 80)).setNormalTexture(await picture('clothes-normal', tga('body_normal'), 1024, 85)).setMetallicRoughnessTexture(await picture('clothes-rough', rough('body_specular', 0.5, 0.98), 512)).setMetallicFactor(0),
  head: doc.createMaterial('rider-head').setBaseColorTexture(await picture('head', headColour, 1024, 86)).setNormalTexture(await picture('head-normal', tga('head_normal'), 1024, 85)).setMetallicRoughnessTexture(await picture('head-rough', rough('head_specular', 0.38, 0.8), 512)).setMetallicFactor(0),
  opacity: doc.createMaterial('rider-hair').setBaseColorTexture(await picture('hair', cards, 1024, 84)).setMetallicFactor(0).setRoughnessFactor(0.6).setAlphaMode('MASK').setAlphaCutoff(0.4).setDoubleSided(true),
};
const model = doc.createMesh('rider').setExtras({ targetNames: ['blink', 'brake'] });
for (const [name, material] of Object.entries(materials)) {
  const tris = []; for (let t = 0; t < n; t += 3) if (groupOf(t) === name && !shoe(t)) tris.push(t);
  const pick = (src, k) => { const a = new src.constructor(tris.length * 3 * k); tris.forEach((t, i) => a.set(src.subarray(t * k, (t + 3) * k), i * 3 * k)); return a; };
  const acc = (type, src, k) => doc.createAccessor().setType(type).setArray(pick(src, k)).setBuffer(buffer);
  model.addPrimitive(doc.createPrimitive().setMaterial(material).setAttribute('POSITION', acc('VEC3', position, 3)).setAttribute('NORMAL', acc('VEC3', normal, 3)).setAttribute('TEXCOORD_0', acc('VEC2', uv, 2))
    .setAttribute('JOINTS_0', acc('VEC4', index, 4)).setAttribute('WEIGHTS_0', acc('VEC4', weight, 4)).addTarget(doc.createPrimitiveTarget('blink').setAttribute('POSITION', acc('VEC3', blink, 3)).setAttribute('NORMAL', acc('VEC3', new Float32Array(n * 3), 3)))
    .addTarget(doc.createPrimitiveTarget('brake').setAttribute('POSITION', acc('VEC3', brake, 3)).setAttribute('NORMAL', acc('VEC3', brakeNormal, 3))));
}
const skin = doc.createSkin('rider'), inverse = new Float32Array(ORDER.length * 16);
ORDER.forEach((name, i) => { joints[name].clone().invert().toArray(inverse, i * 16); const node = doc.createNode(name).setMatrix(joints[name].toArray()); out.addChild(node); skin.addJoint(node); });
skin.setInverseBindMatrices(doc.createAccessor().setType('MAT4').setArray(inverse).setBuffer(buffer));
out.addChild(doc.createNode('rider').setMesh(model).setSkin(skin).setExtras(size));
await doc.transform(weld(), dedup(), reorder({ encoder: MeshoptEncoder }));
const io = new NodeIO().registerExtensions([EXTTextureWebP, EXTMeshoptCompression]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const glb = await io.writeBinary(doc);
writeFileSync(OUT, glb);
console.log(OUT, `${Math.round(glb.length / 1024)} KB`, `${n / 3} triangles`, model.listPrimitives().map((q) => q.getAttribute('POSITION').getCount()).join('+'), 'vertices', JSON.stringify(size));
for (const t of doc.getRoot().listTextures()) console.log(' ', t.getName(), Math.round(t.getImage().length / 1024), 'KB');
