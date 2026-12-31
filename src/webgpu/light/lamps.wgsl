// The lamps of the streets. What each of them gives a place is added up exactly; how much of that arrives (what stands in the way) is found by one ray to one of them,
// picked by chance in proportion to what it gives. So only the shadows are noisy, not the light. Needs common.wgsl.
struct Lamp { at: vec3f, reach: f32, light: vec3f, narrow: f32 } // light: candela / pi in our unit; narrow: 0 shines to all sides, 1 down, with a little to the sides and up, 4 + an angle: a headlamp that points there, 12 + an angle: a bike's
struct Lamps { on: f32, size: f32, x: f32, z: f32, wide: u32, high: u32, moving: u32, spare: u32, cells: array<u32> } // cells: first of its list << 6 | number; then the lists. The first `moving` lamps move, and are in no cell

/** How much of its greatest light a dipped headlamp sends along `way`: most just below the horizon, little above it so as not to blind, and less towards the sides. */
fn dipped(coded: f32, way: vec3f) -> f32 {
  let bike = coded > 11.0; let angle = coded - select(4.0, 12.0, bike);
  if (bike) { let steep = 0.17 / max(0.17, -way.y); return steep * steep * smoothstep(0.78, 1.0, dot(way, vec3f(sin(angle), -0.17, cos(angle)) * 0.986)); } // a round spot, ten degrees down; less towards the wheel, or the metre before it would dazzle: a good lamp lays an even carpet
  let flat_ = max(length(way.xz), 1e-4); let ahead = dot(way.xz, vec2f(sin(angle), cos(angle))) / flat_;
  let side = acos(clamp(ahead, -1.0, 1.0)); let up = way.y / flat_;
  let height = select(exp(-max(0.0, -up - 0.035) * 13.0), max(0.02, exp(-(up + 0.01) * 90.0)), up > -0.01);
  return height * (0.95 * exp(-side * side * 9.0) + 0.05 * smoothstep(1.4, 0.4, side));
}
const SPILL = 0.5; // the domes of the city's lamps are white glass or shine on their own hoods: walls beside and above them are lit too, only less
/** How much of its greatest light a lamp sends to where one sees it along `way`. */
fn beam(narrow: f32, way: vec3f) -> f32 {
  if (narrow > 3.0) { return dipped(narrow, -way); }
  return mix(1.0, mix(SPILL, 1.0, smoothstep(0.02, 0.45, way.y)), narrow);
}
fn lampLight(l: Lamp, at: vec3f, n: vec3f) -> vec3f { // what it gives a white surface there, if nothing is in the way
  let to = l.at - at; let d2 = max(dot(to, to), 0.04); let way = to / sqrt(d2);
  let edge = d2 / (l.reach * l.reach); let end = max(0.0, 1.0 - edge * edge);
  let wide = select(0.0, 0.4, l.narrow == 0.0 && l.reach > 8.0); // a globe or a bowl (not a tail lamp) is no point: no blinding spot on the ceiling right above it
  return l.light * (max(0.0, dot(n, way)) * beam(l.narrow, way) * end * end / (d2 + wide));
}
fn lampsNear(at: vec3f) -> vec2u { // the lamps that reach this place: list.y of them, their numbers from lampOf()
  if (lamps_u.on <= 0.0) { return vec2u(0u); }
  let c = floor(vec2f(at.x - lamps_u.x, at.z - lamps_u.z) / lamps_u.size);
  if (any(c < vec2f(0.0)) || c.x >= f32(lamps_u.wide) || c.y >= f32(lamps_u.high)) { return vec2u(0u, lamps_u.moving); }
  let cell = lamps_u.cells[u32(c.y) * lamps_u.wide + u32(c.x)]; return vec2u(cell >> 6u, lamps_u.moving + (cell & 63u));
}
fn lampOf(list: vec2u, i: u32) -> u32 { if (i < lamps_u.moving) { return i; } return lamps_u.cells[list.x + i - lamps_u.moving]; }
struct Lit { sum: vec3f, which: u32 } // which: the lamp to send the ray to, + 1; 0: none
fn lampsAt(at: vec3f, n: vec3f, pick: bool) -> Lit {
  var out = Lit(vec3f(0.0), 0u); let list = lampsNear(at);
  var all = 0.0;
  for (var i = 0u; i < list.y; i++) {
    let k = lampOf(list, i); if (i < lamps_u.moving && distance(lamps_list[k].at, at) > lamps_list[k].reach) { continue; }
    let light = lampLight(lamps_list[k], at, n); let b = bright(light);
    out.sum += light; all += b;
    if (pick && b > 0.0 && chance() * all < b) { out.which = k + 1u; }
  }
  out.sum *= lamps_u.on * sky_u.lamp;
  return out;
}
