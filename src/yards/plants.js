// The plants of the yards: a clipped hedge in pieces of a metre, a shrub, the loose sprays that stick out of both, and the
// soil below them. The foliage is a picture baked once from the photographed sprays that the trees use, too.
import { groundNoise } from '../features/terrain.js';
import { rng } from '../core/geo.js';

export const TILE = 1.25; // m that the picture of foliage covers
const SPRAY = 0.5;        // m, one spray: leaves of 2 to 3 cm

/** Points on a rounded box, open below; z from -0.5 to 0.5, x from -0.5 to 0.5, y from 0 to 1. */
export function hedge(THREE, fine) {
  const around = fine ? 18 : 10, rings = fine ? 5 : 1, pos = [], nor = [], out = [], index = [];
  // Slightly narrower at the top, as hedges are cut, with round shoulders.
  const shape = (t) => {
    const a = Math.PI * (1.04 - 1.08 * t), c = Math.cos(a), s = Math.sin(a), k = 0.34;
    const x = Math.sign(c) * Math.abs(c) ** k * 0.5, y = Math.max(s, 0) ** k;
    return [x * (1 - 0.14 * y), y, Math.sign(c) * Math.abs(c) ** (2 - k), Math.max(s, 0) ** (2 - k)];
  };
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= around; i++) {
    const [x, y, nx, ny] = shape(i / around), l = Math.hypot(nx, ny) || 1;
    pos.push(x, y, j / rings - 0.5); nor.push(nx / l, ny / l, 0); out.push(nx / l, ny / l, 0);
    if (i < around && j < rings) { const a = j * (around + 1) + i, b = a + around + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const boundary = pos.length / 3;
  for (const end of [-1, 1]) { // the ends, seen where a row stops
    const first = pos.length / 3;
    pos.push(0, 0, end * 0.5); nor.push(0, 0, end); out.push(0, 0, 0);
    for (let i = 0; i <= around; i++) {
      const [x, y, nx, ny] = shape(i / around), l = Math.hypot(nx, ny) || 1;
      pos.push(x, y, end * 0.5); nor.push(0.4 * nx / l, 0.4 * ny / l, end * 0.92); out.push(nx / l, ny / l, 0);
      if (i < around) index.push(first, ...(end > 0 ? [first + 2 + i, first + 1 + i] : [first + 1 + i, first + 2 + i]));
    }
  }
  return Object.assign(geometry(THREE, pos, nor, index, out), { boundary }); // the first corner of the ends
}

/** A shrub about 1 m wide and 1 m high, uneven as it grows; its shoots (sprays) make the outline. No underside. */
export function shrub(THREE, fine) {
  const around = fine ? 18 : 10, up = fine ? 9 : 5, pos = [], nor = [], index = [];
  // Where boughs push out: direction, how far, how wide (the cosine at which it ends). None alike, or it looks like a pile of balls.
  const boughs = [[0.4, 0.95, 0.24, 0.55], [2.1, 0.7, 0.3, 0.7], [3.3, 1.1, 0.2, 0.6], [4.6, 0.55, 0.26, 0.75], [5.6, 0.85, 0.16, 0.5], [1.2, 0.2, 0.22, 0.7], [3, 0.1, 0.24, 0.65], [5, 0, 0.18, 0.7]]
    .map(([a, h, by, wide]) => [Math.cos(a) * Math.cos(h), Math.sin(h), Math.sin(a) * Math.cos(h), by, wide]);
  for (let j = 0; j <= up; j++) for (let i = 0; i <= around; i++) {
    const a = ((i % around) / around) * 2 * Math.PI, h = -0.25 + (0.5 * Math.PI + 0.25) * (j / up), x = Math.cos(a) * Math.cos(h), y = Math.sin(h), z = Math.sin(a) * Math.cos(h);
    let r = 0.7 + 0.05 * Math.sin(3 * a + 1) * Math.cos(h) + 0.05 * Math.sin(4 * h + 2 * a) * Math.cos(h);
    for (const [p, q, s, by, wide] of boughs) { const t = Math.max(0, (x * p + y * q + z * s - wide) / (1 - wide)); r += by * t * t * (3 - 2 * t); }
    pos.push(x * r * 0.52, Math.max(0, 0.28 + y * r * 0.72), z * r * 0.52); nor.push(x, y, z);
    if (i < around && j < up) { const b = j * (around + 1) + i, c = b + around + 1; index.push(b, c, b + 1, c, c + 1, b + 1); }
  }
  const g = geometry(THREE, pos, nor, index), round = g.attributes.normal.array.slice();
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) { // the seam behind, and softer light
    const v = [0, 1, 2].map((k) => n.array[3 * i + k] * 0.6 + round[3 * i + k] * 0.4), l = Math.hypot(...v) || 1;
    n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l);
  }
  return g;
}

