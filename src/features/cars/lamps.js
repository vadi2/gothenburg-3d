// Headlamps, drawn by the vehicle shader on the flat lens: a silver bowl behind the glass that mirrors the street upside down
// (dark above, sky below), ribs in the older glass, and the light in its middle. On a parked car it is off and only mirrors.
// The Mesher says in `hub` where on the lens a point is, see lensPlace(): x, y -1..1 from the middle, z half its width in metres, less than 0 on a round one.

const BAR = 9; // a thin line of light diodes: no bowl, even light

const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const isRound = (at, ni) => ni > 2 && far(at(0, 0), at(ni, 0)) < 1e-4;

/** hub for the points of a lens given as a grid of ni × nj cells: i along it or round it, j across it or towards the middle. */
export function lensPlace(pts, ni, nj) {
  const at = (i, j) => pts[i * (nj + 1) + j];
  if (isRound(at, ni)) {
    const c = at(0, nj), rim = Math.hypot(at(0, 0)[0] - c[0], at(0, 0)[1] - c[1]);
    return (i, j) => { const p = at(i, j); return [(p[0] - c[0]) / rim, (p[1] - c[1]) / rim, -rim]; };
  }
  const mid = Math.floor(ni / 2), wide = far(at(0, 0), at(mid, 0)) + far(at(mid, 0), at(ni, 0)), high = far(at(mid, 0), at(mid, nj));
  const bar = Math.max(wide, high) > 5.5 * Math.min(wide, high);
  return (i, j) => [(2 * i) / ni - 1, (2 * j) / nj - 1, bar ? BAR : wide / 2];
}

/** hub for the points of a rear lamp or an indicator, a grid as above: metres from its middle, along and across, and both halves in one number, whole mm + metres. A round one has none. */
export function tailPlace(pts, ni, nj) {
  const at = (i, j) => pts[i * (nj + 1) + j];
  if (isRound(at, ni)) return null;
  const x = [0], y = [0], mi = Math.floor(ni / 2), mj = Math.floor(nj / 2);
  for (let i = 1; i <= ni; i++) x.push(x[i - 1] + far(at(i, mj), at(i - 1, mj)));
  for (let j = 1; j <= nj; j++) y.push(y[j - 1] + far(at(mi, j), at(mi, j - 1)));
  const w = Math.abs(at(ni, mj)[0]) < 1e-3 ? x[ni] : x[ni] / 2, h = y[nj] / 2, both = Math.round(w * 1000) + Math.min(Math.max(h, 0.002), 0.9); // one that ends in the middle of the car goes on on the other side
  return (i, j) => [x[i] - w, y[j] - h, both];
}

// Goes in the varying of the number plates, which lamps do not have: x + 20 marks a headlamp, x + 12 a rear lamp or an indicator.
export const LAMP_VERTEX = `  if (P == P_HEADLIGHT) vPlate = vec3(hub.x + 20.0, hub.y, hub.z);
  if ((P == P_BRAKE_LIGHT || P == P_BLINK_RIGHT || P == P_BLINK_LEFT || P == P_GLOSSY && color.r > 0.15 && color.g < 0.01) && hub.z > 0.5) vPlate = vec3(hub.x + 12.0, hub.y, hub.z);`;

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
  } else if (vPlate.x > 10.2 && vPlate.x < 13.8) { // coloured plastic with rounded corners and a black seal; 3 cm behind it silver bowls between walls
    vec2 at = vec2(vPlate.x - 12.0, vPlate.y), half_ = vec2(floor(vPlate.z) * 0.001, fract(vPlate.z)), in_ = half_ - abs(at);
    float px = length(fwidth(at)), small = min(half_.x, half_.y), corner = min(0.022, 0.5 * small);
    vec2 c = max(corner - in_, 0.0);
    float rim = min(min(in_.x, in_.y), corner - length(c)), lit = 1.0;
    if (small > 0.022) {
      vec3 dx = dFdx(vInside), dy = dFdy(vInside), into = normalize(vInto), n = cross(dx, dy);
      vec2 aside = normalize(vec2(n.z, -n.x) + 1e-9);
      float way = sign(dot(vec2(dFdx(at.x), dFdy(at.x)), vec2(dot(dx.xz, aside), dot(dy.xz, aside))));
      vec2 q = at + 0.03 * vec2(way * dot(into.xz, aside), into.y), rooms = max(floor(half_ / vec2(0.06, 0.045) + 0.5), 1.0);
      vec2 cell = (q / half_ * 0.5 + 0.5) * rooms, room = floor(cell), w = (abs(fract(cell) - 0.5) - 0.5) * -2.0 * half_ / rooms;
      vec2 o = (fract(cell) - 0.5) * 2.0;
      float wall = smoothstep(0.002 - px, 0.006 + px, min(w.x, w.y)), fine = 1.0 - smoothstep(0.0012, 0.004, px);
      lit = 0.45 + 1.5 * exp(-3.2 * dot(o, o));                                // the bowl round the bulb
      lit *= 1.0 + 0.45 * fine * sin(at.x * 1050.0);                            // ribs in the plastic, 6 mm
      if (room.y < 0.5 && rooms.y > 1.5) { vec2 g = abs(fract(at / 0.007) - 0.5); lit = 0.75 + fine * (1.6 * g.x * g.y * 4.0 - 0.4); } // the reflector: small prisms
      lit *= 0.25 + 0.75 * wall;
    }
    // From afar all of it is less than a pixel: there the lamp has one even tone, as bright as the pattern is on average.
    float afar = smoothstep(0.006, 0.025, px), inside_ = mix(smoothstep(0.003 - px, 0.004 + px, rim), 1.0, afar);
    lit = mix(small > 0.022 ? 1.3 * lit : lit, 1.0, afar);
    diffuseColor.rgb *= lit;
    diffuseColor.rgb = mix(vec3(0.008), diffuseColor.rgb, inside_);
    glow = lit * inside_;
  }`;
