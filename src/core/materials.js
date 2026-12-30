// Photographed materials (Poly Haven and ambientCG, CC0) for any shader: ctx.materials. What there is: material-table.js.
//
// They arrive behind the loading screen, nearly all at once, and fade in over a second. So draw your surface as before, and
// lay the photo over it once it is there. In the feature's init:
//
//   const photo = ctx.materials.use(['brick-red', 'granite-slabs']);      // before the first frame, not later
//   material.onBeforeCompile = (shader) => {
//     Object.assign(shader.uniforms, photo.uniforms);
//     shader.fragmentShader = shader.fragmentShader
//       .replace('#include <common>', `#include <common>\n${photo.glsl}`)
//       .replace('#include <color_fragment>', `#include <color_fragment>
//         Photo stone = PHOTO_NONE;
//         if (photoOn > 0.0) {
//           stone = graniteSlabs(vWorld.xz, dFdx(vWorld.xz), dFdy(vWorld.xz));   // metres, and how they change per pixel
//           diffuseColor.rgb = mix(diffuseColor.rgb, tint * stone.tint, photoOn);
//         }`)
//       .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
//         normal = photoBend(normal, east, south, stone.tilt * photoOn);`)    // view-space directions of the two metres
//       .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= mix(1.0, stone.occlusion, photoOn);');
//   };
//
// * Every material is a function with its name in camel case. It gives a Photo: `tint` (the colour divided by its mean,
//   1 on average: multiply your own colour by it), `tilt`, `occlusion` (also 1 on average), `roughness`.
// * `brickRedLoose(...)`, the same with Loose behind it, hides the repeat on big surfaces. Up to twice the cost.
// * `photoPick(i, ...)` is Loose for the i-th name you asked for. If the material differs from pixel to pixel, work out i
//   and call this once: far cheaper than an `if` for each material. `photoFixed(i, ...)` is the same without Loose.
//   Two features may add their photos to one shader. Each then needs a picker of its own: use([...], { pick: 'ground' }) gives groundPick() and groundFixed().
// * Ask for the derivatives (dFdx, dFdy) of your metres before any `if`, and pass them on: that keeps the edges clean where two materials meet.
// * It works with vertex colours, merged and instanced geometry alike, as it needs nothing but metres.
// * Far away the photo averages out to your own colour, so nothing changes in the distance.
//
// Photos that few places need (`near: true` in the table) are only fetched near one. Say where, in init, and multiply photoOn
// by photoReady(i), which is 0 until the i-th photo is there (or groundReady(i), for the picker 'ground'):
//
//   ctx.materials.near('forest-floor', (x, z) => isThereAWoodAround(x, z));   // within 100 m will do. Asked twice a second: keep it cheap
//
// For an object without a shader of its own (a wall, a trunk, a pole), one line is enough. The photo is laid on in world
// space, from the side that each face looks at:
//
//   ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'concrete');
//
// Things made of single boards, posts and bars, lying or leaning any way: board-look.js cuts each from the photo `timber`, along its own grain.
//
// All pictures of a level share two texture arrays, so a material costs two samplers however many photos it uses.
import { cardName } from './graphics-card.js';
import { look, report } from './look.js';
import { LEVELS, MATERIALS, MEAN, OPEN } from './material-table.js';

const LATE = Object.keys(MATERIALS).filter((name) => MATERIALS[name].near); // their place here is that in photoLate
const SEEN_FROM = 100; // m above the ground: from higher up, a photo with `near: true` adds next to nothing

const camel = (name) => name.replace(/-(.)/g, (_, c) => c.toUpperCase());
const float = (v) => v.toFixed(5);

