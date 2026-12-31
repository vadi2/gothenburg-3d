// The floors of known squares that are not grey setts between pale slabs: their stones, the net of bands or lines on them and their colours, read off the city's aerial photo of 2025 (Ortofoto, CC0),
// where the nets of Kungsportsplatsen and Drottningtorget were fitted by calculation, to about 0.2 m. Colours: those of the photo, times 0.6, as bright as the other squares of the game.
// Used by street-stone.js (which squares) and street-surfaces.js (how they look). No three.js here: the workers use this too.
const KUNGSPORT = { field: [0.335, 0.312, 0.262], line: [0.25, 0.222, 0.198], slabs: true, wide: 1.1 };
/**
 * mid: the mean of the outline's corners in landuse.json; also: of further pieces of the same square. from: the point the net is measured from.
 * near: the floor laid at a place is that of the square whose mid is nearest; this point instead of mid, where the line halfway would cut a square.
 * nets: [direction in degrees from east to south, m from line to line, m of the first beside `from`]. wide: of a line, m. slabs: the fields are slabs and the lines setts, not the other way round.
 * edge: a point on the net's edge and the direction (x, z) that it lies in; beyond there are setts of the lines' colour alone.
 * greys: instead of lines, pieces of the lines' stone: [middle, half its size], across the direction of nets[0] and against it, m from `from`.
 */
export const NETS = [
  { mid: [207.2, 317.4], from: [180, 287], nets: [[140.75, 6.05, 2.47], [51.25, 6, 5.75]], edge: [157.3, 285, 0.96, -0.28], ...KUNGSPORT }, // Kungsportsplatsen
  { mid: [123.2, 329.2], near: [94, 331], from: [118, 333], nets: [[140.75, 6.45, 2.47], [51.25, 6.45, 1.06]], ...KUNGSPORT }, // its part west of the street
  { mid: [351.3, -86.1], also: [[440.8, -91.3]], from: [395, -83], nets: [[163.25, 5, 1.17], [72.75, 6.75, 3.58]], field: [0.315, 0.272, 0.238], line: [0.25, 0.236, 0.222], wide: 0.45 }, // Drottningtorget
  { mid: [-826.2, 836], from: [-826, 836], nets: [[168, 7, 0]], field: [0.212, 0.188, 0.166], line: [0.262, 0.245, 0.222], wide: 0.38 }, // Järntorget: one field of setts, the lines hardly seen
  { mid: [-231.3, -374.7], from: [-200, -480], nets: [[92, 9.3, 4]], field: [0.268, 0.224, 0.197], line: [0.2, 0.178, 0.165], wide: 0.28 }, // the opera's quay
  // Götaplatsen, in the frame of landmarks-city/gotaplatsen.js: pale slabs with pieces of grey setts. The dark field round Poseidon is darkField() in street-surfaces.js.
  { mid: [772, 1135.9], also: [[785.0, 1106.0], [742.6, 1139.8]], from: [805.49, 1173.34], nets: [[52.31, 1e4, 5e3]], field: [0.325, 0.318, 0.268], line: [0.215, 0.202, 0.196], slabs: true, wide: 1,
    greys: [[-20.5, 48, 4.1, 4.9], [-0.2, 42.7, 19, 1.7], [0.2, 50.4, 0.95, 8], [0, 36.8, 1.05, 4.2], [10.6, 46.2, 6.1, 1.6], [5.6, 37.4, 1, 1.4], [-17, 70.5, 2.2, 1.3], [-23.5, 90.5, 4.3, 3.4], [-30.2, 65, 1.3, 12]] },
];
/** The middles of all their pieces, for squareRed() of street-stone.js. */
export const NET_MIDDLES = NETS.flatMap(({ mid, also = [] }) => [mid, ...also]);

