// The one material of all buildings: Lambert, with the facade drawn by facade-shader.js.
import { FACADE_PARS } from './facade-shader.js';
import { STEPS } from './styles.js';

// Photographed walls (core/materials.js). `kind` in facade() below is the place in this list.
export const WALL_PHOTOS = ['brick-red', 'brick-yellow', 'plaster-smooth', 'plaster-rough', 'wood-panel', 'granite-blocks', 'concrete', 'granite-slabs', 'roof-tiles', 'paint-peeling', 'brick-bare', 'sheet-metal'];

export function facadeMaterial(THREE, night, sky, cinematic, photo, across) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.defines = { ROOMS_FROM: cinematic ? '-1.0' : '0.0' };
  if (sky) mat.defines.SKY_IN_GLASS = '';
  if (cinematic) mat.defines.CINEMATIC = '';
  mat.onBeforeCompile = (s) => {
    if (sky) { s.uniforms.uSky = { value: sky }; s.uniforms.uAcross = across; }
    Object.assign(s.uniforms, photo.uniforms);
    s.uniforms.uNight = night; // 0 by day, 1 when the lamps are on: windows light up one by one in between
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aWall; attribute vec4 aFac;
varying vec4 vWall; flat varying vec4 vFac;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvWall = vec4(aWall.xy, abs(aWall.zw)) * 0.02; vFac = aFac; vFac.w += 256.0 * step(aWall.z, -0.5) + 512.0 * step(aWall.w, -0.5);
#ifdef USE_INSTANCING
if (aFac.x < 0.5 && aFac.z > ${STEPS - 0.5}) { // steps: true metres along them, and one of the six slabs in the photo
  if (abs(normal.x) < 0.5) vWall.x *= length(instanceMatrix[0].xyz);
  vWall.xy += vec2(0.32 * aFac.y, 0.0) + floor(fract(instanceMatrix[3].xz * 0.37) * vec2(2.0, 3.0)) * vec2(0.9, 0.6);
}
#endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>\n${photo.glsl}${FACADE_PARS}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = facade(diffuseColor.rgb, normalize(vViewPosition), normalize(vNormal));')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
// Not on level tops: they have no direction "up the wall", and the zero would come out as black and white specks.
if (fTilt != vec2(0.0) && abs(dot(viewMatrix[1].xyz, normal)) < 0.999) { vec3 right = normalize(cross(viewMatrix[1].xyz, normal)); normal = photoBend(normal, right, cross(normal, right), fTilt); }
normal = normalize(normal + fRound);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= fNook;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fGlow;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
// The sun itself in a pane. The light on the wall, divided by its colour, says whether the pane is in the shade.
if (fGlint > 0.0) totalEmissiveRadiance += fGlint * reflectedLight.directDiffuse / max(diffuseColor.rgb, 0.004);
reflectedLight.directDiffuse *= fSun;`);
  };
  mat.customProgramCacheKey = () => 'gothenburg-facade';
  return mat;
}
