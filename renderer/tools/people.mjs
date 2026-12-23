// Dresses the city with people: poses characters of the Microsoft Rocketbox library (MIT licence) and writes them as plain meshes.
//   node renderer/tools/people.mjs <folder with the library's Assets> [renderer/assets/people]
// Which files it needs is in PEOPLE and CLIPS; tools/fetch-people.sh fetches just those. tools/people-textures.py does the pictures.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PARTS, WINTER, dress, tailor } from './winter.mjs';

const [from, to = 'renderer/assets/people'] = process.argv.slice(2);
// Name in the library, code of its textures, women's or men's clips, holds an umbrella.
export const PEOPLE = [
  ['Adults/Female_Adult_04', 'f', 0], ['Adults/Female_Adult_07', 'f', 1], ['Adults/Female_Adult_09', 'f', 1], ['Adults/Female_Adult_11', 'f', 0], ['Adults/Female_Adult_15', 'f', 0],
  ['Professions/Business_Female_01', 'f', 1], ['Professions/Business_Female_02', 'f', 0], ['Adults/Male_Adult_03', 'm', 1], ['Adults/Male_Adult_04', 'm', 0], ['Adults/Male_Adult_07', 'm', 0],
  ['Adults/Male_Adult_10', 'm', 0], ['Adults/Male_Adult_12', 'm', 0], ['Adults/Male_Adult_18', 'm', 0], ['Professions/Business_Male_03', 'm', 1],
];
export const CLIPS = {
  f: { walk: ['f_walk_neutral_01', 'f_walk_neutral_03', 'f_walk_self-assured', 'f_walk_stroll_01', 'f_walk_fast_01'], stand: ['f_idle_neutral_03', 'f_idle_waiting_01', 'f_gestic_talk_relaxed_01', 'f_gestic_listen_relaxed_01', 'f_cell_phone_textmessage'] },
  m: { walk: ['m_walk_neutral_01', 'm_walk_neutral_03', 'm_walk_slow_01', 'm_walk_cool_01', 'm_walk_fast_01'], stand: ['m_idle_neutral_03', 'm_idle_neutral_05', 'm_gestic_talk_relaxed_01', 'm_gestic_listen_relaxed_01', 'm_cell_phone_textmessage'] },
};
if (!from) { console.error('usage: people.mjs <Assets folder> [out]'); process.exit(1); }

globalThis.window ??= globalThis; globalThis.document ??= { createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) };
console.warn = () => {}; // the loader misses the pictures, which are not needed here
const T = await import('three'), { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
const load = (f) => { const b = readFileSync(resolve(from, f)); return new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''); };
const clips = new Map(), clip = (name) => {
  if (!clips.has(name)) clips.set(name, load(`Animations/all_animations_max_motextr_${/walk/.test(name) ? 'xy' : 'static'}/${name}.max.fbx`).animations[0]);
  return clips.get(name);
};

