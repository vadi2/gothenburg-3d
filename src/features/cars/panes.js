// The panes of cars close by: the black edge printed on the glass, with round corners, and the slight bulge that makes a pane
// mirror a whole row of houses instead of one spot of the sky. Each point of a pane carries in `hub` where it lies:
// x, y from the middle in metres, and z = half the width in whole centimetres + half the height in metres, + 1000 on a screen.

/**
 * vs: the points along the cabin; panes: { from, to } between them; shell(t, s): a point of the glass; low, high(t): its edges;
 * end: the last t. Panes that begin at 0 or finish at `end` are halves of the front and rear screen, mirrored at the middle of the car. Gives place() for Mesher.grid.
 */
export function onPane(vs, panes, shell, low, high, end, rows) {
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), about = new Map();
  const measure = (p) => {
    const at = new Map(), inside = vs.filter((t) => t > p.from - 1e-3 && t < p.to + 1e-3), mid = (t) => shell(t, (low(t) + high(t)) / 2);
    let long = 0, before = null, tall = 0;
    for (const t of inside) { if (before !== null) long += far(mid(before), mid(t)); at.set(t, long); before = t; tall = Math.max(tall, far(shell(t, low(t)), shell(t, high(t)))); }
    const front = p.from < 1e-3, rear = p.to > end - 1e-3, screen = front || rear;
    return { at, zero: front ? 0 : rear ? long : long / 2, size: (screen ? 1000 : 0) + Math.round(screen ? long * 100 : long * 50) + Math.min(tall / 2, 0.99), tall: tall / 2 };
  };
  return (i, j, u, v) => {
    const t = (vs[i] + vs[i + 1]) / 2, p = panes.find((q) => t > q.from && t < q.to);
    if (!about.has(p)) about.set(p, measure(p));
    const { at, zero, size, tall } = about.get(p);
    return [at.get(vs[u]) - zero, (rows[v] * 2 - 1) * tall, size];
  };
}

export const PANE_VERTEX_PARS = `
varying vec3 vOnPane;
varying vec3 vOnCar; // from the middle of the car, as the world lies`;

/** After beginnormal_vertex, with P set (color_vertex): bent across and upwards, like real glass. */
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
if (vOnPane.z > 0.5) {
  bool screen = vOnPane.z > 999.0;
  vec2 size = vec2(mod(floor(vOnPane.z), 1000.0) * 0.01, fract(vOnPane.z));
  float rim = screen ? 0.035 : 0.014, r = screen ? 0.07 : 0.045;
  vec2 q = abs(vOnPane.xy) - size + rim + r;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r, e = max(fwidth(d), 1e-4);
  float printed = clamp(d / e + 0.5, 0.0, 1.0);
  if (screen) {
    printed = max(printed, 0.75 * smoothstep(-0.03, 0.0, d)); // dots that grow together
    diffuseColor.a *= 0.5; // clear glass; the side windows are tinted
  }
  diffuseColor = mix(diffuseColor, vec4(vec3(0.004), 1.0), printed);
}`;
