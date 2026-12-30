// Puts the freshly marched texels into the dome, blended with what was there.
@group(0) @binding(0) var fresh: texture_2d<f32>;
@group(1) @binding(0) var<uniform> pass_: vec4u; // x, y: which texel of the block; z: 7 for only that one, 6 for the 2 x 2 from it on

@vertex fn corner(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  return vec4f(f32((i << 1u) & 2u) * 2.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0.0, 1.0);
}
@fragment fn put(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let p = vec2u(pos.xy);
  if (any((p & vec2u(pass_.z)) != pass_.xy)) { discard; }
  return textureLoad(fresh, p / 8u, 0);
}
