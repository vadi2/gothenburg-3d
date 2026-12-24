// Headlamps, drawn by the vehicle shader on the flat lens: a silver bowl behind the glass that mirrors the street upside down
// (dark above, sky below), ribs in the older glass, and the light in its middle. On a parked car it is off and only mirrors.
// The Mesher says in `hub` where on the lens a point is, see lensPlace(): x, y -1..1 from the middle, z half its width in metres, less than 0 on a round one.

const BAR = 9; // a thin line of light diodes: no bowl, even light

/** hub for the points of a lens given as a grid of ni × nj cells: i along it or round it, j across it or towards the middle. */
export function lensPlace(pts, ni, nj) {
  const at = (i, j) => pts[i * (nj + 1) + j], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  if (ni > 2 && far(at(0, 0), at(ni, 0)) < 1e-4) { // round
    const c = at(0, nj), rim = Math.hypot(at(0, 0)[0] - c[0], at(0, 0)[1] - c[1]);
    return (i, j) => { const p = at(i, j); return [(p[0] - c[0]) / rim, (p[1] - c[1]) / rim, -rim]; };
  }
  const mid = Math.floor(ni / 2), wide = far(at(0, 0), at(mid, 0)) + far(at(mid, 0), at(ni, 0)), high = far(at(mid, 0), at(mid, nj));
  const bar = Math.max(wide, high) > 5.5 * Math.min(wide, high);
  return (i, j) => [(2 * i) / ni - 1, (2 * j) / nj - 1, bar ? BAR : wide / 2];
}

// Goes in the varying of the number plates, which lamps do not have: x + 20 marks a lens.
export const LAMP_VERTEX = '  if (P == P_HEADLIGHT) vPlate = vec3(hub.x + 20.0, hub.y, hub.z);';

/** After the normal is known: bends it as the bowl and the ribs do. `bowl` is above 0 in a bowl, 1 in its middle; `glow` multiplies the light given off. */
export const LAMP_NORMAL = `
  float bowl = 0.0, glow = vPlate.x > 30.0 ? diffuseColor.g : 1.0; // letters on a lit sign stay dark
  if (vPlate.x > 15.0 && vPlate.x < 30.0) {
    vec2 q = vec2(vPlate.x - 20.0, vPlate.y);
    if (vPlate.z < 8.0) {
      bowl = 1.0 - 0.6 * smoothstep(0.7, 1.0, vPlate.z < 0.0 ? length(q) : max(abs(q.x), abs(q.y))); // darker at the rim
      vec3 above = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), aside = normalize(cross(above, normal));
      float along = q.x * abs(vPlate.z) / 0.011, rib = sin(6.2832 * along) * step(0.05, abs(vPlate.z)) * (1.0 - smoothstep(0.25, 0.6, fwidth(along))); // clear glass on the small modern ones
      normal = normalize(normal + aside * (0.35 * rib - 0.5 * q.x) - above * 0.75 * q.y);
      glow = 0.1 + 2.4 * exp(-6.0 * dot(q, q));
    } else { // a milky rod: rounded, so its upper half has the sky
      normal = normalize(normal + normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz) * 0.9 * q.y);
      diffuseColor.rgb *= 0.62 * (1.0 - 0.75 * q.y * q.y) * (1.0 - 0.5 * smoothstep(0.93, 1.0, abs(q.x)));
    }
  }`;
