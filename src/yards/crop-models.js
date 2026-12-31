// What grows and stands in the allotment gardens, as plain geometry with vertex colours. A bed is 3 m long (x) and 1.3 m wide (z), its origin on the ground.
import { model, box, cyl } from '../features/street-models.js';
import { tuft, wooden } from './garden-models.js';
import { BARE } from '../core/board-look.js';

const luckOf = (i, j) => Math.abs(Math.sin(i * 12.9 + j * 78.2 + 3.7) * 437.5) % 1;

/** Leaves are seen and lit alike from both sides: half the triangles of a leaf with two faces. */
export function leafMaterial(T) {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  material.onBeforeCompile = (shader) => { shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;'); };
  material.customProgramCacheKey = () => 'garden-leaves';
  return material;
}

/** Small leaves all over a dome r wide and high m high at (x, y, z), each `size` long, turned its own way. For leafMaterial(). */
export function bush(T, parts, x, y, z, r, high, many, size, luck, colours, narrow = 0.3) {
  for (let i = 0; i < many; i++) {
    const l = luckOf(i, luck * 40), k = luckOf(i, luck * 40 + 9), up = (i + 0.5) / many, out = Math.sqrt(1 - up * up) * (0.75 + 0.35 * l), a = 2.4 * i + 1.4 * k, c = Math.cos(a), s = Math.sin(a);
    const px = x + r * out * c, py = y + high * up, pz = z + r * out * s, turn = a + 1.6 * (k - 0.5), rise = 0.9 * (l - 0.45), n = size * (0.75 + 0.5 * l), w = narrow * n, dx = Math.cos(turn) * Math.cos(rise) * n, dy = Math.sin(rise) * n, dz = Math.sin(turn) * Math.cos(rise) * n, ex = -Math.sin(turn) * w, ez = Math.cos(turn) * w, roll = 0.7 * (k - 0.5) * w;
    const A = [px - dx / 2, py - dy / 2, pz - dz / 2], B = [px + ex, py + roll, pz + ez], C = [px + dx / 2, py + dy / 2 - 0.12 * n, pz + dz / 2], D = [px - ex, py - roll, pz - ez], g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([A, B, C, A, C, D].flat(), 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(Array(6).fill([0.55 * c * out, 0.35 + 0.55 * up, 0.55 * s * out]).flat(), 3));
    parts.push([g, new T.Color(colours[i % colours.length]).multiplyScalar(0.6 + 0.5 * up)]);
  }
}

/** The dug earth of a bed: low ridges with a ragged edge. */
export function soil(T, long = 3, wide = 1.3) {
  const g = new T.PlaneGeometry(long, wide, Math.round(long * 6.7), Math.round(wide * 9.2)).rotateX(-Math.PI / 2), p = g.attributes.position, tone = new T.Color(), colours = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), l = luckOf(i, 1), edge = Math.abs(x) > long / 2 - 0.05 || Math.abs(z) > wide / 2 - 0.02;
    p.setXYZ(i, x + (edge ? 0.1 : 0.05) * (l - 0.5), edge ? 0 : 0.035 + 0.03 * Math.cos(z * 14.5) + 0.02 * l, z + (edge ? 0.1 : 0.03) * (luckOf(i, 2) - 0.5));
    tone.set('#4b3727').multiplyScalar(0.75 + 0.45 * luckOf(i, 3) + (edge ? 0.1 : 0));
    colours.push(tone.r, tone.g, tone.b);
  }
  g.computeVertexNormals();
  const flat = g.toNonIndexed(), from = g.index.array, c = new Float32Array(from.length * 3);
  from.forEach((v, i) => { for (let k = 0; k < 3; k++) c[3 * i + k] = colours[3 * v + k]; });
  flat.deleteAttribute('uv');
  flat.setAttribute('color', new T.BufferAttribute(c, 3));
  return flat;
}

/** Rows of leeks, lettuce and cabbage. */
export function greens(T) {
  const parts = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
    const l = luckOf(i, j), x = -1.3 + i * 0.325 + 0.05 * (l - 0.5), z = (j - 1) * 0.42;
    if (l < 0.08) continue;
    if (j === 0) tuft(T, parts, x, 0.03, z, 0.36 * (0.8 + 0.4 * l), 5, 0.9, l, ['#5d7f5c', '#6b8d68', '#547552'], true);
    else if (j === 1) tuft(T, parts, x, 0.05, z, 0.17 * (0.8 + 0.5 * l), 8, 0.4, l, i > 5 ? ['#6b3540', '#7a3f48', '#5d3a3a'] : ['#7ba63c', '#86b046', '#6f9a35'], true);
    else tuft(T, parts, x, 0.06, z, 0.24 * (0.8 + 0.4 * l), 8, 0.45, l, ['#55776a', '#628575', '#4c6c60'], true);
  }
  return model(T, parts);
}

