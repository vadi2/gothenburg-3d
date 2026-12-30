// The platforms of the railway stations (T24): Göteborgs centralstation and Sävenäs. pipeline/train_platforms.py takes them from OpenStreetMap, both sides of an island in one.
// How they look is off photographs of 2024 and the city's aerial photo of 2025 (only looked at): concrete faces, an edge of pale slabs, asphalt between them with a pale line to feel with a stick,
// and at the Central Station roofs on one row of oxblood red steel posts down the middle, whose arms bend outwards, with strip lights under them. All heights are guesses.
import { Grid } from '../core/spatial.js';
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { createSites } from '../core/landmark-kit.js';

const TOP = 0.76, DEEP = 0.4;          // m: above the ground, 0.5 over the rails; how far the faces go down into the ballast
const RAMP = 10, FOOT = 0.14;          // m of its end over which a platform comes down, to that much above the ground
const BANDS = [0, 1, 1.45, 1.85];      // m from the edge: slabs, asphalt, the line to feel, asphalt to the middle
const LINE = 2.5;                      // m from the edge to the middle: where a platform is narrower, or soon will be, it has no line to feel
const WALL = 0.22, OVER = 0.35;        // m: how thick the edge is for a bike; who is no lower than this under the top rides off it
const EVERY = 9.5, ARMS = 2.75, UNDER = 3.95, RISE = 0.42, THICK = 0.16, EAVE = 0.2; // m between posts; above the platform: where arms begin, the roof's lower edge, how much higher its middle is; how far it reaches over the edge
const HALL_UNDER = 4.7;                // m over the ground, the roof of the concourse
const TUBE = 1.5, TUBES = 3.2;         // m: a strip light, and from one to the next
const INSIDE = 40;                      // m that a track may go on into the station house
const STOP_NEAR = 16;                  // m from the head of a platform to the end of its tracks
const SIGN = [0.85, 2.7, 0.42];         // m: half as wide as the board with the numbers of the tracks, how high over the platform it hangs, how high it is
const WAIT = 12;                       // sections with people of their own
const LOOKS = { edge: '#a9a59b', asphalt: '#5b5a58', line: '#96938a', face: '#8d8a82', red: '#5f2d27', board: '#b9b5a8', girder: '#532823', yellow: '#c99a1c', dark: '#26282a', bench: '#6d6a64' };
const FELT = ['#5b5956', '#6d625c', '#565a54']; // tracks 7 to 16, 5 and 6, 1 to 4

export default {
  name: 'train-platforms',
  order: 9.4, // after the landmarks, whose walls are there by now; before canopies.js, which would put these roofs on posts at their edges
  async init(ctx) {
    const [data, { segments }, { buildings }] = await Promise.all([ctx.load('train-platforms'), ctx.load('roads'), ctx.load('buildings')]);
    const { replace, group } = await createSites(ctx, 'train-platforms');
    for (const [x, z] of data.roofs) replace(x, z, { solid: false, reach: 400 });
    const islands = data.platforms.map((p) => island(ctx, p)), at = new Grid(10);
    for (const { rows } of islands) for (let i = 1; i < rows.length; i++) {
      const quad = [rows[i - 1], rows[i]], b = ringBounds(ringOf(quad));
      at.insert(quad, b.minx, b.minz, b.maxx, b.maxz);
    }
    /** Height of the platform at x, z above the ground there, or above the bridge if y is that of someone on one; 0 beside it. */
    const over = (x, z, y) => {
      for (const quad of at.at(x, z)) { const top = topIn(quad, x, z); if (top !== null) return Math.max(0, top - ctx.heightAt(x, z, y)); }
      return 0;
    };
    ctx.trainPlatforms = { at: over, waits: islands.flatMap(waits), islands }; // tram-platforms.js hands on the first two with its own
    build(ctx, group, islands, data.hall.map((v) => v / 10), segments, buildings);
  },
};

