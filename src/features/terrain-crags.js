// Bare rock faces that the height grid (one point every 16 m) cannot hold: every cliff on the map that has room between the
// streets and houses (cliffs.json, almost 9 km of them), the crag under Skansen Lejonet, and the cliffs around Skansen Kronan.
// Each is one strip along a line at its foot: a broken wall, a ledge or two, and a top worn round by the ice that runs back
// until it meets the ground. Where they are comes from the map and from photos; every block of them is invented.
// What the bike bumps into is there from the start. The rock is built near the camera only, a piece at a time, and coarser far away.
import { likeMesh } from '../core/warm-programs.js';
import { Grid } from '../core/spatial.js';

// step: m between points along the foot, and about the same up the wall; reach: m from the camera to where it is used
const LEVELS = {
  standard: [{ step: 0.6, reach: 110 }, { step: 1.9, reach: 420 }],
  cinematic: [{ step: 0.32, reach: 130 }, { step: 0.9, reach: 700 }],
};
const PIECE = 60;  // m of cliff in one mesh
const MOVE = 8;    // m the camera may move before it is decided again what is built and shown
const KEEP = 1.25; // times its reach: from there on a piece is thrown away
const BUMP = 3;    // m between the points for the bike
const WORN = 0.25; // 0: every face is flat, like broken stone; 1: no edge is left
const LIFT = 0.12; // m above the ground at which the top still counts as rock to stop at
const BACK = 7, OVER = 1.6; // of the mapped cliffs, where they have room for it: see below

// foot: along the bottom of the wall, m, x east and z south; hill: a point on the side that is up; back: m from the foot to
// where the height of the top is taken from the ground; over: how far the top stands above the ground there
const CRAGS = [
  { name: 'below the road round the tower', hill: [1330, -790], back: 3, over: 0.6, foot: [[1305, -780], [1307, -792], [1313, -800.5], [1321, -808.5], [1334, -817.5]] },
  { name: 'by the footpath', hill: [1320, -789], back: 6, over: 1.7, foot: [[1314, -768], [1305, -772], [1296, -779], [1286.5, -785], [1288, -794], [1293, -801], [1297, -810]] },
  { name: 'above the tracks', hill: [1410, -805], back: 7, over: 1.5, foot: [[1398, -778], [1408, -774], [1419, -772], [1432, -778.5], [1441, -788], [1451, -800], [1459, -814], [1468, -834]] },
  { name: 'Skansen Kronan, east', hill: [-680, 1235], back: 8, over: 0.4, foot: [[-631, 1202], [-632, 1212], [-635, 1224], [-639, 1236], [-646, 1246], [-651, 1249.5]] },
  { name: 'Skansen Kronan, west', hill: [-700, 1245], back: 7, over: 0.4, foot: [[-757, 1220], [-750, 1238], [-750.5, 1250], [-746, 1260], [-740, 1264], [-736, 1279]] },
  { name: 'Leijonsparres väg', hill: [-740, 1215], back: 6, over: 1.6, foot: [[-760, 1196], [-766, 1204], [-771, 1222], [-776, 1236]] },
];

