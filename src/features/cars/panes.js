// The panes of cars close by: the black edge printed on the glass, with round corners, and the slight bulge that makes a pane
// mirror a whole row of houses instead of one spot of the sky. Each point of a pane carries in `hub` where it lies:
// x, y from the middle in metres, and z = half the width in whole centimetres + half the height in metres.

/**
 * vs: the points along the cabin; panes: { from, to } between them; shell(t, s): a point of the glass; low, high(t): its edges;
 * end: the last t. Panes that begin at 0 or end there are halves, mirrored at the middle of the car. Gives place() for Mesher.grid.
 */
export function onPane(vs, panes, shell, low, high, end, rows) {
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), about = new Map();
  const measure = (p) => {
    const at = new Map(), inside = vs.filter((t) => t > p.from - 1e-3 && t < p.to + 1e-3), mid = (t) => shell(t, (low(t) + high(t)) / 2);
    let long = 0, before = null, tall = 0;
    for (const t of inside) { if (before !== null) long += far(mid(before), mid(t)); at.set(t, long); before = t; tall = Math.max(tall, far(shell(t, low(t)), shell(t, high(t)))); }
    const half = p.from < 1e-3 || p.to > end - 1e-3, zero = p.from < 1e-3 ? 0 : p.to > end - 1e-3 ? long : long / 2;
    return { at, zero, wide: half ? long : long / 2, tall: Math.min(tall / 2, 0.99) };
  };
  return (i, j, u, v) => {
    const t = (vs[i] + vs[i + 1]) / 2, p = panes.find((q) => t > q.from && t < q.to);
    if (!p) return [0, 0, 0];
    if (!about.has(p)) about.set(p, measure(p));
    const { at, zero, wide, tall } = about.get(p);
    return [(at.get(vs[u]) ?? 0) - zero, (rows[v] * 2 - 1) * tall, Math.max(1, Math.round(wide * 100)) + tall];
  };
}

export const PANE_VERTEX_PARS = `
varying vec3 vOnPane;
varying vec3 vOnCar; // from the middle of the car, as the world lies`;

/** After beginnormal_vertex: bent across and upwards, like real glass. */
export const PANE_NORMAL = `
vOnPane = P == P_GLOSSY ? hub : vec3(0.0);
if (vOnPane.z > 0.0) {
  objectNormal += vec3(0.22 * position.x * abs(objectNormal.z), 0.09 * hub.y / fract(hub.z), 0.05 * position.z * abs(objectNormal.x));
  objectNormal = normalize(objectNormal);
}`;

export const PANE_PARS = `
varying vec3 vOnPane;
varying vec3 vOnCar;
/** The street stands some eight metres off: each spot of the car sees another part of it. Houses are higher here than in the photo. */
vec3 fromCar(vec3 to) { return normalize(vec3(to.x, to.y > 0.0 ? to.y * 0.7 : to.y, to.z) * 8.0 + vOnCar); }`;

/** How much of the printed edge covers this spot. */
export const PANE_EDGE = `
float printed = 0.0;
if (vOnPane.z > 0.5) {
  vec2 size = vec2(floor(vOnPane.z) * 0.01, fract(vOnPane.z));
  bool screen = size.x > 0.54;
  float rim = screen ? 0.035 : 0.014, r = screen ? 0.07 : 0.045;
  vec2 q = abs(vOnPane.xy) - size + rim + r;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r, e = max(fwidth(d), 1e-4);
  printed = clamp(d / e + 0.5, 0.0, 1.0);
  if (screen) printed = max(printed, 0.75 * smoothstep(-0.03, 0.0, d)); // dots that grow together
  if (screen) diffuseColor.a *= 0.5; // the law wants it clear; the others are tinted
  diffuseColor = mix(diffuseColor, vec4(vec3(0.004), 1.0), printed);
}`;
