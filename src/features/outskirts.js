// What lies beyond the edge of the map: real hills, woods, lakes, streets and houses, for as far as the haze lets one see.
// The city is cut out along a straight line; this ring (pipeline/build_outskirts.py) is only ever seen from some way off, so a
// house is a box with a roof and windows drawn by its shader, a tree is one crown, and streets are pixels in a map of the ground.
// It arrives after the game is playable. Everything is cut into cells, and far ones draw fewer trees.
import { inflate } from '../core/unpack.js';
import { heightField } from '../core/height-field.js';
import { rng } from '../core/geo.js';
import { beyondUniforms } from './terrain.js';

const CELL = 600;                      // m, what is hidden or shown as a whole
const SOLID = 1000;                    // m beyond the map up to which the bike bumps into houses
const TREES = {                        // spacing of trees in the woods, m, up to so far beyond the map (then the last); the share drawn at a distance
  standard: { spacing: [[200, 9], [700, 13], [Infinity, 21]], all: 700, least: 0.3, end: 3000 },
  cinematic: { spacing: [[300, 8], [900, 11], [Infinity, 18]], all: 1300, least: 0.5, end: 4500 },
};
const HOUSES_END = 4500;               // m
const WOOD = 1;                        // as in KINDS of the pipeline
// Colour of the ground, and how much of the terrain's own grass it hides
const GROUND = [['#6a7744', 0], ['#3c4a26', 0.95], ['#868350', 0.75], ['#6d6a64', 0.8], ['#4b5f6c', 1], ['#7b766e', 0.8]], ROAD = '#55534f';
const WALLS = [
  ['#e6e0d2', '#ddd0a8', '#8a3a2c', '#d8d4cb', '#a9aeac', '#7b3327', '#cbb98a', '#efece4', '#6f7c83'],  // villas
  ['#c9b48a', '#a5694c', '#d5c7a5', '#b8a68a', '#8f5340', '#cfcac0', '#bfae98'],                         // flats
  ['#a9aaa8', '#8c9092', '#c4c1ba', '#6f7678', '#9d6a55', '#b5b0a4'],                                    // halls
];

export default {
  name: 'outskirts',
  order: 60,
  init(ctx) {
    ctx.later('outskirts', (tools) => build(ctx, tools), { standard: true });
  },
};

