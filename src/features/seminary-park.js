// Seminarieparken: the walk under trees trained over black iron hoops, with drops of glass hanging in it, and the dug beds along the paths
// behind their low fence of iron arches. Where: src/yards/seminary.js. Built when the rider first comes near; the leaves are those of the
// hedges (yards.js), the flowers those of Trädgårdsföreningen (park-beds.js). The cherries are trees.js.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../core/geo.js';
import { likeMesh } from '../core/warm-programs.js';
import { shrub, sprays } from '../yards/plants.js';
import { ARBOUR, BEDS, CLIPPED, along } from '../yards/seminary.js';
import { flower, flowerMaterial, moundMaterial } from './park-beds.js';

const MIDDLE = [-711, 1755], BUILD = 260;            // m
const LEVELS = { standard: { small: 75, many: 260, dense: 3.2 }, cinematic: { small: 170, many: 800, dense: 9 } }; // small: m to which fence and flowers are drawn; many: sprays per piece; dense: plants per m2
const INSIDE = 34;                                   // m from the middle of the arbour to which its loose leaves and its glass are drawn in Standard; Cinematic: twice
const PIECE = 2.4;                                   // m of arbour: two hoops and a pair of trees
const IRON = [0.012, 0.012, 0.013], BARK = [0.075, 0.056, 0.04], LEAF = [0.24, 0.39, 0.12];
const PETALS = [[0.72, 0.7, 0.62], [0.1, 0.17, 0.05], [0.12, 0.2, 0.06], [0.3, 0.16, 0.42], [0.72, 0.7, 0.62], [0.09, 0.15, 0.05]]; // white, lilac, and plants not in flower
const DROP = { high: 0.28, wide: 0.21 };             // m, a drop of glass; read off a photo beside the hoops
const ARCH = { wide: 0.34, high: 0.5, step: 0.27 };  // m, the fence

