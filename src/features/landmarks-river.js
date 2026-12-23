// River landmarks: Göteborgsoperan, Göteborgs-Utkiken ("Läppstiftet"), Barken Viking, Feskekôrka,
// the Eriksberg gantry crane, the Stenpiren terminal with its shelters, the ship moored next to it, two harbour sheds,
// the four cranes of the old Götaverken yard, Karlatornet and Kuggen at Lindholmen, four buildings between Stigberget and Klippan,
// the Dome of Visions, the sauna in Frihamnen and the old post office.
// The museum ships and houseboats are in ../landmarks/ships.js.
// Hand-built low-poly models at their real positions. Runs before `buildings` so it can flatten the
// auto-extruded footprints it replaces (they stay in the data as thin slabs, so colliders still work).
//
// Models are written in local metres: (u, v) on the ground plus height y. A frame places them:
// `at(east, north, angle)` puts u along `angle` (radians, counter-clockwise from east), v to its left.
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { allmannaBastun, domeOfVisions } from '../landmarks/dome-bath.js';
import { posthuset } from '../landmarks/post-office.js';
import { artMesh } from '../landmarks/graffiti.js';
import { EIRA, VIKING, clearShips } from '../landmarks/afloat.js';
import { DROP } from '../core/low-water.js';
import { buildShip } from '../landmarks/ships.js';
import { karlatornet, kuggen } from '../landmarks/lindholmen.js';
import { YARD_CRANES, tipLamps, yardCrane } from '../landmarks/shipyard-cranes.js';
import { amerikaskjulet, rodaSten, sjomagasinet, sjomanstornet } from '../landmarks/klippan.js';

const WHITE = '#ece8df', RED = '#a2372f';
/** Glass colours mirror the sky (g = how strongly), and `lit` is the share of panes with a light on at night. */
const glass = (hex, g = 1, lit = 0.35) => ({ hex, g, lit });
const GLASS = glass('#3f5a68'), FOYER = glass('#6b8590', 1, 0.95), HALL = glass('#3f5a68', 1, 0.8), LAMP = glass('#f3efe2', 0.05, 1.2);
const ONE_HALL = glass('#3f5a68', 1, 1.01); // all panes look into the same lit space
// Feskekôrka: centre and turn on the map, half length and width, height of the big roof
// over the walls and of its ridge, gables along each side and the height of their ridges.
const FISH = { E: -535.1, N: -689.7, A: Math.atan2(-9.1, 39.1), L: 19.6, W: 8.35, EAVE: 4.06, RIDGE: 14.8, BAYS: 7, GABLE: 8.05 };

/** Where shelters are rebuilt: [east, north, radius] around Stenpiren and Lilla Bommen. */
const SHELTERS = [[-555, -145, 60], [-90, 430, 120]];

export default {
  name: 'landmarks-river',
  order: 8,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ buildings }, { water }, { segments }] = await Promise.all([ctx.load('buildings'), ctx.load('water'), ctx.load('roads')]);
    const group = new THREE.Group();
    group.name = 'landmarks-river';
    const mat = surfaceMaterial(ctx);
    // Lines are one pixel wide at any distance: far away they fade to the share of the pixel a 5 cm rope would cover.
    const ropeMat = new THREE.LineBasicMaterial({ color: '#3a332b', transparent: true, depthWrite: false });
    ropeMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying float vRope;\nvoid main() {')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvRope = 0.05 * 500.0 * projectionMatrix[1][1] / max(1.0, -mvPosition.z);');
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'varying float vRope;\nvoid main() {')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= clamp(vRope, 0.12, 1.0);');
    };

    const tips = []; // red lamps on the yard's cranes
    const models = [
      { name: 'Göteborgsoperan', e: -210, n: 385, build: opera },
      { name: 'Göteborgs-Utkiken', e: 36, n: 675, build: utkiken, extra: [[10, 612]] },
      { name: 'Barken Viking', ...VIKING, build: viking, afloat: true },
      { name: 'Feskekôrka', e: -535.1, n: -689.7, build: feskekorka },
      { name: 'Eriksbergs bockkran', e: -3440.4, n: -1091.8, build: crane },
      ...YARD_CRANES.map((c) => ({ name: c.name, e: c.e, n: c.n, build: yardCrane(c, tips) })),
      { name: 'Stenpiren', e: -560, n: -112, build: terminal },
      { name: 'Eira', ...EIRA, build: eira, afloat: true },
      { name: 'Hamnskjul 205', e: -21.8, n: 465, build: (s, ring) => shed(s, ring, 7.2, '#714036') },
      { name: 'Hamnskjul 207', e: -41.5, n: 537.3, build: (s, ring) => shed(s, ring, 8.1, '#5f6a5e') },
      { name: 'Karlatornet', e: -1635, n: 294, build: karlatornet },
      { name: 'Kuggen', e: -1663, n: -57, build: kuggen },
      { name: 'Sjömanstornet', e: -2037.3, n: -855.8, build: sjomanstornet },
      { name: 'Amerikaskjulet', e: -2090.4, n: -783.1, build: amerikaskjulet },
      { name: 'Sjömagasinet', e: -3434.1, n: -1737.6, build: sjomagasinet },
      { name: 'Röda Sten Konsthall', e: -3871.6, n: -2006.8, build: rodaSten, extra: [[-3894.7, -2016.1], [-3865.2, -2011.8]] },
      { name: 'Dome of Visions', e: -1713.8, n: -26.4, build: domeOfVisions, extra: [[-1726.5, -18.5]] },
      { name: 'Allmänna bastun', e: -577.5, n: 1080.3, build: allmannaBastun },
      { name: 'Posthuset', e: 500, n: 98.8, build: posthuset },
    ];
    const clearMat = new THREE.MeshLambertMaterial({ color: '#a9c4cc', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
    const lamps = [];
    ctx.onUpdate(() => {
      clearMat.opacity = 0.35 - 0.23 * (ctx.sky?.night ?? 0); // no daylight on the panes that veils what is lit behind them
      // Our lamps join the street lamps once sky-hung-lamps.js has made its list.
      if (!lamps.length || ctx.stats.hungLamps === undefined) return;
      const n = ctx.lampHeads.length / 3, heads = new Float32Array(3 * (n + lamps.length)), dirs = new Float32Array(n + lamps.length);
      heads.set(ctx.lampHeads); dirs.set(ctx.lampDirs);
      const high = new Set(ctx.lampsNoPool);
      lamps.splice(0).forEach((l, i) => { heads.set(l.at, 3 * (n + i)); dirs[n + i] = l.turn; if (l.high) high.add(n + i); });
      ctx.lampsNoPool = high; ctx.lampDirs = dirs; ctx.lampHeads = heads;
    });
    const place = (name, s, base, m = mat) => {
      const mesh = new THREE.Mesh(s.geometry(), m);
      mesh.name = name;
      mesh.position.y = base;
      mesh.castShadow = mesh.receiveShadow = !m.transparent;
      group.add(mesh);
      if (s.ropes.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(s.ropes, 3));
        const lines = new THREE.LineSegments(g, ropeMat);
        lines.renderOrder = 2; // after the water, which is see-through as well
        mesh.add(lines);
      }
      ctx.stats.landmarksRiver++;
      ctx.stats.landmarksRiverTriangles += mesh.geometry.attributes.position.count / 3;
    };
    const solid = (ring, b) => ctx.addCollider(new Float64Array(ring.flatMap(([e, n]) => [e, -n])), 'building', b);
    ctx.stats.landmarksRiver = 0;
    ctx.stats.landmarksRiverTriangles = 0;
    // One pass over the city for the few buildings that can hold one of the points looked up below.
    const wanted = models.flatMap((m) => [[m.e * 10, m.n * 10], ...(m.extra || []).map(([e, n]) => [e * 10, n * 10])]);
    const near = buildings.filter(({ r: [r] }) => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < r.length; i += 2) {
        const x = r[i], y = r[i + 1];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      for (const p of wanted) if (p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) return true;
      return false;
    });
    let lit = 0;
    for (const m of models) {
      // Take the extruded footprint under the model's centre out of the layer (data is in decimetres, east/north).
      const take = (e, n) => { const i = near.findIndex((q) => pointInRing(e * 10, n * 10, q.r[0])); if (i < 0) return null; const [q] = near.splice(i, 1); buildings.splice(buildings.indexOf(q), 1); return q; };
      const b = take(m.e, m.n);
      const extra = (m.extra || []).map((p) => take(...p)).filter(Boolean).map((q) => ({ ring: ccw(toPoints(q.r[0])), h: q.h / 10, data: q }));
      const ring = b ? ccw(toPoints(b.r[0])) : null;
      // Stand on the lowest ground under the footprint, like ordinary buildings do.
      let base = Infinity;
      for (const [e, n] of ring || [[m.e, m.n]]) base = Math.min(base, ctx.heightAt(e, -n));
      if (!Number.isFinite(base)) base = 0;
      if (m.afloat) base -= DROP; // the quay beside a ship is DROP above its waterline

      const s = sculptor(THREE), clear = sculptor(THREE); // `clear`: see-through parts
      // The builder returns the outlines that stop the bike; by default that is the data footprint.
      const solids = m.build(s, ring, (e, n) => ctx.heightAt(e, -n) - base, extra, clear) || (ring ? [ring] : []);
      for (const r of solids) solid(r, extra.find((x) => x.ring === r)?.data ?? b); // landing asks how high it is
      place(m.name, s, base);
      if (s.painted.pos.length) group.add(artMesh(ctx, s.painted, base));
      for (const l of s.lamps) { l.at[1] += base; lamps.push(l); }
      for (; lit < tips.length; lit++) tips[lit] = [tips[lit][0], tips[lit][1] + base, -tips[lit][2]];
      if (!clear.empty) place(`${m.name} glass`, clear, base, clearMat);
    }

    group.add(tipLamps(ctx, tips));

    // Open shelters at the riverfront stops and jetties, which are extruded as closed sheds otherwise.
    const s = sculptor(THREE), screens = sculptor(THREE);
    for (let i = buildings.length - 1; i >= 0; i--) {
      const b = buildings[i], [x, y] = b.r[0];
      if (b.c !== 'shelter' || !SHELTERS.some(([e, n, r]) => Math.hypot(x / 10 - e, y / 10 - n) < r)) continue;
      buildings.splice(i, 1);
      solid(shelter(s, screens, ccw(toPoints(b.r[0])), b.h / 10, (e, n) => ctx.heightAt(e, -n)), b);
    }
    place('Riverfront shelters', s, 0);
    place('Riverfront shelter glass', screens, 0, clearMat);

    // Ships and houseboats that the data has as buildings: one mesh per 600 m, so far-off ones are culled.
    const fleet = new Map();
    for (const b of clearShips({ buildings, water, segments })) {
      const ring = ccw(toPoints(b.r[0]));
      solid(ring, b);
      const key = ring[0].map((c) => Math.round(c / 600)).join();
      if (!fleet.has(key)) fleet.set(key, sculptor(THREE));
      buildShip(fleet.get(key), b, ring, { cabin: GLASS });
    }
    for (const [key, f] of fleet) place(`Ships ${key}`, f, -DROP);
    ctx.materials.near('rock', (x, z) => Math.hypot(x + 4005, z - 2052) < 160); // the shore by the red stone at Röda Sten
    ctx.scene.add(group);
  },
};

/** Photographed materials (core/materials.js), all of them already in use on the houses, streets and ground, so nothing more to fetch. */
const PHOTOS = ['brick-yellow', 'brick-red', 'plaster-rough', 'plaster-smooth', 'concrete', 'wood-panel', 'granite-blocks', 'granite-slabs', 'roof-tiles', 'setts', 'rock'];

/**
 * One material for all models here. Cinematic: physically based, mirroring the sky through the environment map
 * (sky-env.js). Standard: matte light plus a sketch of the same reflection, which is far cheaper.
 * The vertex attribute `glass` = (surface, lit) tells the surfaces apart:
 *   surface > 0.01  glass, and how strongly it mirrors: dark behind, each pane a little out of true, lit from inside at night
 *   0               matte: stone, brick, wood
 *   -1..0           paint and enamel, -roughness
 *   -2..-1          bare metal, -1 - roughness
 *   < -3            photographed: -3 - (place in PHOTOS) - roughness, laid on along the wall or down the slope of a roof;
 *                   until the photos arrive, bricks are drawn and the rest is plain
 * Everything but glass gets wear: soft blotches, streaks down the walls and grime at the foot, duller where it is worn.
 */
const ROOM = /* glsl */`
  // What stands behind an upright pane, traced from the eye: a room 7.8 m wide, 6.5 m deep and one storey high, with lamps in
  // the ceiling and furniture some way in. No geometry. p = place on the wall (m), v = view direction per metre inwards.
  // rgb = colour of the thing, a = how much lamplight reaches it.
  vec4 lrRoom(vec2 p, vec2 v, float lamps) {
    const float WIDE = 7.8, HIGH = 3.85, DEEP = 6.5;
    vec2 cell = floor(vec2(p.x / WIDE, (p.y - 0.3) / HIGH)), low = vec2(cell.x * WIDE, cell.y * HIGH + 0.3), q = p - low;
    float own = lrHash(cell + 17.0), side = v.x > 0.0 ? (WIDE - q.x) / max(v.x, 1e-4) : q.x / max(-v.x, 1e-4);
    float level = v.y > 0.0 ? (HIGH - 0.35 - q.y) / max(v.y, 1e-4) : q.y / max(-v.y, 1e-4);
    float d = max(min(DEEP, min(side, level)), 0.0);
    vec2 at = q + v * d;
    vec3 wall = own < 0.4 ? vec3(0.52, 0.47, 0.38) : own < 0.7 ? vec3(0.40, 0.42, 0.40) : vec3(0.46, 0.30, 0.20), c;
    float light = 0.75;
    if (level <= min(side, DEEP)) {
      if (v.y > 0.0) {
        c = vec3(0.6);
        vec2 lamp = fract(vec2(at.x / 2.6, d / 2.2)) - 0.5;
        light = 0.55 + lamps * (1.0 - smoothstep(0.07, 0.10, length(lamp * vec2(1.0, 0.85))));
      } else c = vec3(0.26, 0.20, 0.145) * (0.85 + 0.3 * lrHash(vec2(floor(at.x / 0.18), cell.y)));
    } else {
      c = wall * (0.72 + 0.28 * smoothstep(0.0, HIGH, at.y));
      if (DEEP < side) { // the back wall has pictures and doorways
        float n = floor(at.x / 1.95), h = lrHash(vec2(n, own * 90.0)), x = abs(fract(at.x / 1.95) - 0.5) * 1.95;
        if (h < 0.3 && x < 0.5 && at.y < 2.2) c *= 0.25;
        else if (h > 0.6 && x < 0.55 && abs(at.y - 1.75) < 0.42) c = vec3(0.35, 0.22, 0.16) * (0.5 + h) + 0.1 * lrHash(vec2(n, 3.0));
      }
    }
    float corner = level <= min(side, DEEP) ? min(min(at.x, WIDE - at.x), DEEP - d) : min(at.y, HIGH - 0.35 - at.y);
    light *= 0.68 + 0.32 * smoothstep(0.0, 0.7, corner);
    // Tables, plants and people-high things on two planes nearer than that.
    for (int i = 0; i < 2; i++) {
      float z = i == 0 ? 1.7 : 3.9;
      if (z > d) break;
      vec2 f = q + v * z;
      float n = floor(f.x / 1.3), h = lrHash(vec2(n + 31.0 * float(i), own * 57.0)), x = abs(fract(f.x / 1.3) - 0.5) * 1.3;
      float top = h < 0.45 ? 0.0 : h < 0.8 ? 0.76 : 1.25;
      if (f.y < top && f.x > 0.1 && f.x < WIDE - 0.1 && (f.y > top - 0.07 && x < 0.6 || (top > 1.0 ? x < 0.24 : abs(x - 0.5) < 0.03))) {
        c = top > 1.0 ? mix(vec3(0.10, 0.12, 0.17), vec3(0.24, 0.08, 0.06), step(0.9, h)) : vec3(0.24, 0.15, 0.08);
        d = z; light = 0.9;
        break;
      }
    }
    return vec4(c, light * (0.6 + 0.4 * own));
  }
  // Feskekôrka is one open hall up to the roof: everything of painted wood, a counter with ice along each side, hanging lamps.
  // o = where the eye's ray meets the pane, v = its direction; x along the hall, y up, z across.
  float lrHangs(vec3 lamp, vec3 o, vec3 v, float d) {
    vec3 to = lamp - o;
    return dot(to, v) > d || dot(to, v) < 0.0 ? 0.0 : 1.0 - smoothstep(0.17, 0.21, length(cross(to, v)));
  }
  vec4 lrHall(vec3 o, vec3 v, float lamps) {
    const float L = ${(FISH.L - 0.4).toFixed(2)}, W = ${(FISH.W - 0.4).toFixed(2)}, TOP = ${(FISH.RIDGE - 0.4).toFixed(2)}, FLOOR = 0.25;
    const float K = ${((FISH.RIDGE - FISH.EAVE) / FISH.W).toFixed(4)}, BAY = ${(2 * FISH.L / FISH.BAYS).toFixed(4)}, FIRST = ${(-FISH.L).toFixed(2)};
    vec3 way = vec3(v.x < 0.0 ? -1.0 : 1.0, v.y < 0.0 ? -1.0 : 1.0, v.z < 0.0 ? -1.0 : 1.0), per = 1.0 / max(abs(v), 1e-4);
    float ends = (L - way.x * o.x) * per.x, sides = (W - way.z * o.z) * per.z, ground = v.y < 0.0 ? (o.y - FLOOR) * per.y : 1e4, roof = 1e4;
    vec2 rise = v.y + K * v.z * vec2(1.0, -1.0), room = TOP - o.y - K * o.z * vec2(1.0, -1.0);
    // A dormer's pane stands outside the roof plane: looking up from there meets the dormer's own ceiling.
    if (rise.x > 1e-4) roof = max(room.x / rise.x, 0.7);
    if (rise.y > 1e-4) roof = min(roof, max(room.y / rise.y, 0.7));
    // Inside, too, the roof opens up into the gables along the sides.
    if (roof < sides && sides < min(ends, ground)) {
      float y = o.y + v.y * roof, x = abs(fract((o.x + v.x * roof - FIRST) / BAY) - 0.5) * BAY;
      if (y + x * 1.6 < ${(FISH.GABLE - 0.3).toFixed(2)}) roof = 1e4;
    }
    float d = max(min(min(ends, sides), min(ground, roof)), 0.0), light = 0.8;
    vec3 at = o + v * d, c;
    vec3 outside = mix(vec3(2.0, 2.3, 2.6), vec3(0.03, 0.04, 0.07), uNight);
    if (d == ground) {
      c = vec3(0.34, 0.33, 0.31) * (0.9 + 0.2 * lrHash(floor(at.xz / 0.6) + 40.0));
      light *= 0.55 + 0.45 * smoothstep(0.0, 0.9, abs(abs(at.z) - 3.4) - 0.7);
    } else if (d == roof) c = vec3(0.60, 0.57, 0.46) * (0.93 + 0.1 * lrHash(vec2(floor(at.y / 0.22), at.z < 0.0 ? 1.0 : 2.0)));
    else {
      c = vec3(0.58, 0.54, 0.45);
      // Middle, sill, top and half width of the pointed windows.
      vec4 w = d == sides ? vec4((fract((at.x - FIRST) / BAY) - 0.5) * BAY, 1.35, 5.7, 1.4) : vec4(at.z, 0.7, 7.35, 2.25);
      vec2 panes = abs(fract(vec2(w.x + w.w, at.y) / vec2(w.w * 2.0 / 3.0, 1.04)) - 0.5);
      if (at.y > w.y && at.y < w.z && abs(w.x) < w.w * min(1.0, sqrt((w.z - at.y) / (1.7 * w.w))) && max(panes.x, panes.y) < 0.46) c = outside / light;
      light *= 0.7 + 0.3 * smoothstep(0.0, 1.2, at.y - FLOOR);
    }
    // Counters: two long boxes with a gap at every truss.
    for (int i = 0; i < 2; i++) {
      vec3 mid = vec3(0.0, FLOOR + 0.5, i == 0 ? 3.4 : -3.4), size = vec3(15.0, 0.5, 0.7);
      vec3 a = (mid - o - way * size) * per * way, b = (mid - o + way * size) * per * way;
      float enter = max(a.x, max(a.y, a.z)), leave = min(b.x, min(b.y, b.z));
      if (enter > leave || enter < 0.0 || enter > d) continue;
      vec3 p = o + v * enter;
      float stall = floor((p.x - FIRST) / BAY), h = lrHash(vec2(stall, float(i) + 7.0));
      if (enter == a.y) {
        vec2 dish = floor(p.xz / vec2(0.62, 0.45));
        float e = lrHash(dish + 3.0);
        vec2 edge = abs(fract(p.xz / vec2(0.62, 0.45)) - 0.5);
        c = e < 0.35 || max(edge.x, edge.y) > 0.39 ? vec3(0.62, 0.66, 0.68) : e < 0.6 ? vec3(0.55, 0.24, 0.15) : e < 0.8 ? vec3(0.36, 0.42, 0.46) : vec3(0.52, 0.47, 0.20);
        light = 1.0;
      } else {
        c = h < 0.4 ? vec3(0.62, 0.62, 0.59) : h < 0.7 ? vec3(0.55, 0.56, 0.54) : vec3(0.20, 0.13, 0.08);
        light = 0.45 + 0.4 * smoothstep(FLOOR, FLOOR + 1.0, p.y);
      }
      if (fract((p.x - FIRST) / BAY + 0.06) < 0.12) c *= 0.3;
      d = enter; at = p;
    }
    // Trusses across the hall, nearest first; behind them everything is hidden.
    float glare = 0.0, n = way.x > 0.0 ? ceil((o.x - FIRST) / BAY) : floor((o.x - FIRST) / BAY);
    for (int i = 0; i < 10; i++) {
      float x = FIRST + (n + way.x * float(i)) * BAY, z = (x - o.x) * v.x * per.x * per.x;
      if (z > d) break;
      if (abs(x) > L) continue; // the end walls themselves
      vec3 p = o + v * z;
      glare = max(glare, max(lrHangs(vec3(x, 4.3, 3.4), o, v, d), lrHangs(vec3(x, 4.3, -3.4), o, v, d)));
      float under = TOP - K * abs(p.z) - p.y;
      // Struts lean out from low plinths by the walls and from the middle.
      if (under > 0.0 && (under < 0.35 || abs(p.y - 10.6) < 0.12 || abs(p.y - 1.4 - (6.9 - abs(p.z)) * 1.9) < 0.3)) {
        c = vec3(0.44, 0.41, 0.32); light = 0.85; d = z; at = p;
        break;
      }
    }
    // The same lamps seen from the side, where the ray passes their rows.
    for (int i = 0; i < 2; i++) {
      float row = i == 0 ? 3.4 : -3.4, z = (row - o.z) * v.z * per.z * per.z;
      if (z < 0.0 || z > d) continue;
      vec3 p = o + v * z;
      float x = FIRST + floor((p.x - FIRST) / BAY + 0.5) * BAY;
      glare = max(glare, lrHangs(vec3(x, 4.3, row), o, v, d));
      if (abs(p.x - x) < 0.012 && p.y > 4.3 && p.y < 6.4) c *= 0.5;
    }
    // Light falls off from the nearest lamp; by day the windows fill the hall more evenly.
    vec3 reach = at - vec3(clamp(FIRST + floor((at.x - FIRST) / BAY + 0.5) * BAY, -15.3, 15.3), 4.3, at.z < 0.0 ? -3.4 : 3.4);
    light *= mix(1.0, 0.16 + 1.0 / (1.0 + 0.16 * dot(reach, reach)), 0.35 + 0.65 * uNight);
    return vec4(mix(c, vec3(0.6), glare), mix(light, 0.55 + lamps, glare));
  }`;

