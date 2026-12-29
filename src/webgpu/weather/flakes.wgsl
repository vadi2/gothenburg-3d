// Falling snow: flakes in two boxes that go round with the camera, moved here in the vertex shader. Each is as long as it moves while the shutter is open
// (seen from a moving bike they streak towards one), lit by the sky, the sun and the lamps near it, and hidden by what stands before it. Needs the sky's
// text and light/lamps.wgsl.
struct Flakes { moving: vec3f, seconds: f32, wind: vec2f, dt: f32, count: f32 } // moving: the camera, m/s
@group(1) @binding(0) var<uniform> F: Flakes;
struct Out {
  @builtin(position) place: vec4f,
  @location(0) local: vec2f,                          // pixels along and across the streak
  @location(1) @interpolate(flat) size: vec2f,        // half its length, its radius
  @location(2) @interpolate(flat) light: vec4f,       // rgb, a: how solid
  @location(3) @interpolate(flat) motion: vec2f,
}
const SHUTTER = 0.014;

fn hash3(n: u32) -> vec3f { // pcg3d (Jarzynski & Olano 2020)
  var v = vec3u(n, n * 7919u + 13u, n * 104729u + 7u) * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> vec3u(16u);
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3f(v >> vec3u(8u)) / 16777216.0;
}

@vertex fn vs(@builtin(vertex_index) corner: u32, @builtin(instance_index) i: u32) -> Out {
  var out: Out;
  let seed = hash3(i); let more = hash3(i + 131071u);
  let near = i % 3u == 0u;
  let box = select(vec3f(52.0, 26.0, 52.0), vec3f(16.0, 11.0, 16.0), near);
  let fall = vec3f(F.wind.x + 0.5 * (more.y - 0.5), -(0.8 + 0.8 * more.x), F.wind.y + 0.5 * (more.z - 0.5));
  let t = F.seconds;
  let sway = 0.22 * vec3f(sin(t * (1.1 + more.y) + more.z * 6.28), 0.0, cos(t * (0.9 + more.z) + more.y * 6.28));
  let eye = frame.cameraPosition;
  let rel = (fract(seed + (fall * t + sway - eye) / box) - 0.5) * box;
  let at = eye + rel;
  let vp = frame.projectionMatrix * frame.viewMatrix;
  let now = vp * vec4f(at, 1.0);
  let before = vp * vec4f(at - (fall - F.moving) * SHUTTER, 1.0);
  if (now.w < 0.25 || before.w < 0.25) { out.place = vec4f(0.0, 0.0, -1.0, 1.0); return out; }
  let halfSize = 0.5 * frame.gSize.xy;
  let a = now.xy / now.w * halfSize; let b = before.xy / before.w * halfSize;
  let run = a - b; let long_ = min(length(run), 0.06 * frame.gSize.y);
  let along = select(vec2f(0.0, 1.0), normalize(run), long_ > 0.01); let aside = vec2f(-along.y, along.x);
  // 1 to 3 cm across: the wet clumps that one sees on the coast
  var r = (0.006 + 0.01 * more.x * more.x) * abs(frame.projectionMatrix[1][1]) * halfSize.y / now.w;
  var solid = 0.85 * smoothstep(0.25, 0.9, now.w) * (1.0 - smoothstep(0.35, 0.5, length(rel.xz / box.xz)));
  if (r < 0.75) { solid *= (r / 0.75) * (r / 0.75); r = 0.75; }
  r = min(r, 0.014 * frame.gSize.y);
  solid *= r / (r + 0.35 * long_) * (1.0 - 0.45 * smoothstep(3.0, 1.0, now.w)); // near ones are out of focus
  let c = vec2f(f32((0x1au >> corner) & 1u), f32((0x34u >> corner) & 1u)) * 2.0 - 1.0; // two triangles: (-1,-1) (1,-1) (-1,1), (-1,1) (1,-1) (1,1)
  out.local = c * vec2f(long_ * 0.5 + r, r);
  let px = a - along * long_ * 0.5 + along * out.local.x + aside * out.local.y;
  out.place = vec4f(px / halfSize * now.w, (now.w - now.z) * 0.5, now.w);
  out.size = vec2f(long_ * 0.5, r);
  // A flake scatters what comes from all round, the sun most when it is looked towards, and the lamps near it.
  let view = rel / max(length(rel), 0.1);
  var light = 0.55 * skyAround(vec3f(0.0, 1.0, 0.0)) + 0.45 * skyAround(-view);
  if (sky_u.sunDir.y > 0.0) { light += sunLight(at) * (0.06 + 0.3 * pow(max(dot(view, sky_u.sunDir), 0.0), 6.0)) / sky_PI; }
  let list = lampsNear(at);
  for (var k = 0u; k < list.y; k++) {
    let l = lamps_list[lampOf(list, k)];
    if (distance(l.at, at) > l.reach) { continue; }
    light += 1.4 * lamps_u.on * sky_u.lamp * lampLight(l, at, normalize(l.at - at));
  }
  out.light = vec4f(light * 0.95, solid);
  let ran = run * (F.dt / SHUTTER) / frame.gSize.xy;
  out.motion = vec2f(-ran.x, ran.y);
  return out;
}

struct Pictures { @location(0) light: vec4f, @location(1) way: vec4f }
@fragment fn fs(in: Out) -> Pictures {
  let q = vec2f(max(abs(in.local.x) - in.size.x, 0.0), in.local.y);
  let a = in.light.a * smoothstep(1.0, 0.3, length(q) / in.size.y);
  if (a < 0.004) { discard; }
  // where a flake is to be seen, it is followed as it moves (film/taa.wgsl: w of 2 and more)
  return Pictures(vec4f(in.light.rgb * a, a), vec4f(in.motion, 1.0, select(0.0, 1.0, a > 0.2)));
}
