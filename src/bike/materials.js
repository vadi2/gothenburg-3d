// Materials of the bikes and the rider, by name. Colour comes from the vertices. Shiny ones reflect the sky
// (src/features/sky-env.js). In Standard several names share one material, which saves draw calls; in Cinematic each
// has its own, with fine relief worked out in the shader: weave, twill, grain and small wrinkles.
// In rain they get wet: cloth soaks and darkens, everything shines a little at low angles, and drops sit on it.
import * as THREE from 'three';

/** Shared by all bike materials; rider.js keeps them up to date. wet and wind: 0 to 1. sky: linear light. */
export const weather = { wet: { value: 0 }, wetSky: { value: new THREE.Color() }, wind: { value: 0 }, windTime: { value: 0 } };

/** photos: ctx.materials, for photographed cloth and leather in Cinematic. The first call must come before the first frame. */
export function bikeMaterials(quality = 'standard', photos = null) {
  return quality === 'cinematic' ? cinematic(photos?.use(['denim', 'leather'])) : standard();
}

function standard() {
  const matte = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'matte' });
  const skin = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'skin' }); // apart from cloth, because it does not soak
  const pbr = (name, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ vertexColors: true, name, roughness, metalness });
  const satin = pbr('satin', 0.5), shiny = pbr('shiny', 0.22), metal = pbr('metal', 0.2, 1);
  outdoors(matte, 0.34); outdoors(skin, 0); outdoors(satin, 0.15); outdoors(shiny, 0); outdoors(metal, 0);
  return {
    cloth: matte, denim: matte, rubber: matte, wicker: matte, black: matte, skin,
    leather: satin, hair: satin, reflex: satin,
    paint: shiny, gloss: shiny, lens: shiny, eye: shiny,
    lacquer: shiny, anodised: satin,
    chrome: metal, metal, screen: screen(),
  };
}

function cinematic(photo) {
  const pbr = (name, roughness, more = {}, relief = null) => {
    const Type = 'clearcoat' in more || 'sheen' in more ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const m = new Type({ vertexColors: true, name, roughness, ...more });
    if (name !== 'eye') outdoors(m, SOAK[name] ?? 0, relief, PHOTO[relief] && photo);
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
    // The player's black bike: a full clear coat mirrors so much blue sky that black turns navy.
    lacquer: pbr('lacquer', 0.42, { clearcoat: 0.4, clearcoatRoughness: 0.07, specularIntensity: 0.45 }),
    anodised: pbr('anodised', 0.5, { clearcoat: 0, specularIntensity: 0.6 }),
    lens: pbr('lens', 0.08, { clearcoat: 1, clearcoatRoughness: 0.02 }),
    eye: pbr('eye', 0.06),
    chrome: pbr('chrome', 0.1, { metalness: 1 }),
    metal: pbr('metal', 0.32, { metalness: 1 }),
    screen: screen(),
  };
}

/** Lit from inside: displays, lamps and the map on the sign. As bright at night as by day. */
const screen = () => new THREE.MeshBasicMaterial({ vertexColors: true, name: 'screen', color: '#dfe3e2' });

/** Height in metres at p, the place on the model at rest, so that the pattern stays on the cloth when it moves. */
const RELIEF = {
  weave: 'wave(p.y, 0.0016) * wave(p.x + p.z, 0.0016) * 0.00012 + (bumps(p * 38.0) + 0.5 * bumps(p * 90.0)) * 0.0022',
  twill: 'wave(p.y + 0.6 * (p.x + p.z), 0.0022) * 0.00016 + (bumps(p * vec3(45.0, 70.0, 45.0)) + 0.4 * bumps(p * 130.0)) * 0.0019',
  grain: 'bumps(p * 900.0) * 0.00022',
  pores: 'bumps(p * 1300.0) * 0.00006',
  fibre: 'bumps(p * vec3(700.0, 90.0, 700.0)) * 0.0005',
};
/** Photo that takes over from the drawn relief once it is there: how much larger than life (creases), how deep, how much of its colour. */
const PHOTO = {
  weave: { read: 'denimLoose', scale: 1.4, depth: 0.55, tint: 0.3 },
  twill: { read: 'denimLoose', scale: 1.3, depth: 1, tint: 0.85 },
  grain: { read: 'leather', scale: 1, depth: 0.8, tint: 0.5 },
};
/** How much darker each gets when soaked. */
const SOAK = { cloth: 0.32, denim: 0.42, wicker: 0.3, hair: 0.3, rubber: 0.15, leather: 0.12 };