async function build(ctx, { add, pause }) {
  const res = await fetch(`${import.meta.env.BASE_URL}data/outskirts.bin`, { priority: 'low' });
  if (!res.ok) throw new Error(`data/outskirts.bin: ${res.status}`);
  const data = read(await inflate(await res.arrayBuffer()));
  const { extent_m: [west, south, east, north] } = await ctx.load('meta');
  await pause();
  const { THREE, scene } = ctx, ring = heightField(data), inner = ctx.terrain;
  /** How far beyond the play area, m. */
  const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
  const inGrid = (x, z) => x >= inner.x0 && z >= inner.z0 && x <= inner.x0 + (inner.cols - 1) * inner.cell && z <= inner.z0 + (inner.rows - 1) * inner.cell;
  const heightAt = (x, z) => (inGrid(x, z) ? inner : ring).heightAt(x, z);

  const cells = new Map(); // key -> { x, z, trees: [], pitched: [], flat: [] }
  const cellAt = (x, z) => {
    const c = Math.floor(x / CELL), r = Math.floor(z / CELL), key = c * 1000 + r;
    let cell = cells.get(key);
    if (!cell) cells.set(key, cell = { x: (c + 0.5) * CELL, z: (r + 0.5) * CELL, trees: [], pitched: [], flat: [] });
    return cell;
  };

  const map = await groundMap(ctx, data, pause);
  await sowTrees(ctx, data, cellAt, out, pause);
  for (const { trees } of cells.values()) trees.sort((a, b) => a[5] - b[5]);
  const solid = await placeHouses(data, cellAt, out, pause);

  const group = new THREE.Group();
  group.name = 'outskirts';
  const terrain = await terrainReady(ctx);
  const ground = new THREE.Mesh(ringGeometry(THREE, ring, inner), terrain.children[0].material);
  ground.userData.noTile = true;
  ground.receiveShadow = false;
  ground.renderOrder = terrain.renderOrder;
  group.add(ground);
  const materials = { trees: new THREE.MeshLambertMaterial({ vertexColors: true }), houses: houseMaterial(ctx) };
  const shapes = { trees: crown(THREE), pitched: house(THREE, true), flat: house(THREE, false) };
  const drawn = [];
  let n = 0;
  for (const cell of cells.values()) {
    for (const kind of ['trees', 'pitched', 'flat']) {
      const items = cell[kind];
      if (!items.length) continue;
      const mesh = new THREE.InstancedMesh(shapes[kind], kind === 'trees' ? materials.trees : materials.houses, items.length);
      items.forEach((it, i) => place(mesh, i, it, heightAt));
      mesh.computeBoundingSphere();
      mesh.matrixAutoUpdate = false;
      mesh.userData.noTile = true; // it is a tile already
      mesh.name = `outskirts-${kind}`;
      group.add(mesh);
      drawn.push({ mesh, all: items.length, trees: kind === 'trees', sphere: mesh.boundingSphere });
    }
    if (!(++n % 6)) await pause();
  }
  const limits = TREES[ctx.quality], last = new THREE.Vector3(Infinity, 0, 0);
  let lastFog = 0;
  const choose = () => {
    const eye = ctx.camera.position, fog = scene.fog?.far ?? Infinity;
    if (eye.distanceToSquared(last) < 400 && Math.abs(fog - lastFog) < 50) return;
    last.copy(eye); lastFog = fog;
    for (const { mesh, all, trees, sphere } of drawn) {
      const d = Math.max(0, eye.distanceTo(sphere.center) - sphere.radius - 20);
      mesh.visible = d < Math.min(fog, trees ? limits.end : HOUSES_END);
      if (trees) mesh.count = Math.ceil(all * Math.max(limits.least, Math.min(1, limits.all / Math.max(d, 1))));
    }
  };
  choose();
  await add(group);
  // From here on the ring is there: the ground beyond the height grid makes way, and the map colours what is left of it.
  foldApron(terrain, inner);
  inner.beyond = ring.heightAt;
  const { beyondMap, beyondArea } = beyondUniforms(THREE);
  beyondMap.value = map;
  beyondArea.value.set(data.x0, data.z0, 1 / (data.width * data.pixel), 1 / (data.height * data.pixel));
  ctx.onUpdate(choose);
  for (const r of solid) ctx.addCollider(r, 'outskirts');
  ctx.stats.outskirts = { houses: data.houses, trees: drawn.reduce((n, d) => n + (d.trees ? d.all : 0), 0), cells: cells.size };
}

/** outskirts.bin, inflated: see pipeline/build_outskirts.py. */
function read(buf) {
  const bytes = new Uint8Array(buf);
  let at = bytes.indexOf(10) + 1;
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(0, at)));
  const take = (n) => bytes.subarray(at, at += n);
  const wide = (n) => { const low = take(n), high = take(n); return Uint16Array.from(low, (v, i) => v | high[i] << 8); };
  const { cols, rows } = head, d = wide(cols * rows), h = new Float32Array(cols * rows), above = new Int32Array(cols);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0, left = 0, corner = 0; c < cols; c++, i++) {
    const up = above[c];
    left += up - corner + (d[i] >> 1 ^ -(d[i] & 1));
    corner = up;
    h[i] = (above[c] = left) * head.scale;
  }
  const ground = take(head.width * head.height), n = head.houses, x = wide(n), z = wide(n);
  for (let i = 1; i < n; i++) z[i] += z[i - 1]; // wraps around at 65536, as intended
  return { ...head, h, ground, x, z, w: take(n), d: take(n), angle: take(n), tall: take(n), kind: take(n) };
}

