// Nordstan's indoor streets and the square in the middle, as wide and high as they are: a white ceiling with two rows of
// roof lights and small lamps, two storeys of shop fronts, a pale stone floor with dark bands, galleries round the square.
// Read off photos of 2009 and 2024; where each shop stands, and what the upper windows show, is invented.
// The houses around are landmarks/nordstan.js. The shop fronts themselves come from shops.js, which finds them in ctx.indoorFronts.
//
// It is lit by its own lamps and the sky through the roof, the same all over, so the light is part of the colours: no lamps
// or shadows to work out, and the floor mirrors the ceiling by asking the same function what is up there.
import { likeMesh } from '../core/warm-programs.js';
import { hash01, pointInRing, distSqToSegment, ringBounds } from '../core/geo.js';

const ORIGIN = [130, -150], TURN = (15.9 * Math.PI) / 180, C = Math.cos(TURN), S = Math.sin(TURN);
/** The site's own axes, as in landmarks/nordstan.js: a along Postgatan to the east, b towards the canal. */
const local = (x, z) => [(x - ORIGIN[0]) * C - (z - ORIGIN[1]) * S, (x - ORIGIN[0]) * S + (z - ORIGIN[1]) * C];
const world = (a, b) => [ORIGIN[0] + a * C + b * S, ORIGIN[1] - a * S + b * C];

const FLOOR = 0.17, HIGH = 7.9;   // m above the ground: the floor, just over the paving, and the ceiling where Postgatan comes in
const DOOR = [46, -100];          // there: the ceiling is level, just under the roofs that landmarks/nordstan.js measures from this spot
const LOW = 3.75;                 // the way through the car park
const SIGN = 3.6, UPPER = 4.45;   // top of the shops' name boards; the windows over them start here
const GALLERY = [4.05, 4.4, 3.3]; // under and upper side, and how far it reaches into the square
const OUT = 0.5;                  // m the fronts stand in front of the houses, whose columns are hidden behind them
const CLEAR = OUT + 0.6;          // m from a wall for the bike
const VIEW = 170;                 // m from the middle: nothing of it can be seen from further away

// Floors, each [corners], the street's axis, its middle line, half its width. `b` streets run north to south.
const WAYS = [
  { ring: [[-92.9, 20.3], [-13.3, 17], [-13.3, 31], [-92.9, 30.5]], axis: 'a', mid: 25, half: 5.2 },
  { ring: [[-13.3, 17], [11.8, 20.5], [11.8, 31.5], [-13.3, 31]], axis: 'a', mid: 25.4, half: 5.6 },
  { ring: [[11.8, 20.5], [110.3, 20.6], [110.7, 31], [11.8, 31.5]], axis: 'a', mid: 25.8, half: 5.2 },
  { ring: [[-12.5, -79.1], [13.2, -75.9], [11.8, 20.5], [-13.3, 17]], axis: 'b', mid: 0, half: 12.6, square: true },
  { ring: [[-5.1, 31], [5, 31.4], [5.1, 78.7], [-5.5, 78.5]], axis: 'b', mid: 0, half: 5.1 },
  { ring: [[-71, 80.8], [-5.5, 78.5], [-4, 88.1], [-64.7, 90]], axis: 'a', mid: 84.2, half: 4.8 },
  { ring: [[-5.5, 78.5], [5.1, 78.7], [6.2, 87.7], [-4, 88.1]], axis: 'b', mid: 0.4, half: 5.1 },
  { ring: [[5.1, 78.7], [64.4, 78.5], [64.7, 86.2], [6.2, 87.7]], axis: 'a', mid: 82.8, half: 4.2 },
  { ring: [[-4, 88.1], [6.2, 87.7], [5.8, 141.2], [-4, 141]], axis: 'b', mid: 1, half: 5 },
  { ring: [[-12.5, -91.3], [13.2, -91.9], [13.2, -75.9], [-12.5, -79.1]], axis: 'a', mid: -83.7, half: 8.3 },
  { ring: [[13.2, -91.9], [30.2, -92.3], [29.8, -79.1], [13.2, -75.9]], axis: 'a', mid: -83.7, half: 8.3 },
  { ring: [[-1.4, -173.4], [4.4, -173.4], [3.4, -91.6], [-2.2, -91.6]], axis: 'b', mid: 1, half: 2.9, low: true },
];

const STONE = '#c9c6bd', GREY = '#a3a5a2', OAK = '#a48a6a', DARK = '#33363a', PALE = '#dedcd5';
// The walls of the streets, from corner to corner, each with the skin of the house behind it. `sides`: which way it looks.
const WALLS = [
  [[-92.6, 20.3], [-13.3, 17], [0, 1], GREY, 'glass'], [[-92.6, 30.5], [-5.1, 31.1], [0, -1], STONE, 'glass'],
  [[5, 31.5], [110.4, 31], [0, -1], OAK, 'panel'], [[11.8, 20.5], [110, 20.6], [0, 1], PALE, 'poster'],
  [[-13.3, 17], [-12.5, -79.1], [1, 0], GREY, 'glass', true], [[11.8, 20.5], [13.2, -75.9], [-1, 0], PALE, 'glass', true],
  [[-5.1, 31.1], [-5.5, 78.5], [1, 0], STONE, 'poster'], [[5, 31.5], [5.1, 78.7], [-1, 0], OAK, 'panel'],
  [[-70.4, 80.8], [-5.5, 78.5], [0, 1], STONE, 'glass'], [[-64.5, 90], [-4, 88.1], [0, -1], PALE, 'panel'],
  [[5.1, 78.7], [64.1, 78.5], [0, 1], OAK, 'poster'], [[6.2, 87.7], [64.4, 86.2], [0, -1], GREY, 'glass'],
  [[-4, 88.1], [-4, 140.8], [1, 0], PALE, 'panel'], [[6.2, 87.7], [5.8, 141], [-1, 0], STONE, 'glass'],
  [[-12.3, -91.3], [-2.2, -91.6], [0, 1], PALE, 'poster'], [[3.4, -91.6], [30, -92.3], [0, 1], PALE, 'panel'], [[13.2, -75.9], [29.6, -79.1], [0, -1], GREY, 'panel'],
];
for (const wall of WALLS) { // square to the wall itself, or its shops would stand askew in it
  const [[a, b], [c, d], [i, j]] = wall, l = Math.hypot(c - a, d - b), side = Math.sign((b - d) * i + (c - a) * j);
  wall[2] = [side * (b - d) / l, side * (c - a) / l];
}
// The houses' own corners, where two of those walls meet round one.
const CORNERS = [[-5.1, 31.1, STONE], [5, 31.5, OAK], [-13.3, 17, GREY], [11.8, 20.5, PALE], [-5.5, 78.5, STONE], [5.1, 78.7, OAK], [-4, 88.1, PALE], [6.2, 87.7, GREY], [13.2, -75.9, PALE]];
// Where the streets come out: glass from corner to corner, with doors at the third point.
const ENDS = [
  [[-92.9, 20.3], [-92.9, 30.5], [-93.6, 28]], [[110.3, 20.6], [110.7, 31], [110.5, 27.7]], [[-71, 80.8], [-64.7, 90], [-68.9, 85]], [[64.4, 78.5], [64.7, 86.2], [64.5, 82.4]],
  [[-4, 141], [5.8, 141.2], [0.8, 141.3]], [[-12.5, -79.1], [-12.5, -91.3], [-13.2, -80.8]], [[30.2, -92.3], [29.8, -79.1], [30.2, -85.6]],
];
const TRADES = ['mode', 'mode', 'optiker', 'mode', 'elektronik', 'inredning', 'mode', 'apotek', 'kafe', 'bok', 'mode', 'leksaker', 'livs', 'frisor', 'mode', 'snabbmat', 'blommor', 'bank', 'cykel', 'resa'];

