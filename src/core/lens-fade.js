// Clears the lens: what comes right in front of the camera dissolves instead of filling the picture. The shadow stays.
// Dithered, so it needs no transparency and no sorting. Grain catches the eye, so it must be over at once: the stretch in
// which things are half there is as long as the camera moves in FADE seconds. With the camera at rest there is none, and
// everything is either there or not.
import * as THREE from 'three';

const FADE = 0.1, LEAST = 0.03; // s; m, for a camera at rest
const band = { value: LEAST }, near = { value: 1 };
const ON_FOOT = 0.2; // on foot people and cars pass much closer than a camera behind a bike ever comes to them: only what one stands in goes
const GRAIN = 'fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))))';

/** Once per frame: how far the camera moved, and in how long. */
export function paceLens(moved, dt) {
  if (dt <= 0) return;
  const to = Math.max(LEAST, Math.min(20, moved / dt) * FADE);
  band.value += (to - band.value) * (1 - Math.exp(-12 * dt));
}

/** Once per frame: is the camera somebody's eyes? The change takes a moment, as the camera does. */
export function lensOnFoot(on, dt) { near.value += ((on ? ON_FOOT : 1) - near.value) * (1 - Math.exp(-8 * dt)); }

/** Vehicles pass between camera and rider; they are long, so only the part that is too near goes. For the fragment shader,
 *  first in main; LENS_FADE_PARS goes before main, and lensUniforms(shader) in onBeforeCompile. */
export const LENS_FADE_PARS = 'uniform float uLensBand, uLensNear;\n';
export const LENS_FADE = `
  if (length(vViewPosition) < 1.9 * uLensNear + uLensBand && ${GRAIN} > (length(vViewPosition) - 1.9 * uLensNear) / uLensBand) discard;`;
export const lensUniforms = (shader) => { shader.uniforms.uLensBand = band; shader.uniforms.uLensNear = near; };

/**
 * For instanced things that stand or walk on the ground: lamps, signs, masts, people. Each goes as a whole, never in slices.
 * Works with any material, and keeps what it already does.
 * Merged geometry can have it too, with an attribute vec4 aFoot: middle x, z and half the size x, z of what the vertex belongs to.
 * gone: metres from the camera, on the map; half: [x, z], half the size of the footprint, for what is larger than a post.
 * foot: GLSL, where on the ground it is, for what is part of something else (a helmet goes with its rider).
 */
export function clearLens(material, { gone = 3.2, half = [0, 0], merged = false, foot = 'lensAt[3].xyz' } = {}) {
  if (merged) material.defines = { ...material.defines, LENS_FOOT: '' };
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material);
  const size = { value: [half[0], half[1], gone] };
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    lensUniforms(shader);
    shader.uniforms.uLensSize = size;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
      uniform float uLensBand, uLensNear;
      uniform vec3 uLensSize;
      varying float vLens; // how much of it is there
      #ifdef LENS_FOOT
        attribute vec4 aFoot;
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vLens = 1.0;
      #ifdef USE_INSTANCING
      {
        mat4 lensAt = modelMatrix * instanceMatrix;
        vec3 off = cameraPosition - ${foot};
        vec2 beside = max(abs(vec2(dot(off.xz, normalize(lensAt[0].xz)), dot(off.xz, normalize(lensAt[2].xz)))) - uLensSize.xy, 0.0);
        float above = max(max(-off.y, off.y - 10.0), 0.0); // it hangs over the camera, or the camera flies over it
        vLens = clamp((length(vec3(beside, above)) - uLensSize.z * uLensNear) / uLensBand, 0.0, 1.0);
      }
      #elif defined(LENS_FOOT)
        vec2 beside = max(abs(cameraPosition.xz - aFoot.xy) - aFoot.zw, 0.0);
        vLens = clamp((length(vec3(beside, max(cameraPosition.y - position.y - 10.0, 0.0))) - uLensSize.z * uLensNear) / uLensBand, 0.0, 1.0);
      #endif
      if (vLens <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // out of the picture: costs no pixels`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLens;')
      .replace('#include <clipping_planes_fragment>', `if (vLens < 1.0 && ${GRAIN} >= vLens) discard;
      #include <clipping_planes_fragment>`);
  };
  material.customProgramCacheKey = () => `${key}|lens`;
  return material;
}

/**
 * For opaque things that fade in or out. The fade shows a part of the samples with which the edges are smoothed, not of
 * the pixels: on a pale kerb, or on ballast over concrete, whole pixels in a pattern looked like a dotted line.
 * Put `begin` where the shader may stop early, `end` before `#include <opaque_fragment>`; `part` is GLSL, 0 to 1.
 */
export function partly(ctx, material, part) {
  const samples = ctx.quality === 'cinematic' ? 4 : Math.min(ctx.renderer.capabilities.samples, 8); // post.js smooths by itself
  const steps = Math.max(1, samples).toFixed(1); // without edge smoothing: whole pixels
  material.alphaToCoverage = samples > 1;
  // The alpha only picks samples. In the picture it would let the page behind the city through.
  Object.assign(material, { blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  return {
    /** Call before drawing: whether anything of it is partly there. Blending costs time, so only then. */
    fading(on) { material.blending = on ? THREE.CustomBlending : THREE.NormalBlending; },
    begin: `float partly = floor(clamp(${part}, 0.0, 1.0) * ${steps} + ${GRAIN}) / ${steps};\nif (partly <= 0.0) discard;`,
    end: `diffuseColor.a = min(1.0, partly + ${(0.25 / Math.max(1, samples)).toFixed(4)});`, // between two steps: graphics cards round differently
  };
}

/**
 * Dissolves an opaque material as a whole: 1 shows all of it, 0 nothing. For things that are switched on and off with
 * the height of the camera, so that they do not appear all over the city in a single frame. Returns the function that sets it.
 */
export function dissolve(ctx, material) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material), amount = { value: 1 };
  const { begin, end, fading } = partly(ctx, material, 'uShown');
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.uniforms.uShown = amount;
    shader.fragmentShader = 'uniform float uShown;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `${begin}\n#include <color_fragment>`)
      .replace('#include <opaque_fragment>', `${end}\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `${key}|dissolve`;
  return (part) => { amount.value = part; fading(part < 1); };
}
