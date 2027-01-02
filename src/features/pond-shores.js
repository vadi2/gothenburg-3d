// The edge between still water and land: wet earth, sedge and reeds round ponds and lakes, a stone rim round pools.
// Where the reeds round the water stand is made up; the outlines of the water are from the map, those of REED_BEDS from the photo. In Slottsskogen, where many people walk, the shores are
// as the city's aerial photo of 2025 (CC0) has them (T46): trodden earth and a row of stones, tufts of sedge, and reeds in the east of Ödledammen alone.
import { distSqToSegment, flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { isSunk } from '../core/low-water.js';
import { poolWater } from '../bridges/harbour-pool.js';
import { PLASKIS } from './paddling-pool.js';
import { NACKROS_BEACH } from '../yards/nackros-play.js';
import { REED_BEDS, WATER_REEDS } from '../yards/park-ground.js';
import { gardenPool } from '../yards/pools.js';
import { isFriesBasin } from '../yards/doktor-fries-torg.js';
import { stoneMaterial, stoneShape } from '../yards/water-stones.js';

const NATURAL = new Set(['pond', 'lake', 'reservoir']), BUILT = new Set(['reflecting_pool', 'swimming_pool']);
const SEALS = 'Säldammen'; // a pond on the map, but a basin of concrete
// No reeds: how many out of ten of the stones along the water are there. Näckrosdammen is the one by Näckrosen: that of the same name in Änggårdsbergen is a lake on the map.
const TRODDEN = { 'Stora dammen': 8, Hjorthagsdammen: 8, 'Lilla dammen': 8, Fågeldammen: 6, Karlsrodammen: 0, Alpdammen: 0, 'August Kobbs damm': 5, Hästhagsdammen: 0, Ödledammen: 3, Näckrosdammen: 0 };
const isMire = (w) => w.n === 'Näckrosdammen' && w.c === 'lake'; // its islands are sedge from shore to shore
const troddenOf = (w) => (isMire(w) ? undefined : TRODDEN[w.n]);
const STONES = 0.9; // m between the two stones at each point of the shore
export const UP = 0.05; // m that the water of the city lies above the ground
const STEP = 2.2;       // m between points along the shore
const BEACH = NACKROS_BEACH.flat(); // no reeds here
const CLUMPS = 0.75;    // m from one clump to the next in a bed away from the shore
const RIM = 0.35, RIM_UP = 0.1, HIGH_RIM = { Spegeldammen: 0.2, Hagabassängen: 0.35 }; // m, width and height of a stone rim
// Across the wet edge, from the water to the land: [m outwards, how much it hides, brightness].
const ACROSS = [[-0.8, 0, 0.55], [-0.08, 0.6, 0.6], [0.16, 0.7, 0.95], [0.7, 0, 1.25]], WORN = [[-0.8, 0, 0.55], [-0.08, 0.7, 0.6], [0.9, 0.75, 1.1], [2.6, 0, 1.35]];
const PLANTS = [
  { name: 'reeds', blades: 9, tall: 1.7, wide: 0.02, lean: 0.22, spread: 0.32, colour: '#8d9a4c', heads: 1 },
  { name: 'sedge', blades: 14, tall: 0.62, wide: 0.012, lean: 0.75, spread: 0.16, colour: '#76903c', heads: 0 },
];

export default {
  name: 'pond-shores',
  order: 45, // roads and paths are known by now
  async init(ctx) {
    const { THREE } = ctx, { water } = await ctx.load('water');
    const wet = { pos: [], col: [], idx: [] }, stone = [], stands = PLANTS.map(() => []), boulders = [];
    const rnd = random(11);
    for (const w of water) {
      // Stora dammen is plain "water" on the map; the small ones of that kind are fountains.
      if (!w.r || poolWater(w) || !(NATURAL.has(w.c) || BUILT.has(w.c) || w.c === 'water' && size(w.r[0]) > 1000)) continue;
      if (w.n === PLASKIS || gardenPool(w) || isSunk(w) || isFriesBasin(w)) continue; // have a rim of their own
      w.r.forEach((ring, hole) => {
        const shore = walk(flatToXZArray(ring), hole > 0);
        if (w.n === SEALS) rim(ctx, shore, RIM_UP, stone, false);
        else if (BUILT.has(w.c)) rim(ctx, shore, HIGH_RIM[w.n] ?? RIM_UP, stone);
        else overgrow(ctx, shore, wet, stands, rnd, false, troddenOf(w) !== undefined);
        if (troddenOf(w)) boulders.push(stonesAlong(ctx, shore, troddenOf(w) / 10));
        if (hole && isMire(w)) fill(ctx, flatToXZArray(ring), stands[1], rnd);
      });
    }

    for (const ring of [...REED_BEDS, ...WATER_REEDS]) fill(ctx, ring.flat(), stands[0], rnd);
    stonesOf(ctx, boulders.filter((spots) => spots.length));

    const { edge, plants } = growth(ctx);
    add(ctx, edge(wet), 'pond-edge');

    const kerb = new THREE.BufferGeometry();
    kerb.setAttribute('position', new THREE.Float32BufferAttribute(stone, 3));
    kerb.computeVertexNormals();
    add(ctx, new THREE.Mesh(kerb, ctx.materials.cover(new THREE.MeshLambertMaterial({ name: 'stone rim', color: '#a39d92' }), 'granite-slabs')), 'pool-rim');

    for (const mesh of plants(stands, rnd)) add(ctx, mesh, mesh.material.name, ctx.quality === 'cinematic'); // thin blades in front of each other: many costly look-ups for little
    ctx.stats.pondPlants = stands[0].length + stands[1].length;
  },
};

/** What grows along `shore`, points as walk() gives them: added to wet and stands, for growth(). open: it is a part of a shore, and does not end where it began. trodden: bare earth and tufts of sedge. */
export function overgrow(ctx, shore, wet, stands, rnd, open = false, trodden = false) {
  for (const p of shore) { p.path = pathNear(ctx, p.x, p.z); p.cut ||= atEdge(p); }
  wetEdge(ctx, shore, wet, rnd, open, trodden ? WORN : ACROSS);
  plant(ctx, shore, stands, rnd, trodden);
}

/** The meshes for that: edge(wet) and plants(stands, rnd), one mesh each of reeds and of sedge. All made here share their materials and shapes. */
export function growth({ THREE }) {
  const mud = new THREE.MeshLambertMaterial({ name: 'wet earth', color: '#72603f', vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 });
  const kinds = PLANTS.map((p) => [clump(THREE, p), bladeMaterial(THREE, p.name)]);
  const at = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), scale = new THREE.Vector3(), place = new THREE.Vector3(), tint = new THREE.Color();
  return {
    edge(wet) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(wet.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(wet.pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(wet.col, 4));
      g.setIndex(wet.idx);
      return new THREE.Mesh(g, mud);
    },
    plants: (stands, rnd) => kinds.map(([shape, material], k) => {
      const mesh = new THREE.InstancedMesh(shape, material, stands[k].length);
      stands[k].forEach(([x, y, z, s], i) => {
        mesh.setMatrixAt(i, at.compose(place.set(x, y - 0.06, z), turn.setFromAxisAngle(up, rnd() * 6.283), scale.set(s, s * (0.85 + 0.3 * rnd()), s)));
        mesh.setColorAt(i, tint.setRGB(0.9 + 0.3 * rnd(), 0.95 + 0.12 * rnd(), 0.8 + 0.3 * rnd()));
      });
      return mesh;
    }),
  };
}

