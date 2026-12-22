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
    const grain = { value: texture(THREE, 256, drawGrain) }, setts = { value: texture(THREE, 512, drawSetts) };
    const rain = ctx.sky?.uniforms.rain ?? { value: 0 };

    const surface = (name, glsl, tweak) => {
      const mesh = scene.getObjectByName(name);
      if (!mesh?.isMesh) return;
      const mat = mesh.material.clone();
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { grain, setts, wet: rain });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGround;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * vec4(position, 1.0)).xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec2 vGround; uniform sampler2D grain, setts; uniform float wet;`)
          .replace('#include <color_fragment>', `#include <color_fragment>\n{ ${glsl} }`);
      };
      mat.customProgramCacheKey = () => `street-surface-${name}`;
      tweak?.(mat);
      mesh.material = mat;
    };

    // Fine grain up close, and patches some 10 m wide where the surface is older or newer.
    const ASPHALT = `
      float fine = texture2D(grain, vGround * 0.45).r, patchy = texture2D(grain, vGround * 0.021).g;
      vec3 a = diffuseColor.rgb * vec3(1.85, 1.68, 1.42) * (0.62 + 0.76 * fine) * (0.72 + 0.56 * patchy);`;
    const PAVED = `
      float s = texture2D(setts, vGround * 0.4167).r, tone = texture2D(grain, vGround * 0.03).g;
      vec3 b = diffuseColor.rgb * (0.45 + 0.75 * s) * (0.8 + 0.4 * tone);`;
    surface('roads', `${ASPHALT} diffuseColor.rgb = a * (1.0 - 0.45 * wet);`);
    surface('paths', `
      // roads.js paints plazas and pedestrian streets a little lighter than footpaths.
      float plaza = step(0.44, vColor.r);
      ${PAVED}
      float fine = texture2D(grain, vGround * 0.6).r;
      vec3 a = diffuseColor.rgb * (0.7 + 0.6 * fine) * (0.8 + 0.4 * tone);
      diffuseColor.rgb = mix(a, b, plaza) * (1.0 - 0.35 * wet);`);
    surface('landuse', `
      // Squares only: greyish, unlike lawns (green), playgrounds (little blue) and bunkers (brighter).
      if (vColor.b > 0.25 && vColor.r < 0.6) { ${PAVED} diffuseColor.rgb = b * (1.0 - 0.35 * wet); }`);
    // Rail heads are polished by the wheels.
    surface('rails', 'diffuseColor.rgb = vec3(0.2, 0.19, 0.18);');
  },
};

function texture(THREE, size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'), img = g.createImageData(size, size);
  draw(img.data, size, rng(7));
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Red: stones in the asphalt. Green: soft blotches, tiling. Both average 0.5. */
function drawGrain(d, n, rand) {
  const cells = 8, soft = Array.from({ length: cells * cells }, rand), at = (x, y) => soft[(y % cells) * cells + (x % cells)];
  const s = (t) => t * t * (3 - 2 * t);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) {
    const u = (x / n) * cells, v = (y / n) * cells, x0 = Math.floor(u), y0 = Math.floor(v), fx = s(u - x0), fy = s(v - y0);
    const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx, low = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
    d[i] = 255 * (0.25 + 0.5 * rand());
    d[i + 1] = 255 * (top * (1 - fy) + low * fy);
    d[i + 3] = 255;
  }
}

/** Red: 10 cm granite setts in staggered rows, 24 x 24 per tile of 2.4 m. */
function drawSetts(d, n, rand) {
  const rows = 24, size = n / rows;
  const tone = Array.from({ length: rows * rows }, () => 0.62 + 0.38 * rand()), shift = Array.from({ length: rows }, rand);
  for (let y = 0, i = 0; y < n; y++) {
    const r = Math.floor(y / size), fy = y / size - r;
    for (let x = 0; x < n; x++, i += 4) {
      const u = x / size + shift[r], c = Math.floor(u), fx = u - c;
      const edge = Math.min(fx, 1 - fx, fy, 1 - fy); // 0 in the joint
      d[i] = 255 * (edge < 0.07 ? 0.3 : tone[r * rows + (c % rows)] * (edge < 0.16 ? 0.88 : 1));
      d[i + 3] = 255;
    }
  }
}