function surfaceMaterial(ctx) {
  const { THREE } = ctx;
  const real = ctx.quality === 'cinematic', photo = ctx.materials.use(PHOTOS);
  const mat = new THREE[real ? 'MeshStandardMaterial' : 'MeshLambertMaterial']({ name: 'river-landmarks', vertexColors: true });
  const night = ctx.sky?.uniforms?.night ?? { value: 0 };
  const zenith = { value: new THREE.Color('#2f6fb5') }, horizon = { value: new THREE.Color('#b7cbdc') };
  const sun = { value: new THREE.Vector3(0, 1, 0) }, shine = { value: new THREE.Color() };
  if (!real) {
    // The sky's colours are finished screen colours; the shader works in linear light.
    ctx.sky?.onChange?.((sky) => { for (const [to, from] of [[zenith, 'zenith'], [horizon, 'horizon']]) to.value.setFromVector3(sky.uniforms[from].value).convertSRGBToLinear(); });
    ctx.onUpdate(() => {
      if (!ctx.sun) return;
      sun.value.copy(ctx.sun.position).sub(ctx.sun.target.position).normalize();
      shine.value.copy(ctx.sun.color).multiplyScalar(Math.min(1, ctx.sun.intensity / 2) * (1 - night.value));
    });
  }
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, photo.uniforms, { uNight: night, uZenith: zenith, uHorizon: horizon, uSun: sun, uShine: shine });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 glass;\nvarying vec2 vGlass;\nvarying vec3 vWorldP, vWorldN;\nvarying float vUp;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vGlass = glass;
        vUp = transformed.y;
        vWorldP = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vWorldN = mat3(modelMatrix) * objectNormal;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uNight;
        uniform vec3 uZenith, uHorizon, uSun, uShine;
        varying vec2 vGlass;
        varying vec3 vWorldP, vWorldN;
        varying float vUp;
        float lrHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float lrNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(lrHash(i), lrHash(i + vec2(1, 0)), f.x), mix(lrHash(i + vec2(0, 1)), lrHash(i + vec2(1, 1)), f.x), f.y);
        }
        ${photo.glsl}
        Photo skin = PHOTO_NONE;
        vec3 skinRight = vec3(0.0), skinUp = vec3(0.0);
        ${real ? ROOM : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        bool pane = vGlass.x > 0.01;
        float rough = 0.95, metal = 0.0, bend;
        vec3 stepX = dFdx(vWorldP), stepY = dFdy(vWorldP);
        if (pane) {
          diffuseColor.rgb *= 1.0 - 0.3 * vGlass.x; // a room behind it, not paint
          rough = 0.05;
          // No pane is quite flat or quite upright: vGlass.x differs from pane to pane.
          bend = lrNoise(vec2(vWorldP.x + vWorldP.z, vWorldP.y) * 0.6) - 0.5;
        } else {
          float across = abs(vWorldN.x) > abs(vWorldN.z) ? vWorldP.z : vWorldP.x, wall = 1.0 - smoothstep(0.3, 0.7, abs(vWorldN.y));
          vec2 flatP = mix(vWorldP.xz, vec2(across, vWorldP.y), step(0.5, wall));
          float blotch = lrNoise(flatP * 0.7), wear = (blotch - 0.5) * 0.15;
          if (wall > 0.0) {
            wear -= wall * 0.16 * smoothstep(0.5, 0.95, lrNoise(vec2(across * 1.7, vWorldP.y * 0.13)));
            wear -= wall * 0.18 * (1.0 - smoothstep(0.0, 1.6, vUp + blotch * 0.8));
          }
          diffuseColor.rgb *= 1.0 + wear;
          bend = blotch - 0.5;
          if (vGlass.x < -3.0) {
            int sort = int(-vGlass.x) - 3;
            rough = fract(-vGlass.x);
            // Metres on this face: to the right, and up the wall or the slope.
            vec3 N = normalize(vWorldN);
            skinRight = abs(N.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(N.z, 0.0, -N.x));
            skinUp = cross(N, skinRight);
            if (sort == 10 && N.y > 0.4) { skinRight = vec3(1.0, 0.0, 0.0); skinUp = vec3(0.0, 0.0, -1.0); } // rounded rock takes its picture from above
            vec2 at = vec2(dot(vWorldP, skinRight), dot(vWorldP, skinUp)), ax = vec2(dot(stepX, skinRight), dot(stepX, skinUp)), ay = vec2(dot(stepY, skinRight), dot(stepY, skinUp));
            float coarse = max(max(abs(ax.x), abs(ay.x)) * 0.4, max(abs(ax.y), abs(ay.y)));
            if (sort < 2 && photoOn < 1.0 && coarse < 0.06) {
              // Bricks in courses, each burnt a little differently; from afar the joints blend in.
              float row = floor(at.y / 0.077), course = at.x / 0.262 + 0.5 * mod(row, 2.0), each_ = lrHash(vec2(floor(course), row));
              vec2 px = abs(ax) + abs(ay), in1 = abs(vec2(fract(course) - 0.5, fract(at.y / 0.077) - 0.5)) * vec2(0.262, 0.077);
              float joint = max(smoothstep(0.125 - px.x, 0.125 + px.x, in1.x), smoothstep(0.0325 - px.y, 0.0325 + px.y, in1.y));
              vec3 burnt = mix(vec3(0.88, 0.86, 0.83), vec3(1.09, 1.09, 1.08), each_) * (each_ > 0.95 ? 0.8 : 1.0);
              diffuseColor.rgb *= mix(vec3(1.0), mix(burnt, vec3(0.86, 0.90, 0.98), joint * 0.8), (1.0 - smoothstep(0.02, 0.06, coarse)) * (1.0 - photoOn));
            }
            float there = photoOn * (sort == 10 ? photoReady(10) : 1.0);
            if (there > 0.0 && coarse < 0.5) {
              if (sort == 5) skin = photoFixed(sort, at, ax, ay); else skin = photoPick(sort, at, ax, ay); // among boards nobody sees the repeat
              diffuseColor.rgb *= mix(vec3(1.0), skin.tint, there);
              rough = clamp(rough * mix(1.0, skin.roughness * 1.18, there), 0.08, 1.0);
            }
          } else if (vGlass.x < 0.0) {
            metal = step(vGlass.x, -1.0);
            rough = clamp(-vGlass.x - metal - wear * 0.9, 0.08, 1.0);
          }
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vGlass.x < -3.0) normal = photoBend(normal, mat3(viewMatrix) * skinRight, mat3(viewMatrix) * skinUp, skin.tilt * photoOn);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, skin.occlusion, photoOn);');
    const glow = `if (uNight * vGlass.y > 0.0) {
          // Lamps and things inside, blurred: patches of light behind the pane that shift a little as you pass.
          vec3 V = normalize(vWorldP - cameraPosition);
          vec2 room = vec2(vWorldP.x + vWorldP.z, vWorldP.y) + V.xy * 1.5;
          float inside = 0.5 + 0.75 * lrNoise(room * vec2(0.9, 0.7)) + 0.25 * lrNoise(room * 3.1);
          totalEmissiveRadiance += vec3(1.0, 0.66, 0.34) * vGlass.y * uNight * inside * (0.89 - 0.35 * pow(1.0 - abs(dot(V, normalize(vWorldN))), 3.0));
        }`;
    const rooms = `{
          vec3 V = normalize(vWorldP - cameraPosition), N = normalize(vWorldN);
          vec2 grain = fwidth(vWorldP.xz);
          float into = -dot(V, N), near = 1.0 - smoothstep(0.03, 0.12, max(length(grain), fwidth(vWorldP.y)));
          near *= step(abs(N.y), 0.3) * step(0.1, vGlass.x) * step(0.02, into);
          vec3 glow = vec3(0.0);
          ${glow.replace('totalEmissiveRadiance', 'glow')}
          if (near > 0.0) {
            vec3 T = normalize(vec3(-N.z, 0.0, N.x));
            into = max(into, 0.12);
            float lamps = 1.0 + 4.0 * uNight;
            vec2 from = vWorldP.xz - vec2(${FISH.E.toFixed(1)}, ${(-FISH.N).toFixed(1)});
            const mat2 turn = mat2(${[Math.cos(FISH.A), -Math.sin(FISH.A), -Math.sin(FISH.A), -Math.cos(FISH.A)].map((x) => x.toFixed(6)).join(', ')});
            vec4 room;
            if (dot(from, from) < 576.0) {
              vec2 o = turn * from, v = turn * V.xz;
              room = lrHall(vec3(o.x, vUp, o.y), vec3(v.x, V.y, v.y), lamps);
            } else room = lrRoom(vec2(dot(vWorldP, T), vUp), vec2(dot(V, T), V.y) / into, lamps);
            float clear = 1.0 - 0.8 * pow(1.0 - into, 3.0);
            diffuseColor.rgb *= 1.0 - 0.8 * near;
            vec3 lit = room.rgb * room.a * clear * ((1.0 - uNight) * vec3(0.17, 0.16, 0.145) + vec3(1.8, 1.32, 0.86) * vGlass.y * uNight);
            glow = mix(glow, lit, near);
          }
          totalEmissiveRadiance += glow;
        }`;
    sh.fragmentShader = real ? sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (pane || vGlass.x < 0.0 && vGlass.x > -3.0) {
          vec3 tilt = vec3(bend, bend + (pane ? sin(vGlass.x * 91.0) * 0.5 : 0.0), -bend) * 0.035;
          normal = normalize(normal + (viewMatrix * vec4(tilt, 0.0)).xyz);
        }`)
      // Coated panes, two layers of them, mirror more than the 4 % of a single clear surface.
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        if (pane) material.specularColor = material.specularColorBlended = vec3(0.04 + 0.14 * vGlass.x);`)
      .replace('#include <emissivemap_fragment>', rooms)
      : sh.fragmentShader
        .replace('#include <emissivemap_fragment>', glow)
        .replace('#include <opaque_fragment>', `if (pane || vGlass.x < 0.0 && vGlass.x > -3.0) {
          vec3 V = normalize(vWorldP - cameraPosition), N = normalize(vWorldN + vec3(bend, bend + (pane ? sin(vGlass.x * 91.0) * 0.5 : 0.0), -bend) * 0.035);
          vec3 R = reflect(V, N);
          float edge = 1.0 - abs(dot(V, N)), blur = pane ? 0.0 : rough;
          vec3 mirror = mix(uHorizon, uZenith, smoothstep(0.0, 0.7, R.y));
          if (pane) {
            // Roofs of the other side of the street or river, in steps of about three degrees.
            float turn = atan(R.z, R.x) * 19.0, roof = 0.05 + 0.13 * mix(lrHash(vec2(floor(turn), 3.0)), lrHash(vec2(floor(turn * 0.31), 5.0)), 0.5);
            mirror = mix(uHorizon * mix(vec3(0.16, 0.15, 0.13), vec3(0.3, 0.27, 0.23), lrHash(vec2(floor(turn), 9.0))), mirror, smoothstep(roof - 0.008, roof + 0.008, R.y));
          } else mirror *= smoothstep(-0.3 - blur, 0.2 + blur, R.y);
          float toSun = max(dot(R, uSun), 0.0);
          mirror += uShine * (pane ? 8.0 * pow(toSun, 900.0) + 0.5 * pow(toSun, 24.0) : 0.6 * (1.0 - blur) * pow(toSun, 12.0));
          edge *= edge * edge * edge;
          float f = pane ? 0.04 + 0.14 * vGlass.x + 0.7 * edge : mix(0.04 + 0.5 * (1.0 - blur) * edge, 0.8, metal);
          outgoingLight = mix(outgoingLight, mirror * mix(vec3(1.0), diffuseColor.rgb, metal), f);
        }
        #include <opaque_fragment>`);
  };
  return mat;
}

// ---------------------------------------------------------------- models

/**
 * Göteborgsoperan. Outline, parts and their heights from the map (OpenStreetMap); walls and windows from photographs of the
 * harbour side and the entrance. World metres, east and north.
 */
