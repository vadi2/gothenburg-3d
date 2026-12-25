// Tyres, bare plastic and the inside of a headlamp, drawn by the vehicle shader. Rubber and black plastic send back 3 to 5% of the
// light and carry dust; drawn as pure black, wheel, arch and sill run together into one dark hole.
// Paint gets the film that a wet road leaves: low on the sides, thick behind the wheels.
// vBare: on a tyre where from the hub, in radii (y, z), and 2 + metres across the tread; on plastic z = 1; in a headlamp z = 4;
// on the metal of a wheel 6, on its brake disc 8, both plus the metres it lies behind the face of the tyre (of a car's, 21 cm wide; about right for others);
// on chrome z = 12, on the glass of a door mirror 12.5, on the net in an air intake z = 14;
// on paint z = -1 and x, y where the axles are; round a gap between two doors -3 + the metres from its middle.

export const RUBBER_VERTEX_PARS = 'varying vec3 vBare; flat varying float vWorn;';
export const RUBBER_VERTEX = `
  vBare = vec3(0.0); vWorn = fract(looks * 23.0);
  if ((P == P_WHEEL || P == P_STEERED_WHEEL) && color.r > 0.006 && color.r < 0.0098 && hub.y > 0.0) vBare = vec3((position.yz - hub.yz) / hub.y, 2.0 + abs(position.x - hub.x));
  else if ((P == P_WHEEL || P == P_STEERED_WHEEL) && color.r > 0.05 && hub.y > 0.0) {
    bool disc = color.r > 0.088 && color.r < 0.1035; // DISC and RUST in traffic/models.js
    if (disc || abs(color.r - color.b) < 0.06) vBare = vec3((position.yz - hub.yz) / hub.y, (disc ? 8.0 : 6.0) + clamp(0.105 + abs(hub.x) - abs(position.x), -0.1, 0.3)); // spokes of wood stay as they are
    if (color.r > 0.575 && color.r < 0.59 || color.r > 0.48 && color.r < 0.49 && color.b > 0.528 && color.b < 0.538) { vBare.z = 12.0; vGloss = 1.3; } // CAP in body.js, the hubcap of a classic, or CHROME
  } else if (P == P_FIXED && color.r > 0.004 && color.r < 0.0048) vBare.z = 14.0; // NET in body.js
  else if (P == P_FIXED && color.r > 0.0098 && color.r < 0.016) vBare.z = 1.0;
  else if (P == P_GLOSSY && color.r > 0.022 && color.r < 0.0245 && color.b > 0.032 && color.b < 0.034) vBare.z = 4.0;
  else if (P == P_GLOSSY && color.r > 0.48 && color.r < 0.49 && color.b > 0.528 && color.b < 0.55) vBare.z = color.b < 0.538 ? 12.0 : 12.5; // CHROME and MIRROR in body.js
  if (P == P_PAINTED) {
    vBare = vec3(hub.x, hub.z, hub.y > 4.0 ? hub.y - 8.0 : -1.0); // where its axles are; 0, 0 = not on the sides
  }
  if (P == P_PAINTED || P == P_CLOTH) vColor.rgb *= 1.0 - 0.42 * smoothstep(0.4, 0.9, vColor.g); // white paint is no white sheet of paper`;

/** Needs the varyings vInside and vInto. */
export const RUBBER_PARS = `
varying vec3 vBare; flat varying float vWorn;
float bareHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float bareNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f);
  return mix(mix(bareHash(i), bareHash(i + vec2(1.0, 0.0)), f.x), mix(bareHash(i + vec2(0.0, 1.0)), bareHash(i + 1.0), f.x), f.y);
}
/** Six-sided cells 1 wide: how far p is from the nearest wall, 0 to 0.5. */
float bareCell(vec2 p) {
  const vec2 r = vec2(1.0, 1.732); vec2 a = mod(p, r) - 0.5 * r, b = mod(p - 0.5 * r, r) - 0.5 * r, g = abs(dot(a, a) < dot(b, b) ? a : b);
  return 0.5 - max(g.x, dot(g, vec2(0.5, 0.866)));
}
float bareLine(float at, float half_, float px) { return 1.0 - smoothstep(half_ - 0.5 * px, half_ + px, abs(at)); }`;