export default {
  name: 'terrain-crags',
  order: 6,
  async init(ctx) {
    const { THREE, scene, camera } = ctx, ground = ctx.heightAt, levels = LEVELS[ctx.quality] ?? LEVELS.standard, photo = ctx.quality === 'cinematic' ? 'rock-face' : 'rock';
    const { cliffs } = await ctx.load('cliffs');
    const material = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), photo, { relief: 1.3 });
    material.name = 'crag';
    ctx.prepare(likeMesh(material));
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.7 : 1));

    const pieces = new Grid(100);
    const lines = CRAGS.map(({ foot, hill, back, over }) => ({ foot: foot.map(([x, z]) => [x, z, back + 4]), back, over, side: sideOf(foot, hill) }));
    for (const c of cliffs) lines.push({ foot: Array.from({ length: c.length / 3 }, (_, i) => [c[3 * i] / 10, -c[3 * i + 1] / 10, c[3 * i + 2] / 10]), back: BACK, over: OVER, side: -1, seed: Math.abs(c[0] + c[1]) / 10 + 50 });
    for (const line of lines) {
      line.path = round(line.foot);
      for (const ring of bumps(line, ground)) ctx.addCollider(Float64Array.from(ring), 'rock');
      const n = Math.max(1, Math.round(line.path.long / PIECE));
      for (let i = 0; i < n; i++) {
        const from = line.path.long * i / n, to = line.path.long * (i + 1) / n, [a, m, b] = [from, (from + to) / 2, to].map((u) => spot(line.path, u));
        pieces.insert({ line, from, to, x: m[0], z: m[1], ends: [a, m, b], made: [] }, m[0], m[1], m[0], m[1]);
      }
    }
    ctx.materials.near(photo, (x, z) => pieces.near(x, z, 160).some((p) => Math.hypot(p.x - x, p.z - z) < 160));

    let wanted = [], live = new Set(), atX = Infinity, atY = 0, atZ = 0;
    const decide = () => {
      const { x, y, z } = camera.position, far = levels.at(-1).reach;
      wanted = [];
      const now = new Set();
      for (const p of new Set(pieces.near(x, z, far * KEEP + PIECE))) {
        const away = Math.hypot(Math.min(...p.ends.map(([a, b]) => Math.hypot(a - x, b - z))), Math.max(0, y - p.ends[1][2]));
        const level = levels.findIndex(({ reach }) => away < reach);
        if (level >= 0) { now.add(p); p.level = level; if (!p.made[level]) wanted.push([away, p, level]); } else if (away < far * KEEP && live.has(p)) { now.add(p); p.level = levels.length - 1; }
        levels.forEach(({ reach }, i) => { if (p.made[i] && away > reach * KEEP) drop(p, i); });
        show(p);
      }
      for (const p of live) if (!now.has(p)) levels.forEach((_, i) => { if (p.made[i]) drop(p, i); });
      live = now;
      wanted.sort((a, b) => b[0] - a[0]); // the nearest is taken from the end
    };
    const drop = (p, i) => { scene.remove(p.made[i]); p.made[i].geometry.dispose(); p.made[i] = null; };
    /** The level that fits the distance, or until it is built the other one. */
    const show = (p) => { const i = p.made[p.level] ? p.level : p.made.findIndex(Boolean); p.made.forEach((m, k) => { if (m) m.visible = k === i; }); };
    ctx.onUpdate(() => {
      const { x, y, z } = camera.position;
      if (Math.hypot(x - atX, y - atY, z - atZ) > MOVE) { [atX, atY, atZ] = [x, y, z]; decide(); }
      if (!wanted.length) return;
      ctx.spare(() => {
        const [, p, level] = wanted.pop();
        const mesh = new THREE.Mesh(build(THREE, p, ctx.groundAt ?? ctx.heightAt, levels[level].step), material); // by now the trams' forecourts are dug (tram-portals.js)
        Object.assign(mesh, { name: 'crags', castShadow: level === 0, receiveShadow: true });
        mesh.userData.noTile = true;
        scene.add(mesh);
        p.made[level] = mesh;
        show(p);
        return !wanted.length;
      });
    });
  },
};

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
/** -1..1, soft, features of about 1. */
function noise(x, y, k) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return 2 * ((hash(i, j, k) * (1 - u) + hash(i + 1, j, k) * u) * (1 - v) + (hash(i, j + 1, k) * (1 - u) + hash(i + 1, j + 1, k) * u) * v) - 1;
}

/** 1 if the hill is on the right of the foot, seen from above with north up; -1 if it is on the left, as on the map. */
function sideOf(foot, hill) {
  const mid = foot[foot.length >> 1], [ax, az] = foot[0], [bx, bz] = foot.at(-1);
  return Math.sign((bx - ax) * (hill[1] - mid[1]) - (bz - az) * (hill[0] - mid[0])) || 1;
}

/** A line with its corners rounded: its points, and how far along each of them is. */
function round(foot) {
  let line = foot;
  for (let n = 0; n < 2; n++) line = [line[0], ...line.slice(1).flatMap((b, i) => [0.25, 0.75].map((t) => line[i].map((v, k) => v + (b[k] - v) * t))), line.at(-1)];
  const at = [0];
  for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return { line, at, long: at.at(-1) };
}

/** x, z and room at u m along it. */
function spot({ line, at }, u) {
  let a = 0, b = at.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (at[m] <= u) a = m; else b = m; }
  const t = Math.min(1, Math.max(0, (u - at[a]) / (at[b] - at[a] || 1)));
  return line[a].map((v, k) => v + (line[b][k] - v) * t);
}

/** The points of the crag above the foot at u, from the bottom of the wall to the end of its top, as [m from the foot, height]. */
function column({ path, side, back, over: most, seed = 0 }, u, ground, wall, top) {
  const [x, z, room] = spot(path, u), a = spot(path, Math.max(0, u - 4)), b = spot(path, Math.min(path.long, u + 4)), way = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  // The direction to the hill is averaged over a few metres, or the strip would fold over itself in the bends.
  const nx = -side * (b[1] - a[1]) / way, nz = side * (b[0] - a[0]) / way, at = (d) => ground(x + nx * d, z + nz * d);
  const fit = Math.min(1, room / (back + 4)), deep = (back + 4) * fit; // a crag with little room is lower and thinner
  const ends = smooth(Math.min(u, path.long - u) / Math.min(7, path.long / 3));
  const s = u + seed, over = seed ? most * (1 + 0.6 * noise(s / 22, 1, 11)) : most; // every mapped cliff has blocks of its own, and is higher here than there
  const low = at(0) - 0.7, high = at(back * fit) - 0.5 + (over * fit + 0.5) * ends + 0.45 * noise(s / 5, 0, 1) * ends * fit, rise = Math.max(high - low, 0.1);
  const ledge = 0.45 + 0.2 * noise(s / 6, 3, 2), step = (0.7 + 0.6 * noise(s / 4, 7, 3)) * ends * fit; // where the wall steps back, and how far
  const points = [];
  for (let i = 0; i <= wall; i++) { // up the wall
    const t = i / wall, y = low + rise * t * (1 - 0.06 * t);
    const block = Math.floor((s + 0.9 * noise(y / 2, s / 9, 4)) / 1.9), layer = Math.floor((y + 0.12 * s + hash(block, 0, 5) * 1.4) / 1.3);
    const out = 0.75 * (hash(block, layer, 6) - 0.5) + 0.35 * noise(s / 1.1, y / 0.9, 7);
    const edge = 1.1 * fit * smooth((t - 0.75) / 0.25) ** 2; // worn round at the top
    points.push([0.22 * rise * t + step * smooth((t - ledge) / 0.08) - out * smooth(t * 5) * ends + edge, y]);
  }
  const [edge, y0] = points.at(-1);
  for (let i = 1; i <= top; i++) { // and back over the top until it is under the ground
    const t = i / top, d = edge + Math.max(0.5, deep - edge) * t, sink = smooth((t - 0.5) * 2);
    points.push([d, Math.min(y0 + 0.06 * rise * Math.sin(Math.min(1, t * 3) * 1.571) + 0.14 * noise(s / 1.7, d / 1.7, 8), y0 + 0.3) * (1 - sink) + (at(d) - 0.35) * sink]);
  }
  let end = 0; // m from the foot to where the ground has caught up with it
  for (const p of points) { // both ends of the strip dive into the slope
    const h = at(p[0]);
    p[1] = h - 0.6 + (p[1] - h + 0.6) * ends;
    if (p[1] > h + LIFT) end = Math.max(end, p[0] + 0.4);
  }
  return { x, z, nx, nz, end, points };
}

