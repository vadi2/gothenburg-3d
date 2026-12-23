// What the docks stand on: concrete flags with a granite edge, worn by tyres and feet, wet when it rains.
// Drawn by the shader from the place on the slab, until the photos of core/materials.js take over.
import * as THREE from 'three';
import { weather } from '../bike/materials.js';

const OUT = 0.75, DOWN = 0.52, LIP = 0.05; // the bank reaches this far out and down, from just below the slab's edge
const RAMP_OUT = 0.32, RAMP_DOWN = 0.22;   // on the street side, up to the asphalt

/**
 * Slab with its top at y = 0 and the street at +x. Behind it and at its ends a bank of small setts runs down to the ground,
 * which often lies 20-50 cm lower than the pavement; a short ramp of granite, sloped like a dropped kerb, fills the gap to the street.
 * Where a pavement carries on, all of this is hidden under it.
 */
export function slabGeometry(halfDepth, depth, halfLen) {
  const box = new THREE.BoxGeometry(2 * halfDepth, depth, 2 * halfLen).translate(0, -depth / 2, 0), g = box.toNonIndexed();
  const top = [[-halfDepth, -halfLen], [-halfDepth, halfLen], [halfDepth, halfLen], [halfDepth, -halfLen]].map(([x, z]) => [x, -LIP, z]);
  const foot = top.map(([x, , z]) => (x < 0 ? [x - OUT, -LIP - DOWN, z + Math.sign(z) * OUT] : [x + RAMP_OUT, -LIP - RAMP_DOWN, z + Math.sign(z) * OUT]));
  const sides = [0, 1, 2, 3].flatMap((i) => { const j = (i + 1) % 4; return [top[i], foot[i], foot[j], top[i], foot[j], top[j]]; });
  const bank = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(sides.flat(), 3));
  bank.computeVertexNormals();
  const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal']) out.setAttribute(k, new THREE.Float32BufferAttribute([...g.attributes[k].array, ...bank.attributes[k].array], 3));
  out.parameters = box.parameters; // the dock tester reads the height
  return out;
}

/** What to ask ctx.materials for: the shader counts on this order. */
export const PHOTOS = ['concrete-slabs', 'setts', 'granite-slabs'];