/** Lit from above on both sides: the backs of the blades would be black. */
function bladeMaterial(THREE, name) {
  const m = new THREE.MeshLambertMaterial({ name, vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  return m;
}

/** m² inside a ring in decimetres. */
function size(r) {
  let sum = 0;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) sum += r[j] * r[i + 1] - r[i] * r[j + 1];
  return Math.abs(sum) / 200;
}

function add(ctx, mesh, name, shaded = true) {
  mesh.name = name;
  mesh.receiveShadow = shaded;
  ctx.scene.add(mesh);
}

export function random(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

/** Points along a closed ring, no more than STEP apart, as {x, z, nx, nz, corner}: n points away from the water. */
export function walk(xz, island) {
  const n = xz.length, ends = [], out = [];
  let turned = 0;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    turned += xz[j] * xz[i + 1] - xz[i] * xz[j + 1];
    if (Math.hypot(xz[i] - xz[j], xz[i + 1] - xz[j + 1]) > 0.05) ends.push([xz[i], xz[i + 1]]);
  }
  const side = (turned > 0) === island ? -1 : 1, m = ends.length;
  const normal = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [side * (b[1] - a[1]) / l, -side * (b[0] - a[0]) / l]; };
  for (let i = 0; i < m; i++) {
    const a = ends[i], b = ends[(i + 1) % m], here = normal(a, b), before = normal(ends[(i + m - 1) % m], a);
    // A mitre keeps the width at a corner, up to a limit.
    const nx = here[0] + before[0], nz = here[1] + before[1];
    const k = 2 / Math.max(nx * nx + nz * nz, 1);
    out.push({ x: a[0], z: a[1], nx: nx * k, nz: nz * k, corner: true });
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP);
    for (let s = 1; s < steps; s++) out.push({ x: a[0] + (b[0] - a[0]) * s / steps, z: a[1] + (b[1] - a[1]) * s / steps, nx: here[0], nz: here[1], corner: false });
  }
  return out;
}