export default {
  name: 'seminary-park',
  order: 99,
  init(ctx) {
    const { THREE, scene, camera, terrain } = ctx, level = LEVELS[ctx.quality] ?? LEVELS.standard;
    if (!terrain) return;
    const iron = new THREE.MeshLambertMaterial({ vertexColors: true }), soil = moundMaterial(THREE), petals = flowerMaterial(THREE);
    ctx.prepare(likeMesh(petals));
    ctx.sky?.onChange?.((sky) => { for (const m of [iron, soil, petals]) m.color.setScalar(sky.rain ? 0.72 : 1); });
    const m4 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    const set = (geometry, material, name, places, shadow, tint) => {
      const mesh = new THREE.InstancedMesh(geometry, material, places.length);
      places.forEach((p, i) => { mesh.setMatrixAt(i, p); if (tint) mesh.setColorAt(i, new THREE.Color(...(typeof tint === 'function' ? tint(i) : tint))); });
      Object.assign(mesh, { name, castShadow: shadow, receiveShadow: true });
      mesh.userData.noTile = true;
      mesh.computeBoundingSphere();
      scene.add(mesh);
      return mesh;
    };
    /** At x, z, looking along dx, dz, leaning with the ground over `long` m. */
    const stand = (x, z, dx, dz, long, wide = 1, high = 1) => {
      const h = (k) => ctx.heightAt(x + dx * long * k, z + dz * long * k), rise = long ? (h(0.5) - h(-0.5)) / long : 0;
      return new THREE.Matrix4().copy(m4.makeBasis(X.set(-dz * wide, 0, dx * wide), Y.set(0, high, 0), Z.set(dx, rise, dz)).setPosition(x, long ? (h(0.5) + h(-0.5)) / 2 : ctx.heightAt(x, z), z));
    };
    const small = [];
    let built = false, leaves = null, bodies = [], glasses = null;

    function build() {
      built = true;
      const rand = rng(1861);
      // The arbour, in equal pieces before and after the crossing.
      const { line, from, gap, to, half, thick } = ARBOUR, runs = [[from, gap[0], false], [gap[1], to, true]].map(([a, b, closed]) => {
        const n = Math.round((b - a) / PIECE), L = (b - a) / n;
        return { closed, L, places: Array.from({ length: n }, (_, i) => { const p = along(line, a + L * (i + 0.5)); return stand(p.x, p.z, p.dx, p.dz, L); }), ends: [along(line, a), along(line, b)] };
      });
      for (const { closed, L, places } of runs) {
        const body = foliage(THREE, closed, L);
        set(frame(THREE, L), iron, 'arbour-frame', places, true);
        if (ctx.hedgeLook) set(body, ctx.hedgeLook.tall, 'arbour', places, true, () => LEAF.map((v) => v * (0.88 + 0.24 * rand())));
        bodies.push({ body, places, many: Math.round(level.many * (closed ? 1 : 0.6)) });
      }
      ctx.posts.push({ kind: 'planting', shade: [], items: runs.flatMap(({ ends: [a, b] }) => [-1, 1].map((s) => ({ x: a.x, z: a.z, rot: 0, s, bx: b.x - a.x, bz: b.z - a.z, nx: -a.dz * s * (half + thick / 2), nz: a.dx * s * (half + thick / 2) }))), parts: (t) => [[t.nx, t.nz, t.bx + t.nx, t.bz + t.nz, thick / 2]] });
      // Glass drops at different heights, to the left and right of the middle: from the two hoops of a piece and from the rod along the top.
      const drops = [], wires = [];
      for (const { places, L } of runs) places.forEach((p, i) => {
        for (const along of [-1, 0, 1]) {
          if ((i + along + 3) % 3 === 0) continue;
          const from = hoop(along ? 0.5 + (rand() - 0.5) * 0.24 : 0.5), wire = 0.25 + 0.4 * rand();
          drops.push(p.clone().multiply(new THREE.Matrix4().makeTranslation(from.x, from.y - wire, (along * L) / 4)));
          wires.push(wire);
        }
      });
      const egg = drop(THREE);
      egg.setAttribute('aWire', new THREE.InstancedBufferAttribute(new Float32Array(wires), 1));
      glasses = set(egg, glass(THREE), 'arbour-glass', drops, false);

      // Beds: soil draped over the ground, plants, fence.
      const pos = [], index = [], plants = [], arches = [], fences = [];
      for (const { line: path, side, m: [a, b], off: [near, far], fence, ivy } of BEDS) {
        const n = Math.ceil((b - a) / 0.8), across = [0, 0.06, 0.5, 0.94, 1], first = pos.length / 3;
        for (let i = 0; i <= n; i++) {
          const p = along(path, a + ((b - a) * i) / n);
          across.forEach((k, j) => {
            const d = side * (near + (far - near) * k + (j > 2 ? 0.18 * Math.sin(i * 1.9) : 0)), x = p.x - p.dz * d, z = p.z + p.dx * d, edge = k === 0 || k === 1 || i === 0 || i === n;
            pos.push(x, ctx.heightAt(x, z) + (edge ? -0.04 : 0.05 + (k === 0.5 ? 0.04 : 0)), z);
            if (i && j) { const q = first + i * across.length + j, r = q - across.length; if (side > 0) index.push(q, q - 1, r, r, q - 1, r - 1); else index.push(q, r, q - 1, r, r - 1, q - 1); }
          });
        }
        for (let i = Math.round((b - a) * (far - near) * level.dense * (ivy ? 1.6 : 1)); i > 0; i--) {
          const p = along(path, a + 0.3 + (b - a - 0.6) * rand()), room = ivy ? 0.12 : 0.3, d = side * (near + room + (far - near - 2 * room) * rand()), x = p.x - p.dz * d, z = p.z + p.dx * d, t = rand() * 6.283, k = 0.75 + 0.6 * rand();
          plants.push({ at: m4.makeRotationY(t).scale(X.setScalar(k)).setPosition(x, ctx.heightAt(x, z) + 0.03, z).clone(), sort: ivy ? 5 : Math.floor((Math.sin(x * 0.9) + Math.sin(z * 1.1 + 2) + 2 + rand()) / 5 * PETALS.length * 0.999) });
        }
        if (!fence) continue;
        const d = side * (near + 0.1), spot = (m) => { const p = along(path, m); return { x: p.x - p.dz * d, z: p.z + p.dx * d, dx: p.dx, dz: p.dz }; };
        for (let m = a + 0.2; m <= b - 0.2; m += ARCH.step) { const p = spot(m); arches.push(stand(p.x, p.z, -p.dz, p.dx, 0)); }
        for (let m = a; m < b; m += 3) { const p = spot(m), q = spot(Math.min(b, m + 3)); fences.push({ x: p.x, z: p.z, rot: 0, dx: q.x - p.x, dz: q.z - p.z }); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(index);
      g.computeVertexNormals();
      const ground = new THREE.Group(), beds = new THREE.Mesh(g, soil); // after the parks (terrain-drape.js), before the grass
      ground.renderOrder = 2.55;
      beds.name = 'tree-beds'; // the name tells terrain-grass.js that no grass grows there
      beds.receiveShadow = true;
      ground.add(beds);
      scene.add(ground);
      for (let i = plants.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [plants[i], plants[j]] = [plants[j], plants[i]]; }
      small.push(set(flower(THREE), petals, 'park-flowers', plants.map((p) => p.at), false, (i) => PETALS[plants[i].sort].map((v) => v * (0.8 + 0.4 * rand()))));
      small.push(set(arch(THREE), iron, 'bed-fence', arches, false));
      ctx.posts.push({ kind: 'fence', items: fences, parts: (f) => [[0, 0, f.dx, f.dz, 0.04]] });
      if (ctx.hedgeLook) set(shrub(THREE, true), ctx.hedgeLook.tall, 'arbour', CLIPPED.map(([x, z, s]) => stand(x, z, 0, 1, 0, s, s)), true, [0.12, 0.22, 0.075]);
      ctx.posts.push({ kind: 'planting', shade: [], items: CLIPPED.map(([x, z]) => ({ x, z, rot: 0 })), parts: [[0, 0, 0, 0, 0.55]] });
      ctx.stats.seminaryPark = { pieces: runs.map((r) => r.places.length), drops: drops.length, plants: plants.length, arches: arches.length };
    }

    ctx.onUpdate(() => {
      const { x, y, z } = camera.position, d = Math.hypot(x - MIDDLE[0], z - MIDDLE[1]);
      if (!built) { if (d < BUILD) build(); return; }
      if (!leaves && ctx.hedgeLook?.spray && d < BUILD) leaves = bodies.map(({ body, places, many }, i) => set(sprays(THREE, body, many, 0.36, 1, 1), ctx.hedgeLook.spray, 'arbour-leaves', places, false, () => LEAF.map((v) => v * (0.95 + 0.2 * i))));
      const near = Math.hypot(d, Math.max(0, y - ctx.heightAt(...MIDDLE))) < level.small + 22;
      for (const m of small) m.visible = near;
      const inside = near && Math.hypot(x + 706, z - 1751) < INSIDE * (ctx.quality === 'cinematic' ? 2 : 1);
      for (const m of leaves ?? []) m.visible = inside;
      glasses.visible = inside;
    });
  },
};

/** A tube through points [x, y, z] with a colour; radius: one, or one per point. */
function tube(THREE, points, radius, sides, tint) {
  const pos = [], nor = [], col = [], index = [], V = (p) => new THREE.Vector3(...p), a = V([0, 0, 0]), b = V([0, 0, 0]);
  points.forEach((p, i) => {
    const way = V(points[Math.min(i + 1, points.length - 1)]).sub(V(points[Math.max(i - 1, 0)])).normalize(), r = radius[i] ?? radius;
    a.crossVectors(way, Math.abs(way.z) > 0.9 ? V([1, 0, 0]) : V([0, 0, 1])).normalize(); b.crossVectors(way, a);
    for (let k = 0; k <= sides; k++) {
      const t = (k / sides) * Math.PI * 2, n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t));
      pos.push(p[0] + n.x * r, p[1] + n.y * r, p[2] + n.z * r); nor.push(n.x, n.y, n.z); col.push(...tint);
      if (i && k) { const q = i * (sides + 1) + k, o = q - sides - 1; index.push(q, o, q - 1, o, o - 1, q - 1); }
    }
  });
  const g = new THREE.BufferGeometry();
  for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  g.setIndex(index);
  return g;
}