/** Two rows of potatoes: low, dense bushes that nearly meet, some in flower. */
export function potatoes(T) {
  const parts = [];
  for (let i = 0; i < 7; i++) for (const j of [0, 1]) {
    const l = luckOf(i, j + 5), x = -1.25 + i * 0.415, z = (j - 0.5) * 0.66;
    bush(T, parts, x, 0.03, z, 0.27 * (0.85 + 0.3 * l), 0.4 * (0.8 + 0.4 * l), 30, 0.17, i + 7 * j, ['#4a6d30', '#527636', '#5f8640', '#44662d']);
    if (l > 0.55) parts.push([new T.IcosahedronGeometry(0.035, 0).translate(x + 0.05, 0.46, z), '#e9e4ea']);
  }
  return model(T, parts);
}

/** Beans up a row of crossed poles two metres high. */
export function beans(T) {
  const parts = [], rod = (a, b, r, colour) => { const A = new T.Vector3(...a), v = new T.Vector3(...b).sub(A), l = v.length(); parts.push([new T.CylinderGeometry(r, r, l, 4, 1, true).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.divideScalar(l))).translate(...a), colour]); };
  for (let i = 0; i < 7; i++) {
    const x = -1.3 + i * 0.433;
    for (const s of [-1, 1]) {
      const lean = 0.05 * (luckOf(i, s + 8) - 0.5);
      rod([x, 0, s * 0.42], [x + lean, 2.1, -s * 0.08], 0.011, '#9a8460');
      for (let k = 0; k < 5; k++) {
        const t = 0.05 + k * 0.19, l = luckOf(i * 7 + k, s + 11), z = s * (0.42 - 0.5 * t);
        if (l > 0.08) bush(T, parts, x + lean * t, 2.1 * t, z, 0.15 * (1.1 - 0.4 * t), 0.4, 9, 0.15, i * 5 + k + s, ['#4c7430', '#588238', '#446a2b', '#648e42'], 0.38);
        if (l > 0.6) parts.push([new T.OctahedronGeometry(0.024, 0).translate(x + 0.1, 2.1 * t + 0.1, z + s * 0.1), '#b8321f']);
      }
    }
  }
  rod([-1.35, 1.8, 0], [1.35, 1.8, 0], 0.012, '#9a8460');
  return model(T, parts);
}

/** Dahlias, daisies, phlox and marigolds, the high ones in the middle. */
export function blooms(T) {
  const parts = [], SORTS = [['#c2264a', '#7d1230', 0.75, 0.07], ['#e8e4da', '#d9a520', 0.6, 0.06], ['#b65a9c', '#8c3c78', 0.85, 0.05], ['#e08a1c', '#a8500e', 0.32, 0.05], ['#e3bd2e', '#8a5a14', 0.8, 0.07], ['#6a57a8', '#483a80', 0.62, 0.045]];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) {
    const l = luckOf(i, j + 21), [petal, heart, tall, wide] = SORTS[Math.floor(((i >> 1) * 5 + j * 2 + (l > 0.8 ? 1 : 0)) % SORTS.length)], high = tall * (j === 1 ? 1.15 : 0.8) * (0.85 + 0.3 * l), x = -1.32 + i * 0.295 + 0.1 * (l - 0.5), z = (j - 1) * 0.42 + 0.1 * (luckOf(j, i) - 0.5);
    bush(T, parts, x, 0.02, z, 0.17, 0.78 * high, 14, 0.2, i + 11 * j, ['#4d7434', '#588040', '#41662c'], 0.2);
    for (let k = 0; k < 3; k++) {
      const m = luckOf(i * 4 + k, j + 31), a = 6.283 * (k / 3) + 3 * m, r = 0.13 * m + 0.05, tilt = 0.5 * m, y = high * (0.85 + 0.25 * m);
      const head = new T.ConeGeometry(wide * (0.85 + 0.4 * m), 0.35 * wide, 7, 1, true).rotateX(Math.PI).rotateX(tilt).rotateY(a).translate(x + r * Math.cos(a), y, z + r * Math.sin(a));
      const up = head.attributes.normal; for (let q = 0; q < up.count; q++) up.setXYZ(q, 0, 1, 0);
      parts.push([head, petal], [new T.OctahedronGeometry(wide * 0.32, 0).translate(x + r * Math.cos(a), y + 0.1 * wide, z + r * Math.sin(a)), heart]);
    }
  }
  return model(T, parts);
}

