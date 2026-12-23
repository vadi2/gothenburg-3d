// From light to picture: what an anamorphic lens and a strip of film do to it.
// Order of the passes: load -> down (x5) -> up (x4) -> narrow (x7) -> widen (x6) -> oval -> develop.
struct Film {
  res: vec2f, exposure: f32, seed: f32,
  bloom: f32, streak: f32, ghosts: f32, halation: f32,
  fringe: f32, soft: f32, grain: f32, vignette: f32,
  contrast: f32, saturation: f32, warmth: f32, fade: f32,
  balance: vec4f,   // white balance of the film stock, linear
};
@group(0) @binding(0) var<uniform> F: Film;
@group(0) @binding(1) var<storage, read> light: array<vec4f>;
@group(0) @binding(2) var a: texture_2d<f32>;
@group(0) @binding(3) var b: texture_2d<f32>;
@group(0) @binding(4) var dst: texture_storage_2d<rgba16float, write>;
@group(0) @binding(5) var lin: sampler;
@group(0) @binding(6) var glowT: texture_2d<f32>;
@group(0) @binding(7) var streakT: texture_2d<f32>;
@group(0) @binding(8) var ghostT: texture_2d<f32>;
@group(0) @binding(9) var<storage, read_write> picture: array<u32>;

fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn uvOf(id: vec2u) -> vec2f { return (vec2f(id) + 0.5) / vec2f(textureDimensions(dst)); }

@compute @workgroup_size(8, 8) fn load(@builtin(global_invocation_id) id: vec3u) {
  let r = vec2u(F.res); if (any(id.xy >= r)) { return; }
  let c = max(light[id.y * r.x + id.x].rgb, vec3f(0.0)) * F.exposure * F.balance.rgb;
  textureStore(dst, id.xy, vec4f(min(c, vec3f(2.0e4)), 1.0));
}
/// Halves the picture with a wide, soft kernel (Jimenez, 2014).
@compute @workgroup_size(8, 8) fn down(@builtin(global_invocation_id) id: vec3u) {
  let d = textureDimensions(dst); if (any(id.xy >= d)) { return; }
  let uv = uvOf(id.xy); let t = 1.0 / vec2f(textureDimensions(a)); var c = vec3f(0.0);
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) {
    c += textureSampleLevel(a, lin, uv + vec2f(f32(x), f32(y)) * 2.0 * t, 0.0).rgb * (0.125 * select(1.0, 0.5, x != 0) * select(1.0, 0.5, y != 0));
  } }
  for (var k = 0; k < 4; k++) { c += textureSampleLevel(a, lin, uv + (vec2f(f32(k & 1), f32(k >> 1)) * 2.0 - 1.0) * t, 0.0).rgb * 0.125; }
  textureStore(dst, id.xy, vec4f(c, 1.0));
}
/// Doubles b and mixes it with the sharper a.
@compute @workgroup_size(8, 8) fn up(@builtin(global_invocation_id) id: vec3u) {
  let d = textureDimensions(dst); if (any(id.xy >= d)) { return; }
  let uv = uvOf(id.xy); let t = 1.0 / vec2f(textureDimensions(b)); var c = vec3f(0.0);
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { c += textureSampleLevel(b, lin, uv + vec2f(f32(x), f32(y)) * t, 0.0).rgb * f32((2 - abs(x)) * (2 - abs(y))) / 16.0; } }
  textureStore(dst, id.xy, vec4f(mix(textureSampleLevel(a, lin, uv, 0.0).rgb, c, 0.62), 1.0));
}
/// Streaks: only what is much brighter than the film can hold, squeezed along the width again and again.
@compute @workgroup_size(8, 8) fn bright(@builtin(global_invocation_id) id: vec3u) {
  let d = textureDimensions(dst); if (any(id.xy >= d)) { return; }
  let uv = uvOf(id.xy); let c = textureSampleLevel(a, lin, uv, 0.0).rgb; let l = luma(c);
  let over = max(l - 6.0, 0.0); let k = over / (1.0 + over * 0.0012) / max(l, 1e-4); // very bright lights do not flood the picture
  textureStore(dst, id.xy, vec4f(c * k, 1.0));
}
@compute @workgroup_size(8, 8) fn narrow(@builtin(global_invocation_id) id: vec3u) {
  let d = textureDimensions(dst); if (any(id.xy >= d)) { return; }
  let uv = uvOf(id.xy); let t = 1.0 / f32(textureDimensions(a).x); var c = vec3f(0.0);
  var w = array(0.0625, 0.25, 0.375, 0.25, 0.0625);
  for (var x = 0; x < 5; x++) { c += textureSampleLevel(a, lin, uv + vec2f((f32(x) - 2.0) * t, 0.0), 0.0).rgb * w[x]; }
  textureStore(dst, id.xy, vec4f(c, 1.0));
}
@compute @workgroup_size(8, 8) fn widen(@builtin(global_invocation_id) id: vec3u) {
  let d = textureDimensions(dst); if (any(id.xy >= d)) { return; }
  let uv = uvOf(id.xy); let t = 1.0 / f32(textureDimensions(b).x);
  let c = textureSampleLevel(b, lin, uv - vec2f(t, 0.0), 0.0).rgb * 0.25 + textureSampleLevel(b, lin, uv, 0.0).rgb * 0.5 + textureSampleLevel(b, lin, uv + vec2f(t, 0.0), 0.0).rgb * 0.25;
  textureStore(dst, id.xy, vec4f(textureSampleLevel(a, lin, uv, 0.0).rgb * 0.5 + c * 0.9, 1.0));
}
/// Ghosts are out-of-focus pictures of the iris: an upright oval of light for every bright spot.
@compute @workgroup_size(8, 8) fn oval(@builtin(global_invocation_id) id: vec3u) {
  let d = textureDimensions(dst); if (any(id.xy >= d)) { return; }
  let uv = uvOf(id.xy); let aspect = f32(d.x) / f32(d.y); var c = vec3f(0.0);
  for (var i = 0; i < 48; i++) { let r = sqrt((f32(i) + 0.5) / 48.0); let t = f32(i) * 2.39996;
    let s = textureSampleLevel(a, lin, uv + vec2f(cos(t) * 0.5 / aspect, sin(t)) * r * 0.055, 0.0).rgb; c += s * (0.75 + 0.5 * r * r); }
  textureStore(dst, id.xy, vec4f(c / 48.0, 1.0));
}

