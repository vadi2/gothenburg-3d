// Where the ground meets the houses: rain-splashed dirt, sand and moss along the foot of the walls, and here and there
// weeds growing in the crack. One strip of up to 4 m per instance along the walls around the rider, in one draw call.
// The strips lie on the ground itself, so pavements and streets, which lie higher, cover them.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { groundNoise } from './terrain.js';
import { indexGreen } from './terrain-tree-beds.js';

const REACH = { standard: 45, cinematic: 80 }; // m; they fade over the last third
const STEP = 6;     // m the camera may move before the nearest walls are chosen again
const ROOM = 1200;  // strips at once
const MAX_ABOVE = 25; // m above the ground at which they are too small to matter
const LENGTH = 4;   // m, the longest strip: the ground bends
const WIDTH = 0.8;  // m
const LIFT = 0.014; // m above the ground
const TUFTS = 7;    // of weeds per strip, most of which don't grow
const PER_FRAME = 1500; // houses sorted into the grid per frame

export default {
  name: 'terrain-wall-foot',
  order: 94,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain) return;
    const [{ buildings }, { landuse }] = await Promise.all([ctx.load('buildings'), ctx.load('landuse')]);
    const reach = REACH[ctx.quality] ?? REACH.standard;

    const geometry = strip(THREE);
    const attribute = (name, size) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * size), size).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute(name, a);
      return a;
    };
    const from = attribute('wFrom', 3); // where the strip starts
    const run = attribute('wRun', 4);   // the way to its end, and how far the ground rises per metre out from the wall
    const ends = attribute('wEnds', 3); // how far its ends move along per metre out, to meet the next wall's; 1 = on paving
    geometry.instanceCount = 0;
    const material = footMaterial(THREE, reach);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'wall-foot';
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.noTile = true;
    const group = new THREE.Group(); // after the parks (terrain-drape.js), before the grass
    group.renderOrder = 2.6;
    group.add(mesh);
    scene.add(group);
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.62 : 1)); // wet dirt is darker

    const grid = new Grid(40), at = new THREE.Vector2(Infinity, 0);
    let sorted = 0, list = [], onGreen = null;
    ctx.onUpdate(() => {
      if (sorted < buildings.length) {
        for (const end = Math.min(sorted + PER_FRAME, buildings.length); sorted < end; sorted++) {
          const b = buildings[sorted];
          if (b.open || b.mh) continue; // roofs on posts, and parts that start higher up
          const ring = flatToXZArray(b.r[0]), box = ringBounds(ring);
          grid.insert({ b, ring, strips: null }, box.minx, box.minz, box.maxx, box.maxz);
        }
        return;
      }
      const { x, y, z } = camera.position;
      mesh.visible = y - ctx.heightAt(x, z) < MAX_ABOVE;
      if (!mesh.visible || Math.hypot(x - at.x, z - at.y) < STEP || !ctx.turn()) return;
      at.set(x, z);
      list = [];
      const to = reach + STEP;
      for (const house of new Set(grid.near(x, z, to))) {
        house.strips ??= stripsOf(house, grid);
        for (const s of house.strips) if ((s.d = Math.hypot(s.mx - x, s.mz - z)) < to) list.push(s);
      }
      if (list.length > ROOM) list.sort((a, b) => a.d - b.d).length = ROOM;
      onGreen ??= indexGreen(landuse);
      list.forEach((s, i) => {
        if (s.ya === undefined) {
          s.ya = ctx.heightAt(s.ax, s.az); s.yb = ctx.heightAt(s.bx, s.bz);
          const ox = s.mx + s.nx * WIDTH, oz = s.mz + s.nz * WIDTH;
          s.rise = (ctx.heightAt(ox, oz) - ctx.heightAt(s.mx, s.mz)) / WIDTH;
          s.paved = !onGreen(ox, oz) && terrain.pavedAt(ox, oz) > 0.5 ? 1 : 0;
        }
        from.setXYZ(i, s.ax, s.ya + LIFT, s.az);
        run.setXYZW(i, s.bx - s.ax, s.yb - s.ya, s.bz - s.az, s.rise);
        ends.setXYZ(i, s.ma, s.mb, s.paved);
      });
      geometry.instanceCount = list.length;
      from.needsUpdate = run.needsUpdate = ends.needsUpdate = true;
    });
  },
};

