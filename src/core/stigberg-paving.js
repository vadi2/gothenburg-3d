// The square between the rows of limes at Stigbergstorget: a grid of squares of round cobbles in a field of small worn setts, laid in the 1960s.
// Place and pitch after the city's aerial photo of 2025, stones after its report on the square (docs/reference/stigbergstorget.md).
// Used by street-surfaces.js, whose lay() and bumps it needs. In world metres, z = -north.
const f = (v) => v.toFixed(4), vec = (v) => `vec2(${v.map(f)})`;
const COBBLED = [-1958.42, 929.02], ALONG = [0.9272, -0.3746]; // the middle of one square of cobbles; along the tram stop
const PITCH = 3.75, HALF = 1.12; // m from square to square, as read off thirteen of them; half of one

export const STIGBERG_PAVING = /* glsl */`
  vec3 stigbergSetts(inout vec3 colour, vec4 blotch) {
    const vec2 dir = ${vec(ALONG)};
    vec2 to = vStreet - ${vec(COBBLED)}, at = vec2(dot(to, vec2(-dir.y, dir.x)), dot(to, dir)), wide = fwidth(at);
    // How far inside the nearest square of cobbles, m; stone by stone at the edge. From far away only the mean is left.
    vec4 mixed = texture2D(noise, vStreet * 0.45);
    vec2 off = abs(at - ${f(PITCH)} * floor(at / ${f(PITCH)} + 0.5));
    float size = max(wide.x, wide.y), inside = ${f(HALF)} - max(off.x, off.y) + 0.08 * (mixed.y - 0.5);
    float share = mix(smoothstep(-0.5 * size - 0.01, 0.5 * size + 0.01, inside), ${f((2 * HALF / PITCH) ** 2)}, smoothstep(1.2, 3.5, size));
    bool cobbled = share > 0.5;
    colour = mix(mix(vec3(0.3, 0.287, 0.267), vec3(0.325, 0.298, 0.268), mixed.x), mix(vec3(0.21, 0.194, 0.174), vec3(0.232, 0.19, 0.163), mixed.x), share);
    slope = (texture2D(bumps, at * 0.4167).ba - 0.5) * 0.8;
    float stone = texture2D(pattern, at * 0.4167).b;
    rough = 0.95 - 0.5 * stone;
    vec3 tone = vec3(0.4 + 0.85 * stone);
    int laying = cobbled ? 7 : 3; float on = photoOn * photoReady(laying);
    if (on > 0.0) tone = mix(tone, SETTS * lay(laying, at, dir), on);
    return tone * (0.7 + 0.3 * blotch.x + 0.3 * blotch.y);
  }`;