fn scene(uv: vec2f) -> vec3f { return textureSampleLevel(a, lin, uv, 0.0).rgb; }
fn rnd(p: vec2u, s: u32) -> f32 { var x = (p.x * 0x8da6b343u) ^ (p.y * 0xd8163841u) ^ (s * 0xcb1ab31fu); x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u; return f32(x >> 8u) / 16777216.0; }
fn grainAt(p: vec2u, s: u32) -> f32 { return rnd(p, s) + rnd(p, s + 1u) + rnd(p, s + 2u) - 1.5; }

/// AgX (Troy Sobotka), in the polynomial form by Benjamin Wrensch: bright colours pale instead of clipping, as on print film.
fn agx(c0: vec3f) -> vec3f {
  let into = mat3x3f(vec3f(0.842479062253094, 0.0423282422610123, 0.0423756549057051), vec3f(0.0784335999999992, 0.878468636469772, 0.0784336), vec3f(0.0792237451477643, 0.0791661274605434, 0.879142973793104));
  let back = mat3x3f(vec3f(1.19687900512017, -0.0528968517574562, -0.0529716355144438), vec3f(-0.0980208811401368, 1.15190312990417, -0.0980434501171241), vec3f(-0.0990297440797205, -0.0989611768448433, 1.15107367264116));
  let v = clamp((log2(max(into * c0, vec3f(1e-10))) + 12.47393) / (4.026069 + 12.47393), vec3f(0.0), vec3f(1.0));
  let v2 = v * v; let v4 = v2 * v2;
  var s = 15.5 * v4 * v2 - 40.14 * v4 * v + 31.96 * v4 - 6.868 * v2 * v + 0.4298 * v2 + 0.1191 * v - 0.00232;
  // Grade: contrast and saturation around middle grey, cool shadows and warm lights, both only a touch.
  let l = luma(s); s = pow(max(s, vec3f(0.0)), vec3f(F.contrast)); let l2 = luma(s);
  s = l2 + (s - l2) * F.saturation;
  s += mix(vec3f(-0.012, 0.0, 0.014), vec3f(0.020, -0.004, -0.012), smoothstep(0.1, 0.75, l)) * F.warmth;
  return clamp(back * s, vec3f(0.0), vec3f(1.0));
}