export default {
  name: 'nordstan-inside',
  order: 22, // after passages.js, which leaves this house to us
  async init(ctx) {
    const { THREE } = ctx, { buildings } = await ctx.load('buildings');
    const house = buildings.find((b) => b.n === 'Nordstan');
    if (!house) return;
    const ways = WAYS.map((w) => ({ ...w, world: Float64Array.from(w.ring.flatMap(([a, b]) => world(a, b))) }));
    const box = ringBounds(ways.flatMap((w) => [...w.world])); // asked for every plant and lamp of the city
    const wayAt = (x, z) => (x < box.minx || x > box.maxx || z < box.minz || z > box.maxz ? undefined : ways.find((w) => pointInRing(x, z, w.world)));
    const line = ([p, q]) => [...world(...p), ...world(...q)], solid = [...WALLS, ...ENDS].map(line);
    // The bike has the full width of the streets; passages.js lets it in and out through the doors.
    ctx.addPassRule((x, z, c) => c.data === house && !!wayAt(x, z) && !solid.some(([ax, az, bx, bz]) => distSqToSegment(x, z, ax, az, bx, bz) < CLEAR * CLEAR));
    ctx.addRoof((x, z) => { const w = wayAt(x, z); if (!w) return null; const y = ctx.heightAt(x, z); return { under: w.low ? y + LOW : ceiling(ctx), top: y + house.h / 10 }; });
    ctx.indoorFronts = fronts(ctx);
    ctx.indoors = (x, z) => !!wayAt(x, z); // no street lamps there
    /** How far the floor of these streets lies above ctx.heightAt; 0: not in here. */
    ctx.indoorFloor = (x, z) => (wayAt(x, z) ? FLOOR : 0);

    const photo = ctx.materials.use(['granite-slabs']), zero = { value: 0 };
    const material = insideMaterial(THREE, ctx.sky?.uniforms?.night ?? zero, photo);
    ctx.prepare(likeMesh(material));
    const things = furniture();
    for (const { ring } of things) ctx.addCollider(Float64Array.from(ring.flatMap(([a, b]) => world(a, b))), 'landmark');
    let job = null, mesh = null;
    ctx.onUpdate(() => {
      const { x, z } = ctx.camera.position, near = Math.hypot(x - ORIGIN[0], z - ORIGIN[1]) < VIEW;
      if (mesh) { mesh.visible = near; return; }
      if (!near) return;
      job ??= shape(ctx, things);
      ctx.spare(() => {
        const step = job.next();
        if (!step.done) return false;
        mesh = new THREE.Mesh(step.value.geometry(THREE), material);
        mesh.name = 'nordstan-inside'; mesh.matrixAutoUpdate = false;
        ctx.stats.nordstanInsideTriangles = mesh.geometry.index.count / 3;
        ctx.scene.add(mesh);
        return true;
      }, 2);
    });
  },
};

const ceiling = (ctx) => ctx.heightAt(...DOOR) + FLOOR + HIGH;

/** Evenly spaced bays along a wall, clear of its corners. */
function bays([p, q], pitch) {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round((len - 1) / pitch)), w = (len - 1) / n;
  return { len, n, w, at: (t) => [p[0] + ((q[0] - p[0]) * t) / len, p[1] + ((q[1] - p[1]) * t) / len] };
}
const PITCH = 6.9;

/** Shop fronts for shops.js: place, direction, width and trade; never the same trade twice in a row. */
function fronts(ctx) {
  const out = [];
  WALLS.forEach((wall, i) => {
    const { n, w, at } = bays(wall, PITCH), [nx, nz] = [wall[2][0] * C + wall[2][1] * S, -wall[2][0] * S + wall[2][1] * C];
    for (let k = 0; k < n; k++) {
      const [a, b] = at(0.5 + w * (k + 0.5)), [x, z] = world(a + wall[2][0] * OUT, b + wall[2][1] * OUT);
      out.push({ x, z, nx, nz, w: Math.min(7, w - 0.62), y: ctx.heightAt(x + nx, z + nz) + FLOOR, type: TRADES[(i * 7 + k * 3 + Math.floor(k / 5)) % TRADES.length] });
    }
  });
  return out;
}

/** What stands on the floor, as rings that stop the bike: round tubs with a tree, benches, bins, and the escalator. */
function furniture() {
  const out = [], box = (a, b, da, db) => [[a - da, b - db], [a + da, b - db], [a + da, b + db], [a - da, b + db]];
  const add = (kind, a, b, da, db, more) => out.push({ kind, a, b, da, db, ring: box(a, b, da, db), ...more });
  for (const b of [-62, -44, -8]) for (const s of [-1, 1]) if (s < 0 || b !== -44) { add('tub', s * 5.6, b, 0.75, 0.75); add('bench', s * 5.6, b + 2.4, 0.3, 1.1); add('bench', s * 5.6, b - 2.4, 0.3, 1.1); }
  add('stairs', 7.9, -36, 1.1, 8.6);
  add('desk', -5.4, -26, 1.6, 2.6);
  for (const [a, b] of [[-70, 22.3], [-46, 28.6], [-28, 21.3], [33.4, 28.9], [52, 23], [76, 28.7], [96, 23], [-3, 44], [3.1, 60], [-2.9, 72], [-52, 87], [-30, 81.6], [26, 81], [48, 85], [-2, 104], [4, 122], [16, -89], [-9.5, -88]]) add('bin', a, b, 0.28, 0.28);
  for (const [a, b] of [[-58, 28.2], [40, 22.9], [89.1, 28.9], [-3.2, 52], [-40, 86.9], [36, 80.8]]) add('tub', a, b, 0.7, 0.7);
  return out;
}

