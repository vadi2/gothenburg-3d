// Black cloth flags with one white letter each, on wires from house to house across Haga Nygata (docs/reference/hisingen-compared.md).
import { flatToXZArray } from '../../core/geo.js';
import { wireMaterial } from '../catenary.js';

const STREETS = { 'Haga Nygata': ['HAGA', 'VÄLKOMMEN', 'KAFFE', 'HANTVERK', 'FIKA', 'BULLAR', 'HEMBAKAT', 'LOPPIS'] };
const APART = 40, STEP = 2;                 // m between lines, m between the places tried
const SIDE = 11, LOW = 65;                  // m from the middle of the street to a house; dm, lower houses do not hold a wire
const HOOK = 5.75, SAG = 0.3;               // m: height of the ends of a wire, and how far its middle hangs below them
const WIDE = 0.58, HIGH = 0.82, PITCH = 0.76, ROWS = 4, COLS = 4;
const CLOTH = '#17181a', INK = '#e9e6de', VIEW = 260;

/** Hangs them all up as one mesh for the cloth and one for the wires. */
export function hangFlags(ctx, segments) {
  const { THREE } = ctx, lines = [];
  for (const [name, words] of Object.entries(STREETS)) {
    const queue = [...words]; // each word goes to the back once it hangs, so neighbours differ
    let next = APART / 2;
    for (const s of segments) {
      if (s.n !== name || s.c === 'layby' || s.tu || s.br || s.lv) continue;
      const p = flatToXZArray(s.p);
      for (let i = 0; i + 3 < p.length; i += 2) {
        const len = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) || 1, ux = (p[i + 2] - p[i]) / len, uz = (p[i + 3] - p[i + 1]) / len;
        for (; next < len; ) {
          const line = across(ctx, p[i] + ux * next, p[i + 1] + uz * next, -uz, ux);
          const k = line ? queue.findIndex((w) => w.length * PITCH < 2 * line.half - 1.2) : -1;
          if (k >= 0) { const [word] = queue.splice(k, 1); queue.push(word); lines.push({ ...line, word }); }
          next += k >= 0 ? APART : STEP;
        }
        next -= len;
      }
    }
  }
  if (!lines.length) return;
  const letters = [...new Set(lines.flatMap((l) => [...l.word]))];
  const time = { value: 0 }, wire = wireMaterial(ctx), group = new THREE.Group();
  group.name = 'street-flags';
  const cloth = new THREE.Mesh(sew(THREE, lines, letters), swaying(new THREE.MeshLambertMaterial({ map: print(ctx, letters) }), time));
  cloth.castShadow = cloth.receiveShadow = true;
  group.add(cloth, new THREE.Mesh(string(THREE, lines, wire.quad), wire.material));
  for (const mesh of group.children) mesh.matrixAutoUpdate = false;
  ctx.prepare(group, true);
  ctx.scene.add(group);
  const { center, radius } = cloth.geometry.boundingSphere;
  ctx.onUpdate((dt) => {
    if (!(group.visible = ctx.camera.position.distanceTo(center) < VIEW + radius)) return;
    time.value = (time.value + dt) % 3600;
    wire.update(dt);
  });
  ctx.stats.streetFlags = lines.length;
}

/** The wire over x,z along the unit vector n, from wall to wall; null where a house is missing or too low. */
function across(ctx, x, z, nx, nz) {
  const ends = [1, -1].map((k) => {
    const house = (d) => { const c = ctx.blockedAt(x + nx * k * d, z + nz * k * d); return c?.kind === 'building' ? c : null; };
    let d = 0.5;
    while (d <= SIDE && !house(d)) d += 0.5;
    if (!(house(d)?.data?.h >= LOW)) return 0;
    let lo = d - 0.5;
    for (let i = 0; i < 5; i++) { const m = (lo + d) / 2; if (house(m)) d = m; else lo = m; }
    return d;
  });
  if (!ends[0] || !ends[1]) return null;
  const m = (ends[0] - ends[1]) / 2, cx = x + nx * m, cz = z + nz * m;
  return { x: cx, z: cz, y: ctx.heightAt(cx, cz) + HOOK, nx, nz, half: (ends[0] + ends[1]) / 2 };
}
const hang = (l, u) => l.y - SAG * (1 - (u / l.half) ** 2); // height of the wire u metres from its middle

