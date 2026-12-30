// What years of traffic leave on a street: polished wheel tracks, repaired patches, cracks, gutters with dirt and
// leaves, manholes, drains, and the setts and grooves that tram rails lie in. Used by street-details.js.
//
// Two see-through meshes per tile, drawn after the ground in the order things were added and without writing depth, so
// layers that overlap never flicker through each other. `solid` has things with a colour of their own. `tint` only makes
// what is below it darker or lighter: it needs no light or shadow of its own, which makes it cheap although it is big.
import { hash01, pointInRing } from '../core/geo.js';
import { NumberList } from '../core/number-list.js';
import { dirtyEdges } from '../core/road-width.js';
import { ROAD_Y } from './roads.js';
import { MAJOR, RAIL, CARS, M_RAIL } from './street-index.js';
import { underStreet } from '../core/street-height.js';
import { DISTRICTS } from '../ui/map/districts.js';
import { likeMesh } from '../core/warm-programs.js';
import { ASPHALT_GREY } from '../core/asphalt-look.js';

export const LIFT = 0.055;          // clears the 5 cm by which terrain-drape.js lets streets miss the ground
const RAIL_Y = 0.195;        // with LIFT just above the rails, which terrain-drape.js lifts to 0.24
const SLOPE = 3;             // m on which the rails rise to the 5 cm more that they lie at outside a street, and their rust thins out
const LINES = 900;           // about how many rows of pixels a window has
const CRACK_MAX = 16;        // m, no crack is longer
const REDDISH = '2.0';       // a patch redder than this is no repair but red asphalt, see red()
const PATCH_MAX = 8;         // m, no repair is longer
const SIZE = 1024, M = 4;    // the texture is SIZE px square and its strips repeat every M metres along the street

// Where things are in the texture, px: [left, right] for strips, [left, top, right, bottom] for single items.
const STRIP = { setts: [8, 232], dust: [246, 312], lane: [326, 454], gutter: [470, 550], seam: [566, 598], rail: [612, 676], paint: [692, 724] };
const ITEM = {
  manhole: [744, 8, 872, 136], drain: [888, 8, 1016, 104], patch: [744, 152, 1016, 424], leaves: [745, 440, 1016, 712],
  stain: [745, 728, 872, 855], crack: [889, 728, 1016, 1016], valve: [744, 872, 808, 936],
};
// These only tint what they lie on, which is cheap. Told apart by their left edge, so nothing else may begin at one of these.
const TINT = new Set([STRIP.dust, STRIP.lane, STRIP.gutter, STRIP.seam, ITEM.stain, ITEM.crack, ITEM.leaves].map((r) => r[0]));
const CRACKS = ['crack', 'seam', 'net', 'sealed'];
const WHITE = [1, 1, 1], GRANITE = [1.35, 1.33, 1.3];
const OLD_TOWN = DISTRICTS.find(([name]) => name === 'Inom Vallgraven')[1];

/** Offsets of a street's edge from its centreline at point i, as buildRibbons mitres them (for a half width of 1). */
export function miter(p, i) {
  const n = p.length / 2;
  let nx = 0, nz = 0, m = 1, fx = 0, fz = 0;
  if (i > 0) { const dx = p[2 * i] - p[2 * i - 2], dz = p[2 * i + 1] - p[2 * i - 1], l = Math.hypot(dx, dz) || 1; fx = -dz / l; fz = dx / l; nx += fx; nz += fz; }
  if (i < n - 1) { const dx = p[2 * i + 2] - p[2 * i], dz = p[2 * i + 3] - p[2 * i + 1], l = Math.hypot(dx, dz) || 1; nx += -dz / l; nz += dx / l; }
  const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  if (i > 0 && i < n - 1) m = Math.min(1 / Math.max(Math.abs(fx * nx + fz * nz), 0.3), 2.5);
  return [nx * m, nz * m];
}

/**
 * A track is mapped as straight pieces, but its rails are one curve through their ends: how far to the right per metre the rails run at both ends of piece p.
 * There they have the direction halfway between this piece and the next, also where that belongs to another track. In a switch all take the direction of the
 * straightest way through. Where nothing follows, the piece is taken for a part of an even curve.
 */
function bowed(p, streets) {
  const n = p.xz.length / 2, i = p.i / 2;
  const lean = (k, x, z) => {
    let tx, tz;
    if (k > 0 && k < n - 1) { const [mx, mz] = miter(p.xz, k); tx = mz; tz = -mx; }
    else {
      const arms = []; // the tracks that meet here, each with its direction away from here
      for (const o of streets.around(x, z)) {
        if (o.kind !== RAIL) continue;
        if (Math.hypot(o.ax - x, o.az - z) < 0.06) arms.push([o.ux, o.uz, o.xz]);
        else if (Math.hypot(o.bx - x, o.bz - z) < 0.06) arms.push([-o.ux, -o.uz, o.xz]);
      }
      let best = 0.94; // cosine: a sharper turn than 20 degrees is no way through
      for (let a = 1; a < arms.length; a++) for (let b = 0; b < a; b++) {
        const [ax, az, at] = arms[a], [bx, bz, bt] = arms[b], straight = -(ax * bx + az * bz) + (at === bt ? 1 : 0); // a track that goes on here comes first
        const l = Math.hypot(ax - bx, az - bz) || 1, ux = (ax - bx) / l, uz = (az - bz) / l;
        if (straight > best && Math.abs(ux * p.ux + uz * p.uz) > 0.94) { best = straight; tx = ux; tz = uz; }
      }
      if (tx === undefined) return null;
    }
    const along = tx * p.ux + tz * p.uz, side = tz * p.ux - tx * p.uz;
    return Math.max(-0.35, Math.min(0.35, side / along));
  };
  const a = lean(i, p.ax, p.az), b = lean(i + 1, p.bx, p.bz);
  return [a ?? -(b ?? 0), b ?? -(a ?? 0)];
}

