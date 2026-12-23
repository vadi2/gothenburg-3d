// What the docks stand on: concrete flags with a granite edge, worn by tyres and feet, wet when it rains.
// Drawn by the shader from the place on the slab, so it needs no texture.
import * as THREE from 'three';
import { weather } from '../bike/materials.js';

/** halfDepth along x, halfLen along z; the street can be on either side, so the pattern is the same for both. docks: how many, spaced `spacing` metres around z = `middle`. */
export function slabMaterial({ halfDepth, halfLen, docks, spacing, middle = 0 }) {
  const m = new THREE.MeshLambertMaterial({ color: '#8f8d88', name: 'station-slab' });
  const n = (v) => v.toFixed(4);
  m.onBeforeCompile = (shader) => {
    shader.uniforms.wet = weather.wet;
    shader.uniforms.wetSky = weather.wetSky;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSlab; varying float vTop, vSeed;')
      .replace('#include <begin_vertex>', /* glsl */`#include <begin_vertex>
        vSlab = position; vTop = normal.y;
        #ifdef USE_INSTANCING
          vSeed = fract(dot(instanceMatrix[3].xz, vec2(0.137, 0.291)));
        #else
          vSeed = 0.0;
        #endif`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      varying vec3 vSlab; varying float vTop, vSeed;
      uniform float wet; uniform vec3 wetSky;
      float slabHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031 + vSeed); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float slabNoise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(slabHash(i), slabHash(i + vec2(1, 0)), f.x), mix(slabHash(i + vec2(0, 1)), slabHash(i + vec2(1, 1)), f.x), f.y);
      }
      /** 1 in a joint around the cell, softened to the size of a pixel. */
      float joint(vec2 inCell, vec2 size, float width) {
        vec2 d = min(inCell, 1.0 - inCell) * size, soft = fwidth(vSlab.xz) + 0.001;
        vec2 j = 1.0 - smoothstep(vec2(width) - soft * 0.5, vec2(width) + soft, d);
        return max(j.x, j.y) * min(1.0, width / max(soft.x, soft.y) + 0.25);
      }
      float puddle = 0.0;`)
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
      {
        vec2 at = vSlab.xz, side = vec2(${n(halfDepth)}, ${n(halfLen)}) - abs(at);
        float blotch = slabNoise(at * 1.7) * 0.6 + slabNoise(at * 5.0) * 0.4;
        float px = max(fwidth(at.x), fwidth(at.y)), grit = (slabNoise(at * 160.0) - 0.5) * (1.0 - smoothstep(0.002, 0.006, px));
        vec3 stone; float gap;
        if (min(side.x, side.y) < 0.12) { // granite edge, laid lengthwise
          vec2 size = side.x < 0.12 ? vec2(0.12, 0.8) : vec2(0.8, 0.12), p = (side.x < 0.12 ? vec2(side.x, at.y) : vec2(at.x + 0.4, side.y)) / size;
          gap = joint(fract(p), size, 0.004);
          stone = vec3(0.98, 0.95, 0.94) * (0.86 + 0.28 * slabHash(floor(p) + 11.0)) * (1.0 + 0.5 * grit);
        } else { // flags of 58.7 x 53.3 cm: they fit between the edges
          vec2 size = vec2(${n((2 * halfDepth - 0.24) / 3)}, ${n((2 * halfLen - 0.24) / Math.round((2 * halfLen - 0.24) / 0.55))}), p = (at + vec2(${n(halfDepth - 0.12)}, ${n(halfLen - 0.12)})) / size;
          gap = joint(fract(p), size, 0.005);
          stone = vec3(0.94, 0.925, 0.89) * (0.84 + 0.26 * slabHash(floor(p))) * (1.0 + 0.3 * grit);
        }
        stone *= 0.82 + 0.34 * blotch;
        // Tyres rub a dark stripe in front of every dock; chains drip next to it.
        float row = (at.y - ${n(middle)}) / ${n(spacing)} + ${n((docks - 1) / 2)}, dock = floor(row + 0.5), off = (row - dock) * ${n(spacing)};
        if (dock > -0.5 && dock < ${n(docks - 0.5)}) {
          float worn = slabHash(vec2(dock, 5.0)), rub = (1.0 - smoothstep(0.012, 0.05, abs(off + 0.012 * sin(at.x * 5.0 + worn * 6.0)))) * (1.0 - smoothstep(0.6, 0.85, abs(at.x)));
          stone *= 1.0 - (0.3 + 0.35 * worn) * rub * (0.6 + 0.4 * blotch);
          vec2 spot = vec2(at.x - 0.1 - 0.35 * worn, off - 0.09);
          stone *= 1.0 - 0.4 * smoothstep(0.35, 1.0, worn) * (1.0 - smoothstep(0.02, 0.1, length(spot) + 0.05 * (slabNoise(at * 23.0) - 0.5)));
        }
        // Sand and moss gather in the joints and along the edges.
        vec3 dirt = mix(vec3(0.42, 0.39, 0.33), vec3(0.33, 0.38, 0.2), smoothstep(0.45, 0.75, slabNoise(at * 2.3 + 9.0)));
        stone = mix(stone, dirt, max(0.8 * gap, 0.3 * (1.0 - smoothstep(0.0, 0.5, side.x)) * blotch));
        float top = smoothstep(0.5, 0.9, vTop);
        // The sides are the edge stones, then the concrete bed.
        diffuseColor.rgb *= mix(vec3(0.8, 0.78, 0.76) * (0.75 + 0.4 * blotch), stone, top);
        puddle = wet * top * (1.0 - gap) * smoothstep(0.6, 0.72, slabNoise(at * 0.9 + 3.0) * 0.75 + blotch * 0.25);
        diffuseColor.rgb *= 1.0 - wet * (0.36 + 0.2 * puddle);
      }`)
      .replace('#include <opaque_fragment>', /* glsl */`
      if (wet > 0.0) {
        float low = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
        outgoingLight += wetSky * wet * smoothstep(0.5, 0.9, vTop) * mix(0.02 + 0.3 * low, 0.08 + 0.7 * low, puddle);
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'station-slab';
  return m;
}