/** The walls of a house in strips, without those that stand against a neighbour. */
function stripsOf({ b, ring }, grid) {
  const out = [];
  const taken = (x, z) => grid.at(x, z).some((h) => h.b !== b && pointInRing(x, z, h.ring));
  b.r.forEach((flat, k) => {
    const p = k ? flatToXZArray(flat) : ring, c = [];
    for (let i = 0; i < p.length; i += 2) {
      const j = c.length - 2;
      if (j < 0 || Math.hypot(p[i] - c[j], p[i + 1] - c[j + 1]) > 0.05) c.push(p[i], p[i + 1]);
    }
    if (Math.hypot(c[0] - c[c.length - 2], c[1] - c[c.length - 1]) < 0.05) c.length -= 2; // closed rings
    const n = c.length / 2;
    if (n < 3) return;
    let area = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += c[2 * i] * c[2 * j + 1] - c[2 * j] * c[2 * i + 1]; }
    // Walk round with the house on the same side always: away from it is then (uz, -ux), into a courtyard too.
    if (area > 0 === k > 0) for (let i = 0, j = n - 1; i < j; i++, j--) for (const q of [0, 1]) [c[2 * i + q], c[2 * j + q]] = [c[2 * j + q], c[2 * i + q]];
    const walls = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, x = c[2 * i], z = c[2 * i + 1], l = Math.hypot(c[2 * j] - x, c[2 * j + 1] - z);
      const ux = (c[2 * j] - x) / l, uz = (c[2 * j + 1] - z) / l;
      walls.push({ x, z, l, ux, uz, nx: uz, nz: -ux });
    }
    walls.forEach((w, i) => {
      // At a corner both strips end on the line that halves it.
      const mitre = (v) => {
        const mx = w.nx + v.nx, mz = w.nz + v.nz, across = mx * w.nx + mz * w.nz;
        return across < 0.3 ? 0 : Math.max(-1.5, Math.min(1.5, (mx * w.ux + mz * w.uz) / across));
      };
      const ma = mitre(walls[(i + n - 1) % n]), mb = mitre(walls[(i + 1) % n]), pieces = Math.ceil(w.l / LENGTH), d = w.l / pieces;
      for (let q = 0; q < pieces; q++) {
        const mx = w.x + w.ux * d * (q + 0.5), mz = w.z + w.uz * d * (q + 0.5);
        if (taken(mx + w.nx * 0.4, mz + w.nz * 0.4)) continue;
        out.push({
          ax: w.x + w.ux * d * q, az: w.z + w.uz * d * q, bx: w.x + w.ux * d * (q + 1), bz: w.z + w.uz * d * (q + 1),
          mx, mz, nx: w.nx, nz: w.nz, ma: q ? 0 : ma, mb: q < pieces - 1 ? 0 : mb, d: 0,
        });
      }
    });
  });
  return out;
}

/** A flat strip (x: 0-1 along, z: m out from the wall) and tufts of weeds on it. weed: m along, m up, chance, 1. */
function strip(THREE) {
  const pos = [], weed = [];
  const put = (x, z, w) => { pos.push(x, 0, z); weed.push(...w); };
  for (const [x, z] of [[0, 0], [1, 0], [1, WIDTH], [0, 0], [1, WIDTH], [0, WIDTH]]) put(x, z, [0, 0, 0, 0]);
  let seed = 11;
  const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return (seed >>> 8) / 0x7fffff; };
  for (let t = 0; t < TUFTS; t++) {
    const u = (t + 0.2 + 0.6 * rnd()) / TUFTS, chance = rnd(), z = 0.04 + 0.05 * rnd();
    for (let i = 0; i < 7; i++) {
      const lean = (rnd() - 0.5) * 0.2, foot = (rnd() - 0.5) * 0.1, h = 0.07 + 0.15 * rnd(), w = 0.008 + 0.007 * rnd(), out = rnd() * 0.13;
      put(u, z, [foot - w, 0, chance, 1]);
      put(u, z, [foot + w, 0, chance, 1]);
      put(u, z + out, [foot + lean, h, chance, 1]);
    }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('weed', new THREE.Float32BufferAttribute(weed, 4));
  return g;
}