@compute @workgroup_size(8, 8) fn develop(@builtin(global_invocation_id) id: vec3u) {
  let r = vec2u(F.res); if (any(id.xy >= r)) { return; }
  let uv = (vec2f(id.xy) + 0.5) / F.res; let q = uv * 2.0 - 1.0; let edge = q.x * q.x * 0.85 + q.y * q.y * 0.25;
  // Colours part and the picture softens towards the sides, along the width most.
  let px = 1.0 / F.res; let split = vec2f(q.x, q.y * 0.3) * edge * F.fringe * 0.0016; let blur = F.soft * smoothstep(0.35, 1.05, edge) * F.res.x / 2400.0;
  var c = vec3f(0.0); var wsum = 0.0;
  for (var i = 0; i < 9; i++) {
    let k = vec2f(f32(i % 3) - 1.0, f32(i / 3) - 1.0); let w = select(exp(-dot(k, k)) * min(blur, 1.0), 1.0, i == 4);
    if (w < 0.004) { continue; }
    let u = uv + k * px * vec2f(1.5, 0.9) * blur; c += w * vec3f(scene(u + split).r, scene(u).g, scene(u - split).b); wsum += w;
  }
  c /= wsum;
  let glow = textureSampleLevel(glowT, lin, uv, 0.0).rgb; c = mix(c, glow, F.bloom);
  // Light that went through the film, bounced off its back and came up red around every highlight.
  c += max(glow - c * 0.5, vec3f(0.0)) * vec3f(1.0, 0.22, 0.05) * F.halation * smoothstep(0.8, 5.0, luma(glow));
  let st = textureSampleLevel(streakT, lin, uv, 0.0).rgb; c += (luma(st) * vec3f(0.16, 0.42, 1.0) * 0.75 + st * vec3f(0.25, 0.3, 0.4)) * F.streak;
  // Ghosts: mirrored through the middle of the picture, so they move against their light.
  var g = vec3f(0.0);
  var scale = array(-0.42, -0.75, -1.35, 0.38, -2.2, 0.62); 
  var tint = array(vec3f(0.45, 0.7, 1.0), vec3f(0.9, 0.65, 0.45), vec3f(0.35, 0.55, 0.95), vec3f(0.8, 0.65, 0.55), vec3f(0.6, 0.5, 0.9), vec3f(0.9, 0.7, 0.5));
  var power = array(0.8, 0.45, 0.35, 0.3, 0.25, 0.22);
  for (var i = 0; i < 6; i++) {
    let k = vec2f(scale[i], scale[i] * 0.92); let at = q * k; if (any(abs(at) > vec2f(1.0))) { continue; }
    let fade = (1.0 - smoothstep(0.75, 1.0, abs(at.x))) * (1.0 - smoothstep(0.75, 1.0, abs(at.y)));
    let u = at * 0.5 + 0.5; let s = vec2f(0.004, 0.0) * k; let lamp = vec3f(textureSampleLevel(ghostT, lin, u + s, 0.0).r, textureSampleLevel(ghostT, lin, u, 0.0).g, textureSampleLevel(ghostT, lin, u - s, 0.0).b); g += mix(vec3f(luma(lamp)), lamp, 0.35) * tint[i] * power[i] * fade; // the coatings give the colour, more than the lamp
  }
  c += g * F.ghosts;
  let fall = 1.0 / pow(1.0 + dot(q * vec2f(0.42, 0.2), q * vec2f(0.42, 0.2)), 2.0); c *= mix(1.0, fall, F.vignette);
  var s = agx(c); // already display-referred: AgX's curve holds the 2.2 gamma
  // Grain sits in the mid tones; the three layers of the film have their own.
  let n = id.xy; let sd = u32(F.seed) * 7u; let l = luma(s);
  var gr = vec3f(grainAt(n, sd), grainAt(n, sd + 31u), grainAt(n, sd + 67u)); gr = mix(vec3f(grainAt(n, sd + 97u)), gr, 0.35);
  let gb = (grainAt(n + vec2u(1u, 0u), sd + 97u) + grainAt(n + vec2u(0u, 1u), sd + 97u)) * 0.5; gr = gr * 0.7 + gb * 0.45;
  s += gr * F.grain * (0.25 + 2.6 * l * (1.0 - l)) * 0.035;
  s = clamp(s * F.fade, vec3f(0.0), vec3f(1.0)) * 255.0 + 0.5 + (rnd(n, sd + 5u) - 0.5) * 0.6;
  let o = vec3u(clamp(s, vec3f(0.0), vec3f(255.0))); picture[id.y * r.x + id.x] = o.x | (o.y << 8u) | (o.z << 16u) | 0xff000000u;
}
