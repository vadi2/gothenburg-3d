// The rapids in Liseberg: brown water that falls 2 m and breaks white between low walls of concrete, rafts on it, and the turquoise bay at its end. Its course and its fall: bridges/rapids-plan.js.
// The walls, the water, the rafts (black tyre, yellow rim, nine high seats) and the boulders are off visitors' photos of 2004 to 2024 (only looked at): docs/reference/liseberg-south.md.
import { PAINTED, alongRapids, isRapids, levelAt, stations, whiteAt } from '../bridges/rapids-plan.js';
import { flatToXZArray, hash01, triangulateRings } from '../core/geo.js';
import { createSites, paint } from '../core/landmark-kit.js';
import { parkOpen } from './landmarks-city/wheel-people.js';
import { GREEN, OLIVE } from './water.js';

const CALM = 1.3, WILD = 0.8; // m: the longest edge in the water, and where it breaks
const THICK = 0.3, OVER = 0.45, OVER_BAY = 0.28, FOOT = 1; // m: the walls, how far they rise above the water, and reach below it
const ROCKS = 70, RAFTS = 14, TUNNEL = 26; // m a raft is out of sight, under the station's roof
const INSIDE = 1.6; // m past the opening: there a raft is behind its dark
const SLOW = 1.7, WHITE = 1.5; // m/s: a raft, and how much faster where it is all white
const RUNNING = [0, OLIVE, 0], BAY = [0, GREEN, 0]; // the vertex colours of water.js
const FOAM_SPEED = 2.4, SEEN = 500; // m/s; m from which nobody sees the rafts move

export default {
  name: 'rapids',
  order: 46, // with the park's rides
  async init(ctx) {
    const { water } = await ctx.load('water'), course = water.find((w) => isRapids(w) && w.r), middle = water.find((w) => isRapids(w) && w.l);
    if (!course || !middle || !ctx.water) return;
    const line = alongRapids(middle), where = stations(line, course.r.map(flatToXZArray));
    const surface = waterMesh(ctx, course, where);
    ctx.scene.add(surface.mesh, surface.foam, ...walls(ctx, course, line, where));
    const { kit, mat, group } = await createSites(ctx, 'rapids');
    const p = kit.parts();
    for (const [end, way] of [[line[0], 1], [line.at(-1), -1]]) opening(p, end, way);
    const doors = new ctx.THREE.Mesh(p.merge(), mat);
    doors.name = 'rapids-openings'; doors.castShadow = doors.receiveShadow = true;
    group.add(doors, rafts(ctx, kit, mat, line));
  },
};