function footMaterial(THREE, reach) {
  const m = new THREE.MeshLambertMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  });
  m.name = 'wall-foot';
  m.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(THREE) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 wFrom, wEnds; attribute vec4 wRun, weed;
        varying vec4 vFoot; varying vec4 vAt; // m out, 1 on paving, 1 on a weed, how strong; place, chance, height of the weed`)
      .replace('#include <beginnormal_vertex>', `
        float wLong = length(wRun.xz);
        vec2 wAlong = wRun.xz / wLong, wOut = vec2(wAlong.y, -wAlong.x);
        vec3 objectNormal = normalize(vec3(-wAlong.x * wRun.y / wLong - wOut.x * wRun.w, 1.0, -wAlong.y * wRun.y / wLong - wOut.y * wRun.w));`)
      .replace('#include <begin_vertex>', `
        float wAt = position.x * wLong + weed.x + mix(wEnds.x, wEnds.y, position.x) * position.z * (1.0 - weed.w);
        vec3 transformed = wFrom + vec3(wAlong.x * wAt, wRun.y * wAt / wLong, wAlong.y * wAt) + vec3(wOut.x, wRun.w, wOut.y) * position.z;
        float strong = 1.0 - smoothstep(${(reach * 0.65).toFixed(1)}, ${reach.toFixed(1)}, distance(transformed.xz, cameraPosition.xz));
        // Weeds: only some, more of them in some places than in others, and none far away.
        float luck = fract(sin(dot(wFrom.xz, vec2(12.99, 78.23)) + weed.z * 91.7) * 43758.5453);
        float grows = weed.w * wEnds.z * step(luck, 0.3 + 0.3 * sin(wFrom.x * 0.11) * sin(wFrom.z * 0.13)) * strong;
        transformed.y += weed.y * grows * (0.6 + luck);
        if (weed.w > 0.5 && grows <= 0.0) transformed = wFrom - vec3(0.0, 5.0, 0.0);
        vFoot = vec4(position.z, wEnds.z, weed.w, strong);
        vAt = vec4(transformed.xz, luck, weed.y * 5.0);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vFoot; varying vec4 vAt; uniform sampler2D groundNoise;')
      .replace('#include <color_fragment>', `
        vec3 fine = texture2D(groundNoise, vAt.xy * 0.9).rgb - 0.5, soft = texture2D(groundNoise, vAt.xy * 0.17).rgb - 0.5;
        vec3 tint = diffuse;
        if (vFoot.z > 0.5) {
          tint *= mix(vec3(0.05, 0.08, 0.022), vec3(0.15, 0.2, 0.06), vAt.w) * (0.8 + 0.6 * vAt.z);
        } else {
          float d = vFoot.x, rough = soft.g * 0.5 + fine.g * 0.35 + fine.r * 0.25;
          // Dirt packed into the corner, thinning out raggedly; damp moss in places; a soft shade reaching further.
          float dirt = 1.0 - smoothstep(0.0, 0.22, d - 0.13 - rough * 0.55);
          float moss = (1.0 - smoothstep(0.0, 0.16, d - 0.1 - soft.g * 0.7 - fine.g * 0.3)) * smoothstep(0.02, 0.2, soft.r + fine.g * 0.5);
          float shade = 0.34 * pow(max(1.0 - d / ${WIDTH.toFixed(2)}, 0.0), 2.0);
          vec3 earth = mix(vec3(0.075, 0.064, 0.05), vec3(0.17, 0.145, 0.11), clamp(0.4 + fine.r * 1.6 + soft.g, 0.0, 1.0));
          earth = mix(earth, vec3(0.07, 0.095, 0.03) * (1.0 + fine.r * 1.4), moss * vFoot.y);
          float cover = max(dirt, moss) * mix(0.6, 0.78, vFoot.y);
          float a = 1.0 - (1.0 - cover) * (1.0 - shade);
          tint *= earth * cover / max(a, 0.001);
          diffuseColor.a = a * vFoot.w;
        }
        diffuseColor.rgb = tint;
      `);
  };
  return m;
}
