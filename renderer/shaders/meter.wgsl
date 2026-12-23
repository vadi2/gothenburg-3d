// Reads 64 x 27 points of the picture: how bright, for the exposure, and how far, for the focus.
@group(0) @binding(0) var<uniform> size: vec4u;
@group(0) @binding(1) var<storage, read> light: array<vec4f>;
@group(0) @binding(2) var<storage, read> guide: array<vec4f>;
@group(0) @binding(3) var<storage, read_write> spots: array<vec4f>;
@compute @workgroup_size(8, 9) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = (id.xy * 2u + 1u) * size.xy / vec2u(128u, 54u); let i = p.y * size.x + p.x;
  spots[id.y * 64u + id.x] = vec4f(light[i].rgb, guide[i].w);
}
