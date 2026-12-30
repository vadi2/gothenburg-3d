// The city's outdoor stairs: granite steps between side stones, with a handrail, where roads.js only lays a flat ribbon with lines on it.
// The ribbon stays: it is what one sees from afar, and what keeps the grass away. The stones lie on it and are built once the rider comes near.
// Where the steps go: core/stair-steps.js. How high one stands on them: ctx.stairAt(x, z, ramp), metres above ctx.groundAt or 0.
import { Grid } from '../core/spatial.js';
import { likeMesh } from '../core/warm-programs.js';
import { flightsOf, wayOf } from '../core/stair-steps.js';
import { distSqToSegment } from '../core/geo.js';
import { depthAt } from '../landmarks/lion-steps.js';
import { KVARNBERGET, kvarnbergetParts } from '../landmarks/kvarnberget-stair-plan.js';

const REACH = { standard: 150, cinematic: 300 }; // m
const MOVE = 8, HIGH = 160;                      // m the camera moves before we look again, m up at which steps are too small to see
const OVER = 0.13;                               // m above the ground: the ribbon lies at 0.1
const SIDE = 0.17, PROUD = 0.06, BEYOND = 0.02;  // m the side stones are wide and higher than the steps, and reach beyond the ribbon
const RAIL = 0.9, POST = 1.6, RAILED = 5;        // m high, m between posts, from so many steps on
const STONE = [0.345, 0.33, 0.305], IRON = [[0.03, 0.032, 0.034], [0.03, 0.045, 0.036], [0.3, 0.31, 0.315]]; // black, park green, galvanised
const SOAKED = 0.6;

