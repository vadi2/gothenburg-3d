// Platforms at the tram stops (T10): a low paved strip with a kerb where the doors open, wherever the track runs
// on its own ground. In a street the pavement does that job. Built after `ready`, a few ms at a time.
import { flatToXZArray, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { Strips } from '../core/strips.js';
import { roadWidth } from '../core/road-width.js';
import { keepRight, SHIFT_STEP } from './trams.js';

const TOP = 0.3;                        // m above the ground: 6 cm over the rails, low enough to ride across
const LENGTH = 31;                      // m, a whole tram and a step
const FACE = 1.43;                      // m from the middle of the tram to the kerb
const WIDTHS = [2.6, 2.2, 1.8, 1.4, 1];// m, the widest that fits
const STEP = 1, SHORTEST = 8, RAMP = 1.6; // m
const REACH = 350;                      // m
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);

export default {
  name: 'tram-platforms',
  order: 46,
  init(ctx) {
    let work = null, done = false;
    const photo = ctx.materials.use(['concrete-slabs', 'granite-slabs']);
    ctx.onUpdate(() => {
      if (done) return;
      work ||= build(ctx, photo);
      let step;
      ctx.spare(() => { step = work.next(); return step.done || step.value; }); // true: it waits for data
      done = step?.done ?? false;
    });
  },
};

function* build(ctx, photo) {
  const net = ctx.trams?.network;
  if (!net) return;
  const { THREE } = ctx, H = ctx.groundAt ?? ctx.heightAt;
  let segments = null;
  ctx.load('roads').then((d) => { segments = d.segments; });
  while (!segments) yield true;

  // Only streets and rails near a stop matter.
  const stops = [], near = new Set(), cell = (v) => Math.floor(v / 60);
  for (const e of net.edges) for (const { s } of e.stops) {
    if (e.tunnel && s > e.tunnel[0] - 5 && s - LENGTH < e.tunnel[1] + 5) continue;
    const q = pointAt(e, Math.max(0, s - LENGTH / 2));
    stops.push({ e, s });
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) near.add(`${cell(q.x) + i},${cell(q.z) + j}`);
  }
  const lanes = new Grid(20);
  let n = 0;
  for (const s of segments) {
    if (++n % 200 === 0) yield;
    if (s.tu || s.br || (s.t === 'road' ? WALK.has(s.c) : s.c === 'tram')) continue;
    const p = flatToXZArray(s.p), r = s.t === 'road' ? roadWidth(s) / 2 + 0.1 : 1.9;
    for (let i = 0; i < p.length - 2; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4);
      const k = Math.ceil(Math.hypot(bx - ax, bz - az) / 50);
      let used = false;
      for (let j = 0; j <= k && !used; j++) used = near.has(`${cell(ax + ((bx - ax) * j) / (k || 1))},${cell(az + ((bz - az) * j) / (k || 1))}`);
      if (used) lanes.insert([ax, az, bx, bz, r], Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
  }

  const { stations = [], halfLen, halfDepth } = ctx.bikeShare ?? {};
  const atDocks = (x, z) => stations.some((s) => {
    const dx = x - s.x, dz = z - s.z, sin = Math.sin(s.facing), cos = Math.cos(s.facing);
    return Math.abs(dx * cos - dz * sin) < halfLen + 0.3 && Math.abs(dx * sin + dz * cos) < halfDepth + 0.3;
  });
  const free = (x, z, own) => {
    for (const [ax, az, bx, bz, r] of lanes.at(x, z)) if (distSqToSegment(x, z, ax, az, bx, bz) < r * r) return false;
    for (const [ax, az, bx, bz] of net.grid.near(x, z, FACE)) {
      if (distSqToSegment(x, z, ax, az, bx, bz) < (own ? FACE - 0.3 : FACE) ** 2) return false;
    }
    if (ctx.bridges && Math.abs(ctx.heightAt(x, z) - H(x, z)) > 0.05) return false;
    return !ctx.blockedAt(x, z) && !atDocks(x, z);
  };

  // For wheels, feet, benches and shelters: how far the platform at x,z lies above the ground, or 0.
  const pieces = new Strips();
  const platformAt = (x, z) => Math.max(0, pieces.at(x, z) - H(x, z));

  const group = new THREE.Group(), material = paving(THREE, photo);
  group.name = 'tram-platforms';
  const platforms = []; // for those who wait there (people.js): points along the kerb, rx, rz = away from the track
  let count = 0, tris = 0;
  for (const { e, s } of stops) {
    const shift = (e.shift ||= keepRight(e, net.grid)), rows = [];
    for (let d = Math.max(0, s - LENGTH + 0.5); d <= Math.min(e.len, s + 0.5); d += STEP) {
      const q = pointAt(e, d), u = d / SHIFT_STEP, i = Math.min(shift.length - 2, Math.floor(u));
      q.face = FACE + shift[i] + (shift[i + 1] - shift[i]) * (u - i);
      q.d = d;
      q.width = 0;
      const up = ctx.bridges?.trackAt?.('tram', q.x, q.z) ?? -Infinity; // on a viaduct (bridges.js) the doors open far above the ground
      for (let w = 0; w <= WIDTHS[0] + 0.01 && !(up > H(q.x, q.z) + 0.1); w += 0.2) {
        const o = q.face + w;
        if (!free(q.x + q.rx * o, q.z + q.rz * o, w < 0.3)) break;
        q.width = w;
      }
      rows.push(q);
    }
    yield;
    // The widest strip that has a decent length.
    let best = null;
    for (const w of WIDTHS) {
      for (let i = 0; i < rows.length; i++) {
        let j = i;
        while (j < rows.length && rows[j].width >= w - 0.01) j++;
        const len = (j - i - 1) * STEP;
        if (len >= SHORTEST && (!best || len > best.len * 1.3)) best = { w, len, rows: rows.slice(i, j) };
        i = j;
      }
    }
    if (!best) continue;
    const mesh = new THREE.Mesh(strip(THREE, best.rows, best.w, H, pieces), material);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.userData.maxDist = REACH;
    group.add(mesh);
    platforms.push({ w: best.w, kerb: best.rows.map((q) => ({ x: q.x + q.rx * q.face, z: q.z + q.rz * q.face, rx: q.rx, rz: q.rz })) });
    count++;
    tris += mesh.geometry.index.count / 3;
    yield;
  }
  ctx.scene.add(group);
  ctx.platforms = platforms;
  ctx.platformAt = platformAt; // others take its presence as a sign that all platforms are there
  ctx.stats.tramPlatforms = { count, triangles: tris };
}

