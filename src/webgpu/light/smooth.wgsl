// Shares the light between neighbours on the same surface: five rounds, each looking twice as far (after Dammertz et al. 2010 and Schied et al. 2017).
// rgb: light from all round, a: how far the sun reaches it.
@group(1) @binding(0) var surface: texture_2d<f32>;  // xy: normal, z: metres ahead, a: how many pictures the light from all round has, LONG when it can have no more
@group(1) @binding(1) var around: texture_2d<f32>;   // round 0: a = pictures; later: a = sun
@group(1) @binding(2) var sunny: texture_2d<f32>;
@group(1) @binding(3) var out_: texture_storage_2d<rgba16float, write>;
const LONG = 40.0; // as in gather.wgsl
struct Round { step: i32, first: u32, noise: f32 } // noise: how much of it the rounds before have left
@group(2) @binding(0) var<uniform> round_: Round;

fn read(p: vec2i) -> vec4f {
  let a = textureLoad(around, p, 0);
  if (round_.first == 1u) { return vec4f(a.rgb, textureLoad(sunny, p, 0).r); }
  return a;
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy); let size = vec2i(frame.gSize.xy);
  if (any(p >= size)) { return; }
  let s = textureLoad(surface, p, 0);
  if (s.z <= 0.0) { textureStore(out_, p, vec4f(0.0)); return; }
  let mine = read(p); let n = unfold(s.xy); let young = textureLoad(sunny, p, 0); let step = round_.step;
  var spread = vec2f(0.0);
  // How the distance changes from pixel to pixel, on this surface
  let dx = textureLoad(surface, clamp(p + vec2i(1, 0), vec2i(0), size - 1), 0).z - s.z; let dx2 = s.z - textureLoad(surface, clamp(p - vec2i(1, 0), vec2i(0), size - 1), 0).z;
  let dy = textureLoad(surface, clamp(p + vec2i(0, 1), vec2i(0), size - 1), 0).z - s.z; let dy2 = s.z - textureLoad(surface, clamp(p - vec2i(0, 1), vec2i(0), size - 1), 0).z;
  let slope = vec2f(select(dx2, dx, abs(dx) < abs(dx2)), select(dy2, dy, abs(dy) < abs(dy2)));
  let even = abs(vec2f(dx - dx2, dy - dy2)) < vec2f(0.01 * s.z + 0.02); // it goes on alike to both sides: a twig before a wall is no part of it
  // How far a neighbour's light may be from mine: as far as chance alone may put it, by the spread of the rays of the pixels round here and their number. A fixed
  // share of my own light instead would keep every pixel dark that its rays have left dark by chance.
  var own = bright(mine.rgb); var power = young.a * young.a; var mean = own; var least = 1e30; var most = 0.0;
  for (var i = 0; i < 4; i++) {
    let o = vec2i(select(0, 2 * i - 1, i < 2), select(0, 2 * i - 5, i > 1)); let q = clamp(p + o, vec2i(0), size - 1); let t = textureLoad(surface, q, 0);
    let there = textureLoad(sunny, q, 0); power += there.a * there.a; let next = bright(textureLoad(around, q, 0).rgb); mean += next;
    if (t.z > 0.0 && select(even.y, even.x, i < 2) && abs(t.z - s.z - dot(slope, vec2f(o))) < 0.01 * s.z + 0.02 && dot(n, unfold(t.xy)) > 0.95) {
      least = min(least, next); most = max(most, next); spread += vec2f(sqrt(max(0.0, there.g - there.r * there.r)), 1.0);
    }
  }
  // In a soft edge some pixels have drawn only shade, or only sun, by chance: sure of themselves, they stayed as dots. Those round them know better.
  let torn = max(sqrt(max(0.0, young.g - young.r * young.r)), spread.x / max(spread.y, 1.0));
  // How far a neighbour's sun may be from mine: again as far as chance may put it. Half shade then takes little from full sun, and a sharp edge, where all are sure, stays sharp.
  let farSun = 0.02 + round_.noise * select(3.0 * torn / sqrt(young.b), 1.0, young.b < 3.0);
  // A pixel all alone in its light would find nobody like it, and stay a speck. Only its own surface can say so: behind a wire or a leaf is the sky, whose light here is 0.
  if (most >= least) { own = clamp(own, least, most); }
  mean *= 0.2; var far = 0.08 * own + 1e-7 + round_.noise * select(3.0 * sqrt(max(0.0, power * 0.2 - mean * mean) / young.b), 1e3, young.b < 4.0);
  var sum = vec4f(0.0); var weight = vec2f(0.0); var seen: array<vec4f, 9>; var alike: array<f32, 9>; var usual = vec2f(0.0);
  for (var j = -1; j <= 1; j++) { for (var i = -1; i <= 1; i++) {
    let o = vec2i(i, j) * step; let q = p + o;
    if (any(q < vec2i(0)) || any(q >= size)) { continue; }
    let t = textureLoad(surface, q, 0);
    if (t.z <= 0.0) { continue; }
    let theirs = read(q); let k = select(0.5, 1.0, i == 0) * select(0.5, 1.0, j == 0);
    let off = abs(t.z - s.z - dot(slope, vec2f(o))) / (0.01 * s.z + 0.02 + 0.3 * abs(dot(slope, vec2f(o))));
    let same = k * exp(-off) * pow(max(0.0, dot(n, unfold(t.xy))), 32.0);
    let at = 3 * (j + 1) + i + 1; seen[at] = theirs; alike[at] = same; usual += vec2f(bright(theirs.rgb) * same, same);
  } }
  // A few rays that all met the dark prove little: the next may meet the light that others here have met. Without this the shade under a car has a black, ragged edge in the first second. With all rays in it ends, or true shade in a corner would be lighter.
  far += round_.noise * max(0.0, LONG / max(s.a, 1.0) - 1.0) * usual.x / max(usual.y, 1e-6);
  for (var i = 0; i < 9; i++) {
    let theirs = seen[i]; let same = alike[i];
    let light = same * exp(-abs(bright(theirs.rgb) - own) / far);
    sum += vec4f(theirs.rgb * light, 0.0); weight.x += light;
    let shade = same * exp(-abs(theirs.a - mine.a) / farSun);
    sum.a += theirs.a * shade; weight.y += shade;
  }
  textureStore(out_, p, vec4f((sum.rgb + 1e-4 * mine.rgb) / (weight.x + 1e-4), sum.a / max(weight.y, 1e-6)));
}
