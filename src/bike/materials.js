// Materials of the bikes and the rider, by name. Colour comes from the vertices. Shiny ones reflect the sky
// (src/features/sky-env.js). In Standard several names share one material, which saves draw calls; in Cinematic each
// has its own, with fine relief worked out in the shader: weave, twill, grain and small wrinkles.
import * as THREE from 'three';

export function bikeMaterials(quality = 'standard') {
  return quality === 'cinematic' ? cinematic() : standard();
}

function standard() {
  const matte = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'matte' });
  const pbr = (name, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ vertexColors: true, name, roughness, metalness });
  const satin = pbr('satin', 0.5), shiny = pbr('shiny', 0.22), metal = pbr('metal', 0.2, 1);
  return {
    cloth: matte, denim: matte, rubber: matte, wicker: matte, black: matte, skin: matte,
    leather: satin, hair: satin, reflex: satin,
    paint: shiny, gloss: shiny, lens: shiny, eye: shiny,
    chrome: metal, metal,
  };
}

function cinematic() {
  const pbr = (name, roughness, more = {}, relief = null) => {
    const Type = 'clearcoat' in more || 'sheen' in more ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const m = new Type({ vertexColors: true, name, roughness, ...more });
    if (relief) addRelief(m, relief);
    return m;
  };
  const sheen = (color, sheenRoughness = 0.6) => ({ sheen: 0.2, sheenColor: new THREE.Color(color), sheenRoughness });
  return {
    cloth: pbr('cloth', 0.78, sheen('#6b5a34'), 'weave'),
    denim: pbr('denim', 0.92, sheen('#3c4f6e', 0.8), 'twill'),
    skin: pbr('skin', 0.52, sheen('#7a3a26', 0.5), 'pores'),
    leather: pbr('leather', 0.42, {}, 'grain'),
    rubber: pbr('rubber', 0.88, {}, 'grain'),
    wicker: pbr('wicker', 0.62, {}, 'fibre'),
    black: pbr('black', 0.45),
    hair: pbr('hair', 0.42, {}, 'fibre'),
    reflex: pbr('reflex', 0.3),
    paint: pbr('paint', 0.45, { clearcoat: 1, clearcoatRoughness: 0.06 }),
    gloss: pbr('gloss', 0.4, { clearcoat: 1, clearcoatRoughness: 0.08 }),
    lens: pbr('lens', 0.08, { clearcoat: 1, clearcoatRoughness: 0.02 }),
    eye: pbr('eye', 0.06),
    chrome: pbr('chrome', 0.1, { metalness: 1 }),
    metal: pbr('metal', 0.32, { metalness: 1 }),
  };
}

/** Height in metres at p, the place on the model at rest, so that the pattern stays on the cloth when it moves. */
const RELIEF = {
  weave: 'wave(p.y, 0.0016) * wave(p.x + p.z, 0.0016) * 0.00012 + (bumps(p * 38.0) + 0.5 * bumps(p * 90.0)) * 0.0022',
  twill: 'wave(p.y + 0.6 * (p.x + p.z), 0.0022) * 0.00016 + (bumps(p * vec3(45.0, 70.0, 45.0)) + 0.4 * bumps(p * 130.0)) * 0.0019',
  grain: 'bumps(p * 900.0) * 0.00022',
  pores: 'bumps(p * 1300.0) * 0.00006',
  fibre: 'bumps(p * vec3(700.0, 90.0, 700.0)) * 0.0005',
};
function addRelief(material, kind) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', /* glsl */`#include <common>
      varying vec3 vRest;
      float restHash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      // Both patterns fade out where they get finer than the pixels, so they never shimmer.
      float bumps(vec3 p) {
        vec3 i = floor(p), f = fract(p), w = fwidth(p);
        f = f * f * (3.0 - 2.0 * f);
        float n = mix(mix(mix(restHash(i), restHash(i + vec3(1, 0, 0)), f.x), mix(restHash(i + vec3(0, 1, 0)), restHash(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(restHash(i + vec3(0, 0, 1)), restHash(i + vec3(1, 0, 1)), f.x), mix(restHash(i + vec3(0, 1, 1)), restHash(i + vec3(1)), f.x), f.y), f.z);
        return (n - 0.5) * (1.0 - smoothstep(0.25, 0.7, max(w.x, max(w.y, w.z))));
      }
      float wave(float x, float size) { x /= size; return sin(x * 6.2832) * (1.0 - smoothstep(0.15, 0.4, fwidth(x))); }`)
      .replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
      {
        vec3 p = vRest;
        float h = ${RELIEF[kind]};
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), rx = cross(sy, normal), ry = cross(normal, sx);
        float det = dot(sx, rx) * faceDirection;
        normal = normalize(abs(det) * normal - sign(det) * (dFdx(h) * rx + dFdy(h) * ry));
      }`);
  };
  material.customProgramCacheKey = () => `relief-${kind}`;
}
