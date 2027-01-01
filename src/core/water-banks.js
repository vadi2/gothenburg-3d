// What the water in town mirrors in Standard, where drawing the city a second time (water-mirror.js) costs too much:
// a small map of how high quays, trees and houses stand, and in what colour. The shader follows the mirrored ray over it.
// Drawn behind the loading screen, or when the rider comes near; until then the water makes do with a dull band along its banks.
import { flatToXZArray } from './geo.js';

const CELL = 3; // m
// One map each, drawn when the rider first comes near. Cells; the north-western corner in m; both sizes in steps of COARSE.
const AREAS = [
  { name: 'water-banks', COLS: 1024, ROWS: 512, X0: -1200, Z0: -460 },        // the canals, the moat, the harbour front and Mölndalsån in Gårda
  { name: 'water-banks-slottsskogen', COLS: 384, ROWS: 256, X0: -1760, Z0: 2030 }, // the ponds in the park
  { name: 'water-banks-nackros', COLS: 128, ROWS: 128, X0: 770, Z0: 1180 },   // Näckrosdammen by the university
  { name: 'water-banks-ramberget', COLS: 64, ROWS: 64, X0: -1626, Z0: -1026, NEAR: 120 }, // the pond in Keillers park; the harbour is not far
];
const KEPT = 'water-banks'; // in ctx.buildings.found (features/buildings.js): the walls of each area, for when the houses are not all in memory
const NEAR = 350, COARSE = 8, LEVELS = 5; // m; cells that share one height of the ground; sizes of the map, down to cells of 48 m
const LOW = -2, TALL = 62;                         // m; heights from LOW to LOW + TALL fit into the fourth byte
const QUAY = [104, 97, 87], LAWN = [126, 134, 76], LEAVES = [[58, 72, 40], [78, 92, 52], [38, 52, 36]]; // as on the screen; linden, birch, spruce
const GLASS = new Set([9, 14, 15, 17, 23]);            // kinds of landmark-kit.js
const CROWNS = [[2.7, 9.9], [1.65, 11.1], [2.2, 11.6]]; // radius and height of those, m, at size 1 (features/trees.js)
const STEPS = 18, GROWTH = 1.33, FINE = 26, SMALL = 1.2; // the ray's steps, each longer than the last, to 300 m; on ponds, where single trees stand round the shore, shorter ones, from 4 m out

/** Uniforms for BANKS_GLSL. uBanks: the map of the area the camera is in or near, uBanksAt: its corner and size, uBanksOn rises from 0 to 1 when it is there. */
export function mirrorBanks(ctx, water) {
  const { THREE } = ctx;
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  blank.needsUpdate = true;
  const uniforms = { uBanks: { value: blank }, uBanksAt: { value: new THREE.Vector4(0, 0, 1, 1) }, uBanksOn: { value: 0 } };
  const maps = new Map(); // area -> its texture, or null while it is drawn
  const fetch = (area) => {
    maps.set(area, null);
    ctx.later(area.name, async ({ pause, until }) => {
      await ctx.buildings?.ready;
      const px = await draw(ctx, water, pause, until, area), t = new THREE.DataTexture(px, area.COLS, area.ROWS);
      await pause();
      t.mipmaps = await coarser(px, area.COLS, area.ROWS, pause);
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = false; t.needsUpdate = true;
      ctx.renderer.initTexture(t);
      maps.set(area, t);
    }, { standard: true });
  };
  if (ctx.buildings) ctx.buildings.found[KEPT] ??= null;
  if (ctx.buildings && !ctx.buildings.near && globalThis.__keepHouse) ctx.later('water-banks for the file', async ({ pause }) => {
    await ctx.buildings.ready;
    const kept = {};
    for (const area of AREAS) kept[area.name] = await wallColours(ctx, pause, area);
    ctx.buildings.found[KEPT] = kept;
  }, { standard: true });
  fetch(AREAS[0]);
  const off = ({ X0, Z0, COLS, ROWS }, { x, z }) => Math.hypot(Math.max(X0 - x, 0, x - X0 - COLS * CELL), Math.max(Z0 - z, 0, z - Z0 - ROWS * CELL));
  let shown = null, wait = 0;
  ctx.onUpdate((dt) => {
    if ((wait -= dt) < 0) {
      wait = 0.5;
      let best = AREAS[0], near = NEAR;
      for (const area of AREAS) { const d = off(area, ctx.camera.position); if (d < Math.min(near, area.NEAR ?? NEAR)) { near = d; best = area; } }
      if (!maps.has(best)) fetch(best);
      if (best !== shown && maps.get(best)) {
        shown = best;
        uniforms.uBanks.value = maps.get(best);
        uniforms.uBanksAt.value.set(best.X0, best.Z0, best.COLS * CELL, best.ROWS * CELL);
        uniforms.uBanksOn.value = 0;
      }
    }
    if (shown && uniforms.uBanksOn.value < 1) uniforms.uBanksOn.value = Math.min(1, uniforms.uBanksOn.value + dt);
  });
  return uniforms;
}