// What a surface is, see the shader.
const PLAIN = 0, CEILING = 1, STONES = 3, POSTER = 4, ROOM = 5, LAMP = 6;

/** Growing lists of quads in the site's axes. */
class Quads {
  constructor(ctx) { this.ctx = ctx; this.pos = []; this.nor = []; this.col = []; this.at = []; this.surf = []; this.idx = []; this.c = new ctx.THREE.Color(); }
  /** Four corners [a, y, b] in order round, seen from the side `n` = [a, y, b] points to; at: two numbers per corner; surf: kind and what it needs. */
  quad(hex, corners, n, at = null, surf = [PLAIN, 0, 0, 0]) {
    const first = this.pos.length / 3, c = this.c.set(hex), [p, q, r] = corners;
    const u = [0, 1, 2].map((i) => q[i] - p[i]), v = [0, 1, 2].map((i) => r[i] - p[i]);
    const turn = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2];
    corners.forEach(([a, y, b], i) => {
      const [x, z] = world(a, b);
      this.pos.push(x, y, z); this.nor.push(n[0] * C + n[2] * S, n[1], -n[0] * S + n[2] * C);
      this.col.push(c.r, c.g, c.b); this.at.push(...(at ? at[i] : [0, 0])); this.surf.push(...surf);
    });
    if (turn > 0) this.idx.push(first, first + 1, first + 2, first, first + 2, first + 3); else this.idx.push(first, first + 2, first + 1, first, first + 3, first + 2);
  }
  box(hex, a0, a1, y0, y1, b0, b1, under = true) {
    this.quad(hex, [[a0, y1, b0], [a1, y1, b0], [a1, y1, b1], [a0, y1, b1]], [0, 1, 0]);
    if (under) this.quad(hex, [[a0, y0, b0], [a1, y0, b0], [a1, y0, b1], [a0, y0, b1]], [0, -1, 0]);
    for (const [b, s] of [[b0, -1], [b1, 1]]) this.quad(hex, [[a0, y0, b], [a1, y0, b], [a1, y1, b], [a0, y1, b]], [0, 0, s]);
    for (const [a, s] of [[a0, -1], [a1, 1]]) this.quad(hex, [[a, y0, b0], [a, y0, b1], [a, y1, b1], [a, y1, b0]], [s, 0, 0]);
  }
  tube(hex, a, b, r0, r1, y0, y1, n = 10) {
    const p = (i, r) => [a + Math.cos((i * 2 * Math.PI) / n) * r, b + Math.sin((i * 2 * Math.PI) / n) * r];
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * 2 * Math.PI / n, [p0, p1, q0, q1] = [p(i, r0), p(i + 1, r0), p(i, r1), p(i + 1, r1)];
      this.quad(hex, [[p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [q1[0], y1, q1[1]], [q0[0], y1, q0[1]]], [Math.cos(m), 0, Math.sin(m)]);
      if (i % 2 === 0) { const s = p(i + 2, r1); this.quad(hex, [[a, y1, b], [q0[0], y1, q0[1]], [q1[0], y1, q1[1]], [s[0], y1, s[1]]], [0, 1, 0]); }
    }
  }
  geometry(THREE) {
    const g = new THREE.BufferGeometry(), put = (name, list, n) => g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    put('position', this.pos, 3); put('normal', this.nor, 3); put('color', this.col, 3); put('aAt', this.at, 2); put('aSurf', this.surf, 4);
    g.setIndex(this.idx); g.computeBoundingSphere();
    return g;
  }
}

function* shape(ctx, things) {
  const q = new Quads(ctx), ground = (a, b) => ctx.heightAt(...world(a, b)) + FLOOR, lid = ceiling(ctx);
  for (const way of WAYS) { // floor and ceiling in pieces that follow the ground
    const { ring: [p0, p1, p2, p3], axis, mid, half, low, square } = way;
    const long = axis === 'a', mix = (s, t) => [0, 1].map((i) => (p0[i] * (1 - s) + p1[i] * s) * (1 - t) + (p3[i] * (1 - s) + p2[i] * s) * t);
    const n = Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2.5), m = Math.ceil(Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) / 2.5), high = low ? LOW : HIGH;
    const surf = [(long ? 0 : 8), half, high, low ? 2 : square ? 1 : 0], at = ([a, b]) => (long ? [a, b - mid] : [b, a - mid]);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const c = [mix(i / n, j / m), mix((i + 1) / n, j / m), mix((i + 1) / n, (j + 1) / m), mix(i / n, (j + 1) / m)], uv = c.map(at);
      q.quad('#ffffff', c.map(([a, b]) => [a, ground(a, b), b]), [0, 1, 0], uv, [surf[0] + STONES, ...surf.slice(1)]);
      q.quad('#ffffff', c.map(([a, b]) => [a, low ? ground(a, b) + LOW : lid, b]), [0, -1, 0], uv, [surf[0] + CEILING, ...surf.slice(1)]);
    }
    yield;
  }
  for (const [i, wall] of WALLS.entries()) { front(q, wall, i, ground, lid); yield; }
  for (const [p, r, gate] of ENDS) { // glazing bars, open at the doors
    const len = Math.hypot(r[0] - p[0], r[1] - p[1]), g = ground((p[0] + r[0]) / 2, (p[1] + r[1]) / 2), n = Math.round(len / 1.3), at = (t) => [p[0] + ((r[0] - p[0]) * t) / len, p[1] + ((r[1] - p[1]) * t) / len];
    for (let k = 0; k <= n; k++) { const [a, b] = at((len * k) / n), y = Math.hypot(a - gate[0], b - gate[1]) < 2.7 ? g + 3.95 : g; q.box('#7d7257', a - 0.05, a + 0.05, y, lid, b - 0.05, b + 0.05, false); }
    for (const y of [3.9, 5.9]) q.quad('#7d7257', [[p[0], g + y, p[1]], [r[0], g + y, r[1]], [r[0], g + y + 0.16, r[1]], [p[0], g + y + 0.16, p[1]]], [-Math.sign(p[0] + r[0] - 1) * Math.abs(r[1] - p[1]) / len || 0, 0, -Math.sign(p[1] + r[1]) * Math.abs(r[0] - p[0]) / len]);
  }
  tunnel(q, ground); yield;
  gallery(q, ground, lid); yield;
  for (const [a, b, hex] of CORNERS) { const g = ground(a, b), e = OUT + 0.44; q.box(hex, a - e, a + e, g - 0.4, lid, b - e, b + e, false); q.box('#3a3c3e', a - e - 0.02, a + e + 0.02, g - 0.4, g + 0.14, b - e - 0.02, b + e + 0.02, false); }
  for (const t of things) { stand(q, t, ground(t.a, t.b)); yield; }
  // Banners in pairs over the middle of the streets, and green signs for the way out.
  const g = ground(0, 0);
  for (const [a, b, long] of [[-72, 25, 1], [-50, 25, 1], [-28, 25, 1], [34, 25.8, 1], [58, 25.8, 1], [82, 25.8, 1], [0, 42, 0], [0, 58, 0], [-46, 84.4, 1], [-22, 84.2, 1], [22, 83, 1], [44, 82.8, 1], [1, 102, 0], [1, 122, 0]]) {
    for (const s of [-0.95, 0.95]) hang(q, a, b, long, s, g + 4.7, 1.05, 1.75, lid, hash01(a * 3 + b));
    exit(q, long ? a + 9 : a, long ? b : b + 8, long, g + 5.3, lid);
    yield;
  }
  return q;
}