/** On the straight line where the map cuts a lake: water goes on there, see far-shores.js. */
const atEdge = ({ x, z }) => Math.min(Math.abs(x + 3973), Math.abs(x - 3759), Math.abs(z + 2538), Math.abs(z - 4141)) < 0.3; // extent_m in meta.json

/** m from the edge of the nearest path or street: they cross ponds on footbridges, where neither mud nor reeds belong. */
function pathNear(ctx, x, z) {
  let near = Infinity;
  ctx.nearestRoad(x, z, 6, (s) => { // looks at every street around, and none of them is the one
    const p = s.xz;
    for (let i = 0; i < p.length - 2; i += 2) near = Math.min(near, Math.sqrt(distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3])) - (s.width || 3) / 2);
    return false;
  });
  return near;
}

function wetEdge(ctx, shore, { pos, col, idx }, rnd, open, across) {
  const first = pos.length / 3, w = across.length, n = shore.length;
  const from = idx.length;
  shore.forEach((p, i) => {
    const wide = 0.7 + 0.6 * rnd(), clear = p.path < 0.4 ? 0 : 0.8 + 0.2 * rnd();
    for (const [out, hides, light] of across) {
      const x = p.x + p.nx * out * wide, z = p.z + p.nz * out * wide;
      pos.push(x, ctx.heightAt(x, z) + 0.02, z);
      col.push(light, light, light, p.cut ? 0 : hides * clear);
    }
    if (!open || i < n - 1) for (let k = 0; k < w - 1; k++) {
      const a = first + i * w + k, b = first + ((i + 1) % n) * w + k;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  });
  // Seen from above whichever way the ring runs.
  const [a, b, c] = idx.slice(-6, -3).map((v) => 3 * v);
  if ((pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a]) - (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) < 0) {
    for (let i = from; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  }
}

/** `level`: as high all round. Säldammen lies on a slope, where such a rim would be a wall: there it follows the ground. */
function rim(ctx, shore, up, out, level = true) {
  const p = level ? shore.filter((q) => q.corner) : shore, n = p.length;
  if (n < 3) return;
  const ground = p.map((q) => ctx.heightAt(q.x, q.z)), highest = Math.max(...ground), tops = ground.map((y) => (level ? highest : y) + up);
  const quad = (a, b, c, d) => out.push(...a, ...b, ...c, ...a, ...c, ...d);
  const face = (a, b, wide, y0, topA, topB, away) => {
    const at = (q, y) => [q.x + q.nx * wide, y, q.z + q.nz * wide];
    const [k, l, topK, topL] = away === turns ? [b, a, topB, topA] : [a, b, topA, topB];
    quad(at(k, y0), at(l, y0), at(l, topL), at(k, topK));
  };
  const u = p[0], v = p[1], turns = (v.x - u.x) * u.nz - (v.z - u.z) * u.nx < 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = p[i], b = p[j], y = Math.min(ground[i], ground[j]) - 0.3;
    face(a, b, 0, y, tops[i], tops[j], false);
    face(a, b, RIM, y, tops[i], tops[j], true);
    const i0 = [a.x, tops[i], a.z], i1 = [b.x, tops[j], b.z], o0 = [a.x + a.nx * RIM, tops[i], a.z + a.nz * RIM], o1 = [b.x + b.nx * RIM, tops[j], b.z + b.nz * RIM];
    if (turns) quad(i0, i1, o1, o0); else quad(i0, o0, o1, i1);
  }
}

/** Clumps all over a ring. */
function fill(ctx, ring, stand, rnd) {
  const { minx, minz, maxx, maxz } = ringBounds(ring);
  for (let x = minx; x < maxx; x += CLUMPS) for (let z = minz; z < maxz; z += CLUMPS) {
    const px = x + rnd() * CLUMPS, pz = z + rnd() * CLUMPS;
    if (pointInRing(px, pz, ring)) stand.push([px, ctx.heightAt(px, pz), pz, 0.7 + 0.5 * rnd()]);
  }
}

/** Stones along the water, `share` of them there, as [x, z, half its width, luck]. */
function stonesAlong(ctx, shore, share) {
  const spots = [], rnd = random(29);
  for (const p of shore) for (const along of [-0.5 * STONES, 0.5 * STONES]) {
    const out = 0.25 * (rnd() - 0.4), x = p.x + p.nx * out - p.nz * along, z = p.z + p.nz * out + p.nx * along, size = 0.16 + 0.24 * rnd() ** 2, luck = rnd();
    if (rnd() < share && p.path > 0.8 && !ctx.blockedAt(p.x + p.nx, p.z + p.nz)) spots.push([x, z, size, luck]);
  }
  return spots;
}

