// Black cloth flags between two wires from house to house across Haga Nygata, every line the same (docs/reference/haga-nygata.md).
import { flatToXZArray } from '../../core/geo.js';
import { wireMaterial } from '../catenary.js';
import { onCardOnly } from '../../core/let-go.js';

const STREET = 'Haga Nygata', ENDS = ['HAGA GÖTEBORG', 'SINCE 1648'];
const FLAGS = [...ENDS, ...'HAGA', ...ENDS], PRINTS = [...new Set(FLAGS)];
const APART = 28, STEP = 2;                 // m between lines, m between the places tried
const SIDE = 7, LOW = 62, FRONT = 1.2;      // m from the middle of the street to a house; dm, lower houses do not hold a wire; m of wall on both sides of a hook
const HOOK = 6.5, EAVES = 0.3, SAG = 0.25;  // m: height of the ends of a wire, or how far below the eaves of a lower house, and how far its middle hangs below them
const WIDE = 0.72, HIGH = 1, ROWS = 4, COLS = 4;
const PITCH = [0.76, 1.2];                  // m from flag to flag, so that a line reaches from wall to wall: where the street is narrower, or wider because a house stands back, none hangs
const CLOTH = '#252422', INK = '#d9d7d0', VIEW = 260;

/** Hangs them all up as one mesh for the cloth and one for the wires. */
export function hangFlags(ctx, segments) {
  const { THREE } = ctx, lines = [];
  let next = APART / 2;
  for (const s of segments) {
    if (s.n !== STREET || s.c === 'layby' || s.tu || s.br || s.lv) continue;
    const p = flatToXZArray(s.p);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const len = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) || 1, ux = (p[i + 2] - p[i]) / len, uz = (p[i + 3] - p[i + 1]) / len;
      while (next < len) {
        const line = across(ctx, p[i] + ux * next, p[i + 1] + uz * next, -uz, ux);
        if (line) lines.push(line);
        next += line ? APART : STEP;
      }
      next -= len;
    }
  }
  if (!lines.length) return;
  const time = { value: 0 }, wire = wireMaterial(ctx), group = new THREE.Group();
  group.name = 'street-flags';
  const cloth = new THREE.Mesh(sew(THREE, lines), swaying(new THREE.MeshLambertMaterial({ map: print(ctx) }), time));
  cloth.castShadow = cloth.receiveShadow = true;
  group.add(cloth, new THREE.Mesh(string(THREE, lines, wire.quad), wire.material));
  for (const mesh of group.children) mesh.matrixAutoUpdate = false;
  ctx.prepare(group, true);
  ctx.scene.add(group);
  const { center, radius } = cloth.geometry.boundingSphere;
  ctx.onUpdate((dt) => {
    if (!(group.visible = ctx.camera.position.distanceTo(center) < VIEW + radius)) return;
    time.value = (time.value + dt) % 3600;
    wire.update();
  });
  ctx.stats.streetFlags = lines.length;
}

/** The wire over x,z along the unit vector n, from wall to wall; null where a house is missing or too low, or the width is wrong. */
function across(ctx, x, z, nx, nz) {
  let hook = HOOK;
  const ends = [1, -1].map((k) => {
    const house = (d, along = 0) => { const c = ctx.blockedAt(x + nx * k * d - nz * along, z + nz * k * d + nx * along); return c?.kind === 'building' ? c : null; };
    let d = 0.5;
    while (d <= SIDE && !house(d)) d += 0.5;
    const high = house(d)?.data?.h;
    if (!(high >= LOW)) return 0;
    hook = Math.min(hook, high / 10 - EAVES);
    let lo = d - 0.5;
    for (let i = 0; i < 5; i++) { const m = (lo + d) / 2; if (house(m)) d = m; else lo = m; }
    return [FRONT, -FRONT].every((u) => house(d + 0.4, u) && !house(d - 0.4, u)) ? d : 0; // not in a gap between two houses
  });
  if (!ends[0] || !ends[1]) return null;
  const m = (ends[0] - ends[1]) / 2, cx = x + nx * m, cz = z + nz * m;
  const half = (ends[0] + ends[1]) / 2, pitch = (2 * half - WIDE - 0.4) / (FLAGS.length - 1);
  return pitch < PITCH[0] || pitch > PITCH[1] ? null : { x: cx, z: cz, y: ctx.heightAt(cx, cz) + hook, nx, nz, half, pitch };
}
const hang = (l, u) => l.y - SAG * (1 - (u / l.half) ** 2); // height of the wire u metres from its middle