/** Double-sided picture across the street on two wires. */
function hang(q, a, b, long, side, y, w, h, top, seed) {
  const p = (o) => (long ? [a, b + side + o] : [a + side + o, b]);
  for (const s of [-1, 1]) {
    const [l, r] = [p(-w / 2 * s), p(w / 2 * s)], n = long ? [s, 0, 0] : [0, 0, s];
    q.quad('#ffffff', [[l[0], y, l[1]], [r[0], y, r[1]], [r[0], y + h, r[1]], [l[0], y + h, l[1]]], n, [[0, 0], [1, 0], [1, 1], [0, 1]], [POSTER, w / h, 0.55, Math.floor(seed * 7) / 7]);
  }
  for (const o of [-w / 2 + 0.05, w / 2 - 0.05]) { const [x, z] = p(o); q.box('#2a2c2e', x - 0.008, x + 0.008, y + h, top, z - 0.008, z + 0.008, false); }
}
function exit(q, a, b, long, y, top) {
  const w = 0.36, h = 0.13, d = 0.05;
  const [da, db] = long ? [d, w] : [w, d];
  for (const s of [-1, 1]) q.quad('#0f8a4c', long ? [[a + s * d, y - h, b - w], [a + s * d, y - h, b + w], [a + s * d, y + h, b + w], [a + s * d, y + h, b - w]] : [[a - w, y - h, b + s * d], [a + w, y - h, b + s * d], [a + w, y + h, b + s * d], [a - w, y + h, b + s * d]], long ? [s, 0, 0] : [0, 0, s], null, [LAMP, 0, 0, 0]);
  q.box('#d9dad6', a - da - 0.01, a + da + 0.01, y + h, y + h + 0.05, b - db - 0.01, b + db + 0.01);
  q.box('#2a2c2e', a - 0.01, a + 0.01, y + h, top, b - 0.01, b + 0.01, false);
}

/** Everything of a wall but the shops: piers, the band over the name boards, and the upper storey. */
function front(q, wall, seed, ground, lid) {
  const [p, r, n, skin, style, deep] = wall, { len, n: count, w, at } = bays(wall, PITCH), dir = [(r[0] - p[0]) / len, (r[1] - p[1]) / len], N = [n[0], 0, n[1]];
  const g = ground((p[0] + r[0]) / 2 + n[0], (p[1] + r[1]) / 2 + n[1]), high = lid - g, top = high - 0.5;
  const at3 = (t, y, d) => { const [a, b] = at(t); return [a + n[0] * (OUT + d), g + y, b + n[1] * (OUT + d)]; };
  const face = (hex, t0, t1, y0, y1, d, uv = null, surf = undefined) => q.quad(hex, [at3(t0, y0, d), at3(t1, y0, d), at3(t1, y1, d), at3(t0, y1, d)], N, uv, surf);
  /** Stands out from the wall; ends and underside too. */
  const bar = (hex, t0, t1, y0, y1, d0, d1) => {
    face(hex, t0, t1, y0, y1, d1);
    q.quad(hex, [at3(t0, y0, d0), at3(t1, y0, d0), at3(t1, y0, d1), at3(t0, y0, d1)], [0, -1, 0]); q.quad(hex, [at3(t0, y1, d0), at3(t1, y1, d0), at3(t1, y1, d1), at3(t0, y1, d1)], [0, 1, 0]);
    for (const [t, s] of [[t0, -1], [t1, 1]]) q.quad(hex, [at3(t, y0, d0), at3(t, y0, d1), at3(t, y1, d1), at3(t, y1, d0)], [dir[0] * s, 0, dir[1] * s]);
  };
  face(DARK, 0, len, -0.4, UPPER, -0.3); // well behind the glass, or it shows through from afar
  bar(skin, 0, len, SIGN, UPPER, 0, 0.26);
  for (let k = 0; k <= count; k++) { const t = Math.min(len - 0.3, Math.max(0.3, 0.5 + w * k)); bar(skin, t - 0.24, t + 0.24, -0.4, high, 0, 0.42); bar('#3a3c3e', t - 0.25, t + 0.25, -0.4, 0.14, 0, 0.44); }
  bar(skin, 0, len, top, high, 0, 0.3);
  for (let k = 0; k < count; k++) {
    const t0 = 0.74 + w * k, t1 = 0.26 + w * (k + 1), luck = hash01(seed * 131 + k * 17), kind = deep || luck < 0.5 ? style : luck < 0.72 ? 'glass' : luck < 0.88 ? 'poster' : 'panel', d = 0.08;
    if (kind === 'glass') {
      face('#ffffff', t0, t1, UPPER, top, d, [[0, 0], [t1 - t0, 0], [t1 - t0, top - UPPER], [0, top - UPPER]], [ROOM, t1 - t0, top - UPPER, hash01(seed * 57 + k)]);
      for (let i = 0; i <= 4; i++) { const t = t0 + ((t1 - t0) * i) / 4; face(DARK, Math.max(t0, t - 0.03), Math.min(t1, t + 0.03), UPPER, top, d + 0.04); }
      for (const y of [UPPER, UPPER + 0.95, top - 0.06]) face(DARK, t0, t1, y, y + 0.06, d + 0.045);
    } else if (kind === 'poster') { // pictures lit from behind
      face(DARK, t0, t1, UPPER, top, d);
      const m = 2, s = (t1 - t0) / m;
      for (let i = 0; i < m; i++) face('#ffffff', t0 + s * i + 0.12, t0 + s * (i + 1) - 0.12, UPPER + 0.12, top - 0.12, d + 0.06, [[0, 0], [1, 0], [1, 1], [0, 1]], [POSTER, (s - 0.24) / (top - UPPER - 0.24), 0.95, hash01(seed * 23 + k * 5 + i)]);
    } else { // upright boards
      const m = Math.round((t1 - t0) / 0.42), s = (t1 - t0) / m, hex = luck < 0.93 && skin === OAK ? '#6e2c2a' : skin === PALE ? '#b9b7b0' : '#4a4d50';
      face(DARK, t0, t1, UPPER, top, d);
      for (let i = 0; i < m; i++) face(hex, t0 + s * i + 0.025, t0 + s * (i + 1) - 0.025, UPPER + 0.03, top - 0.03, d + 0.05);
    }
  }
}

