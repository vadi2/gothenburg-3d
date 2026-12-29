// Half the size of the picture above it.
@group(0) @binding(0) var picture: texture_2d<f32>;
@group(0) @binding(1) var soft: sampler;
struct Corner { @builtin(position) at: vec4f, @location(0) uv: vec2f }
@vertex fn vs(@builtin(vertex_index) i: u32) -> Corner {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Corner(vec4f(uv * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0), uv);
}
@fragment fn fs(c: Corner) -> @location(0) vec4f { return textureSample(picture, soft, c.uv); }
