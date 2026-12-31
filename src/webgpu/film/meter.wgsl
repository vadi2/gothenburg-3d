// The exposure, as a camera's meter finds it: a histogram of how bright the picture is (on a log scale), its middle and upper part averaged,
// held back by day where much would be white, and the eye's slow way to it. Night stays night: the darker the scene, the darker it may stay.
struct Film { inSize: vec2f, outSize: vec2f, shake: vec2f, dt: f32, count: f32, night: f32, frame: f32, bias: f32, sky: f32, skyWas: mat4x4f, skyInverse: mat4x4f, white: vec3f, low: f32, adapt: f32, shady: f32, guard: f32 }
struct Meter { now: f32, was: f32, average: f32, shade: f32, white: vec3f }
@group(0) @binding(0) var<uniform> F: Film;
@group(0) @binding(1) var light: texture_2d<f32>;
@group(0) @binding(2) var<storage, read_write> bins: array<atomic<u32>, 129>; // the last: how many places are not sky
@group(0) @binding(3) var<storage, read_write> meter: Meter;
@group(0) @binding(4) var<storage, read_write> fallen: array<atomic<u32>, 6>; // light/finish.wgsl

const LOW = -21.0; // log2 of the radiance at the bottom of the histogram, and its width
const SPAN = 28.0;
const GRID = vec2u(160u, 96u);

@compute @workgroup_size(8, 8) fn collect(@builtin(global_invocation_id) id: vec3u) {
  let uv = (vec2f(id.xy) + 0.5) / vec2f(GRID);
  let c = textureLoad(light, vec2u(uv * F.inSize), 0); // a: 0 where the sky is (light/finish.wgsl)
  if (c.a > 0.0) { atomicAdd(&bins[128], 1u); }
  let L = dot(c.rgb, vec3f(0.2126, 0.7152, 0.0722));
  let bin = u32(clamp((log2(max(L, 1e-7)) - LOW) / SPAN * 127.0, 0.0, 127.0));
  let d = (uv - vec2f(0.5, 0.5 + 0.12 * F.low)) * vec2f(1.6, 2.0);
  // The middle counts more, and at dusk the street more than the sky over it. On a dry day the sky counts a third: under bright clouds the city would be gloomy.
  atomicAdd(&bins[bin], u32(round((8.0 + 24.0 * max(0.0, 1.0 - dot(d, d))) * mix(1.0, 0.33, F.adapt * (1.0 - c.a)))));
}

@compute @workgroup_size(1) fn settle() {
  var total = 0.0;
  for (var i = 0; i < 128; i++) { total += f32(atomicLoad(&bins[i])); }
  // Without the darkest 40 % (holes, gateways) and the brightest 4 % (the sun, lamps).
  let lo = total * 0.40; let hi = total * 0.96;
  var seen = 0.0; var sum = 0.0; var weight = 0.0;
  for (var i = 0; i < 128; i++) {
    let n = f32(atomicLoad(&bins[i]));
    let take = max(0.0, min(seen + n, hi) - max(seen, lo));
    sum += take * (LOW + (f32(i) + 0.5) / 127.0 * SPAN);
    weight += take;
    seen += n;
  }
  let average = sum / max(weight, 1.0);
  // What the average becomes on the picture: middle grey by day, far less in the dark.
  let key = mix(0.052, 0.27, smoothstep(mix(-13.0, -14.5, F.night), -5.0, average)); // dusk is darker than its meter says, or it looks like day
  // How much light falls on what is in view, and how much would with the sun on everything. A street all in shade stays a little darker than one in the sun, as on a photo: by a third of the stops that it lacks beyond
  // the first, or beyond one and a half when the sun is low (F.adapt): a street in the sun has shade in it, too, and a low sun reaches less of what it shines on. Not if hardly anything but the sky is in view.
  var is: vec3f; var would: vec3f;
  for (var i = 0; i < 3; i++) { is[i] = f32(atomicExchange(&fallen[i], 0u)) + 1.0; would[i] = f32(atomicExchange(&fallen[i + 3], 0u)) + 1.0; }
  let shady = clamp(-1.5 + 0.5 * F.adapt - log2(is.g / would.g), 0.0, 2.5) * F.shady * smoothstep(0.02, 0.3, f32(atomicExchange(&bins[128], 0u)) / f32(GRID.x * GRID.y));
  var goal = clamp(log2(key) - average, -2.5, 11.2) + F.bias - 0.33 * shady;
  // By day, what a low sun shines on behind a shady street would be white, and the sky: a photographer gives up what the bright part of the view (from 4 to 20 % of what the meter counts) has beyond half a stop below 1.
  // As an average over all that part, or the exposure would leap when a strip of sky grows. After the bias, on purpose: it must not make white what this saves.
  var over = 0.0; seen = 0.0;
  for (var i = 0; i < 128; i++) {
    let n = f32(atomicExchange(&bins[i], 0u));
    over += max(0.0, min(seen + n, hi) - max(seen, total * 0.80)) * max(0.0, goal + LOW + (f32(i) + 0.5) / 127.0 * SPAN + 0.5);
    seen += n;
  }
  goal -= over / max(hi - total * 0.80, 1.0) * F.guard;
  var e = goal;
  if (F.count > 0.5 && meter.now > 0.0) {
    let had = log2(meter.now);
    let speed = select(1.2, 2.5, goal < had); // the eye shuts faster than it opens
    e = had + (goal - had) * (1.0 - exp(-F.dt * speed));
  }
  let now = exp2(e);
  meter.was = select(now, meter.now, F.count > 0.5);
  meter.now = now;
  meter.average = average; meter.shade = log2(is.g / would.g);
  // The white balance. In the shade light comes from the blue sky; a camera, like the eye, takes most of that back, a white wall is white again. How blue the light is on all that is in view
  // is held against what it would be with the sun on everything: a street in the sun stays as it is, and the shade in it is blue as on a photo.
  let bluer = (is / is.g) / (would / would.g); // more than 1: more of this colour than in the sun
  let white = mix(vec3f(1.0), clamp(pow(bluer, vec3f(-0.6)), vec3f(1.0, 1.0, 0.6), vec3f(1.25, 1.0, 1.0)), F.adapt);
  meter.white = select(white, mix(meter.white, white, 1.0 - exp(-F.dt * 1.2)), F.count > 0.5 && meter.white.g > 0.0);
}
