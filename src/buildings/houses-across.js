import * as THREE from 'three';

let across = null; // one for the houses, the shops and the landmarks

/**
 * The street fronts that window panes mirror: three photographed houses side by side, see pipeline/build_houses_across.py.
 * Their walls are 0.4 of white on average; alpha 1 = house, 0.5 = sky. Below them six pictures
 * of what stands on window sills (384 rows, pipeline/build_sill_things.mjs) and four rooms (768, pipeline/build_rooms.py), 1584 rows in all.
 * Until the photo is in, plain walls 8 to 12 m high, bare sills and rooms.
 */
export function housesAcross(later) {
  if (across) return across;
  const n = 264, rooms = 128, sills = 192, data = new Uint8Array(n * 4), wall = [170, 160, 142];
  for (let i = 0; i < n; i++) data.set([...wall, i < rooms ? 255 : i < sills ? 0 : i < sills + 60 ? 255 : 128], i * 4); // as sRGB
  const plain = new THREE.DataTexture(data, 1, n);
  across = { value: plain };
  plain.colorSpace = THREE.SRGBColorSpace; plain.magFilter = plain.minFilter = THREE.LinearFilter; plain.needsUpdate = true;
  later?.('houses in the panes', async ({ texture }) => {
    across.value = await texture('sky/houses.webp', { srgb: true, anisotropy: 1 });
    plain.dispose();
  }, { standard: true, first: true });
  return across;
}

// GLSL that ACROSS needs, and most of facade-shader.js.
export const BASICS = /* glsl */ `float fHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float fNoise(vec2 p) {
  vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
  // fHash() of the four corners in one go, with the shared part worked out once: two thirds of the steps, the same numbers.
  vec4 q = fract(vec4(i, i + 1.0) * vec4(0.1031, 0.1030, 0.1031, 0.1030)), x = q.xzxz, y = q.yyww, s = x + y, d = 2.0 * x * y + 33.33 * s;
  vec4 c = fract((s + 2.0 * d) * (x + d));
  vec2 row = mix(c.xz, c.yw, f.x);
  return mix(row.x, row.y, f.y);
}
float fCov(float d, float px) { return clamp(0.5 - d / px, 0.0, 1.0); }
`;

// GLSL, for a shader with `uniform sampler2D uAcross` and BASICS.
export const ACROSS = /* glsl */ `// The houses across the street, as a pane sees them: 17 m away, photographed fronts of 19 m (houses-across.js) in any order,
// some the other way round, each with its own height and paint. a: 1 = house, 0 = the sky above it. px: metres to a pixel.
vec4 fAcross(vec2 hit, float seed, float px) {
  float at = hit.x / 19.0, k = floor(at), own = fHash(vec2(k, seed * 71.0)), x = at - k, lod = max(log2(px * 27.0), 0.0), edge = 0.5 * exp2(min(lod, 6.0)) / 512.0;
  if (fract(own * 7.0) < 0.5) x = 1.0 - x;
  float y = hit.y / (9.5 + 5.5 * fract(own * 13.0));
  vec4 c = textureLod(uAcross, vec2((floor(own * 2.999) + clamp(x, edge, 1.0 - edge)) / 3.0, mix(1152.0 / 1584.0 + edge, 1.0, clamp(y, 0.0, 1.0))), lod);
  vec3 paint = mix(vec3(1.08, 1.0, 0.84), vec3(1.0, 0.94, 0.92), fract(own * 29.0)) * (0.8 + 0.4 * fract(own * 41.0));
  return vec4(c.rgb * paint, max(clamp(c.a * 2.0 - 1.0, 0.0, 1.0) * step(y, 1.0), step(hit.y, 0.0)));
}

// The street in front of them: pavement, asphalt, and cars parked on the far side. from: on the pane, high its height above the street.
vec3 fStreet(vec3 front, vec2 from, vec2 hit, float high, float seed, float px) {
  float down = hit.y - from.y;                                    // how far the line of sight falls on its way across
  if (hit.y < 0.0) {
    float out_ = 17.0 * high / max(-down, 0.01), along = mix(from.x, hit.x, out_ / 17.0), soft = px * 17.0 / max(high, 0.3) + 0.03;
    float road = smoothstep(2.6 - soft, 2.6 + soft, out_) * (1.0 - smoothstep(14.4 - soft, 14.4 + soft, out_)), kerb = (1.0 - smoothstep(0.1, 0.1 + soft, abs(out_ - 2.5))) + (1.0 - smoothstep(0.1, 0.1 + soft, abs(out_ - 14.5)));
    float worn = fNoise(vec2(along * 0.5, out_ * 1.3) + seed * 40.0);
    front = mix(vec3(0.2, 0.195, 0.185), vec3(0.12, 0.122, 0.126), road) * (0.8 + 0.4 * worn) + 0.09 * min(kerb, 1.0);
  }
  vec2 p = mix(from, hit, 12.4 / 17.0); p.y += high - from.y;     // where it passes the sides of the cars
  if (p.y < 1.6) {
    float slot = p.x / 5.7 + seed * 9.0, own = fHash(vec2(floor(slot), seed * 53.0 + 2.0)), x = (fract(slot) - 0.5) * 5.7;
    if (own < 0.62) {
      px += 0.02; x *= fract(own * 57.0) < 0.5 ? 1.0 : -1.0;
      float tall = 1.42 + 0.14 * fract(own * 23.0), pick = fract(own * 131.0), up = p.y / tall;
      vec3 paint = pick < 0.3 ? vec3(0.03, 0.032, 0.036) : pick < 0.55 ? vec3(0.2, 0.21, 0.22) : pick < 0.75 ? vec3(0.34) : pick < 0.87 ? vec3(0.17, 0.025, 0.02) : vec3(0.03, 0.06, 0.13);
      float bonnet = max(abs(x) - 2.15 + 0.5 * max(up - 0.45, 0.0), max(p.y - tall * (0.62 - 0.03 * x), 0.24 - p.y));
      float cabin = max(max(x - 1.05 + 1.5 * (p.y - 0.8), -x - 1.95 + 0.7 * (p.y - 0.8)), max(p.y - tall + 0.03 * x * x, 0.7 - p.y));
      float panes = max(max(x - 0.92 + 1.5 * (p.y - 0.8), -x - 1.75 + 0.7 * (p.y - 0.8)), max(p.y - tall + 0.12, 0.9 - p.y));
      float wheel = length(vec2(abs(x + 0.05) - 1.32, p.y - 0.32));
      front *= 1.0 - 0.6 * (1.0 - smoothstep(0.05, 0.35, p.y)) * smoothstep(-0.12, 0.0, p.y) * fCov(abs(x) - 2.1, 0.3);  // the shade under it
      vec3 car = paint * (0.55 + 0.75 * smoothstep(0.3, 1.0, up)) + 0.06 * smoothstep(0.5, 0.62, up);
      car = mix(car, vec3(0.035, 0.04, 0.045) + 0.1 * smoothstep(0.9, tall, p.y), fCov(panes, px) * (1.0 - fCov(abs(x + 0.35) - 0.04, px)));
      front = mix(front, car, max(fCov(bonnet, px), fCov(cabin, px)));
      front = mix(front, mix(vec3(0.015), vec3(0.2), fCov(wheel - 0.2, px)), fCov(wheel - 0.32, px));
    }
  }
  return front;
}
`;
