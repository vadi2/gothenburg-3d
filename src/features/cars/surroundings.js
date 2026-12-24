import * as THREE from 'three';

// What lacquer and glass mirror in Standard, seen from below as in a fisheye picture: the zenith in the middle, the horizon at
// 0.8 of the edge. Red: sky (or a house), green: how light the house is, with rows of dark windows, blue: cloud. The mipmaps calm it far away.
let around;
export function surroundings() {
  if (around) return around;
  const n = 384, houses = 26, data = new Uint8Array(n * n * 4), { smoothstep, lerp } = THREE.MathUtils;
  const random = (k) => { const v = Math.sin(k) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < n * n; i++) {
    const x = ((i % n + 0.5) / n - 0.5) / 0.4, z = ((Math.floor(i / n) + 0.5) / n - 0.5) / 0.4, r2 = x * x + z * z;
    if (r2 > 1.5) continue; // the corners are never looked up
    const up = (1 - r2) / (1 + r2), k = 2 / (1 + r2) / (Math.max(up, 0) + 0.35), u = x * k, v = z * k;
    const at = (Math.atan2(z, x) / (2 * Math.PI) + 0.5) * houses, a = Math.floor(at) % houses, b = (a + 1) % houses, t = smoothstep(at % 1, 0.7, 1);
    const top = 0.14 + 0.34 * lerp(random(a * 12.9898), random(b * 12.9898), t), tone = lerp(random(a * 78.233), random(b * 78.233), t);
    // Four windows to a house on every floor, the ground floor nearly all glass.
    const floor = up / 0.075, wide = Math.abs(((at % 1) * 4) % 1 - 0.5), high = Math.abs((floor % 1) - 0.5);
    const window = up > 0 && up < top - 0.04 ? (1 - smoothstep(wide, floor < 1 ? 0.34 : 0.2, floor < 1 ? 0.46 : 0.32)) * (1 - smoothstep(high, 0.24, 0.38)) : 0;
    data[i * 4] = 255 * smoothstep(up, top - 0.03, top + 0.03);
    data[i * 4 + 1] = 255 * (0.3 + 0.6 * tone) * (1 - 0.6 * window);
    data[i * 4 + 2] = 255 * smoothstep(Math.sin(u * 3.1 + 1.7 * Math.sin(v * 2.3)) * Math.sin(v * 3.7 + u), -0.5, 0.7);
  }
  around = new THREE.DataTexture(data, n, n);
  around.magFilter = THREE.LinearFilter; around.minFilter = THREE.LinearMipmapLinearFilter; around.generateMipmaps = true; around.needsUpdate = true;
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

/** The street below the houses: other cars and their shade just under the horizon, then the lighter road close by. 0..1 */
export const STREET_BELOW = `
float streetBelow(float up) { return mix(0.3, 1.0, smoothstep(0.07, 0.3, -up)); }
vec3 houseRow(sampler2D map, vec3 to) { return texture2D(map, 0.5 + 0.4 * to.xz / (1.0 + max(to.y, -0.1)), 0.5).rgb; }`;
