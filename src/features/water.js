// Göta älv, canals (Vallgraven), ponds. Water blocks the bike except on bridges.
// The surface is one flat mesh; waves, sky reflection and sun glitter are all in the shader.
import { cutSmall, parted } from '../bridges/dammet.js';
import { flatToXZArray, triangulateRings, buildRibbons } from '../core/geo.js';
import { isLow, isSunk } from '../core/low-water.js';
import { SPANS_GLSL, mirrorSpans } from '../bridges/mirrored.js';
import { isBrook } from '../bridges/park-brook-plan.js';
import { isRapids } from '../bridges/rapids-plan.js';
import { CHANNEL, isPliktaBrook } from '../yards/slottsskogen-ground.js';
import { poolWater } from '../bridges/harbour-pool.js';
import { PLASKIS } from './paddling-pool.js';
import { gardenPool } from '../yards/pools.js';
import { isFriesBasin } from '../yards/doktor-fries-torg.js';
import { BANKS_GLSL, mirrorBanks } from '../core/water-banks.js';
import { SHORE_GLSL, shoreLights } from '../core/shore-lights.js';
import { MIRROR_GLSL, mirrorScene } from '../core/water-mirror.js';

// Sheltered water, and painted pools. The rest is river, canal or stream.
const SHALLOW = 0.8; // between that and 1 the shader mixes from pale to deep turquoise
const STILL = new Set(['pond', 'lake', 'reservoir', 'water', 'reflecting_pool', 'swimming_pool']);
export const GREEN = 0.6, OLIVE = 0.4; // turquoise paint under brown water, and water that runs shallow over concrete: rapids.js
const DARK = new Set(['Spegeldammen', 'Hagabassängen', 'basin', 'Axlemossen']), BLACK = 0.2; // pools with a black floor, or deep and dark (pipeline/basins.py; Axlemossen goes on beyond the map in far-parks.js), and their g
const LAMPS = 16, LAMP_REACH = 420; // street lamps mirrored at once, and how far away (m)

export default {
  name: 'water',
  order: 15,
  async init(ctx) {
    const { THREE } = ctx;
    const { water } = await ctx.load('water');
    const pos = [], kinds = [], lines = [];
    const deep = new THREE.Color('#273134'); // where you look down into it from the air: nearly black, a little blue-green (docs/reference/river-front.md)
    // The vertex colour is not a colour: r = still water (between 0 and 1: a canal or small river, half sheltered), g = a pool with painted walls (SHALLOW: a pale one, a hand deep; GREEN and OLIVE: the rapids; BLACK: a black floor),
    // b = lies lower than the streets (low-water.js), 0.8: a brook, 0.3: a pond below its rim. Draping to the hills keeps it.
    const flowing = new THREE.Color(0, 0, 0), clear = new THREE.Color(1, SHALLOW, 0);
    for (const w of water) {
      const pool = poolWater(w); // the harbour pool
      if (pool === 'river' || gardenPool(w)) continue; // garden-pools.js
      if (isRapids(w) || isFriesBasin(w)) { if (w.r) ctx.addCollider(flatToXZArray(w.r[0]), 'water', w); continue; } // rapids.js, doktor-fries-torg.js
      if (w.r) {
        const from = pos.length, parts = parted(w);
        for (const rings of parts) triangulateRings(rings, 0.05, pos);
        if (parts.length > 1) cutSmall(pos, from);
        while (kinds.length < pos.length) kinds.push(STILL.has(w.c) ? 1 : narrow(w) ? NARROW : 0, pool ? 0.7 : w.c === 'swimming_pool' ? (w.n === PLASKIS ? SHALLOW : 1) : DARK.has(w.n) || isSunk(w) ? BLACK : 0, isLow(w) || pool ? (w.c === 'stream' ? 0.8 : 1) : isSunk(w) ? 0.3 : 0);
        ctx.addCollider(flatToXZArray(w.r[0]), 'water', w);
      } else if (w.l && !isBrook(w)) { // that one: park-brook.js
        const narrowed = isPliktaBrook(w); // a trickle in a channel of concrete
        lines.push({ xz: narrowed ? CHANNEL.flat() : flatToXZArray(w.l), width: narrowed ? 0.36 : 2, y: narrowed ? 0.14 : 0.05, color: narrowed ? clear : flowing });
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(kinds, 3));
    g.computeVertexNormals();
    const lamps = mirroredLamps(ctx, water);
    const banks = ctx.quality === 'cinematic' ? null : { ...mirrorSpans(ctx), ...mirrorBanks(ctx, water) };
    const shore = shoreLights(ctx, water.filter((w) => w.r && !STILL.has(w.c) && !narrow(w) && !isRapids(w)), () => lamps.quay); // in both levels: in the mirror image distant lamps get lost
    const mat = waterMaterial(ctx, deep, lamps, mouths(THREE, water), { ...banks, ...shore });
    const mesh = new THREE.Mesh(g, mat);
    mesh.name = 'water';
    mesh.receiveShadow = true;
    ctx.scene.add(mesh);
    if (lines.length) {
      const streams = new THREE.Mesh(buildRibbons(lines), mat);
      streams.name = 'streams'; // terrain-grass.js: no grass in them
      ctx.scene.add(streams);
    }
    ctx.water = { mesh, material: mat, banks };
  },
};

/** Where canals and small rivers run into the wide river, as uniforms [ax, az, bx, bz]: the two kinds of water blend there. */
const MOUTHS = 8;
function mouths(THREE, water) {
  const wide = new Set(), out = [], low = water.filter((w) => w.r && (w.c === 'river' || w.c === 'canal'));
  for (const w of low) if (!narrow(w)) for (const r of w.r) for (let i = 0; i < r.length; i += 2) wide.add(r[i] * 1e6 + r[i + 1]);
  for (const w of low) if (narrow(w)) for (const r of w.r) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if (wide.has(r[i] * 1e6 + r[i + 1]) && wide.has(r[j] * 1e6 + r[j + 1])) out.push(new THREE.Vector4(r[j] / 10, -r[j + 1] / 10, r[i] / 10, -r[i + 1] / 10));
  }
  out.length = Math.min(out.length, MOUTHS);
  while (out.length < MOUTHS) out.push(new THREE.Vector4(1e6, 1e6, 1e6, 1e6));
  return { value: out };
}

