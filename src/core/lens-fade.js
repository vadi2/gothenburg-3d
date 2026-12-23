// Clears the lens: what comes right in front of the camera dissolves instead of filling the picture.
// Put it first in a lit material's fragment shader, for people and vehicles that pass between camera and rider.
// Dithered, so it needs no transparency and no sorting. The shadow stays.
export const LENS_FADE = `
  if (length(vViewPosition) < 2.5 &&
    fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) > smoothstep(1.9, 2.5, length(vViewPosition))) discard;`;

/**
 * For things that stand still beside the way: lamps, signs, masts. They dissolve once they are nearer to the camera
 * than the rider is, instead of cutting the picture in two. Works with any material, and keeps what it already does.
 * gone, whole: metres in front of the camera.
 */
export function clearLens(material, gone = 3.2, whole = 4.2) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material);
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      if (gl_FragCoord.w > ${(1 / whole).toFixed(4)} && // 1 / distance along the view
        fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) > smoothstep(${gone.toFixed(1)}, ${whole.toFixed(1)}, 1.0 / gl_FragCoord.w)) discard;
      #include <color_fragment>`);
  };
  material.customProgramCacheKey = () => `${key}|lens ${gone} ${whole}`;
  return material;
}

/**
 * Dissolves an opaque material as a whole: `amount.value` 1 shows all of it, 0 nothing. For things that are switched
 * on and off with the height of the camera, so that they do not appear all over the city in a single frame.
 */
export function dissolve(material, amount) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material);
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.uniforms.uShown = amount;
    shader.fragmentShader = 'uniform float uShown;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      if (uShown < 1.0 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) >= uShown) discard;
      #include <color_fragment>`);
  };
  material.customProgramCacheKey = () => `${key}|dissolve`;
  return material;
}
