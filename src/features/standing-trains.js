// Trains that stand at the platforms of the Central Station (T24), as on nearly every photograph of it: a regional train in white and blue, a grey one with a black rubber frame round its
// flat front, and a long low express with a pointed nose. Shapes and colours are off photographs of 2024 (only looked at); no names, no marks. They wait there all day: nothing drives.

const RAIL = 0.24;                     // m from the ground to the top of a rail, as in track-beds.js
const LOW = 0.38, SKIRT = 0.92;        // m over the rails: the lower edge of a body, and where it begins over the bogies
const HALF = 1.46;                     // m, half as wide as a body
const GAP = 0.7;                       // m between two cars
const CLEAR = 2.6;                     // m from the buffers of the stop to the nose
const SEEN = 1500;                     // m from the camera
// Half a cross-section, from the skirt to the ridge: [out of HALF, m over the rails]
const SHAPE = [[0.93, LOW], [0.97, SKIRT], [1, 1.25], [1, 1.75], [0.995, 2.05], [0.975, 2.78], [0.95, 3.1], [0.86, 3.5], [0.62, 3.82], [0.3, 3.94], [0, 3.97]];
const ROWS = SHAPE.length - 1, SILL = 4, TOP = 3.97; // SILL: the row with the windows
const DARK = '#15181b', IRON = '#2a2928', GREY = '#8b8f92', RED = '#ff2a18', WHITE = '#fff4dc';

const PAINT = {
  regional: { cars: 4, long: 18.2, nose: 2.6, tip: [0.86, 0.8, 0.9], side: '#dfe3e5', skirt: '#4b5358', roof: '#b9c0c4', stripe: '#3f93b8', door: '#3f93b8', front: '#dfe3e5', doors: [0.27, 0.73], window: 1.75 },
  grey: { cars: 3, long: 25.6, nose: 0.55, tip: [0.96, 0.96, 0], side: '#a9a69f', skirt: '#4a4a49', roof: '#8f8f8b', stripe: '#a9a69f', door: '#5b5a62', front: '#131415', doors: [0.14, 0.86], window: 1.9 },
  express: { cars: 6, long: 24.6, nose: 5.4, tip: [0.6, 0.27, 1.4], side: '#b4b8ba', skirt: '#6c7175', roof: '#8d9295', stripe: '#6f777c', door: '#a1a6a8', front: '#33393e', doors: [0.09], window: 1.45 },
};
// Which train stands before the buffer stops, from the southernmost track to the northernmost; null: the track is free.
const AT = ['regional', null, 'grey', 'regional', null, 'express', 'regional', null, 'express', null, 'regional', 'grey', null, 'regional', null];

export default {
  name: 'standing-trains',
  order: 9.5, // after train-platforms.js, which knows where the tracks end
  async init(ctx) {
    const stops = ctx.trainPlatforms?.stops;
    if (!stops?.length) return;
    const { segments } = await ctx.load('roads'), rails = segments.filter((s) => s.t === 'rail' && s.c === 'standard_gauge' && !s.tu).map(({ p }) => Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] / 10, -p[2 * i + 1] / 10]));
    const { THREE } = ctx, places = new Map(), trains = [];
    [...stops].sort((a, b) => b.z - a.z).forEach((stop, i) => {
      const name = AT[i], look = PAINT[name];
      if (!look) return;
      const cars = [], step = look.long + GAP, path = pathFrom(stop.line, rails, stop.m + CLEAR + look.cars * step + 1);
      for (let k = 0; k < look.cars; k++) {
        const a = pointOn(path, stop.m + CLEAR + k * step), b = pointOn(path, stop.m + CLEAR + k * step + look.long);
        if (!a || !b) break; // the track is shorter
        cars.push([a, b]);
      }
      if (cars.length < 2) { console.warn(`standing-trains: no room before the stop at ${stop.x.toFixed(0)},${stop.z.toFixed(0)}`); return; }
      cars.forEach(([a, b], k) => {
        const last = k === cars.length - 1, kind = `${name} ${last ? 'head' : k ? 'middle' : 'tail'}`;
        if (!places.has(kind)) places.set(kind, []);
        places.get(kind).push(last ? [b, a] : [a, b]); // the nose of the last one looks away from the station
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * HALF, nz = ((b[0] - a[0]) / l) * HALF;
        ctx.addCollider(Float64Array.of(a[0] + nx, a[1] + nz, b[0] + nx, b[1] + nz, b[0] - nx, b[1] - nz, a[0] - nx, a[1] - nz), 'train');
      });
      trains.push({ name, cars });
    });
    const group = new THREE.Group(), material = paint(ctx), m = new THREE.Matrix4(), along = new THREE.Vector3(), across = new THREE.Vector3(), up = new THREE.Vector3(), at = new THREE.Vector3();
    group.name = 'standing-trains';
    for (const [kind, list] of places) {
      const [name, part] = kind.split(' '), mesh = new THREE.InstancedMesh(car(THREE, PAINT[name], part), material, list.length);
      list.forEach(([a, b], i) => {
        const y = ([x, z]) => ctx.heightAt(x, z) + RAIL;
        at.set(a[0], y(a), a[1]);
        along.set(b[0], y(b), b[1]).sub(at).normalize();
        across.set(-along.z, 0, along.x).normalize();
        up.crossVectors(across, along);
        mesh.setMatrixAt(i, m.makeBasis(along, up, across).setPosition(at));
      });
      mesh.name = `standing-train ${kind}`; mesh.castShadow = mesh.receiveShadow = true; mesh.userData.maxDist = SEEN;
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    ctx.scene.add(group);
    ctx.standingTrains = trains;
    ctx.stats.standingTrains = trains.length;
  },
};

