// What the rays see: the triangles near the rider, each with one colour. Every so often the scene is gone through for what is near enough to matter; the largest
// and nearest come first, until the room for them is used up. Rays that miss them see the sky.
import { roleOf } from './roles.js';

const EVERY = 0.5, STEP = 8;  // s, m: gone through again after both
const REACH = 700, SMALL = 0.004; // m; what is smaller than this part of its distance is left out
const STILL = 35044;

export function createCasters(THREE, rays, { most = 1.4e6 } = {}) {
  const ids = new WeakMap(), kept = new Map(); // ids: geometry -> look -> number; kept: number -> { used }
  const eye = new THREE.Vector3(), last = new THREE.Vector3(Infinity, 0, 0), centre = new THREE.Vector3(), at = new THREE.Matrix4(), colour = new THREE.Color();
  let next = 1, wait = 0, round = 0, moving = [], stillCount = 0, room = 0, transforms = null, meshes = null, tints = null, flags = null, triangles = 0, fresh = false; // fresh: the still ones have changed and have to be sent
  const seenAt = new WeakMap(); // object -> its place at the last look, to tell what moves

  const means = new WeakMap(); let paper = null;
  /** The colour of a texture as a whole, 0..1 as on a screen. */
  function mean(t) {
    let c = means.get(t); if (c) return c;
    c = [0.6, 0.6, 0.6, 1];
    const { image } = t;
    if (image && !image.data && image.width) {
      try {
        paper ??= new OffscreenCanvas(8, 8).getContext('2d', { willReadFrequently: true });
        paper.clearRect(0, 0, 8, 8); paper.drawImage(image, 0, 0, 8, 8);
        const d = paper.getImageData(0, 0, 8, 8).data; let a = 0; const s = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) { a += d[i + 3]; for (let k = 0; k < 3; k++) s[k] += d[i + k] * d[i + 3]; }
        if (a) c = [...s.map((v) => v / a / 255), a / 255 / (d.length / 4)];
      } catch { /* not ready yet, or not ours to read */ }
      means.set(t, c);
    }
    return c;
  }
  const byte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  const word = (c) => byte(c.r) | byte(c.g) << 8 | byte(c.b) << 16;

  /** One colour per triangle: the corners' colours times the material's and its picture's. High byte: how much light goes through (leaves, nets). */
  function coloursOf(g, m, from, count) {
    const a = g.attributes.color, map = m.map ? mean(m.map) : null, n = Math.floor(count / 3), out = new Uint32Array(n), index = g.index?.array;
    const base = colour.copy(m.color ?? colour.set(1, 1, 1));
    if (map) base.multiply(new THREE.Color().setRGB(map[0], map[1], map[2], THREE.SRGBColorSpace));
    const clear = map && (m.alphaTest > 0 || m.transparent) ? byte(1 - map[3]) << 24 : 0, c = new THREE.Color();
    if (!a || !m.vertexColors) { out.fill((word(base.clone().convertLinearToSRGB()) | clear) >>> 0); return out; }
    for (let t = 0; t < n; t++) {
      const v = index ? index[from + 3 * t + 1] : from + 3 * t + 1;
      c.setRGB(a.getX(v) * base.r, a.getY(v) * base.g, a.getZ(v) * base.b).convertLinearToSRGB();
      out[t] = (word(c) | clear) >>> 0;
    }
    return out;
  }
  function meshOf(g, m, group, importance) {
    let own = ids.get(g); if (!own) ids.set(g, own = new Map());
    const from = Math.max(g.drawRange.start, group?.start ?? 0), till = Math.min(g.index?.count ?? g.attributes.position.count, g.drawRange.start + g.drawRange.count, group ? group.start + group.count : Infinity);
    const look = `${m.id},${from},${till}`;
    let id = own.get(look); if (!id) own.set(look, id = next++);
    const k = kept.get(id);
    if (k) { k.used = round; return id; }
    if (till - from < 3) return 0;
    const p = g.attributes.position, inter = p.isInterleavedBufferAttribute, index = g.index ? g.index.array.subarray(from, till) : null, stride = inter ? p.data.stride : p.itemSize;
    kept.set(id, { used: round });
    rays.setMesh(id, {
      positions: index ? p.array : p.array.subarray((from + 0) * stride, till * stride + (inter ? p.offset : 0)), stride, offset: inter ? p.offset : 0, index, normalized: p.normalized, importance,
      colours: coloursOf(g, m, from, till - from),
    }).catch((err) => { console.error('[webgpu] rays', err); });
    return id;
  }

  function grow(n) {
    if (n <= room) return;
    const size = Math.ceil(n * 1.5), more = (Type, per, old) => { const a = new Type(size * per); if (old) a.set(old); return a; };
    transforms = more(Float32Array, 12, transforms); meshes = more(Uint32Array, 1, meshes); tints = more(Uint32Array, 1, tints); flags = more(Uint32Array, 1, flags); room = size;
  }
  const place = (e, k) => { const o = 12 * k; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) transforms[o + 4 * r + c] = e[4 * c + r]; };

  const compact = (o) => o.isInstancedMesh && o.layers.mask === 0 && o.children.some((c) => c.userData.cascade !== undefined); // perf-instances.js draws copies of it; all of them are here
  /** Every mesh that may matter: [object, material, group, importance, triangles] */
  function look(scene) {
    const found = [];
    const visit = (o) => {
      if (!o.visible) return;
      const whole = compact(o);
      if ((o.isMesh && !o.isSkinnedMesh && (o.layers.mask & 1 || whole)) && o.castShadow !== false | o.receiveShadow) consider(o);
      if (!whole) for (const c of o.children) visit(c);
    };
    const consider = (o) => {
      const g = o.geometry, list = Array.isArray(o.material) ? g.groups.map((group) => [o.material[group.materialIndex], group]) : [[o.material, null]];
      const own = o.isInstancedMesh ? o : g;
      if (own.boundingSphere === null) own.computeBoundingSphere();
      const s = own.boundingSphere, r = s.radius * o.matrixWorld.getMaxScaleOnAxis(), d = Math.max(1, centre.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(eye) - r);
      if (!(r > 0) || d > REACH) return;
      if (!o.isInstancedMesh && r / d < SMALL) return;
      for (const [m, group] of list) {
        if (!m?.visible || roleOf(m, o) !== 'solid') continue;
        const count = (group?.count ?? Math.min((g.index ?? g.attributes.position).count, g.drawRange.count)) / 3;
        found.push([o, m, group, r / d / Math.sqrt(1 + count / 5000), count]);
      }
    };
    visit(scene);
    return found.sort((a, b) => b[3] - a[3]);
  }
  /** Writes the instances of one mesh from number k on; returns the next. All: also those far away or small. */
  function write(o, id, k, moves) {
    const e = at.elements, flag = (o.castShadow ? 0 : 1) | (moves ? 2 : 0);
    if (!o.isInstancedMesh) { grow(k + 1); place(o.matrixWorld.elements, k); meshes[k] = id; tints[k] = 0xffffff; flags[k] = flag; return k + 1; }
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    const size = g.boundingSphere.radius, a = o.instanceMatrix.array, c = o.instanceColor;
    for (let i = 0; i < o.count; i++) {
      at.fromArray(a, 16 * i).premultiply(o.matrixWorld);
      const s = Math.hypot(e[0], e[1], e[2]) * size, d = Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z);
      if (!(s > 0) || s < SMALL * d || d > 250 + 20 * s) continue;
      grow(k + 1); place(e, k); meshes[k] = id; flags[k] = flag;
      tints[k] = c ? word(colour.setRGB(c.getX(i), c.getY(i), c.getZ(i)).convertLinearToSRGB()) : 0xffffff;
      k++;
    }
    return k;
  }

  return {
    /** Call once per picture, before rays.update(). */
    update(scene, camera, dt) {
      wait -= dt;
      if (wait <= 0 && (camera.position.distanceTo(last) > STEP || wait < -4)) {
        wait = EVERY; round++; eye.copy(camera.position); last.copy(eye);
        const still = []; moving = []; let sum = 0;
        for (const [o, m, group, importance, count] of look(scene)) {
          if (sum + count > most) continue;
          const id = meshOf(o.geometry, m, group, importance); if (!id) continue;
          sum += count;
          const was = seenAt.get(o), moves = (o.isInstancedMesh && o.instanceMatrix.usage !== STILL) || (was && !was.equals(o.matrixWorld)) || was?.moves;
          if (!was) seenAt.set(o, o.matrixWorld.clone()); else { was.copy(o.matrixWorld); if (moves) was.moves = true; }
          (moves ? moving : still).push([o, id]);
        }
        triangles = sum;
        let k = 0; for (const [o, id] of still) k = write(o, id, k, false);
        stillCount = k; fresh = true;
        for (const [id, e] of kept) if (e.used !== round && round - e.used > 4) { rays.removeMesh(id); kept.delete(id); }
      }
      let k = stillCount; for (const [o, id] of moving) if (o.visible) k = write(o, id, k, true);
      if (k || fresh) rays.setInstances({ count: k, transforms, meshes, tints, flags, still: fresh ? 0 : stillCount });
      fresh = false;
    },
    /** Look again in the next picture: after a jump to another place. */
    again() { wait = -10; },
    get stats() { return { triangles, meshes: kept.size, still: stillCount, moving: moving.length }; },
  };
}