/** A flower head: petals in a shallow cup round a heart, turned a way and tilted. */
function head(T, parts, x, y, z, wide, tilt, turn, petal, heart) {
  const g = new T.ConeGeometry(wide, 0.35 * wide, 7, 1, true).rotateX(Math.PI).rotateX(tilt).rotateY(turn).translate(x, y, z), up = g.attributes.normal;
  for (let q = 0; q < up.count; q++) up.setXYZ(q, 0, 1, 0);
  parts.push([g, petal], [new T.OctahedronGeometry(wide * 0.35, 0).translate(x, y + 0.1 * wide, z), heart]);
}

/** A piece of flower border, 1.5 m long and 0.6 m wide: high perennials at the back (-z), low ones in front. */
export function border(T) {
  const parts = [], BACK = [['#6a57a8', '#483a80', 0.85], ['#b65a9c', '#8c3c78', 0.8], ['#e3bd2e', '#7a4a14', 0.78]], FRONT = [['#e8e4da', '#d9a520', 0.36], ['#c2264a', '#7d1230', 0.3], ['#7f8fc8', '#5a68a4', 0.34], ['#e08a1c', '#a8500e', 0.28]];
  for (let i = 0; i < 4; i++) for (const j of [0, 1]) {
    const l = luckOf(i, j + 61), [petal, heart, tall] = j ? FRONT[i] : BACK[(i * 2 + 1) % 3], high = tall * (0.85 + 0.3 * l), x = -0.57 + i * 0.38 + 0.08 * (l - 0.5), z = j ? 0.15 : -0.13;
    bush(T, parts, x, 0.02, z, j ? 0.2 : 0.19, 0.92 * high, j ? 34 : 52, j ? 0.14 : 0.21, i + 5 * j, [['#4d7434', '#588040', '#41662c'], ['#5c7f4a', '#688c55', '#4f7040']][(i + j) & 1], j ? 0.3 : 0.24);
    for (let k = 0; k < 6; k++) { const m = luckOf(i * 6 + k, j + 71), a = 1.05 * k + m, out = 0.05 + 0.13 * luckOf(k, i + 72); head(T, parts, x + out * Math.cos(a), high * (1.08 - 2.2 * out * m), z + out * Math.sin(a), 0.045 * (0.8 + 0.5 * m), 0.5 * m, a, petal, heart); }
  }
  return model(T, parts);
}

/** The same length of rose bushes with lavender in front. */
export function roses(T) {
  const parts = [];
  for (let i = 0; i < 2; i++) {
    const x = -0.38 + i * 0.76, petal = ['#c8375a', '#ecd9d2'][i], heart = ['#9a1f3e', '#e2b8ae'][i], high = 0.8 + 0.15 * i;
    bush(T, parts, x, 0.12, -0.08, 0.32, high - 0.12, 95, 0.14, i + 81, ['#3d5f2b', '#476a30', '#355425'], 0.42);
    for (let k = 0; k < 9; k++) { const m = luckOf(i * 9 + k, 91), a = 2.4 * k, out = 0.3 * Math.sqrt((k + 0.5) / 9); head(T, parts, x + out * Math.cos(a), high * (1.05 - 1.6 * out * out - 0.06 * m), -0.08 + out * Math.sin(a), 0.055 * (0.8 + 0.4 * m), 2 * out, 1.57 - a, petal, heart); }
  }
  for (let i = 0; i < 5; i++) {
    const x = -0.6 + i * 0.3;
    bush(T, parts, x, 0.02, 0.2, 0.12, 0.26, 20, 0.13, i + 85, ['#7b8a72', '#87967c'], 0.12);
    for (let k = 0; k < 4; k++) { const m = luckOf(i * 4 + k, 95), a = 1.57 * k + m; parts.push([new T.ConeGeometry(0.016, 0.15, 3).rotateX(0.35 * Math.sin(a)).rotateZ(-0.35 * Math.cos(a)).translate(x + 0.07 * Math.cos(a), 0.34 + 0.05 * m, 0.2 + 0.06 * Math.sin(a)), '#7463ad']); }
  }
  return model(T, parts);
}

/** Both from afar. */
export function borderAfar(T, rose) {
  const parts = [], petals = rose ? ['#c8375a', '#ecd9d2', '#7463ad'] : ['#6a57a8', '#e3bd2e', '#e8e4da', '#c2264a', '#b65a9c'], high = rose ? 0.85 : 0.75;
  for (let i = 0; i < 4; i++) bush(T, parts, -0.57 + i * 0.38, 0.02, 0, 0.24, high * (0.75 + 0.3 * luckOf(i, 101)), 14, 0.32, i + 87, ['#456b2f', '#507839', '#3d6029'], 0.4);
  for (let i = 0; i < 14; i++) parts.push([new T.PlaneGeometry(0.11, 0.11).rotateX(-1.1).rotateY(6.283 * luckOf(i, 103)).translate(-0.68 + i * 0.105, high * (0.45 + 0.6 * luckOf(i, 104)), 0.3 * (luckOf(i, 105) - 0.5)), petals[i % petals.length]]);
  return model(T, parts);
}