function opera(s, ring) {
  if (!ring) return;
  const CLAY = '#bd8470', SHEET = '#7c4038', PLASTER = '#cbc6bf', TILE = '#454b57', ROOF = '#8b9292', STEEL = '#b9bfc0', DARK = '#3d4648', BASE = '#989591', LOUVRE = '#a48f7c', RIM = '#5a3530';
  const LOBBY = glass(FOYER.hex, 1, 1); // lit in every pane
  const SHUT = glass('#2d3f49', 0.8, 0.12);
  s.finish([SHEET, STEEL, DARK, TILE], 0.5); s.finish([ROOF], 0.6);
  s.photo([CLAY, BASE], 'concrete'); s.photo([PLASTER], 'plaster-smooth');
  s.at(0, 0, 0);
  const DRUM = [-212.3, 415.6], round = (r, n, [e, m] = DRUM) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) * 2 * Math.PI) / n; return [e + r * Math.cos(a), m + r * Math.sin(a)]; });
  const between = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const falling = (e) => 14.6 - 5 * between(e, -237, -143), cafeEave = (n) => 9.9 + 3.1 * between(n, 392, 431);

  // Each wall of the outline belongs to one part of the house, which gives its height and its looks.
  const NORTH = 0, CAFE = 1, FOYER_SIDE = 2, ENTRANCE = 3, SOUTH = 4, YARD = 5;
  const kind = (a, b) => {
    const e = (a[0] + b[0]) / 2, n = (a[1] + b[1]) / 2;
    if (e > -161 && n > 395 && n < 417) return ENTRANCE;
    if (e < -236 && n > 392.3 && n < 431.2) return CAFE;
    if (n > 415) return FOYER_SIDE;
    if (e < -245 && n > 350) return NORTH;
    return e > -213 ? SOUTH : YARD;
  };
  const eave = [() => 21, (p) => cafeEave(p[1]), (p) => falling(p[0]), (p) => falling(p[0]), () => 13, () => 19.5];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = kind(a, b);
    if (l < 0.05) return;
    const du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, y0 = eave[k](a), y1 = eave[k](b), top = (t) => y0 + ((y1 - y0) * t) / l;
    // A panel from t0 to t1 along the wall; without `h` it reaches up to the eave.
    const P = (t, o, y) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y];
    const panel = (t0, t1, y, h, o, c, drop = 0) => s.quad(P(t0, o, y), P(t1, o, y), P(t1, o, h ?? top(t1) - drop), P(t0, o, h ?? top(t0) - drop), c);
    const squares = (rows, step, size, inset = 1.2) => {
      const n = Math.floor((l - 2 * inset) / step);
      for (let j = 0; j < n; j++) for (const y of rows) {
        const t = l / 2 + (j - (n - 1) / 2) * step;
        panel(t - 0.03, t + 0.03, y, y + size, 0.07, DARK);
        panel(t - size / 2, t + size / 2, y, y + size, 0.05, SHUT);
        panel(t - size / 2 - 0.12, t + size / 2 + 0.12, y - 0.12, y + size + 0.12, 0.03, STEEL);
      }
    };
    if (k === FOYER_SIDE || k === CAFE || k === ENTRANCE) {
      // Tall glass between steel posts; the floors show as pale bands.
      const n = Math.max(1, Math.round(l / 2.6)), w = l / n, floors = [4.5, 8.5];
      for (const y of floors) if (y < Math.min(y0, y1) - 0.6) panel(0, l, y, y + 0.35, 0.14, STEEL);
      for (let y = 1.7; y < Math.min(y0, y1); y += 1) if (!floors.some((f) => Math.abs(f - y) < 0.4)) panel(0, l, y, y + 0.06, 0.08, DARK);
      for (let j = 0; j <= n; j++) panel(Math.max(0, j * w - 0.05), Math.min(l, j * w + 0.05), 0.5, undefined, 0.1, DARK);
      panel(0, l, -1.5, 0.7, 0.12, BASE);
      for (let j = 0; j < n; j++) { panel(j * w, (j + 1) * w, 0.6, 4.6, 0, LOBBY); panel(j * w, (j + 1) * w, 4.6, 8.6, 0, LOBBY); panel(j * w, (j + 1) * w, 8.6, undefined, 0, LOBBY); }
      if (k !== ENTRANCE && l > 1.6) {
        // A post at the joint, with a strut that carries the roof's edge.
        const at = P(0, 0.35, 0), out = P(0, 2, 0);
        s.beam([at[0], at[1], 0], [at[0], at[1], y0], 0.13, 0.13, STEEL, 6);
        s.beam([at[0], at[1], y0 - 2.6], [out[0], out[1], y0 - 0.1], 0.08, 0.08, STEEL, 4);
      }
    } else if (k === NORTH) {
      // Offices and workshops: small square windows, two ribbons with pale plaster between them under the eave.
      if (l > 3) {
        const n = Math.max(1, Math.round((l - 1) / 1.9)), w = (l - 1) / n;
        for (const y of [13.9, 17.6]) for (let j = 0; j < n; j++) panel(0.5 + j * w + 0.07, 0.5 + (j + 1) * w - 0.07, y, y + 1.25, 0.1, j % 4 === 3 ? DARK : GLASS);
        panel(0.3, l - 0.3, 13.6, 19.2, 0.06, PLASTER);
        squares([2.7, 6.6, 10.3], 3.3, 1.1);
      }
      panel(0, l, -1.5, 1.6, 0.08, BASE);
      panel(0, l, 1.6, undefined, 0, CLAY);
    } else if (k === SOUTH) {
      // Dark blue tiles by the entrance; the rest of the town side is plastered.
      const c = a[0] > -186 ? TILE : CLAY;
      if (l > 5) { squares([7.6], 3.6, 1.2); squares([1], 4.2, 2.3); }
      panel(0, l, 12.4, undefined, 0.1, STEEL);
      panel(0, l, -1.5, 0.7, 0.08, BASE);
      panel(0, l, 0.7, undefined, 0, c);
    } else {
      if (l > 5) squares([6.6, 10.3, 14], 3.3, 1.1);
      if (l > 6.5 && l < 13) { // loading doors
        for (let y = 0.5; y < 4; y += 0.5) panel(1.2, l - 1.2, y, y + 0.05, 0.12, DARK);
        panel(1.2, l - 1.2, 0.05, 4, 0.1, STEEL);
      } else if (l >= 13) squares([1.6], 5, 1.7);
      panel(0, l, 18.9, undefined, 0.1, STEEL);
      panel(0, l, -1.5, 1.2, 0.08, BASE);
      panel(0, l, 1.2, undefined, 0, CLAY);
    }
  });

  // Roofs. `slab`: a thin roof that sticks out over the walls below; `block`: walls and roof of a part that rises behind them.
  const slab = (p, y, out, thick = 0.3) => {
    const q = offset(ccw(p), out), up = (i) => y(q[i]);
    s.skin(q, (i) => up(i) - thick, q, up, STEEL);
    s.cap(q, y, ROOF);
    s.cap(q, (v) => y(v) - thick, LOUVRE, true);
  };
  const block = (p, y0, y1, k, fall = 0, bearing = 0) => {
    const q = ccw(p), x = Math.sin((bearing * Math.PI) / 180), z = Math.cos((bearing * Math.PI) / 180), d = q.map((v) => v[0] * x + v[1] * z), lo = Math.min(...d), hi = Math.max(...d);
    const y = (v) => y1 - (fall * (v[0] * x + v[1] * z - lo)) / (hi - lo);
    if (k) s.skin(q, () => y0, q, (i) => y(q[i]), k);
    return { q, y };
  };
  const roofed = (b) => { s.cap(b.q, b.y, ROOF); return b; };
  const rim = (b, out = 0.9, k = STEEL) => { const q = offset(b.q, out); s.skin(q, (i) => b.y(q[i]) - 0.1, q, (i) => b.y(q[i]) + 0.25, k); s.cap(q, (v) => b.y(v) + 0.25, ROOF); s.cap(q, (v) => b.y(v) - 0.1, LOUVRE, true); };
  const long = (min) => (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > min;

  block([[-278, 350.5], [-284.4, 360.1], [-274.6, 372.6], [-245.6, 392.3], [-231.5, 401.4], [-228, 408], [-223.7, 402.2], [-270.3, 355.7]].map(([e, n]) => [e + 0.1, n - 0.15]), 8, 21, CLAY);
  slab([[-278, 350.5], [-284.4, 360.1], [-281.8, 365.9], [-274.6, 372.6], [-245.6, 392.3], [-231.5, 401.4], [-223.7, 402.2], [-270.3, 355.7]], () => 21.3, 1.7);
  slab([[-142.7, 416.4], [-156.2, 423.6], [-165.9, 430.5], [-178.3, 437.5], [-189, 442.1], [-200.5, 445.2], [-212.1, 445.8], [-218.7, 444.7], [-225.1, 442.5], [-232.8, 437], [-237.5, 431.1], [-222, 420], [-195, 415], [-181, 395], [-160.5, 404.3]], ([e, n]) => falling(e) + 0.3 + 0.06 * Math.max(0, 30 - Math.hypot(e - DRUM[0], n - DRUM[1])), 1.9);
  slab([[-237.5, 431.1], [-239.1, 425.2], [-241.9, 414.1], [-242.8, 408.1], [-245.6, 392.3], [-231.5, 401.4], [-228, 429.4]], ([, n]) => cafeEave(n) + 0.3, 1.6);
  roofed(block([[-211.5, 353], [-191.8, 364.7], [-172.4, 377.6], [-154.9, 390], [-153.7, 393], [-153.9, 394.6], [-160.5, 404.3], [-190, 385], [-212, 368]], 12, 13, null));
  roofed(block([[-263.4, 324], [-239.6, 337], [-219, 350.7], [-212, 355.5], [-216.7, 367.8], [-262, 340], [-278, 350.5], [-266.9, 328.9]], 12, 19.5, null));
  s.quad([-212, 355.5, 9], [-216.7, 367.8, 9], [-216.7, 367.8, 19.5], [-212, 355.5, 19.5], CLAY); // its end, above the lower roof
  // Behind the south wall: a pale storey with a ribbon of windows, then the workshops stepping up to a glazed ridge.
  const behind = roofed(block([[-203.1, 377.1], [-216.7, 367.8], [-211.7, 355.6], [-153.9, 394.6], [-160.5, 404.3], [-179.9, 392.7], [-191.1, 384.6]], 9, 18, PLASTER, 2.5, 146));
  s.windows(behind.q, 13.4, 14.8, GLASS, { step: 1.9, gap: 0.14, out: 0.06, inset: 1, filter: long(40) });
  rim(roofed(block([[-266.9, 328.9], [-224, 358.2], [-214.5, 364.6], [-218.7, 370.9], [-248.1, 350.9], [-249.1, 352.3], [-272.2, 336.6]], 0, 22, CLAY, 2, 146)), 0.7);
  roofed(block([[-272, 345.1], [-268.1, 339.3], [-249.1, 352.3], [-253, 358]], 0, 24, CLAY, 1.5, 146));
  roofed(block([[-216.7, 367.8], [-203.1, 377.1], [-209.9, 387.2], [-253, 358], [-248.1, 350.9], [-218.7, 370.9]], 17, 25, PLASTER));
  const vents = roofed(block([[-214.3, 393.7], [-217.3, 398.1], [-223.7, 402.2], [-275.7, 366.9], [-270.3, 355.7]], 20, 25.2, PLASTER));
  for (let y = 21.9; y < 24.6; y += 0.42) s.windows(vents.q, y, y + 0.26, LOUVRE, { step: 4.6, gap: 0.35, out: 0.08, filter: long(40) });
  rim(vents, 1);
  const ridge = roofed(block([[-272, 345.1], [-209.9, 387.2], [-214.3, 393.7], [-277.1, 351.1], [-272.8, 344.7]], 0, 28.8, STEEL));
  s.windows(ridge.q, 26, 28.3, GLASS, { step: 1.8, gap: 0.12, out: 0.06, inset: 0.4, filter: long(40) });
  rim(ridge, 0.6);
  // Fly tower behind the drum.
  const fly = roofed(block([[-203.1, 377.1], [-201.7, 375], [-191.1, 384.6], [-178.5, 390.7], [-186.9, 402.9], [-194.3, 413.7], [-205, 404.7], [-217.3, 398.1], [-209.9, 387.2]], 17, 31.6, STEEL));
  s.windows(fly.q, 19, 31, '#a9b0b1', { step: 1.4, gap: 0.7, out: 0.08 });
  rim(fly, 0.4, RIM);

  // The drum: a clay-coloured ring with tall windows between pilasters, and a round top of red sheet metal.
  const outer = round(21, 20), inner = round(18, 40), north = (a, b) => b[1] + a[1] > 2 * 409 || a[0] + b[0] < -2 * 225;
  for (const d of [-0.55, -0.27, 0, 0.27, 0.55]) outer.forEach((a, i) => { const b = outer[(i + 1) % 20]; if (!north(a, b)) return; s.along(a, b); s.quad([d * 4.2 - 0.04, -0.1, 15], [d * 4.2 + 0.04, -0.1, 15], [d * 4.2 + 0.04, -0.1, 19.6], [d * 4.2 - 0.04, -0.1, 19.6], DARK); });
  s.at(0, 0, 0);
  outer.forEach((a, i) => {
    const b = outer[(i + 1) % 20];
    s.along(a, b);
    if (north(a, b)) { s.quad([-2.3, -0.06, 14.9], [2.3, -0.06, 14.9], [2.3, -0.06, 19.7], [-2.3, -0.06, 19.7], GLASS); s.box(2.75, 3.8, -0.75, 0.5, 9, 21.5, CLAY, RIM); }
    s.at(0, 0, 0);
  });
  s.skin(outer, () => 9, outer, () => 21, CLAY);
  s.skin(offset(outer, 0.15), () => 20.8, offset(outer, 0.15), () => 21.15, RIM);
  s.cap(outer, 21, ROOF);
  for (let i = 0; i < 40; i += 5) { const [e, n] = inner[i]; s.beam([e, n, 21], [e, n, 27.4], 0.09, 0.09, STEEL, 4); }
  s.skin(inner, () => 21, inner, () => 27.4, SHEET);
  s.skin(round(18.7, 40), () => 27.4, round(18.7, 40), () => 27.75, STEEL);
  s.skin(inner, () => 27.4, round(18.7, 40), () => 27.4, LOUVRE);
  s.loft([[round(18.7, 40), 27.75], [round(9, 40), 28.4]], ROOF, ROOF);
  for (const d of [-1, 1]) { // two white stacks with a steel cross
    const [e, n] = [DRUM[0] + d * 12.5, DRUM[1] - 11.5];
    s.box(e - 0.6, e + 0.6, n - 0.6, n + 0.6, 24, 31, WHITE);
    s.beam([e, n, 31], [e, n, 33.2], 0.07, 0.07, STEEL, 4); s.beam([e - 0.9, n, 32.2], [e + 0.9, n, 32.2], 0.06, 0.06, STEEL, 4);
  }
  // The pier that parts the two glass fronts: two clay walls with a glazed slot, running back to the drum.
  s.at(-237.8, 431.2, Math.atan2(DRUM[1] - 431.2, DRUM[0] + 237.8));
  for (const v of [-1.9, 0.9]) {
    const w = [[-2.6, v], [9, v], [9, v + 1], [-2.6, v + 1]], y = (p) => 16 + 0.12 * p[0];
    s.skin(w, () => -1.5, w, (i) => y(w[i]), CLAY); s.cap(w, (p) => y(p), RIM);
  }
  for (let y = 1; y < 15; y += 1.2) s.quad([-1.6, 0.9, y], [-1.6, -0.9, y], [-1.6, -0.9, y + 0.1], [-1.6, 0.9, y + 0.1], DARK);
  s.quad([-1.55, 0.9, 0], [-1.55, -0.9, 0], [-1.55, -0.9, 15.2], [-1.55, 0.9, 15.2], GLASS);

  // Over the entrance hangs a pale box in broad courses, under a roof that rises towards the town.
  s.at(0, 0, 0);
  const box = [[-177.5, 388.9], [-147.2, 408.4], [-153.5, 418.5], [-190, 424], [-190, 407]], up = (v) => 22.6 - 0.16 * ((v[1] - 398) * 0.845 - (v[0] + 162) * 0.538 + 4), LOW = 14;
  const floor = (v) => LOW + 1.6 * between(v[0], -154, -147.2);
  s.skin(box, (i) => floor(box[i]), box, (i) => up(box[i]), PLASTER);
  s.cap(box, floor, PLASTER, true);
  for (let c = 1; c < 4; c++) { const o = offset(box, 0.03); s.skin(o, (i) => floor(o[i]) + (c * (up(box[i]) - floor(box[i]))) / 4, o, (i) => floor(o[i]) + (c * (up(box[i]) - floor(box[i]))) / 4 + 0.07, BASE); }
  const lid = offset(box, 2.2), lift = (v) => up(v) + 1.2;
  s.skin(lid, (i) => lift(lid[i]) - 0.35, lid, (i) => lift(lid[i]), RIM);
  s.cap(lid, lift, ROOF); s.cap(lid, (v) => lift(v) - 0.35, LOUVRE, true);
  s.skin(offset(box, -0.4), (i) => up(box[i]) - 0.2, offset(box, -0.4), (i) => lift(box[i]) - 0.3, DARK);
  for (let t = 0.04; t < 1; t += 0.12) { // steel brackets under the roof's edge
    const p = [box[0][0] + (box[1][0] - box[0][0]) * t, box[0][1] + (box[1][1] - box[0][1]) * t], q = [p[0] + 0.538 * 2, p[1] - 0.845 * 2];
    s.beam([...p, up(p) - 0.3], [...q, lift(q) - 0.4], 0.07, 0.07, STEEL, 4);
  }
  // Below it a round glass front with a balcony, and a glazed canopy on rods.
  const FRONT = [-157, 406.8], bay = round(3.9, 16, FRONT);
  for (const y of [4.7, 6.6, 8.6, 10.5, 12.4]) s.skin(offset(bay, 0.07), () => y, offset(bay, 0.07), () => y + 0.12, DARK);
  bay.forEach(([e, n]) => s.beam([e, n, 0], [e, n, LOW], 0.07, 0.07, DARK, 4));
  s.windows(bay, 0.2, 7, LOBBY, { step: 9, gap: 0, out: 0 }); s.windows(bay, 7, LOW, LOBBY, { step: 9, gap: 0, out: 0 });
  const balcony = round(5, 20, FRONT);
  s.prism(balcony, 6.55, 6.85, STEEL, BASE, PLASTER); s.railing(balcony, 6.85, 1.05, STEEL, 1.6);
  const canopy = ccw([[-160.5, 402.5], [-154.3, 395.9], [-147, 400.6], [-144.5, 413.2]]);
  s.prism(canopy, 4.35, 4.5, STEEL, SHUT, SHUT);
  for (const p of canopy.slice(0, 4)) s.beam([...p, 4.5], [-156, 405.5, 9], 0.04, 0.04, STEEL, 4);
  for (const [e, n] of [[-155.6, 400], [-151.6, 400.4], [-149.6, 404], [-147.8, 408]]) s.box(e - 0.2, e + 0.2, n - 0.2, n + 0.2, 4.28, 4.36, LAMP);
  s.along([-153.9, 394.6], [-160.5, 404.3]);
  for (const x of [-1.5, 1.5]) doors(s, x, DARK);
  for (const a of [-0.25, -1, -1.75]) { s.at(FRONT[0], FRONT[1], a + Math.PI / 2); s.at(FRONT[0] + 3.85 * Math.cos(a), FRONT[1] + 3.85 * Math.sin(a), a + Math.PI / 2); doors(s, 0, DARK); }

  // A clay-coloured portal strides out over the square from the tip of the foyer, higher with every step.
  const tip = [-142.7, 416.4], turn = Math.atan2(-7.2, 13.5), feet = [];
  s.at(...tip, turn);
  const crown = (u) => 10.6 + 0.2 * u, W = 0.55;
  for (const u of [0.8, 9.4, 18]) {
    s.box(u - 0.75, u + 0.75, -W, W, -1.5, crown(u) - 1, CLAY);
    s.box(u - 0.78, u + 0.78, -W - 0.03, W + 0.03, -1.5, 0.5, BASE);
    const c = Math.cos(turn), d = Math.sin(turn);
    if (u > 1) feet.push([[u - 0.8, -W], [u + 0.8, -W], [u + 0.8, W], [u - 0.8, W]].map(([x, v]) => [tip[0] + x * c - v * d, tip[1] + x * d + v * c]));
  }
  const beam = [[0, -W], [18.75, -W], [18.75, W], [0, W]];
  s.skin(beam, (i) => crown(beam[i][0]) - 1.7, beam, (i) => crown(beam[i][0]), CLAY);
  s.cap(beam, (p) => crown(p[0]) - 1.7, CLAY, true);
  const cope = offset(beam, 0.12); s.skin(cope, (i) => crown(cope[i][0]), cope, (i) => crown(cope[i][0]) + 0.18, RIM); s.cap(cope, (p) => crown(p[0]) + 0.18, RIM);
  for (const u of [3.8, 6.6, 12.4, 15.2]) s.box(u - 0.12, u + 0.12, -0.12, 0.12, crown(u) - 2.1, crown(u) - 1.7, DARK);
  // Flagpoles on the square, with plain crimson flags hanging slack. How they stand is a guess.
  s.at(0, 0, 0);
  for (let i = 0; i < 5; i++) {
    const e = -121 + 4.4 * i, n = 410 + 5.6 * i;
    s.beam([e, n, 0], [e, n, 13.5], 0.1, 0.06, WHITE, 8, true);
    s.pyramid(e, n, 0.13, 13.5, 13.8, '#b59a55');
    const fold = [[0, 13.2, 12.6], [0.28, 12.9, 10.9], [0.5, 12.3, 9.9], [0.72, 11.5, 10.3]].map(([d, hi, lo], j) => [e + 0.08 + d * 0.8, n - d * 0.5 + (j % 2) * 0.16, hi, lo]);
    for (let j = 1; j < fold.length; j++) { const [a, b, h, l] = fold[j - 1], [c, d, h1, l1] = fold[j]; s.quad([a, b, l], [c, d, l1], [c, d, h1], [a, b, h], '#7d2741', true); }
    feet.push(octagon(e, n, 0.14));
  }
  return [offset(ring, 0.3), round(4.1, 12, FRONT), ...feet];
}