/**
 * The map in ever larger cells, for rays that have gone far. Each cell is as high as the highest in it, and has its colour: an average
 * with the street in front made a house half as high, and far ones never showed in the water.
 */
async function coarser(px, w, h, pause) {
  const levels = [{ data: px, width: w, height: h }];
  await shoreColours(px, w, h, pause);
  while (levels.length < LEVELS) {
    const from = new Uint32Array(px.buffer, px.byteOffset, w * h), W = w >> 1, H = h >> 1, to = new Uint32Array(W * H);
    for (let r = 0, i = 0; r < H; r++) for (let c = 0; c < W; c++, i++) {
      let best = 0;
      for (const j of [2 * r * w + 2 * c, 2 * r * w + 2 * c + 1, (2 * r + 1) * w + 2 * c, (2 * r + 1) * w + 2 * c + 1]) if (from[j] >>> 24 >= best >>> 24) best = from[j]; // the height is the fourth byte
      to[i] = best;
    }
    px = new Uint8Array(to.buffer); w = W; h = H;
    await pause();
    await shoreColours(px, w, h, pause);
    levels.push({ data: px, width: w, height: h });
  }
  return levels;
}

/** Water gets the colour of the tallest cell beside it: between two cells the colours run into each other, and that of the lawn drew pale lines across the mirrored trees. */
async function shoreColours(px, w, h, pause) {
  for (let r = 1; r < h - 1; r++) for (let c = 1; c < w - 1; c++) {
    if (c === 1 && r % 128 === 0) await pause();
    const i = (r * w + c) * 4;
    if (px[i + 3]) continue;
    let best = i;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const j = i + (b * w + a) * 4; if (px[j + 3] > px[best + 3]) best = j; }
    px.copyWithin(i, best, best + 3);
  }
}

const code = (y) => Math.max(0, Math.min(255, Math.round(((y - LOW) / TALL) * 255)));

/** The walls as they were built, each in its own colour: a map like that of draw(), empty everywhere else. */
async function wallColours(ctx, pause, { COLS, ROWS, X0, Z0 }) {
  const px = new Uint8Array(COLS * ROWS * 4);
  let since = performance.now();
  for (const { geometry: g } of ctx.buildings?.group.children ?? []) {
    const s = g?.boundingSphere, p = g?.attributes.position?.array, n = g?.attributes.normal?.array, tint = g?.attributes.color?.array, ix = g?.index?.array;
    if (!s || !ix || !tint || !g.attributes.aWall) continue;
    if (s.center.x + s.radius < X0 || s.center.z + s.radius < Z0 || s.center.x - s.radius > X0 + COLS * CELL || s.center.z - s.radius > Z0 + ROWS * CELL) continue;
    for (let k = 0; k < ix.length; k += 3) {
      const a = ix[k];
      if (Math.abs(n[a * 4 + 1]) > 20) continue; // a roof
      let u = a, v = ix[k + 1], long = 0;
      for (const [q, o] of [[a, ix[k + 1]], [ix[k + 1], ix[k + 2]], [ix[k + 2], a]]) {
        const l = Math.hypot(p[o * 3] - p[q * 3], p[o * 3 + 2] - p[q * 3 + 2]);
        if (l > long) { long = l; u = q; v = o; }
      }
      const y0 = Math.min(p[a * 3 + 1], p[ix[k + 1] * 3 + 1], p[ix[k + 2] * 3 + 1]), y1 = Math.max(p[a * 3 + 1], p[ix[k + 1] * 3 + 1], p[ix[k + 2] * 3 + 1]);
      if (long < 1.5 || y1 - y0 < 2) continue; // sills, steps, the sides of dormers
      const steps = Math.ceil(long / (CELL * 0.7)), y = code(y1);
      for (let j = 0; j <= steps; j++) {
        const x = p[u * 3] + ((p[v * 3] - p[u * 3]) * j) / steps, z = p[u * 3 + 2] + ((p[v * 3 + 2] - p[u * 3 + 2]) * j) / steps;
        const c = Math.floor((x - X0) / CELL), r = Math.floor((z - Z0) / CELL);
        if (c < 1 || r < 1 || c > COLS - 2 || r > ROWS - 2) continue;
        const i = (r * COLS + c) * 4;
        for (let m = 0; m < 3; m++) px[i + m] = Math.sqrt(tint[a * 4 + m] / 255) * 255;
        px[i + 3] = Math.max(px[i + 3], y);
      }
    }
    if (performance.now() - since > 8) { await pause(); since = performance.now(); }
  }
  return { array: px, itemSize: 4 }; // as pieces.js writes it
}

