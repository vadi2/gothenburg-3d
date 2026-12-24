// Bare rock faces that the height grid (one point every 16 m) cannot hold: the crag under Skansen Lejonet with the scarp
// above the tracks, and the cliffs in the wood around Skansen Kronan. Each is one strip along a line at its foot: a broken wall, a ledge or two, and a top worn
// round by the ice that runs back until it meets the ground. Where they are comes from the map's bare rock and from photos;
// every block of them is invented.

const STEP = { standard: 0.6, cinematic: 0.32 }; // m between points along the foot, and about the same up the wall
const LIFT = 0.12; // m above the ground at which the top still counts as rock to stop at

// foot: along the bottom of the wall, m, x east and z south; hill: a point on the side that is up; back: m from the foot to
// where the height of the top is taken from the ground; over: how far the top stands above the ground there
const CRAGS = [
  { name: 'under the tower', hill: [1348, -789], back: 7, over: 1.3, foot: [[1319, -781], [1314.5, -789], [1317, -800], [1326, -810], [1340, -817]] },
  { name: 'by the footpath', hill: [1320, -789], back: 6, over: 1.7, foot: [[1314, -768], [1305, -772], [1296, -779], [1286.5, -785], [1288, -794], [1293, -801], [1297, -810]] },
  { name: 'above the tracks', hill: [1410, -805], back: 7, over: 1.5, foot: [[1398, -778], [1408, -774], [1419, -772], [1432, -778.5], [1441, -788], [1451, -800], [1459, -814], [1468, -834]] },
  { name: 'Skansen Kronan, east', hill: [-680, 1235], back: 8, over: 3, foot: [[-631, 1202], [-632, 1212], [-635, 1224], [-639, 1236], [-646, 1246], [-654, 1252]] },
  { name: 'Skansen Kronan, west', hill: [-700, 1245], back: 7, over: 1.8, foot: [[-757, 1220], [-750, 1238], [-750.5, 1250], [-746, 1260], [-740, 1264], [-736, 1279]] },
  { name: 'Leijonsparres väg', hill: [-740, 1215], back: 6, over: 1.6, foot: [[-760, 1196], [-766, 1204], [-771, 1222], [-776, 1236]] },
];

export default {
  name: 'terrain-crags',
  order: 6,
  init(ctx) {
    const { THREE, scene } = ctx;
    const material = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'rock', { relief: 1.3 });
    material.name = 'crag';
    ctx.materials.near('rock', (x, z) => CRAGS.some(({ foot }) => foot.some((p) => Math.hypot(p[0] - x, p[1] - z) < 160)));
    const faces = { position: [], color: [] };
    for (const crag of CRAGS) for (const ring of build(crag, ctx.heightAt, STEP[ctx.quality] ?? STEP.standard, faces)) ctx.addCollider(Float64Array.from(ring), 'rock');
    const g = new THREE.BufferGeometry();
    for (const [name, list] of Object.entries(faces)) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    g.computeVertexNormals(); // no shared corners: every face is flat, like broken stone
    const mesh = new THREE.Mesh(g, material);
    Object.assign(mesh, { name: 'crags', castShadow: true, receiveShadow: true });
    scene.add(mesh);
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.7 : 1));
  },
};

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
/** -1..1, soft, features of about 1. */
function noise(x, y, k) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
  return 2 * ((hash(i, j, k) * (1 - u) + hash(i + 1, j, k) * u) * (1 - v) + (hash(i, j + 1, k) * (1 - u) + hash(i + 1, j + 1, k) * u) * v) - 1;
}

/** Points every `step` m along a line whose corners are rounded, with the direction to the hill. */
function along(foot, hill, step) {
  let line = foot;
  for (let n = 0; n < 3; n++) line = [line[0], ...line.slice(1).flatMap((b, i) => { const a = line[i]; return [0.25, 0.75].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }), line.at(-1)];
  const out = [];
  let u = 0, due = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; due <= u + long; due += step) { const t = (due - u) / long; out.push({ u: due, x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t }); }
    u += long;
  }
  // The direction is averaged over a few metres, or the strip would fold over itself in the bends.
  const w = Math.round(4 / step), mid = foot[foot.length >> 1];
  const side = Math.sign((foot.at(-1)[0] - foot[0][0]) * (hill[1] - mid[1]) - (foot.at(-1)[1] - foot[0][1]) * (hill[0] - mid[0])) || 1;
  out.forEach((p, i) => {
    const a = out[Math.max(0, i - w)], b = out[Math.min(out.length - 1, i + w)], long = Math.hypot(b.x - a.x, b.z - a.z);
    p.nx = -side * (b.z - a.z) / long; p.nz = side * (b.x - a.x) / long;
  });
  return { points: out, long: out.at(-1).u, side };
}