/** The ground from above as a texture: colour, and in alpha how much of the grass it hides. */
async function groundMap({ THREE, renderer }, { ground, width, height }, pause) {
  const pixels = new Uint8Array(width * height * 4), rgb = (c) => { const v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; };
  const table = new Uint32Array(256), bytes = new Uint8Array(table.buffer), road = rgb(ROAD), out = new Uint32Array(pixels.buffer);
  for (let v = 0; v < 256; v++) {
    const [c, hides] = GROUND[Math.min(v & 7, 5)], share = (v >> 3 & 3) / 3, a = share + hides * (1 - share), base = rgb(c);
    for (let j = 0; j < 3; j++) bytes[v * 4 + j] = a ? (road[j] * share + base[j] * hides * (1 - share)) / a : base[j];
    bytes[v * 4 + 3] = a * 255;
  }
  for (let r = 0; r < height; r++) {
    for (let i = r * width, end = i + width; i < end; i++) out[i] = table[ground[i]];
    if (r % 300 === 299) await pause();
  }
  const t = new THREE.DataTexture(pixels, width, height);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  renderer.initTexture(t);
  return t;
}

/** Trees where the map has them, and woods filled up. In each cell in random order, so that any first part of them is a fair sample. */
async function sowTrees(ctx, { ground, width, height, pixel, x0, z0 }, cellAt, out, pause) {
  const random = rng(4711), { spacing } = TREES[ctx.quality];
  const put = (x, z, wide, wood) => {
    // Woods here are oak and birch with spruce and pine between them, in groups.
    const grove = Math.sin(x * 0.011 + 2 * Math.sin(z * 0.007)) * Math.sin(z * 0.013 + 2 * Math.sin(x * 0.009));
    const spruce = wood && random() < 0.38 + grove * 0.5, tall = (spruce ? 11 : 9) * (0.7 + 0.6 * random());
    cellAt(x, z).trees.push([x, z, wide * (spruce ? 0.62 : 1) * (0.8 + 0.4 * random()), tall, spruce ? 1 : 0, random(), random() * 6.28]);
  };
  for (let r = 0; r < height; r++) {
    const z = z0 + (r + 0.5) * pixel;
    for (let c = 0; c < width; c++) {
      const v = ground[r * width + c];
      if (!v) continue;
      const wood = (v & 7) === WOOD;
      if (!wood && !(v & 32)) continue;
      const x = x0 + (c + 0.5) * pixel, away = out(x, z);
      if (!away) continue;
      if (!wood) { if (away < 1500 || random() < 0.4) put(x + (random() - 0.5) * pixel, z + (random() - 0.5) * pixel, 6, false); continue; }
      if (v & 24) continue; // a road
      const step = spacing.find(([m]) => away < m)[1];
      if (random() < (pixel / step) ** 2) put(x + (random() - 0.5) * pixel, z + (random() - 0.5) * pixel, step * 0.95, true);
    }
    if (r % 60 === 59) await pause();
  }
}

/** Sorts the houses into cells. Returns the outlines of those that one can ride to. */
async function placeHouses({ houses, unit, x0, z0, x, z, w, d, angle, tall, kind }, cellAt, out, pause) {
  const solid = [];
  for (let i = 0; i < houses; i++) {
    const px = x0 + x[i] * unit, pz = z0 + z[i] * unit, turn = angle[i] / 256 * Math.PI, long = w[i] * unit, short = d[i] * unit, high = tall[i] / 4;
    const pitched = kind[i] !== 2 && short < 15 && high < 16, eaves = pitched ? Math.max(2.3, high - short * 0.2) : high;
    cellAt(px, pz)[pitched ? 'pitched' : 'flat'].push([px, pz, long, eaves, kind[i], (i * 0.61803) % 1, turn, short]);
    if (out(px, pz) < SOLID) {
      const c = Math.cos(turn), s = -Math.sin(turn), ring = new Float64Array(8);
      [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], k) => { ring[k * 2] = px + (a * long * c - b * short * s) / 2; ring[k * 2 + 1] = pz + (a * long * s + b * short * c) / 2; });
      solid.push(ring);
    }
    if (i % 5000 === 4999) await pause();
  }
  return solid;
}