async function draw(ctx, water, pause, until, area) {
  const { name, COLS, ROWS, X0, Z0 } = area, px = new Uint8Array(COLS * ROWS * 4), ground = ctx.groundAt ?? ctx.heightAt;
  const col = (x) => Math.floor((x - X0) / CELL), row = (z) => Math.floor((z - Z0) / CELL);
  const inside = (x, z) => x > X0 && z > Z0 && x < X0 + COLS * CELL && z < Z0 + ROWS * CELL;
  // Every piece of land ends in a quay. The outermost cells stay empty: nothing is mirrored from beyond the map.
  const w = COLS / COARSE, land = new Uint8Array(w * (ROWS / COARSE));
  for (let i = 0; i < land.length; i++) land[i] = code(ground(X0 + ((i % w) + 0.5) * COARSE * CELL, Z0 + (Math.floor(i / w) + 0.5) * COARSE * CELL) + 0.35);
  const HILL = code(6); // no quay lies that high
  const at = (c, r) => land[Math.floor(r / COARSE) * w + Math.floor(c / COARSE)];
  for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) { const i = (r * COLS + c) * 4; px.set(at(c, r) > HILL ? LAWN : QUAY, i); px[i + 3] = at(c, r); }
  await pause();
  for (const w of water) if (w.r) fill(w.r.map(flatToXZArray), (i) => { px[i + 3] = 0; });
  await pause();

  await until(() => !ctx.treesComing); // still being planted
  for (const [n, t] of (ctx.trees?.list ?? []).entries()) {
    if (n % 4000 === 3999) await pause();
    if (!inside(t.x, t.z)) continue;
    const c = col(t.x), r = row(t.z), wide = CROWNS[t.sp][0] * t.s * t.wide + 1, top = CROWNS[t.sp][1] * t.s, reach = Math.ceil(wide / CELL), foot = ground(t.x, t.z);
    for (let b = Math.max(1, r - reach); b <= Math.min(ROWS - 2, r + reach); b++) for (let a = Math.max(1, c - reach); a <= Math.min(COLS - 2, c + reach); a++) {
      const d = Math.hypot(X0 + (a + 0.5) * CELL - t.x, Z0 + (b + 0.5) * CELL - t.z) / wide;
      if (d > 1 && (a !== c || b !== r)) continue;
      const i = (b * COLS + a) * 4, y = code(foot + top * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - d * d)))); // a round crown
      if (y > px[i + 3]) { px.set(LEAVES[t.sp], i); px[i + 3] = y; }
    }
  }
  await pause();

  for (const b of ctx.buildings?.data ?? []) {
    if (b.open || !inside(b.r[0][0] / 10, -b.r[0][1] / 10)) continue;
    const y = code(ground(b.r[0][0] / 10, -b.r[0][1] / 10) + b.h / 10);
    fill(b.r.map(flatToXZArray), (i) => { px[i] = 150; px[i + 1] = 142; px[i + 2] = 130; px[i + 3] = y; });
  }
  await pause();
  await landmarks();
  const walls = ctx.buildings?.near ? ctx.buildings.found[KEPT]?.[name] : await wallColours(ctx, pause, area);
  if (walls) for (let i = 0; i < px.length; i += 4) if (walls.array[i + 3]) {
    for (let m = 0; m < 3; m++) px[i + m] = walls.array[i + m];
    px[i + 3] = Math.max(px[i + 3], walls.array[i + 3]);
  }
  if (ctx.buildings?.near) delete ctx.buildings.found[KEPT]?.[name]; // drawn once
  return px;

  /** The hand-built houses (landmark-kit.js), which are not among the others: each in the colour most of its walls have. */
  async function landmarks() {
    const models = [], shape = (m) => m.userData.shape ?? m.geometry; // near-pieces.js: the fine one may not be there
    let since = performance.now();
    const rest = async () => { if (performance.now() - since > 8) { await pause(); since = performance.now(); } };
    ctx.scene.traverse((m) => { if (m.isMesh && m.userData.farVersion && shape(m).attributes.aKind && shape(m).attributes.color) models.push(m); });
    for (let k = models.length - 1; k >= 0; k--) {
      const m = models[k], g = shape(m), p = g.attributes.position.array, tint = g.attributes.color, kinds = g.attributes.aKind.array, ix = g.index?.array;
      m.updateWorldMatrix(true, false);
      if (!g.boundingSphere) g.computeBoundingSphere();
      const { center, radius } = g.boundingSphere.clone().applyMatrix4(m.matrixWorld), e = m.matrixWorld.elements;
      if (!p || !inside(center.x, center.z)) { models.splice(k, 1); continue; }
      const walls = [], areas = new Map(), tops = new Map(), n = ix?.length ?? p.length / 3;
      for (let i = 0; i < n; i += 3) {
        const [a, b, c] = ix ? [ix[i], ix[i + 1], ix[i + 2]] : [i, i + 1, i + 2];
        const y0 = Math.min(p[a * 3 + 1], p[b * 3 + 1], p[c * 3 + 1]), y1 = Math.max(p[a * 3 + 1], p[b * 3 + 1], p[c * 3 + 1]);
        if (y1 - y0 < 2.5) continue;
        let u = a, v = b, long = 0;
        for (const [q, o] of [[a, b], [b, c], [c, a]]) { const l = Math.hypot(p[o * 3] - p[q * 3], p[o * 3 + 2] - p[q * 3 + 2]); if (l > long) { long = l; u = q; v = o; } }
        if (long < 1.5) continue;
        const flat = Math.abs((p[b * 3] - p[a * 3]) * (p[c * 3 + 2] - p[a * 3 + 2]) - (p[c * 3] - p[a * 3]) * (p[b * 3 + 2] - p[a * 3 + 2])); // twice its area seen from above
        if (flat > 0.3 * long * (y1 - y0)) continue; // a roof
        const [ux, uy, uz, vx, vy, vz] = [0, 1, 2].map((q) => p[b * 3 + q] - p[a * 3 + q]).concat([0, 1, 2].map((q) => p[c * 3 + q] - p[a * 3 + q]));
        const area = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
        if (area < 0.2 * long * (y1 - y0)) continue; // the slanting rail of a stair is no wall
        walls.push(u, v, y1);
        const top = Math.round(y1 * 2) / 2;
        tops.set(top, (tops.get(top) ?? 0) + long);
        if (GLASS.has(kinds[a] % 32)) continue;
        const key = (Math.round(tint.getX(a) * 255) << 16) | (Math.round(tint.getY(a) * 255) << 8) | Math.round(tint.getZ(a) * 255);
        areas.set(key, (areas.get(key) ?? 0) + 2 * area);
      }
      let key = 0, most = 0;
      for (const [c, area] of areas) if (area > most) { most = area; key = c; }
      if (most < 60) { models.splice(k, 1); continue; } // statues, fountains
      const top = [...tops].reduce((a, b) => (b[1] > a[1] ? b : a))[0]; // where most of its walls end: a tower is higher, but narrow
      models[k] = { x: center.x, z: center.z, radius, top: top + e[13], walls, p, e, rgb: inDaylight([key >> 16, (key >> 8) & 255, key & 255].map((c) => Math.sqrt(c / 255) * 255)) };
      await rest();
    }
    for (const b of [...(ctx.modelled ?? []), ...(ctx.buildings?.data ?? []).filter((b) => b.modelled)]) {
      const ring = flatToXZArray(b.r[0]), [x, z] = ring;
      let own = null, near = Infinity;
      for (const m of models) { const d = Math.hypot(m.x - x, m.z - z) / m.radius; if (d < near) { near = d; own = m; } }
      if (near > 1.3) continue;
      const y = code(Math.max(ground(x, z) + b.h / 10, own.top)); // the map's height is often that of a lower part
      fill([ring], (i) => { px.set(own.rgb, i); px[i + 3] = y; });
    }
    for (const { walls, p, e, rgb } of models) {
      for (let k = 0; k < walls.length; k += 3) {
        const [u, v] = [walls[k] * 3, walls[k + 1] * 3], y = code(walls[k + 2] + e[13]), dx = p[v] - p[u], dz = p[v + 2] - p[u + 2];
        for (let j = 0, steps = Math.ceil(Math.hypot(dx, dz) / (CELL * 0.7)); j <= steps; j++) {
          const lx = p[u] + (dx * j) / steps, lz = p[u + 2] + (dz * j) / steps;
          const c = col(e[0] * lx + e[8] * lz + e[12]), r = row(e[2] * lx + e[10] * lz + e[14]);
          if (c < 1 || r < 1 || c > COLS - 2 || r > ROWS - 2) continue;
          const i = (r * COLS + c) * 4;
          px.set(rgb, i); px[i + 3] = Math.max(px[i + 3], y);
        }
      }
      await rest();
    }
  }

  /** Calls set(index) for every cell whose middle lies in the area; what an inner ring encloses is left out. */
  function fill(rings, set) {
    let z0 = Infinity, z1 = -Infinity;
    for (let i = 1; i < rings[0].length; i += 2) { z0 = Math.min(z0, rings[0][i]); z1 = Math.max(z1, rings[0][i]); }
    for (let r = Math.max(1, row(z0)); r <= Math.min(ROWS - 2, row(z1)); r++) {
      const z = Z0 + (r + 0.5) * CELL, cuts = [];
      for (const q of rings) for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) {
        if (q[i + 1] > z !== q[j + 1] > z) cuts.push(((q[j] - q[i]) * (z - q[i + 1])) / (q[j + 1] - q[i + 1]) + q[i]);
      }
      cuts.sort((a, b) => a - b);
      for (let k = 1; k < cuts.length; k += 2) {
        for (let c = Math.max(1, Math.round((cuts[k - 1] - X0) / CELL)); c < Math.min(COLS - 1, Math.round((cuts[k] - X0) / CELL)); c++) set((r * COLS + c) * 4);
      }
    }
  }
}