// Where the boughs of a tall bush carry their leaves: x, y, z of each lump and its radius across and upwards. Uneven, wider at the middle, down to the ground.
const BOUGHS = [[0, 0.5, 0, 0.29, 0.42], [0.18, 0.66, 0.08, 0.22, 0.27], [-0.16, 0.7, -0.1, 0.2, 0.26], [0.03, 0.57, 0.24, 0.2, 0.27], [-0.25, 0.43, 0.13, 0.2, 0.3], [0.16, 0.3, -0.23, 0.23, 0.34], [0.26, 0.24, 0.13, 0.2, 0.3], [-0.08, 0.21, 0.22, 0.23, 0.3], [-0.19, 0.22, -0.17, 0.22, 0.29]];

/** A lilac or a hazel as it grows when nobody cuts it, about 1 m wide and 1 m high: to be scaled to 2 to 4 m. */
export function bush(THREE, fine) {
  const around = fine ? 14 : 7, up = fine ? 8 : 4, pos = [], nor = [], index = [];
  for (const [n, [X, Y, Z, w, t]] of BOUGHS.entries()) {
    if (!fine && n === 0) continue; // the heart, hidden by the rest
    const first = pos.length / 3;
    for (let j = 0; j <= up; j++) for (let i = 0; i <= around; i++) {
      const a = ((i % around) / around) * 2 * Math.PI + n, h = Math.PI * (j / up - 0.5), x = Math.cos(a) * Math.cos(h), y = Math.sin(h), z = Math.sin(a) * Math.cos(h);
      const r = 1 + 0.13 * Math.sin(3 * a + 2.1 * n) * Math.cos(h) + 0.1 * Math.sin(5 * h + n + 2 * a) * Math.cos(h), px = X + x * w * r, py = Math.max(0.02, Y + y * t * r), pz = Z + z * w * r;
      // Lit half as the lump that it is, half as part of the whole.
      const o = [px, (py - 0.42) * 0.8, pz], l = Math.hypot(...o) || 1, m = [x, y, z].map((v, k) => v * 0.55 + (o[k] / l) * 0.45), q = Math.hypot(...m) || 1;
      pos.push(px, py, pz); nor.push(...m.map((v) => v / q));
      if (i < around && j < up) { const b = first + j * (around + 1) + i, c = b + around + 1; index.push(b, c, b + 1, c, c + 1, b + 1); }
    }
  }
  return geometry(THREE, pos, nor, index);
}

/** out: which way the bumps push each corner. */
function geometry(THREE, pos, nor, index, out = nor) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aOut', new THREE.Float32BufferAttribute(out, 3));
  g.setIndex(index);
  return g;
}