/** t: 0..1 over the arch from one foot to the other: where the hoop is, and the way out from it. */
function hoop(t) {
  const { half, high } = ARBOUR, leg = high - half, long = 2 * leg + Math.PI * half, s = t * long;
  if (s < leg) return { x: -half, y: s, nx: -1, ny: 0 };
  if (s > long - leg) return { x: half, y: long - s, nx: 1, ny: 0 };
  const a = (s - leg) / half;
  return { x: -Math.cos(a) * half, y: leg + Math.sin(a) * half, nx: -Math.cos(a), ny: Math.sin(a) };
}

/** Iron and stems of one piece: two hoops, five rods along them, and a tree on each side that follows the hoops. */
function frame(THREE, L) {
  const parts = [], rand = rng(23);
  for (const z of [-L / 4, L / 4]) parts.push(tube(THREE, Array.from({ length: 21 }, (_, i) => { const p = hoop(i / 20); return [p.x, p.y - (i % 20 ? 0 : 0.2), z]; }), 0.016, 5, IRON));
  for (const t of [0.14, 0.3, 0.5, 0.7, 0.86]) { const p = hoop(t); parts.push(tube(THREE, [[p.x, p.y, -L / 2], [p.x, p.y, L / 2]], 0.009, 4, IRON)); }
  for (const side of [0, 1]) {
    const at = (t, out, z) => { const p = hoop(side ? 1 - t : t); return [p.x + p.nx * out, p.y + p.ny * out, z]; }, foot = (rand() - 0.5) * 0.3;
    const stem = [0, 0.06, 0.13, 0.2, 0.28, 0.36, 0.44].map((t, i) => at(t, 0.2 + 0.05 * Math.sin(i * 2 + side), foot + 0.09 * Math.sin(i * 1.7 + side * 2)));
    stem[0][1] -= 0.2;
    parts.push(tube(THREE, stem, [0.085, 0.066, 0.06, 0.052, 0.042, 0.03, 0.012], 7, BARK));
    for (const [i, way] of [[1, 1], [2, -1], [3, 1], [3, -1], [4, 1], [5, -1]]) { // limbs, tied along the rods
      const t = [0, 0.06, 0.13, 0.2, 0.28, 0.36][i];
      parts.push(tube(THREE, [stem[i], at(t + 0.03, 0.12, foot + way * L * 0.2), at(t + 0.05, 0.08, foot + way * L * 0.48)], [0.03, 0.022, 0.009], 4, BARK));
    }
  }
  return mergeGeometries(parts);
}

