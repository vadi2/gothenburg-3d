import * as THREE from 'three';

// What lacquer and glass mirror, seen from below as in a fisheye picture: the zenith in the middle, the horizon at 0.64 of the
// edge, the road outside that. Colour: houses, trees, parked cars and road, half = average; in the sky how much cloud. Alpha:
// 1 = sky, 0.5 = anything else. The mipmaps calm it far away. A photographed street (pipeline/build_street_mirror.py) takes the
// place of this plain row of blocks before the loading screen goes.
let around;
export function surroundings(later) {
  if (!around) {
    const n = 128, blocks = 26, data = new Uint8Array(n * n * 4), { smoothstep } = THREE.MathUtils;
    const random = (k) => { const v = Math.sin(k) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < n * n; i++) {
      const x = ((i % n + 0.5) / n - 0.5) / 0.32, z = ((Math.floor(i / n) + 0.5) / n - 0.5) / 0.32, r2 = x * x + z * z, up = (1 - r2) / (1 + r2);
      const k = Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * blocks), sky = smoothstep(up, 0.14 + 0.34 * random(k * 12.9898), 0.2 + 0.34 * random(k * 12.9898));
      data.fill(255 * (up < 0 ? 0.7 : 0.6 + 0.2 * random(k * 78.233) * (1 - sky)), i * 4, i * 4 + 3); // as sRGB
      data[i * 4 + 3] = 128 + 127 * sky;
    }
    const plain = new THREE.DataTexture(data, n, n);
    plain.colorSpace = THREE.SRGBColorSpace;
    plain.magFilter = THREE.LinearFilter; plain.minFilter = THREE.LinearMipmapLinearFilter; plain.generateMipmaps = true; plain.needsUpdate = true;
    around = { value: plain };
  }
  later?.('street in the paint', async ({ texture }) => {
    const photo = await texture('sky/street.webp', { srgb: true, anisotropy: 1 }), { value } = around;
    around.value = photo; value.dispose();
  }, { standard: true, first: true });
  return around;
}

/**
 * Windows from ten metres off are one dark sheet without an interior behind it. This follows the look through such a pane to
 * where it leaves the cabin again: 1 = out through another window, 0 = a door, a seat or the roof lining is in the way.
 * p: where it goes in and d: its direction, both as the car sees them. car: seat (forward), eyes (height), foot of the windows
 * (height; negative = a wall behind the seats). The seats are those of interior() in traffic/models.js.
 */
export const THROUGH_WINDOW = `
varying vec3 vInside, vInto, vCabin;
float rounded(vec2 p, vec2 size, float r) { p = abs(p) - size + r; return length(max(p, 0.0)) + min(max(p.x, p.y), 0.0) - r; }
float throughWindow(vec3 p, vec3 d, vec3 car, float soft) {
  float e = max(soft, 0.012), eyes = car.y, seat = car.x - 0.3;
  d = mix(d, vec3(1e-4), vec3(lessThan(abs(d), vec3(1e-4))));
  float side = ((d.x > 0.0 ? 0.72 : -0.72) - p.x) / d.x, end = ((d.z > 0.0 ? car.x + 1.0 : car.z < 0.0 ? seat : car.x - 1.75) - p.z) / d.z;
  float far = max(min(side, end), 0.0);
  vec3 q = p + d * far;
  float open = smoothstep(-e, e, q.y - abs(car.z) - 0.03) * smoothstep(-e, e, eyes + 0.2 - q.y);
  if (side < end) open *= smoothstep(-e, e, abs(q.z - seat) - 0.05); // the pillar between the doors
  else if (car.z < 0.0 && d.z < 0.0) return 0.0;
  for (int row = 0; row < 2; row++) {
    float z = seat - 0.86 * float(row), back = eyes - 0.1, head = row == 0 ? eyes + 0.085 : back;
    // The backrest and headrest as seen from ahead or behind ...
    float t = (z - p.z) / d.z;
    vec3 h = p + d * t;
    h.x = abs(h.x) - 0.37;
    float seen = rounded(h.xy - vec2(0.0, back - 0.4), vec2(row == 0 ? 0.24 : 0.4, 0.4), 0.09);
    if (row == 0) seen = min(seen, rounded(h.xy - vec2(0.0, eyes), vec2(0.13, 0.085), 0.06));
    if (t > 0.0 && t < far) open *= smoothstep(-e, e, seen);
    // ... and from the side.
    for (float s = -1.0; s < 2.0; s += 2.0) {
      t = (0.37 * s - p.x) / d.x; h = p + d * t;
      if (t > 0.0 && t < far) open *= 1.0 - smoothstep(-e, e, head - h.y) * smoothstep(-e, e, 0.075 - abs(h.z - z));
    }
  }
  return open;
}`;

/**
 * Looks up what lies in a direction (world, y up): houseRow sharply, houseRowWide blurred as in flakes of metal. That one takes the same
 * mipmap everywhere, a dozen texels across. Added to the usual one, which jumps from triangle to triangle, the blur left white shards on silver doors.
 * No sky below the horizon: on a sharp bend a pixel takes in half of the picture, and bright splinters would show in dark paint.
 */
export const HOUSE_ROW = `
uniform sampler2D uSurroundings;
vec2 inStreet(vec3 to) { return 0.5 + 0.32 * to.xz / max(length(to.xz), 1e-3) * sqrt((1.0 - max(to.y, -0.4)) / (1.0 + max(to.y, -0.4))); }
vec4 overHorizon(vec4 seen, float fade) { return vec4(seen.rgb, saturate(seen.a * 2.0 - 1.0) * fade); }
vec4 houseRow(vec3 to) { return overHorizon(texture2D(uSurroundings, inStreet(to)), smoothstep(-0.08, 0.02, to.y)); }
vec4 houseRowWide(vec3 to) { return overHorizon(textureLod(uSurroundings, inStreet(to), 6.0), smoothstep(-0.48, 0.02, to.y)); }`;