/** The rings the bike cannot enter: one for every few metres, so that each stays small and simple. */
function bumps(line, ground) {
  const n = Math.max(2, Math.round(line.path.long / BUMP)), rings = [];
  let last = null;
  for (let i = 0; i <= n; i++) {
    const c = column(line, line.path.long * i / n, ground, 3, 6);
    if (last && (last.end || c.end)) rings.push([[last, -0.1], [c, -0.1], [c, Math.max(c.end, 0.3)], [last, Math.max(last.end, 0.3)]].flatMap(([p, d]) => [p.x + p.nx * d, p.z + p.nz * d]));
    last = c;
  }
  return rings;
}

/** The faces of one piece. Colour and moss run on from face to face; the light does so only by WORN, so that the blocks keep their edges. */
function build(THREE, { line, from, to }, ground, step) {
  // An even number, so that the next piece halves its squares along the same diagonals.
  const n = 2 * Math.max(1, Math.round((to - from) / step / 2)), wall = Math.max(3, Math.round(5 / step)), top = Math.max(4, Math.round(line.back * 0.8 / step) + 2), rows = wall + top + 1;
  // One column more at either end, for the light only: there the next piece goes on.
  const at = new Float32Array((n + 3) * rows * 3), shade = new Float32Array(at.length), faces = [], strip = (rows - 1) * 6;
  for (let i = 0; i < n + 3; i++) {
    const { x, z, nx, nz, points } = column(line, from + (to - from) * (i - 1) / n, ground, wall, top);
    points.forEach(([d, y], j) => at.set([x + nx * d, y, z + nz * d], (i * rows + j) * 3));
  }
  for (let i = 1; i < n + 3; i++) {
    const [a, b] = line.side > 0 ? [(i - 1) * rows, i * rows] : [i * rows, (i - 1) * rows];
    for (let j = 1; j < rows; j++) {
      const a0 = a + j - 1, a1 = a + j, b0 = b + j - 1, b1 = b + j;
      if ((i + j) % 2) faces.push(a0, a1, b0, a1, b1, b0); else faces.push(a0, a1, b1, a0, b1, b0);
    }
  }
  const joined = new THREE.BufferGeometry();
  joined.setAttribute('position', new THREE.BufferAttribute(at, 3));
  joined.setIndex(faces);
  joined.computeVertexNormals();
  const up = joined.attributes.normal.array;
  for (let p = 0; p < at.length; p += 3) shade.set(paint(at[p], at[p + 1], at[p + 2], up[p + 1]), p);
  joined.setAttribute('color', new THREE.BufferAttribute(shade, 3));
  joined.setIndex(faces.slice(strip, -strip));
  const g = joined.toNonIndexed(), normal = g.attributes.normal.array, soft = normal.slice();
  g.computeVertexNormals(); // no corner is shared any more: now the normal of each face
  for (let i = 0; i < normal.length; i++) normal[i] = normal[i] * (1 - WORN) + soft[i] * WORN;
  g.normalizeNormals();
  return g;
}

/** Grey stone, the colour of the bare rock round it (rock() in terrain.js), with moss where it looks up. */
function paint(x, y, z, up) {
  const wide = noise(x / 2.3 + y, z / 2.3 - y, 9), moss = smooth((up - 0.45 + 0.45 * wide) / 0.35) * 0.85, k = 0.85 + 0.2 * noise(x / 0.8, z / 0.8 + y / 0.8, 10) + 0.12 * wide;
  return [0.122, 0.119, 0.114].map((c, i) => k * (c * (1 - moss) + [0.066, 0.085, 0.034][i] * moss));
}