/** The leaves of one piece as a lumpy shell round the hoops, open towards the path. closed: over the top too, else only as walls. */
function foliage(THREE, closed, L) {
  const parts = [], { thick } = ARBOUR, wave = (z, k, t) => Math.sin((z / L) * Math.PI * 2 * k + t);
  for (const [t0, t1] of closed ? [[0.05, 0.95]] : [[0.05, 0.3], [0.7, 0.95]]) {
    const pos = [], index = [], N = closed ? 26 : 9, M = 6, ring = 2 * N, at = (i, j) => (j * ring) + (i % ring);
    for (let j = 0; j <= M; j++) {
      const z = (j / M - 0.5) * L;
      for (let i = 0; i < ring; i++) { // out along the outer face, back along the inner one
        const outer = i < N, u = outer ? i / (N - 1) : (ring - 1 - i) / (N - 1), t = t0 + (t1 - t0) * u, p = hoop(t), full = Math.min(1, 5 * u + 0.25, 5 * (1 - u) + 0.25);
        const d = outer ? thick * full * (0.86 + 0.2 * wave(z, 1, t * 19) + 0.14 * wave(z, 2, t * 31)) : 0.1 + 0.09 * wave(z, 1, t * 23) + 0.06 * wave(z, 3, t * 41);
        pos.push(p.x + p.nx * d, p.y + p.ny * d, z);
        if (j) index.push(at(i, j), at(i, j - 1), at(i + 1, j), at(i + 1, j), at(i, j - 1), at(i + 1, j - 1));
      }
    }
    const inner = index.length;
    for (const j of [0, M]) for (let i = 0; i < N - 1; i++) { // the ends
      const a = at(i, j), b = at(i + 1, j), c = at(ring - 1 - i, j), e = at(ring - 2 - i, j);
      if (j) index.push(a, b, c, b, e, c); else index.push(a, c, b, b, c, e);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(index.slice(0, inner)); g.computeVertexNormals(); g.setIndex(index); // smooth over the seams, as if the shell went on
    g.setAttribute('aOut', new THREE.Float32BufferAttribute(Array.from(g.attributes.normal.array), 3));
    parts.push(g);
  }
  return mergeGeometries(parts);
}

/** A drop of glass on its wire of 1 m, which glass() draws as long as aWire says, hanging from 0: an egg, fullest below its middle. */
function drop(THREE) {
  const { high, wide } = DROP, n = 11;
  const outline = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return new THREE.Vector2(Math.sin(a) * (wide / 2) * (1 + 0.16 * Math.cos(a)), -high / 2 - Math.cos(a) * (high / 2)); }); // from the foot up
  return mergeGeometries([new THREE.LatheGeometry(outline, 14), new THREE.CylinderGeometry(0.003, 0.003, 1, 3).translate(0, 0.5, 0)]);
}

