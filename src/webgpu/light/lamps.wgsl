// The lamps of the streets. What each of them gives a place is added up exactly; how much of that arrives (what stands in the way) is found by one ray to one of them,
// picked by chance in proportion to what it gives. So only the shadows are noisy, not the light. Needs common.wgsl.
struct Lamp { at: vec3f, reach: f32, light: vec3f, narrow: f32 } // light: candela / pi in our unit; narrow: 0 shines to all sides, 1 only down
struct Lamps { on: f32, size: f32, x: f32, z: f32, wide: u32, high: u32, spare: vec2u, cells: array<u32> } // cells: first of its list << 6 | number; then the lists

fn lampLight(l: Lamp, at: vec3f, n: vec3f) -> vec3f { // what it gives a white surface there, if nothing is in the way
  let to = l.at - at; let d2 = max(dot(to, to), 0.04); let way = to / sqrt(d2);
  let edge = d2 / (l.reach * l.reach); let end = max(0.0, 1.0 - edge * edge);
  let beam = mix(1.0, smoothstep(0.02, 0.45, way.y), l.narrow);
  return l.light * (max(0.0, dot(n, way)) * beam * end * end / d2);
}
fn lampsNear(at: vec3f) -> vec2u { // first and end of the list of lamps that reach this place
  let c = floor(vec2f(at.x - lamps_u.x, at.z - lamps_u.z) / lamps_u.size);
  if (lamps_u.on <= 0.0 || any(c < vec2f(0.0)) || c.x >= f32(lamps_u.wide) || c.y >= f32(lamps_u.high)) { return vec2u(0u); }
  let cell = lamps_u.cells[u32(c.y) * lamps_u.wide + u32(c.x)]; return vec2u(cell >> 6u, (cell >> 6u) + (cell & 63u));
}
struct Lit { sum: vec3f, which: u32 } // which: the lamp to send the ray to, + 1; 0: none
fn lampsAt(at: vec3f, n: vec3f, pick: bool) -> Lit {
  var out = Lit(vec3f(0.0), 0u); let list = lampsNear(at);
  var all = 0.0;
  for (var i = list.x; i < list.y; i++) {
    let k = lamps_u.cells[i]; let light = lampLight(lamps_list[k], at, n); let b = bright(light);
    out.sum += light; all += b;
    if (pick && b > 0.0 && chance() * all < b) { out.which = k + 1u; }
  }
  out.sum *= lamps_u.on;
  return out;
}
