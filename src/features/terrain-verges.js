// Rough ground along the highways: thickets of bushes and young birches, and tall yellow grass at their feet. Nobody mows there.
// All of it is invented, but always in the same places. The bushes are placed once, a little per frame, after the trees;
// one instanced mesh holds those near the camera. The grass is placed around the rider only.
import { Grid } from '../core/spatial.js';
import { likeMesh } from '../core/warm-programs.js';

// reach, grassReach: m to which bushes and tall grass are drawn; bushes, tufts: at most this many
const LEVELS = {
  standard: { reach: 300, bushes: 3000, grassReach: 40, tufts: 1100, photo: ['materials/leaves.webp', 512, 1] },
  cinematic: { reach: 650, bushes: 8000, grassReach: 90, tufts: 5000, photo: ['cinematic/leaves.webp', 1024, 2] },
};
const HIGHWAYS = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link']);
const MOWN = 5;          // m beside the asphalt that stay short, for the rails and the signs
const DEEP = 34;         // m, how wide a strip beside the road grows wild
const STEP = 3;        // m between places for a bush along the road
const MOVE = 10;         // m the camera may move before the nearest are chosen again
const MAX_ABOVE = 160;   // m above the ground up to which bushes are drawn
const BLOCK = 12, TUFT_STEP = 0.7; // m
const ROAD = 5;          // m from the middle of any other street or path that stay free

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
/** -1..1: where the thickets are, and between them the open grass. */
const thicket = (x, z) => 0.6 * Math.sin(x * 0.045 + 1.7 * Math.sin(z * 0.021)) + 0.4 * Math.sin(z * 0.06 + 2.1 * Math.sin(x * 0.033) + 1);

