// Live picture from very few rays per pixel: reuse what earlier frames saw (temporal), then smooth along surfaces (filter).
// After Schied et al., "Spatiotemporal Variance-Guided Filtering", 2017.
struct Pixel { sum: vec4f, albedo: vec4f, normal: vec4f, direct: vec4f };
struct View { eye: vec3f, tanX: f32, right: vec3f, tanY: f32, up: vec3f, lens: f32, fwd: vec3f, pad: f32 };
struct Live { now: View, old: View, res: vec2u, moving: u32, fresh: u32, step: i32, last: u32, strength: f32, pad: f32 };
@group(0) @binding(0) var<uniform> U: Live;
@group(0) @binding(1) var<storage, read> film: array<Pixel>;
@group(0) @binding(2) var<storage, read> oldLight: array<vec4f>;            // rgb without the surface colour, frames so far
@group(0) @binding(3) var<storage, read> oldGuide: array<vec4f>;            // normal, distance
@group(0) @binding(4) var<storage, read_write> outLight: array<vec4f>;
@group(0) @binding(5) var<storage, read_write> outGuide: array<vec4f>;
@group(0) @binding(6) var<storage, read> guide: array<vec4f>;
@group(0) @binding(7) var<storage, read> src: array<vec4f>;                 // rgb, variance of the brightness
@group(0) @binding(8) var<storage, read_write> dst: array<vec4f>;
@group(0) @binding(9) var<storage, read> frames: array<vec4f>;
@group(0) @binding(10) var<storage, read> oldPicture: array<vec4f>;
@group(0) @binding(11) var<storage, read> moves: array<vec4f>;              // how far each actor went since the last picture; film.direct.w says which one a pixel shows

fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn at(p: vec2i) -> u32 { let q = clamp(p, vec2i(0), vec2i(U.res) - 1); return u32(q.y) * U.res.x + u32(q.x); }
fn bent(q: vec2f, k: f32) -> vec2f { let r2 = q.x * q.x + 0.18 * q.y * q.y; return q * vec2f(1.0 + k * r2, 1.0 + k * 0.45 * r2); }
fn surfaceColour(i: u32) -> vec3f { let p = film[i]; return max(p.albedo.rgb / max(p.sum.w, 1.0), vec3f(0.03)); }
fn incoming(i: u32) -> vec3f { let p = film[i]; let c = max(p.sum.rgb - p.direct.rgb, vec3f(0.0)) / max(p.sum.w, 1.0) / surfaceColour(i); let l = luma(c); let most = max(60.0, 25.0 / luma(surfaceColour(i))); return c / (1.0 + max(l - most, 0.0) / most); } // the darker the surface, the more of its light is a mirror image

/// Where a point seen at `px` was in the last picture (pixels), and how far away; z < 0: nowhere.
fn before(px: vec2u, dist: f32, moved: vec3f) -> vec3f {
  var q = (vec2f(px) + 0.5) / vec2f(U.res) * 2.0 - 1.0; q.y = -q.y; let b = bent(q, U.now.lens);
  let d = normalize(U.now.fwd + U.now.right * b.x * U.now.tanX + U.now.up * b.y * U.now.tanY);
  let v = U.now.eye + d * dist - moved - U.old.eye; let z = dot(v, U.old.fwd); if (z <= 0.01) { return vec3f(0.0, 0.0, -1.0); }
  let t = vec2f(dot(v, U.old.right) / (z * U.old.tanX), dot(v, U.old.up) / (z * U.old.tanY));
  var s = t; for (var k = 0; k < 3; k++) { s = t / (bent(s, U.old.lens) / select(s, vec2f(1e-4), abs(s) < vec2f(1e-4))); }  // undo the lens
  return vec3f((vec2f(s.x, -s.y) * 0.5 + 0.5) * vec2f(U.res) - 0.5, length(v));
}