/** Place on a track, with the direction to the right of travel. */
function pointAt(e, s) {
  const { pts: p, cum } = e;
  let k = 1;
  while (k < cum.length - 1 && cum[k] < s) k++;
  const l = cum[k] - cum[k - 1] || 1, f = (s - cum[k - 1]) / l;
  const dx = (p[2 * k] - p[2 * k - 2]) / l, dz = (p[2 * k + 1] - p[2 * k - 1]) / l;
  return { x: p[2 * k - 2] + dx * l * f, z: p[2 * k - 1] + dz * l * f, rx: -dz, rz: dx };
}

/** Kerb face, top and back edge; both ends slope down to the ground. `plat` = metres from the kerb, along, 1 on upright faces. */
function strip(THREE, rows, w, H, pieces) {
  const pos = [], nor = [], plat = [], idx = [], last = rows.length - 1;
  for (let i = 0; i <= last; i++) {
    const q = rows[i];
    const up = Math.min(1, (Math.min(i, last - i) * STEP) / RAMP);
    const at = (o, y, nx, ny, upright) => {
      const x = q.x + q.rx * (q.face + o), z = q.z + q.rz * (q.face + o);
      // Follows the ground, so the pools of lamplight (sky-lamps.js, 0.32 above it) stay on top.
      const top = H(x, z) + 0.02 + (TOP - 0.02) * up;
      pos.push(x, y ? top : H(x, z) - 0.15, z);
      nor.push(q.rx * nx, ny, q.rz * nx);
      plat.push(upright ? y * 0.3 : o, q.d, upright);
    };
    at(0, 0, -1, 0, 1); at(0, 1, -1, 0, 1);
    at(0, 1, 0, 1, 0); at(w, 1, 0, 1, 0);
    at(w, 1, 1, 0, 1); at(w, 0, 1, 0, 1);
  }
  for (let i = 0; i < last; i++) {
    const a = (i * 6 + 2) * 3;
    pieces.add(pos.slice(a, a + 3), pos.slice(a + 18, a + 21), rows[i].rx, rows[i].rz, w);
  }
  for (let i = 0; i < last; i++) for (const k of [0, 2, 4]) {
    const a = i * 6 + k, b = a + 6;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('plat', new THREE.Float32BufferAttribute(plat, 3));
  g.setIndex(idx);
  return g;
}

/** Granite kerb, a pale ribbed strip to feel with a cane, concrete slabs. Patterns fade where finer than a pixel. */
function paving(THREE, photo) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.name = 'tram-platform';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 plat; varying vec3 vPlat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlat = plat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPlat;
${photo.glsl}
Photo laid = PHOTO_NONE;
vec2 laidX, laidY;
float platHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float platNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f);
  return mix(mix(platHash(i), platHash(i + vec2(1, 0)), f.x), mix(platHash(i + vec2(0, 1)), platHash(i + 1.0), f.x), f.y); }