/** Sprays that stick out of a plant, `many` of them. `size`: of a spray, m; the plant is 1 x 1 x 1 and scaled by about `scale`. `wild`: 0 clipped, 1 grown freely, shoots pointing out and up. */
export function sprays(THREE, body, many, size, scale, wild = 0) {
  const rand = rng(11), { position: p, normal: n } = body.attributes, index = body.index.array, V = () => new THREE.Vector3();
  const pos = [], nor = [], uv = [], a = V(), b = V(), c = V(), at = V(), out = V(), way = V(), side = V();
  // Triangles by their area, so that the sprays are spread evenly.
  const share = [];
  let sum = 0;
  for (let i = 0; i < index.length; i += 3) {
    a.fromBufferAttribute(p, index[i]); b.fromBufferAttribute(p, index[i + 1]); c.fromBufferAttribute(p, index[i + 2]);
    if (body.boundary !== undefined && index[i] >= body.boundary) { share.push(sum); continue; } // not on the ends of a piece of hedge
    share.push(sum += b.sub(a).cross(c.sub(a)).length());
  }
  for (let k = 0; k < many; k++) {
    const pick = rand() * sum, t = 3 * share.findIndex((s) => s >= pick);
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    at.set(0, 0, 0); out.set(0, 0, 0);
    [1 - u - v, u, v].forEach((w, q) => { at.addScaledVector(a.fromBufferAttribute(p, index[t + q]), w); out.addScaledVector(a.fromBufferAttribute(n, index[t + q]), w); });
    if (at.y < 0.16 - 0.1 * wild) { k--; continue; } // nothing grows down there
    out.normalize();
    // Almost along the surface, the tip a little further out and up.
    way.set(rand() - 0.5, rand() - 0.2 + 0.35 * wild, rand() - 0.5).addScaledVector(out, -way.dot(out)).normalize().addScaledVector(out, 0.35 + 0.35 * rand() + wild * (0.1 + 0.8 * rand())).normalize();
    side.crossVectors(way, out).normalize().addScaledVector(out, 0.5 * (rand() - 0.5)).normalize();
    const s = (size * (0.7 + 0.6 * rand())) / scale;
    at.addScaledVector(way, (0.2 * wild - 0.55) * s).addScaledVector(out, 0.02 / scale);
    for (const [i, j] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 0], [0.5, 1], [-0.5, 1]]) {
      pos.push(at.x + side.x * i * s + way.x * j * s, at.y + side.y * i * s + way.y * j * s, at.z + side.z * i * s + way.z * j * s);
      nor.push(out.x, out.y, out.z);
      uv.push((1.5 + i * 0.98) / 3, 0.01 + 0.98 * j); // the birch: the smallest leaves
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, size3] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size3));
  return g;
}

/** Open flowers on a plant, `many` of them, 8 to 11 cm across: a shallow cup of six petals each, darker in the middle. The plant is scaled by about 1. */
export function blooms(THREE, body, many) {
  const rand = rng(23), { position: p, normal: n } = body.attributes, pos = [], nor = [], col = [];
  const out = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), at = new THREE.Vector3(), v = new THREE.Vector3();
  for (let k = 0; k < many; k++) {
    const i = Math.floor(rand() * p.count);
    at.fromBufferAttribute(p, i);
    if (at.y < 0.38 || (at.y > 0.97 && rand() < 0.7)) { k--; continue; }
    out.fromBufferAttribute(n, i).add(v.set(rand() - 0.5, 0.35 + 0.3 * rand(), rand() - 0.5)).normalize();
    side.set(out.z, 0, -out.x).normalize();
    up.crossVectors(out, side);
    at.addScaledVector(side, (rand() - 0.5) * 0.08).addScaledVector(out, 0.08 + 0.06 * rand()); // at the tips of the shoots
    const r = 0.04 + 0.016 * rand(), turn = rand() * 6.283, light = 0.8 + 0.3 * rand();
    for (let q = 0; q < 6; q++) for (const [a, w] of [[0, 0], [q, 1], [q + 1, 1]]) {
      const t = turn + (a / 6) * 2 * Math.PI, rim = w * r * (a % 2 ? 0.9 : 1.05);
      pos.push(...v.copy(at).addScaledVector(side, Math.cos(t) * rim).addScaledVector(up, Math.sin(t) * rim).addScaledVector(out, w ? 0.022 : 0).toArray());
      nor.push(out.x, out.y, out.z);
      col.push(...Array(3).fill(light * (w ? 1 : 0.5)));
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return g;
}

export function bloomMaterial(THREE, reach) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.name = 'yard-bloom';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BUMPS}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      ${PLACE}
      transformed += normal * bumps((instanceMatrix * vec4(position, 1.0)).xyz) / length(instanceMatrix[1].xyz); // as the body
      // They close one after the other, so that no line runs through the garden where they end.
      transformed *= step(distance(plantAt.xz, cameraPosition.xz) + ${(reach * 0.4).toFixed(1)} * fract(float(gl_VertexID / 18) * 0.618), ${reach.toFixed(1)});
      #endif`);
  };
  return m;
}