/** Canals and the small rivers: houses, walls and trees stand close on both sides. By their width, m, about twice the area over the shore: at most 33 there, at least 72 on the wide river,
 * which the edges of the map cut into pieces. By area alone two of those were canals, with brown stripes from walls that are not there. */
const NARROW = 0.6, CANAL = 50;
export function narrow(w) {
  if (w.n === 'beyond, sea' || (w.c !== 'river' && w.c !== 'canal')) return false; // a bay that the last of the ground cuts down to a corner
  const r = w.r[0];
  let a = 0, shore = 0;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { a += r[j] * r[i + 1] - r[i] * r[j + 1]; shore += Math.hypot(r[i] - r[j], r[i + 1] - r[j + 1]); }
  return Math.abs(a) / shore < CANAL * 10; // both in dm: a is twice the area
}

/**
 * The lamps along the quays that the water mirrors at night, as uniforms [x, y, z, strength]. The nearest ones in
 * front of the camera are picked a few times a second; by day nothing runs and the shader skips them.
 */
function mirroredLamps(ctx, water) {
  const { THREE } = ctx, value = Array.from({ length: LAMPS }, () => new THREE.Vector4());
  const uniform = { value, quay: null };
  let flat = null, quay = null, wait = 0;
  ctx.load('furniture').then((d) => { flat = d.points.street_lamp; }, () => {}); // reported by the furniture feature
  const view = new THREE.Vector3(), picked = [];
  ctx.onUpdate((dt) => {
    if (!flat) return;
    uniform.quay = quay ??= lampsByWater(ctx, flat, water); // by day too: behind the loading screen, not in the first frame of the night
    if (!(ctx.sky.night > 0.02) || (wait -= dt) > 0) return;
    wait = 0.15;
    const eye = ctx.camera.position;
    ctx.camera.getWorldDirection(view);
    picked.length = 0;
    for (const q of quay) {
      const dx = q.x - eye.x, dz = q.z - eye.z, d = Math.hypot(dx, dz);
      if (d < LAMP_REACH && dx * view.x + dz * view.z > -15) picked.push({ q, d });
    }
    picked.sort((a, b) => a.d - b.d);
    // Fade out towards the first lamp left out, so that none pops on or off.
    const limit = Math.min(LAMP_REACH, picked[LAMPS]?.d ?? LAMP_REACH);
    value.forEach((v, i) => {
      const c = picked[i];
      if (c) v.set(c.q.x, c.q.y, c.q.z, Math.min(1, (limit - c.d) / (0.25 * limit))); else v.w = 0;
    });
  });
  return uniform;
}

