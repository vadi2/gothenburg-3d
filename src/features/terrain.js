// Hills. Loads the Copernicus height grid (pipeline/build_terrain.py), makes ctx.heightAt follow it
// and draws the ground. Flat layers are laid onto the hills later by terrain-drape.js.
// The river, canals and quays are y = 0.
const TILE = 32;        // grid cells per mesh tile (~0.5 km), small enough to cull well
const MAX_MISS = 0.12;  // m the mesh may miss the true ground by before a cell is split
const APRON = 1600;     // m of extra ground beyond the grid, hidden in the fog

// Start the download with the other layers instead of waiting for our turn to build.
const bin = fetch(`${import.meta.env.BASE_URL}data/terrain.bin`).then((r) => {
  if (!r.ok) throw new Error(`data/terrain.bin: ${r.status}`);
  return r.arrayBuffer();
});
bin.catch(() => {}); // reported by init

export default {
  name: 'terrain',
  order: 5,
  async init(ctx) {
    const { THREE, scene } = ctx;
    const [head, buf] = await Promise.all([ctx.load('terrain'), bin]);
    const t0 = performance.now();
    const T = createHeightField(head, buf);
    ctx.setHeightFn(T.heightAt);
    ctx.terrain = T;

    scene.add(buildMesh(THREE, T, ctx.quality));
    ctx.stats.terrainBuildMs = Math.round(performance.now() - t0); // without waiting for the download
    const flat = scene.getObjectByName('ground');
    if (flat) flat.visible = false;

    // The bike has already moved when this runs: tilt it along the slope, and keep the shadow
    // area at the player's height (the light is otherwise aimed at y = 0).
    let pitch = 0;
    ctx.onUpdate((dt) => {
      const p = ctx.player;
      if (!p) return;
      if (ctx.sun) {
        ctx.sun.position.y += p.position.y - ctx.sun.target.position.y;
        ctx.sun.target.position.y = p.position.y;
      }
      if (ctx.mode !== 'ride') return;
      const dx = Math.sin(p.heading) * 0.55, dz = Math.cos(p.heading) * 0.55, { x, z } = p.position;
      const slope = (ctx.heightAt(x + dx, z + dz) - ctx.heightAt(x - dx, z - dz)) / 1.1;
      pitch += (Math.atan(slope) - pitch) * Math.min(1, dt * 10);
      p.model.rotation.order = 'YXZ';
      p.model.rotation.x = -pitch;
    });
  },
};

/** Height grid with bilinear sampling. Heights outside the grid repeat its edge. */
function createHeightField({ cols, rows, cell, x0, z0, scale, paved }, buf) {
  const bytes = cols * rows * 2 + paved.cols * paved.rows;
  if (buf.byteLength !== bytes) throw new Error(`terrain.bin: ${buf.byteLength} bytes, expected ${bytes}`);
  const raw = new Int16Array(buf, 0, cols * rows), pave = new Uint8Array(buf, cols * rows * 2);
  const h = new Float32Array(raw.length);
  for (let i = 0; i < h.length; i++) h[i] = raw[i] * scale;

  const heightAt = (x, z) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2);
    const fu = u - c, fv = v - r, i = r * cols + c;
    const a = h[i] + (h[i + 1] - h[i]) * fu, b = h[i + cols] + (h[i + cols + 1] - h[i + cols]) * fu;
    return a + (b - a) * fv;
  };
  // Smooth normals at the grid points, interpolated in between.
  const nx = new Float32Array(h.length), nz = new Float32Array(h.length);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    nx[i] = (h[c ? i - 1 : i] - h[c < cols - 1 ? i + 1 : i]) / (2 * cell);
    nz[i] = (h[r ? i - cols : i] - h[r < rows - 1 ? i + cols : i]) / (2 * cell);
  }
  /** Writes the unit ground normal at x, z into out[k..k+2]. */
  const normalAt = (x, z, out, k = 0) => {
    const u = Math.min(Math.max((x - x0) / cell, 0), cols - 1), v = Math.min(Math.max((z - z0) / cell, 0), rows - 1);
    const c = Math.min(u | 0, cols - 2), r = Math.min(v | 0, rows - 2), fu = u - c, fv = v - r, i = r * cols + c;
    const w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv;
    const X = nx[i] * w00 + nx[i + 1] * w10 + nx[i + cols] * w01 + nx[i + cols + 1] * w11;
    const Z = nz[i] * w00 + nz[i + 1] * w10 + nz[i + cols] * w01 + nz[i + cols + 1] * w11;
    const l = 1 / Math.sqrt(X * X + Z * Z + 1);
    out[k] = X * l; out[k + 1] = l; out[k + 2] = Z * l;
  };
  /** How paved the open ground is at x, z: 0 = grass, 1 = paved. */
  const pavedAt = (x, z) => {
    const u = Math.min(Math.max((x - x0) / cell / paved.step, 0), paved.cols - 1), v = Math.min(Math.max((z - z0) / cell / paved.step, 0), paved.rows - 1);
    const c = Math.min(u | 0, paved.cols - 2), r = Math.min(v | 0, paved.rows - 2), fu = u - c, fv = v - r, i = r * paved.cols + c;
    const a = pave[i] + (pave[i + 1] - pave[i]) * fu, b = pave[i + paved.cols] + (pave[i + paved.cols + 1] - pave[i + paved.cols]) * fu;
    return (a + (b - a) * fv) / 255;
  };
  return { cols, rows, cell, x0, z0, h, heightAt, normalAt, pavedAt };
}