export function* createWear(ctx, streets) {
  const { THREE } = ctx;
  const map = yield* wearTexture(ctx), fine = ctx.quality === 'cinematic';
  const mat = new THREE.MeshStandardMaterial({
    map, bumpMap: fine ? map : null, bumpScale: 3, metalness: 0, roughness: 0.9, vertexColors: true, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  mat.name = 'street wear';
  const photo = ctx.materials.use(['setts', 'asphalt-new']);
  // Rails are bare steel, manhole covers and drains worn iron; of the rest, what is light is also worn smooth.
  // Paint is worn here and not in the texture: its strip is stretched to any width, and chips have to be as long as wide.
  // Its normals don't point up but out of the line, so that a line can be drawn about a pixel wide however far away it is:
  // from above, thinner ones broke up into crumbs.
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vStreet;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      if (normal.y < 0.5) { // paint: out of the line, as long as half its width
        float pixel = 2.0 * -(modelViewMatrix * vec4(position, 1.0)).z / (projectionMatrix[1][1] * ${LINES}.0), half0 = length(normal.xz);
        transformed.xz += normal.xz * max(0.0, 0.55 * pixel / half0 - 1.0);
      }
      vStreet = (modelMatrix * vec4(position, 1.0)).xz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${CHIPS}\n${photo.glsl}\n#define PATCH_GREY (0.7 * ${ASPHALT_GREY})`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vMapUv.x > ${((STRIP.paint[0] - 6) / SIZE).toFixed(5)} && vMapUv.x < ${((STRIP.paint[1] + 6) / SIZE).toFixed(5)}) {
        float soft = fwidth(vStreet.x) + fwidth(vStreet.y), old = 0.65 * soften(vStreet * 1.7) + 0.35 * soften(vStreet * 9.0);
        float gone = 0.06 + 0.85 * smoothstep(0.42, 0.78, old); // how much of the paint is gone around here
        float chip = 0.6 * soften(vStreet * 85.0) + 0.4 * soften(vStreet * 33.0);
        diffuseColor.a *= mix(smoothstep(gone - 0.1, gone + 0.1, 0.12 + chip), 1.0 - 0.45 * gone, smoothstep(0.012, 0.05, soft));
        diffuseColor.rgb *= 0.78 + 0.22 * soften(vStreet * 4.0 + 7.0); // tyre dirt
      }
      // Repaired asphalt, cut out here in metres: a texture stretched to size had an edge as thick as a mat's. put() has the colour's
      // place for the size: r is the tone, g and b are the width and length in units of ${PATCH_MAX} m.
      Photo repair = PHOTO_NONE;
      vec2 inPatch = (vMapUv - vec2(${(ITEM.patch[0] / SIZE).toFixed(5)}, ${(1 - ITEM.patch[3] / SIZE).toFixed(5)})) * ${(SIZE / (ITEM.patch[2] - ITEM.patch[0])).toFixed(4)}; // 0 to 1 in it
      vec2 repairM = (inPatch - 0.5) * vColor.gb * ${PATCH_MAX}.0, repairX = dFdx(repairM), repairY = dFdy(repairM);
      bool repaired = vMapUv.x > ${((ITEM.patch[0] - 4) / SIZE).toFixed(5)} && inPatch.y > -0.02 && inPatch.y < 1.02;
      if (repaired && vColor.r > ${REDDISH}) { // red asphalt, a piece of a larger field: its colour, no size and no seam
        repairX = dFdx(vStreet); repairY = dFdy(vStreet);
        if (photoOn > 0.0) repair = photoFixed(1, vStreet, repairX, repairY);
        diffuseColor = vec4(PATCH_GREY * vColor.rgb * mix(vec3(1.0), repair.tint, photoOn) * (0.78 + 0.28 * soften(vStreet * 0.9) + 0.16 * soften(vStreet * 4.3)), opacity * vColor.a);
      } else if (repaired) {
        vec2 whole = vColor.gb * ${PATCH_MAX}.0 * 0.5, in2 = whole - abs(repairM);
        float edge = min(in2.x, in2.y), odd = fract(whole.x * 37.0);
        if (whole.y > 1.1 && odd < 0.4) edge = min(edge, max(whole.x * (odd * 2.0 - 0.3) - repairM.x, whole.y * (0.1 + odd) - repairM.y)); // dug twice: a corner is missing
        edge += 0.022 * (soften(vStreet * 5.0) - 1.4);
        float pixel = max(length(repairX), length(repairY));
        if (photoOn > 0.0) repair = photoFixed(1, repairM, repairX, repairY);
        float grain = mix(0.8 + 0.4 * soften(vStreet * 60.0), 1.0, smoothstep(0.004, 0.02, pixel));
        diffuseColor.rgb = PATCH_GREY * vColor.r * mix(vec3(grain), repair.tint, photoOn) * (0.78 + 0.28 * soften(vStreet * 0.9) + 0.16 * soften(vStreet * 4.3));
        // The joint is sealed with a finger's width of tar, worn off here and there.
        float tar = (1.0 - smoothstep(0.006, 0.014 + pixel, abs(edge - 0.014))) * smoothstep(0.2, 0.5, soften(vStreet * 1.6 + 3.0)) / (1.0 + 6.0 * pixel);
        diffuseColor.rgb *= 1.0 - 0.72 * tar;
        diffuseColor.a = opacity * mix(vColor.a, 1.0, tar) * smoothstep(-0.5 * pixel - 0.003, 0.5 * pixel + 0.003, edge);
      }
      // The setts between the rails, photographed. The strip begins again every ${M} m: three pictures of 1.4 m, pressed a little.
      Photo sett = PHOTO_NONE;
      vec2 settM = vec2(${(1.19 * SIZE / (STRIP.setts[1] - STRIP.setts[0]) * 1.05).toFixed(4)}, ${(M * 1.05).toFixed(4)}), settX = dFdx(vMapUv) * settM, settY = dFdy(vMapUv) * settM;
      float setts = vMapUv.x < ${((STRIP.setts[1] + 7) / SIZE).toFixed(5)} ? photoOn : 0.0;
      if (setts > 0.0) {
        sett = settsLoose(vMapUv * settM, settX, settY);
        diffuseColor.rgb = mix(diffuseColor.rgb, vColor.rgb * vec3(0.125, 0.12, 0.112) * sett.tint * (0.8 + 0.4 * photoBlotch(vStreet * 0.35)), setts);
      }`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `
      vec3 even = normal;
      #include <normal_fragment_maps>
      if (setts > 0.0) normal = mix(normal, photoBend(even, -vViewPosition, settX, settY, sett.tilt), setts);
      if (repaired) normal = mix(normal, photoBend(even, -vViewPosition, repairX, repairY, repair.tilt), photoOn);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, sett.occlusion, setts) * mix(1.0, repair.occlusion, photoOn);');
    s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `
      float lum = dot(sampledDiffuseColor.rgb, vec3(0.333)), px = vMapUv.x * ${SIZE}.0, py = (1.0 - vMapUv.y) * ${SIZE}.0;
      float steel = step(${STRIP.rail[0]}.0, px) * step(px, ${STRIP.rail[1]}.0) * smoothstep(0.12, 0.3, lum);
      float iron = step(${ITEM.manhole[0]}.0, px) * step(py, ${ITEM.manhole[3]}.0) * smoothstep(0.03, 0.12, lum);
      float roughnessFactor = mix(mix(0.92 - 1.4 * min(lum, 0.3), 0.5, iron), 0.42, steel);
      roughnessFactor = mix(roughnessFactor, sett.roughness, setts);
      if (repaired) roughnessFactor = mix(0.9, repair.roughness, photoOn); // matt like the street around it, or the sun makes it shine brown`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = max(0.8 * steel, 0.7 * iron);')
      // Only metal shows the sky; looking it up for stone as well made Cinematic frames about 15% slower.
      .replace('#include <lights_fragment_maps>', 'if (metalnessFactor > 0.01) {\n#include <lights_fragment_maps>\n}');
  };
  ctx.sky?.reflect(mat);
  const tint = tintMaterial(THREE, map), layer = () => ({ pos: new NumberList(), col: new NumberList(), uv: new NumberList(), out: [] });
  for (const m of [mat, tint]) ctx.prepare(likeMesh(m, 4));
  const newOut = () => ({ solid: layer(), tint: layer(), rail: layer() });

  /** One flat quad a-b-c-d (each [x, y, z]), uv in px, alpha at a+d and b+c. Turned to face up. */
  function put(out, a, b, c, d, uv, col, a0 = 1, a1 = a0) {
    out = out[TINT.has(uv[0]) ? 'tint' : uv[0] >= STRIP.rail[0] && uv[0] <= STRIP.rail[1] ? 'rail' : 'solid'];
    const v = [a, b, c, d], up = (c[2] - a[2]) * (d[0] - b[0]) - (c[0] - a[0]) * (d[2] - b[2]) > 0;
    const order = up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const k of order) {
      out.pos.push(v[k][0], v[k][1], v[k][2]);
      out.col.push(col[0], col[1], col[2], k === 0 || k === 3 ? a0 : a1);
      out.uv.push(uv[2 * k] / SIZE, 1 - uv[2 * k + 1] / SIZE);
    }
    return order;
  }

  /** Runs along piece p from t0 to t1 (metres), between the offsets d0 and d1, cut to follow the ground. */
  function strip(out, p, t0, t1, d0, d1, name, { y = ROAD_Y, y1 = y, bow = null, col = WHITE, a0 = 1, a1 = a0, from = p.from, u: [u0, u1] = STRIP[name] } = {}) {
    const e0 = (p.m0 ??= miter(p.xz, p.i / 2)), e1 = (p.m1 ??= miter(p.xz, p.i / 2 + 1));
    const pt = (t, d) => {
      const f = t / p.len, b = bow ? p.len * f * (1 - f) * (bow[0] * (1 - f) - bow[1] * f) : 0;
      const x = p.ax + p.ux * t - p.uz * b + (e0[0] + (e1[0] - e0[0]) * f) * d, z = p.az + p.uz * t + p.ux * b + (e0[1] + (e1[1] - e0[1]) * f) * d;
      return [x, underStreet(ctx, x, z, ROAD_Y + LIFT) + y + (y1 - y) * (t - t0) / (t1 - t0 || 1) + LIFT, z];
    };
    const cut = (s, e, A, D, B, C, as, ae) => {
      const len = e - s;
      if (len > 3) {
        const m = (s + e) / 2, P = pt(m, d0), Q = pt(m, d1);
        if (len > 16 || Math.abs(P[1] - (A[1] + B[1]) / 2) > 0.015 || Math.abs(Q[1] - (C[1] + D[1]) / 2) > 0.015) {
          cut(s, m, A, D, P, Q, as, (as + ae) / 2); cut(m, e, P, Q, B, C, (as + ae) / 2, ae);
          return;
        }
      }
      const base = Math.floor((from + s) / M) * M, v0 = ((from + s - base) / M) * SIZE, v1 = ((from + e - base) / M) * SIZE;
      put(out, A, B, C, D, [u0, v0, u0, v1, u1, v1, u1, v0], col, as, ae);
    };
    cut(t0, t1, pt(t0, d0), pt(t0, d1), pt(t1, d0), pt(t1, d1), a0, a1);
  }

  /** A single item of w x l metres lying at x,z, turned along ux,uz. */
  function item(out, x, z, ux, uz, w, l, name, { y = ROAD_Y, col = WHITE, a = 1 } = {}) {
    const [x0, y0, x1, y1] = ITEM[name];
    const pt = (r, f) => { const px = x - uz * r + ux * f, pz = z + ux * r + uz * f; return [px, underStreet(ctx, px, pz, ROAD_Y + LIFT) + y + LIFT, pz]; };
    put(out, pt(-w / 2, -l / 2), pt(-w / 2, l / 2), pt(w / 2, l / 2), pt(w / 2, -l / 2), [x0, y1, x0, y0, x1, y0, x1, y1], col, a);
  }

  /** A crack of `kind` around the spot t, d of piece p, in a strip of w x l metres along the street or across it. The shader draws it: every seed another one. */
  function crack(out, p, t, d, across, w, l, kind, seed) {
    const [x0, y0, x1, y1] = ITEM.crack, [x, z] = at(p, t, d), ux = across ? -p.uz : p.ux, uz = across ? p.ux : p.uz, n = Math.ceil(l / 3);
    const pt = (r, f) => { const px = x - uz * r + ux * f, pz = z + ux * r + uz * f; return [px, underStreet(ctx, px, pz, ROAD_Y + LIFT) + ROAD_Y + LIFT, pz]; };
    const col = [(CRACKS.indexOf(kind) + 0.05 + 0.9 * (seed % 1)) / CRACKS.length, w / CRACK_MAX, l / CRACK_MAX];
    for (let k = 0; k < n; k++) { // in pieces that follow the ground
      const a = k / n, b = (k + 1) / n, va = y1 + (y0 - y1) * a, vb = y1 + (y0 - y1) * b;
      put(out, pt(-w / 2, (a - 0.5) * l), pt(-w / 2, (b - 0.5) * l), pt(w / 2, (b - 0.5) * l), pt(w / 2, (a - 0.5) * l), [x0, va, x0, vb, x1, vb, x1, va], col);
    }
  }

  const at = (p, t, d) => [p.ax + p.ux * t - p.uz * d, p.az + p.uz * t + p.ux * d];
  const clear = (p, t, d, isEdge) => t > 0 && t < p.len && !streets.unpainted(p, ...at(p, t, d), isEdge);

  /** Where the piece of track p lies in a street: [from, to, whether in setts], in metres along it. */
  function inStreet(p) {
    if (p.inStreet) return p.inStreet;
    const n = Math.max(1, Math.round(p.len / 4)), beds = p.inStreet = [];
    for (let k = 0; k < n; k++) {
      const s = (k / n) * p.len, e = ((k + 1) / n) * p.len;
      const under = [s + 0.05, e - 0.05].map((t) => [-1.1, 1.1].map((d) => streets.covering(...at(p, t, d), CARS))).flat();
      if (!under.every(Boolean)) continue;
      const setts = !!under[0].stone || pointInRing(...at(p, (s + e) / 2, 0), OLD_TOWN);
      if (beds.at(-1)?.[1] === s && beds.at(-1)[2] === setts) beds.at(-1)[1] = e; else beds.push([s, e, setts]);
    }
    return beds;
  }

  /** Whether the tram track p leaves the street at t, an end of a stretch in it: there its rails go on 5 cm higher. The next piece may be in another tile.
   * `rust`: whether that ends there. So it does at a bridge, where the rails lie as high as in the street, but not where one of two tracks goes on in the street. */
  function leaves(p, t, rust = false) {
    if (p.cls !== 'tram') return false;
    if (t > 0 && t < p.len) return !inStreet(p).some(([s, e], k, all) => (s === t && all[k - 1]?.[1] === t) || (e === t && all[k + 1]?.[0] === t));
    const [x, z] = at(p, t, 0), away = t > 0 ? 1 : -1; // along p, which way it goes on
    let out = false;
    for (const o of streets.around(x, z)) {
      if (o === p || o.kind !== RAIL || o.cls !== 'tram' || (o.deck && !rust)) continue;
      const begins = Math.hypot(o.ax - x, o.az - z) < 0.06;
      if (!begins && Math.hypot(o.bx - x, o.bz - z) >= 0.06) continue;
      const beds = o.deck ? [] : inStreet(o), stays = begins ? beds[0]?.[0] === 0 : beds.at(-1)?.[1] === o.len;
      if (!stays) out = true;
      else if (rust && (o.ux * p.ux + o.uz * p.uz) * away * (begins ? 1 : -1) > 0) return false;
    }
    return out;
  }

  /**
   * Tram tracks in a street lie in its asphalt, browner than the rest, as on Avenyn and Stigberget (docs/reference/trams-and-tracks.md).
   * Inside the moat, and where the street itself is laid with setts, they lie in setts. A rail has its groove on the inner side; in gravel or grass it has none.
   */
  function track(p, out, crossings) {
    const loose = (s, e) => !!ctx.looseBedAt?.(...at(p, (s + e) / 2, 0));
    const beds = inStreet(p), runs = [];
    for (const [s, e, setts] of beds) {
      if (runs.at(-1)?.[1] === s) runs.at(-1)[1] = e; else runs.push([s, e]);
      const n = Math.max(1, Math.round((e - s) / 4));
      if (!setts) for (let k = 0; k < n; k++) between(p, s + (e - s) * k / n, s + (e - s) * (k + 1) / n, out, crossings);
    }
    /** Calls fn(from, to, height at from, height at to) for a stretch in the street: 1 is that of the track outside it, 0 its own. */
    const slopes = (s, e, rust, fn) => {
      const up = leaves(p, s, rust), down = leaves(p, e, rust), l = Math.min(SLOPE, (e - s) / (up && down ? 2 : 1));
      if (up) fn(s, s + l, 1, 0);
      if (e - s > l * (up + down) + 0.01) fn(up ? s + l : s, down ? e - l : e, 0, 0);
      if (down) fn(e - l, e, 0, 1);
    };
    for (const [s, e, setts] of beds) {
      if (setts) {
        strip(out, p, s, e, -1.19, 0, 'setts', { col: GRANITE });
        strip(out, p, s, e, 0, 1.19, 'setts', { col: GRANITE, from: p.from + 1.75 });
        continue;
      }
      slopes(s, e, true, (t0, t1, h0, h1) => strip(out, p, t0, t1, -1.25, 1.25, 'dust', { a0: 1 - h0, a1: 1 - h1 })); // the wheels carry it out of the street only so far
      // The asphalt cracks along the rails.
      for (const side of [-1, 1]) for (let t = s, k = 0; e - t > 1; t += 5, k++) {
        if (hash01(`t${p.id}:${p.i}:${side}:${s | 0}:${k}`) < 0.4 && !loose(t, Math.min(e, t + 5))) strip(out, p, t, Math.min(e, t + 5), side * 0.98 - 0.11, side * 0.98 + 0.11, 'seam');
      }
    }
    // Tram rails have their groove everywhere, a railway's only where a street crosses it: the rest is roads.js's. On a bed of their own (track-beds.js) they lie clear of the plain ribbon that roads.js
    // draws, which bends with the ground a little differently.
    return () => {
      const lay = (s, e, y, y1, free) => {
        const bow = (p.bow ??= bowed(p, streets)), n = Math.max(1, Math.min(6, Math.ceil((e - s) / p.len * (Math.abs(bow[0]) + Math.abs(bow[1])) / 0.05)));
        for (let k = 0; k < n; k++) {
          const a = s + (e - s) * k / n, b = s + (e - s) * (k + 1) / n;
          const how = { y: y + (y1 - y) * k / n, y1: y + (y1 - y) * (k + 1) / n, bow };
          for (const side of [-1, 1]) {
            const o = side * 0.72;
            if (!free) { strip(out, p, a, b, o + side * 0.125, o - side * 0.125, 'rail', how); continue; }
            // Both halves are the outer one, from the dirt to the middle of the head.
            for (const d of [-0.096, 0.096]) strip(out, p, a, b, o + d, o, 'rail', { ...how, u: [STRIP.rail[0], STRIP.rail[0] + 24.5] });
          }
        }
      };
      const rails = (s, e, y, y1 = y) => {
        if (e - s <= 0.01) return;
        const steps = Math.max(1, Math.round((e - s) / 4)), t = (k) => s + (e - s) * k / steps;
        for (let k = 0, j; k < steps; k = j) { // as long as they lie in the same kind of bed
          for (j = k + 1; j < steps && loose(t(j), t(j + 1)) === loose(t(k), t(k + 1));) j++;
          lay(t(k), t(j), y + (y1 - y) * k / steps, y + (y1 - y) * j / steps, loose(t(k), t(k + 1)));
        }
      };
      let from = 0;
      const own = p.cls === 'tram' ? rails : () => {};
      for (const [s, e] of runs) {
        own(from, s, RAIL_Y + 0.05);
        slopes(s, e, false, (t0, t1, h0, h1) => rails(t0, t1, RAIL_Y + 0.05 * h0, RAIL_Y + 0.05 * h1));
        from = e;
      }
      own(from, p.len, RAIL_Y + 0.05);
    };
  }

  /** The double white line between two tracks that run side by side in a street, from s to e metres along p. */
  function between(p, s, e, out, crossings) {
    const ends = [s, e].map((t) => {
      for (const o of streets.around(...at(p, t, 0))) {
        if (!(M_RAIL & (1 << o.kind)) || o.id <= p.id || Math.abs(o.ux * p.ux + o.uz * p.uz) < 0.99) continue; // of a pair, one draws the line
        const [x, z] = at(p, t, 0), f = (o.ax - x) * p.ux + (o.az - z) * p.uz, g = (o.bx - x) * p.ux + (o.bz - z) * p.uz;
        if (Math.min(f, g) > 0.01 || Math.max(f, g) < -0.01) continue; // not beside this spot
        const d = (z - o.az) * o.ux - (x - o.ax) * o.uz, off = -d * Math.sign(o.ux * p.ux + o.uz * p.uz);
        if (Math.abs(off) > 2.7 && Math.abs(off) < 4.6) return off / 2;
      }
      return null;
    });
    if (ends[0] === null || ends[1] === null || Math.abs(ends[0] - ends[1]) > 0.3) return;
    for (const [t, d] of [[s, ends[0]], [(s + e) / 2, (ends[0] + ends[1]) / 2], [e, ends[1]]]) {
      const [x, z] = at(p, t, d);
      if (crossings.near(x, z, 6) || ctx.platformAt?.(x, z) || !streets.covering(x, z, CARS)) return;
      for (const o of streets.around(x, z)) { // not at junctions, nor where a track branches off
        if (Math.abs(o.ux * p.ux + o.uz * p.uz) > 0.97) continue;
        const l = Math.max(0, Math.min(o.len, (x - o.ax) * o.ux + (z - o.az) * o.uz));
        if (Math.hypot(o.ax + o.ux * l - x, o.az + o.uz * l - z) < o.hw + 0.5) return;
      }
    }
    const pt = (t, d) => { const [x, z] = at(p, t, d); return [x, underStreet(ctx, x, z, ROAD_Y + LIFT) + ROAD_Y + LIFT, z]; };
    for (const o of [-0.12, 0.12]) paint(out, pt(s, ends[0] + o - 0.05), pt(e, ends[1] + o - 0.05), pt(e, ends[1] + o + 0.05), pt(s, ends[0] + o + 0.05), e - s, hash01(p.id + s));
  }

  /** Wheel tracks, seams, patches, manholes on one piece of street. */
  function street(p, out) {
    if (p.kind !== MAJOR) return;
    if (p.stone) return manholes(p, out);
    const step = 6, highway = p.lanes, lanes = highway ? Array.from({ length: highway.lanes }, (_, i) => highway.off + (i + 0.5 - highway.lanes / 2) * highway.lane) : p.driven?.at ?? [0];
    // Every street has its age: a third are new enough to be whole, and some have had their cracks sealed with tar.
    const age = Math.max(0, hash01(`age${p.id}`) * 1.5 - 0.5), sealed = hash01(`tar${p.id}`) < 0.3;
    const w = Math.min(2.5, (p.driven?.w ?? p.hw) * 0.86), n = Math.max(1, Math.round(p.len / step));
    const bands = lanes.map((d) => [d - w / 2, d + w / 2, 'lane']);
    if (highway) for (const [d0, d1] of dirtyEdges(p.lines, p.hw)) bands.push([d0, d1, 'gutter']);
    for (const [d0, d1, name] of bands) {
      const on = [], d = (d0 + d1) / 2, isEdge = name === 'gutter'; // no grit where ramps join: everybody drives there
      for (let k = 0; k <= n; k++) on.push(clear(p, Math.min(p.len - 0.02, Math.max(0.02, (k / n) * p.len)), d, isEdge) ? 1 : 0);
      let s = 0;
      for (let k = 1; k <= n; k++) {
        // Long even stretches become one strip.
        if (k < n && on[k] === on[k - 1] && on[k + 1] === on[k] && on[s] === on[k]) continue;
        if (on[s] || on[k]) strip(out, p, (s / n) * p.len, (k / n) * p.len, d0, d1, name, { a0: on[s], a1: on[k] });
        s = k;
      }
    }
    // The seam where two widths of asphalt meet.
    if (p.hw > 2.9 && !highway) for (let t = 0, k = 0; t < p.len; t += 7, k++) {
      const e = Math.min(p.len, t + 7), h = hash01(`s${p.id}:${p.i}:${k}`);
      if (h < 0.5 * age && e - t > 1 && clear(p, t + 0.02, 0.28) && clear(p, e - 0.02, 0.28)) crack(out, p, (t + e) / 2, 0.28, false, 0.4, e - t, sealed && h < 0.25 ? 'sealed' : 'seam', h * 2);
    }
    every(p, 17, 'p', (t, h, k) => {
      const w1 = 1.1 + 1.6 * h[1], l = 1.4 + 5 * h[2] * h[2], d = (h[3] - 0.5) * 2 * (p.hw - w1 / 2 - 0.4);
      if (h[0] > (highway ? 0.12 : 0.5) || !clear(p, t - l / 2, d) || !clear(p, t + l / 2, d)) return;
      const c = h[4] < 0.6 ? 0.84 + 0.35 * h[4] : 1.05 + 0.35 * h[4]; // new asphalt is darker, old lighter
      item(out, ...at(p, t, d), p.ux, p.uz, w1, l, 'patch', { col: [c, w1 / PATCH_MAX, l / PATCH_MAX], a: 0.78 }); // the wear of the street goes on over it
    });
    if (age) every(p, 9, 'c', (t, h) => {
      if (h[0] > 0.3 + 0.45 * age) return;
      const kind = h[1] < 0.3 ? 'net' : h[1] < 0.6 ? 'across' : 'along';
      if (kind === 'across') { // the winter's frost pulls the asphalt apart from kerb to kerb, or half the way
        const half = h[2] < 0.5 && p.hw > 2.9, l = Math.min(CRACK_MAX, half ? p.hw - 0.4 : 2 * p.hw - 0.8), d = half ? (h[3] < 0.5 ? -1 : 1) * p.hw / 2 : 0;
        if ([-0.45, 0, 0.45].every((f) => clear(p, t, d + f * l))) crack(out, p, t, d, true, 0.8, l, sealed ? 'sealed' : 'crack', h[3]);
        return;
      }
      // Heavy wheels break it into a net, most of all at the edge of the street, where it has the least support.
      const net = kind === 'net', w = net ? 0.7 + 0.6 * h[2] : 0.9, l = net ? 1 + 2.2 * h[3] : 2 + 4 * h[2], side = h[4] < 0.5 ? -1 : 1;
      const d = side * (net ? p.hw - 0.45 - w / 2 : (p.hw - 0.8) * h[3]);
      if (clear(p, t - l / 2, d) && clear(p, t + l / 2, d)) crack(out, p, t, d, false, w, l, net ? 'net' : sealed ? 'sealed' : 'crack', h[2]);
    });
    every(p, 13, 'o', (t, h) => {
      const d = (h[1] > 0.5 ? 1 : -1) * p.hw * 0.5 + (h[3] - 0.5) * 0.8;
      if (h[0] < 0.4 && clear(p, t, d)) item(out, ...at(p, t, d), h[2] - 0.5, 0.5, 0.5 + h[4], 0.5 + h[4], 'stain', { a: 0.4 + 0.4 * h[2] });
    });
    if (!highway && !(p.ramp && (p.cls === 'motorway' || p.cls === 'trunk'))) manholes(p, out);
  }

  function manholes(p, out) {
    every(p, 29, 'm', (t, h) => {
      const d = (h[1] > 0.5 ? 1 : -1) * (p.hw * (0.25 + 0.4 * h[3]));
      if (h[0] > 0.75 || !clear(p, t - 0.5, d) || !clear(p, t + 0.5, d)) return;
      item(out, ...at(p, t, d), p.ux, p.uz, 0.74, 0.74, 'manhole');
      if (h[4] < 0.5 && clear(p, t + 1.6, d * 0.8)) item(out, ...at(p, t + 1.6, d * 0.8), p.ux, p.uz, 0.26, 0.26, 'valve');
    });
  }

  /** Calls fn(distance along p, five random numbers) about every `gap` metres of the whole street. */
  function every(p, gap, key, fn) {
    for (let k = Math.floor(p.from / gap); k * gap < p.from + p.len; k++) {
      const h = [0, 1, 2, 3, 4].map((j) => hash01(`${key}${p.id}:${k}:${j}`)), t = (k + 0.15 + 0.7 * h[4]) * gap - p.from;
      if (t > 0 && t < p.len) fn(t, h, k);
    }
  }

  /** Dirt, drains and leaves along a kerb: side is 1 or -1, t0..t1 metres along p. */
  function gutter(p, side, t0, t1, out) {
    strip(out, p, t0, t1, side * (p.hw - 0.32), side * p.hw, 'gutter');
    every(p, 26, side > 0 ? 'dr' : 'dl', (t, h) => {
      if (h[0] < 0.7 && t > t0 + 0.4 && t < t1 - 0.4) item(out, ...at(p, t, side * (p.hw - 0.2)), p.ux, p.uz, 0.4, 0.3, 'drain');
    });
    every(p, 3.1, side > 0 ? 'lr' : 'll', (t, h, k) => {
      // One stretch of some 60 m in ten; the others are swept.
      if (h[0] > 0.6 || hash01(`unswept${p.id}:${Math.floor(k / 20)}`) > 0.1 || t < t0 + 0.5 || t > t1 - 0.5) return;
      const [x, z] = at(p, t, side * (p.hw - LITTER[0] / 2 - 0.02));
      if (underTrees(x, z)) item(out, x, z, side * p.ux, side * p.uz, LITTER[0], LITTER[1] * (0.8 + h[1] * 0.4), 'leaves', { a: 0.95 });
    });
  }

  // Whether a spot lies under trees, or within some 10 m of one.
  let trees = null;
  const square = (ix, iz) => (ix + 4096) * 8192 + iz + 4096; // 8 m
  function underTrees(x, z) {
    if (!trees) {
      if (!ctx.trees) return false; // still being planted
      trees = new Set();
      for (const t of ctx.trees.list) trees.add(square(Math.floor(t.x / 8), Math.floor(t.z / 8)));
    }
    const ix = Math.floor(x / 8), iz = Math.floor(z / 8);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (trees.has(square(ix + a, iz + b))) return true;
    return false;
  }

  function meshes(out) {
    const rails = build(out.rail, mat, -0.5); // the wheels keep the dust off them
    if (rails) rails.name = 'tram-rails';
    return [build(out.solid, mat, -2), build(out.tint, tint, -1), rails].filter(Boolean);
  }
  function build(out, material, order) {
    if (!out.pos.length) return null;
    const g = new THREE.BufferGeometry(), n = out.pos.length / 3, nor = new Float32Array(n * 3);
    for (let i = 1; i < nor.length; i += 3) nor[i] = 1;
    for (const [at, ...sides] of out.out) nor.set(sides, at);
    g.setAttribute('position', new THREE.BufferAttribute(out.pos.done(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(out.col.done(), 4));
    g.setAttribute('uv', new THREE.BufferAttribute(out.uv.done(), 2));
    const m = new THREE.Mesh(g, material);
    m.receiveShadow = material === mat;
    m.renderOrder = order; // before other see-through things, after everything solid
    return m;
  }

  /** Paint: a quad between offsets d0 and d1, worn like the rest. `v` picks which part of the strip is used. */
  function paint(out, a, b, c, d, len, v = 0) {
    const [u0, u1] = STRIP.paint, v0 = v * SIZE, v1 = v0 + (len / M) * SIZE;
    const at = out.solid.pos.length, order = put(out, a, b, c, d, [u0, v0, u0, v1, u1, v1, u1, v0], WHITE), x = (d[0] - a[0]) / 2, z = (d[2] - a[2]) / 2;
    out.solid.out.push([at, ...order.flatMap((k) => (k < 2 ? [-x, 0, -z] : [x, 0, z]))]);
  }

  /** Red asphalt on a quad: that of a repaired patch, without its seam. col: times the grey of a patch, its red above REDDISH, by which the shader knows it. */
  function red(out, a, b, c, d, col) {
    const [x0, y0, x1, y1] = ITEM.patch;
    put(out, a, b, c, d, [x0 + 20, y0 + 20, x0 + 20, y1 - 20, x1 - 20, y1 - 20, x1 - 20, y0 + 20], col);
  }

  const fade = (amount) => { mat.opacity = amount; tint.uniforms.shown.value = amount; };
  return { newOut, track, street, gutter, paint, red, meshes, fade };
}

/** Soft random blotches, one per unit, 0 to 1. */
const DICE = `
  float dice(vec2 c) { return fract(sin(dot(mod(c, 419.0), vec2(12.99, 78.23))) * 437.58); }
  float soften(vec2 q) {
    vec2 c = floor(q), f = q - c; f *= f * (3.0 - 2.0 * f);
    return mix(mix(dice(c), dice(c + vec2(1.0, 0.0)), f.x), mix(dice(c + vec2(0.0, 1.0)), dice(c + 1.0), f.x), f.y);
  }`;
const CHIPS = `
  varying vec2 vStreet;${DICE}`;

const LITTER = [0.8, 1.6]; // m across and along: one stretch of leaves at a kerb

/** What is below times two times this: mid-grey changes nothing, so it can brighten as well as darken. */
function tintMaterial(THREE, map) {
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, shown: { value: 1 } }, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec2 vAt; varying vec4 vC; void main() { vAt = uv; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float shown; varying vec2 vAt; varying vec4 vC;
      ${DICE}
      /** How much of a pixel a line w metres wide covers; e is how far off its middle this is. Thinner than a pixel it fades instead of breaking up. */
      float line(float e, float w) {
        float pixel = max(1e-4, length(vec2(dFdx(e), dFdy(e))));
        return clamp((0.5 * max(w, pixel) - abs(e)) / pixel + 0.5, 0.0, 1.0) * min(1.0, w / pixel);
      }
      float wander(float y, float s, float wide) {
        return (soften(vec2(y * 0.6, s)) - 0.5) * wide + (soften(vec2(y * 3.1, s + 3.0)) - 0.5) * (0.04 + 0.12 * wide) + (soften(vec2(y * 13.0, s + 7.0)) - 0.5) * 0.035 + (soften(vec2(y * 57.0, s + 9.0)) - 0.5) * 0.011;
      }
      /** at: metres from the middle of the strip, across and along; size: of the strip. How much light the crack takes, 0 to 1. */
      float cracked(vec2 at, vec2 size) {
        float n = vC.r * ${CRACKS.length}.0, kind = floor(n), s = floor((n - kind) * 60.0) * 7.0 + 1.0, y = at.y + s;
        float end = 0.5 * size.y - abs(at.y);
        if (kind == 2.0) { // a net: the border between cells of a hand's width
          vec2 q = at * 7.5 + vec2(s, 0.5 * s) + 0.35 * vec2(soften(at * 19.0 + s), soften(at * 19.0 - s)), c = floor(q);
          float a = 9.0, b = 9.0;
          for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
            vec2 o = c + vec2(i, j), r = o + 0.15 + 0.7 * vec2(dice(o), dice(o + 31.0)) - q;
            float d = length(r);
            if (d < a) { b = a; a = d; } else b = min(b, d);
          }
          vec2 rim = abs(at) / size * 2.0;
          float old = 1.15 - length(rim) + 0.9 * (soften(at * 4.0 + s) - 0.5);
          return line((b - a) / 11.0, 0.009 * smoothstep(0.0, 0.5, old)) * 0.8 * smoothstep(0.0, 0.1, min(0.5 * size.x - abs(at.x), end));
        }
        if (kind == 3.0) { // tar poured over it in a band, laid by hand: smooth, and in places not quite closed
          float e = at.x - wander(y, s, 0.5 * size.x) * 0.8;
          return line(e, (0.05 + 0.03 * soften(vec2(y * 2.3, s + 5.0))) * smoothstep(0.0, 0.06, end)) * (0.62 + 0.2 * soften(vec2(y * 1.7, s + 11.0)));
        }
        float wide = kind == 1.0 ? 0.06 : 0.55 * size.x, e = at.x - wander(y, s, wide);
        float w = (0.002 + 0.009 * soften(vec2(y * 2.1, s + 5.0))) * smoothstep(0.18, 0.4, soften(vec2(y * 1.1, s + 13.0))) * smoothstep(0.0, 0.7, end);
        float dark = line(e, w);
        // One or two side cracks run off at an angle.
        if (kind == 0.0) for (float k = 0.0; k < 2.0; k++) {
          float from = (fract(s * 0.37 + k * 0.45) - 0.6) * size.y, on = at.y - from, way = k == 0.0 ? 0.45 : -0.6;
          if (on > 0.0 && on < 0.7) dark = max(dark, line(e - way * on - 0.05 * (soften(vec2(y * 9.0, s + 17.0 + k)) - 0.5), w * 0.7 * (1.0 - on / 0.7)));
        }
        return dark * 0.85;
      }
      void main() {
        vec4 t = texture2D(map, vAt);
        vec2 q = (vAt - vec2(${(ITEM.crack[0] / SIZE).toFixed(5)}, ${(1 - ITEM.crack[3] / SIZE).toFixed(5)})) * vec2(${(SIZE / (ITEM.crack[2] - ITEM.crack[0])).toFixed(4)}, ${(SIZE / (ITEM.crack[3] - ITEM.crack[1])).toFixed(4)}); // 0 to 1 in the strip
        if (q.x > -0.03 && q.y < 1.01) {
          vec2 size = vC.gb * ${CRACK_MAX}.0;
          gl_FragColor = vec4(vec3(0.5 - 0.34 * cracked((q - 0.5) * size, size) * shown), 1.0);
          return;
        }
        gl_FragColor = vec4(mix(vec3(0.5), sqrt(t.rgb), t.a * vC.a * shown), 1.0);
      }`,
  });
  m.name = 'street dirt';
  return m;
}

// ---------- The texture. Drawn with canvas calls, which are much faster than setting pixels one by one.
function* wearTexture({ THREE, quality }) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d');
  let seed = 11;
  const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const grey = (v, a = 1, warm = 0) => `rgba(${Math.round(v + warm)},${Math.round(v)},${Math.round(v - warm)},${a})`;
  const clip = (x, y, w, h, draw) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); draw(); g.restore(); };
  const dots = (x, y, w, h, n, r, style) => { for (let i = 0; i < n; i++) { g.fillStyle = style(); const s = r * (0.5 + R()); g.fillRect(x + R() * w, y + R() * h, s, s); } };

  // Setts, 12 x 16 cm, in rows across the track. The strip is 1.19 m wide and 4 m long.
  {
    const [x0, x1] = STRIP.setts, w = x1 - x0, rows = 32, rh = SIZE / rows, cols = 8;
    clip(x0 - 6, 0, w + 12, SIZE, () => {
      g.fillStyle = '#35322e'; g.fillRect(x0 - 6, 0, w + 12, SIZE);
      for (let r = 0; r < rows; r++) for (let k = -1; k <= cols; k++) {
        const cw = w / cols, x = x0 + (k + (r % 2) * 0.5) * cw + 2 + R() * 2, y = r * rh + 2 + R() * 1.5, v = 74 + R() * 44, warm = R() * 8;
        g.fillStyle = grey(v * 0.8, 1, warm); round(g, x, y, cw - 4, rh - 4, 5); g.fill();
        g.fillStyle = grey(v, 1, warm); round(g, x + 1, y + 1, cw - 8, rh - 8, 5); g.fill();
        g.fillStyle = grey(v * 1.15, 0.5, warm); g.fillRect(x + 6 + R() * 6, y + 5 + R() * 5, 8 + R() * 8, 5 + R() * 6);
      }
      dots(x0, 0, w, SIZE, 2600, 2.5, () => (R() < 0.5 ? 'rgba(20,18,16,.35)' : 'rgba(190,184,172,.22)'));
    });
  }
  // Dust between and beside the rails (72 cm from the middle), brown from rust. 2.5 m wide in all.
  {
    const [x0, x1] = STRIP.dust, w = x1 - x0, band = g.createLinearGradient(x0, 0, x1, 0);
    for (const [t, c, a] of [[0, '130,125,121', 0], [0.12, '124,117,111', 0.75], [0.21, '110,99,90', 1], [0.32, '126,119,114', 0.9], [0.5, '132,126,122', 0.9], [0.68, '126,119,114', 0.9], [0.79, '110,99,90', 1], [0.88, '124,117,111', 0.75], [1, '130,125,121', 0]]) band.addColorStop(t, `rgba(${c},${a})`);
    g.fillStyle = band; g.fillRect(x0, 0, w, SIZE);
  }
  yield;
  // Lane: two wheel tracks and the dark, oily middle between them.
  {
    const [x0, x1] = STRIP.lane, w = x1 - x0, band = g.createLinearGradient(x0, 0, x1, 0);
    for (const [t, v, a] of [[0, 215, 0], [0.12, 215, 0.1], [0.2, 215, 0.17], [0.3, 215, 0.1], [0.4, 10, 0.02], [0.5, 10, 0.17], [0.6, 10, 0.02], [0.7, 215, 0.1], [0.8, 215, 0.17], [0.88, 215, 0.1], [1, 215, 0]]) band.addColorStop(t, grey(v, a, 2));
    g.fillStyle = band; g.fillRect(x0, 0, w, SIZE);
  }
  yield;
  // Gutter: darker towards the kerb, sand and grit washed up against it.
  {
    const [x0, x1] = STRIP.gutter, w = x1 - x0, band = g.createLinearGradient(x0, 0, x1, 0);
    for (const [t, a] of [[0, 0], [0.4, 0.22], [0.8, 0.5], [1, 0.75]]) band.addColorStop(t, `rgba(24,21,17,${a})`);
    clip(x0, 0, w + 8, SIZE, () => {
      g.fillStyle = band; g.fillRect(x0, 0, w + 8, SIZE);
      for (let i = 0; i < 2600; i++) { const s = 1 + R() * 2.5; g.fillStyle = R() < 0.6 ? `rgba(225,208,176,${0.25 + R() * 0.4})` : 'rgba(15,13,11,.5)'; g.fillRect(x0 + w * Math.sqrt(R()) , R() * SIZE, s, s); }
    });
  }
  yield;
  // Seam: a wandering crack, sealed with tar in places. It ends where it began, as the strip repeats.
  {
    const [x0, x1] = STRIP.seam, mid = (x0 + x1) / 2, ph = [R() * 6, R() * 6, R() * 6];
    const X = (y) => { const a = (y / SIZE) * Math.PI * 2; return mid + 5 * Math.sin(a + ph[0]) + 2 * Math.sin(a * 5 + ph[1]) + 0.8 * Math.sin(a * 23 + ph[2]); };
    for (let y = 0; y < SIZE; y += 4) {
      const sealed = Math.sin((y / SIZE) * Math.PI * 4 + ph[1]) > 0.1;
      g.strokeStyle = sealed ? 'rgba(16,16,17,.6)' : 'rgba(14,13,12,.7)'; g.lineWidth = sealed ? 6 + Math.sin(y * 0.05) : 1.8 + 0.9 * Math.sin(y * 0.11);
      g.beginPath(); g.moveTo(X(y - 1), y - 1); g.lineTo(X(y + 5), y + 5); g.stroke();
    }
  }
  yield;
  // Rail: steel head, groove and the thin lip beyond it, 13 cm in all. The street runs right up to them: only a joint of uneven width, and dirt that thins out.
  {
    const [x0, x1] = STRIP.rail, from = x0 + 16, to = x0 + 48, ph = [R() * 6, R() * 6, R() * 6, R() * 6];
    const dirt = g.createLinearGradient(x0, 0, x1, 0);
    for (const [t, a] of [[0, 0], [0.12, 0.12], [0.25, 0.42], [0.75, 0.42], [0.88, 0.12], [1, 0]]) dirt.addColorStop(t, `rgba(38,29,23,${a})`);
    g.fillStyle = dirt; g.fillRect(x0, 0, x1 - x0, SIZE);
    // Whole waves only, as the strip repeats.
    const joint = (y, k) => { const a = (y / SIZE) * Math.PI * 2; return 2.6 + 1.3 * Math.sin(a * 3 + ph[k]) + 0.9 * Math.sin(a * 11 + ph[k + 1]); };
    g.fillStyle = 'rgba(22,20,19,.72)';
    for (let y = 0; y < SIZE; y += 2) { const l = joint(y, 0), r = joint(y, 2); g.fillRect(from - l, y, l, 2); g.fillRect(to, y, r, 2); }
    g.fillStyle = '#4c3f36'; g.fillRect(from, 0, to - from, SIZE);
    const head = g.createLinearGradient(from, 0, from + 17, 0);
    head.addColorStop(0, '#6e6a66'); head.addColorStop(0.35, '#b9bbbc'); head.addColorStop(0.7, '#9fa1a3'); head.addColorStop(1, '#5a5551');
    g.fillStyle = head; g.fillRect(from, 0, 17, SIZE);
    g.fillStyle = '#080808'; g.fillRect(from + 17, 0, 11, SIZE);
  }
  // Paint. The material wears it through to the stones.
  {
    const [x0, x1] = STRIP.paint, w = x1 - x0;
    g.fillStyle = 'rgb(222,221,212)'; g.fillRect(x0, 0, w, SIZE);
  }

  yield;
  const at = (name, draw) => { const [x0, y0, x1, y1] = ITEM[name]; clip(x0, y0, x1 - x0, y1 - y0, () => { g.translate(x0, y0); draw(x1 - x0, y1 - y0); }); };
  const disc = (x, y, r, style) => { g.fillStyle = style; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  at('manhole', (w) => {
    const m = w / 2;
    disc(m, m, m - 2, 'rgba(18,17,17,.75)'); disc(m, m, m - 8, '#4b4744'); disc(m, m, m - 14, '#141312'); disc(m, m, m - 16, '#57524e');
    // A waffle of raised squares, brighter where shoes and tyres polish them.
    g.save(); g.beginPath(); g.arc(m, m, m - 20, 0, 7); g.clip();
    for (let y = 0; y < w; y += 11) for (let x = 0; x < w; x += 11) { g.fillStyle = '#2a2726'; g.fillRect(x, y, 11, 11); g.fillStyle = grey(98 + R() * 30, 1, 4); g.fillRect(x + 2, y + 2, 7, 7); }
    g.restore();
    for (const x of [m - 26, m + 26]) { g.fillStyle = '#0c0b0b'; g.fillRect(x - 5, m - 3, 10, 6); }
  });
  at('drain', (w, h) => {
    g.fillStyle = '#1a1918'; g.fillRect(0, 0, w, h); g.fillStyle = '#524d49'; g.fillRect(5, 5, w - 10, h - 10);
    for (let x = 14; x < w - 14; x += 13) { g.fillStyle = '#070707'; g.fillRect(x, 13, 7, h - 26); g.fillStyle = '#7b7570'; g.fillRect(x + 7, 13, 2, h - 26); }
  });
  at('valve', (w) => { const m = w / 2; disc(m, m, m - 2, '#171615'); disc(m, m, m - 7, '#5a5450'); g.fillStyle = '#1b1a19'; g.fillRect(m - 12, m - 3, 24, 6); });
  yield;
  at('patch', (w, h) => {
    g.fillStyle = 'rgb(82,82,83)'; g.fillRect(0, 0, w, h); // the shader draws it
  });
  yield;
  at('stain', (w) => {
    const m = w / 2;
    for (let i = 0; i < 9; i++) { const x = m + (R() - 0.5) * 44, y = m + (R() - 0.5) * 44, r = 12 + R() * 16, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(8,8,9,.4)'); s.addColorStop(1, 'rgba(8,8,9,0)'); g.fillStyle = s; g.fillRect(0, 0, w, w); }
  });
  at('leaves', (w, h) => {
    // What the wind sweeps together in summer: a thin line of small dry leaves at the kerb, which is on the right, and a few further out.
    const [wide, long] = LITTER;
    for (let i = 0; i < 150; i++) {
      const x = wide - 0.047 - (i < 105 ? R() ** 2 * 0.16 : R() ** 1.6 * (wide - 0.1)), y = long * (0.5 + 0.46 * (i < 105 ? R() + R() - 1 : 2 * R() - 1));
      const s = 0.016 + R() * 0.018, curled = 0.35 + R() * 0.4, v = 0.65 + R() * 0.5, hue = R() < 0.16 ? [92, 98, 50] : R() < 0.5 ? [152, 122, 80] : [110, 82, 54];
      const leaf = () => { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * 0.5, s * 1.7 * curled, s * 1.25, 0); g.quadraticCurveTo(-s * 0.3, -s * 1.5 * curled, -s, 0); g.fill(); };
      g.save(); g.scale(w / wide, h / long); g.translate(x, y); // metres
      const turn = R() * 7;
      g.save(); g.translate(0.004, 0.004); g.rotate(turn); g.fillStyle = 'rgba(8,7,6,.45)'; leaf(); g.restore();
      g.rotate(turn); g.fillStyle = `rgb(${hue.map((q) => Math.round(q * v)).join()})`; leaf();
      g.restore();
    }
  });
  yield;
  const t = new THREE.CanvasTexture(c);
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = quality === 'cinematic' ? 16 : 4;
  t.flipY = true;
  return t;
}

function round(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/**
 * What pavements are made of: kerbstones, small setts, rows of worn concrete slabs, one line of long granite slabs.
 * Metres across -> u. A whole number added to u gives the next strip of the same stone, so that no two look alike.
 */
export const PAVE = { size: 4, kerb: [0.05, 0.35], setts: [0.45, 0.95], slabs: [1.05, 2.45], granite: [2.65, 3.55] };
export function* pavementTexture({ THREE, quality }) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d'), px = SIZE / PAVE.size;
  let seed = 5;
  const R = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const tone = (v, w = 0) => `rgb(${Math.round(v + w)},${Math.round(v)},${Math.round(v - w)})`;
  g.fillStyle = '#6b665d'; g.fillRect(0, 0, SIZE, SIZE);
  // Kerbstones, 1 m long.
  for (let k = 0; k < 4; k++) { g.fillStyle = tone(205 + R() * 40, R() * 5); g.fillRect(0, k * px + 2, 0.4 * px, px - 4); }
  yield;
  // Setts, 10 cm.
  for (let r = 0; r < 40; r++) for (let k = 0; k < 6; k++) {
    const s = px / 10, x = (0.4 + (k + (r % 2) * 0.5 - 0.5) * 0.1) * px, y = r * s, v = 120 + R() * 75;
    g.fillStyle = tone(v * 0.82, R() * 7); round(g, x + 1.5, y + 1.5, s - 3, s - 3, 4); g.fill();
    g.fillStyle = tone(v, R() * 7); round(g, x + 3, y + 3, s - 7, s - 7, 4); g.fill();
  }
  g.fillStyle = '#6b665d'; g.fillRect(px, 0, 4, SIZE);
  yield;
  // Slabs, 35 x 40 cm, every other row shifted by half. A few are new, a few cracked.
  for (let k = 0; k < 4; k++) for (let r = 0; r < 10; r++) {
    const w = 0.35 * px, h = 0.4 * px, x = 1.0 * px + k * w, y = ((r + (k % 2) * 0.5) * h) % SIZE, v = 186 + (R() - 0.5) * 34 + (R() < 0.05 ? 34 : 0), warm = 3 + R() * 5;
    for (const yy of y + h > SIZE ? [y, y - SIZE] : [y]) {
      g.fillStyle = tone(v * 0.86, warm); g.fillRect(x + 1.5, yy + 1.5, w - 3, h - 3);
      g.fillStyle = tone(v, warm); g.fillRect(x + 3, yy + 3, w - 7, h - 7);
    }
    if (R() < 0.08 && y + h < SIZE) { g.strokeStyle = 'rgba(50,46,40,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + w * R(), y + 2); g.lineTo(x + w * (0.3 + 0.4 * R()), y + h * 0.5); g.lineTo(x + w * R(), y + h - 2); g.stroke(); }
  }
  yield;
  // Long granite slabs, 0.9 x 1.33 m.
  g.fillStyle = '#6b665d'; g.fillRect(2.5 * px, 0, 1.5 * px, SIZE);
  for (let r = 0; r < 3; r++) { g.fillStyle = tone(150 + R() * 24, R() * 3); g.fillRect(2.6 * px, (r * SIZE) / 3 + 2, px, SIZE / 3 - 4); }
  yield;
  // Grit, chewing gum and damp patches.
  for (let i = 0; i < 16000; i++) { if (i % 4000 === 3999) yield; g.fillStyle = R() < 0.5 ? 'rgba(60,54,46,.22)' : 'rgba(255,252,244,.2)'; const s = 1 + R() * 2; g.fillRect(R() * SIZE, R() * SIZE, s, s); }
  for (let i = 0; i < 46; i++) { g.fillStyle = 'rgba(70,64,58,.45)'; g.beginPath(); g.ellipse((1 + 3 * R()) * px, R() * SIZE, 2.5 + R() * 2.5, 2.5 + R() * 2, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 16; i++) {
    const x = (1 + 3 * R()) * px, y = 90 + R() * (SIZE - 180), r = 30 + R() * 60, s = g.createRadialGradient(x, y, 0, x, y, r);
    s.addColorStop(0, 'rgba(66,58,48,.22)'); s.addColorStop(1, 'rgba(66,58,48,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = quality === 'cinematic' ? 16 : 4;
  return t;
}
