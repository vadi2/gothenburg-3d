// How the bridges over canals look from the side, for the water in Standard: its map of the banks (core/water-banks.js) knows only
// what stands on the ground. Each bridge is a straight block; along it, from bank to bank, a row of how low and how high it reaches
// there and in what colour, measured on the bridge as it was built: arches and piers come out by themselves.
const BINS = 64, SPANS = 128, NEAREST = 4;  // slices per bridge, bridges, and how many of them the water looks at in one picture
const LOW = -2, TALL = 14;                 // m; heights from LOW to LOW + TALL fit into a byte
const REACH = 260;                         // m from the camera
const OVER = 6;                            // m that a block goes on beyond the water at the middle of the bridge
const BEAM = 0.4, TRACK = 0.83;            // m of edge beam beside the deck; and of asphalt between a tram's rail and that
const SIDE = 9;                            // m between the lines of two decks of one bridge

/** Uniforms for SPANS_GLSL: uSpans (rows of heights and of colours), and of the bridges close by where they lie and how wide they are. */
export function mirrorSpans(ctx) {
  const { THREE } = ctx;
  const t = new THREE.DataTexture(new Uint8Array(BINS * SPANS * 2 * 4), BINS, SPANS * 2);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  const at = Array.from({ length: NEAREST }, () => new THREE.Vector4()), wide = Array.from({ length: NEAREST }, () => new THREE.Vector4());
  const uniforms = { uSpans: { value: t }, uSpanAt: { value: at }, uSpanWide: { value: wide } };
  let spans = [], wait = 0;
  ctx.later('water-spans', async ({ pause }) => {
    spans = await measure(ctx, t.image.data, pause);
    t.needsUpdate = true;
    ctx.stats.mirroredBridges = spans.length;
  }, { standard: true });
  ctx.onUpdate((dt) => {
    if (!spans.length || (wait -= dt) > 0) return;
    wait = 0.4;
    const { x, z } = ctx.camera.position;
    for (const s of spans) s.far = Math.hypot(s.x + s.dx / 2 - x, s.z + s.dz / 2 - z);
    const near = spans.filter((s) => s.far < REACH).sort((a, b) => a.far - b.far);
    for (let i = 0; i < NEAREST; i++) {
      const s = near[i];
      if (s) { at[i].set(s.x, s.z, s.dx, s.dz); wide[i].set(s.v0, s.v1, (2 * s.row + 0.5) / (2 * SPANS), s.skew); } else wide[i].z = -1;
    }
  });
  return uniforms;
}

/** The parts of a deck over water, each from bank to bank: a tram line may come back over the same canal. */
function crossings(pts) {
  const runs = [];
  let dry = Infinity;
  pts.forEach((p, i) => {
    if (!p.wet || !p.piece) { if (i) dry += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z); return; }
    if (dry > 20) runs.push([]); // less is a pier or an islet
    runs[runs.length - 1].push(p); dry = 0;
  });
  return runs;
}

