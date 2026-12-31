// Snow that lies. A pass between the surface pictures and the light: what faces up and sees the sky gets the colour, shape and roughness of snow, so that the
// light, the bounces and the mirrors all see it. Under roofs, bridges and crowns there is little: one or two rays upwards find that. On the streets wheels and
// feet have been (tracks.js). Needs light/common.wgsl and rays/rays.wgsl.
@group(1) @binding(0) var colour: texture_2d<f32>;
@group(1) @binding(1) var shape: texture_2d<f32>;
@group(1) @binding(2) var kind: texture_2d<f32>;
@group(1) @binding(3) var way: texture_2d<f32>;
@group(1) @binding(4) var depth: texture_depth_2d;
@group(1) @binding(5) var colourOut: texture_storage_2d<rgba16float, write>;
@group(1) @binding(6) var shapeOut: texture_storage_2d<rgba16float, write>;
@group(1) @binding(7) var kindOut: texture_storage_2d<rgba8unorm, write>;
struct Snow { rider: vec4f, lies: f32, spare: f32, slope: vec2f } // rider: place of the bike, w: 1 if ridden; slope: how much the ground rises there per m to x and z
@group(1) @binding(8) var<uniform> S: Snow;
struct Cells { x: f32, z: f32, size: f32, wide: f32, cells: array<u32> } // cells: first of its list << 6 | number; then the lists
struct Piece { a: vec2f, b: vec2f, ya: f32, yb: f32, half: f32, kind: f32 } // kind: 1..4 + 8 if the street begins there + 16 if it ends + 32 x its number
@group(1) @binding(9) var<storage, read> tracks: Cells;
@group(1) @binding(10) var<storage, read> pieces: array<Piece>;

fn folded(n: vec3f) -> vec2f { // chunks.js
  let m = n / (abs(n.x) + abs(n.y) + abs(n.z));
  if (m.y >= 0.0) { return m.xz; }
  return (1.0 - abs(m.zx)) * vec2f(select(-1.0, 1.0, m.x >= 0.0), select(-1.0, 1.0, m.z >= 0.0));
}
fn hash(p: vec3f) -> f32 {
  var q = vec3u(vec3i(floor(p)) + 2000000) * vec3u(1597334673u, 3812015801u, 2798796415u);
  var h = (q.x ^ q.y ^ q.z) * 1103515245u; h ^= h >> 16u; h *= 2654435769u; h ^= h >> 15u;
  return f32(h >> 8u) / 16777216.0;
}
fn noise(p: vec2f) -> f32 {
  let i = floor(p); var f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(vec3f(i, 0.0)), hash(vec3f(i + vec2f(1.0, 0.0), 0.0)), f.x), mix(hash(vec3f(i + vec2f(0.0, 1.0), 0.0)), hash(vec3f(i + vec2f(1.0, 1.0), 0.0)), f.x), f.y);
}
/** A bumpy snow surface: what to add to its normal. step: m between the samples, wider far off so that no grain is left to shimmer. */
fn bumps(at: vec2f, scale: f32, step: f32) -> vec2f {
  let h = noise(at * scale);
  return vec2f(noise((at + vec2f(step, 0.0)) * scale) - h, noise((at + vec2f(0.0, step)) * scale) - h) / (step * scale);
}