float platJoint(vec2 q, vec2 size, float w, float px) { // 1 in the joints between slabs, evened out from afar
  vec2 e = (0.5 - abs(fract(q) - 0.5)) * size; float a = max(px, 0.004);
  return max(1.0 - smoothstep(w, w + a, e.x), 1.0 - smoothstep(w, w + a, e.y)) * clamp(1.3 - px / 0.05, 0.0, 1.0);
}`).replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 at = vPlat.xy; float px = max(length(fwidth(at)), 1e-4), u = at.x;
  float fine = clamp(1.4 - px / 0.02, 0.0, 1.0), broad = platNoise(at * vec2(1.1, 0.7)), speck = mix(0.5, platHash(floor(at / 0.012)), fine);
  laidX = dFdx(at); laidY = dFdy(at);
  if (photoOn > 0.0 && (u < 0.3 || u >= 0.7 || vPlat.z > 0.5)) { // the guide strip stays drawn
    bool kerb = u < 0.3 || vPlat.z > 0.5;
    vec2 fit = vec2(1.0, kerb ? 0.9 : 1.0);
    laid = photoPick(kerb ? 1 : 0, (at - vec2(kerb ? 0.0 : 0.7, 0.0)) * fit, laidX * fit, laidY * fit);
    speck = mix(speck, 0.5, photoOn);
  }
  vec3 c;
  if (u < 0.3 || vPlat.z > 0.5) { // kerb stones, a metre each
    vec2 q = vec2(0.5, at.y);
    c = mix(vec3(0.43, 0.42, 0.40), vec3(0.58, 0.565, 0.54), platHash(vec2(floor(q.y), 3.0)) * 0.5 + speck * 0.5);
    c *= 1.0 - 0.55 * platJoint(q, vec2(1.0), 0.006, px);
    c *= 1.0 - 0.4 * (1.0 - smoothstep(0.004, 0.012 + px, abs(u - 0.3))) * (1.0 - step(0.5, vPlat.z));
  } else if (u < 0.7) { // guide strip
    float rib = mix(0.5, smoothstep(0.25, 0.45, abs(fract(u / 0.067) - 0.5)), clamp(1.4 - px / 0.025, 0.0, 1.0));
    c = vec3(0.74, 0.73, 0.69) * (1.0 - 0.28 * rib) * (0.92 + 0.12 * speck);
    c *= 1.0 - 0.4 * platJoint(vec2(0.5, at.y / 0.4), vec2(1.0, 0.4), 0.004, px);
  } else {
    vec2 q = vec2((u - 0.7) / 0.35, at.y / 0.35); q.y += photoOn > 0.5 ? 0.0 : 0.5 * mod(floor(q.x), 2.0); // the photographed ones lie in straight rows
    c = mix(vec3(0.40, 0.385, 0.36), vec3(0.53, 0.51, 0.475), platHash(floor(q)) * 0.55 + speck * 0.45);
    c *= 1.0 - 0.45 * platJoint(q, vec2(0.35), 0.004, px);
  }
  c *= 0.82 + 0.26 * broad;                                                  // damp and dirt
  vec2 g = floor(at / 0.3), o = vec2(platHash(g + 7.0), platHash(g + 19.0)) * 0.24 + 0.03; // chewing gum
  c *= 1.0 - 0.4 * step(0.72, platHash(g + 31.0)) * fine * (1.0 - smoothstep(0.011, 0.016 + px, length(at - g * 0.3 - o)));
  if (vPlat.z > 0.5) c *= 0.8;
  diffuseColor.rgb = c * mix(vec3(1.0), laid.tint, photoOn);
}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (dot(laid.tilt, laid.tilt) > 1e-4) normal = photoBend(normal, -vViewPosition, laidX, laidY, laid.tilt * photoOn);');
  };
  return m;
}