/** The way through the car park: white panels with lit pictures. */
function tunnel(q, ground) {
  const [p0, p1, p2, p3] = WAYS[WAYS.length - 1].ring;
  for (const [p, r, s] of [[p0, p3, 1], [p1, p2, -1]]) for (let k = 0, n = 34; k < n; k++) {
    const at = (t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t], [a0, b0] = at((k + 0.004) / n), [a1, b1] = at((k + 0.996) / n), y0 = ground(a0, b0), y1 = ground(a1, b1), N = [s, 0, 0];
    const face = (hex, lo, hi, d, uv, surf) => q.quad(hex, [[a0 + s * d, y0 + lo, b0], [a1 + s * d, y1 + lo, b1], [a1 + s * d, y1 + hi, b1], [a0 + s * d, y0 + hi, b0]], N, uv, surf);
    if (!k) q.quad('#a5a39c', [[p[0] - s * 0.05, y0 - 0.4, p[1]], [r[0] - s * 0.05, y0 - 0.4, r[1]], [r[0] - s * 0.05, y0 + 5, r[1]], [p[0] - s * 0.05, y0 + 5, p[1]]], N); // behind the joints
    face('#3a3c3e', -0.4, 0.16, 0.02); face('#d3d1ca', 0.16, LOW, 0);
    if (k % 5 === 2) face('#ffffff', 0.75, 2.65, 0.05, [[0, 0], [1, 0], [1, 1], [0, 1]], [POSTER, 1.2, 0.95, hash01(k * 7 + s)]);
  }
}

/** Galleries along both sides of the square: a white slab on round columns, a glass rail, and tables behind it. */
function gallery(q, ground, lid) {
  const [y0, y1, out] = GALLERY, B0 = -73, B1 = 14, g = ground(0, -30);
  for (const s of [-1, 1]) {
    const wall = (b) => (s < 0 ? -13.3 + ((17 - b) / 96.1) * 0.8 : 11.8 + ((20.5 - b) / 96.4) * 1.4), edge = (b) => wall(b) - s * out, N = [-s, 0, 0], n = 22;
    for (let k = 0; k < n; k++) {
      const b0 = B0 + ((B1 - B0) * k) / n, b1 = B0 + ((B1 - B0) * (k + 1)) / n, w = [wall(b0), wall(b1)], e = [edge(b0), edge(b1)];
      const flat = (hex, y, d, surf) => q.quad(hex, [[w[0], g + y, b0], [w[1], g + y, b1], [e[1], g + y, b1], [e[0], g + y, b0]], [0, d, 0], null, surf);
      flat('#c9c7c0', y0, -1); flat('#8d8a84', y1, 1);
      const rise = (hex, lo, hi, d = 0, surf = undefined) => q.quad(hex, [[e[0] - s * d, g + lo, b0], [e[1] - s * d, g + lo, b1], [e[1] - s * d, g + hi, b1], [e[0] - s * d, g + hi, b0]], N, null, surf);
      rise('#e6e4de', y0, y1); rise('#c9ccca', y1 + 1.02, y1 + 1.08, 0.02); rise('#c9ccca', y1 + 0.1, y1 + 0.14, 0.02);
      for (let i = 0; i < 3; i++) { const b = b0 + ((b1 - b0) * i) / 3, a = edge(b); q.box('#b9bcba', a - 0.02, a + 0.02, g + y1, g + y1 + 1.05, b - 0.02, b + 0.02, false); }
      { const b = (b0 + b1) / 2, a = edge(b) + s * 1.3; q.box('#fff3dd', a - 0.12, a + 0.12, g + y0 - 0.03, g + y0 - 0.01, b - 0.12, b + 0.12); q.quad('#fff3dd', [[a - 0.12, g + y0 - 0.035, b - 0.12], [a + 0.12, g + y0 - 0.035, b - 0.12], [a + 0.12, g + y0 - 0.035, b + 0.12], [a - 0.12, g + y0 - 0.035, b + 0.12]], [0, -1, 0], null, [LAMP, 0, 0, 0]); }
      if (k % 2 && hash01(k * 3 + s) < 0.75) { // a table with two chairs, or a tub of green
        const b = (b0 + b1) / 2, a = edge(b) + s * 0.95, y = g + y1;
        q.box('#6d5138', a - 0.35, a + 0.35, y + 0.7, y + 0.74, b - 0.35, b + 0.35); q.box(DARK, a - 0.03, a + 0.03, y, y + 0.7, b - 0.03, b + 0.03);
        for (const o of [-0.72, 0.72]) { q.box(DARK, a - 0.2, a + 0.2, y + 0.42, y + 0.46, b + o - 0.2, b + o + 0.2); const c = b + o + Math.sign(o) * 0.2; q.box(DARK, a - 0.19, a + 0.19, y + 0.68, y + 0.84, c - 0.012, c + 0.012); for (const l of [-0.18, 0.18]) for (const m of [-0.18, 0.18]) q.box(DARK, a + l - 0.012, a + l + 0.012, y, y + (Math.sign(m) === Math.sign(o) ? 0.84 : 0.42), b + o + m - 0.012, b + o + m + 0.012, false); }
      } else if (k % 4 === 0) { const b = (b0 + b1) / 2, a = edge(b) + s * 0.5; q.box('#4b4f4d', a - 0.2, a + 0.2, g + y1, g + y1 + 0.5, b - 0.8, b + 0.8); leaves(q, a, g + y1 + 0.75, b, 0.26, 0.4, 90, k + 40, 0.7); }
      if (k % 2 === 0) { const a = edge(b0) + s * 0.35; q.tube('#d2d1cb', a, b0, 0.17, 0.17, g - 0.2, g + y0, 12); }
    }
    for (const [b, d] of [[B0, -1], [B1, 1]]) { q.quad('#e6e4de', [[wall(b), g + y0, b], [edge(b), g + y0, b], [edge(b), g + y1, b], [wall(b), g + y1, b]], [0, 0, d]); for (const y of [0.1, 1.02]) q.quad('#c9ccca', [[wall(b), g + y1 + y, b], [edge(b), g + y1 + y, b], [edge(b), g + y1 + y + 0.05, b], [wall(b), g + y1 + y + 0.05, b]], [0, 0, d]); }
  }
  for (let b = -70; b < 14; b += 7) q.box('#a9aba8', -12.6, 12.2, lid - 0.26, lid + 0.02, b - 0.09, b + 0.09); // beams
}