/** A pair of glazed doors at u = x in the wall of the current frame. */
function doors(s, x, frame) {
  for (const d of [-0.55, 0.55]) {
    s.box(x + d * 0.35 - 0.02, x + d * 0.35 + 0.02, -0.52, -0.46, 0.9, 1.5, WHITE);
    s.quad([x + d - 0.48, -0.44, 0.12], [x + d + 0.48, -0.44, 0.12], [x + d + 0.48, -0.44, 2.5], [x + d - 0.48, -0.44, 2.5], FOYER);
  }
  s.box(x - 1.15, x + 1.15, -0.42, 0, 0, 2.65, frame);
}

/**
 * Lilla Bommen ("Läppstiftet"): a bent slab. Plan from the map; storeys, colours and the roof from photographs of the town side.
 * Local frame: origin at the inner corner of the bend, u to the south-east, v to the north-east.
 */
const UTK = { E: 31.3, N: 668.8, A: -Math.PI / 4, F: 3.33 };
function utkiken(s, ring, _, [office]) {
  const { E, N, A, F } = UTK, STONE = '#a29a8a', GREY = '#8d8f90', FRAME = '#3d4a55', BLUE = '#39517c', DARK = '#3a3f45', PALE = '#cfd4d6', PANEL = '#dcdfdf';
  const NAVY = { hex: '#1d3150', g: 0.9, lit: 0.25 }, SLOPE = { hex: '#24424c', g: 0.8, lit: 0.45 };
  s.finish([WHITE, RED, FRAME, PALE, PANEL, BLUE], 0.45);
  s.photo([STONE, '#aa9d88'], 'concrete');
  const PLAN = [[0, 0], [14, -5.9], [24, 2.7], [22.3, 16], [0, 24.4], [-23.5, 18.9], [-27, 6.5], [-18.1, -3.25]];
  // The solid ground floor stops short of the two quay paths, which pass below the river end.
  const cut = 142 * Math.PI / 180, ground = ring ? clip(ring, ([e, n]) => 8.5 - ((e - 36) * Math.cos(cut) + (n - 679) * Math.sin(cut))) : null;
  if (ground) {
    s.prism(ground, -1.5, 7, STONE, GREY);
    s.curtain(ground, 0.4, 3.6, { step: 2.1, rows: [2.7], glass: FOYER, frame: FRAME });
    s.windows(ground, 4.7, 6.3, GLASS, { step: 2.1, gap: 0.25 });
    // Main doors on the longest wall towards Lilla Bommens torg in the south-west.
    let door = null, best = 0;
    ground.forEach((a, i) => {
      const b = ground[(i + 1) % ground.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (b[1] - a[1]) * -0.57 + (b[0] - a[0]) * 0.82;
      if (w > best && w > l * 0.97) { best = w; door = [a, b]; }
    });
    if (door) {
      s.along(...door);
      s.box(-3.2, 3.2, -2.3, 0, 3.15, 3.5, RED, GREY);
      for (const x of [-1.15, 1.15]) {
        s.box(x - 1.05, x + 1.05, -0.34, 0, 0, 2.7, FRAME);
        for (const d of [-0.5, 0.5]) s.quad([x + d - 0.44, -0.36, 0.12], [x + d + 0.44, -0.36, 0.12], [x + d + 0.44, -0.36, 2.55], [x + d - 0.44, -0.36, 2.55], FOYER);
      }
    }
  }
  const sides = (p, fn) => p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l;
    const strip = (t0, t1, y0, y1, o, k) => s.quad(...[[t0, y0], [t1, y0], [t1, y1], [t0, y1]].map(([t, y]) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y]), k);
    fn(strip, l, i);
  });

  s.at(0, 0, 0);
  if (office) lowOffice(s, sides, office.ring, office.h, { STONE: '#aa9d88', FRAME, GREY });
  s.at(E, N, A);

  // The tall glazed slot where the two halves meet.
  const TOP = 7 + 14 * F;
  for (let y = 7.6; y < TOP; y += F / 2) s.quad([-1.7, -0.86, y], [1.7, -0.86, y], [1.7, -0.86, y + 0.12], [-1.7, -0.86, y + 0.12], FRAME);
  for (const u of [-1.7, -0.6, 0.6, 1.7]) s.box(u - 0.09, u + 0.09, -0.95, -0.4, 7, TOP, FRAME);
  for (let i = 0; i < 14; i++) s.quad([-1.7, -0.8, 7 + i * F], [1.7, -0.8, 7 + i * F], [1.7, -0.8, 7 + (i + 1) * F], [-1.7, -0.8, 7 + (i + 1) * F], NAVY);

  // Fourteen storeys: three of stone, three red, six white, two red. Each is a band of panels under a strip of windows
  // with two thin rails. No wall behind the glass: nobody could see it.
  const band = (ring, out, y0, y1, k) => { const p = offset(ring, out); s.skin(p, () => y0, p, () => y1, k); }; // closed at the corners
  for (let i = 0; i < 14; i++) {
    const y = 7 + i * F, k = i < 3 ? STONE : i < 6 || i > 11 ? RED : PANEL;
    for (const h of i < 3 ? [] : [1.52, 3.02]) band(PLAN, 0.12, y + h, y + h + 0.13, k);
    band(PLAN, 0.05, y, y + 1.25, k);
    sides(PLAN, (strip, l) => {
      const n = Math.max(1, Math.round(l / 2.7)), w = l / n;
      for (let j = 0; j < n; j++) {
        // Every other window is a narrow opening light beside its post.
        strip(j * w - 0.08, j * w + 0.08, y + 1.25, y + F, 0.08, FRAME);
        if (j % 2) strip(j * w + 0.75, j * w + 0.83, y + 1.62, y + 3.05, 0.08, FRAME);
      }
      for (let j = 0; j < n; j++) strip(j * w, (j + 1) * w, y + 1.2, y + F, 0, GLASS);
    });
  }
  s.cap(PLAN, 7, STONE, true);
  s.cap(PLAN, TOP, GREY);
  band(PLAN, 0.12, TOP - 0.05, TOP + 0.75, RED);

  // A red glass shoulder on each end, five storeys, leaning in on all sides.
  const shoulder = (base, top) => {
    const n = base.length;
    for (let i = 0; i < n; i++) {
      const a = base[i], b = base[(i + 1) % n], c = top[(i + 1) % n], d = top[i], mix = (p, q, t) => p.map((x, j) => x + (q[j] - x) * t);
      const e = b.map((x, j) => x - a[j]), f = d.map((x, j) => x - a[j]);
      const m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], z = Math.hypot(...m);
      const P = (t, h, o) => mix(mix(a, b, t), mix(d, c, t), h).map((x, j) => x + (m[j] / z) * o);
      const patch = (t0, t1, h0, h1, o, k) => s.quad(P(t0, h0, o), P(t1, h0, o), P(t1, h1, o), P(t0, h1, o), k);
      const cols = Math.max(2, Math.round(Math.hypot(...e) / 2.8)), t = 0.11 / Math.hypot(...e);
      for (let j = 0; j <= cols; j++) patch(j / cols - t, j / cols + t, 0, 1, 0.16, RED);
      for (let r = 0; r < 5; r++) {
        patch(0, 1, (r + (r === 4 ? 0.92 : 0.62)) / 5, (r + 1) / 5, 0.08, RED);
        patch(0, 1, (r + 0.3) / 5, (r + 0.34) / 5, 0.1, RED);
        for (let j = 0; j < cols; j++) patch(j / cols, (j + 1) / cols, r / 5, (r + 1) / 5, 0, SLOPE);
      }
    }
    s.poly(top, GREY);
  };
  const at = (y) => ([u, v, d = 0]) => [u, v, y + d];
  const HIGH = 67.8;
  shoulder([[7.2, -3.05], [14, -5.9], [24, 2.7], [22.3, 16], [7.2, 21.7]].map(at(TOP + 0.6)), [[10.2, 1], [12.4, 0], [18.2, 5, -1.4], [17.2, 12, -1.4], [10.2, 16]].map(at(HIGH)));
  shoulder([[-7.2, 22.7], [-23.5, 18.9], [-27, 6.5], [-18.1, -3.25], [-7.2, -1.3]].map(at(TOP + 0.6)), [[-11, 16], [-18, 14, -1.4], [-20, 7, -1.4], [-13, 1.6], [-11, 2]].map(at(HIGH)));

  // White boxes stepping up between the shoulders, with small square windows.
  const drum = (u, v, r, n = 20) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) * 2 * Math.PI) / n; return [u + r * Math.cos(a), v + r * Math.sin(a)]; });
  const block = (u0, u1, v0, v1, y0, y1, rows = [], step = 2.6) => {
    const p = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    for (const y of rows) { s.windows(p, y, y + 1.15, GLASS, { step, gap: step - 1.1, out: 0.1 }); s.windows(p, y - 0.12, y + 1.27, FRAME, { step, gap: step - 1.34, out: 0.05 }); }
    s.prism(p, y0, y1, WHITE, PALE);
  };
  block(-7.6, 7.6, 0.4, 21.4, TOP, 57.6, [55], 2.4);
  block(-6.8, 7, 3, 19.5, 57.6, 61.4, [59], 2.7);
  block(-6.4, 6.4, 5.2, 18, 61.4, 65, [62.8], 2.9);
  block(-7.2, -1.8, 7, 16, 65, 68, [66], 2.6);
  block(2, 6.6, 8.5, 15, 65, 67.2, [65.6], 2.4);
  // Round tower with blue bands and a big round window.
  const turret = drum(-4.4, 2.3, 2.2);
  s.prism(turret, TOP, 64.6, WHITE, PALE);
  for (const y of [55.4, 58.5]) { s.windows(turret, y, y + 0.35, BLUE, { step: 9, gap: 0, out: 0.06 }); s.windows(turret, y - 1.2, y - 0.3, GLASS, { step: 9, gap: 0.12, out: 0.05 }); }
  const disc = (r, v, k) => s.poly(drum(-4.4, 62, r, 24).map(([u, h]) => [u, v, h]), k);
  for (const [du, dh] of [[0.07, 1.75], [1.75, 0.07]]) s.quad([-4.4 - du, -0.36, 62 - dh], [-4.4 + du, -0.36, 62 - dh], [-4.4 + du, -0.36, 62 + dh], [-4.4 - du, -0.36, 62 + dh], WHITE);
  disc(1.75, -0.32, NAVY);
  s.skin(drum(-4.4, 0, 2.15, 24).map(([u, h]) => [u, -0.3]), (i) => 62 + drum(0, 0, 2.15, 24)[i][1], drum(-4.4, 0, 2.15, 24).map(([u]) => [u, 1.6]), (i) => 62 + drum(0, 0, 2.15, 24)[i][1], WHITE);
  disc(2.15, -0.3, WHITE);
  // Drum in red and white squares.
  const chequer = drum(-3.7, 6, 1.9, 16);
  for (let r = 0; r < 3; r++) sides(chequer, (strip, l, i) => strip(0, l, 64.9 + r * 1.2, 66.1 + r * 1.2, 0, (i + r) % 2 ? RED : WHITE));
  s.cap(chequer, 68.5, PALE);
  // Two boxes that stick out askew.
  const askew = (u, v, turn, w, d, y0, y1, big) => {
    s.at(E + u * Math.cos(A) - v * Math.sin(A), N + u * Math.sin(A) + v * Math.cos(A), A + turn);
    const m = (y0 + y1) / 2, h = (y1 - y0) / 2 - 0.55, x = w / 2 - 0.5;
    if (big) {
      for (const [a, b] of [[0.06, h], [x, 0.06]]) s.quad([-a, -0.12, m - b], [a, -0.12, m - b], [a, -0.12, m + b], [-a, -0.12, m + b], WHITE);
      s.quad([-x, -0.08, m - h], [x, -0.08, m - h], [x, -0.08, m + h], [-x, -0.08, m + h], NAVY);
    }
    s.box(-w / 2, w / 2, 0, d, y0, y1, WHITE, PALE);
    s.at(E, N, A);
  };
  askew(4, 0.6, 0.16, 3.6, 6, 61.6, 65.6, true);
  askew(7.2, 3.4, -0.3, 2.4, 5, 57.6, 64.2, false);
  askew(7.4, 6, 0.35, 2.2, 5, 64.2, 67.6, false);

  // The lookout: two white shafts carrying two dark-glazed drums that run into each other.
  for (const [u, v, r, n, y] of [[-0.5, 4.6, 1.45, 20, 73.6], [3.6, 6, 1.95, 20, 72.8]]) {
    const p = drum(u, v, r, n);
    for (const h of [62, y - 1.2]) s.windows(p, h, h + 0.4, DARK, { step: 9, gap: 0, out: 0.04 });
    s.skin(p, () => TOP, p, () => y, WHITE);
  }
  for (const [u, v, r, y0, y1, neck] of [[-0.5, 4.6, 3.8, 73.4, 78.9, 1.5], [4.6, 6, 3.3, 72.6, 77.9, 2]]) {
    const p = drum(u, v, r, 8), q = drum(u, v, neck, 8), under = drum(u, v, r - 0.5, 8);
    sides(p, (strip, l) => {
      for (const t of [0, l / 2, l]) strip(t - 0.06, t + 0.06, y0 + 1, y1, 0.08, FRAME);
      for (const h of [y0 + 1, y0 + 2.2, y1 - 0.2]) strip(0, l, h, h + 0.12, 0.08, FRAME);
      for (const t of [0, l / 2]) strip(t, t + l / 2, y0 + 1, y1, 0, NAVY);
    });
    s.skin(q, () => y0 - 0.6, under, () => y0 + 0.2, PALE);
    s.skin(under, () => y0 + 0.2, p, () => y0 + 1, DARK);
    s.skin(p, () => y1, q, () => y1 + 1.8, PALE);
  }
  // On top: one round shaft with a slanting lid and a white block that hangs out over the drum.
  const lid = drum(-0.5, 4.6, 1.5), slant = (p) => 85.2 + (p[0] + 0.5) * -0.2;
  s.windows(lid, 83.2, 83.65, DARK, { step: 9, gap: 0, out: 0.04 });
  s.skin(lid, () => 80, lid, (i) => slant(lid[i]), WHITE);
  s.poly(lid.map((p) => [...p, slant(p)]), PALE);
  const side = [[1.2, 79.4], [5, 79.4], [5.6, 80], [7.2, 80.2], [7.4, 86], [5.6, 86], [3.6, 84.6], [1.2, 84.8]];
  s.poly(side.map(([u, y]) => [u, 3.9, y]), WHITE);

  side.forEach(([u, y], i) => { const [u1, y1] = side[(i + 1) % side.length]; s.quad([u, 8.4, y], [u1, 8.4, y1], [u1, 3.9, y1], [u, 3.9, y], i > 3 && i < 7 ? PALE : WHITE); });
  s.poly(side.map(([u, y]) => [u, 8.4, y]).reverse(), WHITE);
  s.quad([1.2, 3.85, 82.7], [7.3, 3.85, 82.7], [7.3, 3.85, 83.15], [1.2, 3.85, 83.15], DARK);
  s.quad([7.45, 3.9, 82.7], [7.45, 8.4, 82.7], [7.45, 8.4, 83.15], [7.45, 3.9, 83.15], DARK);

  // White lattice boom of the roof crane, and the small dome.
  s.box(-8, -7, 7.5, 8.5, 65, 71.9, WHITE, PALE);
  for (let u = -14.4, i = 0; u < 14.6; u += 1.45, i++) {
    const w = u + 1.45, [a, b] = i % 2 ? [71.4, 70.2] : [70.2, 71.4];
    s.beam([u, 7.6, a], [w, 7.6, b], 0.05, 0.05, WHITE, 4);
    s.beam([u, 8.4, a], [w, 8.4, b], 0.05, 0.05, WHITE, 4);
  }
  for (const v of [7.6, 8.4]) for (const y of [70.2, 71.4]) s.beam([-14.4, v, y], [14.6, v, y], 0.08, 0.08, WHITE, 4);
  s.beam([13.6, 8, 70.2], [13.6, 8, 69], 0.03, 0.03, DARK, 4);
  for (let r = 0; r < 4; r++) {
    const g = (j) => drum(-15.4, 8.4, 1.7 * Math.cos((j * Math.PI) / 8)), h = (j) => HIGH - 0.4 + 1.7 * Math.sin((j * Math.PI) / 8);
    s.skin(g(r), () => h(r), g(r + 1), () => h(r + 1), WHITE);
  }

  s.at(0, 0, 0);
  const posts = [[18.8, 684.5], [24.5, 689.5], [31.2, 695.6]];
  for (const [e, n] of posts) {
    s.beam([e, n, -1.5], [e, n, 7.1], 0.6, 0.6, WHITE, 14, true);
    s.beam([e, n, -1.5], [e, n, 0.35], 0.75, 0.72, GREY, 14, true);
  }
  return [...(office ? [office.ring] : []), ...(ground ? [offset(ground, 0.2)] : []), ...posts.map(([e, n]) => octagon(e, n, 0.75))];
}

/** The office at the foot of the tower: bands of beige concrete and ribbon windows, a glazed hall and a red top on its west end. */
function lowOffice(s, sides, ring, height, { STONE, FRAME, GREY }) {
  const FLOORS = 6, F = height / FLOORS, HALLWAY = glass(FOYER.hex, 1, 1); // lit in every pane
  // The hall: the long recessed wall on the town side.
  const hall = (i) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return a[1] < 592 && b[0] - a[0] > 20 && a[0] < -25; };
  sides(ring, (strip, l, i) => {
    const n = Math.max(1, Math.round(l / 1.6)), w = l / n;
    if (hall(i)) {
      // Two pairs of doors in the middle, in a heavy frame with steel handles.
      for (const x of [-2, 0, 2]) strip(l / 2 + x - 0.12, l / 2 + x + 0.12, 0, 2.5, 0.2, FRAME);
      for (const x of [-1, 1]) for (const h of [-0.12, 0.12]) strip(l / 2 + x + h - 0.02, l / 2 + x + h + 0.02, 0.8, 1.5, 0.22, GREY);
      for (const x of [-1, 1]) strip(l / 2 + x - 0.04, l / 2 + x + 0.04, 0, 2.5, 0.19, FRAME);
      strip(l / 2 - 2.12, l / 2 + 2.12, 2.4, 2.75, 0.2, RED);
      strip(l / 2 - 2, l / 2 + 2, 0, 0.12, 0.19, FRAME);
      for (let j = 0; j <= n; j++) strip(j * w - 0.05, j * w + 0.05, 0.3, height, 0.12, FRAME);
      for (let y = 0.3; y < height; y += F / 2) strip(0, l, y, y + 0.1, 0.12, FRAME);
      for (let f = 0; f < FLOORS; f++) for (let j = 0; j < n; j++) strip(j * w, (j + 1) * w, f * F, (f + 1) * F, 0, HALLWAY);
    } else for (let f = 0; f < FLOORS; f++) {
      const sill = f * F + (f ? 1.45 : 0.55), head = (f + 1) * F - 0.25;
      if (l > 1) for (let j = 0; j <= n; j++) strip(Math.max(0, j * w - 0.05), Math.min(l, j * w + 0.05), sill, head, 0.05, FRAME);
      for (let j = 0; j < n; j++) strip(j * w, (j + 1) * w, sill - 0.05, head + 0.05, 0, GLASS);
    }
  });
  const out = offset(ring, 0.1), wall = (y0, y1, k) => out.forEach((a, i) => {
    const b = out[(i + 1) % out.length];
    if (!hall(i)) s.quad([...a, y0], [...b, y0], [...b, y1], [...a, y1], k);
  });
  wall(-1.5, 0.55, GREY);
  for (let f = 1; f <= FLOORS; f++) wall(f * F - 0.25, f * F + (f < FLOORS ? 1.45 : 0.5), STONE);
  s.cap(ring, height, GREY);
  const top = clip(ring, ([e]) => -29 - e);
  s.prism(offset(top, 0.12), height + 0.1, height + 2.4, RED, GREY);
}