/** The track from its end on, over the points to the straightest next one, until it is `far` metres long. */
function pathFrom(line, rails, far) {
  const path = [...line], used = new Set();
  let long = 0;
  for (let i = 1; i < path.length; i++) long += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  while (long < far) {
    const [p, q] = path.slice(-2), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let best = null, turn = 0.9;
    for (const r of rails) for (const back of [false, true]) {
      const o = back ? r.toReversed() : r;
      if (used.has(r) || Math.hypot(o[0][0] - q[0], o[0][1] - q[1]) > 0.15) continue;
      const dx = o[1][0] - o[0][0], dz = o[1][1] - o[0][1], cos = (dx * (q[0] - p[0]) + dz * (q[1] - p[1])) / (Math.hypot(dx, dz) * l);
      if (cos > turn) { turn = cos; best = [r, o]; }
    }
    if (!best) break;
    used.add(best[0]);
    for (let i = 1; i < best[1].length; i++) { path.push(best[1][i]); long += Math.hypot(path.at(-1)[0] - path.at(-2)[0], path.at(-1)[1] - path.at(-2)[1]); }
  }
  return path;
}

function pointOn(path, m) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (m <= l) return [a[0] + ((b[0] - a[0]) * m) / l, a[1] + ((b[1] - a[1]) * m) / l];
    m -= l;
  }
  return null;
}