/** { n, rows: [{ x, z, l, r, y, nx, nz, s }], roof }: s m along the middle line there is a point of it, the platform reaches l m to the left (nx, nz) and r to the right, and is y high; full: as high as it would be without the ramp at its end, for the roof. */
function island(ctx, { n, p, roof }) {
  const rows = [];
  for (let i = 0; i < p.length; i += 4) rows.push({ x: p[i] / 10, z: p[i + 1] / 10, l: p[i + 2] / 10, r: p[i + 3] / 10 });
  rows.forEach((q, i) => {
    const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z);
    q.nx = (b.z - a.z) / l; q.nz = -(b.x - a.x) / l;
    q.s = i ? a.s + Math.hypot(q.x - a.x, q.z - a.z) : 0;
    q.ground = ctx.heightAt(q.x, q.z);
  });
  const long = rows.at(-1).s;
  rows.forEach((q, i) => { // the ground's small waves do not show in a platform
    const around = rows.slice(Math.max(0, i - 4), i + 5), level = around.reduce((sum, o) => sum + o.ground, 0) / around.length;
    q.full = level + TOP;
    q.y = Math.max(q.ground + FOOT, level + FOOT + (TOP - FOOT) * Math.min(1, q.s / RAMP, (long - q.s) / RAMP));
  });
  return { n, rows, roof };
}

const side = (q, o) => [q.x + q.nx * o, q.z + q.nz * o]; // o m to the left
const ringOf = (rows, wide = 0) => [...rows.map((q) => side(q, q.l + wide)), ...rows.toReversed().map((q) => side(q, -q.r - wide))].flat();

/** How high the platform is at x, z between two of its sections; null beside it. */
function topIn([a, b], x, z) {
  if (!pointInRing(x, z, ringOf([a, b]))) return null;
  const dx = b.x - a.x, dz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
  return a.y + (b.y - a.y) * t;
}

/** Where people wait, as in tram-platforms.js: pieces of the edge under the roof, or anywhere if there is none. rx, rz: away from the track. */
function waits({ rows, roof = [2, rows.length - 3] }) {
  const out = [];
  for (let i = roof[0]; i + 8 <= roof[1]; i += WAIT) for (const left of [true, false]) {
    const piece = rows.slice(i, Math.min(roof[1], i + WAIT));
    if (piece.length < 8) continue;
    out.push({ train: true, top: TOP, w: Math.min(...piece.map((q) => (left ? q.l : q.r))) - 0.4,
      kerb: piece.map((q) => { const [x, z] = side(q, left ? q.l : -q.r); return { x, z, rx: left ? -q.nx : q.nx, rz: left ? -q.nz : q.nz }; }) });
  }
  return out;
}

/** Triangles with a colour, and how much of the light under the roofs they get. */
class Faces {
  at = []; col = []; under = [];
  constructor(THREE) { this.THREE = THREE; this.colours = new Map(); }
  quad(a, b, c, d, hex, lit = 0) { // counter-clockwise, seen from outside
    if (!this.colours.has(hex)) this.colours.set(hex, new this.THREE.Color(hex).toArray());
    for (const p of [a, b, c, a, c, d]) { this.at.push(...p); this.col.push(...this.colours.get(hex)); this.under.push(lit); }
  }
  /** A bar from a to b, w wide and h high, both ends open. */
  bar(a, b, w, h, hex, lit = 0) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, u = ((b[2] - a[2]) / l) * (w / 2), v = (-(b[0] - a[0]) / l) * (w / 2);
    const [p, q] = [a, b].map(([x, y, z]) => [[x + u, y, z + v], [x - u, y, z - v], [x - u, y + h, z - v], [x + u, y + h, z + v]]);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; this.quad(p[k], p[i], q[i], q[k], hex, lit); }
  }
  /** A box: [middle x, foot y, middle z], its half length and width along the unit vector ux, uz and across, its height. */
  box([x, y, z], ux, uz, long, wide, h, hex, lit = 0) {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + ux * long * i - uz * wide * j, z + uz * long * i + ux * wide * j]);
    const low = c.map(([a, b]) => [a, y, b]), high = c.map(([a, b]) => [a, y + h, b]);
    this.quad(high[3], high[2], high[1], high[0], hex, lit);
    this.quad(low[0], low[1], low[2], low[3], hex, lit);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; this.quad(low[k], low[i], high[i], high[k], hex, lit); }
  }
  mesh(material, name) {
    const { THREE } = this, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('under', new THREE.Float32BufferAttribute(this.under, 1));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, material);
    m.name = name; m.castShadow = m.receiveShadow = true;
    return m;
  }
}

/** By night what lies under a roof is lit by its strip lights. */
function lamplit(ctx, material) {
  const night = ctx.sky?.uniforms?.night ?? { value: 0 };
  material.onBeforeCompile = (s) => {
    s.uniforms.night = night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float under;\nvarying float vUnder;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUnder = under;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night;\nvarying float vUnder;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.93, 0.8) * vUnder * night * 0.55;');
  };
  material.customProgramCacheKey = () => 'train-platforms';
  return material;
}