/**
 * Four-masted barque from 1906, now moored as a hotel. Published figures: 13.9 m beam, 97 m on deck, about 118 m with
 * the bowsprit, tallest mast 55.5 m above deck. Deckhouse layout, gangway and mooring gear are plausible, not surveyed.
 */
function viking(s) {
  const E = -86.5, N = 616, A = 221.9 * Math.PI / 180; // u points to the bow, +v to the quay
  s.at(E, N, A);
  // Colours, plating, decks and rig follow a summer photo from the marina. What it hides, such as the after end, is a guess.
  const HULL = '#eceeec', SEAM = '#c3c7c7', RED = '#964534', PRIMER = '#ad6a5a', DECK = ['#97836b', '#917d65', '#9c8870', '#94826e'], SPAR = '#cfae99', NAVY = '#2d3b4a', RAIL = '#7a5434', GREY = '#8a8f92', IRON = '#23282c';
  s.finish([HULL, SEAM, RED, PRIMER, NAVY, WHITE, GREY], 0.42); s.finish([SPAR, RAIL], 0.5); // paint and varnish
  const BEAM = 6.95, BOW = 49, STERN = -47.5, QUAY = 12.9;
  // Hull form: t runs from -1 (stern) to 1 (bow), y is height above the water. Fine waterline, fuller deck.
  const sheer = (t) => 5.7 + (t > 0 ? 2.5 : 1.7) * t * t;
  const hull = (t, y) => {
    const h = Math.max(0, Math.min(1, y / sheer(t))), a = Math.abs(t);
    const u = t > 0 ? t * (BOW - 5.5 * (1 - h)) : -t * (STERN + 6.5 * (1 - h) ** 1.5);
    const w = t > 0 ? 1 - a ** (2.3 + 1.6 * h) : (1 - a ** (2.2 + 3 * h)) ** (0.9 - 0.35 * h);
    return [u, BEAM * (0.93 + 0.07 * h) * Math.max(0, w) * (y < 0 ? 1 + y * 0.12 : 1)];
  };
  const T = Array.from({ length: 41 }, (_, i) => Math.sin(((i / 20 - 1) * Math.PI) / 2) * 0.6 + (i / 20 - 1) * 0.4);
  // Steel plating: every few levels a narrow seam that runs along with the rail.
  const strake = (f, up = 0) => (t) => 1.25 + (sheer(t) - 1.25) * f + up;
  const LEVELS = [() => -2, () => 1.25, ...[0.27, 0.5, 0.75].flatMap((f) => [strake(f), strake(f, 0.05)]), sheer];
  const PAINT = [RED, HULL, SEAM, HULL, SEAM, HULL, SEAM, HULL];
  // Raised decks above the rail of the well decks: forecastle, middle, poop. [from, to, height]
  const RAISED = [[20.5, BOW, 1.1], [-23, 5, 1.4], [STERN, -34, 1]];
  const atU = (u) => u / (u > 0 ? BOW : -STERN);
  for (const d of [-1, 1]) {
    const at = (t, y, out = 0) => { const [u, w] = hull(t, y); return [u, d * (w + out), y]; };
    s.grid(LEVELS.map((f) => T.map((t) => at(t, f(t)))), (r) => PAINT[r], d < 0);
    // Inside of the bulwark and its teak cap rail.
    s.grid([(t) => sheer(t) - 1.05, sheer].map((f) => T.map((t) => at(t, f(t), -0.12))), () => HULL, d > 0);
    s.grid([-0.2, 0.08].map((o) => T.map((t) => at(t, sheer(t) + 0.03, o))), () => SEAM, d > 0);
    for (const [a, b, up] of RAISED) {
      const n = Math.ceil((b - a) / 2), us = Array.from({ length: n + 1 }, (_, i) => atU(a + ((b - a) * i) / n));
      const top = (t) => sheer(t) + up;
      s.grid([sheer, (t) => top(t) - 0.12, top].map((f, k) => us.map((t) => at(t, f(t), k ? 0.02 : 0))), (q) => (q ? SEAM : HULL), d < 0);
      // Open railing round the raised deck.
      for (let i = 0; i < n; i++) {
        const p = (t, h) => at(t, top(t) + h, -0.12);
        for (const h of [0.35, 0.68, 1.02]) s.beam(p(us[i], h), p(us[i + 1], h), h > 1 ? 0.03 : 0.018, h > 1 ? 0.03 : 0.018, HULL, 3);
        s.beam(p(us[i], 0), p(us[i], 1.02), 0.028, 0.028, HULL, 3);
      }
    }
    // Patches of primer on the red, where the old paint was scraped off.
    for (const [u, y, n] of [[20, 0.72, 9], [10.5, 0.6, 5], [-8, 0.75, 6], [-21, 0.55, 5], [-33, 0.7, 3]]) for (let k = 0; k < n; k++) {
      // Each patch is a handful of overlapping dabs of uneven size.
      const r = (q) => Math.abs(Math.sin((u + k * 7.3 + q * 3.1) * 12.9898) * 43758.5453) % 1, cu = u + (r(1) - 0.5) * n * 0.42, cy = y + (r(2) - 0.5) * 0.42, w = 0.16 + r(3) * 0.4, h = 0.05 + r(4) * 0.1;
      s.poly(Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 * -d, z = 0.8 + 0.4 * r(5 + i); return at(atU(cu + Math.cos(a) * w * z), cy + Math.sin(a) * h * z, 0.012 + k * 0.001); }), PRIMER);
    }
    // Two rows of portholes, following the hull.
    for (const [y, step, from, to] of [[3.75, 2.6, -34, 36], [2.25, 5.2, -29, 28]]) for (let u = from; u <= to; u += step) {
      if (d > 0 && Math.abs(u - 3.2) < 1.4) continue; // the gangway door
      const t = u / (u > 0 ? BOW : -STERN), a = at(t - 0.004, y, 0.03), b = at(t + 0.004, y, 0.03), c = at(t, y + 0.3, 0.03), o = at(t, y, 0.03);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], lean = (c[1] - o[1]) / 0.3;
      for (const [r, k, lift] of [[0.22, SEAM, 0], [0.165, GLASS, 0.02]]) {
        const p = Array.from({ length: 8 }, (_, i) => {
          const q = ((i + 0.5) / 8) * Math.PI * 2 * d * -1, cx = Math.cos(q) * r, cy = Math.sin(q) * r;
          return [o[0] + x[0] * cx, o[1] + x[1] * cx + lean * cy + d * lift, y + cy];
        });
        s.poly(p, k);
      }
    }
  }
  // Decks: one metre below the rail in the wells, on top of the plating where the hull is raised.
  const raised = (u) => RAISED.find(([a, b]) => u >= a && u <= b);
  const deckAt = (u) => sheer(atU(u)) + (raised(u)?.[2] ?? -1);
  const deckStrip = (a, b, up) => {
    const n = Math.ceil((b - a) / 3), row = Array.from({ length: n + 1 }, (_, i) => { const t = atU(a + ((b - a) * i) / n), y = sheer(t), [u, w] = hull(t, y); return [u, w, y + up]; });
    // Planks from end to end, neighbours a shade apart, cut off at the side of the ship.
    const L = 0.33, m = Math.ceil(BEAM / L), on = ([u, w, y], v) => [u, Math.max(-w, Math.min(w, v)), y];
    for (let i = 0; i < n; i++) for (let k = -m; k < m; k++) {
      const [p, q] = [row[i], row[i + 1]], v = k * L;
      if (Math.max(p[1], q[1]) > (k < 0 ? -v - L : v)) s.quad(on(p, v), on(q, v), on(q, v + L), on(p, v + L), DECK[((k * k * 7 + k * 3) % 11) % 4]);
    }
    return row;
  };
  deckStrip(-34, -23, -1); deckStrip(5, 20.5, -1);
  for (const [a, b, up] of RAISED) {
    const row = deckStrip(a, b, up);
    // White bulkheads where the raised deck ends, each with a door, and a railing above.
    for (const [[u, w, y], open, q] of [[row[0], a > STERN, -1], [row.at(-1), b < BOW, 1]]) if (open) {
      const low = y - up - 1.05, face = (v0, v1, y0, y1, k, out) => { const c = [[u + q * out, v0, y0], [u + q * out, v1, y0], [u + q * out, v1, y1], [u + q * out, v0, y1]]; s.quad(...(q > 0 ? c : c.reverse()), k); };
      face(-w, w, low, y, HULL, 0);
      for (const v of [-3.4, 3.4]) { face(v - 0.45, v + 0.45, low + 0.15, y - 0.2, RAIL, 0.02); face(v - 0.17, v + 0.17, y - 0.85, y - 0.5, GLASS, 0.04); }
      for (const h of [0.35, 0.68, 1.02]) s.beam([u, -w, y + h], [u, w, y + h], 0.025, 0.025, HULL, 3);
      for (let v = -w; v <= w; v += w / 3) s.beam([u, v, y], [u, v, y + 1.02], 0.028, 0.028, HULL, 3);
    }
  }
  // Deckhouses and hatches.
  const house = (a, b, w, h, roof = GREY) => {
    const y = Math.min(deckAt(a), deckAt(b)) - 0.1, top = Math.max(deckAt(a), deckAt(b)) + h;
    s.box(a, b, -w, w, y, top, HULL);
    s.box(a - 0.35, b + 0.35, -w - 0.35, w + 0.35, top, top + 0.18, roof, '#b8a27c');
    const p = [[a, -w], [b, -w], [b, w], [a, w]];
    s.windows(p, top - 1.55, top - 0.65, '#b98a52', { step: 2, gap: 0.75, out: 0.04 });
    s.windows(p, top - 1.47, top - 0.73, GLASS, { step: 2, gap: 0.91, out: 0.07 });
    s.windows(p, y, y + 0.35, NAVY, { step: 90, gap: 0, out: 0.03 });
    return top + 0.18;
  };
  const roofs = [house(-41, -35.2, 2.6, 1.9), house(-22, -14, 3.4, 2.2), house(-6.5, 3.6, 3.5, 2.2), house(12.3, 19.7, 3.6, 2.4)];
  s.railing([[-41, -2.7], [-35.2, -2.7], [-35.2, 2.7], [-41, 2.7]], roofs[0], 0.95, HULL, 1.7);
  s.railing([[-6.5, -3.6], [3.6, -3.6], [3.6, 3.6], [-6.5, 3.6]], roofs[2], 0.95, HULL, 2);
  for (const [a, b] of [[-13.9, -11.4], [6.2, 8.7], [24.9, 27.5]]) {
    s.box(a, b, -1.9, 1.9, deckAt(a) - 0.1, deckAt(a) + 0.75, '#c9c3b4');
    s.box(a + 0.2, b - 0.2, -1.7, 1.7, deckAt(a) + 0.75, deckAt(a) + 0.85, '#6f7a63');
  }
  // Lifeboats in chocks beside the after houses.
  for (const u of [-18, 16]) for (const d of [-1, 1]) {
    const y = roofs[u < 0 ? 1 : 3] + 0.35, B = (x, w, h) => [u + x, d * 2.6 + w, y + h];
    const st = [[-3.4, 0.05, 1.05], [-2.2, 0.75, 0.85], [0, 1, 0.75], [2.2, 0.75, 0.85], [3.4, 0.05, 1.05]];
    for (const q of [-1, 1]) s.grid([st.map(([x]) => B(x * 0.8, 0, 0)), st.map(([x, w, h]) => B(x * 0.95, q * w * 0.8, h * 0.45)), st.map(([x, w, h]) => B(x, q * w, h))], () => WHITE, q < 0);
    for (let i = 0; i < 4; i++) s.quad(B(st[i][0], -st[i][1], st[i][2]), B(st[i + 1][0], -st[i + 1][1], st[i + 1][2]), B(st[i + 1][0], st[i + 1][1], st[i + 1][2]), B(st[i][0], st[i][1], st[i][2]), '#c97a45');
    for (const x of [-2, 2]) s.box(u + x - 0.1, u + x + 0.1, d * 2.6 - 0.6, d * 2.6 + 0.6, y - 0.35, y + 0.15, GREY);
  }
  // Domed companion hatch and ventilators on the forecastle.
  s.beam([24, 0, deckAt(24)], [24, 0, deckAt(24) + 1.1], 0.75, 0.75, HULL, 12, true);
  s.beam([24, 0, deckAt(24) + 1.1], [24, 0, deckAt(24) + 1.55], 0.85, 0.25, '#4f5a52', 12, true);
  for (const [u, v] of [[34, -1.6], [34, 1.6], [7.2, 3.4], [7.2, -3.4], [-27, 3], [-27, -3]]) {
    s.beam([u, v, deckAt(u)], [u, v, deckAt(u) + 1.5], 0.2, 0.2, HULL, 8);
    s.beam([u - 0.1, v, deckAt(u) + 1.45], [u + 0.45, v, deckAt(u) + 1.6], 0.26, 0.38, HULL, 8, true);
  }
  s.box(-44.4, -43.9, -0.55, 0.55, deckAt(-44), deckAt(-44) + 1.3, RAIL); // wheel box
  // Masts: three square-rigged, the aftmost (jigger) carries fore-and-aft sails.
  const masts = [[29, 60.5], [10, 60], [-10, 59], [-29, 49]];
  masts.forEach(([u, top], i) => {
    // Steel masts in one piece, tapering; a round top a quarter of the way up and crosstrees above the middle.
    const y0 = deckAt(u), up = (f) => y0 + (top - y0) * f, low = up(0.262), mid = up(0.571), thick = i < 3 ? 1 : 0.8;
    const R = (f) => (0.43 - 0.27 * f) * thick;
    s.beam([u, 0, y0 - 0.5], [u, 0, low], R(0), R(0.26), SPAR, 12);
    s.beam([u, 0, low], [u, 0, mid], R(0.26), R(0.57), SPAR, 10);
    s.beam([u, 0, mid], [u, 0, top], R(0.57), R(1), SPAR, 8, true);
    s.beam([u, 0, low - 0.1], [u, 0, low + 0.04], 1.65, 1.75, SPAR, 14, true);
    s.beam([u, 0, low + 0.04], [u, 0, low + 0.34], R(0.2) + 0.07, R(0.2) + 0.05, IRON, 10);
    s.beam([u, 0, mid - 0.3], [u, 0, mid + 0.4], R(0.5) + 0.12, R(0.5) + 0.06, IRON, 8);
    for (const d of [-1, 1]) s.beam([u, 0, mid], [u - 0.9, d * 2.3, mid + 0.1], 0.09, 0.05, SPAR, 5);
    if (i < 3) {
      // Course, double topsails, double topgallants, royal. No sails are bent on, so the upper yard of each pair rests low.
      for (const [f, half] of [[0.22, 13.6], [0.373, 12.9], [0.41, 12.3], [0.655, 10], [0.69, 9.3], [0.85, 7]]) {
        const y = up(f), x = u + R(f) + 0.3, r = 0.13 + half * 0.009;
        s.beam([u, 0, y], [x, 0, y], 0.16, 0.16, IRON, 5);
        for (const d of [-1, 1]) {
          s.beam([x, 0, y], [x, d * half * 0.45, y], r, r * 0.95, SPAR, 8);
          s.beam([x, d * half * 0.45, y], [x, d * half, y], r * 0.95, r * 0.55, SPAR, 8, true);
          if (f === 0.22 || f === 0.41 || f > 0.68) s.rope([x, d * half, y], [u + 0.3, 0, up(Math.min(0.98, f + 0.13))]);
          // Foot rope, slack between its stirrups.
          const foot = Array.from({ length: 7 }, (_, k) => [x - 0.12, d * half * (0.04 + 0.155 * k), y - (k % 6 ? (k % 2 ? 0.95 : 0.72) : 0.1)]);
          for (let k = 0; k < 6; k++) s.rope(foot[k], foot[k + 1]);
          // Brace, aft to the next mast.
          if (f !== 0.41) { const [n, h] = masts[i + 1]; s.rope([x, d * half * 0.97, y], [n + 0.4, d * 0.2, Math.min(h * 0.93, Math.max(low - 2, y - 5))]); }
        }
      }
    } else {
      s.beam([u - 0.3, 0, 11.2], [u - 16, 0, 12.6], 0.27, 0.17, SPAR, 6, true);
      s.beam([u - 0.2, 0, 27], [u - 11, 0, 34], 0.2, 0.12, SPAR, 6, true);
      s.rope([u - 11, 0, 34], [u, 0, top * 0.9]); s.rope([u - 11, 0, 34], [u - 16, 0, 12.6]); s.rope([u - 16, 0, 12.6], [u, 0, top * 0.85]);
    }
    // Shrouds with ratlines up to the lower top, then topmast shrouds and backstays.
    for (const d of [-1, 1]) {
      const foot = (k) => [u - k * 1.1, d * (hull(atU(u - k * 1.1), 5.7)[1] - 0.05), sheer(atU(u)) + Math.max(0, raised(u - k * 1.1)?.[2] ?? 0)], head = [u, d * 0.35, low];
      for (let k = 0; k < 5; k++) s.rope(foot(k), head);
      const on = (k, f) => foot(k).map((c, q) => c + (head[q] - c) * f);
      for (let f = 0.05; f < 0.93; f += 0.045) s.rope(on(0, f), on(4, f));
      for (const k of [0, 1.2, 2.4]) s.rope([u - k * 0.5, d * 1.65, low], [u + 0.4, d * 0.1, mid]);
      s.rope(foot(5.5), [u, 0, mid]); s.rope(foot(6.5), [u, 0, top * 0.96]);
    }
    const next = masts[i - 1];
    for (const [f, g] of [[0.4, 0.14], [0.7, 0.4], [0.96, 0.7]]) if (next) s.rope([u, 0, top * f], [next[0], 0, next[1] * g]);
  });
  // Signal flags from the bowsprit over the mast heads to the stern.
  const line = [[59, 0, 12.6], ...masts.map(([u, top]) => [u, 0, top - 0.4]), [-46.5, 0, 9.5]], FLAGS = ['#c8322c', '#e9b92c', '#2a4f9a', '#ece9e0', '#c8322c', '#23282c', '#ece9e0', '#e9b92c'];
  let count = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(6, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.5));
    const p = (f) => [a[0] + (b[0] - a[0]) * f, 0, a[2] + (b[2] - a[2]) * f - 4 * f * (1 - f) * (i && i < 4 ? 3.5 : 2)];
    for (let k = 0; k < n; k++) {
      const q = p(k / n), e = p((k + 1) / n), m = p((k + 0.62) / n), sway = 0.12 + 0.3 * ((k * 0.37) % 1), drop = 0.75; s.rope(q, e);
      if (k % 9 === 8) continue;
      // Hangs from the line and swings out a little; one quad for each side.
      const c = [q, m, [m[0] - 0.15, sway, m[2] - drop], [q[0] - 0.15, sway * 0.8, q[2] - drop]], colour = FLAGS[(count++ * 5) % 8];
      s.quad(...c, colour); s.quad(...c.map(([x, y, z]) => [x, y + 0.01, z]).reverse(), colour);
    }
  }
  // Bowsprit, headstays, dolphin striker.
  s.beam([44, 0, 8.3], [60, 0, 12.6], 0.42, 0.18, SPAR, 10, true);
  for (const [f, u] of [[0.4, 48], [0.55, 52], [0.7, 56], [0.96, 59.8]]) s.rope([29, 0, 60.5 * f], [u, 0, 7.6 + (u - 44) * 0.3125]);
  s.rope([59.8, 0, 12.5], [52, 0, 7.4]); s.rope([52, 0, 7.4], [46.2, 0, 4]); s.beam([52, 0, 10.1], [52, 0, 7.4], 0.08, 0.05, SPAR, 4);
  // Anchors hung at the forecastle rail, stock upright, their chains slack to the hawse pipes.
  for (const d of [-1, 1]) {
    const side = (u, y, out) => { const [x, w] = hull(atU(u), y); return [x, d * (w + out), y]; }, y = sheer(atU(33)) + 0.6;
    const p = side(33, y, 0.35), hawse = side(43, 5.4, 0.05);
    s.beam([p[0], p[1], y + 1.5], [p[0] - 0.15, p[1], y - 1.5], 0.06, 0.1, IRON, 6, true);
    s.beam([p[0] - 0.55, p[1], y - 1.05], [p[0] - 0.12, p[1], y - 1.5], 0.05, 0.09, IRON, 5, true); s.beam([p[0] + 0.3, p[1], y - 1.05], [p[0] - 0.12, p[1], y - 1.5], 0.05, 0.09, IRON, 5, true);
    s.beam([p[0], p[1] - d * 0.35, y + 0.15], [p[0], p[1], y + 0.1], 0.16, 0.16, IRON, 6, true);
    let last = [p[0], p[1], y - 0.1];
    for (let k = 1; k <= 8; k++) {
      const f = k / 8, u = 33 + 10 * f, z = y - 0.1 + (hawse[2] - y + 0.1) * f - 1.1 * 4 * f * (1 - f), q = side(u, z, 0.12);
      s.beam(last, q, 0.045, 0.045, IRON, 4); last = q;
    }
    s.poly(Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2 * -d; return side(43 + Math.cos(a) * 0.24, 5.4 + Math.sin(a) * 0.24, 0.04); }), IRON);
  }
  // Swedish flag at the stern (0.1 m thick so it reads from both sides).
  s.beam([-46.4, 0, 7], [-49, 0, 13], 0.09, 0.06, WHITE, 5);
  s.box(-53.4, -48.8, -0.04, 0.04, 9.9, 12.8, '#1f5fa8');
  s.box(-51.1, -50.4, -0.06, 0.06, 9.9, 12.8, '#f3c62f');
  s.box(-53.4, -48.8, -0.06, 0.06, 11, 11.65, '#f3c62f');
  // Quay side: bollards with sagging mooring lines, fenders, and a railed gangway to a door in the hull.
  for (const [u, to] of [[-43, -34], [-38, -44], [40, 26], [34, 21], [-14, -22], [14, 8]]) {
    s.beam([to, QUAY + 0.8, DROP - 0.3], [to, QUAY + 0.8, DROP + 0.55], 0.2, 0.2, '#23282c', 8, true);
    s.beam([to, QUAY + 0.8, DROP + 0.5], [to, QUAY + 0.8, DROP + 0.68], 0.3, 0.27, '#23282c', 8, true);
    const hole = sheer(atU(u)) - 0.3, a = [u, hull(atU(u), hole)[1] + 0.02, hole], b = [to, QUAY + 0.8, DROP + 0.45];
    s.poly(Array.from({ length: 8 }, (_, k) => { const q = (k / 8) * Math.PI * 2, [x, w] = hull(atU(u + Math.cos(q) * 0.24), hole + Math.sin(q) * 0.15); return [x, w + 0.02, hole + Math.sin(q) * 0.15]; }).reverse(), IRON);
    let prev = a;
    for (let i = 1; i <= 8; i++) { const f = i / 8, q = a.map((c, k) => c + (b[k] - c) * f); q[2] -= 1.1 * 4 * f * (1 - f) * (1 - f / 2); s.rope(prev, q); prev = q; }
  }
  for (const u of [-24, -12, 10, 22]) s.beam([u, 7.3, -0.1], [u, 7.3, 1.35], 0.38, 0.38, '#23282c', 8, true);
  const G = 3.2, HI = 2.35, LO = DROP + 0.2, V0 = 6.75, V1 = QUAY + 1;
  s.box(G - 0.75, G + 0.75, 6.4, 6.98, HI - 0.05, HI + 2.05, '#6d4a2f');
  // Lamps: over the gangway door, at the foot of the gangway and on every mast above the deck.
  s.box(G - 0.14, G + 0.14, 6.95, 7.2, HI + 2.2, HI + 2.4, LAMP); s.lamp(G, 7.25, HI + 2.25, 0, 1, true);
  s.beam([G + 1.15, V1 - 0.3, DROP], [G + 1.15, V1 - 0.3, DROP + 2.3], 0.05, 0.05, '#23282c', 6); s.box(G + 1.02, G + 1.28, V1 - 0.43, V1 - 0.17, DROP + 2.3, DROP + 2.6, LAMP, '#23282c'); s.lamp(G + 1.15, V1 - 0.3, DROP + 2.5, 0, 1);
  for (const [u] of masts) for (const d of [-1, 1]) { const y = deckAt(u) + 3.6; s.box(u - 0.12, u + 0.12, Math.min(d * 0.42, d * 0.62), Math.max(d * 0.42, d * 0.62), y, y + 0.22, LAMP); s.lamp(u, d * 0.66, y + 0.1, 0, d, true); }
  s.quad([G + 0.8, V0, HI], [G + 0.8, V1, LO], [G - 0.8, V1, LO], [G - 0.8, V0, HI], '#a58a64');
  s.quad([G - 0.8, V0, HI - 0.2], [G - 0.8, V1, LO - 0.2], [G + 0.8, V1, LO - 0.2], [G + 0.8, V0, HI - 0.2], GREY);
  for (const d of [-1, 1]) {
    const g = G + d * 0.8, y = (v) => HI + ((LO - HI) * (v - V0)) / (V1 - V0);
    s.beam([g, V0, HI - 0.05], [g, V1, LO - 0.05], 0.13, 0.13, GREY, 4);
    s.beam([g, V0, HI + 1], [g, V1, LO + 1], 0.04, 0.04, GREY, 4);
    s.beam([g, V0, HI + 0.5], [g, V1, LO + 0.5], 0.025, 0.025, GREY, 4);
    for (let v = V0; v <= V1 + 0.01; v += (V1 - V0) / 5) s.beam([g, v, y(v)], [g, v, y(v) + 1], 0.035, 0.035, GREY, 4);
  }
  const w = ([u, v]) => [E + u * Math.cos(A) - v * Math.sin(A), N + u * Math.sin(A) + v * Math.cos(A)];
  const deck = (d) => T.map((t) => { const [u, v] = hull(t, 3); return [u, d * v]; });
  return [[...deck(-1), ...deck(1).reverse()].map(w), [[G - 0.9, V0], [G + 0.9, V0], [G + 0.9, V1], [G - 0.9, V1]].map(w)];
}