function lampsByWater(ctx, flat, water) {
  const CELL = 20, shore = new Set(), key = (x, z) => Math.floor(x / CELL) * 65536 + Math.floor(z / CELL);
  for (const w of water) for (const r of w.r || []) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const n = Math.ceil(Math.hypot(r[i] - r[j], r[i + 1] - r[j + 1]) / 100);
      for (let k = 0; k < n; k++) shore.add(key((r[j] + (r[i] - r[j]) * k / n) / 10, -(r[j + 1] + (r[i + 1] - r[j + 1]) * k / n) / 10));
    }
  }
  const out = [];
  for (let i = 0; i < flat.length; i += 2) {
    const x = flat[i] / 10, z = -flat[i + 1] / 10;
    let near = !!ctx.bridges?.inWater(x, z); // on a bridge
    for (let a = -1; a < 2 && !near; a++) for (let b = -1; b < 2; b++) if (shore.has(key(x + a * CELL, z + b * CELL))) { near = true; break; }
    if (near) out.push({ x, y: ctx.heightAt(x, z) + 5.9, z });
  }
  ctx.stats.quayLamps = out.length;
  return out;
}

/** Tileable wave slopes (d/dx, d/dz) as a small texture: its mipmaps calm the waves in the distance. */
function waveTexture(THREE, size = 128) {
  const waves = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 22; i++) {
    // Whole numbers of waves per tile keep it seamless. Mostly one wind direction, spread by chance.
    const k = 2 + 13 * rnd() ** 1.5, a = 0.6 + (rnd() - 0.5) * 2.4;
    const kx = Math.round(k * Math.cos(a)), kz = Math.round(k * Math.sin(a));
    if (kx || kz) waves.push([kx, kz, rnd() * 6.283, 1 / Math.sqrt(kx * kx + kz * kz)]);
  }
  const s = new Float32Array(size * size * 2), step = 6.283185 / size;
  let sum = 0;
  for (const [kx, kz, ph, amp] of waves) {
    const cos = Float32Array.from({ length: size }, (_, n) => Math.cos(n * step + ph) * amp);
    for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 2) {
      const c = cos[(kx * x + kz * y) & (size - 1)]; // size is a power of two
      s[i] += c * kx; s[i + 1] += c * kz;
    }
  }
  for (const v of s) sum += v * v;
  const k = 127 / (3 * Math.sqrt(sum / s.length)), px = new Uint8Array(size * size * 4);
  for (let i = 0, j = 0; i < s.length; i += 2, j += 4) {
    px[j] = Math.max(0, Math.min(255, 128 + s[i] * k)); px[j + 1] = Math.max(0, Math.min(255, 128 + s[i + 1] * k)); px[j + 3] = 255;
  }
  const t = new THREE.DataTexture(px, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

function waterMaterial(ctx, color, lamps, mouth, bank) {
  const { THREE } = ctx;
  const mat = new THREE.MeshPhongMaterial({ color, shininess: 200, specular: '#ffffff', vertexColors: true });
  const u = ctx.sky.uniforms, waves = { value: waveTexture(THREE) };
  const mirror = ctx.quality === 'cinematic' ? mirrorScene(ctx, mat) : null;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uWaves: waves, uTime: u.time, uZenith: u.zenith, uHorizon: u.horizon, uGlow: u.glow, uGlowI: u.glowI, uSunDir: u.sunDir, uRain: u.rain, uNight: u.night, uLamps: lamps, uMouths: mouth }, mirror, bank);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWater;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWater = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWater;
        const vec3 SLATE = vec3(0.036, 0.050, 0.066); // linear
        uniform sampler2D uWaves;
        uniform vec3 uZenith, uHorizon, uGlow, uSunDir;
        uniform float uTime, uGlowI, uRain, uNight;
        uniform vec4 uLamps[${LAMPS}], uMouths[${MOUTHS}];
        vec2 slope(vec2 uv) { return texture2D(uWaves, uv).xy * 2.0 - 1.0; }
        ${mirror ? MIRROR_GLSL : BANKS_GLSL + SPANS_GLSL}${SHORE_GLSL}`)
      // Ponds are dark olive (the city's aerial photos of 2021 to 2025: `#3a3d2c` in Slottsskogen), a pool shows its painted floor.
      .replace('#include <color_fragment>', `
        float still = vColor.r;
        if (still > 0.1 && still < 0.9) {
          float off = 80.0;
          for (int i = 0; i < ${MOUTHS}; i++) {
            vec2 a = vWater.xz - uMouths[i].xy, b = uMouths[i].zw - uMouths[i].xy;
            off = min(off, distance(a, b * clamp(dot(a, b) / max(dot(b, b), 1e-3), 0.0, 1.0)));
          }
          still *= smoothstep(0.0, 60.0, off);
        }
        diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.024, 0.027, 0.015), still), mix(vec3(0.052, 0.128, 0.103), mix(vec3(0.18, 0.37, 0.36), vec3(0.07, 0.36, 0.42), smoothstep(0.85, 0.95, vColor.g)), step(0.65, vColor.g)), step(0.5, vColor.g));
        if (still > 0.9 && vColor.g > 0.1 && vColor.g < 0.3) diffuseColor.rgb *= 0.3; // BLACK
        if (vColor.g > 0.35 && vColor.g < 0.45) diffuseColor.rgb = vec3(0.058, 0.057, 0.031); // OLIVE
        diffuseColor.rgb *= 1.0 - 1.7 * still * (1.0 - still); // olive-black in the canals`)
      .replace('#include <normal_fragment_maps>', `
        vec2 wp = vWater.xz;
        vec3 toEye = cameraPosition - vWater;
        float far = length(toEye);
        // Sizes at unrelated angles and speeds, so the tile never shows. Each one fades out before it gets so small on
        // the screen that its repeats would line up into a grid.
        vec2 gust = slope(mat2(0.96, 0.28, -0.28, 0.96) * wp / 310.0 + uTime * 0.0022);
        float wind = clamp(0.5 + 0.6 * gust.x, 0.0, 1.0); // 0: a calm slick, 1: ruffled
        float near = 1.0 - smoothstep(10.0, 60.0, far);
        vec2 sl = slope(mat2(0.91, -0.41, 0.41, 0.91) * wp / 13.7 + uTime * vec2(0.030, 0.019)) * 0.5 * (1.0 - smoothstep(150.0, 520.0, far));
        if (far < 260.0) sl += slope(mat2(0.78, 0.62, -0.62, 0.78) * wp / 4.9 + sl * 0.08 + uTime * vec2(-0.043, 0.056)) * 0.8 * (1.0 - smoothstep(60.0, 260.0, far));
        // The larger waves bend the small ripples, which hides the straight rows of the tile.
        if (near > 0.0) sl += near * (0.6 + 0.7 * wind) * slope(mat2(0.34, 0.94, -0.94, 0.34) * wp / 3.1 + sl * 0.085 + uTime * vec2(0.075, -0.05));
        sl *= 0.14 * (0.4 + 1.2 * wind) * (1.0 + 0.6 * uRain) * (1.0 - 0.8 * still) * (1.0 - 1.8 * still * (1.0 - still)); // trees shelter a pond, houses a canal
        vec3 wn = normalize(vec3(-sl.x, 1.0, -sl.y));
        normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);`)
      // The body of the river: clay in slow clouds, darker where the wind roughens it.
      // Seen from a quay or a bridge it is slate, and takes the sky's colour: docs/reference/river-front.md, "The river's colour".
      .replace('#include <emissivemap_fragment>', `
        float open = step(0.9, vColor.b) * (1.0 - smoothstep(0.1, 0.5, still)) * (1.0 - step(0.1, vColor.g)) * (1.0 - smoothstep(20.0, 150.0, cameraPosition.y));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(SLATE, vec3(0.105, 0.108, 0.108), uRain), open); // under cloud a neutral grey
        diffuseColor.rgb *= 1.1 - 0.22 * wind * (1.0 - still);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.14, 1.05, 0.94), smoothstep(-0.4, 0.9, gust.y));`)
      // Distant waves are averaged away by the mipmaps: on the river a wider highlight stands in for them.
      .replace('#include <lights_phong_fragment>', `#include <lights_phong_fragment>
        material.specularShininess = mix(260.0, mix(mix(110.0, 38.0, wind), 400.0, smoothstep(0.1, 0.5, still)), smoothstep(20.0, 400.0, far)); // ruffled water glitters far to the sides, a sheltered canal hardly
        float slant = 1.0 - max(dot(toEye / far, wn), 0.0);
        material.specularStrength = 0.55 * mix(0.1 + 0.9 * slant * slant * slant, 1.0, uNight) * (1.0 - uRain) * (1.0 - 0.88 * uNight); // seen steeply, water mirrors little of the sun: from the air, the river was one white sheet; no sun under rain clouds; the moon glints softly`)
      // The sky's colours are display-referred, like the fog, so they are mixed in after tone mapping.
      .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
        vec3 eye = toEye / far;
        vec3 rd = reflect(-eye, wn);
        rd.y = abs(rd.y) + 0.03 + 0.07 * wind * (1.0 - still); // rough water mirrors the sky a little above the horizon
        rd = normalize(rd);
        float toSun = max(0.0, dot(normalize(rd.xz + 1e-5), normalize(uSunDir.xz)));
        float band = uGlowI * 0.85 * toSun * toSun * toSun;
        vec3 skyCol = mix(mix(uHorizon, uGlow, band), uZenith, 1.0 - exp(-rd.y * mix(3.6, 2.4, band)));
        // Ripples too small to see mix high and low sky, clouds and all: pale grey further out, never the pure blue of the zenith.
        skyCol = mix(skyCol, vec3(dot(skyCol, vec3(0.3, 0.55, 0.15))) * mix(vec3(1.1, 1.15, 1.13), mix(vec3(1.1, 1.12, 1.15), vec3(1.15), uRain), open), mix(0.6, 0.3 + 0.6 * uRain, open) * (1.0 - vColor.g) * (1.0 - uNight));