struct Wear { rut: f32, packed: f32, trod: f32, bank: f32, rail: f32, inside: f32 }
/** The nearest that one street comes: d m, half its width, its kind; end: the place lies beyond where it begins or ends. */
struct Near { d: f32, half: f32, kind: u32, end: bool }
fn passed(w: ptr<function, Wear>, n: Near, wobble: f32) {
  let d = max(0.0, n.d + wobble); let half = n.half;
  let beyond = select(1.0, 0.0, n.end); // no ruts round the end of a street: the one that goes on has its own
  if (n.kind == 1u) {
    // two ways: ruts in the middle of each half; one way or a lane: in the middle
    let lane = select(0.0, half * 0.5, half >= 2.6); let off = abs(abs(d - lane) - 0.78);
    let on = smoothstep(half - 0.25, half - 0.55, d);
    (*w).rut = max((*w).rut, smoothstep(0.34, 0.13, off) * on * beyond);
    (*w).packed = max((*w).packed, on);
    (*w).inside = max((*w).inside, smoothstep(half + 0.1, half - 0.4, d));
    (*w).bank = max((*w).bank, smoothstep(half - 0.55, half - 0.1, d) * smoothstep(half + 0.8, half + 0.25, d) * beyond);
    (*w).trod = max((*w).trod, 0.8 * smoothstep(half + 0.6, half + 1.3, d) * smoothstep(half + 3.8, half + 2.2, d));
  } else if (n.kind == 2u) {
    (*w).trod = max((*w).trod, smoothstep(half + 0.4, half * 0.25, d));
  } else if (n.kind == 3u) {
    (*w).trod = max((*w).trod, 0.75 * smoothstep(half + 0.2, half * 0.3, d));
    (*w).rut = max((*w).rut, 0.55 * smoothstep(0.14, 0.04, abs(d - 0.45)) * beyond);
  } else {
    (*w).rail = max((*w).rail, smoothstep(0.13, 0.05, abs(d - 0.72)) * beyond);
    (*w).packed = max((*w).packed, 0.6 * smoothstep(1.5, 1.1, d) * beyond);
  }
}
fn wearAt(at: vec3f, wobble: f32) -> Wear {
  var w = Wear(0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
  let c = floor((at.xz - vec2f(tracks.x, tracks.z)) / tracks.size);
  if (any(c < vec2f(0.0)) || any(c >= vec2f(tracks.wide))) { return w; }
  let cell = tracks.cells[u32(c.y) * u32(tracks.wide) + u32(c.x)];
  var near = Near(1e9, 0.0, 0u, false); var street = 0u;
  for (var i = cell >> 6u; i < (cell >> 6u) + (cell & 63u); i++) { // the pieces of a street lie together in the list
    let p = pieces[tracks.cells[i]]; let code = u32(p.kind);
    let e = p.b - p.a; let along = dot(at.xz - p.a, e) / max(dot(e, e), 1e-4); let t = clamp(along, 0.0, 1.0);
    if (abs(at.y - mix(p.ya, p.yb, t)) > 0.9) { continue; }
    if (code >> 5u != street) {
      if (street != 0u) { passed(&w, near, wobble); }
      street = code >> 5u; near.d = 1e9;
    }
    let d = length(at.xz - p.a - e * t);
    if (d < near.d) { near = Near(d, p.half, code & 7u, (along < 0.0 && (code & 8u) != 0u) || (along > 1.0 && (code & 16u) != 0u)); }
  }
  if (street != 0u) { passed(&w, near, wobble); }
  w.bank *= 1.0 - w.inside; w.trod *= 1.0 - w.inside;
  return w;
}

/** How much of the sky's snow comes down here: rays upwards, one with the wind and one against it, so that nothing flickers. Their lean changes from place to place, and snow ends in a wavy edge; but so
    gently that what is a few metres overhead is hardly folded: a clump of leaves keeps one bare spot free, not a tangle of rings. */
fn open_(at: vec3f, flat_: vec3f, metres: f32) -> f32 {
  if (metres > 220.0) { return 1.0; }
  let spot = at.xz + at.y * 0.37; let n = select(1, 2, metres < 60.0);
  // they begin a little to the side, too: straight edges overhead crumble
  let crumbs = 0.16 * (vec2f(noise(spot * 6.0 + 3.0), noise(spot * 6.0 + 23.0)) - 0.5) + 0.07 * (vec2f(noise(spot * 15.0 + 5.0), noise(spot * 15.0 + 37.0)) - 0.5);
  let from_ = at + flat_ * (0.1 + 0.0015 * metres) + vec3f(crumbs.x, 0.08, crumbs.y);
  let lean = 0.16 * (vec2f(noise(spot * 0.5), noise(spot * 0.5 + 19.0)) - 0.5) + 0.04 * (vec2f(noise(spot * 1.9 + 7.0), noise(spot * 1.9 + 31.0)) - 0.5);
  var sum = 0.0;
  for (var i = 0; i < n; i++) {
    let wind = vec2f(0.21, -0.1) * select(1.0, -1.0, i == 1) * select(0.0, 1.0, n == 2); // the way the flakes drift (index.js)
    if (!traceAny(from_, normalize(vec3f(lean.x + wind.x, 1.0, lean.y + wind.y)), 30.0, chance())) { sum += 1.0; }
  }
  return mix(0.12, 1.0, sum / f32(n));
}

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec2i(id.xy);
  if (any(p >= vec2i(frame.gSize.xy))) { return; }
  let d = textureLoad(depth, p, 0);
  var c = textureLoad(colour, p, 0); let s = textureLoad(shape, p, 0); var k = textureLoad(kind, p, 0);
  var out = s;
  if (d > 0.0 && S.lies > 0.0) {
    let uv = middle(p); let at = placeOf(uv, d); var n = unfold(s.xy); let flat_ = unfold(s.zw);
    let metres = length(at - frame.cameraPosition);
    let grain = noise(at.xz * 7.0 + at.y * 5.3);
    // Leaves and grass hold it on every side that looks up at all: white tops to the crowns, no green blades through the snow.
    let leaf = select(smoothstep(0.004, 0.025, c.g - max(c.r, c.b * 1.15)), 1.0, isLeaf(k)); // the leaves of trees say what they are (kind.b); grass is green
    let up = mix(smoothstep(0.42, 0.72, flat_.y * 0.65 + n.y * 0.35 + (grain - 0.5) * 0.3), smoothstep(0.12, 0.6, n.y + (grain - 0.5) * 0.45), leaf);
    // What moves by itself has been shaken free: its motion is not the one that the camera's gives. So has the bike that is ridden.
    let was = frame.gClipWas * vec4f(at, 1.0);
    let moves = length((textureLoad(way, p, 0).xy - (was.xy / was.w * vec2f(0.5, -0.5) + 0.5 - uv)) * frame.gSize.xy) > 1.2 || textureLoad(way, p, 0).z > 0.9;
    let rider = S.rider.w > 0.5 && length(at.xz - S.rider.xz) < 1.1 && abs(at.y - S.rider.y - dot(S.slope, at.xz - S.rider.xz) - 1.26) < 1.04;
    let water = k.b > 0.05 && k.b < 0.1 && k.a < 0.37 && flat_.y > 0.8;
    let lands = up > 0.0 && !moves && !rider && !water;
    // A crown is seen from below, and there no leaf looks up. Rime dulls its green all through, and snow hangs in it in clumps. (Blades of grass do look up: they get the snow below, unless the wind shakes them.)
    if (isLeaf(k)) {
      // Trees far off are flat pictures: seen from any side it must not run in stripes. Leaves sway through it, so the clumps are large and soft.
      let clumps = (noise(at.xy * 1.5) + noise(at.zy * 1.5 + 40.0)) * 0.3 + mix((noise(at.xy * 3.7) + noise(at.zy * 3.7 + 40.0)) * 0.2, 0.2, smoothstep(50.0, 130.0, metres));
      let hangs = S.lies * select(1.0, 1.0 - smoothstep(0.6, 0.9, n.y), lands);
      let grey = dot(c.rgb, vec3f(0.3, 0.6, 0.1)) * vec3f(1.1, 0.98, 0.8);
      c = vec4f(mix(mix(c.rgb, grey, 0.65 * hangs), vec3f(0.78, 0.80, 0.84), hangs * (0.12 + 0.36 * smoothstep(0.34, 0.62, clumps))), c.a);
    }
    if (lands) {
      throwDice(p, 9u); rays_stillOnly = true; // or each walker and the bike would drag a bare patch along
      var wear = Wear(0.0, 0.0, 0.0, 0.0, 0.0, 0.0);
      if (flat_.y > 0.85 && leaf < 0.5) { wear = wearAt(at, (noise(at.xz * 0.7) - 0.5) * 0.3 + (grain - 0.5) * 0.06); }
      // it falls in patches, and joins up as more comes
      let patchy = 0.65 * noise(at.xz * 1.3 + at.y) + 0.35 * noise(at.xz * 6.1);
      var cover = smoothstep(-0.07, 0.07, S.lies * up * select(open_(at, flat_, metres), 0.9, leaf > 0.5) * 1.3 - patchy - 0.03);
      cover *= 1.0 - wear.rail;
      if (cover > 0.0) {
        let fine = 1.0 - smoothstep(20.0, 70.0, metres);
        let broad = noise(at.xz * 0.23);
        var snow = vec3f(0.80, 0.82, 0.85) * (0.95 + 0.1 * broad + 0.05 * (grain - 0.5) * fine);
        var rough = 0.72; var mirror = 0.0;
        var tilt = bumps(at.xz, 2.3, max(0.08, metres * 0.004)) * 0.10 + bumps(at.xz, 14.0, 0.02) * 0.05 * fine;
        // trodden: dented by many feet, greyer
        let dents = smoothstep(0.45, 0.75, noise(at.xz * 4.6 + 13.0)) * fine;
        snow = mix(snow, vec3f(0.63, 0.63, 0.63) * (0.9 + 0.2 * noise(at.xz * 2.1)) * (1.0 - 0.22 * dents), wear.trod * 0.9);
        tilt += bumps(at.xz + 7.0, 4.6, 0.04) * 0.18 * wear.trod * fine;
        // driven over: dirty, packed; brown between the wheels
        let dirt = noise(at.xz * 0.9 + 5.0);
        snow = mix(snow, mix(vec3f(0.52, 0.50, 0.48), vec3f(0.36, 0.32, 0.28), dirt * dirt) * (0.92 + 0.16 * grain), wear.packed * 0.92);
        // in the ruts: wet, dark slush, down to the asphalt here and there
        let slush = mix(c.rgb * 0.5, vec3f(0.19, 0.19, 0.20), 0.35 + 0.5 * smoothstep(0.35, 0.75, noise(at.xz * 2.7 + 2.0)));
        snow = mix(snow, slush, wear.rut * 0.92);
        rough = mix(rough, 0.16 + 0.25 * grain, wear.rut); mirror = 0.12 * wear.rut;
        // thrown to the kerb: lumps, speckled with grit
        let lumps = noise(at.xz * 5.0 + 3.0);
        snow = mix(snow, vec3f(0.70, 0.70, 0.70) * (0.8 + 0.35 * lumps) * (1.0 - 0.35 * step(0.82, noise(at.xz * 23.0)) * fine), wear.bank * 0.85);
        tilt += bumps(at.xz, 5.0, 0.04) * 0.35 * wear.bank * fine;
        // single grains that catch the sun or a lamp
        if (metres < 14.0 && wear.rut < 0.3) {
          let g = floor(at * 70.0);
          if (hash(g) > 0.985) { rough = 0.12; tilt += (vec2f(hash(g + 3.0), hash(g + 5.0)) - 0.5) * 1.3; }
        }
        let soft = normalize(mix(n, flat_, 0.75) + vec3f(tilt.x, 0.0, tilt.y));
        n = normalize(mix(n, soft, cover));
        c = vec4f(mix(c.rgb, snow, cover), c.a);
        let open = select(mix(k.r, max(k.r, 0.85), cover), select(k.r, 1.0, cover > 0.5), isTreePicture(k)); // (its r says something else until it is snow: common.wgsl)
        k = vec4f(open, k.g * (1.0 - cover), select(mix(k.b, mirror, cover), select(k.b, mirror, cover > 0.5), isLeaf(k)), // (a leaf stays a leaf until it is white)
           mix(k.a, rough, cover));
        out = vec4f(folded(n), s.zw);
      }
    }
  }
  textureStore(colourOut, p, c); textureStore(shapeOut, p, out); textureStore(kindOut, p, k);
}
