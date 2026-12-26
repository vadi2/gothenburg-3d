// The sky's light from all round, as nine numbers a colour (R. Ramamoorthi, P. Hanrahan, "An Efficient Representation for Irradiance
// Environment Maps", SIGGRAPH 2001), already folded with a surface's cosine and divided by pi.
@group(1) @binding(0) var<storage, read_write> outSh: array<vec4f, 9>;
const COUNT = 512u;
var<workgroup> parts: array<array<vec3f, 9>, 64>;

@compute @workgroup_size(64) fn main(@builtin(local_invocation_index) me: u32) {
  var sum: array<vec3f, 9>;
  for (var i = me; i < COUNT; i += 64u) {
    let y = 1.0 - 2.0 * (f32(i) + 0.5) / f32(COUNT);
    let a = f32(i) * 2.39996323;
    let s = sqrt(max(0.0, 1.0 - y * y));
    let n = vec3f(s * cos(a), y, s * sin(a));
    let L = skyLight(n);
    sum[0] += L * 0.282095;
    sum[1] += L * 0.488603 * n.y;
    sum[2] += L * 0.488603 * n.z;
    sum[3] += L * 0.488603 * n.x;
    sum[4] += L * 1.092548 * n.x * n.y;
    sum[5] += L * 1.092548 * n.y * n.z;
    sum[6] += L * 0.315392 * (3.0 * n.z * n.z - 1.0);
    sum[7] += L * 1.092548 * n.x * n.z;
    sum[8] += L * 0.546274 * (n.x * n.x - n.y * n.y);
  }
  parts[me] = sum;
  workgroupBarrier();
  if (me == 0u) {
    for (var k = 0; k < 9; k++) {
      var t = vec3f(0.0);
      for (var j = 0; j < 64; j++) { t += parts[j][k]; }
      let band = select(select(0.25, 0.66666667, k < 4), 1.0, k == 0);
      outSh[k] = vec4f(t * (4.0 * sky_PI / f32(COUNT)) * band, 0.0);
    }
  }
}