// Cinematic lets the graphics card follow the slant of a surface. Standard works out one mip level itself, between what the
// long and the short side of the pixel ask for: a fraction of the cost, a little softer on surfaces seen at a sharp angle.
// Where a pixel spans a sixteenth of the picture, only its mean is left: Standard then reads nothing at all.
const SHARP = { level: '', far: '', none: '', calm: '', tint: 'c', read: (map) => `textureGrad(${map}, vec3(at, layer), px, py)` };
const CHEAP = (size) => ({
  lod: `float photoLod(vec2 px, vec2 py) {
    float a = log2(max(dot(px, px), 1e-12)), b = log2(max(dot(py, py), 1e-12));
    return ${float(Math.log2(size))} + max(0.25 * (a + b), 0.5 * max(a, b) - 1.5);
  }
  // At a low angle that is too sharp along the line of sight: of a fine grain it leaves streaks across it. How much grain to lay, as if all the ground in
  // a pixel counted, from where a pixel is as large as one of the photo.
  float photoCalm(vec2 px, vec2 py) {
    float a = log2(max(dot(px, px), 1e-12)), b = log2(max(dot(py, py), 1e-12));
    return exp2(-0.7 * clamp(min(0.25 * abs(a - b), 0.5 * max(a, b) + ${float(Math.log2(size))}), 0.0, 1.5));
  }`,
  level: 'float lod = photoLod(px, py);\n    if (lod > 5.5) return PHOTO_NONE;',
  calm: ' * photoCalm(px, py)',
  none: 'if (dot(px, px) + dot(py, py) > 0.0001 && photoLod(px, py) > 5.5) return PHOTO_NONE;',
  tint: 'mix(c, vec3(1.0), smoothstep(4.5, 5.5, lod))',
  far: `lod > 3.5 ? vec4(0.5, 0.5, ${float(OPEN)}, 0.85) : `, // nothing left of the relief there
  read: (map) => `textureLod(${map}, vec3(at, layer), lod)`,
});

const common = ({ lod = '', level, far, none, calm, tint, read }) => /* glsl */`
  precision highp sampler2DArray;
  uniform sampler2DArray photoColour, photoRelief;
  uniform float photoOn; // 0 until the photos are there, then up to 1
  uniform float photoLate[${LATE.length}]; // the same for each of those that are only fetched near a place that has them
  struct Photo { vec3 tint; vec2 tilt; float occlusion; float roughness; };
  #define PHOTO_NONE Photo(vec3(1.0), vec2(0.0), 1.0, 0.85)
  ${lod}
  Photo photoRead(float layer, vec2 at, vec2 px, vec2 py) {
    ${level}
    vec4 stored = ${read('photoColour')};
    if (stored.a < 0.5) return PHOTO_NONE; // every photo is opaque: this one never reached the graphics card, and black would be worse than none
    vec4 r = ${look('norelief') ? 'true ? vec4(0.5, 0.5, ' + float(OPEN) + ', 0.85) : ' : far}${read('photoRelief')};
    if (r.x + r.y + r.z + r.w < 0.1) r = vec4(0.5, 0.5, ${float(OPEN)}, 0.85); // the same for the relief: flat, not without light
    vec3 c = stored.rgb * ${float(1 / MEAN)};
    return Photo(${tint}, r.xy * 2.0 - 1.0, r.z * ${float(1 / OPEN)}, r.w);
  }
  Photo photoMix(Photo a, Photo b, float t) {
    return Photo(mix(a.tint, b.tint, t), mix(a.tilt, b.tilt, t), mix(a.occlusion, b.occlusion, t), mix(a.roughness, b.roughness, t));
  }
  /** For the photos with a \`grain\` in the table. */
  Photo photoGrain(Photo p, float grain, vec2 px, vec2 py) {
    float left = grain${calm};
    return Photo(mix(vec3(1.0), p.tint, left), p.tilt * left, p.occlusion, p.roughness);
  }
  float photoBlotch(vec2 p) { return 0.5 + 0.25 * (sin(p.x * 2.3 + 1.9 * sin(p.y * 1.7)) + sin(p.y * 2.9 + 1.6 * sin(p.x * 1.3 + 2.0))); }
  // Two copies of a picture take turns in blotches; only on their borders are both read. The second one is moved along by
  // \`shift\` of the picture's width, or turned if that is 0.
  Photo photoLoose(float layer, vec2 at, vec2 px, vec2 py, float shift) {
    ${none}
    float t = smoothstep(0.46, 0.54, photoBlotch(at * 0.83 + 7.3));
    Photo a = PHOTO_NONE;
    if (t < 1.0) a = photoRead(layer, at, px, py);
    if (t <= 0.0) return a;
    Photo b;
    if (shift == 0.0) {
      const mat2 m = mat2(0.602, 0.799, -0.799, 0.602);
      b = photoRead(layer, m * at + 0.37, m * px, m * py);
      b.tilt = b.tilt * m; // back again
    } else b = photoRead(layer, at + vec2(shift, 0.0), px, py);
    return photoMix(a, b, t);
  }
  /** right, up: where the two metres of the photo point, in view space. */
  vec3 photoBend(vec3 normal, vec3 right, vec3 up, vec2 tilt) { return normalize(normal + right * tilt.x + up * tilt.y); }
  /** The same when nobody knows those directions: seen = the point in view space (-vViewPosition), px and py as for the photo. */
  vec3 photoBend(vec3 normal, vec3 seen, vec2 px, vec2 py, vec2 tilt) {
    vec3 a = cross(dFdy(seen), normal), b = cross(normal, dFdx(seen)), right = a * px.x + b * py.x, up = a * px.y + b * py.y;
    float most = max(dot(right, right), dot(up, up));
    return most < 1e-30 ? normal : normalize(normal + (right * tilt.x + up * tilt.y) * inversesqrt(most) * (gl_FrontFacing ? 1.0 : -1.0));
  }
`;