function build(ctx, group, islands, hall, segments, buildings) {
  const { THREE } = ctx, felt = new Faces(THREE), slabs = new Faces(THREE), asphalt = new Faces(THREE), steel = new Faces(THREE), tubes = new Faces(THREE);
  const roofs = new Grid(20), posts = [], numbers = [];
  for (const one of islands) {
    lay(ctx, one, slabs, asphalt);
    if (one.roof) roof(ctx, one, felt, steel, tubes, posts, numbers, roofs);
  }
  overConcourse(ctx, hall, felt, steel, roofs);
  ctx.trainPlatforms.stops = buffers(ctx, islands, segments, buildings, steel, slabs);
  ctx.addRoof((x, z) => roofs.at(x, z).find((q) => pointInRing(x, z, q.o)) ?? null);
  ctx.addPassRule((x, z, c) => { // the player's own height is that of the ground: bike/ground.js adds the platform
    if (c.kind !== 'platform-edge') return false;
    const p = ctx.player.position;
    return p.y + ctx.trainPlatforms.at(p.x, p.z, p.y) > c.data - OVER;
  });
  const parts = ({ part }) => [part];
  ctx.posts?.push({ kind: 'pillar', items: posts, parts }, { kind: 'buffer-stop', items: ctx.trainPlatforms.stops, parts });
  const Lambert = THREE.MeshLambertMaterial, painted = () => lamplit(ctx, new Lambert({ vertexColors: true }));
  group.add(
    slabs.mesh(ctx.materials.cover(painted(), 'concrete-slabs'), 'train-platform-slabs'),
    asphalt.mesh(ctx.materials.cover(painted(), 'asphalt-worn'), 'train-platform-asphalt'),
    felt.mesh(ctx.materials.cover(painted(), 'asphalt-new'), 'train-platform-felt'),
    steel.mesh(painted(), 'train-platform-roofs'),
    tubes.mesh(new THREE.MeshBasicMaterial({ color: '#fff3dc' }), 'train-platform-lights'),
  );
  group.children.at(-1).castShadow = false;
  if (numbers.length) group.add(signs(ctx, numbers));
  ctx.stats.trainPlatforms = { islands: islands.length, roofs: islands.filter((i) => i.roof).length, posts: posts.length };
}

/** The platform itself: top, faces and ends, and what keeps a bike from riding up its side. */
function lay(ctx, { rows, roof }, slabs, asphalt) {
  const under = (i) => (roof && i >= roof[0] && i < roof[1] ? 1 : 0);
  const p = (q, o, y = q.y) => { const [x, z] = side(q, o); return [x, y, z]; };
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i], lit = under(i - 1), narrow = rows.slice(Math.max(0, i - 5), i + 5).some((q) => Math.min(q.l, q.r) < LINE);
    for (const [sign, key] of [[1, 'l'], [-1, 'r']]) {
      for (let k = 0; k < BANDS.length; k++) {
        const last = k === (narrow ? 1 : BANDS.length - 1);
        const outer = [a, b].map((q) => sign * Math.max(0, q[key] - BANDS[k])), inner = [a, b].map((q) => (last ? 0 : sign * Math.max(0, q[key] - BANDS[k + 1])));
        if (!outer[0] && !outer[1]) continue;
        const faces = k === 0 || k === 2 ? slabs : asphalt, hex = [LOOKS.edge, LOOKS.asphalt, LOOKS.line, LOOKS.asphalt][k];
        const quad = [p(a, inner[0]), p(b, inner[1]), p(b, outer[1]), p(a, outer[0])];
        faces.quad(...(sign > 0 ? quad : quad.reverse()), hex, lit);
        if (last) break;
      }
      const face = [p(a, sign * a[key], a.ground - DEEP), p(b, sign * b[key], b.ground - DEEP), p(b, sign * b[key]), p(a, sign * a[key])];
      slabs.quad(...(sign > 0 ? face.reverse() : face), LOOKS.face, lit * 0.4);
      const top = Math.min(a.y, b.y), step = top - Math.max(a.ground, b.ground);
      if (step > 0.3) { // lower ones a bike gets over
        const edge = [side(a, sign * a[key]), side(b, sign * b[key]), side(b, sign * (b[key] - WALL)), side(a, sign * (a[key] - WALL))];
        ctx.addCollider(Float64Array.from(edge.flat()), 'platform-edge', top);
      }
    }
  }
  for (const [q, sign] of [[rows[0], 1], [rows.at(-1), -1]]) {
    const face = [p(q, q.l, q.ground - DEEP), p(q, -q.r, q.ground - DEEP), p(q, -q.r), p(q, q.l)];
    slabs.quad(...(sign > 0 ? face : face.reverse()), LOOKS.face);
  }
}