let spare = null;
/** Writes one tree or house into an instanced mesh. */
function place(mesh, i, [x, z, wide, tall, kind, luck, turn, deep], heightAt) {
  const m = mesh.instanceMatrix.array, k = i * 16, c = Math.cos(turn), s = Math.sin(turn), D = deep ?? wide;
  let y = heightAt(x, z);
  if (deep) y = Math.min(y, heightAt(x + c * wide / 2, z - s * wide / 2), heightAt(x - c * wide / 2, z + s * wide / 2)) - 0.2; // no gap below a wall on a slope
  m[k] = c * wide; m[k + 2] = -s * wide; m[k + 5] = tall; m[k + 8] = s * D; m[k + 10] = c * D;
  m[k + 12] = x; m[k + 13] = y; m[k + 14] = z; m[k + 15] = 1;
  spare ??= new mesh.material.color.constructor();
  if (deep) { const list = WALLS[kind]; spare.set(list[Math.floor(luck * list.length)]); } else {
    spare.set(kind ? '#384e37' : luck < 0.6 ? '#4f6b38' : '#6b8149').multiplyScalar(0.8 + 0.4 * (luck * 7 % 1));
  }
  mesh.setColorAt(i, spare);
}

/** One crown, 1 m wide and 1 m high: darker below. */
function crown(THREE) {
  const g = new THREE.IcosahedronGeometry(0.5, 1), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), lump = 1 + 0.16 * Math.sin(x * 13 + z * 7) * Math.cos(y * 11 + x * 5);
    p.setXYZ(i, x * lump * (1 - y * 0.35), (y + 0.5) * 0.95 + 0.05, z * lump * (1 - y * 0.35));
    const shade = 0.55 + 0.6 * (y + 0.5);
    col.push(shade, shade, shade);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.deleteAttribute('uv');
  return g;
}

