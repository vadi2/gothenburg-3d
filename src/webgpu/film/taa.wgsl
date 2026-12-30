// Smooth edges over time, and the step up to the size of the screen. Every picture is shaken by a part of a pixel; here each screen pixel
// gathers the samples that fell near it, takes over what it had before (found by how things moved) and holds that within what its
// neighbourhood shows now, so that nothing trails behind. After B. Karis, "High Quality Temporal Supersampling" (SIGGRAPH 2014) and
// M. Salvi's variance clipping (GDC 2016). The history holds exposed light; its alpha the depth of the nearest thing at that pixel,
// below zero where something that moves was lately.
struct Film { inSize: vec2f, outSize: vec2f, shake: vec2f, dt: f32, count: f32, night: f32, frame: f32, bias: f32, sky: f32, skyWas: mat4x4f, skyInverse: mat4x4f }
struct Meter { now: f32, was: f32, average: f32, spare: f32, white: vec3f }
@group(0) @binding(0) var<uniform> F: Film;
@group(0) @binding(1) var light: texture_2d<f32>;
@group(0) @binding(2) var depthMap: texture_depth_2d;
@group(0) @binding(3) var wayMap: texture_2d<f32>;
@group(0) @binding(4) var history: texture_2d<f32>;
@group(0) @binding(5) var smooth_: sampler;
@group(0) @binding(6) var sharp_: sampler;
@group(0) @binding(7) var<storage, read> meter: Meter;
@group(0) @binding(8) var outHistory: texture_storage_2d<rgba16float, write>;

