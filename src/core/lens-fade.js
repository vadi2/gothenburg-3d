// Clears the lens: what comes right in front of the camera dissolves instead of filling the picture.
// Put it first in a lit material's fragment shader, for people and vehicles that pass between camera and rider.
// Dithered, so it needs no transparency and no sorting. The shadow stays.
export const LENS_FADE = `
  if (length(vViewPosition) < 2.5 &&
    fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) > smoothstep(1.9, 2.5, length(vViewPosition))) discard;`;