/** The water, cut fine enough to fall and to stand in waves, and the foam on it. */
function waterMesh(ctx, course, where) {
  const { THREE } = ctx, todo = triangulateRings(course.r, 0), pos = [], kinds = [], along = [];
  const corner = new Map(), at = (x, z) => { // [height, m along, how white, m from the middle]
    const key = `${Math.round(x * 100)},${Math.round(z * 100)}`;
    if (!corner.has(key)) {
      const { s, off } = where(x, z), white = whiteAt(s);
      // Waves that stand where they are, as behind a sill; lower towards the walls.
      const wave = white * 0.13 * (Math.sin(s * 2.1 + Math.sin(off * 1.7)) + 0.5 * Math.sin(s * 3.7 + off * 2.2)) * Math.max(0.3, 1 - Math.abs(off) / 4);
      corner.set(key, [levelAt(s) + wave, s, white, off]);
    }
    return corner.get(key);
  };
  while (todo.length) {
    const t = todo.splice(-9), p = [0, 3, 6].map((i) => { const [y, s, white, off] = at(t[i], t[i + 2]); return { x: t[i], y, z: t[i + 2], s, white, off }; });
    if (Math.abs((p[1].x - p[0].x) * (p[2].z - p[0].z) - (p[1].z - p[0].z) * (p[2].x - p[0].x)) < 1e-3) continue; // no area: three corners along a straight wall
    // Each side against the longest allowed there. Only its own two ends decide, so the triangle beyond it is cut at the same place.
    const sides = p.map((a, i) => { const b = p[(i + 1) % 3]; return Math.hypot(a.x - b.x, a.z - b.z) / (Math.max(a.white, b.white) > 0.4 ? WILD : CALM); }), long = Math.max(...sides);
    if (long > 1) {
      const i = sides.indexOf(long), [a, b, c] = [p[i], p[(i + 1) % 3], p[(i + 2) % 3]], m = [(a.x + b.x) / 2, 0, (a.z + b.z) / 2];
      todo.push(a.x, 0, a.z, ...m, c.x, 0, c.z, ...m, b.x, 0, b.z, c.x, 0, c.z);
      continue;
    }
    const bay = p[0].s + p[1].s + p[2].s > PAINTED * 3;
    for (const v of p) { pos.push(v.x, v.y, v.z); kinds.push(...(bay ? BAY : RUNNING)); along.push(v.s, v.off, v.white); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(kinds, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(along, 3));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, ctx.water.material), foam = new THREE.Mesh(g, foamMaterial(ctx));
  mesh.name = 'rapids-water'; foam.name = 'rapids-foam';
  mesh.receiveShadow = foam.receiveShadow = true;
  foam.renderOrder = 3; // after the lawns, which are drawn without depth
  return { mesh, foam };
}

/** Foam that runs with the water: torn sheets where it breaks, thin streaks after that, and a line along the walls. */
function foamMaterial(ctx) {
  const { THREE } = ctx, mat = new THREE.MeshLambertMaterial({ name: 'rapids foam', color: '#e9ebe4', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const time = { value: 0 };
  ctx.onUpdate((dt) => { time.value = (time.value + dt) % 3600; });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uRun = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 along; varying vec3 vAlong;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = along;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uRun; varying vec3 vAlong;
      float spot(vec2 p) { return fract(sin(dot(mod(p, 289.0), vec2(12.9898, 78.233))) * 43758.5453); }
      float cloud(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3.0 - 2.0 * f); return mix(mix(spot(i), spot(i + vec2(1.0, 0.0)), f.x), mix(spot(i + vec2(0.0, 1.0)), spot(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `
      float run = vAlong.x - uRun * ${FOAM_SPEED.toFixed(1)}, fine = 1.0 - smoothstep(0.15, 0.6, fwidth(vAlong.x)); // far away its grain is averaged
      float torn = 0.36 * cloud(vec2(run * 1.1, vAlong.y * 2.1)) + 0.28 * cloud(vec2(run * 2.9 + 7.0, vAlong.y * 4.7)) + 0.2 * cloud(vec2(run * 7.1, vAlong.y * 9.3 + 3.0)) + 0.16 * cloud(vec2(run * 19.0 + 5.0, vAlong.y * 23.0));
      float edge = mix(0.74, 0.36, vAlong.z);
      diffuseColor.a *= 0.92 * mix(0.05 + 0.75 * vAlong.z * vAlong.z, smoothstep(edge - 0.05, edge + 0.13, torn), fine);
      diffuseColor.rgb *= 0.72 + 0.5 * mix(0.5, cloud(vec2(run * 9.0, vAlong.y * 11.0)), fine); // thick and thin`);
  };
  return mat;
}

/** Walls along every shore, but for the two ends under the station's roof, and boulders on the banks behind them. */
function walls(ctx, course, line, where) {
  const { THREE } = ctx, pos = [], col = [], c = new THREE.Color(), stones = [], ends = [line[0], line.at(-1)];
  const quad = (a, b, d, e, colour) => { for (const v of [a, b, d, a, d, e]) { pos.push(...v); col.push(...colour); } };
  const shade = (hex, k) => c.set(hex).multiplyScalar(k).toArray();
  course.r.forEach((flat, island) => {
    const p = flatToXZArray(flat), n = p.length / 2;
    let area = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) area += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1];
    const out = (area > 0) === (island === 0) ? 1 : -1; // away from the water
    const way = (i) => { const a = ((i % n) + n) % n, b = (a + 1) % n, l = Math.hypot(p[b * 2] - p[a * 2], p[b * 2 + 1] - p[a * 2 + 1]) || 1; return [(p[b * 2 + 1] - p[a * 2 + 1]) / l * out, -(p[b * 2] - p[a * 2]) / l * out]; };
    const post = (i) => { // the wall's section at corner i
      const [x, z] = [p[i * 2], p[i * 2 + 1]], [a, b] = [way(i - 1), way(i)], l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, nx = (a[0] + b[0]) / l, nz = (a[1] + b[1]) / l, wide = THICK / Math.max(0.5, nx * b[0] + nz * b[1]);
      const { s } = where(x, z), y = levelAt(s), far = [x + nx * wide, z + nz * wide], ground = Math.max(ctx.heightAt(x, z), ctx.heightAt(...far)), low = Math.min(ctx.heightAt(...far), y);
      return { x, z, far, nx, nz, s, y, top: Math.max(y + (s > PAINTED ? OVER_BAY : OVER), ground + 0.1), foot: low - FOOT, ground };
    };
    for (let i = 0; i < n; i++) {
      const a = post(i), b = post((i + 1) % n), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      if (ends.some((e) => Math.hypot(e.x - mx, e.z - mz) < 2.6 && Math.abs((b.x - a.x) * e.dx + (b.z - a.z) * e.dz) < 0.6 * Math.hypot(b.x - a.x, b.z - a.z))) continue; // open: it goes on inside
      const inner = (q, y) => [q.x, y, q.z], outer = (q, y) => [q.far[0], y, q.far[1]], dry = shade('#a59d8c', 0.93 + 0.14 * hash01(i * 7 + island)), wet = shade('#4d4a3a', 1), WET = 0.22;
      const face = (f, g, h, k, colour) => (out > 0 === (island === 0) ? quad(f, g, h, k, colour) : quad(k, h, g, f, colour));
      face(inner(a, a.y + WET), inner(b, b.y + WET), inner(b, b.top), inner(a, a.top), dry);
      face(inner(a, a.foot), inner(b, b.foot), inner(b, b.y + WET), inner(a, a.y + WET), wet);
      face(inner(a, a.top), inner(b, b.top), outer(b, b.top), outer(a, a.top), shade('#b3ab9a', 1));
      face(outer(a, a.top), outer(b, b.top), outer(b, b.foot), outer(a, a.foot), dry);
      const l = Math.hypot(b.x - a.x, b.z - a.z);
      for (let d = 0; d < l; d += 0.8) stones.push([i, d / l, a, b, l]);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const wall = new THREE.Mesh(g, ctx.materials.cover(new THREE.MeshLambertMaterial({ name: 'rapids walls', vertexColors: true, side: THREE.DoubleSide }), 'concrete'));
  wall.name = 'rapids-walls'; wall.castShadow = wall.receiveShadow = true;

  // Boulders lie in groups, not in a row.
  const rock = new THREE.IcosahedronGeometry(1, 1), v = rock.attributes.position;
  for (let i = 0; i < v.count; i++) { const k = 0.8 + 0.4 * hash01(Math.round((v.getX(i) * 7 + v.getY(i) * 13 + v.getZ(i) * 29) * 100)); v.setXYZ(i, v.getX(i) * k, v.getY(i) * k, v.getZ(i) * k); }
  rock.computeVertexNormals();
  const heaps = stones.filter(([, t, a, b], i) => hash01(i * 3 + 5) < 0.75 && Math.sin((a.x + (b.x - a.x) * t) * 0.31) * Math.sin((a.z + (b.z - a.z) * t) * 0.27) > 0.45);
  const picked = heaps.filter((_, i) => Math.floor(i * ROCKS / heaps.length) !== Math.floor((i - 1) * ROCKS / heaps.length)).slice(0, ROCKS);
  const rocks = new THREE.InstancedMesh(rock, ctx.materials.cover(new THREE.MeshLambertMaterial({ name: 'rapids boulders' }), 'granite-slabs'), picked.length), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), size = new THREE.Vector3(), place = new THREE.Vector3();
  picked.forEach(([, t, a, b], i) => {
    const r = 0.25 + 0.5 * hash01(i * 11 + 1) ** 2, off = THICK + r * 0.8 + 0.5 * hash01(i * 13 + 2), x = a.x + (b.x - a.x) * t + a.nx * off, z = a.z + (b.z - a.z) * t + a.nz * off;
    m.compose(place.set(x, ctx.heightAt(x, z) + r * 0.2, z), turn.setFromEuler(new THREE.Euler(hash01(i) * 6, hash01(i + 90) * 6, 0)), size.set(r * 1.2, r * 0.8, r));
    rocks.setMatrixAt(i, m);
    rocks.setColorAt(i, c.set('#9a9689').multiplyScalar(0.75 + 0.5 * hash01(i * 17 + 3)));
  });
  rocks.name = 'rapids-boulders'; rocks.castShadow = rocks.receiveShadow = true;
  rocks.computeBoundingSphere();
  return [wall, rocks];
}

const flat = (hex) => paint(hex, 0), TYRE = flat('#1d1f21'), SEAT = flat('#24272a'), YELLOW = flat('#e9b411'), RAIL = flat('#8f9698'), FLOOR = flat('#4a4d4e');
const DARK = flat('#0d0e0e'), TIMBER = paint('#6d5a44', 'wood'), OPEN = 1.95, HIGH = 2.05; // m: half the width of an opening, its height above the water
const SKIN = ['#efc8ad', '#d5a27c', '#a8744f'].map(flat), HAIR = ['#33241b', '#6d4a2f', '#b58d57', '#191615'].map(flat), COATS = ['#2f5f8f', '#b9423a', '#dcd8cf', '#3d5240', '#c33f6b', '#574e62', '#d9a441'].map(flat);

/** A round raft, 2.9 m across: a ribbed tyre, a yellow rim, and nine who sit with their backs to the water. y = 0 is its surface. */
function buildRaft(p) {
  for (const [y, r] of [[0.02, 1.36], [0.2, 1.45], [0.38, 1.38]]) p.cyl(r, r, 0.17, 24, TYRE, 0, y, 0);
  p.cyl(1.3, 1.22, 0.16, 18, YELLOW, 0, 0.56, 0); p.cyl(1.02, 1.02, 0.04, 18, FLOOR, 0, 0.66, 0);
  p.cyl(0.32, 0.32, 0.5, 9, SEAT, 0, 0.92, 0); // the wheel in the middle that they hold on to
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 2 * Math.PI, u = [Math.cos(a), Math.sin(a)], w = [-u[1], u[0]], at = (r, s, y) => [u[0] * r + w[0] * s, y, u[1] * r + w[1] * s];
    p.limb(at(1.15, 0, 0.62), at(1.22, 0, 1.38), 0.27, 0.2, SEAT, 6);
    p.limb(at(1.28, 0, 0.6), at(1.31, 0, 0.8), 0.15, 0.12, YELLOW, 5);
    for (const s of [-0.15, 0.15]) p.limb(at(1.2, s, 1.3), at(1.12, s * 0.8, 1.52), 0.025, 0.025, RAIL, 4);
    p.limb(at(1.12, -0.12, 1.52), at(1.12, 0.12, 1.52), 0.025, 0.025, RAIL, 4);
    if (i % 9 === 4 || i % 9 === 7) continue; // an empty seat
    p.limb(at(0.86, 0, 0.72), at(0.92, 0, 1.2), 0.16, 0.18, COATS[(i * 5) % 7], 6);
    p.ball(0.115, SKIN[i % 3], ...at(0.86, 0, 1.44)); p.ball(0.12, HAIR[(i * 3) % 4], ...at(0.89, 0, 1.48));
    for (const s of [-1, 1]) p.limb(at(0.86, s * 0.17, 1.1), at(0.4, s * 0.1, 1.1), 0.05, 0.04, COATS[(i * 5) % 7], 4);
  }
}

/** Where the course goes under the station's roof: a dark hole in a frame of timber, way (1 or -1) downstream from its face to the open. */
function opening(p, { x, z, s, dx, dz }, way) {
  const y = levelAt(s), at = (across, up, out) => [x - dz * across + dx * way * out, y + up, z + dx * across + dz * way * out], [a, b, c, d] = [at(-OPEN, -FOOT, 0.12), at(OPEN, -FOOT, 0.12), at(OPEN, HIGH, 0.12), at(-OPEN, HIGH, 0.12)];
  p.tris([...a, ...b, ...c, ...a, ...c, ...d], DARK); p.tris([...a, ...c, ...b, ...a, ...d, ...c], DARK);
  for (const side of [-1, 1]) p.limb(at(side * OPEN, -FOOT, 0.2), at(side * OPEN, HIGH + 0.15, 0.2), 0.17, 0.17, TIMBER, 4);
  p.limb(at(-OPEN - 0.35, HIGH + 0.1, 0.24), at(OPEN + 0.35, HIGH + 0.1, 0.24), 0.2, 0.2, TIMBER, 4);
}

/** The rafts go down one behind the other, faster where it is white, and turn as they go. While the park is closed none leaves the station; those on their way go home. */
function rafts(ctx, kit, mat, line) {
  const { THREE } = ctx, p = kit.parts();
  buildRaft(p);
  const mesh = new THREE.InstancedMesh(p.merge(), mat, RAFTS), m = new THREE.Matrix4(), tilt = new THREE.Euler(), turn = new THREE.Quaternion(), place = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  mesh.name = 'rapids-rafts'; mesh.castShadow = mesh.receiveShadow = true;
  // Seconds from the station to each point of the course: so all keep their distance in time, whatever the water does. Then TUNNEL m under the roof.
  const way = line.map((q) => ({ ...q, y: levelAt(q.s), rough: whiteAt(q.s), t: INSIDE / SLOW }));
  for (let k = 1; k < way.length; k++) way[k].t = way[k - 1].t + (way[k].s - way[k - 1].s) / (SLOW + WHITE * (way[k].rough + way[k - 1].rough) / 2);
  const last = way.at(-1).t, round = last + TUNNEL / SLOW, open = () => !ctx.sky || parkOpen(ctx.sky);
  const at = Float64Array.from({ length: RAFTS }, (_, i) => ((i + 0.3 * hash01(i * 7 + 2)) / RAFTS) * round), out = new Array(RAFTS); // s since each left; is it on its way, or did it stay in?
  let time = 0, away = true;
  const put = (i) => {
    const s = at[i], beyond = s < way[0].t ? (s - way[0].t) * SLOW : Math.max(0, s - last) * SLOW;
    if (!out[i] || beyond > INSIDE) { mesh.setMatrixAt(i, m.makeScale(0, 0, 0)); return; }
    let k = 0, up = way.length - 1; // the point before it
    while (up - k > 1) { const half = (k + up) >> 1; if (way[half].t <= s) k = half; else up = half; }
    const a = way[k], b = way[k + 1], t = Math.max(0, Math.min(1, (s - a.t) / (b.t - a.t))), mix = (key) => a[key] + (b[key] - a[key]) * t, rough = mix('rough'), q = i * 2.4;
    tilt.set(rough * 0.09 * Math.sin(time * 2.7 + q), q + mix('s') * 0.045 + 0.35 * Math.sin(mix('s') * 0.11 + q), rough * 0.09 * Math.cos(time * 2.2 + q));
    m.compose(place.set(mix('x') + a.dx * beyond, mix('y') - 0.04 + rough * 0.07 * Math.sin(time * 3.1 + q), mix('z') + a.dz * beyond), turn.setFromEuler(tilt), one);
    mesh.setMatrixAt(i, m);
  };
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(1730, 1, 1435), 75); // all of the course: they move
  const step = (dt) => {
    if (ctx.camera.position.distanceTo(mesh.boundingSphere.center) > SEEN) { away = true; return; }
    if (away) out.fill(open()); // nobody saw what became of them
    away = false;
    time += dt;
    for (let i = 0; i < RAFTS; i++) {
      at[i] += dt;
      if (at[i] > round) { at[i] %= round; out[i] = open(); }
      put(i);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  out.fill(open());
  for (let i = 0; i < RAFTS; i++) put(i);
  ctx.onUpdate(step);
  return mesh;
}