/** Both faces of every flag. Seen from either side the word reads from left to right, as with two cloths back to back. */
function sew(THREE, lines, letters) {
  const pos = [], nor = [], uv = [], sway = [], index = [];
  lines.forEach(({ word, ...l }, n) => {
    for (const f of [1, -1]) [...word].forEach((c, i) => {
      const mid = (i - (word.length - 1) / 2) * PITCH * f, k = letters.indexOf(c), at = pos.length / 3;
      const flag = f > 0 ? i : word.length - 1 - i, luck = (q) => ((Math.sin((n * 37 + flag) * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1; // the same cloth from both sides
      const tilt = (luck(1) - 0.5) * 0.09, fold = 0.02 + 0.03 * luck(2), turn = luck(3) * 6.28, high = HIGH * (0.96 + 0.07 * luck(4));
      for (let r = 0; r <= ROWS; r++) for (let q = 0; q <= COLS; q++) {
        const e = q / COLS - 0.5, down = r / ROWS, along = e * f * 7 + turn; // folds run down from the wire and open towards the foot
        const u = mid + e * WIDE * f * (1 - 0.05 * down) + tilt * down * high, out = fold * down * Math.sin(along) + f * 0.004;
        const slope = fold * down * Math.cos(along) * 7 / WIDE, size = f / Math.hypot(1, slope);
        pos.push(l.x + l.nx * u - l.nz * out, hang(l, mid + e * WIDE * f) - 0.02 - down * high, l.z + l.nz * u + l.nx * out);
        nor.push((-l.nz - l.nx * slope) * size, 0, (l.nx - l.nz * slope) * size);
        uv.push((k + 0.5 + e) / letters.length, 1 - down);
        sway.push(-l.nz, l.nx, down, n * 2.1 + mid * 0.9); // the way it swings, how much, and when
      }
      for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { const a = at + r * (COLS + 1) + q, b = a + COLS + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    });
  });
  const g = new THREE.BufferGeometry();
  for (const [name, list, size] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['sway', sway, 4]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  g.setIndex(index); g.computeBoundingSphere();
  return g;
}

function string(THREE, lines, quad) {
  const list = [], box = new THREE.Box3(), v = new THREE.Vector3();
  for (const l of lines) for (let i = 0, n = 10; i < n; i++) for (const q of [i, i + 1]) {
    const u = l.half * (2 * q / n - 1);
    list.push(l.x + l.nx * u, hang(l, u), l.z + l.nz * u);
    box.expandByPoint(v.fromArray(list, list.length - 3));
    if (q > i) list.push(0.006);
  }
  const g = new THREE.InstancedBufferGeometry(), buf = new THREE.InstancedInterleavedBuffer(new Float32Array(list), 7);
  g.setAttribute('position', quad); g.setIndex([0, 1, 2, 2, 1, 3]);
  [['wireA', 3, 0], ['wireB', 3, 3], ['wireR', 1, 6]].forEach(([name, size, at]) => g.setAttribute(name, new THREE.InterleavedBufferAttribute(buf, size, at)));
  g.instanceCount = list.length / 7;
  g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  return g;
}

/** One cell per letter, side by side. */
function print({ THREE }, letters) {
  const W = 96, H = 136, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W * letters.length; c.height = H;
  g.fillStyle = CLOTH; g.fillRect(0, 0, c.width, H);
  g.fillStyle = INK; g.font = '600 78px Georgia, "DejaVu Serif", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  letters.forEach((l, i) => g.fillText(l, (i + 0.5) * W, H * 0.54, W - 14));
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, 7, c.width, 2); // the hem round the wire
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return map;
}

/** Hangs still at the wire and swings a little at the foot, each flag in its own time. */
function swaying(material, time) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.flagTime = time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 sway;\nuniform float flagTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      float swing = sway.z * sway.z * (0.07 * sin(flagTime * 1.3 + sway.w) + 0.035 * sin(flagTime * 2.9 + sway.w * 2.3) + 0.03);
      transformed.xz += sway.xy * swing;`);
  };
  material.customProgramCacheKey = () => 'street-flags';
  return material;
}
