// The glare a lens gives round bright things: the picture halved again and again and added up on the way back (the dual filter of
// M. Bjorge, "Bandwidth-Efficient Rendering", SIGGRAPH 2015). Wide and weak, and no light is made or lost.
@group(0) @binding(0) var from_: texture_2d<f32>;
@group(0) @binding(1) var smooth_: sampler;
@group(0) @binding(2) var to_: texture_storage_2d<rgba16float, write>;
@group(0) @binding(3) var finer: texture_2d<f32>; // on the way up: this level of the way down

fn at(uv: vec2f) -> vec3f { return textureSampleLevel(from_, smooth_, uv, 0.0).rgb; }

// The first step tames single bright specks, or they flicker as large blobs.
fn calm(c: vec3f) -> vec4f { let w = 1.0 / (1.0 + max(c.r, max(c.g, c.b)) * 0.02); return vec4f(c * w, w); }

@compute @workgroup_size(8, 8) fn first(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(to_));
  let uv = (vec2f(id.xy) + 0.5) / size; let h = 1.0 / vec2f(textureDimensions(from_));
  let s = calm(at(uv)) * 4.0 + calm(at(uv - h)) + calm(at(uv + h)) + calm(at(uv + vec2f(h.x, -h.y))) + calm(at(uv + vec2f(-h.x, h.y)));
  textureStore(to_, id.xy, vec4f(s.rgb / s.a, 1.0));
}
@compute @workgroup_size(8, 8) fn down(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(to_));
  let uv = (vec2f(id.xy) + 0.5) / size; let h = 1.0 / vec2f(textureDimensions(from_));
  let s = at(uv) * 4.0 + at(uv - h) + at(uv + h) + at(uv + vec2f(h.x, -h.y)) + at(uv + vec2f(-h.x, h.y));
  textureStore(to_, id.xy, vec4f(s / 8.0, 1.0));
}
@compute @workgroup_size(8, 8) fn up(@builtin(global_invocation_id) id: vec3u) {
  let size = vec2f(textureDimensions(to_));
  let uv = (vec2f(id.xy) + 0.5) / size; let h = 0.5 / vec2f(textureDimensions(from_));
  var s = at(uv + vec2f(-2.0 * h.x, 0.0)) + at(uv + vec2f(2.0 * h.x, 0.0)) + at(uv + vec2f(0.0, -2.0 * h.y)) + at(uv + vec2f(0.0, 2.0 * h.y));
  s += (at(uv + vec2f(-h.x, -h.y)) + at(uv + vec2f(h.x, -h.y)) + at(uv + vec2f(-h.x, h.y)) + at(uv + vec2f(h.x, h.y))) * 2.0;
  let here = textureSampleLevel(finer, smooth_, uv, 0.0).rgb;
  textureStore(to_, id.xy, vec4f(mix(here, s / 12.0, 0.6), 1.0));
}