/** Adds wind (skinned meshes only), rain and, if asked, relief to a material. */
export function outdoors(material, soak, relief = null, photo = null) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, weather, { soak: { value: soak }, town: { value: material.userData.town ?? 0 } }); // not a constant: materials then share programs
    shader.vertexShader = shader.vertexShader.replace('#include <common>', /* glsl */`#include <common>
      varying vec3 vRest;
      attribute float grime; // from wear.js; 0 on meshes without it
      varying float vGrime;
      varying float vOwn; // each bike and dock at a station has its own number, 0 to 1; the player's bike has -1
      uniform float wind, windTime;`)
      .replace('#include <begin_vertex>', /* glsl */`#include <begin_vertex>
      vRest = position; vGrime = grime;
      #ifdef USE_INSTANCING
        vOwn = fract(dot(instanceMatrix[3].xz, vec2(0.371, 0.713)));
      #else
        vOwn = -1.0;
      #endif
      #ifdef USE_SKINNING
        // In the rest pose of rider-body.js: the skirt of the coat (in front it lies still on the thighs),
        // the sleeves and the lower trouser legs.
        float skirt = (1.0 - smoothstep(-0.14, 0.06, position.y)) * smoothstep(-0.32, -0.17, position.y);
        float sleeve = smoothstep(0.19, 0.22, abs(position.x)) * smoothstep(-0.03, 0.05, position.y);
        float calf = (1.0 - smoothstep(-0.7, -0.5, position.y)) * smoothstep(-0.86, -0.8, position.y);
        float flap = sin(position.y * 34.0 + position.x * 21.0 + windTime) + 0.6 * sin(position.x * 47.0 - position.z * 39.0 + windTime * 2.0);
        #ifdef TIGHT
          skirt = 0.0;
        #endif
        #ifdef HANDS // which two bones are the hands: skin does not flap, and fingers that swell and shrink look odd
          sleeve *= 1.0 - dot(vec4(equal(skinIndex, vec4(HANDS.x))) + vec4(equal(skinIndex, vec4(HANDS.y))), skinWeight);
        #endif
        transformed += objectNormal * wind * flap * (0.005 * skirt * (1.0 - smoothstep(-0.08, 0.0, position.z)) + 0.0022 * sleeve + 0.002 * calf);
        // Behind the rider the skirt lifts and streams back.
        float behind = skirt * (1.0 - smoothstep(-0.14, -0.04, position.z)) * wind;
        transformed += vec3(0.012 * sin(windTime), 0.02, -0.035) * behind * (0.75 + 0.25 * sin(windTime + position.x * 14.0));
      #endif`);
    // Between houses a bike mirrors walls and street, not only sky: `town` takes that much of the blue out, or black paint turns navy.
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_maps>', /* glsl */`#include <lights_fragment_maps>
      #ifdef RE_IndirectSpecular
        radiance = mix(radiance, vec3(dot(radiance, vec3(0.2126, 0.7152, 0.0722))), town);
        #ifdef USE_CLEARCOAT
          clearcoatRadiance = mix(clearcoatRadiance, vec3(dot(clearcoatRadiance, vec3(0.2126, 0.7152, 0.0722))), town);
        #endif
        // The same for the sheen of a low sun: black paint has no colour of its own against so much orange, and looked like copper.
        reflectedLight.directSpecular = mix(reflectedLight.directSpecular, vec3(dot(reflectedLight.directSpecular, vec3(0.2126, 0.7152, 0.0722))), town);
        #ifdef USE_CLEARCOAT
          clearcoatSpecularDirect = mix(clearcoatSpecularDirect, vec3(dot(clearcoatSpecularDirect, vec3(0.2126, 0.7152, 0.0722))), town);
        #endif
      #endif
      { // tyres, grips and straps: dark and grey, so the same light would make them brown. Things with a colour, and pale ones, keep it.
        float most = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), least = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
        float black = town * (1.0 - smoothstep(0.03, 0.12, most)) * (1.0 - smoothstep(0.3, 0.6, (most - least) / max(most, 1e-4)));
        reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, vec3(dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722))), black);
        reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.2126, 0.7152, 0.0722))), black);
      }`).replace('#include <common>', /* glsl */`#include <common>
      varying vec3 vRest;
      varying float vOwn, vGrime;
      uniform float wet, soak, town; uniform vec3 wetSky;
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
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
      float dirty = 0.0;
      if (vGrime > 0.0) dirty = clamp(vGrime * (0.72 + bumps(vRest * 23.0) * 1.1 + bumps(vRest * 140.0) * 0.35), 0.0, 0.85); // the player's bike
      if (vOwn >= 0.0) { // bikes and docks at the stations stand outside all year: street dirt splashed up from below
        float splash = 1.0 - smoothstep(0.0, 0.35 + 0.4 * vOwn, vRest.y + bumps(vRest * 14.0 + vOwn * 40.0) * 0.35);
        dirty = splash * (0.45 + 0.4 * vOwn) * (0.75 + bumps(vRest * 75.0) * 0.9) + 0.07 * vOwn;
      }
      dirty = clamp(dirty, 0.0, 0.85);
      diffuseColor.rgb = mix(diffuseColor.rgb, vOwn < 0.0 ? vec3(0.15, 0.137, 0.12) : vec3(0.16, 0.135, 0.105), dirty);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, dirty) * (1.0 - 0.4 * wet);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - dirty;')
      .replace('#include <opaque_fragment>', /* glsl */`
      float grain = fwidth(vRest.x) + fwidth(vRest.y) + fwidth(vRest.z);
      if (wet > 0.0) {
        float up = (normal * mat3(viewMatrix)).y;
        float soaked = wet * smoothstep(-0.7, 0.5, up + bumps(vRest * 17.0) * 1.1 + wet - 0.6);
        outgoingLight *= 1.0 - soak * soaked;
        float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
        outgoingLight += wetSky * wet * (0.35 * rim + 0.03) * smoothstep(-0.6, 0.6, up);
        // Drops: one in some of the cells of a grid through the model. Each shows the sky upside down, with a glint on top.
        float seen = 1.0 - smoothstep(0.0012, 0.003, grain);
        if (seen > 0.0) {
          vec3 q = vRest / 0.0085, cell = floor(q);
          float h = restHash(cell + 7.0);
          if (h < 0.55 * wet) {
            vec3 d = fract(q) - 0.35 - 0.3 * vec3(restHash(cell + 1.3), restHash(cell + 2.7), restHash(cell + 4.1));
            float r = 0.14 + 0.32 * h, l = length(d) / r;
            float drop = seen * (1.0 - smoothstep(0.8, 1.0, l));
            vec3 inside = outgoingLight * 0.72 + wetSky * (0.38 * smoothstep(-0.1, 0.9, -d.y / r) + 0.9 * (1.0 - smoothstep(0.2, 0.42, length(d / r - vec3(0.0, 0.5, 0.0)))));
            outgoingLight = mix(outgoingLight, inside, drop);
          }
        }
      }
      #include <opaque_fragment>`);
    if (photo) photographed(shader, photo, PHOTO[relief]);
    if (relief) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
      {
        vec3 p = vRest;
        float h = ${photo ? `photoOn >= 1.0 ? 0.0 : (1.0 - photoOn) * (${RELIEF[relief]})` : RELIEF[relief]};
        vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), rx = cross(sy, normal), ry = cross(normal, sx);
        float det = dot(sx, rx) * faceDirection;
        normal = normalize(abs(det) * normal - sign(det) * ((dFdx(h)${photo ? ' - dot(photoTilt, dFdx(p))' : ''}) * rx + (dFdy(h)${photo ? ' - dot(photoTilt, dFdy(p))' : ''}) * ry));
      }`);
  };
  material.customProgramCacheKey = () => `outdoors|${relief}|${!!photo}`;
  return material;
}

/** Lays a photo on the model at rest, from three sides that blend into each other, so that it bends and moves with the cloth. */
function photographed(shader, photo, { read, scale, depth, tint }) {
  const f = (v) => v.toFixed(4);
  Object.assign(shader.uniforms, photo.uniforms);
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRestNormal;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRestNormal = normal;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRestNormal;\n${photo.glsl}`)
    .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
      vec3 photoTilt = vec3(0.0); // in the space of the model at rest
      float photoOpen = 1.0;
      {
        vec3 at = vRest / ${f(scale)}, px = dFdx(at), py = dFdy(at), side = pow(abs(normalize(vRestNormal)), vec3(5.0));
        side /= side.x + side.y + side.z;
        if (photoOn > 0.0) {
          vec3 colour = vec3(0.0); float open = 0.0, all = 0.0;
          if (side.x > 0.03) { Photo a = ${read}(at.zy, px.zy, py.zy); all += side.x; colour += a.tint * side.x; open += a.occlusion * side.x; photoTilt.zy += a.tilt * side.x; }
          if (side.y > 0.03) { Photo a = ${read}(at.xz + 0.31, px.xz, py.xz); all += side.y; colour += a.tint * side.y; open += a.occlusion * side.y; photoTilt.xz += a.tilt * side.y; }
          if (side.z > 0.03) { Photo a = ${read}(at.xy + 0.67, px.xy, py.xy); all += side.z; colour += a.tint * side.z; open += a.occlusion * side.z; photoTilt.xy += a.tilt * side.z; }
          photoTilt *= ${f(depth)} * photoOn / all;
          photoOpen = mix(1.0, open / all, photoOn);
          diffuseColor.rgb *= mix(vec3(1.0), colour / all, ${f(tint)} * photoOn);
        }
      }`)
    .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= photoOpen;');
}
