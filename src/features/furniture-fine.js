// Lamps and benches as they look from a few steps away. furniture.js uses these near the camera and its simple models
// further off, so both have the same size and place. Fronts face +z, origin on the ground.
import { model, box, cyl } from './street-models.js';
import { pole, plate, tube, weathered } from './street-models-fine.js';

const STEEL = '#868d92', HEAD = '#565d62', IRON = '#2c3431', LENS = '#f3ead2', GLASS = '#efeee8', BOLT = '#9aa1a6', DARK = '#1f2523';

/** Marks what shines at night by a colour four times too bright; `shining` turns that back. */
function lit(T, geo, glass = LENS) {
  const c = geo.attributes.color.array, l = new T.Color(glass);
  for (let i = 0; i < c.length; i += 3) if (Math.abs(c[i] - l.r) + Math.abs(c[i + 1] - l.g) + Math.abs(c[i + 2] - l.b) < 1e-4) { c[i] *= 4; c[i + 1] *= 4; c[i + 2] *= 4; }
  return geo;
}
/** Lets the marked parts of a material with vertex colours shine; `night` is a uniform, 0 to 1. */
export function shining(material, night) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey.call(material);
  material.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.uniforms.uNight = night;
    shader.fragmentShader = 'uniform float uNight;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (vColor.r > 1.5) { diffuseColor.rgb *= 0.25; totalEmissiveRadiance += uNight * vec3(1.0, 0.62, 0.28); }`);
  };
  material.customProgramCacheKey = () => `${key}|shining`;
  return material;
}

/** Two heavy grey beams side by side on two timber blocks, without a back, as on the quay by the museum ships. */
export function beamBench(T) {
  const parts = [];
  for (const [d, z] of [[0, -0.135], [0.05, 0.135]]) {
    parts.push([plate(T, 2.1, 0.17, 0.235, 0.018, d - 0.025, 0.415, z - 0.1175, 0.012), z < 0 ? '#7d766b' : '#8a8377']);
    // Cracks along the grain, on top and in front.
    for (const [x, l, o] of [[-0.6, 0.7, -0.05], [0.35, 1, 0.03], [0.1, 0.5, 0.08], [-0.2, 0.9, -0.01]]) parts.push([box(T, l, 0.004, 0.006, x + d, 0.5005, z + o), '#3c3731']);
    parts.push([box(T, 1.3, 0.005, 0.004, d - 0.1, 0.43, z + Math.sign(z) * 0.119), '#3c3731']);
  }
  for (const x of [-0.72, 0.72]) parts.push([plate(T, 0.26, 0.33, 0.42, 0.02, x, 0.165, -0.21, 0.012), '#5f574c']);
  return weathered(model(T, parts), 1);
}

/** A street lamp: a tapered steel pole with a service door, an arm that bends out of it, and a flat head. */
export function lampFine(T, arm, h) {
  const r = 0.62 * Math.min(1, arm), at = [[0, h - r, 0], [0, h - r * 0.45, r * 0.1], [0, h - r * 0.1, r * 0.42], [0, h + 0.03, r], [0, h + 0.05, arm - 0.2]];
  const head = plate(T, 0.27, 0.66, 0.075, 0.1, 0, 0, 0, 0.018).rotateX(-Math.PI / 2).translate(0, h + 0.012, arm);
  const parts = [
    ...pole(T, 0.062, 0.1, h - r, STEEL).filter((_, i) => i !== 1), // without a cap: the arm goes on from here
    [cyl(T, 0.068, 0.068, 0.12, 12, 0, h - r, 0), HEAD],
    [tube(T, at, 0.045, 14, 8), STEEL],
    [head, HEAD],
    [cyl(T, 0.05, 0.05, 0.16, 10, 0, 0, 0).rotateX(Math.PI / 2).translate(0, h + 0.05, arm - 0.36), DARK],
    [plate(T, 0.2, 0.46, 0.012, 0.03, 0, 0, 0).rotateX(Math.PI / 2).translate(0, h + 0.008, arm + 0.02), LENS],
    [plate(T, 0.09, 0.34, 0.03, 0.02, 0, 0.95, 0.066), '#7a8186'], // service door
    [new T.CylinderGeometry(0.009, 0.009, 0.01, 6).rotateX(Math.PI / 2).translate(0, 1.07, 0.098), DARK],
    [box(T, 0.05, 0.07, 0.004, 0, 1.75, 0.093), '#e3c13a'], [box(T, 0.032, 0.008, 0.002, 0, 1.76, 0.096), DARK], [box(T, 0.032, 0.008, 0.002, 0, 1.74, 0.096), DARK], // its number
  ];
  for (let i = -2; i <= 2; i++) parts.push([box(T, 0.012, 0.022, 0.3, i * 0.04, h + 0.095, arm + 0.06), DARK]); // cooling fins
  return weathered(lit(T, model(T, parts)), h);
}