/**
 * Heads of flowers near the tips of the sprays: `plume`, the long ones of a butterfly bush, two crossed cards each; otherwise the flat round
 * clusters of hydrangeas and mock orange. `size`: their length or radius in m, `scale`: about that of the plant. Picture: paintBlossoms.
 */
export function blossoms(THREE, loose, size, scale, plume) {
  const p = loose.attributes.position, n = loose.attributes.normal, pos = [], nor = [], uv = [], lift = [], V = () => new THREE.Vector3(), rand = rng(plume ? 9 : 5);
  const root = V(), tip = V(), out = V(), way = V(), a = V(), b = V(), v = V();
  const put = (at, u, w, bend) => { pos.push(at.x, at.y, at.z); uv.push(u, w); lift.push(out.x, out.y, out.z); v.copy(out).addScaledVector(bend, 0.6).normalize(); nor.push(v.x, v.y, v.z); };
  for (let i = 0; i < p.count; i += 6) {
    root.fromBufferAttribute(p, i).add(v.fromBufferAttribute(p, i + 1)).multiplyScalar(0.5);
    tip.fromBufferAttribute(p, i + 2).add(v.fromBufferAttribute(p, i + 5)).multiplyScalar(0.5);
    if (tip.y < 0.3) continue;
    out.fromBufferAttribute(n, i);
    way.copy(tip).sub(root);
    const at = root.clone().addScaledVector(way, plume ? 0.66 : 0.6 + 0.2 * rand()), r = (size * (0.65 + 0.7 * rand())) / scale; // among the outermost leaves
    way.normalize().addScaledVector(out, 0.3).normalize();
    if (plume) {
      a.crossVectors(way, out).normalize(); b.crossVectors(way, a);
      const end = at.clone().addScaledVector(way, r);
      for (const side of [a, b]) {
        const w = side.clone().multiplyScalar(r * 0.17), c = [at.clone().sub(w), at.clone().add(w), end.clone().add(w), end.clone().sub(w)], U = [[0.5, 0], [1, 0], [1, 1], [0.5, 1]];
        for (const k of [0, 1, 2, 0, 2, 3]) put(c[k], ...U[k], v.copy(side).multiplyScalar(k === 1 || k === 2 ? 1 : -1).clone());
      }
    } else for (let twin = 0; twin < 2; twin++) {
      if (twin && rand() < 0.35) continue;
      out.fromBufferAttribute(n, i);
      at.addScaledVector(v.crossVectors(way, out), twin * 2.6 * r * (rand() < 0.5 ? 1 : -1)).addScaledVector(out, twin ? 0 : 0.3 * r);
      out.add(v.set(0, 0.45, 0)).normalize(); // they turn to the light
      a.set(out.z, 0, -out.x).normalize(); b.crossVectors(out, a);
      const turn = rand() * 6.283, top = at.clone().addScaledVector(out, r * 0.55), edge = (k) => { const x = Math.cos(turn + k * 1.0472), y = Math.sin(turn + k * 1.0472), d = a.clone().multiplyScalar(x).addScaledVector(b, y); put(at.clone().addScaledVector(d, r), 0.25 + 0.25 * x, 0.5 + 0.5 * y, d); };
      for (let k = 0; k < 6; k++) { edge(k); edge(k + 1); put(top, 0.25, 0.5, out); }
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, size3] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['lift', lift, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size3));
  return g;
}