/** Changes diffuseColor; sheen: how much of the sky a dull surface sends back when seen along it. */
export const RUBBER_COLOUR = `
float sheen = 0.0, film = 0.0, alloy = 0.0, combed = 0.0, chrome = 0.0; // film: how much of the lacquer lies under dirt; alloy: of bare metal is clean; combed: turned on a lathe
if (vBare.z > 13.0) { // a net of black plastic, 12 mm deep; behind it nearly nothing
  vec3 into = normalize(vInto), flat_ = normalize(cross(dFdx(vInside), dFdy(vInside))); float ahead = dot(into, flat_);
  into = (into - flat_ * ahead) / max(abs(ahead), 0.25); // how far to the side the look gets on its way in
  vec2 front = vec2(abs(vInside.x) - vInside.z, vInside.y) / 0.019, slide = vec2(sign(vInside.x) * into.x - into.z, into.y) / 0.019 * 0.012;
  float px = length(fwidth(front)), near = 1.0 - smoothstep(0.25, 0.7, px), e = max(px, 0.03), wall = 0.0;
  for (int k = 1; k < 4; k++) wall = max(wall, (1.0 - 0.25 * float(k)) * (1.0 - smoothstep(0.05, 0.05 + e, bareCell(front + slide * float(k) / 3.0)))); // the inside of the cells
  float rib = 1.0 - smoothstep(0.08, 0.08 + e, bareCell(front));
  diffuseColor.rgb = mix(vec3(0.0125), vec3(0.004) + vec3(0.012) * wall + vec3(0.034, 0.034, 0.035) * rib, near);
  sheen = 0.05 * mix(0.3, rib, near);
} else if (vBare.z > 11.0) { // chrome has no colour of its own: all of it is what it mirrors, but for dust and small pits of rust
  float pit = smoothstep(0.72, 0.9, bareNoise(vec2(vInside.x + vInside.z, vInside.y) * 260.0)) * (1.0 - smoothstep(0.001, 0.005, length(fwidth(vInside))));
  chrome = 1.0 - (0.05 + 0.2 * vWorn) * (0.4 + 0.6 * bareNoise(vec2(vInside.x + vInside.z, vInside.y) * 9.0)) - 0.5 * vWorn * pit;
  if (vBare.z > 12.4) chrome = 0.97; // glass does not rust
  diffuseColor.rgb = mix(vec3(0.1, 0.085, 0.07), vec3(0.58, 0.59, 0.6), chrome);
} else if (vBare.z > 5.0) {
  float r = length(vBare.xy), px = fwidth(r), fine = 1.0 - smoothstep(0.002, 0.012, px);
  float dust = 0.55 * bareNoise(vBare.xy * 7.0 + vWorn * 60.0) + 0.45 * mix(0.5, bareNoise(vBare.xy * 42.0), fine);
  if (vBare.z > 7.5) { // the brake: a bright worn ring, scored all round, with rust where no pad reaches
    float worn = smoothstep(0.3, 0.315, r) * (1.0 - smoothstep(0.505, 0.515, r)), score = mix(0.5, bareNoise(vec2(r * 330.0, 2.0)), fine);
    diffuseColor.rgb = mix(vec3(0.09, 0.058, 0.041) * (0.5 + dust), vec3(0.34, 0.335, 0.33) * (0.72 + 0.5 * score), worn);
    alloy = 0.85 * worn; combed = 0.8 * worn;
  } else { // cast alloy or pressed steel: bright in front; dark, and brown with brake dust, the farther in
    float deep = vBare.z - 6.0, inside_ = smoothstep(0.02, 0.09, deep);
    float dirt = clamp((0.1 + 0.75 * vWorn) * (0.25 + 0.75 * inside_ + 0.35 * smoothstep(0.35, 0.2, r)) * (0.35 + 1.1 * dust), 0.0, 0.85);
    diffuseColor.rgb = mix(diffuseColor.rgb * 0.95, vec3(0.062, 0.052, 0.043), dirt) * mix(1.0, 0.3, smoothstep(0.02, 0.17, deep));
    alloy = 0.75 * (1.0 - dirt); combed = 0.25 * (1.0 - inside_);
  }
} else if (vBare.z > 3.5) { // the bottom of the lamp, 5 cm behind the glass: dark steps that shift as one walks past
  vec3 p = vInside + normalize(vInto) * 0.05;
  float at = p.y / 0.021, px = fwidth(at), step_ = fract(at);
  // No step is thinner than a pixel: wider and paler then, else they are broken white lines from 4 m on.
  float broad = 0.3 + 1.2 * px, rib = mix((1.0 - smoothstep(0.0, broad, step_)) * smoothstep(0.0, 0.08 + 0.6 * px, step_) * 0.3 / broad, 0.13, smoothstep(0.12, 0.4, px));
  diffuseColor.rgb = vec3(0.012, 0.013, 0.015) + vec3(0.1, 0.103, 0.108) * rib;
} else if (vBare.z > 1.5) {
  float r = length(vBare.xy), px = fwidth(r), seen = 1.0 - smoothstep(0.004, 0.02, px), a = seen > 0.0 ? atan(vBare.y, vBare.x) / 6.28318 : 0.0, wide = vBare.z - 2.0;
  float dust = 0.6 * bareNoise(vBare.xy * 5.0 + vWorn * 40.0) + 0.4 * (seen > 0.0 ? bareNoise(vBare.xy * 23.0) : 0.5);
  vec3 c = vec3(0.021, 0.021, 0.022);
  c *= 1.0 + 0.3 * dust;
  if (r > 0.982) { // the tread: four grooves round it, blocks between them; what rolls on the road is grey
    float g = (fract(wide / 0.032) - 0.5) * 0.032, b = fract(a * 70.0 + wide * 9.0) - 0.5;
    c = vec3(0.04, 0.039, 0.037) * (1.0 - seen * 0.8 * max(bareLine(g, 0.004, 0.002), 0.7 * bareLine(b, 0.1, 0.1)));
  } else if (seen > 0.0) {
    c *= 1.0 - seen * 0.75 * bareLine(fract(a * 70.0) - 0.5, 0.14, 0.1) * smoothstep(0.92, 0.95, r); // shoulder blocks
    c *= 1.0 + seen * (0.9 * bareLine(r - 0.905, 0.004, px) + 0.7 * bareLine(r - 0.755, 0.004, px) - 0.5 * bareLine(r - 0.915, 0.004, px) - 0.5 * bareLine(r - 0.745, 0.004, px)); // mouldings catch light
    // Raised writing that nobody can read: strokes of uneven width on two parts of the ring.
    float s = a * 150.0, stroke = step(0.42, bareHash(vec2(floor(s), 3.0))) * bareLine(fract(s) - 0.5, 0.3, 0.2) * step(0.62, fract(a * 2.0 + 0.1));
    c *= 1.0 + 0.8 * seen * stroke * bareLine(r - 0.83, 0.026, px);
  }
  // Brake dust near the rim, road dust in the rest, more on some cars.
  c = mix(c, vec3(0.1, 0.094, 0.085), (0.05 + 0.28 * vWorn) * (0.4 + 0.6 * dust) * (r > 0.982 ? 0.6 : 1.0));
  diffuseColor.rgb = c; sheen = 0.05;
} else if (vBare.z > 0.5 && vBare.z < 1.5) { // plastic with a grain, greyed by the sun, muddy below
  float px = length(fwidth(vInside)), low = 1.0 - smoothstep(0.15, 0.75, vInside.y);
  vec2 at = vec2(vInside.z + vInside.x, vInside.y);
  float grain = px < 0.004 ? mix(0.5, bareNoise(at * 420.0), 1.0 - smoothstep(0.001, 0.004, px)) : 0.5, dust = bareNoise(at * vec2(5.0, 11.0) + vWorn * 30.0);
  diffuseColor.rgb = vec3(0.023, 0.024, 0.026) * (0.75 + 0.5 * grain) * (0.9 + 0.5 * vWorn);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.094, 0.082), low * (0.06 + 0.4 * vWorn) * (0.3 + 0.7 * dust));
  sheen = 0.07;
} else if (vBare.z < -0.5 && vInside.y < 0.75) {
  vec2 at = vec2(vInside.z + vInside.x * 0.4, vInside.y);
  float px = length(fwidth(at)), low = 1.0 - smoothstep(0.16, 0.62, at.y), wheel = 0.0;
  if (vBare.x > 0.0) for (int k = 0; k < 2; k++) { // what a wheel throws up lands behind it, higher the closer
    float behind = (k == 0 ? vBare.x : vBare.y) - 0.3 - vInside.z;
    wheel = max(wheel, smoothstep(0.0, 0.08, behind) * (1.0 - smoothstep(0.1, 0.8, behind)) * (1.0 - smoothstep(0.2, 0.72 - 0.35 * min(behind, 0.8), at.y)));
  }
  float cloud = bareNoise(at * vec2(2.6, 6.0) + vWorn * 50.0), run = bareNoise(vec2(at.x * 38.0, at.y * 2.2) + vWorn * 9.0), fine = px < 0.012 ? mix(bareNoise(at * 190.0), 0.5, smoothstep(0.003, 0.012, px)) : 0.5;
  film = min(0.8, (0.35 + 0.65 * vWorn) * (0.7 * low * low + 0.85 * wheel) * (0.45 + 0.5 * cloud + 0.35 * run) * (0.7 + 0.6 * fine));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.115, 0.104, 0.09), film);
  diffuseColor.rgb *= 1.0 - 0.35 * (1.0 - smoothstep(0.1, 0.45, at.y)); // little light comes in under a car
}
if (vBare.z < -2.0) { // a slit of 5 mm, thinner than a pixel from 5 m on: as dark as the part of the pixel it takes
  float off = vBare.z + 3.0, px = max(fwidth(off), 1e-5), slit = clamp((min(off + 0.5 * px, 0.0026) - max(off - 0.5 * px, -0.0026)) / px, 0.0, 1.0);
  diffuseColor.rgb *= 1.0 - 0.97 * slit; film = max(film, slit);
}`;

/** Metal turned on a lathe spreads what it mirrors across its rings: two bright fans that stand still while the wheel turns. */
export const WHEEL_NORMAL = `
if (combed > 0.0) {
  float r = length(vBare.xy); vec3 along = dFdx(vViewPosition) * dFdy(r) - dFdy(vViewPosition) * dFdx(r); // the way in which r stays the same
  if (dot(along, along) > 0.0) { along = normalize(along); vec3 to = normalize(vViewPosition); normal = normalize(mix(normal, normalize(to - along * dot(to, along)), combed * 0.5)); }
}`;