/** A highway lamp: a high galvanised pole with a thin rising arm to the front (1) or the back (-1), and small bell-shaped heads. */
export function highLampFine(T, arm, h, sides) {
  const ZINC = '#979ea2', BELL = '#8b9296';
  const bell = [[0.245, 0], [0.25, 0.02], [0.215, 0.09], [0.15, 0.17], [0.1, 0.24], [0.085, 0.31], [0, 0.33]].map(([r, y]) => new T.Vector2(r, y));
  const parts = [
    ...pole(T, 0.062, 0.12, h + 0.12, ZINC),
    [plate(T, 0.1, 0.4, 0.03, 0.02, 0, 0.9, 0.1), '#7a8186'], // service door
    [box(T, 0.05, 0.07, 0.004, 0, 1.75, 0.112), '#e3c13a'], // its number
  ];
  for (const s of sides) parts.push(
    [tube(T, [[0, h - 0.35, 0], [0, h - 0.02, s * 0.35], [0, h + 0.2, s * 0.95], [0, h + 0.27, s * arm]], 0.034, 12, 7), ZINC],
    [new T.LatheGeometry(bell, 14).translate(0, h, s * arm), BELL],
    [new T.CircleGeometry(0.235, 14).rotateX(Math.PI / 2).translate(0, h + 0.006, s * arm), LENS],
  );
  return weathered(lit(T, model(T, parts)), h);
}

/** A park lantern of cast iron: a turned foot, and a six-sided glass under a hat. */
export function lanternFine(T, { iron = IRON, hood = iron, size = 1 } = {}) {
  const turned = [[0.19, 0], [0.19, 0.05], [0.15, 0.08], [0.14, 0.34], [0.155, 0.37], [0.155, 0.41], [0.1, 0.48], [0.082, 0.6], [0.075, 1.1], [0.09, 1.13], [0.09, 1.17], [0.068, 1.2],
    [0.052, 3.4], [0.075, 3.44], [0.075, 3.48], [0.05, 3.52], [0.05, 3.72], [0.09, 3.8], [0.135, 3.84], [0.135, 3.87], [0, 3.87]];
  const hat = [[0.31, 4.27], [0.31, 4.295], [0.2, 4.37], [0.12, 4.42], [0.1, 4.48], [0.1, 4.5], [0.03, 4.53], [0.02, 4.57], [0.035, 4.6], [0, 4.64]];
  const lathe = (p, n) => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), n);
  const parts = [
    [lathe(turned, 14), iron], [lathe(hat, 12), hood], [new T.CircleGeometry(0.31, 12).rotateX(Math.PI / 2).translate(0, 4.272, 0), DARK],
    [new T.CylinderGeometry(0.2, 0.12, 0.4, 6, 1, true).translate(0, 4.07, 0), LENS],
  ];
  for (let i = 0; i < 8; i++) { // ribs on the foot
    const a = (i / 8) * Math.PI * 2;
    parts.push([box(T, 0.018, 0.24, 0.014, 0, 0.21, 0.147).rotateY(a), DARK]);
  }
  for (let i = 0; i < 6; i++) { // bars at the corners of the glass
    const a = (i / 6) * Math.PI * 2;
    parts.push([new T.BoxGeometry(0.018, 0.42, 0.018).rotateX(0.197).translate(0, 4.07, 0.166).rotateY(a), iron]);
  }
  for (const [r, y] of [[0.125, 3.88], [0.205, 4.262]]) parts.push([new T.TorusGeometry(r, 0.014, 4, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 6 + Math.PI / 2).translate(0, y, 0), iron]);
  parts.push([tube(T, [[-0.24, 3.62, 0], [0, 3.62, 0], [0.24, 3.62, 0]], 0.012, 1, 6), iron]); // the bar for the lamplighter's ladder
  return weathered(lit(T, model(T, parts)), 4.6).scale(size, size, size);
}