const f = (v) => v.toFixed(4), vec = (...v) => `vec${v.length}(${v.map(f)})`;
const family = ([deg, apart, first] = [0, 1e4, 5e3]) => { const t = (deg * Math.PI) / 180; return vec(-Math.sin(t), Math.cos(t), apart, first); }; // across the lines, then as in nets
const pieces = ({ greys }) => greys ? `vec2 q = vStreet - from; q = vec2(dot(q, one.xy), dot(q, vec2(-one.y, one.x))); ${greys.map((g) => `piece = max(piece, inPiece(q, ${vec(...g)}, soft));`).join(' ')} ` : '';
/** Needs slabRows() and settsOrCobbles() of street-surfaces.js. */
export const SQUARE_NETS = /* glsl */`
  // How far at lies from the nearest line of a family, m.
  float offLine(vec2 at, vec4 family) { return abs(fract((dot(at, family.xy) - family.w) / family.z + 0.5) - 0.5) * family.z; }
  // 1 within a piece round box.xy with half the size box.zw.
  float inPiece(vec2 at, vec4 box, float soft) { vec2 out_ = abs(at - box.xy) - box.zw; return 1.0 - smoothstep(-soft, soft, max(out_.x, out_.y)); }
  vec3 netFloor(inout vec3 colour, vec4 blotch) {
    vec2 px = fwidth(vStreet); float soft = 0.5 * (px.x + px.y) + 0.004;
    // Of the nearest square, as in NETS:
    vec2 from = vec2(0.0); vec4 one = vec4(0.0), two = one, edge = one; vec3 field = vec3(0.0), line = field; float wide = 1.0, nearest = 1e9, piece = 0.0; bool slabs = false;
    ${NETS.map((n) => `{ vec2 to = vStreet - ${vec(...(n.near ?? n.mid))}; float d = dot(to, to); if (d < nearest) { nearest = d; from = ${vec(...n.from)}; one = ${family(n.nets[0])}; two = ${family(n.nets[1])};
      edge = ${n.edge ? vec(...n.edge) : 'vec4(0.0)'}; field = ${vec(...n.field)}; line = ${vec(...n.line)}; wide = ${f(n.wide / 2)}; slabs = ${!!n.slabs}; piece = 0.0; ${pieces(n)}} }`).join('\n    ')}
    vec2 at = vStreet - from;
    float off = min(offLine(at, one), offLine(at, two)), on = max(piece, 1.0 - smoothstep(wide - soft, wide + soft, off));
    float beyond = smoothstep(-0.02 - soft, 0.02 + soft, dot(vStreet - edge.xy, -edge.zw)) * step(0.5, dot(edge.zw, edge.zw)), setts = slabs ? max(on, beyond) : 1.0 - on;
    float trodden = 0.66 + 0.35 * blotch.x + 0.35 * blotch.y;
    // The setts run along the first family, the slabs across it; m: across their rows and along them.
    vec2 dir = vec2(one.y, -one.x), m = vec2(dot(at, one.xy), dot(at, dir));
    vec3 tone = vec3(0.0); vec2 tilt = vec2(0.0); float shine = 0.0, shade = 0.0;
    if (setts > 0.0) {
      vec4 mixed = texture2D(noise, m * 0.45); // from different quarries, side by side
      vec3 stone = (slabs ? line : field) * mix(vec3(0.9, 0.92, 0.94), vec3(1.1, 1.07, 1.04), mixed.x);
      vec2 rows = m + vec2(0.05 * sin(m.y * 0.7 + 2.0 * sin(m.x * 0.1)) + 0.03 * sin(m.y * 1.3 + m.x * 0.17), 0.0); // laid by hand
      tone = settsOrCobbles(false, rows, dir, rows) * trodden * stone * setts;
      tilt = slope * setts; shine = rough * setts; shade = nook * setts;
    }
    if (setts < 1.0) {
      vec3 own;
      tone += slabRows(own, m, dir, 0.75 + 0.25 * trodden, slabs ? vec2(0.7, 0.7) : vec2(1.2, 2.0 * wide)) * (slabs ? field : line) * (1.0 - setts);
      tilt += slope * (1.0 - setts); shine += rough * (1.0 - setts); shade += nook * (1.0 - setts);
    }
    slope = tilt; rough = shine; nook = shade; colour = vec3(1.0);
    return tone;
  }`;