@compute @workgroup_size(8, 8) fn temporal(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= U.res)) { return; }
  let i = id.y * U.res.x + id.x; let p = film[i]; let n = max(p.sum.w, 1.0); let c = incoming(i);
  let normal = p.normal.xyz / n; let dist = p.albedo.w;
  outGuide[i] = vec4f(normal, dist);
  var h = vec4f(0.0); var w = 0.0;
  if (U.fresh == 0u) {
    let f = before(id.xy, dist, moves[u32(p.direct.w)].xyz); let away = f.z;
    if (f.z > 0.0) {
      let base = floor(f.xy); let r = f.xy - base;
      for (var k = 0; k < 4; k++) {
        let o = vec2i(k & 1, k >> 1); let e = vec2i(base) + o; if (any(e < vec2i(0)) || any(e >= vec2i(U.res))) { continue; }
        let g = oldGuide[at(e)]; if (abs(g.w - away) > 0.06 * away + 0.05 || dot(g.xyz, normal) < 0.5 * dot(normal, normal)) { continue; }
        let m = select(1.0 - r.x, r.x, o.x == 1) * select(1.0 - r.y, r.y, o.y == 1); h += oldLight[at(e)] * m; w += m;
      }
    }
  }
  if (w > 0.05) {
    h /= w;
    // Old light that no longer fits the neighbourhood is pulled back: it was a shadow or mirror image that has moved. Brighter light only
    // a little: reflections in a wet street come in rare bright rays, and pulling hard would throw away half of them.
    var m1 = vec3f(0.0); var m2 = vec3f(0.0); for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) { let e = incoming(at(vec2i(id.xy) + vec2i(x, y))); m1 += e; m2 += e * e; } }
    m1 /= 25.0; let sd = sqrt(max(m2 / 25.0 - m1 * m1, vec3f(0.0))); let fits = clamp(h.rgb, m1 - sd * 1.6 - 0.01, m1 + sd * 1.6 + 0.01); let kept = mix(fits, h.rgb, select(0.0, 0.85, luma(h.rgb) > luma(fits)));
    let most = select(24.0, 1.0e4, U.moving == 0u); let len = min(h.w, most);
    outLight[i] = vec4f((kept * len + c * n) / (len + n), len + n);
  } else { outLight[i] = vec4f(c, n); }
}

@compute @workgroup_size(8, 8) fn variance(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= U.res)) { return; }
  let i = id.y * U.res.x + id.x; let g = guide[i]; let c = frames[i]; var m1 = 0.0; var m2 = 0.0; var s = 0.0;
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) { let k = at(vec2i(id.xy) + vec2i(x, y)); let q = guide[k]; let w = select(0.0, 1.0, abs(q.w - g.w) < 0.05 * g.w + 0.05); let l = luma(frames[k].rgb); m1 += l * w; m2 += l * l * w; s += w; } }
  m1 /= max(s, 1.0); m2 /= max(s, 1.0); var light = c.rgb;
  if (dot(g.xyz, g.xyz) < 0.5 && g.w < 8000.0) { // a mirror: what is far brighter than its surroundings is one lucky ray, and is shared with them
    let most = 1.5 * m1; var more = vec3f(0.0); var t = 0.0;
    for (var y = -3; y <= 3; y++) { for (var x = -3; x <= 3; x++) { let k = at(vec2i(id.xy) + vec2i(x, y)); let q = guide[k]; if (dot(q.xyz, q.xyz) >= 0.5 || abs(q.w - g.w) > 0.12 * g.w) { continue; } let e = frames[k].rgb; let l = luma(e); let r = f32(x * x + y * y) / 16.0; let w = select(0.0, (1.0 - r) * (1.0 - r), r < 1.0); more += e * w * max(l - most, 0.0) / max(l, 1e-4); t += w; } }
    let l = luma(light); light = light * min(1.0, most / max(l, 1e-4)) + more / max(t, 1.0);
  }
  dst[i] = vec4f(light, max(m2 - m1 * m1, 0.0) * max(1.0, 4.0 / c.w));
}