/**
 * The "Fish Church", 1874: a market hall in buff brick under one steep roof of pale sheet metal, no tower, with seven
 * gables along each side. Shape and colours follow photographs taken after the restoration of 2024, scaled by the width
 * on the map. They show the west end and the canal side; the other two sides are assumed to look alike.
 */
function feskekorka(s, ring, ground) {
  const { E, N, A, L, W, EAVE, RIDGE, BAYS, GABLE } = FISH;
  s.at(E, N, A);
  const BRICK = '#bbae91', HOOD = '#a99b7c', METAL = '#adaeab', SEAM = '#bdbebb', JOINT = '#83868a', FRAME = '#42291b', PANEL = '#4d3122', IRON = '#2a2c2d', STONE = '#8b8474', PAVING = '#988978';
  s.photo([BRICK, HOOD], 'brick-yellow'); s.photo([STONE], 'granite-blocks'); s.photo([PAVING], 'setts'); s.finish([METAL, SEAM, JOINT], 0.5); s.finish([FRAME, PANEL, IRON], 0.55);
  const world = ([u, v]) => [E + u * Math.cos(A) - v * Math.sin(A), N + u * Math.sin(A) + v * Math.cos(A)];
  // Stone setts between the walls and the streets around, draped over the ground.
  const y = (u, v) => ground(...world([u, v])) + 0.07;
  const cu = [-22.6, -16, -8, 0, 8, 16, 21, 25.5], cv = [-9, -4.5, 0, 4.5, 9.6];
  for (let i = 0; i < cu.length - 1; i++) for (let j = 0; j < cv.length - 1; j++) {
    const [a, b, c, d] = [cu[i], cu[i + 1], cv[j], cv[j + 1]];
    s.quad([a, c, y(a, c)], [b, c, y(b, c)], [b, d, y(b, d)], [a, d, y(a, d)], PAVING);
  }
  s.box(-L - 0.08, L + 0.08, -W - 0.08, W + 0.08, -1.5, 0.3, STONE);

  const k = (RIDGE - EAVE) / W, roof = (v) => RIDGE - k * v; // height of the big roof at |v|
  /** Half the width of a pointed window at height h, as lancet() draws it: w at the spring, 0 at the top. */
  const PROFILE = [[1, 0], [0.93, 0.3], [0.74, 0.58], [0.42, 0.82], [0, 1]];
  const widthAt = (h, top, w) => {
    const f = (h - (top - 1.7 * w)) / (1.7 * w);
    if (f <= 0) return w;
    const i = PROFILE.findIndex((p) => p[1] >= f), [a, b] = [PROFILE[i - 1], PROFILE[i]];
    return w * (a[0] + ((b[0] - a[0]) * (f - a[1])) / (b[1] - a[1]));
  };
  /** A pointed window with small panes, on the wall P(x, height, out). `doors`: height up to which it is a doorway. */
  const pointed = (P, put, w, low, top, lights, doors) => {
    const bar = (x0, x1, a, b, c = FRAME, o = 0.13) => s.quad(P(x0, a, o), P(x1, a, o), P(x1, b, o), P(x0, b, o), c);
    const from = doors ? doors + 0.45 : low, n = lights * 3;
    for (let i = 1; i < n; i++) { const x = -w + (2 * w * i) / n, m = i % 3 ? 0.018 : 0.055; let h = top; while (widthAt(h, top, w) < Math.abs(x) + 0.05) h -= 0.05; bar(x - m, x + m, from, h); }
    for (let h = from + 0.52; h < top - 0.4; h += 0.52) { const x = widthAt(h, top, w); bar(-x, x, h - 0.018, h + 0.018); }
    // A beam over the doors; two pairs of glazed doors with a panel between them.
    if (doors) {
      bar(-w - 0.1, w + 0.1, doors, doors + 0.45, PANEL, 0.2);
      for (const q of [-1, 1]) for (const x of [0.42, 0.71, 1]) bar(q * x * w - 0.07, q * x * w + 0.07, low, doors, FRAME, 0.19);
      bar(-0.42 * w, 0.42 * w, low, doors, PANEL, 0.17);
      bar(-w, w, low, low + 0.62, PANEL, 0.16);
    }
    put(0, low, top, w, ONE_HALL, FRAME, 0);
    put(-0.05, low, top, w + 0.3, HOOD, HOOD, 0);
  };
  const round = (P, h, r) => {
    const disc = (R, o, c) => s.poly(Array.from({ length: 14 }, (_, i) => P(R * Math.cos((i / 7) * Math.PI), h + R * Math.sin((i / 7) * Math.PI), o)), c);
    disc(r, 0.09, ONE_HALL); disc(r + 0.07, 0.06, FRAME); disc(r + 0.16, 0.03, HOOD);
  };
  const finial = (u, v, h, tall) => {
    s.beam([u, v, h], [u, v, h + tall], 0.07, 0.02, METAL, 6);
    s.beam([u, v, h + tall * 0.22], [u, v, h + tall * 0.36], 0.13, 0.13, METAL, 6);
  };

  const bay = (2 * L) / BAYS, half = bay / 2, OUT = W + 0.45, foot = roof(OUT) + 0.05;
  const steep = (GABLE - foot) / half, meets = (x) => (RIDGE - GABLE + steep * x) / k; // where a small roof runs into the big one
  for (const d of [-1, 1]) {
    // The big roof, with standing seams down to the small roofs.
    s.quad([d * L, d * meets(0), GABLE], [-d * L, d * meets(0), GABLE], [-d * L, 0, RIDGE], [d * L, 0, RIDGE], METAL);
    for (let i = 0; i < 2 * BAYS; i++) { // and what of it reaches down between them
      const eave = -L + Math.ceil(i / 2) * bay, mid = -L + (Math.floor(i / 2) + 0.5) * bay;
      s.tri([eave, d * meets(half), roof(meets(half))], [eave, d * meets(0), GABLE], [mid, d * meets(0), GABLE], METAL, true);
    }
    for (let i = 1; i < 63; i++) {
      const u = -L + (i * 2 * L) / 63, x = Math.abs((((u + L) / bay) % 1) - 0.5) * bay, v = meets(x);
      for (const q of [-1, 1]) s.quad([u + q * 0.03, d * v, roof(v)], [u, d * v, roof(v) + 0.05], [u, 0, RIDGE + 0.05], [u + q * 0.03, 0, RIDGE], SEAM, true);
    }
    for (let i = 0; i < BAYS; i++) {
      const u = -L + (i + 0.5) * bay, P = (x, h, o) => [u - d * x, d * (W + 0.02 + o), h];
      const put = (o, a, b, w, c, f, n) => s.lancetV(u, d * (W + 0.02 + o), d, a, b, w, c, f, n);
      if (d < 0 && i > 1 && i < 5) pointed(P, put, 1.4, 0.3, 5.7, 3, 2.35); else pointed(P, put, 1.4, 1.35, 5.7, 3);
      round(P, 6.65, 0.24);
      for (const q of [-1, 1]) {
        const eave = u + q * half;
        s.quad([u, d * OUT, GABLE], [u, d * meets(0), GABLE], [eave, d * meets(half), foot], [eave, d * OUT, foot], METAL, true);
        // A course of bricks follows the slope under the edge of the roof.
        s.quad(...[P(q * half * 0.99, foot - 0.12, 0.05), P(0, GABLE - 0.16, 0.05), P(0, GABLE - 0.72, 0.05), P(q * half * 0.99, foot - 0.62, 0.05)], HOOD, true);
        s.beam([eave - q * 0.02, d * OUT, foot], [u, d * OUT, GABLE], 0.1, 0.1, SEAM, 4);
        for (let v = OUT - 0.65; v > meets(0) + 0.3; v -= 0.62) {
          const x = Math.min(half, (k * v - (RIDGE - GABLE)) / steep), h = GABLE - steep * x;
          for (const e of [-1, 1]) s.quad([u, d * (v + e * 0.03), GABLE], [u, d * v, GABLE + 0.04], [u + q * x, d * v, h + 0.05], [u + q * x, d * (v + e * 0.03), h], SEAM, true);
        }
      }
      finial(u, d * (OUT - 0.05), GABLE, 0.95);
      // In the valleys the wall reaches up to the big roof, which is higher here than at its edge.
      const top = roof(W) - 0.03, at = (GABLE - 0.12 - top) / steep;
      s.poly([P(-half, 0.3, 0), P(half, 0.3, 0), P(half, top, 0), P(at, top, 0), P(0, GABLE - 0.12, 0), P(-at, top, 0), P(-half, top, 0)], BRICK);
    }
    for (let i = 0; i <= BAYS; i++) { // rainwater from the valleys
      const u = Math.max(-L + 0.15, Math.min(L - 0.15, -L + i * bay));
      s.beam([u, d * (W + 0.14), foot - 0.1], [u, d * (W + 0.14), 0.1], 0.06, 0.06, JOINT, 6);
    }
    s.beam([d * L, 0, RIDGE + 0.03], [0, 0, RIDGE + 0.03], 0.1, 0.1, SEAM, 6);

    // End wall: brick, then sheet metal in diamonds with a zigzag edge under the ridge.
    const e = d * L, P = (x, h, o) => [e + d * o, d * x, h], SHEET = 9.9, wide = (h) => (RIDGE - h) / k;
    const teeth = 9, t = (2 * wide(SHEET)) / teeth;
    for (let i = 0; i < teeth; i++) { const x = -wide(SHEET) + (i + 0.5) * t; s.tri(P(x - t / 2, SHEET, 0.12), P(x, SHEET - 0.36, 0.12), P(x + t / 2, SHEET, 0.12), METAL); }
    const inner = wide(SHEET) - 0.75, peak = SHEET + inner * k;
    for (const q of [-1, 1]) {
      const line = (x0, h0, x1, h1, w = 0.022) => s.quad(P(x0 - w, h0, 0.13), P(x0 + w, h0, 0.13), P(x1 + w, h1, 0.13), P(x1 - w, h1, 0.13), JOINT, true);
      for (let i = 0; i < 7; i++) { // joints parallel to one slope, up to the other
        const x = -inner + (i * 2 * inner) / 7, up = (inner - x) / 2;
        line(q * x, SHEET, q * (x + up), SHEET + up * k, i ? 0.018 : 0.03);
      }
      line(q * (inner + 0.36), SHEET, 0, peak + 0.36 * k, 0.018);
      // Edge of the roof: a broad strip of metal that reaches below the eaves; bricks laid along the slope.
      const LOW = 9.1, R = (v, o, h) => [e + d * o, q * v, roof(v) + h];
      s.quad(R(LOW, -0.15, 0.09), R(0, -0.15, 0.09), R(0, 0.34, 0.09), R(LOW, 0.34, 0.09), SEAM, true);
      s.quad(R(LOW, -0.15, -0.16), R(0, -0.15, -0.16), R(0, 0.34, -0.16), R(LOW, 0.34, -0.16), JOINT, true);
      s.quad(R(LOW, 0.34, 0.09), R(0, 0.34, 0.09), R(0, 0.34, -0.16), R(LOW, 0.34, -0.16), SEAM, true);
      s.quad(R(LOW, 0.34, 0.09), R(LOW, -0.15, 0.09), R(LOW, -0.15, -0.16), R(LOW, 0.34, -0.16), SEAM, true);
      s.quad(R(W - 0.05, 0.06, -0.15), R(wide(SHEET), 0.06, -0.15), R(wide(SHEET), 0.06, -0.95), R(W - 0.05, 0.06, -0.95), HOOD, true);
      // Wrought-iron lanterns on either side of the doors.
      const at = q * 4.8;
      s.beam(P(at, 3.45, 0), P(at, 3.6, 0.42), 0.03, 0.03, IRON, 5);
      s.box(...(d > 0 ? [e + 0.3, e + 0.58] : [e - 0.58, e - 0.3]), d * at - 0.14, d * at + 0.14, 3.65, 4.1, LAMP);
      for (const a of [0.29, 0.59]) for (const b of [-0.15, 0.15]) s.beam([e + d * a, d * at + b, 3.62], [e + d * a, d * at + b, 4.12], 0.025, 0.025, IRON, 4);
      s.pyramid(e + d * 0.44, d * at, 0.2, 4.1, 4.42, IRON);
      s.lamp(e + d * 0.6, d * at, 3.9, d, 0);
    }
    finial(e + d * 0.2, 0, RIDGE, 1.35);
    pointed(P, (o, a, b, w, c, f, n) => s.lancetU(e + d * o, d, 0, a, b, w, c, f, n), 2.25, 0.08, 7.35, 3, 2.15);
    round(P, 8.75, 0.45);
    s.tri(P(-wide(SHEET), SHEET, 0.12), P(wide(SHEET), SHEET, 0.12), P(0, RIDGE, 0.12), METAL);
    if (d < 0) s.box(e - 0.05, e + 0.05, 5.55, 6.65, 0.1, 2.3, PANEL);
    s.poly([P(-W - 0.02, 0.3, 0), P(W + 0.02, 0.3, 0), P(W + 0.02, EAVE - 0.1, 0), P(0, RIDGE - 0.1, 0), P(-W - 0.02, EAVE - 0.1, 0)], BRICK);
  }
  return [[[-L - 0.1, -W - 0.15], [L + 0.1, -W - 0.15], [L + 0.1, W + 0.15], [-L - 0.1, W + 0.15]].map(world)];
}