/** Generator: pauses often. The picture of both kinds, in shades of white: left a cluster from above, right a plume with its tip at the top. */
export function* paintBlossoms() {
  const S = 128, canvas = Object.assign(document.createElement('canvas'), { width: 2 * S, height: S }), g = canvas.getContext('2d'), rand = rng(31);
  const floret = (x, y, r, light, petals) => {
    const turn = rand() * 6.283, c = Math.round(255 * light);
    for (let k = 0; k < petals; k++) {
      const a = turn + (k * 6.283) / petals;
      g.fillStyle = `rgb(${c}, ${c}, ${c})`;
      g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, r * 0.42, a, 0, 6.283); g.fill();
    }
    g.fillStyle = `rgb(${c * 0.72}, ${c * 0.7}, ${c * 0.42})`;
    g.beginPath(); g.arc(x, y, r * 0.17, 0, 6.283); g.fill();
  };
  // The first lie deepest, in the shade of the others.
  for (let i = 0; i < 95; i++) { if (i % 24 === 23) yield; const a = rand() * 6.283, d = Math.sqrt(rand()) * (0.36 + 0.09 * Math.sin(3 * a)) * S; floret(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, 8.5 + 2 * rand(), 0.5 + 0.5 * Math.min(1, i / 60) * (0.85 + 0.15 * rand()), 4); }
  for (let i = 0; i < 420; i++) { if (i % 24 === 23) yield; const up = rand() ** 1.25, wide = 0.4 * (1 - up) ** 0.6 * Math.min(1, 0.55 + 5 * up); floret(S * 1.5 + (rand() * 2 - 1) * wide * S, S * (0.97 - 0.93 * up), 3.4 + 1.5 * rand() * (1 - up), 0.45 + 0.55 * Math.min(1, i / 260) * (0.75 + 0.25 * rand()), 4); }
  return canvas;
}

/** They move with the sprays they sit on (sprayMaterial). */
export function blossomMaterial(THREE, map) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.35, side: THREE.DoubleSide });
  m.name = 'yard-blossom';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 lift;\n${BUMPS}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      ${PLACE}
      transformed += lift * bumps((instanceMatrix * vec4(position, 1.0)).xyz) / length(instanceMatrix[1].xyz);
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  return m;
}

/** A square of foliage without gaps that repeats, painted from the sprays: dark twigs below, the outermost leaves on top. */
export function* paintFoliage(image, px) {
  const canvas = Object.assign(document.createElement('canvas'), { width: px, height: px }), g = canvas.getContext('2d');
  const w = image.width / 3, size = (SPRAY / TILE) * px, rand = rng(7), layers = 5, each = 58;
  g.fillStyle = '#17170f';
  g.fillRect(0, 0, px, px);
  for (let l = 0; l < layers; l++) {
    // What was painted so far lies deeper.
    g.fillStyle = `rgba(14, 16, 8, ${l ? 0.36 : 0})`;
    g.fillRect(0, 0, px, px);
    for (let i = 0; i < each; i++) {
      const x = rand() * px, y = rand() * px, a = rand() * 6.283, s = size * (0.75 + 0.5 * rand());
      g.globalAlpha = 1;
      for (const dx of [-px, 0, px]) for (const dy of [-px, 0, px]) {
        if (x + dx < -s || x + dx > px + s || y + dy < -s || y + dy > px + s) continue;
        g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x + dx, y + dy);
        g.drawImage(image, w, 0, w, image.height, -s / 2, -s / 2, s, s);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (i % 10 === 9) yield;
    }
  }
  return canvas;
}