${mirror ? `
        float level = uMirrorOn * (1.0 - (vWater.y > uMirrorLevel ? smoothstep(0.75, 1.0, vWater.y - uMirrorLevel) : smoothstep(0.3, 0.6, uMirrorLevel - vWater.y))); // the image serves water a little above its level too, as by the weir at Ullevi: bridges/dammet.js
        if (level > 0.0) {
          vec4 bank = mirrored(vWater, eye, wn, (0.05 + 0.1 * wind) * (1.0 - 0.75 * still) + 0.05 * uRain);
          skyCol = mix(skyCol, bank.rgb, bank.a * level);
        }` : `
        // No mirror image in Standard: a hint of the dark trees that stand round a pond.
        skyCol *= mix(vec3(1.0), vec3(0.62, 0.7, 0.55), still * (1.0 - vColor.g) * (1.0 - uNight) * (1.0 - smoothstep(0.05, 0.13, rd.y)));
        // Between houses, the dull brown of their walls instead of the low sky.
        float narrow = 4.0 * still * (1.0 - still);
        if (narrow > 0.1) skyCol = mix(skyCol, uHorizon * vec3(0.4, 0.37, 0.31), 0.9 * (1.0 - uBanksOn) * (1.0 - smoothstep(0.13, 0.27, rd.y + 0.05 * gust.x)));
        // Sheltered water only: on the open river waves break up what stands on the banks, and following the ray costs a lot there.
        float calm = smoothstep(0.1, 0.4, still) * uBanksOn;
        if (calm > 0.0 && vColor.g < 0.5) {
          // Ripples too small to see draw the image out up and down, on a canal, not on a pond.
          float loose = narrow * (0.03 + 0.04 * wind);
          vec3 low = reflect(-eye, wn);
          low.y = abs(low.y) + 0.004;
          float until;
          vec4 span = spans(vWater, low, until), bank = banks(vWater, low, step(0.9, still), loose, span, until);
          skyCol = mix(skyCol, bank.rgb, bank.a * calm * (1.0 - 0.45 * wind * (1.0 - still)));
        }`}
        float graze = 1.0 - max(dot(eye, wn), 0.0);
        float fres = 0.06 + mix(0.69 * graze * graze * graze * graze, 0.84 * graze * graze * graze, max(smoothstep(0.1, 0.5, still) * (1.0 - vColor.g), 0.7 * open)); // calm water mirrors more, and so does the river from near by
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyCol, fres) + max(gl_FragColor.rgb - 0.6, 0.0) * fres;
        if (uNight > 0.02) {
          // A lamp shows wherever a wave facet happens to mirror it: a broken streak towards the viewer.
          float sharp = mix(420.0, 160.0, smoothstep(20.0, 300.0, far)), sum = 0.0;
          for (int i = 0; i < ${LAMPS}; i++) {
            if (uLamps[i].w <= 0.0) continue;
            vec3 to = uLamps[i].xyz - vWater;
            float d2 = dot(to, to);
            vec3 h = normalize(to * inversesqrt(d2) + eye);
            sum += uLamps[i].w * exp(-sharp * (1.0 - dot(h, wn))) / (1.0 + d2 / 2500.0);
          }
          gl_FragColor.rgb += vec3(1.0, 0.66, 0.34) * (sum * uNight * (0.4 + fres));
          if (still < 0.4) gl_FragColor.rgb += shoreLight(vWater, wn) * (uNight * (0.15 + fres) * (1.0 - smoothstep(0.1, 0.4, still)));
        }
        // Grass grows where the ground looks green from straight above (terrain-grass.js), and a pond is olive.
        if (isOrthographic) gl_FragColor.rgb = vec3(0.05, 0.05, 0.1);`);
  };
  mat.customProgramCacheKey = () => mirror ? 'water-mirror' : 'water';
  return mat;
}