export default {
  name: 'stairs',
  order: 41,
  init(ctx) {
    const { THREE, scene, camera } = ctx, cinematic = ctx.quality === 'cinematic';
    const material = cinematic ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
    const photo = ctx.materials.use(['granite-slabs'], { pick: 'stair' });
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, photo.uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 stone; varying vec2 vStone;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvStone = stone;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vStone;\n${photo.glsl}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          Photo cut = PHOTO_NONE;
          vec2 cutX = dFdx(vStone), cutY = dFdy(vStone);
          bool iron = vStone.x < -50.0;
          if (photoOn > 0.0 && !iron) { cut = stairFixed(0, vStone, cutX, cutY); diffuseColor.rgb *= mix(vec3(1.0), cut.tint, photoOn); }`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (photoOn > 0.0 && !iron) normal = photoBend(normal, -vViewPosition, cutX, cutY, cut.tilt * photoOn);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = iron ? 0.45 : mix(roughnessFactor, cut.roughness, photoOn);');
    };
    material.customProgramCacheKey = () => 'stairs';
    ctx.prepare?.(likeMesh(material));
    ctx.sky?.onChange((sky) => material.color.setScalar(sky.rain ? SOAKED : 1));

    const group = new THREE.Group(), built = new Map(), standing = new Grid(8); // line -> its flights, or null where the ribbon has to do
    group.name = 'stairs';
    scene.add(group);
    ctx.stats.stairs = 0; ctx.stats.stairsMs = 0;

    const ground = (x, z) => (ctx.groundAt ?? ctx.heightAt)(x, z);
    ctx.stairAt = (x, z, ramp = false) => {
      let best = 0;
      for (const { way, half, levels } of standing.at(x, z)) {
        const [s, off] = way.near(x, z);
        if (off > half) continue;
        let a = 0, b = levels.length - 1;
        while (a < b) { const m = (a + b) >> 1; if (s < levels[m].s1) b = m; else a = m + 1; }
        const y = ramp ? rampAt(levels, a, s) : levels[a].y;
        best = Math.max(best, y - ground(x, z));
      }
      return best;
    };

    const onTerrace = (line) => ctx.terraceAt?.((line[0] + line.at(-2)) / 2, (line[1] + line.at(-1)) / 2); // a landmark brings its own steps
    // The stair up Kvarnberget stands on walls of its own, as they built it: its steps don't follow the rock.
    const masonry = kvarnbergetParts(undefined, OVER).map((part) => ({ ...part, way: wayOf(part.line) })), [mx, mz] = KVARNBERGET.corner;
    const onLionSteps = (line) => depthAt((line[0] + line.at(-2)) / 2, (line[1] + line.at(-1)) / 2) !== null; // Lejontrappan, drawn whole
    const onMasonry = (line) => { const x = (line[0] + line.at(-2)) / 2, z = (line[1] + line.at(-1)) / 2; return masonry.some(({ line: [ax, az, bx, bz], half }) => distSqToSegment(x, z, ax, az, bx, bz) < half * half); };
    for (const { way, half, rails, end } of masonry) {
      const corner = (s, o) => { const [x, z, nx, nz] = way.at(s); return [x + nx * o, z + nz * o]; }, solid = (...c) => ctx.addCollider(Float64Array.from(c.flat()), 'railing');
      for (const [side, from, to] of rails) solid(corner(from, side * half), corner(to, side * half), corner(to, side * (half - SIDE)), corner(from, side * (half - SIDE)));
      if (end) solid(corner(way.length - SIDE, -half), corner(way.length, -half), corner(way.length, half), corner(way.length - SIDE, half));
    }
    let list = [], x0 = Infinity, z0 = Infinity;
    ctx.onUpdate(() => {
      const { x, y, z } = camera.position;
      group.visible = y - ctx.heightAt(x, z) < HIGH;
      if (!group.visible) return;
      if (Math.hypot(x - x0, z - z0) > MOVE) {
        x0 = x; z0 = z;
        const reach = REACH[ctx.quality] ?? REACH.standard, near = new Set();
        list = [];
        ctx.nearestRoad(x, z, reach, (s) => { // the filter hook visits every road around
          if (s.cls === 'steps' && !s.bridge && !(s.level < 0)) for (const line of s.drawn) { if (onTerrace(line) || onMasonry(line) || onLionSteps(line)) continue; near.add(line); if (!built.has(line)) list.push([line, s.width]); }
          return false;
        });
        if (Math.hypot(mx - x, mz - z) < reach) { near.add(masonry); if (!built.has(masonry)) list.push([masonry]); }
        for (const [line, stair] of built) if (stair) stair.visible = near.has(line);
        const far = ([p]) => (p === masonry ? 0 : Math.hypot(p[0] - x, p[1] - z));
        list.sort((a, b) => far(b) - far(a));
      }
      if (list.length) ctx.spare(() => {
        const [line, width] = list.pop(), t0 = performance.now();
        built.set(line, line === masonry ? raise(masonry) : build(line, width / 2 + BEYOND));
        ctx.stats.stairsMs += performance.now() - t0;
        return !list.length;
      });
    });

    function build(line, half) {
      const way = wayOf(line);
      if (way.length < 0.8 || onLandmark(way, half)) return null;
      const flights = flightsOf(way, half, (x, z) => ground(x, z) + OVER);
      if (!flights.length) return null; // flat ground or a rock face: the ribbon will do
      return raise(flights.map((flight) => ({ ...flight, half })), way.length);
    }

    /** Stones and handrails of flights of steps. `seed`: see stones(). */
    function raise(flights, seed = 0) {
      const stair = new THREE.Group();
      for (const { way, levels, half, rails, end } of flights) {
        const geometry = stones(THREE, way, levels, half, ground, seed, rails, end), mesh = new THREE.Mesh(geometry, material);
        mesh.name = 'stairs';
        mesh.receiveShadow = true; mesh.castShadow = cinematic;
        mesh.userData.noTile = true;
        stair.add(mesh);
        const { min, max } = geometry.boundingBox;
        standing.insert({ way, half, levels }, min.x, min.z, max.x, max.z);
        ctx.stats.stairs++;
      }
      group.add(stair);
      return stair;
    }

    /** Landmarks have stairs and terraces of their own: ground they raised, or a collider round their steps. */
    function onLandmark(way, half) {
      let hits = 0; // one alone may be a post
      for (let s = 0; s <= way.length; s += 0.25) {
        const [x, z, nx, nz] = way.at(s);
        for (const o of [-half, 0, half]) {
          const px = x + nx * o, pz = z + nz * o;
          if ((ground(px, pz) - ctx.bareAt(px, pz) > 0.05 || ctx.blockedAt(px, pz)?.kind === 'landmark') && ++hits > 2) return true;
        }
      }
      return false;
    }
  },
};

/** The line from edge to edge that a wheel follows, instead of the steps. */
function rampAt(levels, k, s) {
  const { s0, s1, y } = levels[k], after = levels[k + 1]?.y ?? y, before = levels[k - 1]?.y ?? y, r = Math.min(0.35, s1 - s0);
  let up = 0;
  if (after > y) up = Math.max(up, (after - y) * (1 - (s1 - s) / r));
  if (before > y) up = Math.max(up, (before - y) * (1 - (s - s0) / r));
  return y + up;
}

/** `seed`: the length of the whole stair, so that all its flights have the same handrail on the same side. `rails`: those of a stair with walls instead, [side, from, to] in metres along it; `end`: a rail across the far end too. */
function stones(THREE, way, levels, half, ground, seed, rails, end) {
  const pos = [], nor = [], col = [], cut = [], index = [];
  const luck = (k, n = 1) => { const v = Math.sin(k * 127.1 * n + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  const stoneOf = (k) => ({ own: 0.92 + 0.16 * luck(k), shift: 1.8 * luck(k, 3), column: 0.6 * Math.floor(3 * luck(k, 7)) + 0.1 }); // each its own brightness and piece of the photo
  const inner = half - SIDE;
  /** Corners round a face, each [x, y, z, brightness, u, v]: u, v in metres of the photo. */
  const face = (corners, n, tone = STONE) => {
    const at = pos.length / 3;
    for (const [x, y, z, light, u, v] of corners) { pos.push(x, y, z); nor.push(...n); col.push(tone[0] * light, tone[1] * light, tone[2] * light); cut.push(u, v); }
    const [a, b, c] = corners, out = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), to = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (out * n[0] + up * n[1] + to * n[2] > 0) index.push(at, at + 1, at + 2, at, at + 2, at + 3); else index.push(at, at + 2, at + 1, at, at + 3, at + 2);
  };
  const corners = way.corners.map((c) => c.s), edge = []; // edge: where the top of the side stones bends, [s, y]
  levels.forEach(({ s0, s1, y }, k) => {
    const before = levels[k - 1]?.y ?? y, after = levels[k + 1]?.y ?? y, long = s1 - s0 > 0.5, { own, shift, column } = stoneOf(k);
    // The tread: in the corner below the next step lies dirt, the front edge is worn pale.
    const cuts = [s0, s1, ...corners.filter((s) => s > s0 + 0.01 && s < s1 - 0.01)];
    if (before > y && long) cuts.push(s0 + 0.2);
    if (after > y && long) cuts.push(s1 - 0.2);
    cuts.sort((a, b) => a - b);
    const light = (s) => {
      if ((s === s0 && before > y) || (s === s1 && after > y)) return own * 0.62;
      return (s === s0 && before < y) || (s === s1 && after < y) ? own * 1.12 : own;
    };
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [ax, az, anx, anz] = way.at(cuts[i]), [bx, bz, bnx, bnz] = way.at(cuts[i + 1]), la = light(cuts[i]), lb = light(cuts[i + 1]), ua = column + cuts[i] - s0, ub = column + cuts[i + 1] - s0;
      face([[ax - anx * inner, y, az - anz * inner, la, ua, shift], [ax + anx * inner, y, az + anz * inner, la, ua, shift + 2 * inner], [bx + bnx * inner, y, bz + bnz * inner, lb, ub, shift + 2 * inner], [bx - bnx * inner, y, bz - bnz * inner, lb, ub, shift]], [0, 1, 0]);
    }
    // The front of the next step, or of this one where the stair goes down.
    if (k + 1 < levels.length) {
      const [x, z, nx, nz] = way.at(s1), up = after > y ? -1 : 1, low = Math.min(y, after), high = Math.max(y, after), { own: bright, shift: v, column: c } = stoneOf(up < 0 ? k + 1 : k), tone = 0.84 * bright;
      face([[x - nx * inner, low, z - nz * inner, 0.58 * tone, c + high - low, v], [x + nx * inner, low, z + nz * inner, 0.58 * tone, c + high - low, v + 2 * inner], [x + nx * inner, high, z + nz * inner, tone, c, v + 2 * inner], [x - nx * inner, high, z - nz * inner, tone, c, v]], [nz * up, 0, -nx * up]);
    }
    if (!k) edge.push([s0, y + PROUD]);
    if (before > y && long) edge.push([s0 + 0.35, y + PROUD]);
    if (after > y && long) edge.push([s1 - 0.35, y + PROUD]);
    edge.push([s1, Math.max(y, after) + PROUD]);
  });
  // The side stones follow the edges of the steps.
  const bends = [];
  edge.forEach(([s, y], i) => {
    const [sa, ya] = edge[i - 1] ?? [];
    if (i) for (const c of corners) if (c > sa + 0.01 && c < s - 0.01) bends.push([c, ya + ((y - ya) * (c - sa)) / (s - sa)]);
    bends.push([s, y]);
  });
  const levelAt = (s) => (levels.find((l) => s < l.s1) ?? levels.at(-1)).y;
  for (const side of [-1, 1]) {
    for (let i = 0; i + 1 < bends.length; i++) {
      const [sa, ya] = bends[i], [sb, yb] = bends[i + 1];
      if (sb - sa < 0.005) continue;
      const [ax, az, anx, anz] = way.at(sa), [bx, bz, bnx, bnz] = way.at(sb), l = Math.hypot(sb - sa, yb - ya), d = [bx - ax, bz - az], h = Math.hypot(...d), lean = -(yb - ya) / l, n = [lean * (d[0] / h), (sb - sa) / l, lean * (d[1] / h)];
      const a = (o) => [ax + anx * side * o, az + anz * side * o], b = (o) => [bx + bnx * side * o, bz + bnz * side * o], [ai, ao, bi, bo] = [a(inner), a(half), b(inner), b(half)];
      const block = Math.floor(sa / 1.35), tone = 0.96 + 0.14 * luck(block + 50 * side);
      face([[ai[0], ya, ai[1], tone, 0.1, sa], [ao[0], ya, ao[1], tone, 0.1 + SIDE, sa], [bo[0], yb, bo[1], tone, 0.1 + SIDE, sb], [bi[0], yb, bi[1], tone, 0.1, sb]], n);
      const out = [(-d[1] / h) * side, 0, (d[0] / h) * side], ga = Math.min(ground(...ao), ya) - 0.2, gb = Math.min(ground(...bo), yb) - 0.2;
      const [ua, ub] = rails ? [-ya, -yb] : [0.7, 0.7]; // the joints of a wall lie level, those of a side stone follow it
      face([[ao[0], ya, ao[1], 0.9 * tone, ua, sa], [ao[0], ga, ao[1], 0.5 * tone, ua + ya - ga, sa], [bo[0], gb, bo[1], 0.5 * tone, ub + yb - gb, sb], [bo[0], yb, bo[1], 0.9 * tone, ub, sb]], out);
      const low = levelAt((sa + sb) / 2) - 0.01;
      face([[ai[0], ya, ai[1], 0.85 * tone, 0.7, sa], [ai[0], low, ai[1], 0.6 * tone, 0.7 + ya - low, sa], [bi[0], low, bi[1], 0.6 * tone, 0.7 + yb - low, sb], [bi[0], yb, bi[1], 0.85 * tone, 0.7, sb]], [-out[0], 0, -out[2]]);
    }
  }
  // Both ends, down into the ground.
  for (const [s, y, to] of [[0, levels[0].y, -1], [way.length, levels.at(-1).y, 1]]) {
    const [x, z, nx, nz] = way.at(s), low = Math.min(ground(x, z), ground(x + nx * half, z + nz * half), ground(x - nx * half, z - nz * half)) - 0.2, n = [nz * to, 0, -nx * to];
    face([[x - nx * half, low, z - nz * half, 0.5, 0.1 + y - low, 0], [x + nx * half, low, z + nz * half, 0.5, 0.1 + y - low, 2 * half], [x + nx * half, y, z + nz * half, 0.85, 0.1, 2 * half], [x - nx * half, y, z - nz * half, 0.85, 0.1, 0]], n);
    for (const side of [-1, 1]) {
      const a = [x + nx * side * inner, z + nz * side * inner], b = [x + nx * side * half, z + nz * side * half];
      face([[a[0], y, a[1], 0.85, 0.1, 0], [b[0], y, b[1], 0.85, 0.1, SIDE], [b[0], y + PROUD, b[1], 0.9, 0.16, SIDE], [a[0], y + PROUD, a[1], 0.9, 0.16, 0]], n);
    }
  }
  const iron = IRON[Math.floor(3 * luck(2, 5))];
  if (rails) for (const r of rails) rail(...r); else if (levels.length > RAILED) rail(luck(1, 5) < 0.5 ? -1 : 1);
  if (end) {
    const [x, z, nx, nz] = way.at(way.length - 0.12), y = levels.at(-1).y + PROUD, m = Math.round((2 * half) / POST);
    fence(Array.from({ length: m + 1 }, (_, i) => { const o = (2 * i / m - 1) * (half - SIDE / 2); return new THREE.Vector3(x + nx * o, y, z + nz * o); }));
  }

  function rail(side, from = 0, to = way.length) {
    const o = side * (half - SIDE / 2);
    const on = (s, y) => { const [x, z, nx, nz] = way.at(s); return new THREE.Vector3(x + nx * o, y, z + nz * o); };
    // The rail runs straight from post to post, not over every step.
    const y = (s) => { let i = 0; while (i < bends.length - 2 && s > bends[i + 1][0]) i++; const [sa, ya] = bends[i], [sb, yb] = bends[i + 1]; return ya + (yb - ya) * Math.min(1, Math.max(0, (s - sa) / (sb - sa || 1))); };
    const stops = [from + 0.12, ...corners.filter((s) => s > from + 0.4 && s < to - 0.4), to - 0.12], posts = [];
    for (let i = 0; i + 1 < stops.length; i++) { const m = Math.max(1, Math.round((stops[i + 1] - stops[i]) / POST)); for (let j = 0; j < m; j++) posts.push(stops[i] + ((stops[i + 1] - stops[i]) * j) / m); }
    posts.push(stops.at(-1));
    fence(posts.map((s) => on(s, y(s))));
  }

  /** Posts on these feet, with a handrail and a bar below it. */
  function fence(feet) {
    const up = (v, h) => new THREE.Vector3(v.x, v.y + h, v.z);
    feet.forEach((f, i) => {
      bar(up(f, -0.02), up(f, RAIL), 0.019);
      if (i) { bar(up(feet[i - 1], RAIL), up(f, RAIL), 0.024); bar(up(feet[i - 1], 0.47), up(f, 0.47), 0.013); }
    });
    function bar(a, b, r) {
      const d = b.clone().sub(a).normalize(), u = new THREE.Vector3(d.z, 0, -d.x), at = pos.length / 3, m = 6;
      if (u.lengthSq() < 0.01) u.set(1, 0, 0); else u.normalize();
      const v = new THREE.Vector3().crossVectors(d, u);
      for (let i = 0; i < m; i++) {
        const c = Math.cos((i / m) * 2 * Math.PI), s = Math.sin((i / m) * 2 * Math.PI), n = [u.x * c + v.x * s, u.y * c + v.y * s, u.z * c + v.z * s];
        for (const e of [a, b]) { pos.push(e.x + n[0] * r, e.y + n[1] * r, e.z + n[2] * r); nor.push(...n); col.push(...iron); cut.push(-99, -99); }
        const p = at + 2 * i, q = at + 2 * ((i + 1) % m);
        index.push(p, q, p + 1, q, q + 1, p + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, size] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['stone', cut, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
  g.setIndex(index);
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