export function createMaterials(ctx) {
  const { THREE, renderer } = ctx, cinematic = ctx.quality === 'cinematic', level = LEVELS[ctx.quality];
  const layers = new Map(); // name -> layer
  const uniforms = { photoColour: { value: null }, photoRelief: { value: null }, photoOn: { value: 0 }, photoLate: { value: LATE.map(() => 0) } };
  const places = new Map(); // name -> [fn(x, z)]
  let asked = false, started = false;

  function layerOf(name) {
    if (!MATERIALS[name]) throw new Error(`no material '${name}': see material-table.js`);
    if (!cinematic && MATERIALS[name].standard === false) throw new Error(`material '${name}' is for Cinematic only`);
    if (!layers.has(name)) {
      if (started) throw new Error(`material '${name}': ask for it in init, the photos have been loaded`);
      layers.set(name, layers.size);
    }
    if (!asked) { asked = true; ctx.later('materials', load, { standard: true }); }
    return layers.get(name);
  }

  function arrayTexture(srgb) {
    const t = new THREE.DataArrayTexture(null, level.px, level.px, layers.size);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = cinematic ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.source.dataReady = false;  // only makes room; the layers follow one by one
    t.needsUpdate = true;
    return t;
  }

  /** fn(job) that unpacks a material in a worker, or here if there can be none. */
  function unpacker() {
    let worker = null;
    const waiting = new Map();
    const here = async (job) => (await import('./material-unpack.js')).unpackMaterial(job);
    if (typeof OffscreenCanvas !== 'undefined') {
      worker = new Worker(new URL('./worker-materials.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data: { id, error, ...m } }) => { const [resolve, reject] = waiting.get(id); if (error) reject(new Error(error)); else resolve(m); };
      worker.onerror = () => { for (const [, reject] of waiting.values()) reject(new Error('the worker did not start')); };
    }
    let id = 0;
    return {
      unpack: (job) => (worker ? new Promise((...both) => { waiting.set(++id, both); worker.postMessage({ id, ...job }); }) : here(job)),
      end: () => worker?.terminate(),
    };
  }

  /** Says where a photo with `near: true` is needed: fn(x, z) => true if a place that has it is around. */
  function near(name, fn) { places.set(name, [...(places.get(name) ?? []), fn]); }

  function needed(name) {
    if (!places.has(name)) return true;
    const { x, y, z } = ctx.camera.position;
    return y - ctx.heightAt(x, z) < SEEN_FROM && places.get(name).some((fn) => fn(x, z));
  }

  // On a Samsung S26 with Firefox lawns and streets were black: what is laid with the photos that go first to the graphics card. Suspected, not proven:
  // their layers stayed empty there (?look=report tells). So look at one texel of the picture itself and of its smallest copy: in the colour
  // alpha is 255 all over, in the relief the occlusion is OPEN on average.
  function lost(names, colour, relief) {
    if (renderer.ours) return []; // the WebGPU renderer brings them there itself, and has no WebGL to look with
    const gl = renderer.getContext(), { state, properties } = renderer, buffer = gl.createFramebuffer(), texel = new Uint8Array(4);
    const small = Math.log2(level.px), read = (texture, name, mip, channel) => {
      gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, properties.get(texture).__webglTexture, mip, layers.get(name));
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, texel);
      return texel[channel] / 255;
    };
    state.bindFramebuffer(gl.READ_FRAMEBUFFER, buffer);
    const gone = names.filter((name) => read(colour, name, 0, 3) < 0.95 || read(colour, name, small, 3) < 0.95 || read(relief, name, 0, 3) === 0 || read(relief, name, small, 2) < 0.9 * OPEN);
    state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.deleteFramebuffer(buffer);
    return gone;
  }

  /** Brings the photos to the graphics card, those that get lost up to three times. Returns the ones that are there. */
  async function fill(names, colour, relief, tools) {
    let gone = names;
    for (let turn = 1; turn <= 3 && gone.length; turn++) {
      try { await upload(gone, colour, relief, tools); } catch (err) {
        if (turn === 1) throw err;
        console.warn(err); // what came the first time stays
        break;
      }
      await tools.frame();
      gone = lost(names, colour, relief);
      if (turn === 1 || gone.length) report({ [`photos lost, ${names.length > 1 ? 'all' : names[0]}, turn ${turn}`]: gone.join(' ') || 'none' });
    }
    if (gone.length) console.warn(`photos that did not reach the graphics card: ${gone.join(', ')}`);
    return names.filter((name) => !gone.includes(name));
  }

  async function upload(names, colour, relief, { pause, frame }) {
    const { unpack, end } = unpacker();
    const at = new THREE.Vector3(), base = new URL(import.meta.env.BASE_URL, location.href);
    try {
      for (const name of names) {
        const layer = layers.get(name);
        const urls = ['colour', 'relief'].map((w) => new URL(`${level.dir}/${name}-${w}.webp`, base).href);
        const m = await unpack({ urls, px: level.px, planes: level.planes.length });
        ctx.loading.stir(); // the worker's downloads are not counted by themselves
        for (const [texture, data] of [[colour, m.colour], [relief, m.relief]]) {
          await pause(); await frame();
          texture.mipmapsAutoUpdate = name === names.at(-1); // the smaller copies for the distance, of all layers together
          renderer.copyTextureToTexture(new THREE.DataTexture(data, level.px, level.px), texture, null, at.set(0, 0, layer));
        }
      }
    } finally { end(); }
  }

  async function load(tools) {
    started = true;
    if (look('report')) {
      const gl = renderer.getContext(), half = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.MEDIUM_FLOAT);
      report({ browser: navigator.userAgent, card: cardName(renderer), 'bits of a mediump float': half.precision, 'textures in one shader': renderer.capabilities.maxTextures, photos: `${layers.size} of ${level.px} px, in this order: ${[...layers.keys()].join(' ')}` });
    }
    if (look('nophoto')) return;
    const colour = arrayTexture(true), relief = arrayTexture(false), waiting = new Set([...layers.keys()].filter((name) => !needed(name)));
    const ready = new Set(), arrived = (names) => { for (const name of names) if (LATE.includes(name)) ready.add(LATE.indexOf(name)); };
    const first = [...layers.keys()].filter((name) => !waiting.has(name));
    try { arrived(await fill(first, colour, relief, tools)); } catch (err) {
      colour.dispose(); relief.dispose(); // the drawn surfaces stay
      throw err;
    }
    uniforms.photoColour.value = colour; uniforms.photoRelief.value = relief;
    ctx.stats.materials = layers.size;
    ctx.mark('materials');
    let since = 0;
    ctx.onUpdate((dt) => {
      if (uniforms.photoOn.value < 1) uniforms.photoOn.value = Math.min(1, uniforms.photoOn.value + dt);
      for (const i of ready) {
        const on = Math.min(1, uniforms.photoLate.value[i] + dt);
        uniforms.photoLate.value[i] = on;
        if (on === 1) ready.delete(i);
      }
      if (!waiting.size || (since += dt) < 0.5) return;
      since = 0;
      for (const name of waiting) {
        if (!needed(name)) continue;
        waiting.delete(name);
        ctx.later(`material ${name}`, async (tools) => arrived(await fill([name], colour, relief, tools)), { standard: true, first: true });
      }
    }, 'materials');
  }

  /** Names -> { uniforms, glsl }: see the top of this file. grain: false lays all of a photo's grain, whatever the table says. */
  function use(names, { pick: picker = 'photo', grain = true } = {}) {
    const grainOf = (name) => (grain && MATERIALS[name].grain) || 0, some = names.some(grainOf);
    const functions = names.map((name) => {
      const layer = float(layerOf(name)), { size: [w, h], break: how, shift = 0.43 } = MATERIALS[name], id = camel(name), scale = `vec2(${float(1 / w)}, ${float(1 / h)})`;
      const laid = (read) => (grainOf(name) ? `photoGrain(${read}, ${float(grainOf(name))}, px * s, py * s)` : read);
      return `#ifndef HAS_${id}
  #define HAS_${id}
  Photo ${id}(vec2 p, vec2 px, vec2 py) { const vec2 s = ${scale}; return ${laid(`photoRead(${layer}, p * s, px * s, py * s)`)}; }
  Photo ${id}Loose(vec2 p, vec2 px, vec2 py) { const vec2 s = ${scale}; return ${laid(`photoLoose(${layer}, p * s, px * s, py * s, ${float(how === 'turn' ? 0 : shift)})`)}; }
  #endif`;
    });
    const table = names.map((name) => { const { size: [w, h], break: how, shift = 0.43 } = MATERIALS[name]; return `vec4(${float(1 / w)}, ${float(1 / h)}, ${float(layerOf(name))}, ${float(how === 'turn' ? 0 : shift)})`; });
    const grains = names.flatMap((name, i) => (grainOf(name) ? [`i == ${i} ? ${float(grainOf(name))} : `] : [])).join('');
    const laid = (read) => (some ? `Photo p_ = ${read}; float grain = ${grains}0.0; if (grain > 0.0) p_ = photoGrain(p_, grain, px * m.xy, py * m.xy); return p_;` : `return ${read};`);
    const pick = `const vec4 ${picker}List[${names.length}] = vec4[](${table.join(', ')});
  Photo ${picker}Pick(int i, vec2 p, vec2 px, vec2 py) { vec4 m = ${picker}List[i]; ${laid('photoLoose(m.z, p * m.xy, px * m.xy, py * m.xy, m.w)')} }
  Photo ${picker}Fixed(int i, vec2 p, vec2 px, vec2 py) { vec4 m = ${picker}List[i]; ${laid('photoRead(m.z, p * m.xy, px * m.xy, py * m.xy)')} }`;
    const ready = names.flatMap((name, i) => (LATE.includes(name) ? [`i == ${i} ? photoLate[${LATE.indexOf(name)}] : `] : []));
    return { uniforms, glsl: `
#ifndef HAS_PHOTOS
#define HAS_PHOTOS
${common(cinematic ? SHARP : CHEAP(level.px))}
#endif
  ${functions.join('\n  ')}\n  ${pick}\n  float ${picker}Ready(int i) { return ${ready.join('')}1.0; }\n` };
  }

  /** Covers a whole Lambert, Phong or Standard material with one photo, laid on in world space. Returns the material. */
  function cover(material, name, { loose = true, relief = 1 } = {}) {
    const photo = use([name]), before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material), read = camel(name) + (loose ? 'Loose' : '');
    const on = LATE.includes(name) ? '(photoOn * photoReady(0))' : 'photoOn'; // a `near: true` photo may not be there yet
    material.onBeforeCompile = function (s, r) {
      before.call(this, s, r);
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPhotoAt;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          {
            vec4 at = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              at = instanceMatrix * at;
            #endif
            vPhotoAt = (modelMatrix * at).xyz;
          }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPhotoAt;\n${photo.glsl}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          Photo covering = PHOTO_NONE;
          vec3 coverRight = vec3(0.0), coverUp = vec3(0.0);
          {
            vec3 px = dFdx(vPhotoAt), py = dFdy(vPhotoAt);
            if (${on} > 0.0) {
              vec3 way = cross(px, py), size = abs(way);
              if (size.y > max(size.x, size.z)) { covering = ${read}(vPhotoAt.xz, px.xz, py.xz); coverRight = vec3(1, 0, 0); coverUp = vec3(0, 0, 1); }
              else if (size.x > size.z) { covering = ${read}(vPhotoAt.zy, px.zy, py.zy); coverRight = vec3(0, 0, 1); coverUp = vec3(0, 1, 0); }
              else { covering = ${read}(vPhotoAt.xy, px.xy, py.xy); coverRight = vec3(1, 0, 0); coverUp = vec3(0, 1, 0); }
              diffuseColor.rgb *= mix(vec3(1.0), covering.tint, ${on});
            }
          }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          normal = photoBend(normal, mat3(viewMatrix) * coverRight, mat3(viewMatrix) * coverUp, covering.tilt * ${on} * ${float(relief)});`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, covering.roughness, ' + on + ');')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, covering.occlusion, ' + on + ');');
    };
    material.customProgramCacheKey = () => `${key}|photo-${name}-${loose}-${relief}`;
    return material;
  }

  return { use, cover, near };
}