/** Järntorget's tall mast: a stepped iron foot, four bell lamps on curved arms, and a spike on top. arm: m to a lamp, h: height of its glass. */
export function mastFine(T, arm, h) {
  const lathe = (p, n) => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), n), top = h + 0.75;
  const parts = [
    [lathe([[0.4, 0], [0.4, 0.14], [0.33, 0.16], [0.33, 0.3], [0.25, 0.33], [0.19, 0.42], [0.18, 1.05], [0.215, 1.1], [0.215, 1.16], [0.135, 1.26], [0.115, 2.5], [0.14, 2.54], [0.14, 2.61], [0.105, 2.66]], 14), IRON],
    [lathe([[0.105, 2.66], [0.07, h - 0.3], [0.1, h - 0.26], [0.1, h - 0.18], [0.07, h - 0.14], [0.066, top - 0.12], [0.12, top - 0.05], [0.12, top + 0.05], [0.05, top + 0.12]], 12), IRON],
    [lathe([[0.05, top + 0.12], [0.075, top + 0.22], [0.03, top + 0.3], [0.018, top + 0.62], [0, top + 0.85]], 10), IRON], // the spike
  ];
  for (let i = 0; i < 8; i++) parts.push([box(T, 0.022, 0.5, 0.016, 0, 0.74, 0.186).rotateY((i / 8) * Math.PI * 2), DARK]); // ribs on the foot
  const bell = [[0.235, 0], [0.245, 0.02], [0.22, 0.1], [0.14, 0.22], [0.09, 0.3], [0.075, 0.4], [0.035, 0.44], [0.03, 0.5]];
  for (let i = 0; i < 4; i++) for (const [g, hex] of [
    [tube(T, [[0, h - 0.22, 0.06], [0, h + 0.18, arm * 0.3], [0, h + 0.62, arm * 0.62], [0, h + 0.7, arm * 0.86], [0, h + 0.48, arm]], 0.026, 14, 6), IRON],
    [tube(T, [[0, h + 0.62, 0.06], [0, h + 0.5, arm * 0.26], [0, h + 0.6, arm * 0.58]], 0.016, 8, 5), IRON], // the stay above
    [lathe(bell, 16).translate(0, h, arm), IRON],
    [new T.SphereGeometry(0.17, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.55, 1).translate(0, h + 0.03, arm), LENS], // the glass bulges out below
    [new T.CircleGeometry(0.235, 16).rotateX(Math.PI / 2).translate(0, h + 0.022, arm), '#dfe0da'],
  ]) parts.push([g.rotateY((i * Math.PI) / 2), hex]);
  return weathered(lit(T, model(T, parts)), h);
}

/** Among the post-war blocks: a white glass globe on a plain galvanised post with a service door, the lower part thicker. */
export function globeFine(T) {
  const parts = [
    ...pole(T, 0.055, 0.055, 1.25, STEEL).filter((_, i) => i !== 1),
    [cyl(T, 0.038, 0.055, 0.05, 12, 0, 1.275, 0), STEEL], // where it narrows
    [cyl(T, 0.038, 0.038, 2.2, 12, 0, 2.4, 0), STEEL],
    [cyl(T, 0.085, 0.05, 0.07, 16, 0, 3.5, 0), DARK], [cyl(T, 0.1, 0.1, 0.03, 16, 0, 3.545, 0), '#4a5054'], // the holder of the glass
    [new T.SphereGeometry(0.225, 20, 14).translate(0, 3.74, 0), GLASS],
    [plate(T, 0.062, 0.3, 0.014, 0.012, 0, 0.8, 0.048), '#7a8186'], // service door
    [new T.CylinderGeometry(0.008, 0.008, 0.01, 6).rotateX(Math.PI / 2).translate(0, 0.9, 0.066), DARK],
    [box(T, 0.045, 0.06, 0.004, 0, 1.6, 0.039), '#e3c13a'], [box(T, 0.028, 0.008, 0.002, 0, 1.6, 0.042), DARK], // its number
  ];
  return weathered(lit(T, model(T, parts), GLASS), 3.96);
}

/** Only in Trädgårdsföreningen: a turned cast iron post, dark red, thinner towards the top, and a white globe carried by green iron leaves. */
export function gardenFine(T) {
  const lathe = (p, n) => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), n), WINE = '#4a1c1c', LEAF = '#2f4a33';
  const parts = [
    [lathe([[0.18, 0], [0.18, 0.05], [0.14, 0.09], [0.125, 0.3], [0.145, 0.34], [0.145, 0.38], [0.09, 0.46], [0.07, 0.62], [0.066, 0.95], [0.088, 0.98], [0.088, 1.02], [0.06, 1.06],
      [0.034, 3.26], [0.055, 3.3], [0.055, 3.34], [0.03, 3.38], [0.03, 3.6], [0, 3.62]], 14), WINE],
    [new T.SphereGeometry(0.22, 20, 14).translate(0, 3.86, 0), GLASS], [cyl(T, 0.03, 0.03, 0.05, 10, 0, 4.09, 0), LEAF],
  ];
  for (let i = 0; i < 8; i++) { // four leaves that hold the glass, four short ones that curl outwards between them, and four at the foot of the shaft
    const long = i % 2 === 0, bend = long ? [[0.03, 3.5], [0.1, 3.58], [0.19, 3.68], [0.232, 3.8], [0.225, 3.92], [0.25, 3.98]] : [[0.03, 3.46], [0.1, 3.51], [0.17, 3.56], [0.215, 3.57]];
    parts.push([leaf(T, bend, long ? 0.05 : 0.04).rotateY((i * Math.PI) / 4), LEAF]);
    if (long) parts.push([leaf(T, [[0.07, 1.04], [0.085, 1.16], [0.08, 1.3], [0.1, 1.36]], 0.035).rotateY((i * Math.PI) / 4), LEAF]);
  }
  return weathered(lit(T, model(T, parts), GLASS), 4.12);
}

