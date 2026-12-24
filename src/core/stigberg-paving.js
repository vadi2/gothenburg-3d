// The square in front of the old school at Stigbergstorget, after the city's aerial photo of 2025: pale slabs with a grid of darker,
// reddish squares. Used by street-surfaces.js after pier-paving.js, whose pierDice() it needs. In world metres, z = -north.
const f = (v) => v.toFixed(4), vec = (v) => `vec2(${v.map(f)})`;
// Read off thirteen squares in the photo. The size of one slab cannot be seen there: six to a dark square and four to the gap is a guess.
export const STIGBERG_MIDDLE = [-1944.4, 935.4];
const DARK_ONE = [-1958.42, 929.02], ALONG = [0.9272, -0.3746]; // the middle of one dark square; along the tram stop
const PITCH = 3.75, SLAB = 0.375, HALF = 3; // from square to square; one slab; half a dark square in slabs

export const STIGBERG_PAVING = /* glsl */`
  vec3 stigbergSlabs(inout vec3 colour, vec4 blotch) {
    const vec2 along = ${vec(ALONG)};
    const mat2 m = mat2(along.x, -along.y, along.y, along.x), back = mat2(along.x, along.y, -along.y, along.x);
    vec2 at = m * (vStreet - ${vec(DARK_ONE)}) / ${f(SLAB)}, wide = (abs(m * px_) + abs(m * py_)) / ${f(SLAB)};
    vec2 cell = floor(at), in_ = at - cell; // in slabs
    // How far inside the nearest dark square, in slabs; far away only the mean is left.
    vec2 off = abs(at - ${f(PITCH / SLAB)} * floor(at / ${f(PITCH / SLAB)} + 0.5));
    float size = max(wide.x, wide.y), inside = ${f(HALF)} - max(off.x, off.y);
    float dark = mix(smoothstep(-0.5 * size - 0.01, 0.5 * size + 0.01, inside), ${f((2 * HALF * SLAB / PITCH) ** 2)}, smoothstep(3.0, 9.0, size));
    float pick = mix(pierDice(cell), 0.5, smoothstep(0.4, 1.2, size)), edge = min(min(in_.x, 1.0 - in_.x), min(in_.y, 1.0 - in_.y));
    float joint = mix(min(0.95, 0.5 + 3.0 * size), 1.0, smoothstep(0.006, 0.02 + 0.5 * size, edge));
    colour = mix(vec3(0.345, 0.314, 0.292), vec3(0.25, 0.2, 0.182), dark);
    vec3 tone = vec3(0.86 + 0.28 * texture2D(pattern, vStreet * 0.71).r);
    slope = vec2(0.0); rough = 0.8;
    float on = photoOn * photoReady(6);
    if (on > 0.0) { // each slab is cut from another one of the picture, which are 60 cm square
      vec2 cut = 0.6 * floor(3.0 * vec2(pierDice(cell + 5.0), pierDice(cell + 11.0))) + 0.12 + in_ * ${f(SLAB)};
      Photo p = photoPick(6, cut, m * px_, m * py_);
      tone = mix(tone, p.tint, on); slope = -(back * p.tilt) * on; rough = mix(rough, p.roughness, on);
    }
    return tone * joint * (0.88 + 0.24 * pick) * (0.76 + 0.24 * blotch.x + 0.24 * blotch.y);
  }`;
