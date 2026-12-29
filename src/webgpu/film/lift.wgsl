// How bright the larger surface is that a pixel belongs to, for `lifted` in show.wgsl: a bilateral grid (J. Chen, S. Paris, F. Durand, "Real-time
// Edge-Aware Image Processing with the Bilateral Grid", SIGGRAPH 2007). Cells across the picture and in brightness; blurred in all three directions,
// shade and the sun beside it stay nearly apart, as they lie in different layers.
@group(0) @binding(0) var from_: texture_2d<f32>; // the exposed picture, a quarter as wide (the glare's second step)
@group(0) @binding(1) var<storage, read_write> cells: array<atomic<u32>>; // of each cell: the weight, and the weight times how high in the grid
@group(0) @binding(2) var was: texture_3d<f32>;
@group(0) @binding(3) var to_: texture_storage_3d<rgba16float, write>; // r: weight, g: weight times how high

// The brightness of layer 0 in stops from middle grey, one stop for each layer: the same as in show.wgsl.
const LOWEST = -10.0;
const FINE = 256.0;

@compute @workgroup_size(8, 8) fn collect(@builtin(global_invocation_id) id: vec3u) {
  let size = textureDimensions(from_); let grid = textureDimensions(to_);
  if (any(id.xy >= size)) { return; }
  let L = dot(textureLoad(from_, id.xy, 0).rgb, vec3f(0.2126, 0.7152, 0.0722));
  let high = clamp(log2(max(L, 1e-6) / 0.18) - LOWEST, 0.0, f32(grid.z) - 1.0);
  let at = vec2u(round((vec2f(id.xy) + 0.5) / vec2f(size) * vec2f(grid.xy - 1u)));
  let layer = min(u32(high), grid.z - 2u); let upper = high - f32(layer);
  for (var i = 0u; i < 2u; i++) {
    let weight = select(1.0 - upper, upper, i == 1u); let cell = (at.x + grid.x * (at.y + grid.y * (layer + i))) * 2u;
    atomicAdd(&cells[cell], u32(weight * FINE)); atomicAdd(&cells[cell + 1u], u32(weight * high * FINE));
  }
}
@compute @workgroup_size(4, 4, 4) fn pour(@builtin(global_invocation_id) id: vec3u) {
  let grid = textureDimensions(to_);
  if (any(id >= grid)) { return; }
  let cell = (id.x + grid.x * (id.y + grid.y * id.z)) * 2u;
  textureStore(to_, id, vec4f(vec2f(f32(atomicExchange(&cells[cell], 0u)), f32(atomicExchange(&cells[cell + 1u], 0u))) / (FINE * 64.0), 0.0, 0.0)); // / 64: what fits into 16 bits
}

override along: u32 = 0u;
@compute @workgroup_size(4, 4, 4) fn blur(@builtin(global_invocation_id) id: vec3u) {
  let grid = vec3i(textureDimensions(to_)); let at = vec3i(id);
  if (any(at >= grid)) { return; }
  var weights = array<f32, 5>(70.0, 56.0, 28.0, 8.0, 1.0); var sum = vec2f(0.0);
  if (along == 2u) { weights = array<f32, 5>(96.0, 64.0, 16.0, 0.0, 0.0); } // over the layers only half as wide, or shade gets a darker band beside the sun
  for (var i = -4; i <= 4; i++) {
    var p = at; p[along] += i;
    if (p[along] >= 0 && p[along] < grid[along]) { sum += textureLoad(was, p, 0).rg * weights[abs(i)] / 256.0; }
  }
  textureStore(to_, id, vec4f(sum, 0.0, 0.0));
}
