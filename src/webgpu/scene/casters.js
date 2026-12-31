// What the rays see: a simpler city than the camera's, the triangles near the rider with one colour and one glow. Every so often the scene is gone through,
// a little in each picture, for what is near enough to matter; the nearest and largest come first until the room is used up. Meshes are sent a few per picture,
// what moves is written again in every picture. Parts: casters/kinds.js (what a mesh is), trees.js, bodies.js (people), soup.js (triangles).
import { nameOf, roleOf } from './roles.js';
import { RIDES } from '../../features/people/helmets.js';
import { createSoups } from './casters/soup.js';
import { createTrees } from './casters/trees.js';
import { createBodies } from './casters/bodies.js';
import { createPlaces, versionOf } from './casters/places.js';
import { describe, uniformsOf } from './casters/kinds.js';

const EVERY = 0.5, STEP = 8, JUMP = 80; // s, m: gone through again after both; a jump starts over
const REACH = 700, NEARBY = 250, SMALL = 0.004; // m; what is smaller than this part of its distance is left out
const STILL = 35044, ROOM = 65536, MOVERS = 6000; // rays' room for instances, and what is kept for those that move
const drives = (o) => !!o.geometry.attributes.door || /^(traffic|cyclists-bikes)/.test(nameOf(o)); // all parts of a tram know how far its doors are open; platforms and rails do not
const FIGURE = 2 | 8; // flags for the rays (docs/webgpu/rays.md): moves, and is a closed body that a ray from inside comes out of
const LEVELS = [220, 420]; // m: further than these, a standing mesh is coarsened
const SLICE = 0.8, RUSH = 4; // ms a picture for going through the scene and for sending: usual, and when there is nothing yet (start, jump)