/** A box, 1 x 1 x 1 m, standing on the ground. `rise` of a vertex: 1 = the ridge, which the shader lifts in proportion to the depth. */
function house(THREE, pitched) {
  const pos = [], nor = [], rise = [];
  const face = (n, ...v) => { for (const [x, y, z, r = 0] of v) { pos.push(x, y, z); nor.push(...n); rise.push(r); } };
  const quad = (n, a, b, c, d) => face(n, a, b, c, a, c, d);
  const a = 0.5;
  for (const s of [1, -1]) {
    quad([0, 0, s], [-a * s, -0.3, a * s], [a * s, -0.3, a * s], [a * s, 1, a * s], [-a * s, 1, a * s]);
    quad([s, 0, 0], [a * s, -0.3, a * s], [a * s, -0.3, -a * s], [a * s, 1, -a * s], [a * s, 1, a * s]);
    if (!pitched) continue;
    face([s, 0, 0], [a * s, 1, a * s], [a * s, 1, -a * s], [a * s, 1, 0, 1]);
    quad([0, 1, s], [-0.53 * s, 1, 0.55 * s, -0.1], [0.53 * s, 1, 0.55 * s, -0.1], [0.53 * s, 1, 0, 1], [-0.53 * s, 1, 0, 1]);
  }
  if (!pitched) quad([0, 1, 0], [-a, 1, a], [a, 1, a], [a, 1, -a], [-a, 1, -a]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('rise', new THREE.Float32BufferAttribute(rise, 1));
  return g;
}

const RISE = 0.36; // m the ridge is above the eaves, per m of depth

function houseMaterial(ctx) {
  const mat = new ctx.THREE.MeshLambertMaterial();
  mat.onBeforeCompile = (s) => {
    s.uniforms.uNight = ctx.sky.uniforms.night;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float rise;
        varying vec3 vWall; // m along the wall, m up; how much of a roof this is
        varying vec3 vSize; // m: length of this wall, its height; a random number`)
      .replace('#include <beginnormal_vertex>', `vec3 size = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vec3 objectNormal = normal;
        bool sloping = normal.y > 0.5 && abs(normal.z) > 0.5;
        if (sloping) objectNormal = vec3(0.0, size.y, normal.z * ${(RISE * 2).toFixed(2)} * size.z);`)
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        transformed.y += rise * ${RISE} * size.z / size.y;
        bool side = abs(normal.x) > 0.5;
        vWall = vec3((side ? position.z : position.x) * (side ? size.z : size.x), transformed.y * size.y, normal.y > 0.5 ? 1.0 : 0.0);
        vSize = vec3(side ? size.z : size.x, size.y, fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight;
        varying vec3 vWall, vSize;
        float lit = 0.0;
        float inBar(float t, float half_, float px) { return 1.0 - smoothstep(half_ - px * 0.5, half_ + px * 0.5, abs(t)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float px = max(fwidth(vWall.x), 0.001), py = max(fwidth(vWall.y), 0.001);
        if (vWall.z > 0.5) {
          float luck = vSize.z;
          diffuseColor.rgb = luck < 0.45 ? vec3(0.27, 0.105, 0.065) : luck < 0.75 ? vec3(0.055, 0.056, 0.06) : luck < 0.9 ? vec3(0.14, 0.13, 0.12) : vec3(0.2, 0.09, 0.07);
          diffuseColor.rgb *= 0.85 + 0.4 * fract(luck * 17.0);
        } else if (vWall.y < vSize.y - 0.3) {
          // Rows of windows, that melt into a grey average where they are smaller than a pixel.
          float bays = max(1.0, floor(vSize.x / 3.1)), storeys = max(1.0, floor(vSize.y / 2.7 + 0.1));
          vec2 at = vec2((vWall.x / vSize.x + 0.5) * bays, vWall.y / vSize.y * storeys), id = floor(at), wide = vec2(vSize.x / bays, vSize.y / storeys);
          vec2 d = (at - id - vec2(0.5, 0.55)) * wide;
          float pane = inBar(d.x, 0.62, px) * inBar(d.y, 0.68, py), dim = smoothstep(0.8, 2.5, max(px, py));
          pane = mix(pane, 0.2, dim) * step(0.0, vWall.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.055, 0.065), pane * 0.85);
          float on = step(0.62, fract(sin(dot(id + vSize.z * 91.0, vec2(41.3, 289.1))) * 43758.5453));
          lit = pane * mix(on, 0.38, dim) * uNight;
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.62, 0.28) * lit * 0.55;');
  };
  mat.customProgramCacheKey = () => 'outskirts-houses';
  return mat;
}

/** The hills beyond the height grid of the city, meeting it edge to edge. */
function ringGeometry(THREE, ring, inner) {
  const { cols, rows, cell, x0, z0, h } = ring, n = cols * rows, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
  const low = new THREE.Color('#6a7744').toArray(), left = Math.round((inner.x0 - x0) / cell), top = Math.round((inner.z0 - z0) / cell);
  const right = left + Math.round((inner.cols - 1) * inner.cell / cell), bottom = top + Math.round((inner.rows - 1) * inner.cell / cell);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    pos[i * 3] = x0 + c * cell; pos[i * 3 + 1] = h[i] - 0.1; pos[i * 3 + 2] = z0 + r * cell;
    ring.normalAt(x0 + c * cell, z0 + r * cell, nor, i * 3);
    for (let j = 0; j < 3; j++) col[i * 3 + j] = low[j];
    if (r === rows - 1 || c === cols - 1 || (c >= left && c < right && r >= top && r < bottom)) continue;
    idx.push(i, i + cols, i + 1, i + 1, i + cols, i + cols + 1);
  }
  const g = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries({ position: pos, normal: nor, color: col })) g.setAttribute(k, new THREE.BufferAttribute(a, 3));
  g.setAttribute('paved', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  g.setIndex(idx);
  return g;
}

/** The terrain's group, once its worker has filled the tiles. */
async function terrainReady(ctx) {
  const group = ctx.scene.getObjectByName('terrain');
  while (!group.children.every((m) => m.geometry.index)) await new Promise((r) => setTimeout(r, 200));
  return group;
}

/** The terrain goes on level for some way beyond its height grid. Folds that down into a skirt, which hides the joint. */
function foldApron(terrain, { x0, z0, cols, rows, cell }) {
  const x1 = x0 + (cols - 1) * cell, z1 = z0 + (rows - 1) * cell;
  for (const { geometry } of terrain.children) {
    const p = geometry.attributes.position, a = p.array;
    let some = false;
    for (let i = 0; i < a.length; i += 3) {
      const x = Math.min(Math.max(a[i], x0), x1), z = Math.min(Math.max(a[i + 2], z0), z1);
      if (x === a[i] && z === a[i + 2]) continue;
      a[i] = x; a[i + 2] = z; a[i + 1] -= 6;
      some = true;
    }
    if (some) { p.needsUpdate = true; geometry.computeBoundingSphere(); }
  }
}