/** An iron leaf along points [distance from the axis, height]: widest a third of the way up, pointed, seen from both sides. */
function leaf(T, points, half) {
  const at = [], n = points.length - 1, ends = points.map(([r, y], i) => { const w = half * Math.sin(Math.PI * Math.min(1, 0.18 + (0.82 * i) / n) ** 0.8); return [[-w, y, r], [0, y - 0.008, r + 0.012], [w, y, r]]; });
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
    const a = ends[i][k], b = ends[i][k + 1], c = ends[i + 1][k], d = ends[i + 1][k + 1];
    at.push(...a, ...b, ...d, ...a, ...d, ...c, ...a, ...d, ...b, ...a, ...c, ...d);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
  g.computeVertexNormals();
  return g;
}

/** A plain lamp of the 1950s and 60s: a steel post in two widths, opal glass, and a flat dome that is white underneath. */
export function domeFine(T) {
  const lathe = (p, n) => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), n);
  return weathered(lit(T, model(T, [
    [lathe([[0.062, 0], [0.062, 1.15], [0.044, 1.2], [0.04, 3.9], [0.07, 3.92], [0.07, 3.96], [0, 3.96]], 12), STEEL],
    [lathe([[0.1, 3.95], [0.125, 4.02], [0.125, 4.18]], 14), LENS],
    [lathe([[0.33, 4.18], [0.335, 4.195], [0.27, 4.245], [0.15, 4.29], [0.04, 4.305], [0, 4.305]], 20), STEEL],
    [new T.CircleGeometry(0.33, 20).rotateX(Math.PI / 2).translate(0, 4.182, 0), '#dfe0da'],
    [plate(T, 0.075, 0.3, 0.02, 0.012, 0, 0.62, 0.056), '#7a8186'], // service door
    [new T.CylinderGeometry(0.007, 0.007, 0.008, 6).rotateX(Math.PI / 2).translate(0, 0.74, 0.078), DARK],
  ])), 4.3);
}

/** A park bench: wooden slats on two cast iron sides with arm rests. White slats take the instance colour. */
export function benchFine(T) {
  const parts = [], TONE = ['#ffffff', '#e9e9e9', '#f6f6f6', '#dedede', '#efefef'];
  const slat = (w, d, y, z, tilt, i) => {
    parts.push([plate(T, 1.8, w, d, 0.012, 0, 0, -d / 2, 0.005).rotateX(tilt).translate(0, y, z), TONE[i % 5]]);
    // Two bolts at each side.
    for (const x of [-0.72, 0.72]) parts.push([new T.CylinderGeometry(0.011, 0.011, 0.006, 6).rotateX(Math.PI / 2).translate(x, 0, d / 2 + 0.002).rotateX(tilt).translate(0, y, z), BOLT]);
  };
  const SEAT = [[0.205, 0.452, -1.42], [0.105, 0.458, -1.57], [0.005, 0.455, -1.6], [-0.095, 0.446, -1.66], [-0.19, 0.434, -1.7]];
  SEAT.forEach(([z, y, tilt], i) => slat(0.085, 0.034, y, z, tilt, i));
  [[0.57, -0.253], [0.675, -0.274], [0.78, -0.297], [0.885, -0.323]].forEach(([y, z], i) => slat(0.085, 0.03, y, z, -0.22, i + 2));
  for (const x of [-0.72, 0.72]) {
    const bar = (points, r, n) => parts.push([tube(T, points.map(([z, y]) => [x, y, z]), r, n, 6), IRON]);
    bar([[0.27, 0.02], [0.225, 0.12], [0.2, 0.28], [0.225, 0.43]], 0.021, 8); // front leg
    bar([[-0.36, 0.02], [-0.29, 0.14], [-0.235, 0.32], [-0.26, 0.5], [-0.315, 0.72], [-0.365, 0.94]], 0.021, 12); // back leg and back
    bar([[-0.24, 0.41], [-0.08, 0.418], [0.08, 0.43], [0.225, 0.43]], 0.02, 6); // under the seat
    bar([[-0.235, 0.28], [0, 0.2], [0.2, 0.27]], 0.013, 8); // brace
    bar([[-0.3, 0.66], [-0.1, 0.69], [0.12, 0.69], [0.25, 0.655], [0.262, 0.58], [0.225, 0.43]], 0.018, 14); // arm rest
    for (const z of [0.27, -0.36]) parts.push([cyl(T, 0.04, 0.045, 0.022, 10, x, 0.011, z), IRON]);
  }
  return weathered(model(T, parts), 1);
}