/** One mesh a pond, so that those behind the eye cost nothing. */
function stonesOf(ctx, ponds) {
  const { THREE } = ctx, shape = stoneShape(THREE), material = stoneMaterial(ctx, 'shore stones', ponds.map((spots) => spots[0]));
  const m = new THREE.Matrix4(), turn = new THREE.Quaternion(), tilt = new THREE.Euler(), tint = new THREE.Color(), place = new THREE.Vector3(), scale = new THREE.Vector3();
  for (const spots of ponds) {
    const mesh = new THREE.InstancedMesh(shape, material, spots.length);
    spots.forEach(([x, z, r, luck], i) => {
      turn.setFromEuler(tilt.set(0.3 * (luck - 0.5), luck * 40, 0.3 * ((luck * 7) % 1 - 0.5)));
      mesh.setMatrixAt(i, m.compose(place.set(x, ctx.heightAt(x, z) + 0.02, z), turn, scale.set(r * (1 + 0.5 * ((luck * 13) % 1)), r * 0.7, r)));
      mesh.setColorAt(i, tint.set('#8f877a').multiplyScalar(0.65 + 0.45 * ((luck * 17) % 1)));
    });
    mesh.castShadow = true;
    add(ctx, mesh, 'shore-stones');
  }
}

/** Reeds stand in the water in long beds, sedge fringes the bank between them, and some of the shore is left open. */
function plant(ctx, shore, stands, rnd, trodden) {
  const phase = rnd() * 6.283, around = shore.length * STEP;
  if (around < 25) return; // a garden pond
  shore.forEach((p, i) => {
    const m = i * STEP, bed = Math.sin(m * 0.11 + phase) + 0.7 * Math.sin(m * 0.043 + 2 * phase) + 0.3 * Math.sin(m * 0.7);
    const kind = trodden ? (bed > 0.4 ? 1 : -1) : bed > 0.75 ? 0 : bed > -0.45 ? 1 : -1;
    if (kind < 0 || p.path < 1.3 || pointInRing(p.x + p.nx * 0.5, p.z + p.nz * 0.5, BEACH)) return;
    for (let k = kind ? 2 : 7; k > 0; k--) {
      if (kind && rnd() < 0.35) continue;
      const out = kind ? 0.35 * (rnd() - 0.5) : 0.1 - 1.7 * rnd(), along = (rnd() - 0.5) * STEP;
      const x = p.x + p.nx * out - p.nz * along, z = p.z + p.nz * out + p.nx * along;
      const size = 0.7 + 0.5 * rnd();
      if (!p.cut) stands[kind].push([x, ctx.heightAt(x, z), z, size]);
    }
  });
}

/** One clump: bent blades of two triangles, dark at the foot. Reed mace carries brown heads. */
export function clump(THREE, { blades, tall, wide, lean, spread, colour, heads }) {
  const pos = [], nor = [], col = [], c = new THREE.Color(colour), head = new THREE.Color('#4b2f1b'), rnd = random(5);
  const tri = (pts, shades, base) => pts.forEach((p, i) => { pos.push(...p); nor.push(0, 1, 0); col.push(base.r * shades[i], base.g * shades[i], base.b * shades[i]); });
  for (let b = 0; b < blades; b++) {
    const a = rnd() * 6.283, r = spread * Math.sqrt(rnd()), t = rnd() * 6.283, h = tall * (0.6 + 0.4 * rnd()), l = lean * h * (0.4 + 0.6 * rnd()), w = wide * (0.8 + 0.5 * rnd());
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r, sx = Math.cos(t) * w, sz = Math.sin(t) * w, dx = -Math.sin(t) * l, dz = Math.cos(t) * l;
    const mid = [fx + dx * 0.3, h * 0.6, fz + dz * 0.3], m0 = [mid[0] - sx * 0.8, mid[1], mid[2] - sz * 0.8], m1 = [mid[0] + sx * 0.8, mid[1], mid[2] + sz * 0.8];
    const f0 = [fx - sx, 0, fz - sz], f1 = [fx + sx, 0, fz + sz], tip = [fx + dx, h * (1 - 0.2 * lean), fz + dz];
    tri([f0, f1, m1], [0.45, 0.45, 0.9], c); tri([f0, m1, m0], [0.45, 0.9, 0.9], c); tri([m0, m1, tip], [0.9, 0.9, 1.35], c);
    if (b < heads) for (const q of [0, 1.05, 2.1]) { // three crossed strips look round
      const hx = Math.cos(q) * 0.013, hz = Math.sin(q) * 0.013, y0 = tip[1] - 0.05, y1 = tip[1] + 0.15;
      tri([[tip[0] - hx, y0, tip[2] - hz], [tip[0] + hx, y0, tip[2] + hz], [tip[0] + hx, y1, tip[2] + hz]], [1, 1, 1], head);
      tri([[tip[0] - hx, y0, tip[2] - hz], [tip[0] + hx, y1, tip[2] + hz], [tip[0] - hx, y1, tip[2] - hz]], [1, 1, 1], head);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