const PHASES = 16, bin = [], list = []; let at = 0;
const put = (a) => { const o = at; bin.push(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); at += a.byteLength; return o; };
/** Turns a bone so that the line from it to `tip` points to `goal` (world space). */
function aim(bone, tip, goal) {
  const a = bone.getWorldPosition(new T.Vector3()), b = tip.getWorldPosition(new T.Vector3()).sub(a).normalize(), c = goal.clone().sub(a).normalize();
  const world = new T.Quaternion().setFromUnitVectors(b, c).multiply(bone.getWorldQuaternion(new T.Quaternion()));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world)); bone.updateMatrixWorld(true);
}
PEOPLE.forEach(([path, kind, umbrella], n) => {
  const name = path.split('/')[1], root = load(`Avatars/${path}/Export/${name}.fbx`); let mesh; root.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
  const g = mesh.geometry, count = g.attributes.position.count, bone = (b) => root.getObjectByName(`Bip01_${b}`);
  // Which picture a corner uses: 0 body, 1 head, 2 what is partly see-through (hair, lashes).
  const names = [mesh.material].flat().map((m) => m.name), part = new Uint8Array(count);
  for (const s of g.groups) part.fill(/opacity/.test(names[s.materialIndex]) ? 2 : /head/.test(names[s.materialIndex]) ? 1 : 0, s.start, s.start + s.count);
  // Corners that are the same are kept once.
  const seen = new Map(), first = [], index = new Uint32Array(count), key = (i) => ['position', 'normal', 'uv'].map((k) => { const a = g.attributes[k]; let s = part[i] + ''; for (let c = 0; c < a.itemSize; c++) s += ',' + a.getComponent(i, c).toFixed(4); return s; }).join();
  for (let i = 0; i < count; i++) { const k = key(i); let v = seen.get(k); if (v === undefined) { v = first.length; seen.set(k, v); first.push(i); } index[i] = v; }
  const parts = new Uint8Array(count / 3); for (let t = 0; t < parts.length; t++) parts[t] = part[t * 3];
  // Winter clothes (winter.mjs): how much a corner follows certain bones decides what they cover.
  const bones = mesh.skeleton.bones.map((b) => b.name), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, known = new Map();
  const share = (v, re) => { let a = known.get(re.source); if (!a) known.set(re.source, a = first.map((i) => { let w = 0; for (let k = 0; k < 4; k++) if (re.test(bones[si.getComponent(i, k)])) w += sw.getComponent(i, k); return w; })); return a[v]; };
  const mixer = new T.AnimationMixer(root), bare = Uint8Array.from(parts);
  const make = (wear, umbrella, settle) => { // the same person in winter clothes, or (wear undefined) as they sit in a café
  const parts = Uint8Array.from(bare), plan = tailor(wear, first.length, index, parts, share, (v) => new T.Vector3().fromBufferAttribute(g.attributes.position, first[v]).toArray(), (v) => [g.attributes.uv.getX(first[v]), g.attributes.uv.getY(first[v])]);
  plan.head = first.map((i) => part[i] === 1);   // the skull; hair under a hat is left out
  if (wear?.hat) { const top = Math.max(...first.map((i) => part[i] === 1 ? g.attributes.position.getY(i) : -1e9)); for (let t = 0; t < parts.length; t++) if (parts[t] === 2 && [0, 1, 2].every((c) => g.attributes.position.getY(first[index[t * 3 + c]]) > top - 10)) plan.drop.add(t); }
  // Gloves: the hands' own skin, a little thicker, in cloth or leather.
  const hand = (v) => part[first[v]] ? 0 : share(v, /Hand|Finger/), gloved = first.map((_, v) => wear ? hand(v) : 0);
  for (let t = 0; t < parts.length; t++) if (!parts[t] && [0, 1, 2].every((c) => gloved[index[t * 3 + c]] > 0.5)) parts[t] = PARTS.glove;
  const person = { name, code: names[0].split('_')[0], umbrella, poses: [] }; let sewn = 0;
  const walk = CLIPS[kind].walk[n % 5], stand = CLIPS[kind].stand;
  const poses = [['walk', walk, 0.1], ['walk', walk, 0.4], ['walk', CLIPS[kind].walk[(n + 2) % 5], 0.75], umbrella ? ['stand', stand[n % 2], 0.4] : ['stand', stand[(n * 3 + 1) % 5], 0.45]];
  // A whole step cycle as well, for films: PHASES moments of the walk, on the spot but for the small ways the body runs ahead of its average.
  const cycle = clip(walk), hipsAt = (t) => { mixer.stopAllAction(); mixer.clipAction(cycle).reset().play(); mixer.setTime(Math.min(t, cycle.duration - 1e-4)); return root.getObjectByName('Bip01').position.clone(); };
  { const a = hipsAt(0); hipsAt.x0 = a.x; hipsAt.z0 = a.z; const b = hipsAt(cycle.duration); person.cycle = { seconds: cycle.duration, metres: a.distanceTo(b) / 100 }; }
  if (settle) poses.splice(0, 4, ['stand', stand[2], (n % 5) / 5], ['stand', stand[3], (n % 4) / 4]); else for (let k = 0; k < PHASES; k++) poses.push(['cycle', walk, k / PHASES]);
  poses.push(['sit', CLIPS[kind].stand[0], 0.3]); // on a seat 44 cm high, hands in the lap
  for (const [what, name2, when] of poses) {
    mixer.stopAllAction(); const c = clip(name2); mixer.clipAction(c).reset().play(); mixer.setTime(c.duration * when);
    const hips = root.getObjectByName('Bip01'), ran = what === 'cycle' ? Math.hypot(hips.position.x - hipsAt.x0, hips.position.z - hipsAt.z0) / 100 - person.cycle.metres * when : 0; hips.position.x = hips.position.z = 0; root.updateMatrixWorld(true);
    let hold = null;
    if (what === 'sit') for (const S of ['L', 'R']) {
      const at = (b) => bone(`${S}_${b}`).getWorldPosition(new T.Vector3()), limb = (b, tip, x, y, z) => { const o = at(b); aim(bone(`${S}_${b}`), bone(`${S}_${tip}`), o.add(new T.Vector3(x, y, z))); };
      const out = Math.sign(at('Thigh').x); limb('Thigh', 'Calf', out * 4, -2, 44); limb('Calf', 'Foot', 0, -44, -2); limb('UpperArm', 'Forearm', out * 5, -27, 6); limb('Forearm', 'Hand', -out * 9, -5, 22);
    }
    else if (umbrella) { // the right hand before the shoulder, the elbow close to the body
      const s = bone('R_UpperArm').getWorldPosition(new T.Vector3()), out = Math.sign(s.x), upper = s.distanceTo(bone('R_Forearm').getWorldPosition(new T.Vector3()));
      aim(bone('R_UpperArm'), bone('R_Forearm'), s.clone().add(new T.Vector3(out * 5, -upper, 7)));
      aim(bone('R_Forearm'), bone('R_Hand'), s.clone().add(new T.Vector3(-out * 2, -4, 24)));
      const h = bone('R_Hand').getWorldPosition(new T.Vector3()), f = (bone('R_Finger1') ?? bone('R_Hand')).getWorldPosition(new T.Vector3()); hold = h.lerp(f, 0.9).multiplyScalar(0.01).toArray();
      for (const b of ['R_Finger1', 'R_Finger2', 'R_Finger3', 'R_Finger4']) for (const k of ['', '1', '2']) bone(b + k)?.rotateZ(kind === 'f' ? -1.1 : -1.1);
    }
    root.updateMatrixWorld(true); mesh.skeleton.update();
    const p = new Float32Array(first.length * 3), q = new Float32Array(first.length * 3), a = new T.Vector3(), b = new T.Vector3(); let low = 1e9;
    first.forEach((i, v) => {
      a.fromBufferAttribute(g.attributes.position, i); b.fromBufferAttribute(g.attributes.normal, i).add(a);
      mesh.applyBoneTransform(i, a).applyMatrix4(mesh.matrixWorld); mesh.applyBoneTransform(i, b).applyMatrix4(mesh.matrixWorld); b.sub(a).normalize();
      p.set([a.x / 100, a.y / 100, a.z / 100], v * 3); q.set(b.toArray(), v * 3); low = Math.min(low, a.y / 100);
    });
    for (let v = 1; v < p.length; v += 3) p[v] -= low;
    gloved.forEach((w, v) => { for (let c = 0; c < 3; c++) p[v * 3 + c] += q[v * 3 + c] * 0.0022 * w; });
    const on = dress(plan, first.length, (v) => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]], share, (b) => { const w = bone(b).getWorldPosition(new T.Vector3()).multiplyScalar(0.01).toArray(); w[1] -= low; return w; });
    if (!person.poses.length) { // the first pose settles what is the same in all
      const keep = [...parts.keys()].filter((t) => !plan.drop.has(t)), all = new Uint32Array((keep.length + on.faces.length) * 3), kind = new Uint8Array((keep.length + on.faces.length + 3) & ~3), U = new Float32Array((first.length + on.p.length) * 2);
      keep.forEach((t, k) => { kind[k] = parts[t]; for (let c = 0; c < 3; c++) all[k * 3 + c] = index[t * 3 + c]; }); on.faces.forEach((f, k) => { kind[keep.length + k] = f[3]; for (let c = 0; c < 3; c++) all[(keep.length + k) * 3 + c] = first.length + f[c]; });
      first.forEach((i, v) => { U[v * 2] = g.attributes.uv.getX(i); U[v * 2 + 1] = g.attributes.uv.getY(i); }); U.set(on.uv.flat(), first.length * 2); sewn = on.p.length;
      Object.assign(person, { vertices: first.length + sewn, triangles: keep.length + on.faces.length, uv: put(U), index: put(all), parts: put(kind) });
    }
    if (on.p.length !== sewn) throw new Error(`${name}: the clothes change shape in ${name2}`);
    const P = new Float32Array(person.vertices * 3), Q = new Float32Array(person.vertices * 3); P.set(p); P.set(on.p.flat(), p.length); Q.set(q); Q.set(on.n.flat(), q.length);
    for (let v = 2; v < P.length; v += 3) P[v] += ran; if (hold) { hold[1] -= low; hold[2] += ran; }
    if (P.some(Number.isNaN) || Q.some(Number.isNaN)) throw new Error(`${name}: not a number in ${name2}`);
    person.poses.push({ what, clip: name2, hold, position: put(P), normal: put(Q) });
  }
  return person; };
  const person = make(WINTER[name], umbrella, false), { vertices, triangles, uv, index: corners, parts: kinds, poses } = make(undefined, 0, true);
  person.indoor = { vertices, triangles, uv, index: corners, parts: kinds, poses };
  list.push(person); console.log(`${name}: ${person.vertices} vertices, ${person.triangles} triangles, ${person.poses.length} poses`);
});
mkdirSync(to, { recursive: true }); writeFileSync(`${to}/people.bin`, Buffer.concat(bin)); writeFileSync(`${to}/people.json`, JSON.stringify(list));
console.log(`${(at / 1e6).toFixed(0)} MB`);