async function measure(ctx, px, pause) {
  const spans = [];
  for (const wet of (ctx.bridges?.overWater ?? []).flatMap(crossings)) {
    if (wet.length < 3) continue;
    const a = wet[0], b = wet[wet.length - 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
    if (l < 6 || l > 60) continue;
    const top = Math.max(...wet.map((p) => p.base + p.h)), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    const same = spans.find((s) => {
      const along = (mx - s.x) * s.ux + (mz - s.z) * s.uz, v = (mx - s.x) * -s.uz + (mz - s.z) * s.ux;
      return Math.abs(dx * s.ux + dz * s.uz) > 0.97 * l && along > 0 && along < s.l && v > s.v0 - SIDE && v < s.v1 + SIDE;
    });
    if (!same) { spans.push({ x: a.x, z: a.z, ux: dx / l, uz: dz / l, l, v0: 0, v1: 0, top, ends: [a, b] }); continue; }
    // Another deck of the same bridge: the block grows to hold both.
    const v = [a, b].map((p) => (p.x - same.x) * -same.uz + (p.z - same.z) * same.ux);
    same.ends.push(a, b);
    same.v0 = Math.min(same.v0, ...v); same.v1 = Math.max(same.v1, ...v); same.top = Math.max(same.top, top);
  }
  for (const s of spans) {
    // Many a bridge crosses at a slant: each metre to the side its decks begin and end `skew` metres further along.
    const uv = s.ends.map((p) => [(p.x - s.x) * s.ux + (p.z - s.z) * s.uz, (p.x - s.x) * -s.uz + (p.z - s.z) * s.ux]), mid = [];
    for (let i = 0; i < uv.length; i += 2) mid.push([(uv[i][0] + uv[i + 1][0]) / 2, (uv[i][1] + uv[i + 1][1]) / 2]);
    const mu = mid.reduce((t, m) => t + m[0], 0) / mid.length, mv = mid.reduce((t, m) => t + m[1], 0) / mid.length;
    let uvs = 0, vvs = 0;
    for (const [u, v] of mid) { uvs += (u - mu) * (v - mv); vvs += (v - mv) ** 2; }
    s.skew = vvs > 8 ? Math.max(-1, Math.min(1, uvs / vvs)) : 0;
    // Where the bank runs aslant, a side of the bridge goes on over water when its middle is ashore. The quay hides what is too much.
    const us = uv.map(([u, v]) => u - s.skew * v), from = Math.min(...us) - OVER;
    s.x += s.ux * from; s.z += s.uz * from; s.l = Math.max(...us) + OVER - from;
  }
  for (const s of spans) { s.low = new Float32Array(BINS).fill(99); s.high = new Float32Array(BINS).fill(-99); s.rgb = new Float32Array(BINS * 4); s.n0 = Infinity; s.n1 = -Infinity; }
  const group = ctx.scene.getObjectByName('bridges');
  for (const name of ['bridge-surface', 'bridge-structure']) {
    const g = group?.getObjectByName(name)?.geometry, p = g?.attributes.position.array, tint = g?.attributes.color.array, n = g?.attributes.normal.array;
    if (!p) continue;
    const end = name === 'bridge-structure' ? ctx.bridges.quaysFrom : p.length / 12; // quays are in the map of the banks
    for (let q = 0; q < end; q++) { // four corners each
      if (q % 6000 === 5999) await pause();
      const i = q * 12, cx = (p[i] + p[i + 6]) / 2, cz = (p[i + 2] + p[i + 8]) / 2;
      for (const s of spans) {
        const rx = cx - s.x, rz = cz - s.z, v = rx * -s.uz + rz * s.ux, u = rx * s.ux + rz * s.uz - s.skew * v;
        if (u < -2 || u > s.l + 2 || v < s.v0 - 6 || v > s.v1 + 6) continue;
        const vs = [0, 3, 6, 9].map((k) => (p[i + k] - s.x) * -s.uz + (p[i + k + 2] - s.z) * s.ux);
        const us = [0, 3, 6, 9].map((k, m) => ((p[i + k] - s.x) * s.ux + (p[i + k + 2] - s.z) * s.uz - s.skew * vs[m]) / s.l), ys = [1, 4, 7, 10].map((k) => p[i + k]);
        if (Math.min(...ys) > s.top + 1.4) continue; // masts
        const upright = Math.abs(n[q * 16 + 1]) < 40, area = Math.max(...ys) - Math.min(...ys);
        if (name === 'bridge-surface' && u > 0.15 * s.l && u < 0.85 * s.l && Math.max(...ys) > s.top - 0.5) {
          const v0 = Math.min(...vs), v1 = Math.max(...vs), more = v1 - v0 < 0.25 ? TRACK : 0; // so narrow: a rail
          s.n0 = Math.min(s.n0, v0 - more); s.n1 = Math.max(s.n1, v1 + more);
        } // the deck: the noses of piers are in the other mesh
        for (let k = 0; k < 4; k++) {
          const u0 = us[k] * BINS, u1 = us[(k + 1) % 4] * BINS, y0 = ys[k], y1 = ys[(k + 1) % 4], c0 = Math.max(0, Math.floor(Math.min(u0, u1))), c1 = Math.min(BINS - 1, Math.floor(Math.max(u0, u1)));
          for (let c = c0; c <= c1; c++) {
            const f = Math.abs(u1 - u0) < 1e-3 ? 0 : Math.max(0, Math.min(1, (c + 0.5 - u0) / (u1 - u0))), y = y0 + (y1 - y0) * f;
            s.low[c] = Math.min(s.low[c], y); s.high[c] = Math.max(s.high[c], Math.min(y, s.top + 1.15));
            if (upright && area > 0.1) { for (let m = 0; m < 3; m++) s.rgb[c * 4 + m] += Math.sqrt(tint[q * 16 + m] / 255) * 255 * area; s.rgb[c * 4 + 3] += area; }
          }
        }
      }
    }
    await pause();
  }
  for (const s of spans) if (s.n1 > s.n0) { s.v0 = s.n0 - BEAM; s.v1 = s.n1 + BEAM; }
  // Decks far apart that turned out to belong to one bridge: the block that holds the middle of the other stands for both.
  for (let i = spans.length - 1; i > 0; i--) {
    const o = spans[i], w = (o.v0 + o.v1) / 2, h = o.l / 2 + o.skew * w, x = o.x + o.ux * h - o.uz * w, z = o.z + o.uz * h + o.ux * w;
    if (spans.some((s, k) => {
      const v = (x - s.x) * -s.uz + (z - s.z) * s.ux, u = (x - s.x) * s.ux + (z - s.z) * s.uz - s.skew * v;
      return k < i && Math.abs(o.ux * s.ux + o.uz * s.uz) > 0.95 && u > 0 && u < s.l && v > s.v0 && v < s.v1;
    })) spans.splice(i, 1);
  }
  // Beyond its last stone a bridge goes on as it ended: an empty slice would cut a hole in it, or throw a dark streak on the water.
  for (const s of spans) {
    const full = [...s.low.keys()].filter((c) => s.low[c] < 99);
    for (let c = 0; c < BINS && full.length; c++) {
      if (s.low[c] < 99) continue;
      const o = full.reduce((a, b) => (Math.abs(b - c) < Math.abs(a - c) ? b : a));
      s.low[c] = s.low[o]; s.high[c] = s.high[o]; s.rgb.copyWithin(c * 4, o * 4, o * 4 + 4);
    }
  }
  spans.length = Math.min(spans.length, SPANS);
  const code = (y) => Math.max(0, Math.min(255, Math.round(((y - LOW) / TALL) * 255)));
  spans.forEach((s, row) => {
    s.row = row; s.dx = s.ux * s.l; s.dz = s.uz * s.l;
    for (let c = 0; c < BINS; c++) {
      const i = (2 * row * BINS + c) * 4, j = i + BINS * 4, w = s.rgb[c * 4 + 3];
      px[i] = code(s.low[c]); px[i + 1] = code(s.high[c]); px[i + 3] = 255;
      for (let m = 0; m < 3; m++) px[j + m] = w ? s.rgb[c * 4 + m] / w : 130;
      px[j + 3] = 255;
    }
  });
  return spans;
}

/**
 * GLSL: vec4 spans(vec3 p, vec3 dir, out float t). The nearest bridge that water at p mirrors in direction dir. rgb: its side or its dark
 * underside; a: how much it covers, 0 when the ray passes every bridge; t: how far away it is, level, m: 0 when p lies below it, 1e4 for none.
 */
export const SPANS_GLSL = /* glsl */`
  uniform sampler2D uSpans; uniform vec4 uSpanAt[${NEAREST}]; uniform vec4 uSpanWide[${NEAREST}];
  vec2 spanAt(float u, float row) { return textureLod(uSpans, vec2(u, row), 0.0).rg * ${TALL}.0 + ${LOW}.0; }
  vec4 spans(vec3 p, vec3 dir, out float t) {
    float l = max(length(dir.xz), 1e-3), up = dir.y / l;
    vec2 way = dir.xz / l;
    vec4 best = vec4(0.0);
    t = 1e4;
    for (int i = 0; i < ${NEAREST}; i++) {
      if (uSpanWide[i].z <= 0.0) break;
      vec2 along = uSpanAt[i].zw, side = normalize(vec2(-along.y, along.x)), to = p.xz - uSpanAt[i].xy;
      float len = length(along), v = dot(to, side), dv = dot(way, side), v0 = uSpanWide[i].x, v1 = uSpanWide[i].y, row = uSpanWide[i].z;
      dv = abs(dv) < 1e-3 ? 1e-3 : dv;
      float a = (v0 - v) / dv, b = (v1 - v) / dv, t0 = max(min(a, b), 0.0), t1 = max(a, b);
      if (t1 <= 0.0 || t0 > t) continue;
      float from = (dot(to, along) / len - uSpanWide[i].w * v) / len, du = (dot(way, along) / len - uSpanWide[i].w * dv) / len;
      du = abs(du) < 1e-5 ? 1e-5 : du;
      // Below it a ray may also come in past an end, where the bank runs aslant.
      float s0 = max(t0, min(-from / du, (1.0 - from) / du)), s1 = min(min(t1, 60.0), max(-from / du, (1.0 - from) / du));
      vec3 u = from + du * vec3(t0, s0, s1);
      float soft = 0.06 + 0.02 * t0, y = p.y + up * t0, day = min(1.0, 1.5 * dot(uHorizon, vec3(0.3, 0.55, 0.15)));
      vec2 e = spanAt(u.x, row);
      vec3 stone = textureLod(uSpans, vec2(u.x, row + ${(1 / (2 * SPANS)).toFixed(6)}), 0.0).rgb;
      float edge = (0.3 + 0.012 * t0) / len, ends = smoothstep(-edge, edge, u.x) * (1.0 - smoothstep(1.0 - edge, 1.0 + edge, u.x)), sun = smoothstep(-0.2, 0.7, dot(side * -sign(dv), normalize(uSunDir.xz)));
      // Its side, unless p lies below the bridge; and the dark underside, for rays that pass below the edge and rise into it.
      float face = t0 > 0.0 ? ends * smoothstep(e.x - soft, e.x + soft, y) * (1.0 - smoothstep(e.y - soft, e.y + soft, y)) : 0.0;
      float far = 0.15 + 0.05 * max(s1, 0.0); // ripples blur the far edge most
      float under = spanAt(u.y, row).x, over = spanAt(u.z, row).x;
      float below = (1.0 - face) * step(s0, s1) * (1.0 - smoothstep(under - soft, under + soft, p.y + up * s0)) * smoothstep(-far, far, p.y + up * s1 - over);
      float k = face + below;
      if (k < 0.02) continue;
      vec3 lit = stone * day * mix(0.62, 1.05, sun) + uNight * stone * vec3(0.3, 0.19, 0.09), dark = stone * (day * 0.42 + uNight * 0.04);
      best = vec4((lit * face + dark * below) / k, k);
      t = face > below ? t0 : s0;
    }
    return best;
  }`;
