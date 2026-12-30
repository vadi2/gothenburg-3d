// The white water at Dämmet, the weir by Ullevi: what falls over the bend of the wall, runs from pool to pool in the fish pass, shoots out under the gates and breaks over the stones below.
// Sheets of streaks that slide along with the flow. The dam itself: landmarks/dammet.js; the two levels of the river: bridges/dammet.js.
import { HEAD } from '../bridges/dammet.js';
import { hash01 } from '../core/geo.js';
import { lowWater } from '../core/low-water.js';
import { DAM, FALL, LOW, RUBBLE, across, pools } from '../landmarks/dammet.js';

const NEAR = 260; // m: from further off nothing is seen to move
const range = (n) => Array.from({ length: n }, (_, i) => i);

export default {
  name: 'dammet-water',
  order: 36, // the ground is there
  init(ctx) {
    const { THREE } = ctx, map = streaks(THREE), [x, z] = [DAM.a[0], -DAM.a[1]], foot = lowWater(ctx.heightAt(x, z)) - LOW;
    const pos = [], uv = [], strength = [];
    // Corners a, b at the start of the flow and c, d (below b, a) at its end: [east, north, m above the foot of the model in landmarks/dammet.js, how white].
    const sheet = (a, b, c, d, from, to, wide, off = 0) => {
      for (const [p, u, v] of [[a, 0, from], [b, wide, from], [c, wide, to], [a, 0, from], [c, wide, to], [d, 0, to]]) { pos.push(p[0], foot + p[2], -p[1]); uv.push((off + u) / 2.4, v / 5); strength.push(1, 1, 1, p[3]); }
    };
    flows(sheet);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(strength, 4));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(range(pos.length / 3).flatMap(() => [0, 1, 0]), 3));
    const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    mesh.name = 'dammet-water';
    mesh.renderOrder = 3; // on the river, which is see-through as well
    mesh.receiveShadow = true;
    ctx.scene.add(mesh);
    ctx.onUpdate((dt) => {
      const { position: p } = ctx.camera;
      if (Math.hypot(p.x - x, p.z - z) < NEAR) map.offset.y = (map.offset.y - dt * 0.42) % 1;
    });
  },
};

export const flows = (sheet) => { for (const part of [fall, pass, gates, riffle]) part(sheet); }; // the test looks at them too

/** Over the crest, in an arc down to the foot of the wall, and a skirt of foam there. */
function fall(sheet) {
  const [d0, d1] = FALL, n = 14, TOP = LOW + HEAD, arc = [[-0.05, TOP + 0.02, 0.3], [0.09, TOP - 0.02, 0.85], [0.17, TOP - 0.2, 1], [0.24, 0.09, 1], [0.5, 0.08, 0.75], [0.85, 0.07, 0]]; // part of the way across, height, how white
  for (const i of range(n)) for (const k of range(arc.length - 1)) {
    const p = d0 + ((d1 - d0) * i) / n, q = d0 + ((d1 - d0) * (i + 1)) / n, end = (d) => Math.min(1, (d - d0) / 3, (d1 - d) / 2), at = (d, [t, y, w]) => [...across(d, t), y, w * Math.max(0, end(d))];
    const [a, b] = [arc[k], arc[k + 1]];
    sheet(at(p, a), at(q, a), at(q, b), at(p, b), k * 0.8, (k + 1) * 0.8, q - p);
  }
}

/** From pool to pool: a short white tongue where the stones leave a gap, and its foam below. */
function pass(sheet) {
  const all = pools();
  all.slice(0, -1).forEach(([, to, y], i) => {
    const low = all[i + 1][2], mid = 0.3 + 0.4 * hash01(i + 5), at = (d, t, h, w) => [...across(to + d, t), h, w];
    const rows = [[-0.7, 0.05, y + 0.015, 0], [0, 0.07, y + 0.02, 0.8], [0.22, 0.08, low + 0.04, 1], [1.9, 0.16, low + 0.02, 0]];
    for (const k of range(3)) { const [a, b] = [rows[k], rows[k + 1]]; sheet(at(a[0], mid - a[1], a[2], a[3]), at(a[0], mid + a[1], a[2], a[3]), at(b[0], mid + b[1], b[2], b[3]), at(b[0], mid - b[1], b[2], b[3]), a[0], b[0], 0.6); }
  });
}

/** What shoots out under two of the gates. */
function gates(sheet) {
  const c = Math.cos(DAM.turn), k = Math.sin(DAM.turn), at = (u, v, y, w) => [DAM.a[0] + u * c - v * k, DAM.a[1] + u * k + v * c, y, w];
  for (const i of [1, 3]) {
    const [u0, u1] = [DAM.piers[i] + 0.2, DAM.piers[i + 1] - 0.2], rows = [[0.1, 0.1, 0.9], [1.6, 0.09, 0.8], [5, 0.075, 0]];
    for (const j of [0, 1]) { const [a, b] = [rows[j], rows[j + 1]]; sheet(at(u0, ...a), at(u1, ...a), at(u1, ...b), at(u0, ...b), a[0], b[0], u1 - u0); }
  }
}

/** Broken water over the stones, thinner towards the footbridge: a fine grid north from the dam, white in patches. */
function riffle(sheet) {
  const [a, b, , c, d] = RUBBLE, U = 18, V = 24, at = (i, j) => {
    const t = i / U, f = j / V, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], q = [d[0] + (c[0] - d[0]) * t, d[1] + (c[1] - d[1]) * t];
    const patch = Math.max(0, hash01(i * 13 + j * 29) * 0.6 + hash01((i >> 1) * 7 + (j >> 1) * 31 + 5) * 0.6 - 0.45);
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 0.09, i % U && j % V ? patch * (1.5 - f) : 0];
  };
  for (const i of range(U)) for (const j of range(V)) sheet(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), j * 2.6, (j + 1) * 2.6, 0.9, i * 0.9); // the streaks short, three to a metre: it tumbles
}

/** Tileable streaks along v, white with holes in the alpha. */
function streaks(THREE, W = 64, H = 128) {
  const px = new Uint8Array(W * H * 4), sum = new Float32Array(W * H);
  for (const i of range(26)) {
    const kx = 2 + Math.floor(12 * hash01(i + 1)), ky = Math.round((hash01(i + 60) - 0.5) * 6), a = hash01(i + 120) * 6.28;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) sum[y * W + x] += Math.cos(((kx * x) / W + (ky * y) / H) * 6.2832 + a + 0.9 * Math.sin((y / H) * 6.2832 * (1 + (i % 3)) + i)) / 3.6;
  }
  sum.forEach((v, i) => { px.set([236, 241, 240, 255 * Math.min(1, Math.max(0, 0.55 + 0.42 * v))], i * 4); });
  const t = new THREE.DataTexture(px, W, H);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
