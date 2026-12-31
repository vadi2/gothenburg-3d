// The old coaches, vans and wagons that stand on the sidings at Marieholm, and the shed over the westernmost track (yard-wagons-list.js says where).
// Their places, lengths and roofs are the photo's. The sides are a guess: what Swedish railways painted such stock, red-brown mostly, faded.
import { SIDINGS } from './yard-wagons-list.js';

const HALF = 1.5, FLOOR = 1.15, EAVE = 3.35, TOP = 4.05; // m: half a body's width, and heights above the rails
const CELL = 220; // m of yard in one mesh
const WHEELS_SEEN = 350; // m from the camera, as the rails of beyond-rails.js
const COACH = ['#7d5a4c', '#86604c', '#74564c', '#8c6a4c', '#5c6656', '#93694f'], VAN = ['#85645a', '#8c6c60', '#7c6258', '#86786c', '#6c706c'], BOARDS = '#80695c', IRON = '#2b2825', RUST = '#5b4335', GLASS = '#1d2529';
const WHEEL = 0.46, ROOF = [[1, 0], [0.93, 0.42], [0.7, 0.75], [0.35, 0.95], [0, 1]]; // of HALF and of TOP - EAVE

/** `lines`: the tracks of beyond-rails.js as sections with x, z, y (the bed's height) and d (metres along); `lift`: from there to the top of a rail. */
export function yardWagons(ctx, lines, heightAt, lift) {
  const { THREE } = ctx, cells = new Map(), hue = new THREE.Color();
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const missing = [];
  let count = 0;
  for (const [[x, z], list] of SIDINGS) {
    const found = lines.map((l) => [l, Math.hypot(l[0].x - x, l[0].z - z), Math.hypot(l.at(-1).x - x, l.at(-1).z - z)]).find(([, a, b]) => Math.min(a, b) < 2);
    if (!found) { missing.push(`${x},${z}`); continue; }
    const line = found[1] < found[2] ? found[0] : [...found[0]].reverse();
    for (const [kind, from, to, roof] of list) {
      const a = pointAt(line, from), b = pointAt(line, to), key = Math.floor(a.z / CELL);
      if (!cells.has(key)) cells.set(key, [0, 1].map(() => ({ position: [], normal: [], color: [], grain: [] })));
      for (const q of [a, b]) q.y = Math.max(q.y, heightAt(q.x, q.z)) + lift;
      const [bodies, wheels] = cells.get(key), tools = { ...shaper(bodies, a, b, hue), below: shaper(wheels, a, b, hue) };
      MAKE[kind](tools, roof, rand);
      const w = kind === 'H' ? 2.7 : HALF;
      ctx.addCollider(Float64Array.from([[0, -w], [tools.length, -w], [tools.length, w], [0, w]].flatMap(([u, v]) => { const p = tools.at(u, 0, v); return [p[0], p[2]]; })), 'wagon');
      count++;
    }
  }
  if (missing.length) console.warn(`yard-wagons: no track begins at ${missing.join('; ')}`);
  const material = weathered(new THREE.MeshLambertMaterial({ vertexColors: true })), group = new THREE.Group();
  group.name = 'yard-wagons';
  for (const pair of cells.values()) for (const [n, c] of pair.entries()) {
    if (!c.position.length) continue;
    const g = new THREE.BufferGeometry();
    for (const [k, v] of Object.entries(c)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    m.name = `yard-wagons-${n ? 'wheels' : 'bodies'}`; if (n) m.userData.maxDist = WHEELS_SEEN;
    m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false;
    group.add(m);
  }
  ctx.stats.yardWagons = count;
  return group;
}

/** Dirt that has run down, and the joints between boards, as long as they are wider than a pixel. An instanced mesh has it in another place on each of its things. */
export function weathered(material) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 grain;\nvarying vec3 vGrain;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrain = grain;\n#ifdef USE_INSTANCING\nvGrain.x += instanceMatrix[3].x;\n#endif');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vGrain;
      float speck(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float cloud(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(speck(i), speck(i + vec2(1, 0)), f.x), mix(speck(i + vec2(0, 1)), speck(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float px = fwidth(vGrain.x) + 1e-4, board = vGrain.x / 0.14, joint = abs(fract(board) - 0.5) * 0.14;
      float near = 1.0 - smoothstep(0.02, 0.07, px);
      diffuseColor.rgb *= 1.0 - vGrain.z * near * (0.45 * smoothstep(0.012 + px, 0.0, 0.07 - joint) + 0.16 * speck(vec2(floor(board), 3.0)));
      diffuseColor.rgb *= 0.8 + near * 0.22 * cloud(vec2(vGrain.x * 7.0, vGrain.y * 0.9)) + 0.22 * cloud(vGrain.xy * vec2(0.7, 1.1)) + 0.11 * (1.0 - near);`);
  };
  return material;
}

/** Do such vehicles stand on this track? p: its points in dm, y to the north. */
export const holdsWagons = (p) => SIDINGS.some(([[x, z]]) => [0, p.length - 2].some((i) => Math.hypot(p[i] / 10 - x, -p[i + 1] / 10 - z) < 2));

/** x, z, y at `s` metres along a line, counted from its first point. */
function pointAt(line, s) {
  const along = (q) => Math.abs(q.d - line[0].d);
  let i = 1;
  while (i < line.length - 1 && along(line[i]) < s) i++;
  const a = line[i - 1], b = line[i], k = (s - along(a)) / (along(b) - along(a) || 1), mix = (n) => a[n] + (b[n] - a[n]) * k;
  return { x: mix('x'), z: mix('z'), y: mix('y') };
}

/** Draws in the frame of one vehicle: u metres from its southern end, y above the rails, v to the side. */
function shaper(out, a, b, hue) {
  const length = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / length, uz = (b.z - a.z) / length, slope = (b.y - a.y) / length;
  const at = (u, y, v) => [a.x + ux * u - uz * v, a.y + slope * u + y, a.z + uz * u + ux * v];
  /** Four corners in order round the face, seen from any side; `to`: roughly where it faces, [u, y, v]; planks: 1 for upright boards. */
  const face = (corners, to, colour, shade = 1, planks = 0) => {
    const p = corners.map((c) => at(...c)), e = [0, 1, 2].map((k) => p[1][k] - p[0][k]), f = [0, 1, 2].map((k) => p[2][k] - p[0][k]);
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const l = Math.hypot(...n) || 1, d = [ux * to[0] - uz * to[2], to[1], uz * to[0] + ux * to[2]], front = n[0] * d[0] + n[1] * d[1] + n[2] * d[2] > 0;
    n = n.map((v) => (front ? v : -v) / l);
    const c = hue.set(colour).multiplyScalar(shade).toArray();
    for (const i of front ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { out.position.push(...p[i]); out.normal.push(...n); out.color.push(...c); out.grain.push(corners[i][Math.abs(to[0]) > 0.5 ? 2 : 0], corners[i][1], planks); }
  };
  const box = (u0, u1, y0, y1, v0, v1, colour, shade = 1) => {
    for (const [v, s] of [[v0, -1], [v1, 1]]) face([[u0, y0, v], [u1, y0, v], [u1, y1, v], [u0, y1, v]], [0, 0, s], colour, shade);
    for (const [u, s] of [[u0, -1], [u1, 1]]) face([[u, y0, v0], [u, y0, v1], [u, y1, v1], [u, y1, v0]], [s, 0, 0], colour, shade);
    face([[u0, y1, v0], [u1, y1, v0], [u1, y1, v1], [u0, y1, v1]], [0, 1, 0], colour, shade);
  };
  /** One that stands on the rail at u, from v0 to v1 on side s (-1 or 1), its hub a little darker. */
  const wheel = (u, r, s, v0, v1, colour) => {
    const rim = (i, k = 1) => [u + r * k * Math.cos(i * Math.PI / 6), r + r * k * Math.sin(i * Math.PI / 6)];
    for (let i = 0; i < 12; i++) {
      const [a, b, c, d] = [rim(i), rim(i + 1), rim(i, 0.78), rim(i + 1, 0.78)], out = [(a[0] + b[0]) / 2 - u, (a[1] + b[1]) / 2 - r];
      face([[...a, s * v0], [...b, s * v0], [...b, s * v1], [...a, s * v1]], [...out, 0], colour, 0.9);
      face([[...a, s * v1], [...b, s * v1], [...d, s * v1], [...c, s * v1]], [0, 0, s], colour, 1.25);
      if (i % 2) continue;
      face([[...c, s * v1], [...d, s * v1], [...rim(i + 2, 0.78), s * v1], [u, r, s * v1]], [0, 0, s], colour, 0.75);
      face([[...a, s * v0], [...b, s * v0], [...rim(i + 2), s * v0], [u, r, s * v0]], [0, 0, -s], colour, 0.6);
    }
  };
  return { length, at, face, box, wheel };
}

/** Wheels, buffers and the frame between them; long vehicles stand on two bogies, short ones on two axles. */
function underneath({ length: L, box, wheel }) {
  const pivot = L > 13 ? Math.min(3.2, L * 0.16) : L * 0.22, axles = [pivot, L - pivot].flatMap((u) => (L > 13 ? [u - 1.15, u + 1.15] : [u]));
  box(0.5, L - 0.5, 0.85, FLOOR, -1.15, 1.15, IRON);
  if (L > 13) for (const u of [pivot, L - pivot]) for (const s of [-1, 1]) box(u - 1.6, u + 1.6, 0.42, 0.72, s * 0.95 - 0.08, s * 0.95 + 0.08, IRON, 1.3);
  for (const u of axles) for (const s of [-1, 1]) {
    wheel(u, WHEEL, s, 0.72, 0.86, RUST);
    if (L <= 13) { box(u - 0.5, u + 0.5, 0.78, 0.92, s * 1.05 - 0.05, s * 1.05 + 0.05, IRON, 1.5); box(u - 0.13, u + 0.13, 0.34, 0.78, s * 1.02 - 0.1, s * 1.02 + 0.1, IRON, 1.5); }
  }
  for (const [u0, u1] of [[-0.35, 0.5], [L - 0.5, L + 0.35]]) for (const s of [-1, 1]) box(u0, u1, 0.92, 1.18, s * 0.88 - 0.13, s * 0.88 + 0.13, IRON, 1.2);
}

/** The ends and the rounded roof of a body. */
function body({ length: L, face }, roof, colour, rand, planks = 0) {
  for (const s of [-1, 1]) for (let i = 0; i < ROOF.length - 1; i++) {
    const [[v0, y0], [v1, y1]] = [ROOF[i], ROOF[i + 1]].map(([v, y]) => [s * v * (HALF + 0.05), EAVE + y * (TOP - EAVE)]);
    const n = Math.max(1, Math.round(L / 3.5)); // sheets, each weathered in its own way
    for (let k = 0; k < n; k++) face([[L * k / n, y0, v0], [L * (k + 1) / n, y0, v0], [L * (k + 1) / n, y1, v1], [L * k / n, y1, v1]], [0, 1, s * 0.5], roof, 0.7 + 0.14 * rand());
  }
  for (const [u, s] of [[0, -1], [L, 1]]) {
    face([[u, FLOOR - 0.1, -HALF], [u, FLOOR - 0.1, HALF], [u, EAVE, HALF], [u, EAVE, -HALF]], [s, 0, 0], colour, 0.95, planks);
    for (let i = 0; i < ROOF.length - 1; i++) {
      const [[v0, y0], [v1, y1]] = [ROOF[i], ROOF[i + 1]].map(([v, y]) => [v * HALF, EAVE + y * (TOP - EAVE)]);
      face([[u, y0, -v0], [u, y0, v0], [u, y1, v1], [u, y1, -v1]], [s, 0, 0], colour, 0.9, planks);
    }
  }
}

const pick = (list, rand) => list[Math.floor(rand() * list.length)];
const MAKE = {
  C(t, roof, rand) { // coach: doors at both ends, a row of windows between
    const { length: L, face, box } = t, colour = pick(COACH, rand), old = rand() < 0.35;
    underneath(t.below); body(t, roof, colour, rand);
    for (const s of [-1, 1]) {
      const wall = (u0, u1, y0, y1, c, shade, out = 0) => face([[u0, y0, s * (HALF + out)], [u1, y0, s * (HALF + out)], [u1, y1, s * (HALF + out)], [u0, y1, s * (HALF + out)]], [0, 0, s], c, shade);
      wall(0, L, FLOOR - 0.1, 1.95, colour, 0.85 + 0.1 * rand());
      wall(0, L, 1.95, EAVE, colour, 1);
      wall(0, L, 1.93, 1.99, '#b59a63', 0.7, 0.012);
      for (const u of [0.35, L - 1.15]) { wall(u, u + 0.8, FLOOR, 3.1, colour, 0.7, 0.01); wall(u + 0.18, u + 0.62, 2.15, 2.9, GLASS, 1, 0.02); box(u + 0.1, u + 0.7, 0.92, 0.98, s > 0 ? HALF - 0.1 : -HALF - 0.15, s > 0 ? HALF + 0.15 : -HALF + 0.1, IRON); }
      const n = Math.floor((L - 4) / (old ? 1.35 : 1.95)), w = old ? 0.75 : 1.25;
      for (let i = 0; i < n; i++) {
        const u = 2 + (L - 4) * (i + 0.5) / n, boarded = rand() < 0.08;
        wall(u - w / 2 - 0.06, u + w / 2 + 0.06, 2.06, 3.01, colour, 1.35, 0.01);
        wall(u - w / 2, u + w / 2, 2.12, 2.95, boarded ? '#8d7a5e' : GLASS, boarded ? 1 : 0.8 + 0.5 * rand(), 0.02);
      }
    }
  },
  V(t, roof, rand) { // van: upright planks and a sliding door in the middle
    const { length: L, face } = t, colour = pick(VAN, rand), n = Math.round(L / 0.8), door = 1.1;
    underneath(t.below); body(t, roof, colour, rand, 1);
    for (const s of [-1, 1]) {
      const wall = (u0, u1, y0, y1, shade, out = 0) => face([[u0, y0, s * (HALF + out)], [u1, y0, s * (HALF + out)], [u1, y1, s * (HALF + out)], [u0, y1, s * (HALF + out)]], [0, 0, s], colour, shade, 1);
      for (let i = 0; i < n; i++) { const shade = 0.8 + 0.28 * rand(); wall(L * i / n, L * (i + 1) / n, FLOOR - 0.1, 1.6, shade * 0.82); wall(L * i / n, L * (i + 1) / n, 1.6, EAVE, shade); }
      wall(L / 2 - door - 0.07, L / 2 + door + 0.07, FLOOR, 3.2, 0.55, 0.03);
      wall(L / 2 - door, L / 2 + door, FLOOR + 0.05, 3.13, 1.12, 0.05);
      for (const u of [0.05, L * 0.25, L * 0.75, L - 0.13]) wall(u, u + 0.08, FLOOR - 0.1, EAVE, 0.6, 0.03);
    }
  },
  O(t, load, rand) { // open wagon: low sides, and something under them
    const { length: L, box } = t, colour = pick(VAN, rand);
    underneath(t.below);
    box(0, L, FLOOR - 0.05, FLOOR + 0.05, -HALF, HALF, RUST);
    for (const s of [-1, 1]) box(0, L, FLOOR, 2.1, s > 0 ? HALF - 0.08 : -HALF, s > 0 ? HALF : -HALF + 0.08, colour);
    for (const u of [0, L - 0.08]) box(u, u + 0.08, FLOOR, 2.1, -HALF, HALF, colour, 0.9);
    for (let u = 0.5; u < L - 1.6;) { const w = 0.8 + 1.6 * rand(), end = Math.min(u + w, L - 0.4); box(u, end, FLOOR, 1.7 + 0.9 * rand(), -0.6 - 0.6 * rand(), 0.6 + 0.6 * rand(), load, 0.7 + 0.5 * rand()); u = end + 0.1 + 0.5 * rand(); }
  },
  F(t, deck, rand) { // flat wagon: planks and stakes
    const { length: L, box } = t, n = Math.round(L / 1.2);
    underneath(t.below);
    for (let i = 0; i < n; i++) box(L * i / n, L * (i + 1) / n - 0.03, FLOOR, FLOOR + 0.1, -HALF, HALF, deck, 0.8 + 0.4 * rand());
    for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) { const u = 0.3 + (L - 0.7) * i / 4; box(u, u + 0.1, FLOOR, 2, s * HALF - 0.05, s * HALF + 0.05, IRON); }
  },
  S(t, black) { // steam engine, boiler to the south, and its tender
    const { face, box, wheel } = t, y = 2.35, r = 0.78, ring = Array.from({ length: 13 }, (_, i) => [y + r * Math.cos(i * Math.PI / 6), r * Math.sin(i * Math.PI / 6)]);
    box(0.4, 10.4, 0.9, 1.66, -0.6, 0.6, black, 0.9); box(0.4, 7.6, 1.66, 1.72, -1.3, 1.3, black, 1.3); box(0.2, 0.5, 0.85, 1.72, -1.3, 1.3, black);
    for (let i = 0; i < 12; i++) face([[0.9, ...ring[i]], [7.6, ...ring[i]], [7.6, ...ring[i + 1]], [0.9, ...ring[i + 1]]], [0, (ring[i][0] + ring[i + 1][0]) / 2 - y, (ring[i][1] + ring[i + 1][1]) / 2], black, 1.1);
    for (let i = 0; i < 6; i++) face([[0.9, ...ring[i]], [0.9, ...ring[i + 1]], [0.9, ...ring[11 - i]], [0.9, ...ring[(12 - i) % 12]]], [-1, 0, 0], black, 0.8);
    box(1.4, 1.85, 3.05, 4.1, -0.22, 0.22, black); box(3.6, 4.4, 3.05, 3.55, -0.36, 0.36, '#6d5a33'); box(5.6, 6.1, 3.05, 3.4, -0.25, 0.25, black);
    box(7.6, 10, 1.2, 3.6, -1.45, 1.45, black); box(7.4, 10.5, 3.6, 3.72, -1.55, 1.55, black, 1.4);
    for (const s of [-1, 1]) face([[8.2, 2.5, s * 1.46], [9.4, 2.5, s * 1.46], [9.4, 3.3, s * 1.46], [8.2, 3.3, s * 1.46]], [0, 0, s], GLASS);
    box(11, 17.6, 0.95, 2.75, -1.4, 1.4, black); box(11.6, 16.6, 2.75, 3, -1, 1, '#1a1a1a');
    const wheels = [[1.4, 0.45], [3.6, 0.8], [5.5, 0.8], [7.4, 0.8], [12, 0.48], [14.3, 0.48], [16.6, 0.48]];
    for (const [u, w] of wheels) for (const s of [-1, 1]) wheel(u, w, s, 0.72, 0.86, '#7a4438');
    for (const s of [-1, 1]) { box(3.4, 7.6, 0.72, 0.86, s * 0.92 - 0.04, s * 0.92 + 0.04, '#77736c'); box(-0.2, 0.4, 0.92, 1.18, s * 0.88 - 0.13, s * 0.88 + 0.13, IRON, 1.2); }
  },
  H(t, roof, rand) { // the long shed: sheets on a low gable, boarded sides
    const { length: L, face, box } = t, half = 2.7, eave = 4.5, ridge = 5.3, n = Math.round(L / 1.1), rusty = roof === '#a86f4c';
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const u0 = L * i / n, u1 = L * (i + 1) / n, pale = rusty && rand() < 0.12;
      face([[u0, eave - 0.08, s * (half + 0.15)], [u1, eave - 0.08, s * (half + 0.15)], [u1, ridge, 0], [u0, ridge, 0]], [0, 1, s * 0.3], pale ? '#b9bdb9' : roof, 0.7 + 0.2 * rand());
      face([[u0, -0.35, s * half], [u1, -0.35, s * half], [u1, eave, s * half], [u0, eave, s * half]], [0, 0, s], BOARDS, 0.85 + 0.25 * rand(), 1);
    }
    for (const [u, s] of [[0, -1], [L, 1]]) {
      face([[u, -0.35, -half], [u, -0.35, half], [u, eave, half], [u, eave, -half]], [s, 0, 0], BOARDS, 0.95, 1);
      face([[u, eave, -half], [u, eave, half], [u, ridge, 0], [u, ridge, 0]], [s, 0, 0], BOARDS, 0.9, 1);
      box(s < 0 ? -0.06 : L, s < 0 ? 0 : L + 0.06, 0.1, 4.2, -1.8, 1.8, '#5a4c44'); // the doors
    }
  },
};
