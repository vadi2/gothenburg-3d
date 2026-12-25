// The far shore's lights on the wide river at night, in Standard. Seen across the water every lamp and lit window draws a
// streak towards the viewer, always in its own direction. So one row of texels round the camera is enough: per direction the
// colour of the light there and how far away it is. The water looks up its own direction once.
import { flatToXZArray } from './geo.js';
import { DROP } from './low-water.js';

const BINS = 2048, REACH = 900, CELL = 20; // directions; m; m
const HEIGHT = 7;                          // m above the water, most lamps and windows
const LAMP = [255, 176, 96], WINDOWS = [[150, 108, 58], [128, 104, 72], [140, 92, 44]]; // on the screen

/** Uniforms for SHORE_GLSL. lamps(): all street lamps by the water or over it [{x, y, z}], once they are known. river: its outlines. */
export function shoreLights(ctx, river, lamps) {
  const { THREE } = ctx, row = new Uint8Array(BINS * 4), t = new THREE.DataTexture(row, BINS, 1);
  t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  const near = new Float32Array(BINS), seen = new Float32Array(BINS); // how far, and where a light at HEIGHT would have the same mirror image
  let lights = null, wait = 0;
  ctx.onUpdate((dt) => {
    if (!(lamps() && ctx.buildings?.data)) return;
    lights ??= alongRiver(ctx, river, lamps()); // by day too: behind the loading screen, not in the first frame of the night
    if (!(ctx.sky.night > 0.02) || (wait -= dt) > 0) return;
    wait = 0.1;
    const { x: ex, y: ey, z: ez } = ctx.camera.position, eye = Math.max(0.5, ey + DROP);
    near.fill(0); seen.fill(0); row.fill(0);
    for (let i = 0; i < lights.length; i += 6) {
      const dx = lights[i] - ex, dz = lights[i + 1] - ez, d2 = dx * dx + dz * dz;
      if (d2 > REACH * REACH || d2 < 900) continue;
      const b = Math.floor((Math.atan2(dz, dx) / 6.2831853 + 0.5) * BINS) % BINS, d = Math.sqrt(d2);
      if (near[b] && near[b] < d) continue; // what stands behind it is hidden
      near[b] = d;
      seen[b] = Math.min(REACH, d * (eye + HEIGHT) / (eye + lights[i + 5]));
      const k = Math.min(1, (REACH - d) / 200, (d - 30) / 40) / (1 + (d / 450) ** 2); // haze, and a point of light gets small
      for (let c = 0; c < 3; c++) row[b * 4 + c] = lights[i + 2 + c] * k;
    }
    // Dark directions take the distance of the light beside them, or the edge of a streak would lie elsewhere than its middle.
    for (const step of [1, -1]) for (let k = 0, last = 0; k < BINS * 2; k++) {
      const b = ((step * k) % BINS + BINS) % BINS;
      if (row[b * 4] || row[b * 4 + 1]) last = seen[b]; else if (step > 0 || !seen[b]) seen[b] = last;
    }
    for (let b = 0; b < BINS; b++) row[b * 4 + 3] = (seen[b] / REACH) * 255;
    t.needsUpdate = true;
  });
  return { uShore: { value: t } };
}

/** [x, z, r, g, b, height above the water] of every lamp and of some lit windows along the river. */
function alongRiver(ctx, river, lamps) {
  const shore = new Set(), key = (x, z) => Math.floor(x / CELL) * 65536 + Math.floor(z / CELL), out = [];
  for (const w of river) for (const r of w.r.map(flatToXZArray)) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const n = Math.ceil(Math.hypot(r[i] - r[j], r[i + 1] - r[j + 1]) / 10);
    for (let k = 0; k < n; k++) shore.add(key(r[j] + ((r[i] - r[j]) * k) / n, r[j + 1] + ((r[i + 1] - r[j + 1]) * k) / n));
  }
  const by = (x, z, reach) => {
    for (let a = -reach; a <= reach; a++) for (let b = -reach; b <= reach; b++) if (shore.has(key(x + a * CELL, z + b * CELL))) return true;
    return false;
  };
  for (const { x, y, z } of lamps) if (by(x, z, 1) || ctx.bridges?.inWater(x, z)) out.push(x, z, ...LAMP, Math.max(HEIGHT, y + DROP));
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const { r: [r], h, open } of ctx.buildings.data) {
    if (open || h < 60 || !by(r[0] / 10, -r[1] / 10, 3)) continue;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const n = Math.floor(Math.hypot(r[i] - r[j], r[i + 1] - r[j + 1]) / 80); // one place in 8 m
      for (let k = 0; k < n; k++) if (random() < 0.28) {
        const s = (k + random()) / n;
        out.push((r[j] + (r[i] - r[j]) * s) / 10, -(r[j + 1] + (r[i + 1] - r[j + 1]) * s) / 10, ...WINDOWS[Math.floor(random() * 3)], HEIGHT);
      }
    }
  }
  ctx.stats.shoreLights = out.length / 6;
  return Float32Array.from(out);
}

/** GLSL: vec3 shoreLight(vec3 p, vec3 n): what the lights on the far shore add to the water at p, whose waves lean it to n. */
export const SHORE_GLSL = /* glsl */`
  uniform sampler2D uShore;
  vec3 shoreLight(vec3 p, vec3 n) {
    vec2 v = p.xz - cameraPosition.xz;
    float d = max(length(v), 1.0);
    vec2 way = v / d;
    float turn = (atan(way.y, way.x) + 0.09 * dot(n.xz, vec2(-way.y, way.x))) / 6.2831853 + 0.5;
    vec4 s = texture2D(uShore, vec2(turn, 0.5));
    float left = s.a * ${REACH}.0 - d; // m from here to the light
    if (left < 1.0) return vec3(0.0);
    // How far a wave must lean to throw the light into the eye. Most lean little.
    float lean = 0.5 * (${HEIGHT}.0 / left - (cameraPosition.y - p.y) / d) - dot(n.xz, way);
    return s.rgb * exp(-lean * lean * 330.0) * smoothstep(1.0, 12.0, left);
  }`;