// Colours are compared in a squeezed space, near to how they are seen, so that a bright speck does not rule its neighbourhood.
fn squeeze(c: vec3f) -> vec3f { return c / (1.0 + max(c.r, max(c.g, c.b))); }
fn unsqueeze(c: vec3f) -> vec3f { return c / max(1.0 - max(c.r, max(c.g, c.b)), 1.0 / 60000.0); }
fn toYCoCg(c: vec3f) -> vec3f { return vec3f(dot(c, vec3f(0.25, 0.5, 0.25)), dot(c, vec3f(0.5, 0.0, -0.5)), dot(c, vec3f(-0.25, 0.5, -0.25))); }
fn fromYCoCg(c: vec3f) -> vec3f { return vec3f(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }

/** The history, read with a cubic filter in five taps: a plain bilinear read would blur it more with every picture. crisp: 0.5 is Catmull-Rom's, which still lost a sixth of the fine detail while riding; more is sharper. */
fn past(uv: vec2f, crisp: f32) -> vec3f {
  let p = uv * F.outSize; let c = floor(p - 0.5) + 0.5; let f = p - c;
  let w0 = crisp * f * (-1.0 + f * (2.0 - f)); let w1 = 1.0 + f * f * (crisp - 3.0 + (2.0 - crisp) * f);
  let w2 = f * (crisp + f * (3.0 - 2.0 * crisp - (2.0 - crisp) * f)); let w3 = crisp * f * f * (f - 1.0);
  let w12 = w1 + w2;
  let at0 = (c - 1.0) / F.outSize; let at3 = (c + 2.0) / F.outSize; let at12 = (c + w2 / w12) / F.outSize;
  var sum = vec4f(0.0);
  sum += vec4f(textureSampleLevel(history, smooth_, vec2f(at12.x, at0.y), 0.0).rgb, 1.0) * (w12.x * w0.y);
  sum += vec4f(textureSampleLevel(history, smooth_, vec2f(at0.x, at12.y), 0.0).rgb, 1.0) * (w0.x * w12.y);
  sum += vec4f(textureSampleLevel(history, smooth_, vec2f(at12.x, at12.y), 0.0).rgb, 1.0) * (w12.x * w12.y);
  sum += vec4f(textureSampleLevel(history, smooth_, vec2f(at3.x, at12.y), 0.0).rgb, 1.0) * (w3.x * w12.y);
  sum += vec4f(textureSampleLevel(history, smooth_, vec2f(at12.x, at3.y), 0.0).rgb, 1.0) * (w12.x * w3.y);
  return max(sum.rgb / sum.a, vec3f(0.0));
}

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (any(vec2f(id.xy) >= F.outSize)) { return; }
  let uv = (vec2f(id.xy) + 0.5) / F.outSize;
  let at = uv * F.inSize + F.shake; // where this pixel's centre lies in the shaken picture
  let ix = vec2i(floor(at));
  let last = vec2i(F.inSize) - 1;
  let scale = min(F.outSize.x / F.inSize.x, 2.0);

  var sum = vec3f(0.0); var weight = 0.0; var near = 0.0;
  var m1 = vec3f(0.0); var m2 = vec3f(0.0);
  var lo = vec3f(1e9); var hi = vec3f(-1e9);
  for (var y = -1; y <= 1; y++) {
    for (var x = -1; x <= 1; x++) {
      let p = clamp(ix + vec2i(x, y), vec2i(0), last);
      let c = squeeze(max(textureLoad(light, p, 0).rgb, vec3f(0.0)) * meter.now);
      let d = (vec2f(ix + vec2i(x, y)) + 0.5 - at) * scale; // in screen pixels
      let w = exp(-2.3 * dot(d, d));
      sum += c * w; weight += w; near = max(near, w);
      let k = toYCoCg(c);
      m1 += k; m2 += k * k;
      lo = min(lo, k); hi = max(hi, k);
    }
  }
  var now = sum / max(weight, 1e-4);
  if (weight < 1e-3) { now = squeeze(max(textureSampleLevel(light, smooth_, at / F.inSize, 0.0).rgb, vec3f(0.0)) * meter.now); }

  // The nearest thing round here: its motion is taken if it moves by itself or is clearly nearer, so that its edge carries the ring of pixels round it.
  let a = textureGather(depthMap, sharp_, vec2f(ix) / F.inSize);
  let b = textureGather(depthMap, sharp_, vec2f(ix + 1) / F.inSize);
  var best = -1.0; var where_ = vec2i(0);
  // textureGather's order: (0,1) (1,1) (1,0) (0,0)
  let off = array<vec2i, 4>(vec2i(0, 1), vec2i(1, 1), vec2i(1, 0), vec2i(0, 0));
  for (var i = 0; i < 4; i++) {
    if (a[i] > best) { best = a[i]; where_ = ix + off[i] - 1; }
    if (b[i] > best) { best = b[i]; where_ = ix + off[i]; }
  }
  // On one and the same surface each pixel goes its own way: the road just below in the picture is nearer, too, and faster, and to follow that would smear it.
  var way = textureLoad(wayMap, clamp(where_, vec2i(0), last), 0);
  if (way.z < 0.5 && best < textureLoad(depthMap, clamp(ix, vec2i(0), last), 0) * 1.05) { way = textureLoad(wayMap, clamp(ix, vec2i(0), last), 0); }
  var motion = way.xy;
  if (best <= 0.0 && F.sky > 0.5) { // the sky has no motion of its own: it turns with the camera
    let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
    let n = F.skyInverse * vec4f(ndc, -1.0, 1.0); let f = F.skyInverse * vec4f(ndc, 1.0, 1.0);
    let was = F.skyWas * vec4f(f.xyz / f.w - n.xyz / n.w, 0.0);
    if (was.w > 0.0) { motion = (was.xy / was.w - ndc) * vec2f(0.5, -0.5); }
  }
  // Where something thin or seen through lies over (over/, marked by 2 or more), it is followed as it moves, not as what is behind it does.
  let thin = textureLoad(wayMap, clamp(ix, vec2i(0), last), 0);
  let fleeting = thin.w > 100.0; // a drop of rain: here in this picture only
  if (thin.w > 1.5 && thin.w % 128.0 > 1.5) { way = thin; motion = thin.xy; }
  let from_ = uv + motion;
  let speed = length(motion * F.outSize); // screen pixels a picture

  var out = now;
  var moved = way.z > 0.5; // remembered in the history, so that what it leaves behind is not held on to
  if (F.count > 0.5 && all(from_ >= vec2f(0.0)) && all(from_ <= vec2f(1.0))) {
    var old = squeeze(past(from_, 0.5 + 0.2 * min(speed, 1.0)) * (meter.now / max(meter.was, 1e-9)));
    // Hold the past within what is here now.
    let mean = m1 / 9.0;
    let dev = sqrt(max(m2 / 9.0 - mean * mean, vec3f(0.0)));
    let still = 1.0 - clamp(speed * 2.0 + way.z, 0.0, 1.0);
    let gamma = 1.0 + 0.75 * still;
    let low = max(lo, mean - dev * gamma); let high = min(hi, mean + dev * gamma);
    let mid = 0.5 * (low + high); let half_ = max(0.5 * (high - low), vec3f(1e-5));
    let k = toYCoCg(old) - mid;
    let out_ = max(abs(k.x) / half_.x, max(abs(k.y) / half_.y, abs(k.z) / half_.z));
    // What was here before stood much nearer: something has moved away and uncovered this spot.
    let before = textureSampleLevel(history, sharp_, from_, 0.0).a;
    let left = before < 0.0 && way.z < 0.5; // a mover has just gone from here
    let uncovered = left || (abs(before) > best * 1.3 + 2e-5 && speed + way.z > 0.05);
    var clipped = 0.0;
    if (out_ > 1.0) {
      // Standing still, a part of the past stays even outside what is here now: a wire thinner than a pixel of the smaller picture is
      // missed by most shakes, and would never come through.
      let keep = still * still * mix(0.35, 0.8, clamp((scale - 1.0) * 3.0, 0.0, 1.0)) * select(1.0, 0.0, uncovered);
      old = mix(fromYCoCg(mid + k / out_), old, keep);
      clipped = min(out_ - 1.0, 1.0) * (1.0 - keep);
    }
    // How much of this picture goes in: more when a sample fell close to the pixel, more in motion.
    var share = mix(0.10, 0.07, still) * mix(0.25, 1.4, near);
    share = max(share, min(speed * 0.02, 0.12) + way.z * 0.08);
    if (uncovered) { share = max(share, 0.6); }
    if (fleeting) { share = max(share, 0.8); }
    moved = moved || fleeting || (before < 0.0 && clipped > 0.05); // until the past has caught up
    share = max(share, clipped * 0.05);
    share = max(share, 1.0 / (F.count + 1.0));
    out = mix(old, now, share);
  }
  if (!(dot(out, out) < 4.0)) { out = vec3f(0.0); } // one broken number must not live on in the history
  textureStore(outHistory, id.xy, vec4f(min(unsqueeze(out), vec3f(6.0e4)), select(max(best, 0.0), -max(best, 0.0) - 1e-6, moved)));
}