/** A wild bush of the woods, 1 m wide and 1 m high: `many` leafy twigs of `size` m on stems that fan out from one foot, open enough to look into. */
export function wildBush(THREE, many, size, stems) {
  const rand = rng(31), pos = [], nor = [], uv = [], col = [], V = () => new THREE.Vector3(), at = V(), way = V(), side = V(), out = V();
  const quad = (a, b, lit) => { // a, b: half widths at the foot and the tip; b also tells twig (leaves) from stem
    for (const [i, j] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
      const w = j ? b : a;
      pos.push(at.x + side.x * i * w + way.x * j, at.y + side.y * i * w + way.y * j, at.z + side.z * i * w + way.z * j);
      nor.push(out.x, out.y, out.z);
      uv.push(stems ? 0.1667 + i * 0.0015 : (0.5 + i * 0.49) / 3, stems ? 0.01 + 0.06 * j : 0.01 + 0.98 * j); // the linden: broad leaves
      col.push(lit, lit, lit);
    }
  };
  const fans = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + rand(), t = i ? 0.35 + 0.75 * rand() : 0.1; return [Math.sin(t) * Math.cos(a) * 0.52, Math.cos(t), Math.sin(t) * Math.sin(a) * 0.52].map((v) => v * (0.75 + 0.3 * rand())); });
  for (const [x, y, z] of stems ? fans : []) {
    at.set(x * 0.1, -0.12, z * 0.1); way.set(x * 0.8, y * 0.8 + 0.12, z * 0.8); out.set(x, 0.3, z).normalize();
    for (const a of [0, 1]) { side.set(a ? 1 : 0, 0, a ? 0 : 1); quad(0.016, 0.005, 0.3); }
  }
  for (let k = 0; k < (stems ? 0 : many); k++) {
    // Along a stem, more of them further out; every fourth hangs low, so that the bush closes towards the ground.
    const [x, y, z] = fans[k % fans.length], low = k % 4 === 3, t = low ? 0.12 + 0.2 * rand() : 0.3 + 0.7 * Math.sqrt(rand()), a = rand() * 6.283;
    at.set(x * t + 0.1 * (rand() - 0.5), y * t, z * t + 0.1 * (rand() - 0.5));
    way.set(Math.cos(a), low ? 0.05 + 0.3 * rand() : 0.1 + 0.9 * rand(), Math.sin(a)).normalize().addScaledVector(out.set(x, 0, z), 0.9).normalize();
    side.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).addScaledVector(way, -side.dot(way)).normalize();
    const s = size * (0.75 + 0.5 * rand());
    way.multiplyScalar(s);
    out.copy(at).addScaledVector(way, 0.6).setY(at.y * 0.7 + 0.25).normalize(); // lit as one round bush, not as cards
    quad(s * 0.5, s * 0.5, 0.45 + 0.55 * Math.min(1, Math.hypot(at.x + way.x * 0.5, (at.y + way.y * 0.5) * 0.55, at.z + way.z * 0.5) / 0.5));
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  return g;
}

export function wildMaterial(THREE, reach, map) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.35, side: THREE.DoubleSide, vertexColors: true });
  m.name = 'yard-wild';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      ${PLACE}
      ${sink(reach)}
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  return m;
}

const PLACE = `
  vec4 plantAt = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);`;
const sink = (reach) => `transformed.y *= 1.0 - smoothstep(${(reach * 0.86).toFixed(1)}, ${reach.toFixed(1)}, distance(plantAt.xz, cameraPosition.xz));`;
/** Shears bend a hedge a little in and out; a shrub is never quite like the next. World metres in, metres outwards. */
const BUMPS = `float bumps(vec3 p) { return 0.028 * sin(p.x * 2.1 + 1.7 * sin(p.z * 1.3)) + 0.026 * sin(p.z * 2.6 + 1.3 * sin(p.x * 1.7 + p.y)) + 0.014 * sin(p.y * 6.0 + p.x * 4.0 - p.z * 5.0); }`;

