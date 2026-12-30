// From exposed light to the screen: a little glare, shade lifted beside the sun, a little darkening to the corners, the tone curve of a photograph, grain and dither.
struct Film { inSize: vec2f, outSize: vec2f, shake: vec2f, dt: f32, count: f32, night: f32, frame: f32, bias: f32, sky: f32, skyWas: mat4x4f, skyInverse: mat4x4f, white: vec3f }
@group(0) @binding(0) var<uniform> F: Film;
@group(0) @binding(1) var picture: texture_2d<f32>;
@group(0) @binding(2) var glare: texture_2d<f32>;
@group(0) @binding(3) var smooth_: sampler;
@group(0) @binding(4) var surfaces: texture_3d<f32>; // lift.wgsl
struct Meter { now: f32, was: f32, average: f32, spare: f32, white: vec3f }
@group(0) @binding(5) var<storage, read> meter: Meter;
override encode: bool = true; // false if the screen's format does it

@vertex fn corner(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  return vec4f(f32((i << 1u) & 2u) * 2.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0.0, 1.0);
}

// AgX (Troy Sobotka), in the form of three.js' AgXToneMapping (MIT), which follows Filament and Blender: a soft shoulder that keeps hues.
fn contrast(x: vec3f) -> vec3f {
  let x2 = x * x; let x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
const TOE = 1.2;
fn agx(colour: vec3f, steep: f32, punch: f32) -> vec3f {
  let to2020 = mat3x3f(vec3f(0.6274, 0.0691, 0.0164), vec3f(0.3293, 0.9195, 0.0880), vec3f(0.0433, 0.0113, 0.8956));
  let from2020 = mat3x3f(vec3f(1.6605, -0.1246, -0.0182), vec3f(-0.5876, 1.1329, -0.1006), vec3f(-0.0728, -0.0083, 1.1187));
  let inset = mat3x3f(vec3f(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3f(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3f(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  let outset = mat3x3f(vec3f(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3f(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3f(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  var c = inset * (to2020 * colour);
  c = (log2(max(c, vec3f(1e-10))) + 12.47393) / (12.47393 + 4.026069);
  c -= 0.606; // steeper round middle grey: AgX alone is made for later grading and looks milky. Less so in the dark (TOE), or what lies in the shade ends in black
  let dark = max(-c, vec3f(0.0)); let toe = min(steep, TOE);
  c = clamp(0.606 + select(-(toe * dark + (steep - toe) * 0.08 * (1.0 - exp(-dark / 0.08))), c * steep, c > vec3f(0.0)), vec3f(0.0), vec3f(1.0));
  c = contrast(c);
  c = pow(max(c, vec3f(0.0)), vec3f(punch));
  let luma = dot(c, vec3f(0.2126, 0.7152, 0.0722));
  c = luma + (c - luma) * mix(1.04, 0.76, clamp((steep - 1.15) * 4.0, 0.0, 1.0)); // steeper is more colourful by itself: with this, grass, leaves and brick come out by day as they went in
  c = pow(max(outset * c, vec3f(0.0)), vec3f(2.2));
  return clamp(from2020 * c, vec3f(0.0), vec3f(1.0));
}

// By day the eye, and the camera of a phone, see into the shade while the sun stands beside it. So what belongs to a dark surface (lift.wgsl) is brightened, by up to one stop;
// the surface as a whole, so that what is on it keeps its contrast, but the darkest on it less: without real black a picture looks as through a veil. Night stays as it is.
fn lifted(c: vec3f, uv: vec2f) -> vec3f {
  let grid = vec3f(textureDimensions(surfaces));
  let high = clamp(log2(max(dot(c, vec3f(0.2126, 0.7152, 0.0722)), 1e-6) / 0.18) + 10.0, 0.0, grid.z - 1.0); // 10: LOWEST in lift.wgsl
  let s = textureSampleLevel(surfaces, smooth_, (vec3f(uv * (grid.xy - 1.0), high) + 0.5) / grid, 0.0).rg;
  let surface = (s.g + 1e-4 * high) / (s.r + 1e-4) - 10.0; // where the grid knows nothing (a thin bright wire): the pixel itself
  let up = clamp((-0.3 - surface) * 0.6, 0.0, 1.0) * (1.0 - F.night);
  return c * exp2(up * clamp(1.0 + 0.3 * (high - 10.0 - surface), 0.0, 1.0));
}

fn srgb(c: vec3f) -> vec3f { return select(1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308)); }
fn hash(p: vec3u) -> f32 {
  var h = (p.x * 1597334673u) ^ (p.y * 3812015801u) ^ (p.z * 2798796415u);
  h = h * 1103515245u + 12345u;
  h ^= h >> 16u;
  return f32(h & 0xffffffu) / 16777216.0;
}

@fragment fn shade(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let p = vec2i(pos.xy); let last = vec2i(F.outSize) - 1;
  let uv = pos.xy / F.outSize;
  var c = textureLoad(picture, p, 0).rgb;
  // Give back the crispness that gathering over time and from a smaller picture takes, without halos.
  let n = textureLoad(picture, clamp(p + vec2i(0, -1), vec2i(0), last), 0).rgb;
  let s = textureLoad(picture, clamp(p + vec2i(0, 1), vec2i(0), last), 0).rgb;
  let w = textureLoad(picture, clamp(p + vec2i(-1, 0), vec2i(0), last), 0).rgb;
  let e = textureLoad(picture, clamp(p + vec2i(1, 0), vec2i(0), last), 0).rgb;
  let lo = min(c, min(min(n, s), min(w, e))); let hi = max(c, max(max(n, s), max(w, e)));
  let amount = 0.12 + 0.25 * clamp(F.outSize.x / F.inSize.x - 1.0, 0.0, 1.0);
  c = clamp(c + (c * 4.0 - n - s - w - e) * amount / (1.0 + dot(hi, vec3f(0.33))), lo, hi);

  c = mix(c, textureSampleLevel(glare, smooth_, uv, 0.0).rgb, 0.04);
  c = lifted(c, uv);
  c *= F.white * meter.white;
  let d = (uv - 0.5) * vec2f(F.outSize.x / F.outSize.y, 1.0);
  c *= 1.0 - 0.16 * smoothstep(0.1, 1.1, dot(d, d));
  // In the dark the eye and the camera lose colour, and what little is left turns cool; lamplight stays warm, and pales only on dark walls.
  if (F.night > 0.0) {
    let L = dot(c, vec3f(0.2126, 0.7152, 0.0722));
    let warm = smoothstep(1.0, 1.6, c.r / max(c.b, 1e-5)) * smoothstep(0.8, 1.15, c.r / max(c.g, 1e-5)); // grass has little blue as well: not warm
    c = mix(c, L * vec3f(0.93, 0.99, 1.12), F.night * 0.45 * (1.0 - 0.7 * warm) * (1.0 - smoothstep(0.0, 0.15, L)));
  }
  c = agx(c, mix(1.4, 1.15, F.night), mix(1.1, 1.0, F.night)); // at night the print stays soft, or the dark goes black
  if (encode) { c = srgb(c); }
  let q = vec3u(vec2u(p), u32(F.frame));
  let grain = (hash(q) - 0.5) * (1.2 + 1.6 * F.night) / 255.0;
  let dither = (hash(q + 17u) + hash(q + 41u) - 1.0) / 255.0;
  return vec4f(c + grain * (1.0 - c) + dither, 1.0);
}
