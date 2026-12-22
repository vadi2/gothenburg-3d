// What streets, paths and squares are made of: worn asphalt, gravelly paths, granite setts on plazas.
//
// The meshes of roads.js and landuse.js have no texture coordinates, so the pattern is laid out in world
// metres by a small addition to their material. Overlapping pieces of street therefore match exactly.
import { rng } from '../core/geo.js';

export default {
  name: 'street-surfaces',
  order: 36, // after terrain-drape.js, which replaces the geometry
  init(ctx) {
    const { THREE, scene } = ctx;
    const pattern = { value: patternTexture(THREE) };
    const rain = ctx.sky?.uniforms.rain ?? { value: 0 };

    const surface = (name, glsl, tweak) => {
      const mesh = scene.getObjectByName(name);
      if (!mesh?.isMesh) return;
      const old = mesh.material, mat = old.clone();
      mat.userData.maps = [pattern.value];
      mat.onBeforeCompile = (sh, renderer) => {
        old.onBeforeCompile(sh, renderer); // the parks already have grass and rock from terrain.js
        Object.assign(sh.uniforms, { pattern, wet: rain });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vStreet;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStreet = (modelMatrix * vec4(position, 1.0)).xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec2 vStreet; uniform sampler2D pattern; uniform float wet;`)
          .replace('#include <color_fragment>', `#include <color_fragment>\n{ ${glsl} }`);
      };
      mat.customProgramCacheKey = () => `street-surface-${name}-${old.customProgramCacheKey()}`;
      tweak?.(mat);
      mesh.material = mat;
    };

    // Two lookups per pixel: the detail, and blotches some metres wide where the surface is older or
    // newer. The blotches are smooth, so they need no mipmaps, which makes the second lookup cheap.
    const LOOK = `vec3 detail = texture2D(pattern, vStreet * 0.4167).rgb;
      float tone = textureLod(pattern, vStreet * 0.025, 0.0).g;`;
    surface('roads', `${LOOK}
      diffuseColor.rgb *= vec3(1.85, 1.68, 1.42) * (0.62 + 0.76 * detail.r) * (0.72 + 0.56 * tone) * (1.0 - 0.45 * wet);`);
    // roads.js paints plazas and pedestrian streets a little lighter than footpaths.
    surface('paths', `${LOOK}
      float look = vColor.r > 0.44 ? 0.45 + 0.75 * detail.b : 0.7 + 0.6 * detail.r;
      diffuseColor.rgb *= look * (0.8 + 0.4 * tone) * (1.0 - 0.35 * wet);`);
    // Squares only: greyish, unlike lawns (green), playgrounds (little blue) and bunkers (brighter).
    surface('landuse', `if (vColor.b > 0.25 && vColor.r < 0.6) { ${LOOK}
      diffuseColor.rgb *= (0.45 + 0.75 * detail.b) * (0.8 + 0.4 * tone) * (1.0 - 0.35 * wet); }`);
    // Rail heads are polished by the wheels.
    surface('rails', 'diffuseColor.rgb = vec3(0.2, 0.19, 0.18);');
  },
};

/** Red: stones in the asphalt. Green: soft blotches. Blue: 10 cm granite setts, 24 x 24 per 2.4 m. */
function patternTexture(THREE) {
  const n = 512, cells = 8, rows = 24, rand = rng(7);
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d'), img = g.createImageData(n, n), d = img.data;
  const soft = Array.from({ length: cells * cells }, rand), at = (x, y) => soft[(y % cells) * cells + (x % cells)];
  const ease = (t) => t * t * (3 - 2 * t);
  const tone = Array.from({ length: rows * rows }, () => 0.62 + 0.38 * rand()), shift = Array.from({ length: rows }, rand);
  for (let y = 0, i = 0; y < n; y++) {
    const v = (y / n) * cells, y0 = Math.floor(v), fy = ease(v - y0);
    const w = (y / n) * rows, row = Math.floor(w), ry = w - row;
    for (let x = 0; x < n; x++, i += 4) {
      d[i] = 255 * (0.25 + 0.5 * rand());
      const u = (x / n) * cells, x0 = Math.floor(u), fx = ease(u - x0);
      const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx, low = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
      d[i + 1] = 255 * (top * (1 - fy) + low * fy);
      const q = (x / n) * rows + shift[row], col = Math.floor(q), rx = q - col;
      const edge = Math.min(rx, 1 - rx, ry, 1 - ry); // 0 in the joint
      d[i + 2] = 255 * (edge < 0.07 ? 0.3 : tone[row * rows + (col % rows)] * (edge < 0.16 ? 0.88 : 1));
      d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 2;
  return t;
}