/**
 * Eriksberg gantry crane, 1969: about 80 m high with some 73 m clearance (sources vary by a few metres) over the old
 * dry dock. The footprint gives the span and the girder's width. Leg shapes, trolley and bogies are interpreted, and
 * the name on the real girder is left out. Colour: strong red since the repainting of 2021 (docs/reference/shipyard-cranes.md).
 */
function crane(s, ring, ground) {
  if (!ring) return;
  const RED = '#c4392d', DEEP = '#982d25', STEEL = '#5a5f61', PALE = '#cfd2cf';
  s.finish([RED, DEEP, PALE], 0.68); s.finish([STEEL], 0.45, true);
  const A = 0.1045, E = -3440.45, N = -1091.8, UNDER = 73, TOP = 79.4, END = 54.4;
  s.at(E, N, A);
  const world = (u, v) => [E + u * Math.cos(A) - v * Math.sin(A), N + u * Math.sin(A) + v * Math.cos(A)];
  const h = (u, v) => ground(...world(u, v));
  const rect = (u, v, du, dv) => [[u - du, v - dv], [u + du, v - dv], [u + du, v + dv], [u - du, v + dv]];
  const solids = [];

  // Twin box girders with stiffener plates, tied together at both ends; the trolley runs on top of them.
  for (const d of [-1, 1]) {
    const box = rect(0, d * 3.05, END, 1.5);
    s.prism(box, UNDER, TOP, RED, DEEP, DEEP);
    s.windows(box, UNDER, UNDER + 0.3, DEEP, { step: 1e3, gap: 0, out: 0.12 });
    s.windows(box, TOP - 0.3, TOP, DEEP, { step: 1e3, gap: 0, out: 0.12 });
    s.windows(box, UNDER + 0.3, TOP - 0.3, DEEP, { step: 6, gap: 5.8, out: 0.05 });
    s.box(-END, END, d * 2.6 - 0.12, d * 2.6 + 0.12, TOP, TOP + 0.22, STEEL);
    s.railing(rect(0, d * 4.35, END - 0.1, 0.1), TOP, 1.1, DEEP, 3, true);
  }
  for (const u of [-END + 1.4, END - 1.4]) s.box(u - 1.4, u + 1.4, -1.55, 1.55, UNDER + 1, TOP - 0.6, RED, DEEP);

  // Legs: a stiff, broad pair in the west and a slender pair in the east, both spreading towards the rails.
  for (const [d, wide, spread] of [[-1, 1.55, 13], [1, 0.95, 11.5]]) {
    const foot = d * 53, head = d * (END - wide - 1);
    for (const q of [-1, 1]) {
      const at = (t, k) => rect(foot + (head - foot) * t, q * (spread + (3.05 - spread) * t), wide * k, wide * (0.85 + 0.25 * t));
      s.loft([[at(0, 0.75), 4.2], [at(0.5, 1), 4.2 + (UNDER - 4.2) / 2], [at(1, 1.35), UNDER]], RED, DEEP);
      // Weld lines.
      for (let t = 0.12; t < 0.99; t += 0.146) {
        const y = 4.2 + (UNDER - 4.2) * t, k = t < 0.5 ? 0.75 + 0.5 * t : 1 + 0.7 * (t - 0.5);
        s.skin(offset(at(t, k), 0.06), () => y, offset(at(t, k), 0.06), () => y + 0.25, DEEP);
      }
    }
    // Cross ties between the pair, the sill beam above the rail, and the bogies it stands on.
    for (const t of d < 0 ? [0.33, 0.68] : [0.5]) {
      const y = 4.2 + (UNDER - 4.2) * t, v = spread + (3.05 - spread) * t, u = foot + (head - foot) * t;
      s.box(u - wide * 0.6, u + wide * 0.6, -v, v, y - wide * 0.8, y + wide * 0.8, RED, DEEP);
    }
    s.box(foot - 0.95, foot + 0.95, -spread - 3, spread + 3, 2.5, 4.4, RED, DEEP);
    for (const q of [-1, 1]) for (const o of [-1.9, 1.9]) {
      const v = q * spread + o, y = h(foot, v);
      s.box(foot - 0.5, foot + 0.5, v - 1.55, v + 1.55, y + 0.65, y + 1.5, DEEP);
      s.pyramid(foot, v, 0.75, y + 1.4, 3.4, DEEP);
      for (const w of [-0.95, 0.95]) s.beam([foot - 0.22, v + w, y + 0.5], [foot + 0.22, v + w, y + 0.5], 0.45, 0.45, STEEL, 12, true);
    }
    for (const q of [-1, 1]) solids.push(rect(foot, q * spread, 1.1, 3.6).map(([u, v]) => world(u, v)));
    // The crane rail, flush with the quay so a bike can cross it.
    for (let v = -26; v < 26; v += 4) for (const w of [-0.05, 0.05]) {
      const a = h(foot, v) + 0.06, b = h(foot, v + 4) + 0.06;
      s.quad([foot + w * 6 - 0.12, v, a], [foot + w * 6 + 0.12, v, a], [foot + w * 6 + 0.12, v + 4, b], [foot + w * 6 - 0.12, v + 4, b], STEEL);
    }
  }
  // Caged ladder with rest platforms up the inside of a west leg.
  const rung = (t) => [-53 + (-51.85 + 53) * t + 1.9, -13 + 9.95 * t, 4.4 + (UNDER - 4.4) * t];
  for (const o of [-0.35, 0.35]) s.beam(rung(0).map((x, i) => x + (i === 1 ? o : 0)), rung(1).map((x, i) => x + (i === 1 ? o : 0)), 0.07, 0.07, PALE, 4);
  for (let i = 1; i < 8; i++) {
    const [u, v, y] = rung(i / 8), p = rect(u + 0.3, v, 1, 1.3);
    s.prism(p, y - 0.1, y, STEEL, STEEL, STEEL); s.railing(p, y, 1.1, PALE, 1.5);
  }
  // Trolley with its winch house, driver's cab below the girder, and an empty lifting beam.
  const T = 17;
  s.box(T - 5, T + 5, -4, 4, TOP + 0.3, TOP + 1.1, DEEP);
  s.box(T - 4, T + 2.5, -3.4, 3.4, TOP + 1.1, TOP + 3.9, PALE, '#a9adaa');
  s.windows(rect(T - 0.75, 0, 3.25, 3.4), TOP + 2.2, TOP + 3.2, GLASS, { step: 1.6, gap: 0.5 });
  s.box(T + 5.5, T + 8.1, -1.2, 1.2, UNDER - 2.8, UNDER + 0.4, PALE);
  s.windows(rect(T + 6.8, 0, 1.3, 1.2), UNDER - 1.9, UNDER - 0.6, GLASS, { step: 1.3, gap: 0.16 });
  for (const u of [T - 3, T + 3]) for (const v of [-0.6, 0.6]) s.rope([u, v, UNDER + 1], [u, v, 61]);
  s.box(T - 4.5, T + 4.5, -0.6, 0.6, 59.6, 61, DEEP);
  for (const u of [T - 3.6, T + 3.6]) s.beam([u, 0, 59.6], [u, 0, 58.2], 0.3, 0.12, STEEL, 6);
  return solids;
}

/**
 * Stenpiren travel centre (Sweco, 2016): large glazed walls below a roof that reaches out over the waiting areas, with
 * black diabase as accent. Outline and height are from the map data; details are interpreted.
 */
function terminal(s, ring) {
  if (!ring) return;
  const STONE = '#2b2e30', FRAME = '#4a5256', ROOF = '#8d9695', EDGE = '#e6e7e2', SOFFIT = '#c9a878', H = 6.3;
  s.finish([STONE], 0.3); s.finish([FRAME, EDGE, ROOF], 0.45); // polished diabase
  // The four main corners; the outline's small tabs along the south side are left out.
  const p = ccw([[-536.2, -113.3], [-576, -101.6], [-578.7, -111.6], [-555.2, -133.6]]), walls = offset(p, -1.4);
  s.prism(walls, -1.2, H, FRAME, ROOF);
  s.windows(walls, -1.2, 0.45, STONE, { step: 1e3, gap: 0, out: 0.24 });
  s.curtain(walls, 0.45, H, { step: 1.8, rows: [2.9], glass: FOYER, frame: FRAME });
  const eave = offset(p, 1.2);
  s.prism(eave, H, H + 0.75, EDGE, ROOF, SOFFIT);
  s.windows(eave, H + 0.75, H + 0.95, FRAME, { step: 1e3, gap: 0, out: 0.04 });
  // Lights in the soffit, roof lights and a plant room.
  const c = [-561, -114];
  for (let i = 0; i < 4; i++) {
    const a = eave[i], b = eave[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    s.along(a, b);
    for (let u = -l / 2 + 3; u <= l / 2 - 3; u += 3.6) s.quad([u - 0.7, 1.1, H - 0.02], [u - 0.7, 1.35, H - 0.02], [u + 0.7, 1.35, H - 0.02], [u + 0.7, 1.1, H - 0.02], LAMP);
    // Sliding doors in the middle of the three long sides.
    if (l < 14) continue;
    const w0 = walls[i], w1 = walls[(i + 1) % 4];
    s.along(w0, w1);
    s.box(-2.1, 2.1, -0.45, 0, 0, 2.95, STONE);
    for (const u of [-0.95, 0.95]) s.quad([u - 0.9, -0.47, 0.08], [u + 0.9, -0.47, 0.08], [u + 0.9, -0.47, 2.7], [u - 0.9, -0.47, 2.7], FOYER);
  }
  s.at(...c, -0.29);
  s.box(-3, 5, -2.5, 2.5, H + 0.7, H + 2.4, FRAME, ROOF);
  for (let y = H + 1; y < H + 2.3; y += 0.3) s.windows([[-3, -2.5], [5, -2.5], [5, 2.5], [-3, 2.5]], y, y + 0.1, ROOF, { step: 1e3, gap: 0.3 });
  for (const u of [-8, 10]) { s.box(u - 1.4, u + 1.4, -1, 1, H + 0.7, H + 1.05, EDGE); s.quad([u - 1.2, -0.8, H + 1.07], [u + 1.2, -0.8, H + 1.07], [u + 1.2, 0.8, H + 1.07], [u - 1.2, 0.8, H + 1.07], FOYER); }
  return [offset(walls, 0.25)];
}

/** Harbour shed: boarded walls, sliding doors along both sides, a window strip below the eaves. Only outline and height are real. */
function shed(s, ring, height, wall) {
  if (!ring) return;
  let k = 0, len = 0;
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > len) { len = l; k = i; } });
  const a = ring[k], b = ring[(k + 1) % ring.length], c = ring[(k + 2) % ring.length];
  const TRIM = '#e3ddcf', DOOR = '#3b4a4d', ROOF = '#54595a';
  s.at((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]));
  const L = len / 2, W = Math.hypot(c[0] - b[0], c[1] - b[1]) / 2, H = height - 1.9, plinth = '#8b8880';
  s.photo([wall], 'wood-panel'); s.photo([plinth], 'concrete');
  const p = [[-L, -W], [L, -W], [L, W], [-L, W]], dark = shade(wall, 0.86);
  s.windows(p, -1.2, 0.35, plinth, { step: 1e3, gap: 0, out: 0.1 });
  s.windows(p, 0.35, H, dark, { step: 0.5, gap: 0.42, out: 0.03 });
  s.prism(p, -1.2, H, wall, ROOF);
  // Low gable roof with an overhang; the gable triangles are boarded too.
  const o = 0.7, y0 = H - 0.12, y1 = height;
  for (const d of [-1, 1]) {
    const f = [[-L - o, d * (W + o), y0], [L + o, d * (W + o), y0], [L + o, 0, y1], [-L - o, 0, y1]], g = f.map(([u, v, y]) => [u, v, y + 0.18]);
    s.quad(...(d < 0 ? g : [...g].reverse()), ROOF);
    s.quad(...(d < 0 ? [...f].reverse() : f), TRIM);
    s.quad(...(d < 0 ? [f[0], f[1], g[1], g[0]] : [f[1], f[0], g[0], g[1]]), TRIM);
    for (const e of [-1, 1]) {
      const x = e * (L + o), q = [[x, d * (W + o), y0], [x, 0, y1], [x, 0, y1 + 0.18], [x, d * (W + o), y0 + 0.18]];
      s.quad(...(d * e > 0 ? q : q.reverse()), TRIM);
    }
    // Standing seams.
    for (let u = -L; u <= L; u += 1.6) s.quad([u - 0.04, d * (W + o), y0 + 0.22], [u + 0.04, d * (W + o), y0 + 0.22], [u + 0.04, 0, y1 + 0.22], [u - 0.04, 0, y1 + 0.22], '#6a7070', true);
  }
  for (const e of [-1, 1]) { const t = [[e * L, -W, H - 0.02], [e * L, W, H - 0.02], [e * L, 0, y1]]; s.tri(...(e > 0 ? t : t.reverse()), wall); }
  // Sliding doors on rails with a lamp above, windows in between.
  for (const d of [-1, 1]) {
    const P = (u, y, out) => [d * -u, d * (W + out), y], face = (u0, u1, y, z, out, k) => s.quad(P(u0, y, out), P(u1, y, out), P(u1, z, out), P(u0, z, out), k);
    const n = 4;
    for (let i = 0; i < n; i++) {
      const u = -L + ((i + 0.5) * 2 * L) / n;
      face(u - 1.7, u + 1.7, 0, 3.3, 0.08, TRIM); face(u - 1.55, u - 0.03, 0.05, 3.15, 0.11, DOOR); face(u + 0.03, u + 1.55, 0.05, 3.15, 0.11, DOOR);
      for (const x of [-0.8, 0.8]) face(u + x - 0.5, u + x + 0.5, 1.7, 2.7, 0.14, HALL);
      face(u - 2.2, u + 3.6, 3.38, 3.5, 0.16, '#33393b');
      face(u - 0.25, u + 0.25, 3.7, 3.85, 0.2, LAMP); s.lamp(d * -u, d * (W + 0.35), 3.75, 0, d);
      for (const x of [-3.4, 3.4]) { face(u + x - 0.75, u + x + 0.75, 1.1, 2.5, 0.07, TRIM); face(u + x - 0.63, u + x + 0.63, 1.22, 2.38, 0.1, GLASS); }
    }
  }
}

/** Open shelter: a roof on posts with a glass screen and benches along one side, so the platform stays rideable. Returns the screen's outline. */
function shelter(s, screens, ring, height, ground) {
  const STEEL = '#3f484c', TOP = '#8d9695';
  s.finish([STEEL, TOP], 0.45);
  let len = 0, a = null, b = null;
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > len) { len = l; a = p; b = q; } });
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = ring.reduce((o, p) => [o[0] + p[0] / ring.length, o[1] + p[1] / ring.length], [0, 0]);
  const width = Math.max(...ring.map(([e, n]) => Math.abs((n - c[1]) * Math.cos(t) - (e - c[0]) * Math.sin(t)))) + 0.35;
  const world = (u, v) => [c[0] + u * Math.cos(t) - v * Math.sin(t), c[1] + u * Math.sin(t) + v * Math.cos(t)];
  const L = len / 2, y = Math.min(...ring.map((p) => ground(...p))), h = y + Math.min(height, 3.4);
  s.at(...c, t); screens.at(...c, t);
  s.box(-L, L, -width, width, h - 0.22, h, STEEL, TOP);
  s.box(-L + 0.4, L - 0.4, -0.15, 0.15, h - 0.3, h - 0.21, LAMP);
  const n = Math.max(1, Math.round((2 * L - 1) / 2.6)), w = (2 * L - 1) / n, V = width - 0.2;
  for (let i = 0; i <= n; i++) {
    const u = -L + 0.5 + i * w;
    s.beam([u, V, y - 0.6], [u, V, h - 0.2], 0.07, 0.07, STEEL, 6);
    s.beam([u, -width + 0.12, h - 0.26], [u, V, h - 0.26], 0.05, 0.05, STEEL, 4);
    if (i === n) break;
    screens.quad([u + 0.1, V, y + 0.25], [u + w - 0.1, V, y + 0.25], [u + w - 0.1, V, h - 0.5], [u + 0.1, V, h - 0.5], WHITE);
    for (const q of [y + 0.25, h - 0.5]) s.beam([u, V, q], [u + w, V, q], 0.035, 0.035, STEEL, 4);
    if (i % 2) continue;
    s.box(u + 0.3, u + w - 0.3, V - 0.5, V - 0.12, y + 0.42, y + 0.5, '#8a5f3c');
    for (const o of [0.5, w - 0.5]) s.box(u + o - 0.04, u + o + 0.04, V - 0.44, V - 0.18, y - 0.3, y + 0.42, STEEL);
  }
  return [[-L + 0.4, V - 0.5], [L - 0.4, V - 0.5], [L - 0.4, V + 0.1], [-L + 0.4, V + 0.1]].map((p) => world(...p));
}

/**
 * The ship "Eira" at Skeppsbron. Only its name and outline (38 x 7 m) are known from the map data, so this is a plain
 * old passenger boat of that size, not a portrait.
 */