/** Both faces of every flag. Seen from either side the line reads from left to right, as with two cloths back to back. */
function sew(THREE, lines) {
  const pos = [], nor = [], uv = [], sway = [], index = [];
  lines.forEach((l, n) => {
    for (const f of [1, -1]) FLAGS.forEach((c, i) => {
      const mid = (i - (FLAGS.length - 1) / 2) * l.pitch * f, k = PRINTS.indexOf(c), at = pos.length / 3;
      const flag = f > 0 ? i : FLAGS.length - 1 - i, luck = (q) => ((Math.sin((n * 37 + flag) * 12.9898 + q * 78.233) * 43758.5453) % 1 + 1) % 1; // the same cloth from both sides
      const tilt = (luck(1) - 0.5) * 0.09, fold = 0.02 + 0.03 * luck(2), turn = luck(3) * 6.28, high = HIGH * (0.96 + 0.07 * luck(4));
      for (let r = 0; r <= ROWS; r++) for (let q = 0; q <= COLS; q++) {
        const e = q / COLS - 0.5, down = r / ROWS, along = e * f * 7 + turn; // folds run down from the wire and open towards the foot
        const u = mid + e * WIDE * f * (1 - 0.05 * down) + tilt * down * high, out = fold * down * Math.sin(along) + f * 0.004;
        const slope = fold * down * Math.cos(along) * 7 / WIDE, size = f / Math.hypot(1, slope);
        pos.push(l.x + l.nx * u - l.nz * out, hang(l, mid + e * WIDE * f) - 0.02 - down * high, l.z + l.nz * u + l.nx * out);
        nor.push((-l.nz - l.nx * slope) * size, 0, (l.nx - l.nz * slope) * size);
        uv.push((k + 0.5 + e) / PRINTS.length, 1 - down);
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
  for (const l of lines) for (const down of [0, HIGH]) for (let i = 0, n = 10; i < n; i++) for (const q of [i, i + 1]) {
    const u = l.half * (2 * q / n - 1);
    list.push(l.x + l.nx * u, hang(l, u) - down, l.z + l.nz * u);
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

/** One cell per print, side by side: a letter as high as the cloth allows, or two short lines. */
function print({ THREE }) {
  const W = 128, H = 178, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W * PRINTS.length; c.height = H;
  g.fillStyle = CLOTH; g.fillRect(0, 0, c.width, H);
  g.fillStyle = INK; g.font = '900 100px "Arial Black", Arial, "Liberation Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  /** One word in a box of w by h that stands on y: the lettering is narrow, whatever font is there. */
  const set = (word, x, y, w, h) => {
    const m = g.measureText(word);
    g.save(); g.translate(x, y); g.scale(w / m.width, h / 72); g.fillText(word, 0, 0); g.restore();
  };
  PRINTS.forEach((text, i) => {
    const x = (i + 0.5) * W, [top, foot] = text.split(' ');
    if (!foot) set(top, x, 152, 72, 126);
    else if (top === 'HAGA') { set(top, x, 104, 100, 44); set(foot, x, 128, 84, 16); }
    else { set(top, x, 86, 64, 22); set(foot, x, 116, 52, 22); }
  });
  g.fillStyle = 'rgba(255,255,255,0.07)'; for (const y of [7, H - 9]) g.fillRect(0, y, c.width, 2); // the hems round the wires
  const map = onCardOnly(new THREE.CanvasTexture(c));
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return map;
}

/** Held by both wires, the cloth fills in between, each flag in its own time; the lower wire gives a little. */
function swaying(material, time) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.flagTime = time;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 sway;\nuniform float flagTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      float swing = sin(sway.z * 2.6) * (0.07 * sin(flagTime * 1.3 + sway.w) + 0.035 * sin(flagTime * 2.9 + sway.w * 2.3) + 0.03);
      transformed.xz += sway.xy * swing;`);
  };
  material.customProgramCacheKey = () => 'street-flags';
  return material;
}