/** One car, its nose (if it has one) at x = 0, x along it, y over the rails, z across. part: 'tail' and 'head' have a nose, with red or white lamps. */
function car(THREE, look, part) {
  const at = [], normal = [], colour = [], glow = [], tints = new Map();
  const put = (p, n, hex, lit) => {
    if (!tints.has(hex)) tints.set(hex, new THREE.Color(hex).toArray());
    at.push(...p); normal.push(...n); colour.push(...tints.get(hex)); glow.push(lit);
  };
  /** Corners counter-clockwise, seen from outside. lit: 0 paint, 1 a pane, 2 a lamp. */
  const quad = (c, hex, lit = 0, normals = null) => {
    const [a, b, , d] = c, u = [0, 1, 2].map((i) => b[i] - a[i]), v = [0, 1, 2].map((i) => d[i] - a[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
    for (const i of [0, 1, 2, 0, 2, 3]) put(c[i], normals?.[i] ?? n.map((o) => o / l), hex, lit);
  };
  const box = (x0, x1, y0, y1, z0, z1, hex, lit = 0) => {
    quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], hex, lit); quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], hex, lit);
    quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], hex, lit); quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], hex, lit);
    quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], hex, lit); quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], hex, lit);
  };
  const { long, nose, tip } = look, ended = part !== 'middle', from = ended ? nose : 0, lamp = part === 'tail' ? RED : WHITE;
  const bogies = [ended ? nose + 2.2 : 2.9, long - 2.9], inBogie = (x) => bogies.some((b) => Math.abs(x - b) < 1.75);

  // Where the sides change along the car: nose, doors with their seams, windows with the posts between them.
  const cabin = ended ? from + 1.3 : 0.5, doors = look.doors.map((d) => long * d + (ended && d < 0.5 ? from * 0.5 : 0)).map((x) => [x - 0.68, x + 0.68]), cuts = new Set([from, long, cabin, long - 0.5]);
  for (const [a, b] of doors) for (const x of [a - 0.05, a, a + 0.2, (a + b) / 2 - 0.1, (a + b) / 2 - 0.02, (a + b) / 2 + 0.02, (a + b) / 2 + 0.1, b - 0.2, b, b + 0.05]) cuts.add(x);
  for (const b of bogies) { cuts.add(b - 1.75); cuts.add(b + 1.75); }
  const panes = [], free = doors.reduce((runs, [a, b]) => runs.flatMap(([p, q]) => [[p, a - 0.35], [b + 0.35, q]]), [[cabin, long - 0.5]]).filter(([p, q]) => q - p > 1);
  for (const [p, q] of free) {
    const n = Math.max(1, Math.round((q - p) / look.window)), w = (q - p) / n;
    for (let i = 0; i < n; i++) { panes.push([p + i * w + 0.07, p + (i + 1) * w - 0.07]); cuts.add(p + i * w + 0.07).add(p + (i + 1) * w - 0.07); }
    cuts.add(p).add(q);
  }
  const NOSE = 10, xs = [...(ended ? Array.from({ length: NOSE }, (_, i) => (from * i) / NOSE) : []), ...[...cuts].filter((x) => x >= from).sort((a, b) => a - b)];
  const inside = (list, x) => list.some(([a, b]) => x > a && x < b);

  // The skin, as a grid: one ring of points in each place, from the skirt on one side over the roof to the other.
  const ring = [...SHAPE.map(([v, h]) => [v * HALF, h]), ...SHAPE.slice(0, -1).reverse().map(([v, h]) => [-v * HALF, h])], [slim, low, lean] = tip;
  const skin = xs.map((x) => ring.map(([v, h]) => {
    if (x >= from) return [x, h, v];
    const t = x / from, full = Math.sqrt(1 - (1 - t) ** 2), k = low + (1 - low) * (nose > 4 ? Math.sin((t * Math.PI) / 2) ** 1.15 : full); // how high, out of all of it
    return [x + lean * ((h - LOW) / (TOP - LOW)) * (1 - t), LOW + (h - LOW) * k, v * (slim + (1 - slim) * full)];
  }));
  const normals = skin.map((r, i) => r.map((_, j) => {
    const a = skin[Math.max(0, i - 1)][j], b = skin[Math.min(skin.length - 1, i + 1)][j], c = r[Math.max(0, j - 1)], d = r[Math.min(r.length - 1, j + 1)];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]], n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...n) || 1;
    return n.map((o) => -o / l);
  }));
  for (let i = 1; i < xs.length; i++) for (let j = 0; j < 2 * ROWS; j++) {
    const row = j < ROWS ? j : 2 * ROWS - 1 - j, x = (xs[i - 1] + xs[i]) / 2;
    if (row === 0 && inBogie(x)) continue;
    let hex = row === 0 ? look.skirt : row >= 7 ? look.roof : look.side, lit = 0;
    if (x < from) { // the nose
      const t = x / from;
      hex = row === 0 ? look.skirt : look.front;
      if (nose < 1) hex = look.front;
      else if (nose < 4 ? row >= SILL && t < 0.75 : row >= 6 && t > 0.42 && t < 0.86) { hex = DARK; lit = 0.05; } // the windscreen
      else if (row === 2 && (nose < 4 ? t < 0.2 : t > 0.1 && t < 0.3)) { hex = lamp; lit = 2; }
    } else if (inside(doors, x) && row >= 1 && row <= 5) {
      const [a, b] = doors.find(([p, q]) => x > p && x < q), half = Math.abs(x - (a + b) / 2);
      hex = half < 0.02 ? DARK : look.door;
      if (row >= 3 && row <= SILL && half > 0.1 && half < 0.48) { hex = DARK; lit = 1; }
    } else if (inside(doors.map(([a, b]) => [a - 0.05, b + 0.05]), x) && row >= 1 && row <= 5) hex = DARK;
    else if (row === SILL && x > from + 0.4) { hex = DARK; lit = inside(panes, x) ? 1 : 0; } // one dark band, with panes in it
    else if (row === 6 || row === 1) hex = look.stripe;
    const c = [[i - 1, j], [i, j], [i, j + 1], [i - 1, j + 1]];
    quad(c.map(([s, r]) => skin[s][r]), hex, lit, c.map(([s, r]) => normals[s][r]));
  }
  // Both ends, row by row, and the floor.
  for (const [r, hex, turned] of [[skin[0], ended ? look.front : IRON, false], [skin.at(-1), IRON, true]]) for (let j = 0; j < ROWS; j++) {
    const c = [r[2 * ROWS - j], r[j], r[j + 1], r[2 * ROWS - j - 1]];
    quad(turned ? c.reverse() : c, hex);
  }
  quad([[0, SKIRT, -1.2], [long, SKIRT, -1.2], [long, SKIRT, 1.2], [0, SKIRT, 1.2]], IRON);
  if (ended && nose < 1) { // the flat front: a pane in the frame, lamps under it, the coupling
    box(-0.03, 0.05, 1.95, 3.35, -0.72, 0.72, '#20262b', 0.05);
    box(-0.02, 0.05, 1.15, 1.85, -0.62, 0.62, '#24272a');
    for (const z of [-0.78, 0.78]) box(-0.05, 0.05, 1.32, 1.52, z - 0.1, z + 0.1, lamp, 2);
  }
  if (ended) box(-0.12, 0.6, 0.62, 0.9, -0.2, 0.2, IRON);
  if (part !== 'head') box(long - 0.02, long + GAP + 0.02, 0.75, 3.55, -1.18, 1.18, '#1b1c1d'); // the bellows to the next car
  for (const b of bogies) { // frames, axles and wheels
    box(b - 1.55, b + 1.55, 0.42, 0.72, -1.12, -1, IRON); box(b - 1.55, b + 1.55, 0.42, 0.72, 1, 1.12, IRON); box(b - 0.35, b + 0.35, 0.4, SKIRT, -1.1, 1.1, IRON);
    for (const x of [b - 1.2, b + 1.2]) for (const z of [-0.8, 0.68]) wheel(x, z, z + 0.12);
  }
  function wheel(x, z0, z1) {
    const R = 0.44, N = 14, rim = Array.from({ length: N + 1 }, (_, i) => [x + R * Math.cos((2 * Math.PI * i) / N), R + R * Math.sin((2 * Math.PI * i) / N)]);
    for (let i = 0; i < N; i++) {
      const [a, b] = [rim[i], rim[i + 1]];
      quad([[...a, z1], [...a, z0], [...b, z0], [...b, z1]], '#77736d');
      quad([[x, R, z1], [...a, z1], [...b, z1], [...b, z1]], '#4a423b');
      quad([[x, R, z0], [...b, z0], [...a, z0], [...a, z0]], '#4a423b');
    }
  }
  // On the roof: coolers and lockers, and on every end car the frame that takes the current from the wire.
  for (const [a, b, w, h] of [[0.42, 0.56, 0.75, 0.24], [0.6, 0.7, 0.6, 0.17], [0.82, 0.93, 0.75, 0.22]]) box(long * a, long * b, TOP - 0.12, TOP + h, -w, w, GREY);
  if (part === 'head') {
    const x = long * 0.77, y = TOP + 0.12;
    for (const z of [-0.5, 0.5]) { box(x - 0.7, x + 0.7, y, y + 0.05, z - 0.03, z + 0.03, IRON); bar([x + 0.6, y, z * 0.9], [x - 0.75, y + 0.6, z * 0.6], 0.035); bar([x - 0.75, y + 0.6, z * 0.6], [x + 0.1, 5.18, z * 0.5], 0.025); }
    box(x - 0.05, x + 0.25, 5.18, 5.22, -0.8, 0.8, IRON);
  }
  function bar([x0, y0, z0], [x1, y1, z1], r) {
    const p = [[x0, y0 - r, z0 - r], [x0, y0 - r, z0 + r], [x0, y0 + r, z0 + r], [x0, y0 + r, z0 - r]], q = p.map(([x, y, z]) => [x + x1 - x0, y + y1 - y0, z + z1 - z0]);
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; quad(x1 > x0 ? [p[i], q[i], q[k], p[k]].reverse() : [p[i], q[i], q[k], p[k]], IRON); }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, n] of [['position', at, 3], ['normal', normal, 3], ['color', colour, 3], ['glow', glow, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  return g;
}

/** Paint, and panes that mirror the sky by day and are lit from inside by night. */
function paint(ctx) {
  const material = new ctx.THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.05 }), night = ctx.sky?.uniforms?.night ?? { value: 0 };
  material.onBeforeCompile = (s) => {
    s.uniforms.night = night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night;\nvarying float vGlow;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (vGlow > 0.02) roughnessFactor = 0.08;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow > 1.5 ? diffuseColor.rgb * (0.7 + 1.6 * night) : min(vGlow, 1.0) * vec3(1.0, 0.9, 0.72) * (0.05 + 0.62 * night);');
  };
  material.customProgramCacheKey = () => 'standing-trains';
  return material;
}