export default {
  name: 'terrain-verges',
  order: 97,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain) return;
    const level = LEVELS[ctx.quality] ?? LEVELS.standard, leaves = { value: null };
    const make = (name, geometry, material, room, shadow) => {
      const mesh = new THREE.InstancedMesh(geometry, material, room);
      Object.assign(mesh, { name, count: 0, visible: false, frustumCulled: false, castShadow: shadow, receiveShadow: true });
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.setColorAt(0, new THREE.Color(1, 1, 1)); // makes room for the colours
      mesh.userData.noTile = true;
      scene.add(mesh);
      return mesh;
    };
    const leafy = bushMaterial(THREE, level, leaves), dry = grassMaterial(THREE, level.grassReach);
    const bushes = make('verge-bushes', bush(THREE), leafy, level.bushes, false), grass = make('verge-grass', tuft(THREE), dry, level.tufts, false);
    for (const material of [leafy, dry]) ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => [leafy, dry].forEach((m) => m.color.setScalar(sky.rain ? 0.75 : 1)));

    let job = null, grid = null, rough = null, asked = false;
    const at = new THREE.Vector2(Infinity, 0), near = new THREE.Vector2(Infinity, 0), blocks = new Map();
    const m = new THREE.Matrix4(), pos = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), colour = new THREE.Color();
    const show = (mesh, list, room) => {
      if (list.length > room) list.sort((a, b) => a[0] - b[0]).length = room;
      list.forEach(([, t], i) => {
        mesh.setMatrixAt(i, m.compose(pos.set(t.x, ctx.heightAt(t.x, t.z) - 0.06, t.z), turn.setFromAxisAngle(Y, t.rot), size.set(t.s * t.wide, t.s, t.s * t.wide)));
        mesh.setColorAt(i, colour.setRGB(...t.colour));
      });
      mesh.count = list.length;
      mesh.visible = list.length > 0;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    };
    const tuftsIn = (bx, bz) => {
      const out = [], n = Math.round(BLOCK / TUFT_STEP);
      if (!rough(bx * BLOCK + BLOCK / 2, bz * BLOCK + BLOCK / 2, BLOCK)) return out;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const a = bx * n + i, b = bz * n + j, x = (a + hash(a, b, 1)) * BLOCK / n, z = (b + hash(a, b, 2)) * BLOCK / n;
        const k = Math.sin(x * 0.31 + 2 * Math.sin(z * 0.17)) * Math.sin(z * 0.27 + 1.5 * Math.sin(x * 0.21));
        if (hash(a, b, 3) > 0.55 + k * 0.6 || !rough(x, z, 0)) continue;
        const dead = 0.45 + 0.45 * hash(a, b, 6);
        out.push({ x, z, s: 0.55 + 0.6 * hash(a, b, 4) + k * 0.2, wide: 1, rot: 6.283 * hash(a, b, 5), colour: [0.12 + 0.2 * dead, 0.16 + 0.11 * dead, 0.05 + 0.055 * dead] });
      }
      return out;
    };

    ctx.onUpdate((dt) => {
      if (!terrain.woodAt || !ctx.trees) return;
      if (!asked) {
        asked = true;
        ctx.later('verges', async ({ texture }) => {
          const [file, , anisotropy] = level.photo, t = await texture(file, { srgb: true, anisotropy });
          t.minFilter = THREE.LinearMipmapNearestFilter;
          ctx.renderer.initTexture(t);
          leaves.value = t;
          ctx.stats.vergeLeaves = 1;
        }, { standard: true });
      }
      if (!grid) {
        job ??= place(ctx);
        let step;
        if (!ctx.spare(() => (step = job.next()).done)) return;
        grid = new Grid(64);
        rough = step.value.rough;
        const { list } = step.value;
        for (const t of list) grid.insert(t, t.x, t.z, t.x, t.z);
        ctx.posts.push({ kind: 'bush', items: list.filter((t) => t.s > 1.4), parts: (t) => [[0, 0, 0, 0, 0.16 * t.s]], shade: [] });
        ctx.stats.bushes = list.length;
      }
      const { x, y, z } = camera.position, up = y - ctx.heightAt(x, z);
      if (up > MAX_ABOVE) { bushes.visible = grass.visible = false; at.x = near.x = Infinity; return; }
      if (leaves.value && Math.hypot(x - at.x, z - at.y) >= MOVE) {
        const far = level.reach + MOVE, found = [];
        for (const t of grid.near(x, z, far)) { const d = Math.hypot(t.x - x, t.z - z); if (d < far) found.push([d, t]); }
        at.set(x, z);
        return show(bushes, found, level.bushes);
      }
      if (up > 25) { grass.visible = false; near.x = Infinity; return; }
      if (Math.hypot(x - near.x, z - near.y) < 4) return;
      const to = level.grassReach + 4, found = [], end = performance.now() + Math.max(1, dt * 60); // a few new blocks per frame
      for (let bz = Math.floor((z - to) / BLOCK); bz <= (z + to) / BLOCK; bz++) for (let bx = Math.floor((x - to) / BLOCK); bx <= (x + to) / BLOCK; bx++) {
        const key = `${bx},${bz}`;
        let list = blocks.get(key);
        if (!list) {
          if (performance.now() > end) return;
          blocks.set(key, list = tuftsIn(bx, bz));
        }
        for (const t of list) { const d = Math.hypot(t.x - x, t.z - z); if (d < to) found.push([d, t]); }
      }
      if (blocks.size > 1500) blocks.clear();
      near.set(x, z);
      show(grass, found, level.tufts);
    });
  },
};