/** Loose leaves in a ball round (a, y, b), `flat` times as deep as wide. */
function leaves(q, a, y, b, r, h, n, seed, long = 0) {
  for (let i = 0; i < n; i++) {
    const h1 = hash01(seed * 91 + i * 3), h2 = hash01(seed * 37 + i * 7), h3 = hash01(seed * 53 + i * 11), t = h1 * 6.283, v = h2 * 2 - 1, k = Math.sqrt(1 - v * v) * (0.55 + 0.45 * h3);
    const c = [a + Math.cos(t) * k * r, y + v * h, b + Math.sin(t) * k * r + long * (h3 * 2 - 1)], s = 0.085 + 0.06 * h3, u = [Math.cos(t + 1.6 + h2) * s, (h3 - 0.5) * s, Math.sin(t + 1.6 + h2) * s], w = [Math.cos(t) * s * 0.4, s * (0.5 + h2 * 0.4), Math.sin(t) * s * 0.4];
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i1, i2]) => [0, 1, 2].map((m) => c[m] + u[m] * i1 * 0.6 + w[m] * i2)), shade = Math.min(3, Math.max(0, Math.floor((v * 0.5 + 0.5) * k * 3.2 + h1 * 0.9))), hex = ['#1f2c1c', '#2f4029', '#435638', '#5b6d49'][shade], N = [Math.cos(t) * 0.7, 0.7, Math.sin(t) * 0.7];
    q.quad(hex, corners, N); q.quad(hex, corners, N.map((o) => -o));
  }
}

function stand(q, { kind, a, b, da, db }, g) {
  if (kind === 'bin') { q.box('#9c9e9c', a - da, a + da, g, g + 0.98, b - db, b + db); q.box('#2b2d2f', a - da - 0.005, a + da + 0.005, g + 0.72, g + 0.86, b - 0.15, b + 0.15); q.box('#7f8280', a - da - 0.02, a + da + 0.02, g + 0.98, g + 1.02, b - db - 0.02, b + db + 0.02); return; }
  if (kind === 'bench') { for (const o of [-0.8, 0.8]) q.box(DARK, a - 0.2, a + 0.2, g, g + 0.4, b + o - 0.04, b + o + 0.04); for (let i = 0; i < 4; i++) q.box('#a9865c', a - da + 0.155 * i, a - da + 0.155 * i + 0.135, g + 0.4, g + 0.45, b - db, b + db); return; }
  if (kind === 'tub') {
    const seed = Math.abs(Math.round(a * 3 + b)); q.tube('#5a5d5b', a, b, da * 0.8, da * 0.92, g, g + 0.62, 14); q.tube('#3c3128', a, b, da * 0.8, da * 0.8, g + 0.6, g + 0.63, 14);
    for (let i = 0; i < 3; i++) q.tube('#6a5a49', a + (i - 1) * 0.07, b + ((i * 2) % 3 - 1) * 0.06, 0.035, 0.025, g + 0.6, g + 2, 6);
    leaves(q, a, g + 2.55, b, 0.85, 0.8, 520, seed); leaves(q, a, g + 0.75, b, da * 0.8, 0.16, 90, seed + 9);
    return;
  }
  if (kind === 'desk') { // the information desk: an oak counter under a low roof on four posts
    q.box('#b08d62', a - da, a + da, g, g + 1.08, b - db, b + db); q.box('#e3e1da', a - da - 0.06, a + da + 0.06, g + 1.08, g + 1.13, b - db - 0.06, b + db + 0.06);
    for (const i of [-1, 1]) for (const j of [-1, 1]) q.box(DARK, a + i * (da - 0.1) - 0.05, a + i * (da - 0.1) + 0.05, g + 1.1, g + 2.7, b + j * (db - 0.1) - 0.05, b + j * (db - 0.1) + 0.05);
    q.box('#e3e1da', a - da - 0.1, a + da + 0.1, g + 2.7, g + 3, b - db - 0.1, b + db + 0.1);
    for (const j of [-0.6, 0.6]) q.box('#1f2224', a - 0.05, a + 0.05, g + 1.25, g + 1.65, b + j - 0.3, b + j + 0.3);
    return;
  }
  // Two escalators side by side, up to the gallery on the east side.
  const rise = GALLERY[1], slope = 7.4, b0 = b - slope, b1 = b + slope;
  for (const o of [-0.55, 0.55]) {
    const l = a + o - 0.5, r = a + o + 0.5, n = 30;
    for (let i = 0; i < n; i++) { const y = (rise * i) / n, z0 = b0 + ((b1 - b0) * i) / n, z1 = b0 + ((b1 - b0) * (i + 1)) / n; q.quad('#3b3e40', [[l + 0.1, g + y + rise / n, z0], [r - 0.1, g + y + rise / n, z0], [r - 0.1, g + y + rise / n, z1], [l + 0.1, g + y + rise / n, z1]], [0, 1, 0]); q.quad(i % 30 ? '#6b6e70' : '#c9a227', [[l + 0.1, g + y, z0], [r - 0.1, g + y, z0], [r - 0.1, g + y + rise / n, z0], [l + 0.1, g + y + rise / n, z0]], [0, 0, -1]); }
    for (const e of [l, r]) for (const s of [-1, 1]) {
      const side = (hex, lo, hi, d) => q.quad(hex, [[e + s * d, g + lo, b0], [e + s * d, g + rise + lo, b1], [e + s * d, g + rise + hi, b1], [e + s * d, g + hi, b0]], [s, 0, 0]);
      side('#a9acab', -0.75, 0.22, 0.05); side('#191b1c', 0.98, 1.06, 0.04); side('#8f9694', 0.22, 0.27, 0.045);
    }
    q.quad('#dddbd5', [[l - 0.05, g - 0.75, b0], [r + 0.05, g - 0.75, b0], [r + 0.05, g + rise - 0.75, b1], [l - 0.05, g + rise - 0.75, b1]], [0, -1, -0.3]);
  }
  q.box('#c9c7c0', a - 1.1, 12.6, g + GALLERY[0], g + GALLERY[1], b1, b1 + 1.4);
}