/** Paint as it looks on a wall outdoors: paler than in the pot. */
function inDaylight(rgb) {
  const grey = rgb[0] * 0.3 + rgb[1] * 0.55 + rgb[2] * 0.15;
  return rgb.map((c) => c + (grey - c) * 0.45);
}

/** GLSL: vec4 banks(vec3 p, vec3 dir, float pond, float loose, vec4 span, float until). rgb: quay, tree, house or bridge that water at p mirrors in direction dir, a: how much of it is not sky. `loose`: how far ripples draw the image out up and down, as a slope. `span`: the bridge on that ray, its colour and how much it covers, `until`: how far away it is, m, both from spans() (bridges/mirrored.js); it hides what lies behind it. */
export const BANKS_GLSL = /* glsl */`
  uniform sampler2D uBanks; uniform vec4 uBanksAt; uniform float uBanksOn;
  float tall(vec2 at) { return textureLod(uBanks, (at - uBanksAt.xy) / uBanksAt.zw, 0.0).a * ${TALL}.0 + ${LOW}.0; }
  vec4 banks(vec3 p, vec3 dir, float pond, float loose, vec4 span, float until) {
    float l = max(length(dir.xz), 1e-3), up = dir.y / l, t = mix(2.5, 4.0, pond), growth = mix(${GROWTH}, ${SMALL}, pond);
    int steps = pond > 0.5 ? ${FINE} : ${STEPS};
    vec2 way = dir.xz / l;
    // Walls that face the sun are brighter; which way a wall faces is not in the map: towards the water, mostly.
    float sun = smoothstep(-0.3, 0.6, -dot(way, normalize(uSunDir.xz)));
    float day = min(1.0, 1.5 * dot(uHorizon, vec3(0.3, 0.55, 0.15))) * mix(0.6, 0.95, sun);
    vec4 sum = vec4(0.0);
    for (int i = 0; i < ${FINE}; i++) {
      if (i >= steps) break;
      if (t > until && span.a > 0.0) { sum += vec4(span.rgb, 1.0) * span.a * (1.0 - sum.a); span.a = 0.0; }
      vec2 at = p.xz + way * t;
      vec4 s = textureLod(uBanks, (at - uBanksAt.xy) / uBanksAt.zw, log2(max(1.0, t * 0.05)));
      float high = s.a * ${TALL}.0 + ${LOW}.0;
      // Ripples that lean towards you mirror a house from far below its place: its image ends in a long streak, a low quay's in a short one.
      float streak = loose * mix(2.0, 5.0 - 3.0 * uNight, smoothstep(3.0, 9.0, high));
      float y = p.y + t * up, k = smoothstep(-(0.025 + streak) * t, 0.5 + (0.025 + 0.3 * loose) * t, high - y) * step(0.004, s.a) * (1.0 - sum.a); // 0: water
      if (k > 0.0) {
        vec3 c = s.rgb * day;
        float house = smoothstep(3.0, 6.0, high) * smoothstep(-0.05, 0.03, s.r - s.g); // trees are green
        c *= 1.0 + mix(0.5, 0.18, sun) * house * (1.0 - uNight); // even in the shade a pale wall is much brighter than the water
        if (uNight > 0.02 || house > 0.0) {
          // The steps are long: look where the wall is.
          float a = t / growth, b = t;
          for (int j = 0; j < 4; j++) {
            float m = 0.5 * (a + b);
            if (tall(p.xz + way * m) > p.y + m * up) b = m; else a = m;
          }
          vec2 w = p.xz + way * b;
          float at = p.y + b * up;
          // Rows of windows, along whichever axis the wall runs. Far away they melt into the wall.
          vec2 fall = abs(vec2(tall(w + vec2(4.0, 0.0)) - tall(w - vec2(4.0, 0.0)), tall(w + vec2(0.0, 4.0)) - tall(w - vec2(0.0, 4.0))));
          float along = fall.x > fall.y ? w.y : w.x;
          vec2 pane = abs(fract(vec2(along / 3.1, (at - 1.2) / 3.5)) - 0.5);
          float glass = (1.0 - smoothstep(0.17, 0.27, pane.x)) * (1.0 - smoothstep(0.24, 0.36, pane.y)) * house * smoothstep(1.0, 2.0, at) * (1.0 - smoothstep(high - 3.5, high - 2.5, at));
          c *= 1.0 - 0.58 * glass * (1.0 - smoothstep(40.0, 75.0, b)) * (1.0 - smoothstep(0.8, 2.6, loose * b)) * (1.0 - uNight);
          // At night lit ones in uneven stacks, and what the street lamps throw on the lowest floors.
          float lit = smoothstep(0.5, 1.6, sin(w.x * 0.83) + sin(w.y * 0.71 + 1.0) + 0.6 * sin((w.x + w.y) * 0.31)) * house;
          lit = mix(lit, 0.22 * house, smoothstep(40.0, 100.0, b)); // far away they run together
          c += uNight * (vec3(0.62, 0.4, 0.17) * lit + s.rgb * vec3(0.6, 0.38, 0.18) * exp(-max(y, 0.0) * 0.2));
        }
        sum += vec4(c * k, k);
      }
      if (sum.a > 0.96 || y > ${TALL + LOW}.0) break; // above every roof
      t *= growth;
    }
    sum += vec4(span.rgb, 1.0) * span.a * (1.0 - sum.a);
    return vec4(sum.rgb / max(sum.a, 0.01), sum.a);
  }`;