/** The body. `foliage`: uniform with the painted square, white until it is there; `there`: 0..1. */
export function bodyMaterial(ctx, reach, foliage, there) {
  const { THREE } = ctx, m = new THREE.MeshLambertMaterial();
  m.name = 'yard-plant';
  m.customProgramCacheKey = () => `yard-plant|${reach}`; // the reach is written into the shader
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { foliage, foliageThere: there, groundNoise: { value: groundNoise(THREE) } });
    const varyings = 'varying vec3 vSpot; varying float vUp;';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec3 aOut;\n${varyings}\n${BUMPS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        ${PLACE}
        vec3 spot = (instanceMatrix * vec4(position, 1.0)).xyz;
        vUp = position.y;
        // Along the world, so that the pieces of a hedge meet; turned with it, or slanted sides would stretch the leaves.
        vec2 ahead = normalize(instanceMatrix[2].xz);
        vSpot = vec3(dot(spot.xz, vec2(ahead.y, -ahead.x)), spot.y, dot(spot.xz, ahead));
        transformed += aOut * bumps(spot) * min(1.0, position.y * 4.0) / length(instanceMatrix[1].xyz);
        ${sink(reach)}
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${varyings}\nuniform sampler2D foliage, groundNoise; uniform float foliageThere;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 dx = dFdx(vSpot) / ${TILE.toFixed(3)}, dy = dFdy(vSpot) / ${TILE.toFixed(3)}, spot = vSpot / ${TILE.toFixed(3)}, side = abs(cross(dx, dy));
        // From the side that the face looks at; the leaves hide where one view ends and the next begins.
        vec3 leaves = side.y > max(side.x, side.z) ? textureGrad(foliage, spot.xz, dx.xz, dy.xz).rgb
          : side.x > side.z ? textureGrad(foliage, spot.zy + 0.37, dx.zy, dy.zy).rgb : textureGrad(foliage, spot.xy + 0.71, dx.xy, dy.xy).rgb;
        leaves = mix(vec3(0.17), leaves, foliageThere);
        vec3 wide = texture2D(groundNoise, (vSpot.zy + vSpot.xx) * 0.31).rgb - 0.5;
        diffuseColor.rgb *= leaves * (1.0 + 0.9 * wide.g) * mix(vec3(1.0), vec3(1.16, 1.05, 0.7), clamp(wide.r * 1.6 + 0.25, 0.0, 1.0));
        diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.0, 0.5, vUp)); // little light gets down between the plants`);
  };
  return m;
}

/** The loose sprays, lit like the body they stick out of. */
export function sprayMaterial(THREE, reach, map) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide });
  m.name = 'yard-spray';
  m.customProgramCacheKey = () => `yard-spray|${reach}`;
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying float vUp;\n${BUMPS}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
        ${PLACE}
        vUp = position.y;
        vec3 spot = (instanceMatrix * vec4(position, 1.0)).xyz;
        // Far away they lie down on the body, one after the other.
        float gone = smoothstep(${(reach * 0.6).toFixed(1)}, ${reach.toFixed(1)}, distance(plantAt.xz, cameraPosition.xz) + 6.0 * fract(float(gl_VertexID / 6) * 0.618));
        transformed += normal * (bumps(spot) - 0.16 * gone) / length(instanceMatrix[1].xyz);
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vUp;')
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.0, 0.5, vUp));');
  };
  return m;
}

/** Bare soil with a ragged edge below the plants: a square of 2 x 2 per plant. */
export function soilMaterial(THREE, reach) {
  const m = new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.name = 'yard-soil';
  m.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(THREE) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSpot; varying vec3 vOwn;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        ${PLACE}
        vSpot = (instanceMatrix * vec4(position, 1.0)).xz;
        // Metres from the middle, and how far the soil reaches: further along a row, so that it does not break.
        vOwn = vec3(position.xz * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz)), length(instanceMatrix[0].xyz) * (1.0 - smoothstep(${(reach * 0.7).toFixed(1)}, ${reach.toFixed(1)}, distance(plantAt.xz, cameraPosition.xz))));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSpot; varying vec3 vOwn; uniform sampler2D groundNoise;')
      .replace('#include <color_fragment>', `
        vec3 fine = texture2D(groundNoise, vSpot * 0.9).rgb - 0.5, soft = texture2D(groundNoise, vSpot * 0.23).rgb - 0.5;
        if (length(vOwn.xy * vec2(1.0, 0.8)) > vOwn.z * (0.74 + soft.g * 0.5 + fine.g * 0.35)) discard;
        diffuseColor.rgb *= mix(vec3(0.085, 0.064, 0.044), vec3(0.15, 0.118, 0.08), clamp(0.5 + soft.g + fine.g, 0.0, 1.0)) * (1.0 + fine.r * 1.2);`);
  };
  return m;
}