@compute @workgroup_size(8, 8) fn smooth_(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= U.res)) { return; }
  let i = id.y * U.res.x + id.x; let g = guide[i]; let c = src[i]; let lc = luma(c.rgb); let n = frames[i].w;
  var v = 0.0; for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { v += src[at(vec2i(id.xy) + vec2i(x, y))].w * f32((2 - abs(x)) * (2 - abs(y))) / 16.0; } }
  let sharp = U.strength * 3.0 / (1.0 + n / 48.0);                            // the more is known, the less is smoothed
  let care = select(1.0, 0.3, dot(g.xyz, g.xyz) < 0.5);                    // mirrors: sparkle is part of the picture
  let sl = care * sharp * sqrt(max(v, 0.0)) + 1e-3; var sum = c.rgb; var vs = c.w; var ws = 1.0; let kern = 1.0 / vec3f(1.0, 1.5, 4.0);
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) {
    if (x == 0 && y == 0) { continue; }
    let p = vec2i(id.xy) + vec2i(x, y) * U.step; if (any(p < vec2i(0)) || any(p >= vec2i(U.res))) { continue; }
    let k = at(p); let q = guide[k]; let e = src[k]; let far = f32(U.step) * length(vec2f(f32(x), f32(y)));
    let wd = abs(q.w - g.w) / (g.w * 0.0025 * far + 0.02); let wn = pow(max(dot(q.xyz, g.xyz), 0.0) / max(dot(g.xyz, g.xyz), 1e-4), 48.0); let wl = abs(luma(e.rgb) - lc) / sl;
    var sky = 1.0; if (dot(g.xyz, g.xyz) < 0.01) { sky = select(0.0, 1.0, q.w > 8000.0); }
    let w = kern[abs(x)] * kern[abs(y)] * exp(-wd - wl) * select(min(wn, 1.0), sky, dot(g.xyz, g.xyz) < 0.01);
    sum += e.rgb * w; vs += e.w * w * w; ws += w;
  } }
  var o = vec4f(sum / ws, vs / (ws * ws));
  if (U.last == 1u) { let p = film[i]; o = vec4f(o.rgb * surfaceColour(i) + p.direct.rgb / max(p.sum.w, 1.0), 1.0); }
  dst[i] = o;
}

/// Edges: every frame looks through a slightly different corner of the pixel, and this adds them up (temporal anti-aliasing).
const KNEE: f32 = 6.0;
fn squeeze(c: vec3f) -> vec3f { return c / (KNEE + luma(c)); }
fn unsqueeze(c: vec3f) -> vec3f { return c * KNEE / max(1.0 - luma(c), 1e-3); }
@compute @workgroup_size(8, 8) fn resolve(@builtin(global_invocation_id) id: vec3u) {
  if (any(id.xy >= U.res)) { return; }
  let i = id.y * U.res.x + id.x; let c = squeeze(src[i].rgb); var o = c; var moved = false; let n = max(film[i].sum.w, 1.0);
  if (U.fresh == 0u) {
    var near = guide[i].w; var who = i; var m1 = vec3f(0.0); var m2 = vec3f(0.0);
    for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let k = at(vec2i(id.xy) + vec2i(x, y)); if (guide[k].w < near) { near = guide[k].w; who = k; } moved = moved || film[k].direct.w > 0.5; let e = squeeze(src[k].rgb); m1 += e; m2 += e * e; } }
    m1 /= 9.0; let sd = sqrt(max(m2 / 9.0 - m1 * m1, vec3f(0.0)));
    let f = before(id.xy, near, moves[u32(film[who].direct.w)].xyz);
    if (f.z > 0.0 && all(f.xy > vec2f(-0.5)) && all(f.xy < vec2f(U.res) - 0.5)) {
      let b = floor(f.xy); let r = f.xy - b; let e = vec2i(b);
      let h = mix(mix(squeeze(oldPicture[at(e)].rgb), squeeze(oldPicture[at(e + vec2i(1, 0))].rgb), r.x), mix(squeeze(oldPicture[at(e + vec2i(0, 1))].rgb), squeeze(oldPicture[at(e + vec2i(1, 1))].rgb), r.x), r.y);
      // A history that differs from what stands around the pixel now is a trail. Not so while the camera and all things here stand still: a yard
      // thinner than a pixel is missed by most rays, and must not be forgotten each time.
      let still = !moved && oldPicture[i].w > 0.5 && U.now.tanX == U.old.tanX && distance(U.now.eye, U.old.eye) < 1e-4 && distance(U.now.fwd, U.old.fwd) < 1e-5;
      let slack = sd * 1.25 + select(0.0, 1.0, still); o = mix(clamp(h, m1 - slack, m1 + slack), c, max(select(0.1, 0.06, still), n / (n + 9.0)));
    }
  }
  dst[i] = vec4f(unsqueeze(o), select(1.0, 0.0, moved));
}