/** halfDepth along x, halfLen along z; the street is at +x. photo: PHOTOS from ctx.materials. docks: how many, spaced `spacing` metres around z = `middle`. */
export function slabMaterial({ halfDepth, halfLen, docks, spacing, middle = 0, photo }) {
  const m = new THREE.MeshLambertMaterial({ color: '#8f8d88', name: 'station-slab' });
  const n = (v) => v.toFixed(4);
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, photo.uniforms);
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
      ${photo.glsl}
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
      Photo laid = PHOTO_NONE;
      vec2 photoX = dFdx(vSlab.xz), photoY = dFdy(vSlab.xz);
      {
        vec2 at = vSlab.xz, side = vec2(${n(halfDepth)}, ${n(halfLen)}) - abs(at);
        float blotch = slabNoise(at * 1.7) * 0.6 + slabNoise(at * 5.0) * 0.4;
        float drawn = 1.0 - photoOn;
        bool upright = vTop < 0.5;
        float px = max(fwidth(at.x), fwidth(at.y)), grit = drawn == 0.0 || px > 0.006 ? 0.0 : (slabNoise(at * 160.0) - 0.5) * (1.0 - smoothstep(0.002, 0.006, px));
        float outX = abs(at.x) - ${n(halfDepth)}, outZ = abs(at.y) - ${n(halfLen)}, away = max(outX, outZ);
        bool bank = away > 0.0005;
        vec3 stone; float gap = 0.0;
        bool ramp = bank && at.x > 0.0 && outX > outZ;
        if (ramp || min(side.x, side.y) < 0.12) { // granite edge, laid lengthwise; its upright face; the sloping stones before it
          bool lengthwise = upright ? side.x < side.y : side.x < 0.12;
          vec2 size = lengthwise ? vec2(0.12, 0.8) : vec2(0.8, 0.12), p = (lengthwise ? vec2(max(side.x, 0.0), at.y) : vec2(at.x + 0.4, side.y)) / size;
          if (ramp) { size = vec2(1.0, 0.8); p = vec2(0.5, at.y / 0.8 + 0.5); }
          stone = vec3(0.98, 0.95, 0.94);
          if (drawn > 0.0) {
            gap = drawn * joint(fract(p), size, 0.004);
            stone *= mix(1.0, (0.86 + 0.28 * slabHash(floor(p) + 11.0)) * (1.0 + 0.5 * grit), drawn);
          }
          // From the middle of the photographed slabs, so that only their short joints show.
          if (drawn < 1.0 && (upright || ramp)) {
            float across = upright ? vSlab.y : away * ${n(Math.hypot(RAMP_OUT, RAMP_DOWN) / RAMP_OUT)}, along = lengthwise ? at.y : at.x;
            photoX = vec2(dFdx(across), lengthwise ? photoX.y : photoX.x); photoY = vec2(dFdy(across), lengthwise ? photoY.y : photoY.x);
            laid = photoFixed(2, vec2(across + 0.3, along + (ramp ? 0.37 : 0.0)), photoX, photoY);
          } else if (drawn < 1.0 && !bank) laid = photoFixed(2, lengthwise ? vec2(at.x - ${n(halfDepth)} * sign(at.x) + 0.3, at.y) : vec2(at.x, at.y - ${n(halfLen)} * sign(at.y) + 0.3), photoX, photoY);
        } else { // flags of 58.7 x 53.3 cm: they fit between the edges
          vec2 size = vec2(${n((2 * halfDepth - 0.24) / 3)}, ${n((2 * halfLen - 0.24) / Math.round((2 * halfLen - 0.24) / 0.55))}), p = (at + vec2(${n(halfDepth - 0.12)}, ${n(halfLen - 0.12)})) / size;
          stone = vec3(0.94, 0.925, 0.89) * 0.97;
          if (drawn > 0.0) {
            gap = drawn * joint(fract(p), size, 0.005);
            stone *= mix(1.0, (0.87 + 0.27 * slabHash(floor(p))) * (1.0 + 0.3 * grit), drawn);
          }
          if (drawn < 1.0 && !bank) laid = photoFixed(0, at.yx + floor(vSeed * 9.0) * 0.7, photoX.yx, photoY.yx);
        }
        stone *= (0.82 + 0.34 * blotch) * mix(vec3(1.0), laid.tint, photoOn);
        // Tyres rub a dark stripe in front of every dock; chains drip next to it.
        float row = (at.y - ${n(middle)}) / ${n(spacing)} + ${n((docks - 1) / 2)}, dock = floor(row + 0.5), off = (row - dock) * ${n(spacing)};
        if (dock > -0.5 && dock < ${n(docks - 0.5)}) {
          float worn = slabHash(vec2(dock, 5.0)), rub = (1.0 - smoothstep(0.012, 0.05, abs(off + 0.012 * sin(at.x * 5.0 + worn * 6.0)))) * (1.0 - smoothstep(0.6, 0.85, abs(at.x)));
          stone *= 1.0 - (0.3 + 0.35 * worn) * rub * (0.6 + 0.4 * blotch);
          vec2 spot = vec2(at.x - 0.1 - 0.35 * worn, off - 0.09);
          if (dot(spot, spot) < 0.017) stone *= 1.0 - 0.4 * smoothstep(0.35, 1.0, worn) * (1.0 - smoothstep(0.02, 0.1, length(spot) + 0.05 * (slabNoise(at * 23.0) - 0.5)));
        }
        // The bank: rows of 10 cm granite setts in sand, more and more overgrown towards the ground.
        if (bank && !ramp) {
          vec2 p = vec2(outX > outZ ? at.y : at.x + 40.0, away * ${n(Math.hypot(OUT, DOWN) / OUT)}) / 0.105;
          p.x += 0.5 * mod(floor(p.y), 2.0) + 0.12 * (slabHash(vec2(floor(p.y), 3.0)) - 0.5);
          float moss = slabNoise(at * 3.1 + 5.0) * 0.7 + 0.3 * slabNoise(at * 11.0) + 0.55 * away - 0.06;
          if (drawn > 0.0) {
            vec2 id = floor(p), f = fract(p);
            gap = joint(f, vec2(0.105), 0.007 + 0.012 * smoothstep(0.4, 0.9, moss));
            stone = mix(vec3(0.72, 0.7, 0.69), vec3(1.0, 0.93, 0.89), slabHash(id + 7.0)) * (0.72 + 0.3 * slabHash(id)) * (1.0 + 0.4 * grit);
            vec2 round = abs(f - 0.5) * 2.0; stone *= 1.0 - 0.3 * pow(max(round.x, round.y), 4.0);
          }
          if (drawn < 1.0) {
            const float SLOPE = ${n(Math.hypot(OUT, DOWN) / OUT)};
            bool ends = outZ >= outX;
            vec2 way = sign(at);
            photoX = ends ? vec2(photoX.x, photoX.y * way.y * SLOPE) : vec2(photoX.y, photoX.x * way.x * SLOPE);
            photoY = ends ? vec2(photoY.x, photoY.y * way.y * SLOPE) : vec2(photoY.y, photoY.x * way.x * SLOPE);
            laid = photoFixed(1, vec2(ends ? at.x : at.y, away * SLOPE) + vSeed * 5.0, photoX, photoY);
            stone = drawn > 0.0 ? mix(vec3(0.72, 0.69, 0.67), stone, drawn) : vec3(0.72, 0.69, 0.67);
            gap *= drawn;
          }
          stone *= (0.85 + 0.3 * blotch) * mix(vec3(1.0), laid.tint, photoOn);
          stone = mix(stone, vec3(0.3, 0.36, 0.17) * (0.7 + 0.6 * slabNoise(at * 60.0)), 0.75 * smoothstep(0.62, 0.95, moss));
          side = vec2(1.0);
        }
        if (ramp) { side = vec2(1.0); stone *= mix(0.8, 1.0, smoothstep(0.0, 0.03, away)); } // shade under the edge stone
        // Sand and moss gather in the joints and along the edges.
        float dirty = max(0.8 * gap, 0.3 * (1.0 - smoothstep(0.0, 0.5, side.x)) * blotch);
        if (dirty > 0.0) stone = mix(stone, mix(vec3(0.42, 0.39, 0.33), vec3(0.33, 0.38, 0.2), smoothstep(0.45, 0.75, slabNoise(at * 2.3 + 9.0))), dirty);
        float top = bank ? 1.0 : smoothstep(0.5, 0.9, vTop);
        // The sides are the edge stones, dirtier than their top, then the concrete bed.
        if (upright) stone = mix(vec3(0.8, 0.78, 0.76) * (0.75 + 0.4 * blotch), stone * mix(0.72, 1.0, smoothstep(-0.05, 0.0, vSlab.y)), smoothstep(-0.16, -0.12, vSlab.y));
        diffuseColor.rgb *= stone;
        puddle = bank || wet == 0.0 ? 0.0 : wet * top * (1.0 - gap) * smoothstep(0.6, 0.72, slabNoise(at * 0.9 + 3.0) * 0.75 + blotch * 0.25);
        diffuseColor.rgb *= 1.0 - wet * (0.36 + 0.2 * puddle);
      }`)
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
        laid.tilt *= photoOn;
        if (dot(laid.tilt, laid.tilt) > 1e-4) normal = photoBend(normal, -vViewPosition, photoX, photoY, laid.tilt);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, laid.occlusion, photoOn);')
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