/** The same beds from afar: rows of plain humps. rows: [colour, height, width, z, colours of the flowers] */
export function humps(T, rows) {
  const parts = [];
  if (!rows) { // beans: large leaves up the poles
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const t = 0.02 + k * 0.33; bush(T, parts, -1.3 + i * 0.433, 2.1 * t, s * (0.42 - 0.5 * t), 0.16, 0.66, 5, 0.3, i * 5 + k + s, ['#4c7430', '#588238', '#446a2b'], 0.42); }
    return model(T, parts);
  }
  for (const [colour, high, wide, z, petals] of rows) for (let i = 0; i < 6; i++) {
    const l = luckOf(i, z * 10), x = -1.25 + i * 0.5, top = high * (0.8 + 0.3 * l);
    parts.push([new T.OctahedronGeometry(1, 0).scale(0.32, top, wide).translate(x, top * 0.15, z), colour]);
    if (petals) for (let k = 0; k < 5; k++) parts.push([new T.PlaneGeometry(0.13, 0.13).rotateX(-1.1).rotateY(6.283 * l).translate(x + 0.42 * (luckOf(i * 5 + k, 51) - 0.5), top * (0.75 + 0.45 * luckOf(k, i + 52)), z + 0.3 * (luckOf(i, k + 53) - 0.5)), petals[k % petals.length]]);
  }
  return model(T, parts);
}
export const AFAR = {
  greens: [['#61815c', 0.26, 0.12, -0.42], ['#7ba63c', 0.14, 0.14, 0], ['#577a6b', 0.18, 0.18, 0.42]],
  potatoes: [['#4a6d30', 0.36, 0.29, -0.33], ['#50733a', 0.36, 0.29, 0.33]],
  beans: null,
  blooms: [['#4d7434', 0.45, 0.2, -0.42, ['#c2264a', '#e3bd2e', '#e8e4da']], ['#41662c', 0.6, 0.22, 0, ['#e3bd2e', '#b65a9c', '#c2264a']], ['#4d7434', 0.42, 0.2, 0.42, ['#e8e4da', '#6a57a8', '#e08a1c']]],
};

/** A compost of boards with gaps, open in front, half full. */
export function compost(T) {
  const parts = [], WOOD = ['#ffffff', '#e4ddd0', '#f3ede2'];
  for (const x of [-0.48, 0.48]) for (const z of [-0.48, 0.48]) parts.push([box(T, 0.07, 0.9, 0.07, x, 0.41, z), WOOD[1]]);
  for (let i = 0; i < 5; i++) {
    const y = 0.12 + i * 0.165;
    parts.push([box(T, 0.98, 0.12, 0.022, 0, y, -0.52), WOOD[i % 3]], [box(T, 0.022, 0.12, 0.98, -0.52, y, 0), WOOD[(i + 1) % 3]], [box(T, 0.022, 0.12, 0.98, 0.52, y, 0), WOOD[(i + 2) % 3]]);
    if (i < 2) parts.push([box(T, 0.98, 0.12, 0.022, 0, y, 0.52), WOOD[i]]);
  }
  parts.push([new T.CylinderGeometry(0.2, 0.5, 0.55, 9).translate(0, 0.27, 0), '#6b5238'], [new T.CylinderGeometry(0.1, 0.3, 0.12, 6).translate(0.05, 0.58, -0.05), '#7c8a4c']);
  return wooden(T, parts, (colour) => (WOOD.includes(colour) ? BARE : 0));
}

/** A barrel for rain, 200 litres, with a lid. */
export function barrel(T) {
  return model(T, [[cyl(T, 0.29, 0.27, 0.9, 14, 0, 0.42, 0), '#ffffff'], [cyl(T, 0.305, 0.305, 0.05, 14, 0, 0.3, 0), '#e6e6e6'], [cyl(T, 0.305, 0.305, 0.05, 14, 0, 0.62, 0), '#e6e6e6'], [cyl(T, 0.31, 0.31, 0.05, 14, 0, 0.88, 0), '#c9c9c9'], [box(T, 0.05, 0.05, 0.1, 0, 0.16, 0.3), '#55585a']]);
}
