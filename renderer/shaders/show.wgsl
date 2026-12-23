// Puts the developed picture into the window: as wide as fits, with black bars, and scaled up smoothly.
struct Show { window: vec2f, picture: vec2f, sharp: f32, dim: f32, pad: vec2f };
@group(0) @binding(0) var<uniform> S: Show;
@group(0) @binding(1) var<storage, read> px: array<u32>;
@vertex fn corner(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32(i & 1u) * 4.0 - 1.0, f32(i >> 1u) * 4.0 - 1.0, 0.0, 1.0); }
fn at(p: vec2i) -> vec3f { let q = vec2u(clamp(p, vec2i(0), vec2i(S.picture) - 1)); return unpack4x8unorm(px[q.y * u32(S.picture.x) + q.x]).rgb; }
@fragment fn shade(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let aspect = S.picture.x / S.picture.y; let size = select(vec2f(S.window.y * aspect, S.window.y), vec2f(S.window.x, S.window.x / aspect), S.window.x / S.window.y < aspect);
  let uv = (pos.xy - (S.window - size) * 0.5) / size; if (any(uv < vec2f(0.0)) || any(uv > vec2f(1.0))) { return vec4f(0.0, 0.0, 0.0, 1.0); }
  let p = uv * S.picture - 0.5; let i = vec2i(floor(p)); let f = fract(p); var c: vec3f;
  if (abs(size.x - S.picture.x) < 1.0) { c = at(vec2i(floor(uv * S.picture))); }
  else { // Catmull-Rom, 16 taps, kept within its neighbours: crisp without halos
    var w: array<vec2f, 4>; w[0] = f * (-0.5 + f * (1.0 - 0.5 * f)); w[1] = 1.0 + f * f * (-2.5 + 1.5 * f); w[2] = f * (0.5 + f * (2.0 - 1.5 * f)); w[3] = f * f * (-0.5 + 0.5 * f);
    var lo = vec3f(1.0); var hi = vec3f(0.0);
    for (var y = 0; y < 4; y++) { for (var x = 0; x < 4; x++) { let t = at(i + vec2i(x, y) - 1); c += t * w[x].x * w[y].y; if (x > 0 && x < 3 && y > 0 && y < 3) { lo = min(lo, t); hi = max(hi, t); } } }
    c = clamp(c, lo, hi);
  }
  return vec4f(c * S.dim, 1.0);
}