function buildMesh(THREE, T, quality) {
  const { cols, rows, cell, x0, z0, h } = T;
  // Two flat triangles miss a twisted bilinear cell by up to a quarter of its twist, so such cells
  // are split n x n. Then every point sinks by what error is left next to it (plus 10 cm), so the
  // ground never pokes through the parks and streets.
  const split = new Uint8Array(h.length).fill(1);
  const sink = new Float32Array(h.length).fill(0.1);
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const i = r * cols + c;
    const miss = Math.abs(h[i] + h[i + cols + 1] - h[i + 1] - h[i + cols]) / 4;
    const n = Math.min(Math.max(Math.ceil(Math.sqrt(miss / MAX_MISS)), 1), 6);
    split[i] = n;
    const e = 0.1 + miss / (n * n);
    if (e > sink[i]) sink[i] = e;
    if (e > sink[i + 1]) sink[i + 1] = e;
    if (e > sink[i + cols]) sink[i + cols] = e;
    if (e > sink[i + cols + 1]) sink[i + cols + 1] = e;
  }
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  groundSurface(THREE, mat, true, quality);
  const [low, high] = ['#7a8a58', '#7d8a63'].map((c) => new THREE.Color(c).toArray());
  const group = new THREE.Group();
  group.name = 'terrain';
  group.renderOrder = 1; // after buildings and streets, so the ground they hide is never shaded

  // Vertex rows/cols -1 and cols/rows are the apron around the grid.
  const px = (c) => (c < 0 ? x0 - APRON : c >= cols ? x0 + (cols - 1) * cell + APRON : x0 + c * cell);
  const pz = (r) => (r < 0 ? z0 - APRON : r >= rows ? z0 + (rows - 1) * cell + APRON : z0 + r * cell);
  const clamp = (v, n) => Math.min(Math.max(v, 0), n - 1);
  for (let r0 = -1; r0 < rows; r0 += TILE) for (let c0 = -1; c0 < cols; c0 += TILE) {
    const r1 = Math.min(r0 + TILE, rows), c1 = Math.min(c0 + TILE, cols);
    const w = c1 - c0 + 1;
    let verts = w * (r1 - r0 + 1), quads = (w - 1) * (r1 - r0);
    for (let r = Math.max(r0, 0); r < Math.min(r1, rows - 1); r++) for (let c = Math.max(c0, 0); c < Math.min(c1, cols - 1); c++) {
      const n = split[r * cols + c];
      if (n > 1) { verts += (n + 1) ** 2; quads += n * n - 1; }
    }
    const pos = new Float32Array(verts * 3), nor = new Float32Array(verts * 3), col = new Float32Array(verts * 3), pav = new Float32Array(verts);
    const idx = new (verts > 65535 ? Uint32Array : Uint16Array)(quads * 6);
    let k = 0, q = 0;
    const vertex = (x, z, y, down) => {
      pos[k] = x; pos[k + 1] = y - down; pos[k + 2] = z;
      T.normalAt(x, z, nor, k);
      // Lawn between the houses, drier grass on the hills. Paving and bare rock come from groundSurface.
      const hill = Math.min(y / 35, 1);
      for (let j = 0; j < 3; j++) col[k + j] = low[j] + (high[j] - low[j]) * hill;
      pav[k / 3] = T.pavedAt(x, z);
      k += 3;
    };
    const quad = (a, width) => {
      idx[q++] = a; idx[q++] = a + width; idx[q++] = a + 1;
      idx[q++] = a + 1; idx[q++] = a + width; idx[q++] = a + width + 1;
    };
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = clamp(r, rows) * cols + clamp(c, cols);
      vertex(px(c), pz(r), h[i], sink[i]);
    }
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
      const inside = r >= 0 && c >= 0 && r < rows - 1 && c < cols - 1, i = r * cols + c, n = inside ? split[i] : 1;
      if (n === 1) { quad((r - r0) * w + c - c0, w); continue; }
      const first = k / 3;
      for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) {
        const x = px(c) + (a / n) * cell, z = pz(r) + (b / n) * cell, u = a / n, v = b / n;
        const down = (sink[i] * (1 - u) + sink[i + 1] * u) * (1 - v) + (sink[i + cols] * (1 - u) + sink[i + cols + 1] * u) * v;
        vertex(x, z, T.heightAt(x, z), down);
        if (a < n && b < n) quad(first + b * (n + 1) + a, n + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('paved', new THREE.BufferAttribute(pav, 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
  }
  return group;
}

let noiseTexture = null;

/** Tiling noise: red = fine grain, green = soft blotches, blue = thin cracks. */
function groundNoise(THREE) {
  if (noiseTexture) return noiseTexture;
  const N = 256, data = new Uint8Array(N * N * 4);
  let seed = 20261;
  const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  /** Sum of smooth value noises with `from`, 2 x from, ... knots across the tile, about -1..1. */
  const layers = (from, count) => {
    const out = new Float32Array(N * N);
    for (let l = 0, n = from, amp = 0.6; l < count; l++, n *= 2, amp *= 0.55) {
      const knots = Float32Array.from({ length: n * n }, () => rnd() * 2 - 1);
      for (let y = 0, i = 0; y < N; y++) {
        const v = (y / N) * n, r = v | 0, r2 = ((r + 1) % n) * n, fv = v - r, sv = fv * fv * (3 - 2 * fv);
        for (let x = 0; x < N; x++, i++) {
          const u = (x / N) * n, c = u | 0, c2 = (c + 1) % n, fu = u - c, su = fu * fu * (3 - 2 * fu);
          const a = knots[r * n + c], b = knots[r2 + c];
          const top = a + (knots[r * n + c2] - a) * su, bottom = b + (knots[r2 + c2] - b) * su;
          out[i] += (top + (bottom - top) * sv) * amp;
        }
      }
    }
    return out;
  };
  const grain = layers(64, 2), blotch = layers(4, 4), crack = layers(5, 5);
  for (let i = 0; i < N * N; i++) {
    data[i * 4] = Math.min(Math.max(127 + grain[i] * 150, 0), 255);
    data[i * 4 + 1] = Math.min(Math.max(127 + blotch[i] * 150, 0), 255);
    data[i * 4 + 2] = 255 * Math.max(0, 1 - Math.abs(crack[i]) * 22);
    data[i * 4 + 3] = 255;
  }
  const t = noiseTexture = new THREE.DataTexture(data, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapNearestFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

// Yards are a patchwork, as they are dug up and mended piece by piece: worn asphalt with darker repairs and
// tar along their seams, and fields of concrete slabs with moss in the joints. px, py: how far p moves per pixel.
const PAVING = /* glsl */`
float pHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
/** 1 on a line of half-width w (m) at distance d, no thinner than a pixel but fainter instead. */
float pLine(float d, float w, float pixel) { float r = max(w, pixel * 0.7); return (1.0 - smoothstep(r * 0.6, r * 1.4, d)) * min(w / r, 1.0); }
vec3 paving(vec2 p, vec2 px, vec2 py, vec3 near, vec3 mid, float wide) {
  float pixel = max(length(px), length(py));
  float grit = (textureGrad(groundNoise, p * 0.9, px * 0.9, py * 0.9).r - 0.5) * 1.3;
  vec2 q = vec2(p.x * 0.88 - p.y * 0.475, p.x * 0.475 + p.y * 0.88); // roughly along the streets in the centre
  // Fields of 26 x 19 m, every other row shifted.
  vec2 f = q / vec2(26.0, 19.0); f.x += floor(f.y) * 0.37;
  float field = pHash(floor(f));
  float stain = smoothstep(0.08, 0.4, mid.g + near.g * 0.35);
  if (field < 0.3) {
    float side = field < 0.16 ? 1.0 : 2.4;
    vec2 s = q / side, c = floor(s), e = (0.5 - abs(fract(s) - 0.5)) * side;
    float far = smoothstep(0.1, 0.5, pixel / side); // slabs smaller than a few pixels melt together
    float joint = max(pLine(e.x, 0.012, pixel), pLine(e.y, 0.012, pixel)) * (1.0 - far);
    float moss = max(1.0 - smoothstep(0.02, 0.11, min(e.x, e.y) + near.g * 0.12), 0.0) * smoothstep(0.02, 0.25, mid.g) * (1.0 - far);
    vec3 slab = vec3(0.238, 0.231, 0.217) * (1.0 + (pHash(c) - 0.5) * 0.2 * (1.0 - far) + grit * 0.22 + mid.g * 0.18 - stain * 0.16);
    return mix(mix(slab, vec3(0.1, 0.098, 0.09), joint * 0.8), vec3(0.085, 0.115, 0.045), moss * 0.7);
  }
  vec3 asphalt = vec3(0.172, 0.169, 0.165) * (1.0 + (field - 0.65) * 0.3 + grit * 0.42 + mid.g * 0.22 + wide * 0.3 - stain * 0.22);
  float crack = max(near.b, 0.0) * smoothstep(0.0, 0.25, mid.g + 0.05) + max(mid.b, 0.0) * 0.6;
  asphalt *= 1.0 - 0.75 * clamp(crack * 1.6, 0.0, 1.0);
  // One mended patch in some of the 9 x 7 m cells.
  vec2 g = q / vec2(9.0, 7.0), id = floor(g); float luck = pHash(id + 3.7);
  if (luck > 0.6) {
    vec2 half2 = vec2(0.6 + 3.0 * pHash(id + 9.1), 0.4 + 1.6 * pHash(id + 5.3));
    vec2 d = abs((fract(g) - 0.5) * vec2(9.0, 7.0)) - half2 + near.g * 0.04;
    float edge = max(d.x, d.y);
    float inside = 1.0 - smoothstep(-pixel, pixel, edge);
    asphalt = mix(asphalt, vec3(0.105, 0.105, 0.108) * (1.0 + (luck - 0.8) * 1.5 + grit * 0.35), inside * 0.85);
    asphalt *= 1.0 - 0.5 * pLine(abs(edge), 0.035, pixel);
  }
  return asphalt;
}
`;

// Bare rock: smooth slabs worn by the ice, broken into ledges and by fissures, with lichen and dark streaks of water.
const ROCK = /* glsl */`
/** Height of the rock surface in m (x), how deep in a ledge or fissure this is (y). */
vec2 rockShape(vec2 p, vec3 n, vec3 m) {
  // Ledges: steps across the hill that wander with the noise, bunch up and spread out, and die away in places.
  vec2 slow = vec2(sin(p.y * 0.043 + 1.7 * sin(p.x * 0.021)), sin(p.x * 0.051 + 1.9 * sin(p.y * 0.027)));
  float s = fract(dot(p, vec2(0.075, 0.1)) + m.g * 2.1 + n.g * 0.1 + slow.x * 0.8 + slow.y * 0.6);
  float drop = smoothstep(0.86, 0.97, s) * smoothstep(-0.25, 0.15, slow.x * slow.y + m.r * 1.6);
  float fissure = clamp(max(n.b, 0.0) * 1.2 * smoothstep(-0.1, 0.2, m.g) + max(m.b, 0.0) * 1.8, 0.0, 1.0);
  return vec2(s * (1.0 - drop) * 0.75 + m.g * 0.8 + n.g * 0.2 + n.r * 0.035 - fissure * 0.12, max(drop * (1.0 - smoothstep(0.97, 1.0, s)), fissure));
}
#ifdef FINE_ROCK
vec2 rockTurn(vec2 p) { return vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8); }
float rockAt(vec2 p, vec2 px, vec2 py) {
  return rockShape(p, textureGrad(groundNoise, p * 0.19, px * 0.19, py * 0.19).rgb - 0.5,
    textureGrad(groundNoise, rockTurn(p) * 0.027, rockTurn(px) * 0.027, rockTurn(py) * 0.027).rgb - 0.5).x;
}
#endif
/** Colour of the rock; tilt = its slope along x and z, for the light. */
vec3 rock(vec2 p, vec2 px, vec2 py, vec3 near, vec3 mid, out vec2 tilt) {
  float pixel = max(length(px), length(py));
  vec2 here = rockShape(p, near, mid);
  float grit = textureGrad(groundNoise, p * 0.9, px * 0.9, py * 0.9).r - 0.5;
#ifdef FINE_ROCK
  // The true slope, from the height a little to the east and to the south.
  float e = clamp(pixel, 0.03, 0.6);
  tilt = vec2(rockAt(p + vec2(e, 0.0), px, py) - here.x, rockAt(p + vec2(0.0, e), px, py) - here.x) / e;
#else
  // Without more texture reads: ledges drop across the hill, and the grain makes it uneven.
  tilt = vec2(near.r + grit * 0.6, near.g - grit * 0.6) * 0.45 - vec2(0.6, 0.8) * here.y * 0.8;
#endif
  tilt *= min(1.0, 1.1 / max(length(tilt), 0.001)) * (1.0 - 0.7 * smoothstep(0.2, 1.5, pixel));
  vec3 c = mix(vec3(0.25, 0.238, 0.225), vec3(0.2, 0.172, 0.158), smoothstep(-0.1, 0.35, mid.r + near.g * 0.3)); // grey to reddish gneiss
  c *= 1.0 + grit * 0.5 + near.r * 0.35 + mid.g * 0.3;
  c = mix(c, vec3(0.33, 0.34, 0.29), smoothstep(0.16, 0.3, near.g + grit * 0.25) * 0.55);              // pale lichen
  c = mix(c, vec3(0.09, 0.115, 0.05), smoothstep(0.1, 0.4, here.y * 0.7 - near.g * 0.8 - mid.g * 0.5)); // moss where it stays damp
  return c * (1.0 - 0.72 * here.y * (1.0 - 0.7 * smoothstep(0.02, 0.35, pixel)));
}
`;

/**
 * Gives a ground material (mesh in world coordinates) grain, uneven grass and, on slopes, bare granite.
 * Costs two lookups in one small texture, without costly filtering (one more on rock, five in Cinematic). wild: everything is natural ground; otherwise only what is
 * coloured green is, and the rest (plazas, playgrounds) gets the grain alone.
 * Bare rock has a relief that catches the light: exact in Cinematic, a cheap likeness in Standard.
 * A wild mesh needs a `paved` attribute: 1 = paved yard, 0 = grass.
 */
export function groundSurface(THREE, material, wild, quality) {
  if (quality === 'cinematic') material.defines = { ...material.defines, FINE_ROCK: '' };
  material.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(THREE) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vGround;${wild ? '\nattribute float paved;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGround = vec4(position.x, normal.y, position.z, ${wild ? 'paved' : '0.0'});`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vGround;\nuniform sampler2D groundNoise;${ROCK}${wild ? PAVING : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 rockTilt = vec2(0.0);
      {
        vec2 p = vGround.xz, px = dFdx(p), py = dFdy(p);
        // Tiles of 5 and 37 m, turned against each other, and slow waves so that no repeat shows from the air.
        vec3 near = texture2D(groundNoise, p * 0.19).rgb - 0.5;
        vec3 mid = texture2D(groundNoise, vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8) * 0.027).rgb - 0.5;
        float wide = sin(p.x * 0.031 + 2.0 * sin(p.y * 0.017)) * sin(p.y * 0.027 + 2.0 * sin(p.x * 0.013)) * 0.3;
        vec3 base = diffuseColor.rgb;
        ${wild ? `// Paving starts and ends at a ragged edge, with grass left in the corners.
        float yard = smoothstep(0.42, 0.58, vGround.w + mid.g * 0.45 + near.g * 0.12);
        if (yard > 0.0) base = mix(base, paving(p, px, py, near, mid, wide), yard);
        float natural = 1.0 - yard;` : 'float natural = smoothstep(0.0, 0.04, base.g - max(base.r, base.b));'}
        float grain = near.r * 0.5 + mid.r * 0.3;
        float patches = mid.g * (0.35 + wide) + wide * 0.6;
        vec3 grass = base * (1.0 + grain + patches * 0.5) * mix(vec3(1.0), vec3(1.14, 1.03, 0.8), clamp(patches * 2.0, -1.0, 1.0));
        // Slope 0 = flat, 0.03 = about 14 degrees, 0.1 = about 26 degrees.
        // The noise only counts on a slope (from about 5 degrees), or flat lawns would get grey smudges.
        float slope = 1.0 - vGround.y;
        float bare = slope * 11.0 + (mid.g * 0.9 + wide * 1.4 + near.g * 0.25) * smoothstep(0.003, 0.02, slope);
        float stone = smoothstep(0.7, 0.82, bare);
        if (stone * natural > 0.0) {
          grass = mix(grass, rock(p, px, py, near, mid, rockTilt), stone);
          rockTilt *= stone * natural;
        }
        diffuseColor.rgb = mix(base * (1.0 + grain * 0.35), grass, natural);
      }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize(normal - (viewMatrix * vec4(rockTilt.x, 0.0, rockTilt.y, 0.0)).xyz);`);
  };
  material.customProgramCacheKey = () => `ground-${wild}`;
}