/** Finds the places for the bushes: { list, rough }, where rough(x, z, more) tells whether tall grass grows there. */
function* place(ctx) {
  let data = null;
  ctx.load('roads').then((d) => { data = d; });
  while (!data) yield;
  const list = [], { terrain } = ctx, highway = (s) => HIGHWAYS.has(s.cls), other = (s) => !HIGHWAYS.has(s.cls), high = (s) => s.bridge;
  const wild = (x, z, more) => {
    const h = ctx.nearestRoad(x, z, DEEP + 8 + more, highway);
    return h && !h.seg.bridge && h.dist < h.seg.width / 2 + DEEP + more && h.dist > h.seg.width / 2 + MOWN - more ? h : null;
  };
  const open = (x, z, gap) => terrain.pavedAt(x, z) < 0.35 && terrain.woodAt(x, z) < 0.5 && !terrain.rockAt(x, z) && !ctx.nearestRoad(x, z, ROAD + gap, other)
    && !ctx.nearestRoad(x, z, 12, high) && !ctx.blockedAt(x, z);
  const rough = (x, z, more) => (more ? !!wild(x, z, more) : !!wild(x, z, 0) && open(x, z, -2));
  let n = 0;
  for (const s of data.segments) {
    if (s.t !== 'road' || !HIGHWAYS.has(s.c) || s.tu || s.br) continue;
    const p = s.p;
    let rest = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az, l = Math.hypot(dx, dz);
      for (let d = rest; d < l; d += STEP) {
        for (const side of [-1, 1]) for (let row = 0; row < 8; row++) {
          const key = Math.round(ax + dx * d / l) * 17 + side * 8 + row, key2 = Math.round(az + dz * d / l), off = side * (10 + MOWN * 0.5 + (row + hash(key, key2, 1)) * 4), along = d + (hash(key, key2, 2) - 0.5) * STEP;
          const x = ax + (dx * along - dz * off) / l, z = az + (dz * along + dx * off) / l, t = thicket(x, z);
          if (hash(key, key2, 3) > (t < 0 ? 0.012 : 0.25 + t * 2.2) || !wild(x, z, 0) || !open(x, z, 0)) continue;
          if ([0, 1, 2, 3].some((k) => ctx.blockedAt(x + 3.5 * Math.cos(k * 1.571), z + 3.5 * Math.sin(k * 1.571)))) continue;
          // Low at the edge of a thicket, high within; some are young birches, slim and light.
          const birch = hash(key, key2, 4) < 0.28 && t > 0.2, s = (birch ? 2.6 + 2.2 * hash(key, key2, 5) : 0.9 + 1.7 * hash(key, key2, 5)) * (0.7 + 0.6 * Math.max(0, t));
          const light = 0.95 + 0.45 * hash(key, key2, 6), warm = hash(key, key2, 7);
          list.push({ x, z, s, wide: birch ? 0.7 : 1.25 + 0.5 * hash(key, key2, 8), rot: 6.283 * hash(key, key2, 9), colour: [light * (0.8 + 0.35 * warm), light, light * (0.95 - 0.3 * warm)] });
        }
        if (!(++n % 40)) yield;
      }
      rest = (rest - l) % STEP; if (rest < 0) rest += STEP;
    }
  }
  // Carriageways lie side by side: of two bushes in one spot, one goes.
  const taken = new Set(), kept = list.filter((t) => { const k = `${Math.round(t.x / 1.6)},${Math.round(t.z / 1.6)}`; return !taken.has(k) && taken.add(k); });
  return { list: kept, rough };
}