const VERTEX = /* glsl */`attribute vec2 aAt; attribute vec4 aSurf; varying vec2 vAt; flat varying vec4 vSurf; varying vec3 vRay; varying vec3 vN;`;

const FRAGMENT = /* glsl */`
varying vec2 vAt; flat varying vec4 vSurf; varying vec3 vRay; varying vec3 vN; uniform float uNight;
float inHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 17.17); }
/** 1 within h of the middle, with an edge s wide. */
float inBox(vec2 q, vec2 h, float s) { vec2 d = clamp((h - abs(q)) / s + 0.5, 0.0, 1.0); return d.x * d.y; }
float inLine(float x, float every, float w, float px) { return clamp((w * 0.5 - abs(fract(x / every + 0.5) - 0.5) * every) / px + 0.5, 0.0, 1.0) * min(1.0, w / px); }
const vec2 HOLE = vec2(1.35, 0.95); // half a roof light: along, across
const float EVERY = 6.4;
vec3 inSky() { return mix(vec3(1.05, 1.22, 1.42), vec3(0.012, 0.016, 0.032), uNight); }
/** What is left of the light at night, when only the lamps burn. */
float inLight() { return mix(0.70, 0.62, uNight); }
/** The ceiling at (along, across): type 0 a street, 1 the square, 2 the low way through the car park. s: how blurred; d: the eye's ray, y up. */
vec3 inCeiling(vec2 p, float type, float s, vec3 d, bool sharp) {
  vec3 white = vec3(0.62, 0.61, 0.58) * inLight();
  if (sharp) { // perforated boards
    float px = max(fwidth(p.x), fwidth(p.y)), j = max(inLine(p.x, 1.2, 0.012, px), inLine(p.y, 1.2, 0.012, px));
    vec2 dot2 = (fract(p / 0.05) - 0.5) * 0.05; float holes = abs(p.y) < 1.5 ? 1.0 - smoothstep(0.009, 0.012, length(dot2)) : 0.0;
    white *= 1.0 - 0.35 * j - 0.4 * mix(0.09, holes, clamp(1.0 - px * 60.0, 0.0, 1.0)) * step(abs(p.y), 1.5);
  }
  vec2 lamp = type > 1.5 ? vec2((fract(p.x / 4.0) - 0.5) * 4.0, p.y) : type > 0.5 ? (fract(p / vec2(3.5, 2.6)) - 0.5) * vec2(3.5, 2.6) : vec2((fract(p.x / 3.2) - 0.5) * 3.2, abs(p.y) - 0.8);
  float r = length(lamp);
  white *= 0.82 + 0.55 * exp(-r * 2.0);
  if (type < 1.5) {
    vec2 q = type > 0.5 ? vec2((fract(p.x / 3.5) - 0.5) * 3.5, abs(p.y) - 7.6) : vec2((fract(p.x / EVERY + 0.25) - 0.5) * EVERY, abs(p.y) - 2.95), h = type > 0.5 ? vec2(1.66, 1.1) : HOLE;
    float open = inBox(q, h, s);
    if (open > 0.0) {
      vec3 up = inSky();
      if (sharp) { // look up the shaft: its white sides, and the glass on top
        d.y = max(d.y, 0.05); vec2 v = d.xz * vec2(1.0, sign(p.y));
        float top = 1.25 / d.y; vec2 to = (sign(v) * h - q) / (abs(v.x) + abs(v.y) < 1e-5 ? vec2(1e-5) : v + sign(v) * 1e-5); float side = min(to.x, to.y);
        vec2 e = q + v * top;
        if (side < top) up = mix(vec3(0.72, 0.76, 0.80), vec3(0.055, 0.055, 0.058), uNight) * (0.75 + 0.55 * side * d.y / 1.25);
        else up *= 1.0 - 0.75 * max(inLine(e.x, 0.9, 0.05, 0.02), inLine(e.y + 0.5, 1.0, 0.05, 0.02));
      }
      white = mix(white, up, open);
    }
  }
  return mix(white, vec3(1.9, 1.7, 1.35), (1.0 - smoothstep(0.08, 0.12 + s, r)) * min(1.0, 0.1 / (0.1 + s)));
}
/** Granite: pale, with dark bands by the walls; darker in the middle of the square. */
vec3 inStones(vec2 p, float half_, float type, float px) {
  vec3 c = vec3(0.40, 0.375, 0.33); float a = abs(p.y);
  float slab = inHash(floor(vec2(p.x / 0.6, p.y / 0.3 + 0.0)) + 17.0);
  float dark = 0.0;
  if (type > 0.5 && type < 1.5) {
    c = mix(c, vec3(0.20, 0.195, 0.185), clamp((4.4 - a) / px + 0.5, 0.0, 1.0));
    dark = inLine(p.x, 6.0, 0.6, px) * step(5.6, a) * step(a, 9.6);
  } else if (type < 0.5) dark = max(inLine(p.x, 12.8, 0.3, px) * step(a, half_ - 1.4), clamp((a - half_ + 1.4) / px + 0.5, 0.0, 1.0));
  c = mix(c, vec3(0.075, 0.073, 0.072), dark * 0.93);
  return c * (0.9 + 0.2 * mix(slab, 0.5, clamp(px * 6.0, 0.0, 1.0)));
}
/** A lit picture: a plain ground, a sun or a hill or two, in the colours of one season. */
vec3 inPoster(vec2 p, float aspect, float seed) {
  float k = floor(seed * 6.0), t = fract(seed * 6.0); vec2 q = vec2((p.x - 0.5) * aspect, p.y);
  vec3 a = k < 1.0 ? vec3(0.75, 0.20, 0.12) : k < 2.0 ? vec3(0.10, 0.28, 0.36) : k < 3.0 ? vec3(0.80, 0.62, 0.30) : k < 4.0 ? vec3(0.62, 0.66, 0.62) : k < 5.0 ? vec3(0.16, 0.22, 0.15) : vec3(0.72, 0.44, 0.44);
  vec3 b = mix(a, vec3(0.92, 0.88, 0.80), 0.72), e = a * a * 0.6; float px = max(fwidth(q.y), 1e-4);
  vec3 c = mix(b, a, smoothstep(0.1, 1.1, p.y) * 0.55);
  c = mix(c, vec3(0.95, 0.93, 0.88), smoothstep(px, -px, length(q - vec2((t - 0.5) * 0.4 * aspect, 0.62)) - 0.16));
  c = mix(c, a, smoothstep(px, -px, p.y - 0.34 - 0.10 * sin(q.x * 3.1 + t * 9.0)));
  c = mix(c, e, smoothstep(px, -px, p.y - 0.19 - 0.07 * sin(q.x * 4.3 + t * 21.0)));
  return c;
}
/** A sales floor upstairs behind glass, w by h metres: o = where the ray meets the pane. */
vec3 inRoom(vec2 o, float w, float h, float seed, vec3 n) {
  vec3 t = normalize(vec3(n.z, 0.0, -n.x)), d = normalize(vec3(dot(vRay, t), vRay.y, -dot(vRay, n)));
  const float DEEP = 5.0; o.x += fract(seed * 7.0) * 3.0; d.z = max(d.z, 0.03);
  float back = DEEP / d.z, lid = ((d.y > 0.0 ? h : -0.35) - o.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y), hit = min(back, lid);
  vec3 p = vec3(o, 0.0) + d * hit, wall = seed < 0.35 ? vec3(0.62, 0.55, 0.45) : seed < 0.7 ? vec3(0.66, 0.66, 0.64) : vec3(0.40, 0.26, 0.17), c;
  float px = fwidth(o.x) * (1.0 + hit * 0.6), far = clamp(px * 14.0, 0.0, 1.0);
  if (hit == back) {
    float col = floor(p.x / 0.16), rail = floor(p.x / 2.2);
    vec3 cloth = 0.10 + 0.5 * vec3(inHash(vec2(col, 1.0 + seed * 50.0)), inHash(vec2(col, 5.0)), inHash(vec2(col, 9.0)));
    cloth = mix(mix(vec3(dot(cloth, vec3(0.33))), cloth, 0.45), vec3(0.32, 0.30, 0.28), far);
    float goods = step(p.y, 1.55) * step(0.25 + 0.3 * inHash(vec2(col, 3.0)), p.y) * step(0.18, inHash(vec2(rail, seed * 31.0)));
    c = mix(wall * (0.75 + 0.35 * exp(-abs(p.y - 1.9))), cloth, goods);
  } else if (d.y > 0.0) {
    vec2 l = (fract(p.xz / vec2(1.8, 1.5)) - 0.5) * vec2(1.8, 1.5);
    c = mix(vec3(0.46, 0.45, 0.43), vec3(2.2, 2.0, 1.6), (1.0 - smoothstep(0.09, 0.12 + px, length(l))) * step(p.z, DEEP) * min(1.0, 0.06 / px));
  } else c = vec3(0.30, 0.25, 0.20);
  c *= (1.08 - 0.07 * p.z) * mix(1.0, 0.8, uNight);
  float slant = 1.0 - abs(d.z);
  return mix(c, vec3(0.62, 0.62, 0.60) * inLight(), 0.05 + 0.32 * slant * slant * slant * slant);
}
vec3 inside(vec3 base) {
  float kind = mod(vSurf.x, 8.0), type = vSurf.w; vec3 n = normalize(vN), d = normalize(vRay);
  if (kind > 5.5) return base * 1.5;
  if (kind > 4.5) return inRoom(vAt, vSurf.y, vSurf.z, vSurf.w, n);
  if (kind > 3.5) return inPoster(vAt, vSurf.y, vSurf.w) * vSurf.z * mix(1.0, 0.8, uNight);
  // The ray in the street's own axes: along, up, across.
  vec2 a = vec2(${C.toFixed(6)}, ${(-S).toFixed(6)}), b = vec2(${S.toFixed(6)}, ${C.toFixed(6)});
  vec3 e = vSurf.x > 7.5 ? vec3(dot(d.xz, b), d.y, dot(d.xz, a)) : vec3(dot(d.xz, a), d.y, dot(d.xz, b));
  if (kind > 2.5) {
    vec2 gx = dFdx(vAt), gy = dFdy(vAt); float px = max(length(gx), length(gy));
    vec3 c = inStones(vAt, vSurf.y, type, max(px, 0.004));
    if (photoOn > 0.0) { Photo stone = photoFixed(0, vAt, gx, gy); c *= mix(vec3(1.0), stone.tint, photoOn); }
    // Brighter in the middle, under the roof lights, and by the shop windows.
    c *= (type > 1.5 ? 0.72 : 0.98) * inLight() * (0.94 + 0.1 * cos(vAt.y * 1.1)) * (0.62 + 0.38 * smoothstep(0.3, 2.2, vSurf.y - abs(vAt.y)));
    // Polished: it mirrors the ceiling, or the wall across, softly.
    float up = max(-e.y, 0.015), over = vSurf.z / up, side = ((e.z > 0.0 ? vSurf.y : -vSurf.y) - vAt.y) / (abs(e.z) < 1e-4 ? 1e-4 : e.z), blur = 0.25 + 0.06 * min(over, 20.0);
    vec3 m = over < side ? inCeiling(vAt + e.xz * over, type, blur, e, false) : mix(vec3(0.85, 0.70, 0.48), vec3(0.42, 0.41, 0.39), smoothstep(2.2, 4.2, side * up)) * inLight();
    float f = 0.05 + 0.33 * pow(1.0 - up, 5.0);
    return mix(c, min(m, vec3(1.4)), f);
  }
  if (kind > 0.5) {
    vec3 c = inCeiling(vAt, type, 0.01 + fwidth(vAt.y), e, true);
    return c * (0.72 + 0.28 * smoothstep(0.4, 1.8, vSurf.y - abs(vAt.y)));
  }
  // Walls: lighter towards the ceiling lamps, darker just under it and in the corners by the floor.
  float tall = n.y > 0.5 ? 1.08 : n.y < -0.5 ? 0.5 : 0.80 + 0.16 * abs(dot(n.xz, a));
  return base * tall * inLight();
}`;

function insideMaterial(THREE, night, photo) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true });
  m.name = 'nordstan-inside';
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = night; Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = aAt; vSurf = aSurf; vN = normal; vRay = position - cameraPosition;'); // never moved: its own axes are the world's
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${photo.glsl}\n${FRAGMENT}`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = inside(vColor.rgb);');
  };
  return m;
}