/** Clear glass among leaves: it shows the light of the sky in its bowl, the dark leaves overhead near its top, bright streaks at its sides and a seam round its middle. */
function glass(THREE) {
  const m = new THREE.MeshLambertMaterial({ color: 0xdfeaea, transparent: true, depthWrite: false });
  m.name = 'arbour-glass';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWire;\nvarying float vDown;').replace('#include <begin_vertex>', `#include <begin_vertex>\nif (position.y > 0.0) transformed.y *= aWire;\nvDown = -position.y / ${DROP.high.toFixed(3)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDown;').replace('#include <opaque_fragment>', `
      vec3 out1 = normalize(vNormal), eye = normalize(vViewPosition);
      float rim = 1.0 - abs(dot(out1, eye));
      float bowl = smoothstep(0.5, 0.95, vDown), dark = smoothstep(0.42, 0.2, vDown) * smoothstep(0.75, 0.3, rim + 0.25 * sin(out1.x * 9.0));
      float streak = smoothstep(0.12, 0.02, abs(abs(out1.x) - 0.62)) * smoothstep(0.12, 0.3, vDown) * smoothstep(0.75, 0.5, vDown);
      float seam = smoothstep(0.022, 0.008, abs(vDown - 0.6));
      float bright = 0.35 * bowl + 0.55 * streak + 0.3 * seam + 0.5 * rim * rim;
      if (vDown > 0.0) {
        outgoingLight *= 0.7 + 1.6 * bright - 0.62 * dark;
        diffuseColor.a = clamp(0.16 + bright + 0.45 * dark, 0.0, 0.92);
      } else outgoingLight *= 0.4; // the wire
      outgoingLight *= 1.0 + 2.5 * smoothstep(0.93, 0.99, dot(out1, normalize(eye + vec3(-0.5, 0.8, 0.2))));
      #include <opaque_fragment>`);
  };
  return m;
}

/** One arch of the low fence, across x. */
const arch = (THREE) => tube(THREE, Array.from({ length: 10 }, (_, i) => {
  const { wide, high } = ARCH, r = wide / 2;
  if (i === 0 || i === 9) return [i ? r : -r, -0.05, 0];
  const a = ((i - 1) / 7) * Math.PI;
  return [-Math.cos(a) * r, high - r + Math.sin(a) * r, 0];
}), 0.011, 4, IRON);