/** A bush, 1 m high and 1 m wide: photographed branches that lean outwards from the ground, in two tiers. */
function bush(THREE) {
  const pos = [], nor = [], uv = [], col = [], index = [];
  const card = (turn, lean, foot, long, wide, twist, shade) => {
    const out = [Math.cos(turn), Math.sin(turn)], up = [out[0] * Math.sin(lean), Math.cos(lean), out[1] * Math.sin(lean)];
    const a = turn + 1.571 + twist, side = [Math.cos(a), Math.sin(a)], k = pos.length / 3;
    for (const [u, v] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) {
      const x = out[0] * foot[0] + up[0] * long * v + side[0] * wide * u, y = foot[1] + up[1] * long * v, z = out[1] * foot[0] + up[2] * long * v + side[1] * wide * u;
      pos.push(x, y, z);
      const l = Math.hypot(x, 0.55, z);
      nor.push(x / l * 0.8, 0.35 + y * 0.5, z / l * 0.8);
      uv.push(u + 0.5, v);
      const s = shade * (0.5 + 0.62 * Math.min(1, y + 0.1)); // darker inside and below
      col.push(s, s, s);
    }
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  for (let i = 0; i < 6; i++) card(i * 1.047 + 0.3 * hash(i, 1, 1), 0.75 + 0.2 * hash(i, 2, 1), [0.02, -0.03], 0.72 + 0.12 * hash(i, 3, 1), 0.72, 0.5 * (hash(i, 4, 1) - 0.5), 0.9);
  for (let i = 0; i < 6; i++) card(i * 1.047 + 0.52, 0.32 + 0.16 * hash(i, 2, 2), [0.03, 0.08], 0.8 + 0.14 * hash(i, 3, 2), 0.72, 0.9 * (hash(i, 4, 2) - 0.5), 1);
  for (let i = 0; i < 3; i++) card(i * 2.09 + 0.2, 0.1, [0, 0.2], 0.8, 0.68, 0.4, 1.1);
  const g = new THREE.BufferGeometry();
  for (const [name, list, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aUv', uv, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  g.setIndex(index);
  return g;
}

function bushMaterial(THREE, { reach, photo: [, width, anisotropy] }, leaves) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.name = 'verge-bushes';
  m.onBeforeCompile = (s) => {
    s.uniforms.uLeaves = leaves;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aUv;\nvarying vec2 vCard;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        // Slim ones are birches: the second branch of the three in the picture.
        float row = step(length(instanceMatrix[0].xyz) / length(instanceMatrix[1].xyz), 0.8);
        vCard = vec2((aUv.x * 0.98 + 0.01 + row) / 3.0, aUv.y);
        transformed *= smoothstep(${reach.toFixed(1)}, ${(reach * 0.8).toFixed(1)}, distance(instanceMatrix[3].xyz, cameraPosition));
        #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D uLeaves; varying vec2 vCard;`)
      .replace('#include <color_fragment>', `
        vec4 leaf = texture2D(uLeaves, vCard);
        vec2 px = fwidth(vCard) * vec2(${3 * width}.0, ${width}.0);
        // The smaller the picture, the thinner its leaves: keep them as dense as close by.
        if (leaf.a * (1.0 + 0.3 * max(0.0, log2(max(min(px.x, px.y), max(px.x, px.y) / ${anisotropy}.0)))) < 0.42) discard;
        diffuseColor.rgb *= vColor.rgb * mix(vec3(0.085, 0.135, 0.045), vec3(0.14, 0.2, 0.065), step(0.3333, vCard.x)) * leaf.rgb * 2.4;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #ifdef SUN_COLOR
          reflectedLight.indirectDiffuse += 0.25 * SUN_COLOR * BRDF_Lambert(diffuseColor.rgb); // the sun shines through leaves
        #endif`);
  };
  return m;
}

/** A tuft of tall grass, 1 m high: blades that bend outwards, some with a seed head. */
function tuft(THREE) {
  const pos = [], nor = [], col = [];
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, out = 0.12 + 0.3 * hash(i, 1, 9), high = 0.6 + 0.4 * hash(i, 2, 9), w = 0.012 + 0.008 * hash(i, 3, 9), ox = Math.cos(a), oz = Math.sin(a), foot = 0.1 * hash(i, 4, 9);
    const p = (t) => [ox * (foot + out * t * t), high * (t - 0.12 * t * t), oz * (foot + out * t * t)];
    const [b, c, d] = [p(0), p(0.55), p(1)], at = (q, k) => [q[0] - oz * w * k, q[1], q[2] + ox * w * k];
    for (const [q, shade] of [[at(b, 1), 0.45], [at(b, -1), 0.45], [at(c, 0.9), 0.85], [at(b, -1), 0.45], [at(c, -0.9), 0.85], [at(c, 0.9), 0.85], [at(c, 0.9), 0.85], [at(c, -0.9), 0.85], [d, 1.25]]) {
      pos.push(...q); nor.push(ox * 0.3, 0.9, oz * 0.3); col.push(shade, shade, shade);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of Object.entries({ position: pos, normal: nor, color: col })) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return g;
}

function grassMaterial(THREE, reach) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.name = 'verge-grass';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float away = distance(instanceMatrix[3].xyz, cameraPosition);
      transformed.xz *= 1.0 + away * 0.05; // thinner than a pixel otherwise
      transformed *= smoothstep(${reach.toFixed(1)}, ${(reach * 0.7).toFixed(1)}, away);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  return m;
}