function eira(s) {
  s.at(-612.2, -202.6, 0.853); // u points north-east to the bow, -v to the quay
  const HULL = '#26384a', WHITE_ = '#efece3', WOOD = '#8a5f3c', DECK = '#a58a63', L = 18.6, B = 3.35;
  s.finish([HULL, WHITE_], 0.35); s.finish([WOOD], 0.45);
  const sheer = (t) => 1.75 + (t > 0 ? 1.15 : 0.5) * t * t;
  const hull = (t, y) => {
    const h = Math.max(0, Math.min(1, y / sheer(t))), a = Math.abs(t);
    return [t * (L - (t > 0 ? 1.8 : 1.2) * (1 - h)), B * (0.9 + 0.1 * h) * Math.max(0, t > 0 ? 1 - a ** (2 + 1.2 * h) : (1 - a ** (2.6 + 2 * h)) ** 0.8)];
  };
  const T = Array.from({ length: 25 }, (_, i) => Math.sin(((i / 12 - 1) * Math.PI) / 2));
  const LEVELS = [() => -1.4, () => 0.25, (t) => sheer(t) * 0.6, (t) => sheer(t) - 0.35, sheer, (t) => sheer(t) + 0.12];
  const PAINT = ['#703832', HULL, HULL, WHITE_, WOOD];
  for (const d of [-1, 1]) s.grid(LEVELS.map((f) => T.map((t) => { const [u, w] = hull(t, f(t)); return [u, d * w, f(t)]; })), (r) => PAINT[r], d < 0);
  for (let i = 0; i < T.length - 1; i++) {
    const [a, wa] = hull(T[i], 9), [b, wb] = hull(T[i + 1], 9), ya = sheer(T[i]) - 0.05, yb = sheer(T[i + 1]) - 0.05;
    s.quad([a, -wa, ya], [b, -wb, yb], [b, wb, yb], [a, wa, ya], DECK);
  }
  // Long saloon, upper deck with railing and wheelhouse, funnel and mast.
  const cabin = [[-12, -2.4], [8, -2.4], [9.2, 0], [8, 2.4], [-12, 2.4]];
  s.prism(cabin, 1.6, 4.1, WHITE_, DECK);
  s.windows(cabin, 2.5, 3.6, WOOD, { step: 1.7, gap: 0.4, out: 0.04 });
  s.windows(cabin, 2.6, 3.5, HALL, { step: 1.7, gap: 0.6, out: 0.07 });
  s.prism(offset(cabin, 0.45), 4.1, 4.25, WHITE_, DECK, WHITE_);
  s.railing(offset(cabin, 0.35), 4.25, 1, WHITE_, 1.6);
  const wheel = [[3.6, -1.5], [6.2, -1.5], [6.8, 0], [6.2, 1.5], [3.6, 1.5]];
  s.prism(wheel, 4.2, 6.5, WOOD, WHITE_);
  s.windows(wheel, 5.2, 6.2, HALL, { step: 1, gap: 0.2, out: 0.05 });
  s.prism(offset(wheel, 0.3), 6.5, 6.65, WHITE_, WHITE_, WHITE_);
  s.beam([-0.5, 0, 4.2], [-0.8, 0, 7.6], 0.62, 0.58, '#c9a13b', 14, true);
  s.beam([-0.8, 0, 7.6], [-0.86, 0, 8.3], 0.6, 0.58, '#22282c', 14, true);
  s.beam([10.8, 0, 1.8], [10.5, 0, 11], 0.13, 0.06, WOOD, 8, true);
  s.rope([10.5, 0, 10.6], [L - 0.3, 0, 3]); s.rope([10.5, 0, 10.6], [6, 0, 6.6]);
  for (const d of [-1, 1]) for (let u = -10; u <= 6; u += 4) s.rope([u, d * 3.2, 1.8], [u, d * 2.8, 4.1]);
  // Gangway, fenders and mooring lines to bollards on the quay.
  const Q = DROP + 0.12, rise = 1.85 - Q;
  s.quad([-2, -6.2, Q], [-0.7, -6.2, Q], [-0.7, -3, 1.85], [-2, -3, 1.85], WOOD, true);
  for (const u of [-2, -0.7]) { s.beam([u, -6.2, Q + 1], [u, -3, 2.85], 0.03, 0.03, WHITE_, 4); for (const t of [0, 0.5, 1]) s.beam([u, -6.2 + 3.2 * t, Q + rise * t], [u, -6.2 + 3.2 * t, Q + 1 + rise * t], 0.03, 0.03, WHITE_, 4); }
  for (const u of [-9, -4, 3, 8]) s.beam([u, -3.45, 0.2], [u, -3.45, 1.3], 0.2, 0.2, '#1d1f20', 8, true);
  for (const [u, q] of [[13, 16], [-14, -17]]) { s.beam([q, -5, DROP - 0.3], [q, -5, DROP + 0.55], 0.2, 0.24, '#2b2e30', 8, true); s.rope([u, -2, sheer(u / L)], [q, -5, DROP + 0.45]); }
}

// ---------------------------------------------------------------- geometry kit

function toPoints(flat) {
  const out = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i] / 10, flat[i + 1] / 10]);
  return out;
}
function area(p) {
  let a = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1];
  return a / 2;
}
const ccw = (p) => (area(p) < 0 ? p.slice().reverse() : p);

/** Hex colour made darker (f < 1). */
const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
/** Rectangle with cut corners. */
const chamfer = (u0, u1, v0, v1, c) => [[u0, v0 + c], [u0 + c, v0], [u1 - c, v0], [u1, v0 + c], [u1, v1 - c], [u1 - c, v1], [u0 + c, v1], [u0, v1 - c]];
const octagon = (x, y, r) => Array.from({ length: 8 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4)]);

/** Counter-clockwise ring pushed outwards by d, with mitred corners. */
function offset(p, d) {
  const normal = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; };
  return p.map((q, i) => {
    const a = normal(p[(i + p.length - 1) % p.length], q), b = normal(q, p[(i + 1) % p.length]);
    const k = d / Math.max(1 + a[0] * b[0] + a[1] * b[1], 0.5);
    return [q[0] + (a[0] + b[0]) * k, q[1] + (a[1] + b[1]) * k];
  });
}

/** Clip a polygon to the half-plane where fn(point) >= 0 (fn linear). */
function clip(p, fn) {
  const out = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], da = fn(a), db = fn(b);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
  }
  return out;
}

/** Collects coloured triangles, flat-shaded unless given normals. Points are [u, v, y]; faces wind counter-clockwise seen from outside. */
function sculptor(THREE) {
  const ropes = [], cache = new Map(), finishes = new Map();
  let pos = new Float32Array(9 * 512), nor = new Float32Array(9 * 512), col = new Float32Array(9 * 512), gla = new Float32Array(6 * 512), corners = 0;
  let oe = 0, on = 0, cos = 1, sin = 0;
  const grown = (a) => { const b = new Float32Array(a.length * 4); b.set(a); return b; };
  const put = (arr, [u, v, y]) => arr.push(oe + u * cos - v * sin, y, -(on + u * sin + v * cos));
  const color = (c) => { let k = cache.get(c); if (!k) cache.set(c, (k = new THREE.Color(c.hex ?? c))); return k; };
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const face = (a, b, c) => cross(minus(b, a), minus(c, a));
  let panes = 0;

  const lamps = [], painted = { pos: [], uv: [] }, s = {
    ropes,
    painted,
    /** Convex polygon that shows a piece of the painted sheet in landmarks/graffiti.js. */
    art(p, uvs) { for (let i = 1; i < p.length - 1; i++) for (const k of [0, i, i + 1]) { put(painted.pos, p[k]); painted.uv.push(...uvs[k]); } },
    lamps,
    /** A lamp that shines after dark like the street lamps: a halo, light near the rider and, unless `high`, a pool on the ground. Faces (du, dv). */
    lamp(u, v, y, du, dv, high = false) { lamps.push({ at: [oe + u * cos - v * sin, y, -(on + u * sin + v * cos)], turn: Math.atan2(du * cos - dv * sin, -(du * sin + dv * cos)), high }); },
    offset,
    /** These colours are paint (or enamel, varnish) of the given roughness, or bare metal, instead of matte. */
    finish(colors, roughness, bare = false) { for (const c of colors) finishes.set(c, -roughness - (bare ? 1 : 0)); },
    /** These colours are a photographed material from PHOTOS. Only for flat faces: on smooth round ones the picture would slide. */
    photo(colors, name, roughness = 0.9) { for (const c of colors) finishes.set(c, -3 - PHOTOS.indexOf(name) - roughness); },
    get empty() { return !corners; },
    /** Frame on a wall from a to b of a counter-clockwise ring: origin at its middle, u along it, v into the building. */
    along(a, b) { s.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])); },
    at(e, n, angle) { oe = e; on = n; cos = Math.cos(angle); sin = Math.sin(angle); },
    /** `n`: optional normals [na, nb, nc] for smooth shading. */
    tri(a, b, c, k, both, n) {
      const q = color(k), glazed = !!k.g;
      let g = 0, lit = 0; // plain numbers, no small arrays: this runs for every triangle of every model
      // Glass varies a little from pane to pane, as real glazing does.
      if (glazed) g = k.g * (0.8 + 0.2 * Math.abs(Math.sin(panes * 12.9898))); else g = finishes.get(k) ?? 0;
      if (k.glow != null) lit = k.glow; // `glow`: the same steady light on every face
      else if (k.lit > 1) lit = k.lit;
      else if (glazed) { const chance = Math.abs(Math.sin(panes * 78.233) * 43758.5453) % 1; if (chance < k.lit) lit = 0.45 + 0.55 * (chance / k.lit); }
      let x = 0, y = 0, z = 0;
      if (!n) {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        x = uy * vz - uz * vy; y = uz * vx - ux * vz; z = ux * vy - uy * vx;
        const l = Math.sqrt(x * x + y * y + z * z) || 1;
        x /= l; y /= l; z /= l;
      }
      if (corners * 3 === pos.length) { pos = grown(pos); nor = grown(nor); col = grown(col); gla = grown(gla); }
      for (let i = 0; i < 3; i++, corners++) {
        const p = i ? (i === 1 ? b : c) : a, at = corners * 3;
        if (n) { x = n[i][0]; y = n[i][1]; z = n[i][2]; }
        pos[at] = oe + p[0] * cos - p[1] * sin; pos[at + 1] = p[2]; pos[at + 2] = -(on + p[0] * sin + p[1] * cos);
        nor[at] = x * cos - y * sin; nor[at + 1] = z; nor[at + 2] = -(x * sin + y * cos);
        col[at] = q.r; col[at + 1] = q.g; col[at + 2] = q.b;
        gla[corners * 2] = g; gla[corners * 2 + 1] = lit;
      }
      if (both) s.tri(a, c, b, k);
    },
    quad(a, b, c, d, k, both) { if (k.g) panes++; s.tri(a, b, c, k, both); s.tri(a, c, d, k, both); },
    /** Smooth surface through rows of points; `paint(row, column)` colours each cell. Faces -v when +u runs right and rows go up. */
    grid(rows, paint, flip) {
      const R = rows.length, C = rows[0].length, sum = rows.map((r) => r.map(() => [0, 0, 0]));
      const cells = [];
      for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) {
        for (const t of [[[r, c], [r, c + 1], [r + 1, c + 1]], [[r, c], [r + 1, c + 1], [r + 1, c]]]) {
          if (!flip) t.reverse();
          const p = t.map(([i, j]) => rows[i][j]), n = face(...p);
          if (Math.hypot(...n) < 1e-9) continue;
          for (const [i, j] of t) for (let q = 0; q < 3; q++) sum[i][j][q] += n[q];
          cells.push([p, t, paint(r, c)]);
        }
      }
      for (const [p, t, k] of cells) s.tri(...p, k, false, t.map(([i, j]) => unit(sum[i][j])));
    },
    /** Posts and two rails along a closed ring standing at height y. */
    railing(ring, y, h, k, step = 2, open = false, filter = null) {
      for (let i = 0; i < ring.length - (open ? 1 : 0); i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step));
        if (filter && !filter(a, b)) continue;
        for (const f of [0.5, 1]) s.beam([...a, y + h * f], [...b, y + h * f], 0.03, 0.03, k, 4);
        for (let j = 0; j < n; j++) { const p = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]; s.beam([...p, y], [...p, y + h], 0.03, 0.03, k, 4); }
      }
    },
    /** Convex polygon fan. */
    poly(p, k) { for (let i = 1; i < p.length - 1; i++) s.tri(p[0], p[i], p[i + 1], k); },
    /** Cap over a simple (possibly concave) ring: level at y, or tilted when y is a function of the point. */
    cap(ring, y, k, down) {
      const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
      for (const [a, b, c] of tris) {
        const up = area([ring[a], ring[b], ring[c]]) > 0;
        const P = (i) => [...ring[i], typeof y === 'function' ? y(ring[i]) : y];
        if (up !== !!down) s.tri(P(a), P(b), P(c), k); else s.tri(P(a), P(c), P(b), k);
      }
    },
    /** Walls between two rings of equal length; heights are functions of vertex index. */
    skin(r0, y0, r1, y1, k) {
      for (let i = 0, n = r0.length; i < n; i++) {
        const j = (i + 1) % n;
        s.quad([...r0[i], y0(i)], [...r0[j], y0(j)], [...r1[j], y1(j)], [...r1[i], y1(i)], k);
      }
    },
    prism(ring, y0, y1, wall, top, bottom) {
      s.skin(ring, () => y0, ring, () => y1, wall);
      s.cap(ring, y1, top);
      if (bottom) s.cap(ring, y0, bottom, true);
    },
    /** Stack of [ring, y] levels closed by a cap. */
    loft(levels, k, top) {
      for (let i = 1; i < levels.length; i++) s.skin(levels[i - 1][0], () => levels[i - 1][1], levels[i][0], () => levels[i][1], k);
      s.cap(...levels[levels.length - 1], top);
    },
    box(u0, u1, v0, v1, y0, y1, wall, top = wall) { s.prism([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y0, y1, wall, top, wall); },
    pyramid(u, v, r, y0, y1, k) {
      const p = [[u - r, v - r], [u + r, v - r], [u + r, v + r], [u - r, v + r]];
      for (let i = 0; i < 4; i++) s.tri([...p[i], y0], [...p[(i + 1) % 4], y0], [u, v, y1], k);
      s.cap(p, y0, k, true);
    },
    /** Panels standing just proud of a ring's walls: about `step` wide with `gap` between them. */
    windows(ring, y0, y1, k, { step = 3, gap = 0.5, out = 0.1, inset = 0, filter = null } = {}) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < Math.max(0.4, gap + 0.3) || (filter && !filter(a, b))) continue;
        const w = l - 2 * inset, n = Math.max(1, Math.round(w / step)), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l;
        const P = (t, y) => [a[0] + du * t + dv * out, a[1] + dv * t - du * out, y];
        for (let j = 0; j < n; j++) {
          const t0 = inset + (j * w) / n + gap / 2, t1 = inset + ((j + 1) * w) / n - gap / 2;
          s.quad(P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1), k);
        }
      }
    },
    /**
     * Curtain wall: panes in a frame of projecting fins (every `step`) and transoms at the heights `rows`.
     * `bands` lists the rows, counted from the bottom, that are solid (floor slabs).
     */
    curtain(ring, y0, y1, { step = 2, rows = [], glass: k, frame, bands = [], filter = null, depth = 0.22 }) {
      const ys = [y0, ...rows, y1];
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (l < 0.4 || (filter && !filter(a, b))) continue;
        const n = Math.max(1, Math.round(l / step)), du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l;
        const P = (t, y, o) => [a[0] + du * t + dv * o, a[1] + dv * t - du * o, y], m = 0.05;
        for (let r = 0; r < ys.length - 1; r++) {
          if (bands.includes(r)) s.quad(P(0, ys[r], 0.12), P(l, ys[r], 0.12), P(l, ys[r + 1], 0.12), P(0, ys[r + 1], 0.12), frame);
          else for (let j = 0; j < n; j++) s.quad(P((j * l) / n, ys[r], 0.05), P(((j + 1) * l) / n, ys[r], 0.05), P(((j + 1) * l) / n, ys[r + 1], 0.05), P((j * l) / n, ys[r + 1], 0.05), k);
        }
        for (const y of ys) s.quad(P(0, y - m, 0.14), P(l, y - m, 0.14), P(l, y + m, 0.14), P(0, y + m, 0.14), frame);
        for (let j = 0; j <= n; j++) {
          const t = (j * l) / n;
          s.quad(P(t - m, y0, depth), P(t + m, y0, depth), P(t + m, y1, depth), P(t - m, y1, depth), frame);
          s.quad(P(t - m, y0, 0), P(t - m, y0, depth), P(t - m, y1, depth), P(t - m, y1, 0), frame);
          s.quad(P(t + m, y0, depth), P(t + m, y0, 0), P(t + m, y1, 0), P(t + m, y1, depth), frame);
        }
      }
    },
    /** Tapered n-sided bar between two points; `round` shades it as a cylinder. */
    beam(a, b, ra, rb, k, n = 6, round = false) {
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = 1 / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1);
      dx *= l; dy *= l; dz *= l;
      let x0 = -dy, x1 = dx, x2 = 0; // two directions across the bar: x, and y = d x x
      if (Math.abs(dz) > 0.9) { x0 = 0; x1 = -dz; x2 = dy; }
      l = 1 / (Math.sqrt(x0 * x0 + x1 * x1 + x2 * x2) || 1);
      x0 *= l; x1 *= l; x2 *= l;
      const y0 = dy * x2 - dz * x1, y1 = dz * x0 - dx * x2, y2 = dx * x1 - dy * x0;
      const p = [], q = [], out = [];
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) / n) * Math.PI * 2, c = Math.cos(t), e = Math.sin(t);
        p.push([a[0] + x0 * (c * ra) + y0 * (e * ra), a[1] + x1 * (c * ra) + y1 * (e * ra), a[2] + x2 * (c * ra) + y2 * (e * ra)]);
        q.push([b[0] + x0 * (c * rb) + y0 * (e * rb), b[1] + x1 * (c * rb) + y1 * (e * rb), b[2] + x2 * (c * rb) + y2 * (e * rb)]);
        if (round) out.push(unit(minus(p[i], a)));
      }
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        s.tri(p[i], p[j], q[j], k, false, round && [out[i], out[j], out[j]]);
        s.tri(p[i], q[j], q[i], k, false, round && [out[i], out[j], out[i]]);
      }
      s.poly(q, k); s.poly(p.reverse(), k);
    },
    rope(a, b) { put(ropes, a); put(ropes, b); },
    /** Pointed Gothic window on a wall facing ±u at u = e (d = ±1), centred on v. */
    lancetU(e, d, v, y0, y1, w, k, frame, bars) { lancet((x, y, o) => [e + d * o, v + d * x, y], y0, y1, w, k, frame, bars); },
    /** The same on a wall facing ±v. */
    lancetV(u, v, d, y0, y1, w, k, frame, bars) { lancet((x, y, o) => [u - d * x, v + d * o, y], y0, y1, w, k, frame, bars); },
    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, corners * 3), 3));
      g.setAttribute('color', new THREE.BufferAttribute(col.slice(0, corners * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, corners * 3), 3));
      g.setAttribute('glass', new THREE.BufferAttribute(gla.slice(0, corners * 2), 2));
      g.computeBoundingSphere();
      return g;
    },
  };
  /** `bars`: number of lights, split by mullions with a transom at the spring of the arch. */
  function lancet(P, y0, y1, w, k, frame, bars = 0) {
    const spring = () => Math.max(y0, y1 - w * 1.7), arch = (g) => y1 + g * 1.5;
    const shape = (g, o) => {
      const a = w + g, s0 = spring(), t = arch(g), side = [[1, 0], [0.93, 0.3], [0.74, 0.58], [0.42, 0.82]];
      const p = side.map(([x, f]) => [a * x, s0 + (t - s0) * f]);
      return [[-a, y0 - g], [a, y0 - g], ...p, [0, t], ...p.map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => P(x, y, o));
    };
    // Front to back: the graphics card then skips what is hidden.
    if (bars) lights(P, y0, y1, w, frame, bars, spring(), arch(0));
    if (k.g) panes++;
    s.poly(shape(0, 0.1), k);
    s.poly(shape(0.2, 0.07), frame);
  }
  function lights(P, y0, y1, w, frame, bars, s0, t) {
    const bar = (x0, x1, a, b, o = 0.15) => s.quad(P(x0, a, o), P(x1, a, o), P(x1, b, o), P(x0, b, o), frame), m = 0.055;
    for (let i = 1; i < bars; i++) { const x = -w + (2 * w * i) / bars; bar(x - m, x + m, y0, s0 + (t - s0) * (1 - Math.abs(x / w)) * 0.92); }
    bar(-w, w, s0 - m, s0 + m);
    if (s0 - y0 > 2.4) bar(-w, w, (y0 + s0) / 2 - m, (y0 + s0) / 2 + m);
  }
  return s;
}