/** The point s m along the middle line, with everything between its two sections. */
function between(rows, s) {
  let i = 1;
  while (i < rows.length - 1 && rows[i].s < s) i++;
  const a = rows[i - 1], b = rows[i], t = (s - a.s) / (b.s - a.s), mix = (k) => a[k] + (b[k] - a[k]) * t;
  return Object.fromEntries(['x', 'z', 'l', 'r', 'y', 'full', 'nx', 'nz', 's'].map((k) => [k, mix(k)]));
}

function roof(ctx, { n, rows, roof: [from, to] }, felt, steel, tubes, posts, numbers, roofs) {
  const covered = rows.slice(from, to + 1), first = Number.parseInt(n, 10), tint = FELT[first > 6 ? 0 : first > 4 ? 1 : 2];
  const p = (q, o, up) => { const [x, z] = side(q, o); return [x, q.full + up, z]; };
  const flat = Math.min(...covered.map((q) => q.full)), high = Math.max(...covered.map((q) => q.full));
  for (let i = 1; i < covered.length; i++) {
    const [a, b] = [covered[i - 1], covered[i]], o = Float64Array.from(ringOf([a, b], EAVE)), box = ringBounds(o);
    roofs.insert({ o, under: flat + UNDER, top: high + UNDER + RISE + THICK, high: false }, box.minx, box.minz, box.maxx, box.maxz);
    for (const [sign, key] of [[1, 'l'], [-1, 'r']]) {
      const [oa, ob] = [sign * (a[key] + EAVE), sign * (b[key] + EAVE)], turn = (list) => (sign > 0 ? list : list.reverse());
      felt.quad(...turn([p(a, 0, UNDER + RISE + THICK), p(b, 0, UNDER + RISE + THICK), p(b, ob, UNDER + THICK), p(a, oa, UNDER + THICK)]), tint);
      steel.quad(...turn([p(a, oa, UNDER), p(b, ob, UNDER), p(b, 0, UNDER + RISE), p(a, 0, UNDER + RISE)]), LOOKS.board, 1);
      steel.quad(...turn([p(a, oa, UNDER + THICK), p(b, ob, UNDER + THICK), p(b, ob, UNDER - 0.1), p(a, oa, UNDER - 0.1)]), LOOKS.girder, 0.5);
      steel.bar(p(a, sign * a[key] * 0.62, UNDER + RISE * 0.38 - 0.16), p(b, sign * b[key] * 0.62, UNDER + RISE * 0.38 - 0.16), 0.1, 0.16, LOOKS.red, 0.8);
    }
    steel.bar(p(a, 0, UNDER + RISE - 0.3), p(b, 0, UNDER + RISE - 0.3), 0.16, 0.3, LOOKS.red, 0.8);
  }
  for (const [q, sign] of [[covered[0], 1], [covered.at(-1), -1]]) for (const [a, b] of [[q.l + EAVE, 0], [0, -q.r - EAVE]]) {
    const up = (o) => (o ? 0 : RISE), gable = [p(q, a, UNDER + up(a) - 0.1), p(q, b, UNDER + up(b) - 0.1), p(q, b, UNDER + up(b) + THICK), p(q, a, UNDER + up(a) + THICK)];
    steel.quad(...(sign > 0 ? gable : gable.reverse()), LOOKS.girder, 0.5);
  }
  const s0 = covered[0].s, long = covered.at(-1).s - s0, many = Math.max(2, Math.round((long - 3) / EVERY));
  for (let i = 0; i <= many; i++) {
    const q = between(rows, s0 + 1.5 + ((long - 3) * i) / many), ux = -q.nz, uz = q.nx;
    post(q, ux, uz, steel);
    posts.push({ x: q.x, z: q.z, y: q.y, rot: 0, part: [0, 0, 0, 0, 0.24] });
    if (i % 3 === 1) numbers.push({ q: between(rows, q.s + 1.2), n });
    if (i % 3 === 2 && Math.min(q.l, q.r) > 2.3 && i < many) bench(between(rows, q.s + EVERY / 2), ux, uz, steel, posts);
  }
  for (let s = s0 + 2; s < s0 + long - 2; s += TUBES) {
    const q = between(rows, s), ux = -q.nz, uz = q.nx;
    for (const o of [q.l * 0.8, -q.r * 0.8]) { const [x, z] = side(q, o); tubes.box([x, q.full + UNDER + RISE * 0.2 - 0.12, z], ux, uz, TUBE / 2, 0.06, 0.07, '#ffffff'); }
  }
}

