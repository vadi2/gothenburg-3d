// The ground round Kuggen at Lindholmen, after photos (docs/reference/torget-library-kuggen.md): dark slabs of 35 cm in a plain grid, and rows
// of white ones, three rows apart, that come along from the south-west and bend all at once towards the long house in the north-east.
// Used by street-surfaces.js after pier-paving.js, whose pierDice() it needs. In world metres, z = -north.
const f = (v) => v.toFixed(4), vec = (v) => `vec2(${v.map(f)})`;
// Worked out from one photo with Kuggen's width and the slabs as the measure, so good to about a metre.
const BEND = [-1679.47, 22.69], AXIS = [0.8477, 0.5305]; // the nearest line bends here, the others further along this axis
const WEST = [-0.6515, 0.7586], EAST = [0.9831, -0.183]; // which way the lines run on either side of the bend
export const KUGGEN_MIDDLE = [-1662, 53];
const FAR = [0.93, 0.367], FAR_FROM = 22; // the strip by the water has single lines along its edge, more closely
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
// Coordinates askew: metres along the lines and rows across them, so that a row goes on round the bend.
const skew = (d) => { const k = cross(AXIS, d); return `mat2(${[AXIS[1] / -k, d[1] / k / 0.35, AXIS[0] / k, d[0] / -k / 0.35].map(f)})`; };

export const KUGGEN_PAVING = /* glsl */`
  // How much of row number \`row\` is white, \`x\` metres from the bend: a pair, then a group with a gap in some, then a pair again.
  float kuggenLine(float row, float x) {
    float n = floor(row / 3.0 + 0.5);
    if (abs(row - 3.0 * n) > 0.5 || n < 0.0 || n > 14.0 || (n > 1.0 && n < 4.0) || (n > 8.0 && n < 13.0)) return 0.0;
    float gap = n < 1.5 ? -99.0 : n < 4.5 ? 10.6 : n < 5.5 ? 9.0 : n < 6.5 ? 6.5 : -99.0; // to the south-west only
    return n > 6.5 && n < 9.0 ? step(6.0, x) : 1.0 - step(abs(x - gap), 0.55);
  }
  vec3 kuggenSlabs(inout vec3 colour, vec4 blotch) {
    vec2 from = vStreet - ${vec(BEND)}, out_ = vStreet - ${vec(KUGGEN_MIDDLE)};
    float past = dot(out_, ${vec(FAR)}) - ${f(FAR_FROM)};
    bool strip = past > 0.0, west = ${f(AXIS[0])} * from.y - ${f(AXIS[1])} * from.x > 0.0;
    mat2 m = strip ? mat2(${f(-FAR[1])}, ${f(FAR[0] / 0.35)}, ${f(FAR[0])}, ${f(FAR[1] / 0.35)}) : west ? ${skew(WEST)} : ${skew(EAST)};
    vec2 at = m * (strip ? out_ - ${vec(FAR.map((v) => v * FAR_FROM))} : from), wide = abs(m * px_) + abs(m * py_);
    at.y += 0.5; // the nearest line: row 0
    float row = floor(at.y), up = at.y - row;
    vec2 cell = vec2(floor(at.x / 0.35), row), in_ = vec2(at.x / 0.35 - cell.x, up);
    // This row and the one nearest to the pixel, each by its part of it. Far away the lines grow dim instead of flickering.
    float side = up > 0.5 ? 1.0 : -1.0, soft = max(wide.y, 0.003), run = west ? at.x : -at.x;
    vec2 pair = strip ? vec2(step(mod(row, 4.0), 0.5), step(mod(row + side, 4.0), 0.5)) : vec2(kuggenLine(row, run), kuggenLine(row + side, run));
    float other = 0.5 * (1.0 - smoothstep(0.0, 0.5 * soft, 0.5 - abs(up - 0.5))), white = mix(pair.x, pair.y, other);
    white = mix(white, strip ? 0.25 : max(pair.x, pair.y) * 0.4, smoothstep(0.8, 2.5, wide.y));
    float pick = mix(pierDice(cell), 0.5, smoothstep(0.4, 1.2, wide.y)), blur = 0.5 * (wide.x / 0.35 + wide.y);
    float edge = min(min(in_.x, 1.0 - in_.x), min(in_.y, 1.0 - in_.y));
    float joint = mix(min(0.95, 0.5 + 3.0 * blur), 1.0, smoothstep(0.006, 0.02 + blur, edge));
    colour = mix(mix(vec3(0.15, 0.143, 0.137), vec3(0.172, 0.158, 0.146), pick), vec3(0.5, 0.49, 0.465), white);
    vec3 tone = vec3(0.86 + 0.28 * texture2D(pattern, vStreet * 0.71).r);
    slope = vec2(0.0); rough = 0.8;
    float on = photoOn * photoReady(6);
    if (on > 0.0) { // each slab is cut from another one of the picture, which are 60 cm square
      vec2 cut = 0.6 * floor(3.0 * vec2(pierDice(cell + 5.0), pierDice(cell + 11.0))) + 0.12 + in_ * 0.35;
      Photo p = photoPick(6, cut, px_, py_);
      tone = mix(tone, p.tint, on); slope = -p.tilt * on; rough = mix(rough, p.roughness, on);
    }
    return tone * joint * (0.88 + 0.24 * pick) * (0.76 + 0.24 * blotch.x + 0.24 * blotch.y);
  }`;
