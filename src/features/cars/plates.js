import * as THREE from 'three';

// Number plates, drawn by the vehicle shader on a plain white box: three letters and three digits, others on every car, worked out
// from its random number `looks`. One letter is always an I, Q or V. Real Swedish plates never have those: no real car is meant.
const SIGNS = '0123456789ABCDEFGHJKLMNOPRSTUWXYZIQV', CELL = 48, TALL = 64;
let signs;

/** All signs side by side, dark on white in red. */
export function plateSigns() {
  if (signs) return signs;
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  canvas.width = CELL * SIGNS.length; canvas.height = TALL;
  g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, TALL);
  g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = 'bold 74px Arial, "Liberation Sans", Helvetica, sans-serif';
  g.lineWidth = 2;
  [...SIGNS].forEach((c, i) => { g.save(); g.translate((i + 0.5) * CELL, 59); g.scale(Math.min(0.78, 40 / g.measureText(c).width), 1); g.fillText(c, 0, 0); g.strokeText(c, 0, 0); g.restore(); });
  signs = new THREE.CanvasTexture(canvas);
  signs.anisotropy = 4;
  return signs;
}

// A plate is a box whose `hub` says: x 1 = with the blue field, 2 = also yellow, as on a taxi, y its height, z 1 = in front, -1 = behind.
export const PLATE_VERTEX_PARS = 'varying vec3 vPlate;\nflat varying float vNumber;';
export const PLATE_VERTEX = `
  vPlate = P == P_FIXED && hub.y > 0.0 ? vec3(position.x * hub.z, position.y - hub.y, hub.x) : vec3(9.0); // from its middle, in metres
  vNumber = looks;`;

export const PLATE_PARS = `
uniform sampler2D uSigns;
varying vec3 vPlate; flat varying float vNumber;
float drawn(float n) { return fract(sin(vNumber * 91.7 + n * 12.9898) * 43758.5453); }
vec3 numberPlate(vec2 dx, vec2 dy) {
  const vec2 cell = vec2(0.058, 0.0773);
  vec2 p = vPlate.xy, e = abs(dx) + abs(dy) + 0.0005;
  vec3 c = vPlate.z > 1.5 ? vec3(0.86, 0.52, 0.01) : vec3(0.8, 0.8, 0.77);
  bool digits = p.x > 0.0;
  float x = (p.x - (digits ? 0.022 : -0.2)) / cell.x, k = floor(x), y = p.y / cell.y + 0.5;
  if (k >= 0.0 && k < 3.0 && y > 0.0 && y < 1.0) {
    float n = k + (digits ? 3.0 : 0.0), sign = digits ? floor(drawn(n) * 10.0) : k == floor(drawn(7.0) * 3.0) ? 33.0 + floor(drawn(8.0) * 3.0) : 10.0 + floor(drawn(n) * 23.0);
    vec2 size = vec2(1.0 / (cell.x * ${SIGNS.length}.0), 1.0 / cell.y);
    c = mix(vec3(0.012), c, textureGrad(uSigns, vec2((sign + x - k) / ${SIGNS.length}.0, y), dx * size, dy * size).r);
  }
  c = mix(c, vec3(0.005, 0.045, 0.3), min(vPlate.z, 1.0) * smoothstep(-0.219 + e.x, -0.219 - e.x, p.x)); // the blue field at the left
  vec2 edge = smoothstep(vec2(0.2535, 0.0515) - e, vec2(0.2535, 0.0515) + e, abs(p)); // the holder
  return mix(c, vec3(0.012), max(edge.x, edge.y));
}`;
export const PLATE_COLOUR = `
  { vec2 dx = dFdx(vPlate.xy), dy = dFdy(vPlate.xy); if (vPlate.x < 1.0) diffuseColor.rgb = numberPlate(dx, dy); }`;