/** One riveted post, square on a dark foot, and its arms: a quarter of a circle to each side, up to a beam under the roof. */
function post(q, ux, uz, steel) {
  steel.box([q.x, q.y, q.z], ux, uz, 0.2, 0.2, 0.75 + q.full - q.y, LOOKS.dark, 0.7);
  steel.box([q.x, q.full + 0.75, q.z], ux, uz, 0.15, 0.15, UNDER + RISE - 0.95, LOOKS.red, 0.7);
  for (const reach of [q.l, -q.r]) {
    const out = reach * 0.8, up = UNDER + RISE * 0.2 - 0.14 - ARMS, at = (t) => { const a = (t * Math.PI) / 2, [x, z] = side(q, out * (1 - Math.cos(a))); return [x, q.full + ARMS + up * Math.sin(a) - 0.12, z]; };
    for (let k = 0; k < 5; k++) steel.bar(at(k / 5), at((k + 1) / 5), 0.12, 0.2, LOOKS.red, 0.8);
    const beam = (o, y) => { const [x, z] = side(q, o); return [x, q.full + y, z]; };
    steel.bar(beam(0, UNDER + RISE - 0.24), beam(reach, UNDER - 0.2), 0.12, 0.2, LOOKS.red, 0.8);
  }
}

function bench(q, ux, uz, steel, posts) {
  steel.box([q.x, q.y + 0.4, q.z], ux, uz, 1.1, 0.45, 0.07, LOOKS.bench, 1);
  for (const o of [-0.8, 0.8]) steel.box([q.x + ux * o, q.y, q.z + uz * o], ux, uz, 0.05, 0.35, 0.4, LOOKS.dark, 0.7);
  posts.push({ x: q.x, z: q.z, y: q.y, rot: 0, part: [-ux, -uz, ux, uz, 0.45] });
}

/** The flat roof over the end of the tracks 1 to 6, on posts at its corners inside. */
function overConcourse(ctx, ring, felt, steel, roofs) {
  const { THREE } = ctx, points = [];
  for (let i = 0; i < ring.length; i += 2) points.push(new THREE.Vector2(ring[i], ring[i + 1]));
  const y = Math.max(...points.map((v) => ctx.heightAt(v.x, v.y))) + HALL_UNDER, o = Float64Array.from(ring), box = ringBounds(o);
  roofs.insert({ o, under: y, top: y + 0.4, high: false }, box.minx, box.minz, box.maxx, box.maxz);
  for (const face of THREE.ShapeUtils.triangulateShape(points, [])) {
    const [a, b, c] = face.map((i) => points[i]), up = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0 ? [a, b, c] : [a, c, b];
    const at = (v, h) => [v.x, h, v.y];
    felt.quad(at(up[0], y + 0.4), at(up[1], y + 0.4), at(up[2], y + 0.4), at(up[0], y + 0.4), FELT[2]);
    steel.quad(at(up[0], y), at(up[2], y), at(up[1], y), at(up[0], y), LOOKS.board, 0.8);
  }
  const wind = THREE.ShapeUtils.area(points) > 0 ? 1 : -1;
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length], [u, v] = wind > 0 ? [b, a] : [a, b];
    steel.quad([u.x, y - 0.1, u.y], [v.x, y - 0.1, v.y], [v.x, y + 0.4, v.y], [u.x, y + 0.4, u.y], LOOKS.girder, 0.4);
  });
}

/** The point m metres along a line of [x, z], and which way it goes there. */
function along(line, m) {
  let i = 1, l = 0;
  for (;; i++) { l = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); if (m <= l || i === line.length - 1) break; m -= l; }
  const [a, b] = [line[i - 1], line[i]], ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
  return { at: [a[0] + ux * m, a[1] + uz * m], ux, uz };
}

