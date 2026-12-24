// The patterns of the playground at the World Culture Museum, drawn in the shader so that their edges stay clean from close by: fields of
// coloured rubber, slats, a maze of rounded lines, the slide's yellow scales, welded mesh. aLook = which (LOOK in world-play.js), and where on it.
import { FLOOR } from './world-play.js';

const outline = FLOOR.map(([s, d], i) => { const [e, f] = FLOOR[(i + 1) % FLOOR.length], l = Math.hypot(e - s, f - d); return `cut = max(cut, dot(at - vec2(${s.toFixed(2)}, ${d.toFixed(2)}), vec2(${((f - d) / l).toFixed(4)}, ${(-(e - s) / l).toFixed(4)})));`; }).join('\n    ');

export function worldLook(material) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLook; varying vec3 vLook;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLook = aLook;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vLook;
float wpHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wpOval(vec2 p, vec2 at, vec2 r) { return (length((p - at) / r) - 1.0) * min(r.x, r.y); }
float wpJoin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float wpIn(float d, float px) { return 1.0 - smoothstep(-px, px, d); }
vec3 wpLook(vec3 plain) {
  vec2 at = vLook.yz;
  vec2 across = fwidth(at);
  float px = max(max(across.x, across.y) * 0.7, 0.0005);
  if (vLook.x < 0.5) return plain;
  if (vLook.x < 1.5) {
    float cut = -100.0;
    ${outline}
    if (cut > 0.0) discard;
    float violet = wpJoin(wpOval(at, vec2(18.0, 11.0), vec2(10.6, 8.4)), wpOval(at, vec2(26.0, 18.6), vec2(8.0, 5.0)), 2.5);
    float pink = wpJoin(wpOval(at, vec2(16.8, 10.7), vec2(7.0, 5.6)), wpOval(at, vec2(24.2, 15.6), vec2(5.6, 3.4)), 2.2);
    float blue = wpOval(at, vec2(23.6, 8.4), vec2(4.6, 3.0));
    vec3 c = mix(vec3(0.004, 0.17, 0.60), vec3(0.32, 0.055, 0.52), wpIn(violet, px));
    c = mix(c, vec3(0.80, 0.045, 0.25), wpIn(pink, px));
    c = mix(c, vec3(0.004, 0.15, 0.55), wpIn(blue, px));
    float near = 1.0 - smoothstep(0.004, 0.02, px); // crumbs of rubber, about 3 mm
    c *= 1.0 + near * (wpHash(floor(at * 300.0)) - 0.5) * 0.36;
    return c * (0.95 + 0.05 * sin(at.x * 1.3 + sin(at.y * 0.9)));
  }
  if (vLook.x < 2.5) { // slats of 5 cm with 1.6 cm between them; red above a wavy line on the wall
    float every = 0.066, u = at.x / every, w = fwidth(u), f = abs(fract(u) - 0.5), gap = smoothstep(0.38 - w, 0.38 + w, f);
    gap = mix(gap, 0.24, smoothstep(0.35, 0.9, w));
    float up = vLook.z > 50.0 ? vLook.z - 100.0 : 0.0, line = 2.2 + 0.55 * sin(vWpFlat * 0.85) + 0.3 * sin(vWpFlat * 1.9 + 1.0);
    vec3 c = mix(plain, vec3(0.56, 0.018, 0.012), step(line, up));
    c *= 0.93 + 0.12 * wpHash(vec2(floor(u), 3.0)) * (1.0 - smoothstep(0.35, 0.9, w));
    return mix(c, c * 0.13, gap);
  }
  if (vLook.x < 3.5) { // rounded lines, dark red on white
    vec2 q = at / 0.105, cell = floor(q), f = fract(q);
    if (wpHash(cell) > 0.5) f.x = 1.0 - f.x;
    float d = min(abs(length(f) - 0.5), abs(length(f - 1.0) - 0.5)), w = max(fwidth(q.x), fwidth(q.y));
    float ink = mix(1.0 - smoothstep(0.23 - w, 0.23 + w, d), 0.5, smoothstep(0.4, 1.0, w));
    return mix(vec3(0.74, 0.69, 0.62), vec3(0.17, 0.012, 0.014), ink);
  }
  if (vLook.x < 4.5) { // yellow scales on red
    vec2 q = at / vec2(0.36, 0.2892), cell = floor(q), f = fract(q); // ten round the tube, so that they meet at its seam
    float a = 8.0, b = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 o = vec2(i, j), id = cell + o; id.y = mod(id.y, 10.0);
      float d = length(o + 0.18 + 0.64 * vec2(wpHash(id), wpHash(id + 17.3)) - f);
      if (d < a) { b = a; a = d; } else b = min(b, d);
    }
    float w = max(fwidth(q.x), 0.01);
    return mix(vec3(0.52, 0.02, 0.012), vec3(0.80, 0.36, 0.01), smoothstep(0.2 - w, 0.2 + w, b - a));
  }
  vec2 q = vec2(at.x + at.y, at.x - at.y) / 0.07, f = abs(fract(q) - 0.5); // mesh
  float w = max(fwidth(q.x), fwidth(q.y));
  if (w < 0.5 ? min(f.x, f.y) > 0.05 + 0.4 * w : fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) > 0.22) discard;
  return plain;
}`).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = wpLook(diffuseColor.rgb);');
    // where along the wall, for the line between orange and red
    shader.vertexShader = shader.vertexShader.replace('varying vec3 vLook;', 'varying vec3 vLook; varying float vWpFlat;').replace('vLook = aLook;', 'vLook = aLook; vWpFlat = position.z;');
    shader.fragmentShader = shader.fragmentShader.replace('varying vec3 vLook;', 'varying vec3 vLook; varying float vWpFlat;');
  };
  const key = material.customProgramCacheKey.call(material);
  material.customProgramCacheKey = () => `${key}|world-play`;
  return material;
}