/** Adds the faces of one crag; returns the rings the bike cannot enter. */
function build({ foot, hill, back, over }, heightAt, step, faces) {
  const { points, long, side } = along(foot, hill, step), wall = Math.round(5 / step), top = Math.round(back * 0.8 / step) + 2;
  const columns = points.map(({ u, x, z, nx, nz }) => {
    const ends = smooth(Math.min(u, long - u) / 7), at = (d) => heightAt(x + nx * d, z + nz * d);
    const low = at(0) - 0.7, high = at(back) - 0.5 + (over + 0.5) * ends + 0.45 * noise(u / 5, 0, 1) * ends, rise = Math.max(high - low, 0.1);
    const ledge = 0.45 + 0.2 * noise(u / 6, 3, 2), deep = (0.7 + 0.6 * noise(u / 4, 7, 3)) * ends; // where the wall steps back, and how far
    const column = [];
    for (let i = 0; i <= wall; i++) { // up the wall
      const t = i / wall, y = low + rise * t * (1 - 0.06 * t);
      const block = Math.floor((u + 0.9 * noise(y / 2, u / 9, 4)) / 1.9), layer = Math.floor((y + 0.12 * u + hash(block, 0, 5) * 1.4) / 1.3);
      const out = 0.75 * (hash(block, layer, 6) - 0.5) + 0.35 * noise(u / 1.1, y / 0.9, 7);
      const round = 1.1 * smooth((t - 0.75) / 0.25) ** 2; // the edge at the top
      column.push([0.22 * rise * t + deep * smooth((t - ledge) / 0.08) - out * smooth(t * 5) * ends + round, y]);
    }
    const [edge, y0] = column.at(-1);
    let end = 0;
    for (let i = 1; i <= top; i++) { // and back over the top until it is under the ground
      const t = i / top, d = edge + (back + 4 - edge) * t, ground = at(d);
      const y = Math.min(y0 + 0.06 * rise * Math.sin(Math.min(1, t * 3) * 1.571) + 0.14 * noise(u / 1.7, d / 1.7, 8), y0 + 0.3) * (1 - smooth((t - 0.5) * 2)) + (ground - 0.35) * smooth((t - 0.5) * 2);
      column.push([d, y]);
    }
    for (const point of column) { // both ends of the strip dive into the slope
      const ground = at(point[0]);
      point[1] = ground - 0.6 + (point[1] - ground + 0.6) * ends;
      if (point[1] > ground + LIFT) end = Math.max(end, point[0] + 0.4);
    }
    return { end, all: column.map(([d, y]) => [x + nx * d, y, z + nz * d]) };
  });
  const paint = ([ax, ay, az], [bx, by, bz], [cx, cy, cz]) => {
    const e = [bx - ax, by - ay, bz - az], f = [cx - ax, cy - ay, cz - az];
    const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], up = n[1] / (Math.hypot(...n) || 1);
    const wide = noise(ax / 2.3 + ay, az / 2.3 - ay, 9), moss = smooth((up - 0.45 + 0.45 * wide) / 0.35) * 0.85, k = 0.85 + 0.2 * noise(ax / 0.8, az / 0.8 + ay / 0.8, 10) + 0.12 * wide;
    return [0.17, 0.168, 0.16].map((c, i) => k * (c * (1 - moss) + [0.105, 0.135, 0.05][i] * moss));
  };
  const face = (...corners) => { const c = paint(...corners); for (const p of corners) { faces.position.push(...p); faces.color.push(...c); } };
  for (let i = 1; i < columns.length; i++) {
    const a = columns[i - 1].all, b = columns[i].all;
    for (let j = 1; j < a.length; j++) {
      const q = side > 0 ? [a[j - 1], a[j], b[j], b[j - 1]] : [b[j - 1], b[j], a[j], a[j - 1]];
      if ((i + j) % 2) { face(q[0], q[1], q[2]); face(q[0], q[2], q[3]); } else { face(q[0], q[1], q[3]); face(q[1], q[2], q[3]); }
    }
  }
  // One ring for every few metres, so that each stays small and simple.
  const rings = [], every = Math.round(3 / step);
  for (let i = 0; i + 1 < points.length; i += every) {
    const j = Math.min(points.length - 1, i + every), ring = [];
    if (columns.slice(i, j + 1).every(({ end }) => !end)) continue; // still under the ground
    for (const [k, far] of [[i, 0], [j, 0], [j, 1], [i, 1]]) { const p = points[k], d = far ? Math.max(columns[k].end, 0.3) : -0.1; ring.push(p.x + p.nx * d, p.z + p.nz * d); }
    rings.push(ring);
  }
  return rings;
}