/** Yellow buffer stops on concrete blocks, where a track ends in the open beside the head of a platform. */
function buffers(ctx, islands, segments, buildings, steel, slabs) {
  const rails = segments.filter((s) => s.t === 'rail' && s.c === 'standard_gauge' && !s.tu && s.p.length >= 4), key = (x, y) => `${Math.round(x)},${Math.round(y)}`, met = new Map(), stops = [];
  for (const { p } of rails) for (const k of [key(p[0], p[1]), key(p.at(-2), p.at(-1))]) met.set(k, (met.get(k) ?? 0) + 1);
  for (const { p } of rails) for (const turned of [false, true]) {
    const line = Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] / 10, -p[2 * i + 1] / 10]);
    if (turned) line.reverse();
    if (met.get(key(line[0][0] * 10, -line[0][1] * 10)) > 1 || !islands.some(({ rows }) => Math.hypot(rows[0].x - line[0][0], rows[0].z - line[0][1]) < STOP_NEAR)) continue;
    let m = 0, { at, ux, uz } = along(line, m); // from the end to where one stands clear of the station's wall
    const [x0, z0] = at, walls = buildings.map((b) => b.r[0]).filter((q) => Math.hypot(q[0] / 10 - x0, -q[1] / 10 - z0) < 400).map(flatToXZArray); // buildings.js, which makes them obstacles, comes later
    while (m < INSIDE && [-1.4, 0, 1.4].some((o) => walls.some((ring) => pointInRing(at[0] - ux - uz * o, at[1] - uz + ux * o, ring)))) ({ at, ux, uz } = along(line, m += 0.5));
    if (m >= INSIDE) continue;
    const ground = ctx.heightAt(...at), on = (s, o, h) => [at[0] + ux * s - uz * o, ground + h, at[1] + uz * s + ux * o];
    slabs.box(on(0.4, 0, -DEEP), ux, uz, 0.4, 1.35, DEEP + 1.15, LOOKS.face, 0.4);
    steel.box(on(1.35, 0, 1), ux, uz, 0.12, 1.2, 0.32, LOOKS.yellow, 0.4);
    for (const o of [-0.88, 0.88]) {
      steel.box(on(1.6, o, 1), ux, uz, 0.16, 0.2, 0.34, LOOKS.dark, 0.4); // the buffers
      steel.box(on(1.1, o, 0.25), ux, uz, 0.32, 0.08, 0.8, LOOKS.yellow, 0.4);
      steel.bar(on(2.7, o * 0.82, 0.25), on(1.3, o * 0.82, 0.95), 0.12, 0.14, LOOKS.yellow, 0.4);
    }
    stops.push({ x: at[0], z: at[1], y: ground, rot: 0, part: [ux * 0.4 - uz, uz * 0.4 + ux, ux * 0.4 + uz, uz * 0.4 - ux, 0.5], line, m }); // standing-trains.js: m metres from the end of its line
  }
  return stops;
}

/** The numbers of the two tracks, white on black, hung across the platform. The lower one is to the south, so each face has them the other way round. */
function signs(ctx, list) {
  const { THREE } = ctx, all = [...new Set(list.map((o) => o.n))], canvas = document.createElement('canvas'), H = 64, W = 256;
  canvas.width = 2 * W; canvas.height = H * all.length;
  const g = canvas.getContext('2d');
  g.fillStyle = '#16181b'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#f2f0e6'; g.textBaseline = 'middle'; g.font = `bold ${H * 0.72}px sans-serif`;
  all.forEach((n, i) => n.split('–').forEach((number, k) => {
    for (const face of [0, 1]) { const right = (k + face) % 2; g.textAlign = right ? 'right' : 'left'; g.fillText(number, face * W + (right ? W - 18 : 18), H * (i + 0.54)); }
  }));
  const pos = [], uv = [];
  for (const { q, n } of list) {
    const row = all.indexOf(n), top = 1 - row / all.length, low = 1 - (row + 1) / all.length, y0 = q.full + SIGN[1], y1 = y0 + SIGN[2];
    const north = side(q, SIGN[0]), south = side(q, -SIGN[0]);
    for (const [face, [a, b]] of [[south, north], [north, south]].entries()) { // seen from the east, the lower number is to the left; from the west to the right
      const off = face ? -0.03 : 0.03, put = ([x, z], y) => [x - q.nz * off, y, z + q.nx * off], u = face / 2;
      for (const [p, y, s, v] of [[a, y0, 0, low], [b, y0, 1, low], [b, y1, 1, top], [a, y0, 0, low], [b, y1, 1, top], [a, y1, 0, top]]) { pos.push(...put(p, y)); uv.push(u + s / 2, v); }
    }
  }
  const texture = new THREE.CanvasTexture(canvas), shape = new THREE.BufferGeometry();
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
  shape.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ map: texture }));
  m.name = 'train-platform-signs';
  return m;
}