export function createCasters(THREE, rays, { most = 1.4e6 } = {}) {
  const { soup, coarse, word, mean } = createSoups(THREE), trees = createTrees(THREE), bodies = createBodies(THREE, word), places = createPlaces();
  const protos = new Map(), sent = new Map(), records = new WeakMap(), asked = new WeakSet(), env = { night: 0, shopGlow: 0.6, nightIn: null, shopIn: null };
  const eye = new THREE.Vector3(), last = new THREE.Vector3(Infinity, 0, 0), was = new THREE.Vector3(), corner = new THREE.Vector3(), at = new THREE.Matrix4(), local = new THREE.Matrix4(), colour = new THREE.Color();
  const buffers = () => ({ transforms: new Float32Array(ROOM * 12), meshes: new Uint32Array(ROOM), tints: new Uint32Array(ROOM), flags: new Uint32Array(ROOM) });
  let front = buffers(), back = buffers(), nextId = 1, wait = 0, round = 0, walk = null, rush = true, stillCount = 0, movers = [], skins = [], queue = [], fresh = false, triangles = 0, dropped = 0, worst = 0, walkMs = 0, rider = null, rode = false, leaving = [], until = 0, photos = 0;

  function proto(key, make) {
    let p = protos.get(key);
    if (!p) protos.set(key, p = { id: nextId++, key, state: 'new', glow: [0, 0, 0], sum: [0.5, 0.5, 0.5], used: 0, distance: 0, ...make() });
    return p;
  }
  const use = (p, distance) => {
    if (p.used !== round) { p.used = round; p.distance = distance; } else p.distance = Math.min(p.distance, distance);
    return p;
  };

  /** Which corners of a mesh are drawn, of one of its groups. */
  const rangeOf = ({ geometry: g }, group) => [Math.max(g.drawRange.start, group?.start ?? 0), Math.min((g.index ?? g.attributes.position).count, g.drawRange.start + g.drawRange.count, group ? group.start + group.count : Infinity)];

  // The protos of one candidate: [part, proto][]; none: no room. list: its triangles, see soup.js; name: of these triangles of the geometry, and of no others.
  function piecesOf({ o, m, info, list, name, tris, distance }, budget) {
    const g = o.geometry, shared = `${g.id}.${m.id}.${name}`;
    const level = o.isInstancedMesh ? 0 : distance < LEVELS[0] ? 0 : distance < LEVELS[1] ? 1 : 2;
    let real = 0; for (const { tag } of info.parts) real += protos.get(`${shared}.${level}.${tag}`)?.real ?? NaN; // what came of it, once it has been made
    if (!budget(shared, real >= 0 ? real : Math.ceil(tris / (1 + level)))) return [];
    const cell = level * (g.attributes.paved ? 6 : 1.5); // the ground may be coarser: it hides little
    const pieces = info.parts.map((part) => [part, use(proto(`${shared}.${level}.${part.tag}`, () => ({ tris, part, shared, level, label: o.name || m.name || `${o.parent?.name}:${Object.keys(g.attributes)}`, build: () => { const made = soup(g, m, list, part.keep, part.lift, part.dye, part.clear); return made && cell ? coarse(made, cell) : made; } })), distance)]);
    // Until the new level is there, the one before stays.
    const before = sent.get(shared);
    if (pieces.every(([, q]) => q.state === 'ready' || q.state === 'empty')) sent.set(shared, level);
    else if (before !== undefined && before !== level) { const old = info.parts.map((part) => [part, protos.get(`${shared}.${before}.${part.tag}`)]); if (old.every(([, q]) => q)) return old.map(([part, q]) => [part, use(q, distance)]); }
    return pieces;
  }

  // ---------- Instances

  let out = back, n = 0;
  function put(e, id, tint, flags) {
    if (n >= ROOM) return;
    const t = out.transforms, o = 12 * n;
    t[o] = e[0]; t[o + 1] = e[4]; t[o + 2] = e[8]; t[o + 3] = e[12];
    t[o + 4] = e[1]; t[o + 5] = e[5]; t[o + 6] = e[9]; t[o + 7] = e[13];
    t[o + 8] = e[2]; t[o + 9] = e[6]; t[o + 10] = e[10]; t[o + 11] = e[14];
    out.meshes[n] = id; out.tints[n] = tint; out.flags[n] = flags; n++;
  }
  const TINT = 0xffffff, roof = new THREE.Matrix4();
  const tintOf = (c, i) => (c ? word(c.getX(i), c.getY(i), c.getZ(i)) : TINT);

  /** Writes the instances of one mesh: c = { o, info, pieces, flags }. */
  function write(c) {
    const { o, info, pieces, flags } = c;
    if (!o.isInstancedMesh) {
      for (const [, p] of pieces) put(o.matrixWorld.elements, p.id, TINT, flags);
      return;
    }
    const e = at.elements, a = o.instanceMatrix.array, shared = o.matrixWorld.elements, moved = shared[12] || shared[13] || shared[14] || shared[0] !== 1 || shared[5] !== 1 || shared[10] !== 1;
    const tints = o.instanceColor, parkedFar = nameOf(o) === 'parked-far', count = o.count;
    for (let i = 0; i < count; i++) {
      at.fromArray(a, 16 * i); if (moved) at.premultiply(o.matrixWorld);
      const s = Math.hypot(e[0], e[1], e[2]) * c.size, d = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z);
      if (!(s > 0) || s < SMALL * d || d > NEARBY + 20 * s || d > REACH) continue;
      if (parkedFar && d < NEARBY) continue; // its shader folds these away: the near cars stand there
      const tint = tintOf(tints, i), variant = info.variant?.(i);
      for (const [part, p] of pieces) {
        if (part.when !== undefined && part.when !== variant) continue;
        if (part.roof) {
          const k = 0.36 * Math.hypot(e[8], e[9], e[10]) / Math.hypot(e[4], e[5], e[6]), r = roof.copy(at).elements;
          for (let j = 0; j < 3; j++) { r[12 + j] += r[4 + j]; r[4 + j] *= k; }
          put(r, p.id, tint, flags);
        } else put(e, p.id, tint, flags);
      }
    }
  }

  // A scanned one's top. The shader lifts what is nearly black (scanned.js, cloth_). Not dyed: as a whole the photo's colour, one photo read in a picture.
  const tops = new Map(), DARK = word(0.09, 0.1, 0.13);
  function topOf(scan, dye) {
    if (dye >= 0) {
      let t = tops.get(dye);
      if (t === undefined) {
        colour.setHex(dye); const light = colour.r * 0.2126 + colour.g * 0.7152 + colour.b * 0.0722;
        if (light < 0.11) colour.multiplyScalar((0.11 / Math.max(light, 0.002)) ** 0.42);
        tops.set(dye, t = word(colour.r, colour.g, colour.b));
      }
      return t;
    }
    if (scan.top === undefined && !photos++) { const c = scan.photo ? mean(scan.photo) : [1]; scan.top = c[0] < 1 ? word(c[0], c[1], c[2]) : DARK; } // all white: it could not be read
    return scan.top ?? DARK;
  }

  // Which of the figures stands for somebody, and where (a scanned body may walk or sit away from its instance's place).
  function writePeople(c) {
    const { o, info } = c, g = o.geometry, a = o.instanceMatrix.array, e = at.elements;
    let scan = null, anim = g.attributes.aAnim, col = g.attributes.aCol, who = g.attributes.aWho, look = g.attributes.aLook, dye = g.attributes.aDye;
    if (info.people === 'scanned') {
      scan = scanOf(o); if (!scan) return;
    }
    for (let i = 0; i < o.count; i++) {
      at.fromArray(a, 16 * i).premultiply(o.matrixWorld);
      const d = Math.hypot(e[12] - eye.x, e[14] - eye.z);
      if (d > NEARBY || !(e[5] > 0) || (scan ? who.getY(i) : (look?.getX(i) ?? 0) % 1) > 0.5) continue; // dissolved: not drawn
      let pose = 'stand', tint = TINT;
      if (scan) {
        const row = Math.round(who.getX(i)), j = scan.joints;
        const [hip, left, right] = j.map((v, k) => bone(scan, v, row, k));
        const rides = dye && dye.getZ(i) >= RIDES;
        if (rides) pose = 'ride';
        else if (hip.y < 0.75 * j[0].p.y) pose = hip.y < 0.45 * j[0].p.y ? 'ground' : 'chair';
        else if (Math.abs(left.z - right.z) > 0.22 * scan.tall || Math.abs(left.y - right.y) > 0.09) pose = Math.abs(left.z - right.z) < 0.25 ? (left.y > right.y ? 'walk0' : 'walk2') : left.z > right.z ? 'walk1' : 'walk3';
        at.multiply(local.makeScale(scan.tall / 1.75, scan.tall / 1.75, scan.tall / 1.75).setPosition(rides ? 0 : hip.x - j[0].p.x, 0, rides ? 0 : hip.z - j[0].p.z));
        tint = topOf(scan, dye ? dye.getX(i) : -1);
      } else {
        const posed = anim.getZ(i);
        if (info.seated) pose = 'chair';
        else if (info.riding && anim.getY(i) < 0.5) pose = 'ride';
        else if (!info.riding && posed >= 4.995) pose = 'chair';
        else if (!info.riding && posed > 2.9) pose = 'ground';
        else if (!info.riding && anim.getY(i) > 0.3) pose = `walk${((Math.round(anim.getX(i) / (Math.PI / 2)) % 4) + 4) % 4}`;
        const v = col.getX(i); // packed sRGB, red highest
        tint = (Math.floor(v / 65536) | (Math.floor(v / 256) & 255) << 8 | (v & 255) << 16) >>> 0;
      }
      put(e, use(proto(bodies.protos[pose].key, () => bodies.protos[pose]), d).id, tint, FIGURE);
    }
  }
  const scans = new WeakMap();
  function scanOf(o) {
    let s = scans.get(o);
    if (s !== undefined) return s;
    const bones = uniformsOf(o.material).uBones?.value, g = o.geometry, p = g.attributes.position, joint = g.attributes.aJoint, weight = g.attributes.aWeight;
    if (!bones) { scans.set(o, null); return null; }
    let top = 0; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i));
    const nearest = (x, y) => { // a corner of the body at rest, and the bone that carries it
      let best = 0, d = Infinity; for (let i = 0; i < p.count; i++) { const k = (p.getX(i) - x) ** 2 + (p.getY(i) - y) ** 2; if (k < d) { d = k; best = i; } }
      let most = 0, j = 0; for (let k = 0; k < 4; k++) if (weight.getComponent(best, k) > most) { most = weight.getComponent(best, k); j = joint.getComponent(best, k); }
      return { j, p: new THREE.Vector3().fromBufferAttribute(p, best) };
    };
    scans.set(o, s = { bones, tall: top, joints: [nearest(0, top * 0.53), nearest(0.1, 0), nearest(-0.1, 0)], photo: o.material.map, top: undefined, at: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] });
    return s;
  }
  function bone(scan, { j, p }, row, k) { // the rows of a bone's matrix are three texels (people/scanned.js)
    const { data, width } = scan.bones.image, o = 4 * (row * width + 3 * j), v = scan.at[k];
    return v.set(data[o] * p.x + data[o + 1] * p.y + data[o + 2] * p.z + data[o + 3], data[o + 4] * p.x + data[o + 5] * p.y + data[o + 6] * p.z + data[o + 7], data[o + 8] * p.x + data[o + 9] * p.y + data[o + 10] * p.z + data[o + 11]);
  }

  // ---------- Going through the scene, a little at a time

  const compact = (o) => o.isInstancedMesh && o.layers.mask === 0 && o.children.some((c) => c.userData.cascade !== undefined); // perf-instances.js draws copies of it; all of them are here

  function recordOf(o) {
    let r = records.get(o);
    if (!r) records.set(o, r = { info: new Map(), box: null, version: -1, size: 1, matrix: o.matrixWorld.clone(), moves: false });
    else if (!r.moves && !r.matrix.equals(o.matrixWorld)) r.moves = true;
    return r;
  }
  /** Many instances may change but seldom do (plants laid out anew as one rides): those stand still until they are gone through again. Not traffic: after a pause of the game it would leave its image behind. */
  function changedLately(o, r) {
    const { version, usage } = o.instanceMatrix, lately = usage !== STILL && (r.seen === undefined ? o.count < 1000 : r.seen !== version);
    r.seen = version;
    return lately || drives(o);
  }
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  /** Where a mesh is, with all its instances. */
  function boxOf(o, r) {
    const g = o.geometry, version = o.isInstancedMesh ? o.instanceMatrix.version + o.count * 1e7 : g.attributes.position.version ?? 0;
    if (r.box && r.version === version && !r.moves) return r.box;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const s = g.boundingSphere;
    r.version = version; r.size = s.radius; r.box ??= new THREE.Box3(); r.box.makeEmpty();
    if (!o.isInstancedMesh) {
      const k = s.radius * o.matrixWorld.getMaxScaleOnAxis();
      corner.copy(s.center).applyMatrix4(o.matrixWorld);
      r.box.min.copy(corner).subScalar(k); r.box.max.copy(corner).addScalar(k); r.radius = k;
    } else {
      const a = o.instanceMatrix.array, m = o.matrixWorld; let big = 0;
      for (let i = 0; i < o.count; i++) {
        big = Math.max(big, Math.hypot(a[16 * i], a[16 * i + 1], a[16 * i + 2]));
        r.box.expandByPoint(corner.set(a[16 * i + 12], a[16 * i + 13], a[16 * i + 14]).applyMatrix4(m));
      }
      r.radius = big * s.radius; r.box.expandByScalar(r.radius);
    }
    return r.box;
  }

  // A layer of the ground is mostly level by its area (not by its triangles: a pavement has more of them in its kerbs): rays that start just under it go through it (rays.wgsl, flag 4).
  // So they do through any that writes no depth, as the game's lawns: of several at about the same height the one drawn last is seen, not the highest.
  const tri = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  function level(o, r) {
    if (r.level !== undefined) return r.level;
    const p = o.geometry.attributes.position, index = o.geometry.index, count = Math.floor((index ?? p).count / 3), [a, b, c] = tri;
    let flat = 0, all = 0;
    for (let t = 0; t < count; t += Math.max(1, Math.floor(count / 256))) {
      for (let k = 0; k < 3; k++) tri[k].fromBufferAttribute(p, index ? index.getX(3 * t + k) : 3 * t + k).applyMatrix4(o.matrixWorld);
      const n = b.sub(a).cross(c.sub(a)), length = n.length();
      all += length; if (Math.abs(n.y) > 0.9 * length) flat += length;
    }
    return (r.level = flat > 0.7 * all);
  }

  function* gather(scene) {
    const meshes = [], skinned = [], candidates = [];
    let tiles = null;
    const visit = (o, carried) => {
      if (!o.visible) return;
      const whole = compact(o);
      carried ||= !!o.userData.wheelRadius; // the player's bike, and all that is on it: it moves, also before it has been seen to
      if (o.isMesh && (o.layers.mask & 1 || whole)) {
        if (o.isSkinnedMesh) skinned.push(o);
        else if (o.name === 'trees-near') tiles = o.userData.tiles;
        else if (o.castShadow || o.receiveShadow || nameOf(o) === 'nordstan-inside') { meshes.push(o); if (carried) recordOf(o).moves = true; } // Nordstan's streets light who walks there
      }
      if (o.name === 'trees-near') tiles = o.userData.tiles;
      if (!whole) for (const c of o.children) visit(c, carried);
    };
    visit(scene, false);
    yield;
    let done = 0;
    for (const o of meshes) {
      if (!(++done & 31)) yield;
      if (o.isInstancedMesh && !o.count) continue;
      const r = recordOf(o), g = o.geometry, several = Array.isArray(o.material);
      const lately = o.isInstancedMesh && changedLately(o, r);
      for (let k = 0, till = several ? g.groups.length : 1; k < till; k++) {
        const group = several ? g.groups[k] : null, m = several ? o.material[group.materialIndex] : o.material;
        if (!m?.visible || roleOf(m, o) !== 'solid') continue;
        let info = r.info.get(m);
        if (info === undefined) r.info.set(m, info = describe(o, m));
        if (!info) continue;
        const d = Math.max(0, boxOf(o, r).distanceToPoint(eye));
        const small = !o.isInstancedMesh && r.radius < SMALL * d;
        if (d > (info.people ? NEARBY : REACH) || small) continue;
        const shop = info.parts?.[1]?.tag === 'shop';
        if ((shop ? !env.shopIn : !env.nightIn && info.parts?.some((p) => p.glow)) && !asked.has(m)) { asked.add(m); const u = uniformsOf(m); env.nightIn ??= u.uNight; env.shopIn ??= u.shopGlow; } // once a material: it costs
        const moves = o.isInstancedMesh ? lately || r.moves : r.moves;
        const ground = !moves && !o.isInstancedMesh && info.parts?.length === 1 && (!m.depthWrite || level(o, r));
        const [from, till] = rangeOf(o, group), whole = { o, m, info, ground, record: r, moves };
        if (till - from < 3) continue;
        if (moves || o.isInstancedMesh) { candidates.push({ ...whole, list: [from, till], name: `${versionOf(g)}.${from}.${till}`, tris: Math.floor((till - from) / 3), distance: d, score: d < 60 ? d - 1000 : -r.radius / d }); continue; }
        const { pieces, version } = yield* places.get(g, from, till), scale = o.matrixWorld.getMaxScaleOnAxis();
        for (let i = 0; i < pieces.length; i++) {
          const { list, centre, radius } = pieces[i], size = radius * scale, near = Math.max(0, corner.fromArray(centre).applyMatrix4(o.matrixWorld).distanceTo(eye) - size);
          if (near > REACH || size < SMALL * near) continue;
          candidates.push({ ...whole, list, name: `${version}.${from}.${till}.${i}`, tris: list.length, distance: near, score: near < 60 ? near - 1000 : -size / near });
        }
      }
    }
    yield;
    if (tiles) trees.items(tiles, eye, (d, tile) => candidates.push({ tile, distance: d, score: d < 60 ? d - 1000 : -12 / d }));
    candidates.sort((a, b) => a.score - b.score);
    yield;

    out = back; n = 0;
    let sum = 0, left = 0;
    const counted = new Set(), moving = [];
    const budget = (key, tris) => {
      if (counted.has(key)) return true;
      if (sum + tris > most) { left += tris; return false; }
      sum += tris; counted.add(key); return true;
    };
    // Every tree shape at every distance, 20,000 triangles in all: one that is not there yet would take its trees out of the shadows for a moment, just as the rider comes near.
    const wood = candidates.find((c) => c.tile);
    if (wood) for (const t of trees.protos) if (budget(t.key, t.tris)) use(proto(t.key, () => t), wood.distance);
    let stillN = 0, held = 0;
    for (const c of candidates) {
      // The pictures in between use the buffer in front; this one fills the one behind.
      yield;
      out = back; n = stillN;
      if (c.tile) {
        if (stillN < ROOM - MOVERS) trees.write(c.tile, eye, (t, matrices, o) => {
          const p = protos.get(t.key);
          if (p?.used === round) { local.fromArray(matrices, o); put(local.elements, p.id, TINT, 0); }
        });
      } else if (!c.info.people) {
        c.pieces = piecesOf(c, budget);
        c.size = c.record.size;
        const own = /^(parked|traffic|tram)/.test(nameOf(c.o)) || c.info.variant; // cars and trams cast, whatever three.js is told
        c.flags = (c.o.castShadow || own ? 0 : 1) | (c.moves ? 2 : 0) | (c.ground ? 4 : 0);
        if (c.moves) { moving.push(c); held += c.o.count ?? 1; } else if (stillN < ROOM - MOVERS) write(c);
      } else moving.push(c);
      stillN = n;
    }
    // Done: in front with it.
    [front, back] = [back, front];
    // What moved until now goes on being written until the tree that holds it among what stands is there, or its shadow would be gone for some pictures.
    const on = new Set(moving.map((c) => c.o)); leaving = [...new Set([...movers, ...leaving])].filter((c) => !c.info.people && !on.has(c.o)); until = Infinity;
    stillCount = stillN; fresh = true; movers = moving; triangles = sum; dropped = left;
    skins = skinned.filter((o) => o.material.visible && roleOf(o.material, o) === 'solid').map(skinOf);
    if (skins.length) { rider = skins[0].o; rode = true; }
    // What is no longer named is kept a while, as far as there is room: after a jump the old place must not keep the new one out.
    let spare = most * 1.08 - sum;
    for (const [key, p] of [...protos].sort((a, b) => b[1].used - a[1].used)) {
      if (p.used !== round && (round - p.used > 3 || (spare -= p.tris ?? 0) < 0)) { rays.removeMesh(p.id); protos.delete(key); if (sent.get(p.shared) === p.level) sent.delete(p.shared); continue; }
      if (p.state === 'ready' && rays.has && !rays.has(p.id)) p.state = 'new'; // put out for something nearer
      if (p.state === 'refused' && round - p.tried > 6) p.state = 'new';
    }
    queue = [...protos.values()].filter((p) => p.state === 'new' && p.used === round).sort((a, b) => b.distance - a.distance); // taken from the end
  }

  // ---------- Sending meshes

  const glowOf = (p) => p.part?.glow?.(env, p.sum) ?? [0, 0, 0];
  function send(p) {
    const made = p.build();
    p.real = made ? made.colours.length : 0;
    if (!made) { p.state = 'empty'; return 0; }
    if (made.sum) p.sum = made.sum;
    p.glow = glowOf(p);
    p.state = 'sent'; p.tried = round;
    rays.setMesh(p.id, { positions: made.positions, colours: made.colours, glow: p.glow, importance: -p.distance, label: p.label ?? p.key })
      .then((ok) => { p.state = ok ? 'ready' : 'refused'; }, (e) => { console.error('[webgpu] rays', e); p.state = 'refused'; });
    return made.colours.length;
  }
  function relight() {
    if (!rays.setGlow) return;
    for (const p of protos.values()) {
      if (p.state !== 'ready' && p.state !== 'sent') continue;
      const g = glowOf(p);
      if (Math.abs(g[0] - p.glow[0]) + Math.abs(g[1] - p.glow[1]) + Math.abs(g[2] - p.glow[2]) > 0.004) { p.glow = g; rays.setGlow(p.id, g); }
    }
  }

  // The player's rider: boxes round its bones, shaped anew in every picture.
  function skinOf(o) {
    let r = records.get(o);
    if (!r) {
      const box = bodies.skinned(o), m = o.material, map = m.map ? mean(m.map) : [1, 1, 1], c = m.color ?? colour.set(1, 1, 1);
      records.set(o, r = { o, box, id: nextId++, sent: false, colours: new Uint32Array(box.tris).fill(word(c.r * map[0], c.g * map[1], c.b * map[2])) });
    }
    return r;
  }
  const identity = new THREE.Matrix4().elements;
  function writeSkin(r) {
    if (r.o.getWorldPosition(corner).distanceTo(eye) > NEARBY) return;
    const corners = r.box.move();
    if (!r.sent) { r.sent = true; rays.setMesh(r.id, { positions: corners, index: r.box.index, colours: r.colours, dynamic: true, label: 'rider', importance: 0 }); } else rays.updateMesh(r.id, corners);
    put(identity, r.id, TINT, FIGURE);
  }

  return {
    /** Call once per picture, before rays.update(). ms: page time for it, when no picture waits. */
    update(scene, camera, dt, ms) {
      const t0 = performance.now();
      wait -= dt; photos = 0;
      eye.copy(camera.position);
      if (eye.distanceTo(was) > JUMP) { walk = null; wait = 0; rush = true; last.setX(Infinity); }
      was.copy(eye);
      env.night = env.nightIn?.value ?? 0; env.shopGlow = env.shopIn?.value ?? 0.6;
      const slice = ms ?? (rush ? RUSH : SLICE);
      if (rider && shown(rider) !== rode) { rode = !rode; wait = 0; last.setX(Infinity); } // on the bike again, or off it
      if (!walk && wait <= 0 && (eye.distanceTo(last) > STEP || wait < -3)) {
        wait = EVERY; round++; last.copy(eye); walkMs = 0; walk = gather(scene);
      }
      if (walk) {
        const from = performance.now();
        let step; do step = walk.next(); while (!step.done && performance.now() - from < slice);
        walkMs += performance.now() - from;
        if (step.done) { walk = null; relight(); }
      }
      if (queue.length) {
        const from = performance.now();
        let sent = 0;
        do { const p = queue.pop(); if (p.state === 'new' && protos.get(p.key) === p) sent += send(p); } while (queue.length && sent < 60000 && performance.now() - from < slice);
      } else if (!walk && round) rush = false;
      // What stands still is in the buffer in front already; what moves is written behind it.
      out = front; n = stillCount;
      if (rays.stillNumber >= until) leaving = [];
      for (const c of leaving) if (shown(c.o)) write(c);
      for (const c of movers) {
        if (!shown(c.o)) continue;
        if (c.info.people) writePeople(c); else write(c);
      }
      for (const r of skins) if (shown(r.o)) writeSkin(r);
      // Figures first used just now are sent at once: there are only a few.
      for (const k in bodies.protos) { const p = protos.get(bodies.protos[k].key); if (p?.state === 'new') send(p); }
      const number = n || fresh ? rays.setInstances({ count: n, transforms: front.transforms, meshes: front.meshes, tints: front.tints, flags: front.flags, still: fresh ? 0 : stillCount }) : 0;
      if (fresh) until = number;
      fresh = false;
      worst = Math.max(worst, performance.now() - t0);
    },
    /** Which time the city round the camera is being gone through, or was last. */
    get round() { return round; },
    /** The city round the camera is not all named or sent yet. */
    get busy() { return !!walk || queue.length > 0 || !round; },
    /** Look again in the next picture: after a jump to another place. */
    again() { walk = null; wait = 0; rush = true; last.setX(Infinity); },
    /** walkMs: page time of the last going through; worstMs: the longest update() since it was last asked for. */
    get stats() {
      const s = { triangles, dropped, meshes: protos.size, still: stillCount, moving: movers.length, busy: this.busy, walkMs: +walkMs.toFixed(1), worstMs: +worst.toFixed(1) };
      worst = 0;
      return s;
    },
  };
}
