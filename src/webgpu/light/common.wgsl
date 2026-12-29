// What the shaders of the light share: a pixel's place in the city, what its surface is, chance.
const PI = 3.14159265;
fn unfold(f: vec2f) -> vec3f { // chunks.js: folded()
  let y = 1.0 - abs(f.x) - abs(f.y);
  var n = vec3f(f.x, y, f.y);
  if (y < 0.0) { n = vec3f((1.0 - abs(f.y)) * select(-1.0, 1.0, f.x >= 0.0), y, (1.0 - abs(f.x)) * select(-1.0, 1.0, f.y >= 0.0)); }
  return normalize(n);
}
/** The middle of a pixel, 0..1 from the top left, as if the picture had not been shaken. */
fn middle(p: vec2i) -> vec2f { return (vec2f(p) + 0.5 - vec2f(frame.gShake.x, -frame.gShake.y)) * frame.gSize.zw; }
/** In the city, from a place in the picture and its depth (1 near, 0 far away). */
fn placeOf(uv: vec2f, depth: f32) -> vec3f {
  let p = frame.gInverse * vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 1.0 - 2.0 * depth, 1.0);
  return p.xyz / p.w;
}
/** Metres straight ahead of the camera, from the depth. three's matrix gives z' = a z + b and w' = -z; depth = (w' - z') / 2 w'. */
fn ahead(depth: f32) -> f32 { return frame.projectionMatrix[3][2] / (1.0 + frame.projectionMatrix[2][2] - 2.0 * max(depth, 1e-7)); }
/** The way from the eye through a place in the picture. */
fn wayThrough(uv: vec2f) -> vec3f { return normalize(placeOf(uv, 0.5) - frame.cameraPosition); }
fn bright(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }

/** Does this pixel send a ray for the light from all round in this picture? Every second does, like the white fields of a chessboard, and in the next picture the black ones. */
fn hasRay(p: vec2i) -> bool { return ((p.x + p.y + i32(frame.gShake.z)) & 1) == 0; }

var<private> dice: u32;
fn throwDice(p: vec2i, salt: u32) { dice = (u32(p.x) * 1973u + u32(p.y) * 9277u + u32(frame.gShake.z) * 26699u + salt * 7919u) | 1u; }
fn chance() -> f32 { // PCG (O'Neill 2014)
  dice = dice * 747796405u + 2891336453u;
  let w = ((dice >> ((dice >> 28u) + 4u)) ^ dice) * 277803737u;
  return f32(((w >> 22u) ^ w) >> 8u) / 16777216.0;
}
fn across(n: vec3f) -> mat3x3f { // two ways at right angles to n (Duff et al. 2017)
  let s = select(-1.0, 1.0, n.z >= 0.0); let a = -1.0 / (s + n.z); let b = n.x * n.y * a;
  return mat3x3f(vec3f(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3f(b, s + n.y * n.y * a, -n.y), n);
}
fn round(n: vec3f) -> vec3f { // a way out of a matt surface, the more often the straighter
  let r = sqrt(chance()); let a = 2.0 * PI * chance();
  return normalize(across(n) * vec3f(r * cos(a), r * sin(a), sqrt(max(0.0, 1.0 - r * r))));
}

/** What kind.b says beside how much of a mirror it is: a leaf, which the sun shines through. */
fn isLeaf(kind: vec4f) -> bool { return kind.b > 0.985; }
/** Of these, one in the picture of a whole tree (features/trees/cards.js, above.js): flat, through the middle of the crown, with the shade inside the crown painted in.
 * kind.r is not how open it is, but half of how much of the sun it throws back. */
fn isTreePicture(kind: vec4f) -> bool { return kind.b > 0.985 && kind.b < 0.996; }
