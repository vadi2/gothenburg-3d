// The light round each lamp in fog, rain and falling snow: what the lamps scatter towards the eye on the way through the air, at half the size. Along the way
// from the eye, piece by piece, the lamps of the grid there (light/lamps.wgsl); for each the sum is known in closed form for a lamp that shines evenly, and its
// beam, its end and the forward peak of the scattering are taken at the middle of the light (by angle). Needs light/common.wgsl and lamps.wgsl.
struct Mist { sigma: f32, far: f32, spare: vec2f } // sigma: how much the air scatters, 1/m
@group(1) @binding(0) var depth: texture_depth_2d;
@group(1) @binding(1) var mist: texture_storage_2d<rgba16float, write>;
@group(1) @binding(4) var<uniform> M: Mist;

const PIECE = 12.0;
const G = 0.55; // water drops and flakes throw light mostly onwards (Henyey & Greenstein 1941)

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy);
  if (any(p >= vec2i(textureDimensions(mist)))) { return; }
  let q = min(p * 2 + 1, vec2i(frame.gSize.xy) - 1);
  let d = textureLoad(depth, q, 0); let uv = middle(q); let to = wayThrough(uv); let eye = frame.cameraPosition;
  // The fog that lamps light lies low: an eye high above begins where its ray comes down to 30 m over what it sees.
  var start = 0.0; var far = M.far;
  if (d > 0.0) {
    let hit = placeOf(uv, d); if (to.y < -0.05) { start = max(0.0, (eye.y - hit.y - 30.0) / -to.y); }
    far = min(start + M.far, length(hit - eye));
  }
  var sum = vec3f(0.0);
  for (var from_ = start; from_ < far; from_ += PIECE) {
    let till = min(from_ + PIECE, far);
    let list = lampsNear(eye + to * 0.5 * (from_ + till));
    for (var i = 0u; i < list.y; i++) {
      let l = lamps_list[lampOf(list, i)]; let rel = l.at - eye;
      if (i < lamps_u.moving && distance(l.at, eye + to * 0.5 * (from_ + till)) > l.reach + 0.5 * PIECE) { continue; } // those that move are in every list
      let t0 = dot(rel, to); let h = sqrt(max(dot(rel, rel) - t0 * t0, 0.06));
      let a = atan((from_ - t0) / h); let b = atan((till - t0) / h);
      let tm = t0 + h * tan(0.5 * (a + b));
      let out_ = l.at - (eye + to * tm); let d2 = max(dot(out_, out_), 0.04); let dir = out_ / sqrt(d2);
      let edge = d2 / (l.reach * l.reach); let end = max(0.0, 1.0 - edge * edge);
      var beam = mix(1.0, 0.07 + 0.93 * smoothstep(0.05, 0.55, dir.y), min(l.narrow, 1.0));
      if (l.narrow > 3.0) { beam = dipped(l.narrow, -dir); } // headlamps cut their cones out of the fog
      let phase = (1.0 - G * G) / pow(1.0 + G * G - 2.0 * G * dot(dir, to), 1.5);
      sum += l.light * ((b - a) / h * beam * end * end * phase * exp(-M.sigma * max(tm - start, 0.0)));
    }
  }
  textureStore(mist, p, vec4f(sum * (0.25 * M.sigma * lamps_u.on), 1.0));
}
