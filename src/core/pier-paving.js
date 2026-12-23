// The ground of Stenpiren, after a photo (docs/reference/harbour.md): smooth pale slabs of 0.4 by 1 m, with bands of dark slabs
// across the pier like a barcode. They lie close together at the terminal's corner and thin out towards the end of the pier;
// a strip of short ones runs along the glass front. Used by street-surfaces.js; the square's outline: pipeline/pier_square.py.
const f = (v) => v.toFixed(4);
const CORNER = [-536.2, 113.3], LONG = [-0.9594, -0.282], FRONT = [-0.6838, 0.7297]; // the terminal's corner; along its north wall and along its glass front
export const PIER_MIDDLE = [-545, 119];

export const PIER_PAVING = /* glsl */`
  float pierDice(vec2 c) { return fract(sin(dot(mod(c, 289.0), vec2(12.99, 78.23))) * 437.58); }
  // How dark row number \`row\` of slabs is: 0 or 1.
  float pierBand(float row, float share) { return step(pierDice(vec2(row, 3.0)), share); }
  vec3 pierSlabs(inout vec3 colour, vec4 blotch) {
    const vec2 along = vec2(${LONG.map(f)}), front = vec2(${FRONT.map(f)});
    const mat2 m = mat2(-along.y, along.x, along.x, along.y); // x: along a band, y: along the pier; its own opposite
    vec2 from = vStreet - vec2(${CORNER.map(f)}), at = m * from, wide = abs(m * px_) + abs(m * py_);
    float row = floor(at.y / 0.4), x = at.x + 0.5 * mod(row, 2.0);
    vec2 cell = vec2(floor(x), row), in_ = vec2(x - cell.x, at.y - row * 0.4);
    // Where the bands lie: all of the pier north of the terminal, and 3 m along the glass.
    float beside = dot(from, front), before = dot(from, vec2(front.y, -front.x));
    bool banded = at.x > 0.0 || (before > 3.5 && before < 6.5 && beside > -2.0 && beside < 34.0);
    float share = mix(0.56, 0.12, clamp((at.y + 20.0) / 75.0, 0.0, 1.0)), dark = 0.0;
    if (banded) {
      // The two rows nearest to this pixel, each by its part of it; far away only their mean is left.
      float side = in_.y > 0.2 ? 1.0 : -1.0, gap = 0.2 - abs(in_.y - 0.2), soft = max(wide.y, 0.002);
      dark = mix(pierBand(row, share), pierBand(row + side, share), 0.5 * (1.0 - smoothstep(0.0, 0.5 * soft, gap)));
      dark = mix(dark, share, smoothstep(0.2, 0.7, wide.y));
    }
    float pick = mix(pierDice(cell), 0.5, smoothstep(0.2, 0.6, wide.y)), edge = min(min(in_.x, 1.0 - in_.x), min(in_.y, 0.4 - in_.y)), blur = 0.5 * (wide.x + wide.y);
    float joint = mix(min(0.94, 0.5 + 8.0 * blur), 1.0, smoothstep(0.002, 0.007 + blur, edge));
    colour = mix(vec3(0.19, 0.186, 0.18), vec3(0.086, 0.082, 0.077), dark);
    vec3 tone = vec3(0.86 + 0.28 * texture2D(pattern, at * 0.71).r);
    slope = vec2(0.0); rough = 0.7;
    float on = photoOn * photoReady(6);
    if (on > 0.0) { // each slab is cut from another one of the picture, which are 60 cm square
      vec2 cut = 0.6 * floor(3.0 * vec2(pierDice(cell + 5.0), pierDice(cell + 11.0))) + 0.03 + in_ * 0.54;
      Photo p = photoPick(6, cut, m * px_ * 0.54, m * py_ * 0.54);
      tone = mix(tone, p.tint, on); slope = -(m * p.tilt) * on; rough = mix(rough, p.roughness, on);
    }
    return tone * joint * (0.88 + 0.24 * pick) * (0.76 + 0.24 * blotch.x + 0.24 * blotch.y);
  }`;
