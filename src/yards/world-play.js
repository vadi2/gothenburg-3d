// The playground in front of the World Culture Museum, opened in 2025, as plain geometry after three photos (docs/reference/museum-theatre-moat-from-above.md):
// round fields of coloured rubber, a big nest swing under two crossed arches, slatted waves that rise into a red wall, a tube slide down from the rock.
// Measured from the corner of Universeum: s = metres along its shingle wall, d = metres out from it. Lengths are estimated from the photos.
const CORNER = [1304, 1320], ALONG = [0.96, 0.28];
/** From s, d to the world. */
export const spot = (s, d) => [CORNER[0] + ALONG[0] * s - ALONG[1] * d, CORNER[1] + ALONG[1] * s + ALONG[0] * d];
/** What a surface shows; the patterns are drawn by world-play-look.js. PLAIN: only its colour. */
export const LOOK = { PLAIN: 0, RUBBER: 1, SLATS: 2, MAZE: 3, SCALES: 4, MESH: 5 };
export const FLOOR = [[1.5, 1.6], [33.5, 1.6], [35, 8], [35, 19], [31.5, 24.5], [22, 23], [13, 18.7], [3, 11.7]];
const SWING = [17, 10.5], ARCH = 4.2, HIGH = 4.1, RAIL = 5.7; // m: the legs from the middle, the top, the rail round it
const GATES = [[-1.95, -1.55], [1.2, 1.75]]; // rad, where the rail is open
const LANE = 2.2, FIRST = 3.8;               // m: a strip of the waves, and where they begin
const WAVES = [ // each strip: where it starts, how high it waves, the shift of the wave, the top of the wall above the yard
  { from: 26.4, up: 0.5, turn: 0.2, top: 3.7 }, { from: 25.3, up: 0.62, turn: 1.3, top: 4.4 }, { from: 26.2, up: 0.42, turn: 2.6, top: 5 },
  { from: 24.7, up: 0.6, turn: 3.9, top: 4.7 }, { from: 25.6, up: 0.5, turn: 5.1, top: 4.1 }, { from: 26.8, up: 0.4, turn: 0.9, top: 3.4 },
];
const WALL = 33.4, BEND = 1.5;               // m: the foot of the red wall, and the curve up to it
const PIECES = [[22.6, 18, 0.5, 0.55], [26.6, 19.6, 0.15, 0.7], [21.2, 20.4, 0.9, 0.45]]; // s, d, turn, height: loose waves
const TUBE = [[44.6, 27.2, 5.7], [41.6, 26.4, 4.7], [38.3, 24.9, 3.2], [35.6, 23, 2.05], [33.4, 21.6, 1.15], [31.6, 20.5, 0.62]]; // s, d, m above the yard: the middle of the tube
const TERRACE = [[42.6, 24.9], [51, 24.9], [51, 35], [44.4, 35], [44.4, 30.8], [42.6, 30.8]], DECK = 4.4; // m above the yard
const STAIR = { from: 35.4, to: 44.4, d0: 31, d1: 35 };
const YARD = 8.3;                            // m above the sea: what all heights here are measured from
const RED = '#c4241c', ORANGE = '#e0702f', STEEL = '#9aa0a5', ZINC = '#98a3a8', PALE = '#cbb898', POST = '#a5642a', BLACK = '#1b1c1e', PINK = '#d3546b', CONCRETE = '#a29a8e', TREAD = '#a98757';

/** A ring of [s, d] as the flat [x, z, x, z, ...] the colliders want. */
const flat = (ring) => ring.flatMap(([s, d]) => spot(s, d));
/** What a bike cannot ride through, for ctx.addCollider, and the thin things for ctx.posts. */
export const SOLID = [
  [[WALL - 0.7, FIRST], [36, FIRST], [36, 2.6], [51, 2.6], [51, 24.9], [36.4, 24.6], [36, FIRST + 6 * LANE], [WALL - 0.7, FIRST + 6 * LANE]],
  TERRACE, [[STAIR.from + 0.4, STAIR.d0], [STAIR.to, STAIR.d0], [STAIR.to, STAIR.d1], [STAIR.from + 0.4, STAIR.d1]],
].map(flat);
const bar = ([s0, d0], [s1, d1], r) => ({ from: spot(s0, d0), to: spot(s1, d1), r });
const ringAt = (a, r) => [SWING[0] + Math.cos(a) * r, SWING[1] + Math.sin(a) * r];
const railRuns = () => { const n = 40, runs = []; for (let i = 0; i < n; i++) { const a = -Math.PI + (i / n) * 2 * Math.PI, b = a + (2 * Math.PI) / n, m = (a + b) / 2; if (!GATES.some(([p, q]) => m > p && m < q)) runs.push([a, b]); } return runs; };
export function bars() {
  const out = railRuns().map(([a, b]) => bar(ringAt(a, RAIL), ringAt(b, RAIL), 0.04));
  for (let k = 0; k < 4; k++) { const p = ringAt(Math.PI / 4 + (k * Math.PI) / 2, ARCH); out.push(bar(p, p, 0.09)); }
  out.push(bar(SWING, SWING, 0.5));
  WAVES.forEach(({ from }, k) => { const d = FIRST + k * LANE; out.push(bar([from, d + 0.1], [from, d + LANE - 0.1], 0.08)); });
  const last = FIRST + WAVES.length * LANE;
  out.push(bar([26.6, FIRST], [WALL, FIRST], 0.06), bar([27, last], [WALL, last], 0.06));
  for (const [s, d, a] of PIECES) out.push(bar([s - Math.cos(a) * 0.9, d - Math.sin(a) * 0.9], [s + Math.cos(a) * 0.9, d + Math.sin(a) * 0.9], 0.55));
  for (let i = 2; i + 1 < TUBE.length; i++) out.push(bar(TUBE[i], TUBE[i + 1], 0.5));
  for (const [s0, d0, s1, d1] of BENCHES) out.push(bar([s0, d0], [s1, d1], 0.25));
  for (const p of MASTS) out.push(bar(p, p, 0.08));
  return out;
}
const MASTS = [[9.4, 17.4], [21.6, 24.6], [30.2, 1]]; // of the floodlights, 9 m
const BENCHES = [[13.6, 18.4, 16.2, 19.7], [17, 20.1, 19.6, 21.3], [20.4, 21.6, 22.6, 22.6]];

/** Generator: builds it all round (x0, y0, z0). h(x, z): the ground. Returns { solid, rock }: lists of positions, normals, colours and looks. */
export function* worldPlay(T, h, x0, y0, z0) {
  const solid = { p: [], n: [], c: [], look: [] }, k = new T.Color(), a = new T.Vector3(), b = new T.Vector3();
  const at = (s, d, y) => { const [x, z] = spot(s, d); return [x - x0, y - y0, z - z0]; }, ground = (s, d) => h(...spot(s, d));
  /** A face of three or four corners [x, y, z], seen anticlockwise. uv per corner. */
  const face = (q, hex, kind = LOOK.PLAIN, uv = null, into = solid) => {
    a.set(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]); b.set(q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]); a.cross(b).normalize();
    k.set(hex);
    for (const i of q.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { into.p.push(...q[i]); into.n.push(a.x, a.y, a.z); into.c.push(k.r, k.g, k.b); into.look.push(kind, ...(uv ? uv[i] : [0, 0])); }
  };
  /** Any geometry of three.js, already around the middle; uv is scaled by [u, v]. */
  const add = (g, hex, kind = LOOK.PLAIN, [u, v] = [1, 1]) => {
    const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count;
    k.set(hex);
    for (let i = 0; i < 3 * n; i++) { solid.p.push(q.attributes.position.array[i]); solid.n.push(q.attributes.normal.array[i]); }
    for (let i = 0; i < n; i++) { solid.c.push(k.r, k.g, k.b); solid.look.push(kind, q.attributes.uv.getX(i) * u, q.attributes.uv.getY(i) * v); }
  };
  const V = (q) => new T.Vector3(...q);
  const pipe = (list, r, hex, sides = 8, steps = 0) => { const pts = list.map(V), curve = pts.length > 2 ? new T.CatmullRomCurve3(pts) : new T.LineCurve3(...pts); add(new T.TubeGeometry(curve, steps || (pts.length > 2 ? pts.length * 3 : 1), r, sides), hex); };
  /** A block on the plan: corners [s, d], from y to y. */
  const block = (ring, low, high, hex, top = hex, kind = LOOK.PLAIN) => {
    const area = ring.reduce((t, [s, d], i) => t + s * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * d, 0), r = area > 0 ? ring : [...ring].reverse();
    let run = 0;
    r.forEach(([s, d], i) => { const [e, f] = r[(i + 1) % r.length], l = Math.hypot(e - s, f - d); face([at(e, f, low), at(s, d, low), at(s, d, high), at(e, f, high)], hex, kind, [[run + l, 0], [run, 0], [run, high - low], [run + l, high - low]]); run += l; });
    for (const t of T.ShapeUtils.triangulateShape(r.map((q) => new T.Vector2(...q)), [])) { const [u, v, w] = t.map((i) => r[i]); face([at(...u, high), at(...w, high), at(...v, high)], top, kind, [u, w, v]); }
  };

  // ---- the arches with the nest under them
  const base = ground(...SWING), hub = at(...SWING, base + HIGH);
  for (const turn of [Math.PI / 4, (3 * Math.PI) / 4]) {
    const leg = [];
    for (let i = 0; i <= 14; i++) {
      const t = (i / 14) * Math.PI, r = Math.cos(t) * ARCH, [s, d] = [SWING[0] + Math.cos(turn) * r, SWING[1] + Math.sin(turn) * r], low = ground(s, d) - 0.3;
      leg.push(at(s, d, i % 14 ? base + HIGH * Math.sin(t) ** 0.85 : low));
    }
    pipe(leg, 0.085, STEEL, 10, 44);
  }
  add(new T.CylinderGeometry(0.17, 0.17, 0.22, 12).translate(...hub), STEEL);
  const seat = [hub[0], base + 0.55 - y0, hub[2]];
  add(new T.TorusGeometry(0.62, 0.055, 7, 28).rotateX(Math.PI / 2).translate(...seat), BLACK);
  for (const r of [0.2, 0.4]) add(new T.TorusGeometry(r, 0.012, 4, 20).rotateX(Math.PI / 2).translate(seat[0], seat[1] - 0.05, seat[2]), BLACK);
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * 2 * Math.PI, rim = [seat[0] + 0.62 * Math.cos(t), seat[1], seat[2] + 0.62 * Math.sin(t)];
    pipe([rim, [hub[0], hub[1] - 0.12, hub[2]]], 0.011, BLACK, 5);
    if (i < 3) pipe([rim, [2 * seat[0] - rim[0], seat[1], 2 * seat[2] - rim[2]]], 0.012, BLACK, 4);
  }
  yield;
  // ---- the rail round it
  const runs = railRuns();
  runs.forEach(([p, q], i) => {
    const A = ringAt(p, RAIL), B = ringAt(q, RAIL), M = ringAt((p + q) / 2, RAIL), first = !runs.some(([, e]) => Math.abs(e - p) < 1e-6 || Math.abs(e - p - 2 * Math.PI) < 1e-6), last = !runs.some(([e]) => Math.abs(e - q) < 1e-6 || Math.abs(e - q + 2 * Math.PI) < 1e-6);
    for (const y of [0.55, 1]) pipe([A, M, B].map((v) => at(...v, ground(...v) + y)), 0.024, STEEL, 7, 3);
    for (const [v, on] of [[A, first || i % 2 === 0], [B, last]]) if (on) pipe([at(...v, ground(...v) - 0.2), at(...v, ground(...v) + 1)], 0.026, STEEL, 7);
  });
  yield;

  // ---- the waves: a strip of slats from the rubber to the wall, its sides down to the ground
  const strip = (line, d0, d1, side) => { // line: [s, y, colour, backed by zinc?], d0 < d1
    let run = 0;
    for (let i = 0; i + 1 < line.length; i++) {
      const [s, y, wall] = line[i], [e, f] = line[i + 1], l = Math.hypot(e - s, f - y);
      face([at(s, d0, y), at(s, d1, y), at(e, d1, f), at(e, d0, f)], ORANGE, LOOK.SLATS, [[run, d0], [run, d1], [run + l, d1], [run + l, d0]].map(([u, v], n) => [u, wall ? 100 + (n < 2 ? y : f) - YARD : 0]));
      run += l;
      if (!side) continue;
      for (const [d, flip] of [[d0, false], [d1, true]]) {
        const q = [at(s, d, Math.min(y, ground(s, d)) - 0.1), at(e, d, Math.min(f, ground(e, d)) - 0.1), at(e, d, f), at(s, d, y)], uv = [[s, 0], [e, 0], [e, f], [s, y]].map(([u, v], n) => [u, n < 2 ? q[n][1] + y0 : v]);
        face(flip ? q : [...q].reverse(), wall ? ZINC : '#ffffff', wall ? LOOK.PLAIN : LOOK.MAZE, flip ? uv : [...uv].reverse());
      }
    }
    const [s, y] = line[0], low = Math.min(ground(s, d0), ground(s, d1)) - 0.1;
    face([at(s, d0, low), at(s, d1, low), at(s, d1, y), at(s, d0, y)], '#ffffff', LOOK.MAZE, [[d0, low], [d1, low], [d1, y], [d0, y]]);
  };
  for (const [j, { from, up, turn, top }] of WAVES.entries()) {
    const d0 = FIRST + j * LANE + 0.02, d1 = d0 + LANE - 0.04, line = [], foot = WALL - BEND, steps = 26;
    const rise = (s) => Math.max(ground(s, d0), ground(s, d1)) + 0.34 + up * (0.5 + 0.5 * Math.sin(1.7 * (s - from) + turn)) * Math.min(1, (s - from) / 0.8 + 0.3);
    for (let i = 0; i <= steps; i++) { const s = from + ((foot - from) * i) / steps; line.push([s, rise(s), false]); }
    const y = line.at(-1)[1];
    for (let i = 1; i <= 7; i++) { const t = (i / 7) * (Math.PI / 2 - 0.08); line.push([foot + BEND * Math.sin(t), y + BEND * (1 - Math.cos(t)), true]); }
    line[steps][2] = true;
    line.push([line.at(-1)[0] + 0.14, YARD + top, true]);
    strip(line, d0, d1, true);
    const e = line.at(-1)[0]; // the red lid and the zinc back
    block([[e - 0.06, d0], [e + 0.75, d0], [e + 0.75, d1], [e - 0.06, d1]], YARD + top, YARD + top + 0.09, RED);
    block([[e, d0], [e + 0.7, d0], [e + 0.7, d1], [e, d1]], ground(e, d0) - 0.3, YARD + top, ZINC);
    yield;
  }
  for (const [s, d, turn, up] of PIECES) {
    const c = Math.cos(turn), n = Math.sin(turn), L = 1.3, W = 0.62, line = [], low = Math.max(...[-1, 1].flatMap((i) => [-1, 1].map((j) => ground(s + c * i * L - n * j * W, d + n * i * L + c * j * W)))) + 0.04;
    for (let i = 0; i <= 10; i++) { const t = -1 + i / 5; line.push([t * L, low + 0.14 + up * (0.5 - 0.5 * Math.cos((t + 1) * 2.4)) ]); }
    const P = (t, w, y) => at(s + c * t - n * w, d + n * t + c * w, y);
    let run = 0;
    for (let i = 0; i < 10; i++) {
      const [t, y] = line[i], [e, f] = line[i + 1], l = Math.hypot(e - t, f - y);
      face([P(t, -W, y), P(t, W, y), P(e, W, f), P(e, -W, f)], ORANGE, LOOK.SLATS, [[run, 0], [run, 0], [run + l, 0], [run + l, 0]]); run += l;
      for (const w of [-W, W]) { const q = [P(t, w, low - 0.5), P(e, w, low - 0.5), P(e, w, f), P(t, w, y)], uv = [[t, low - 0.5], [e, low - 0.5], [e, f], [t, y]]; face(w > 0 ? q : q.reverse(), '#ffffff', LOOK.MAZE, w > 0 ? uv : uv.reverse()); }
    }
    for (const [i, flip] of [[0, false], [10, true]]) { const [t, y] = line[i], q = [P(t, -W, low - 0.5), P(t, W, low - 0.5), P(t, W, y), P(t, -W, y)], uv = [[0, low - 0.5], [2 * W, low - 0.5], [2 * W, y], [0, y]]; face(flip ? q.reverse() : q, '#ffffff', LOOK.MAZE, flip ? uv.reverse() : uv); }
  }
  yield;

  // ---- the tube slide
  const curve = new T.CatmullRomCurve3(TUBE.map(([s, d, y]) => V(at(s, d, YARD + y)))), long = curve.getLength(), R = 0.46, round = 2 * Math.PI * R;
  add(new T.TubeGeometry(curve, 60, R, 20), '#ffffff', LOOK.SCALES, [long, round]);
  add(new T.TubeGeometry(curve, 60, R - 0.03, 14), STEEL); // seen from its ends
  { const g = solid, n = 60 * 14 * 6, from = g.p.length / 3 - n; for (let i = from; i < g.p.length / 3; i += 3) for (const l of ['p', 'n', 'c', 'look']) for (let j = 0; j < 3; j++) { const u = 3 * (i + 1) + j, v = 3 * (i + 2) + j; [g[l][u], g[l][v]] = [g[l][v], g[l][u]]; } for (let i = 3 * from; i < g.n.length; i++) g.n[i] *= -1; }
  const Z = new T.Vector3(0, 0, 1), aim = (g, t) => g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Z, curve.getTangentAt(t))).translate(...curve.getPointAt(t).toArray());
  for (let i = 0; i <= 8; i++) add(aim(new T.TorusGeometry(R + 0.03, 0.045, 6, 22), i / 8), i % 3 ? '#d99a1c' : RED);
  { // the trough at its end
    const end = curve.getPointAt(1), dir = curve.getTangentAt(1); dir.y = 0; dir.normalize();
    const g = new T.CylinderGeometry(R + 0.1, R, 1.7, 14, 1, true, Math.PI, Math.PI).rotateY(Math.PI / 2).rotateX(Math.PI / 2); // lies along z, open at the top
    const q = g.toNonIndexed(), m = new T.Matrix4().lookAt(new T.Vector3(), dir.clone().negate(), new T.Vector3(0, 1, 0)).setPosition(end.clone().addScaledVector(dir, 0.8).add(new T.Vector3(0, -0.06, 0)));
    q.applyMatrix4(m); add(q, STEEL);
    const back = q.clone(); for (let i = 0; i < back.attributes.position.count; i += 3) for (const l of ['position', 'normal']) { const w = back.attributes[l]; for (let j = 0; j < 3; j++) { const u = w.array[3 * i + 3 + j]; w.array[3 * i + 3 + j] = w.array[3 * i + 6 + j]; w.array[3 * i + 6 + j] = u; } } for (let i = 0; i < back.attributes.normal.array.length; i++) back.attributes.normal.array[i] *= -1;
    add(back, STEEL);
  }
  for (const [t, sign] of [[0.3, '#a3211c'], [0.62, '#a3211c'], [0.95, '#b3261e']]) { // posts of pine with black caps, a beam and a painted board across
    const c = curve.getPointAt(t), dir = curve.getTangentAt(t), sx = -dir.z, sz = dir.x, l = Math.hypot(sx, sz), P = (w) => [c.x + (sx / l) * w, c.z + (sz / l) * w], top = c.y + 1.55;
    for (const w of [-0.68, 0.68]) { const [x, z] = P(w), low = h(x + x0, z + z0) - y0 - 0.3; add(new T.CylinderGeometry(0.06, 0.06, top - low, 9).translate(x, (top + low) / 2, z), POST); add(new T.CylinderGeometry(0.066, 0.066, 0.09, 9).translate(x, top + 0.03, z), BLACK); }
    const [ax, az] = P(-0.62), [bx, bz] = P(0.62);
    for (const [low, high, o] of [[c.y + 0.6, top - 0.08, 0.02]]) for (const f of [1, -1]) {
      const ox = (dir.x * o * f), oz = (dir.z * o * f), q = [[ax + ox, low, az + oz], [bx + ox, low, bz + oz], [bx + ox, high, bz + oz], [ax + ox, high, az + oz]];
      face(f > 0 ? [q[1], q[0], q[3], q[2]] : q, sign);
    }
    const disc = new T.CircleGeometry(0.25, 20); for (const f of [1, -1]) { const d = new T.Vector3(dir.x * f, 0, dir.z * f).normalize(); add(disc.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(Z, d)).translate(c.x + d.x * 0.03, c.y + 1.03, c.z + d.z * 0.03), '#dba11f'); }
  }
  yield;

  // ---- the terrace on the rock, its fence, the red screen the slide comes out of, and the stair
  const deck = YARD + DECK, foot = (ring) => Math.min(...ring.map(([s, d]) => ground(s, d))) - 0.4;
  block(TERRACE, foot(TERRACE), deck, CONCRETE);
  const guard = [[42.75, 30.6], [42.75, 28.4], null, [42.75, 25.05], [50.9, 25.05], [50.9, 34.9], [44.5, 34.9]];
  for (let i = 0; i + 1 < guard.length; i++) {
    const [p, q] = [guard[i], guard[i + 1]];
    if (!p || !q) continue;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(l / 1.8), m = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let j = 0; j <= n; j++) pipe([at(...m(j / n), deck), at(...m(j / n), deck + 1.1)], 0.022, STEEL, 6);
    pipe([at(...p, deck + 1.1), at(...q, deck + 1.1)], 0.024, STEEL, 6);
    const w = [at(...p, deck + 0.06), at(...q, deck + 0.06), at(...q, deck + 1.07), at(...p, deck + 1.07)], uv = [[0, 0], [l, 0], [l, 1], [0, 1]];
    face(w, STEEL, LOOK.MESH, uv); face([...w].reverse(), STEEL, LOOK.MESH, [...uv].reverse());
  }
  // The screen: upright slats, highest over the slide, falling towards the stair.
  const fin = (d) => deck + 0.05 + 2.9 * Math.max(0.03, 1 - Math.max(0, d - 26.4) / 8);
  for (const s of [43.6, 45.4]) for (let d = 26.1; d < 34.4; d += 0.17) { const y = fin(d); block([[s, d], [s + 0.09, d], [s + 0.09, d + 0.06], [s, d + 0.06]], deck, y, RED); }
  yield;
  const { from, to, d0, d1 } = STAIR, low = ground(from, (d0 + d1) / 2), steps = Math.round((deck - low) / 0.165), tread = (to - from) / steps;
  for (let i = 0; i < steps; i++) {
    const s = from + i * tread, y = low + ((i + 1) * (deck - low)) / steps;
    block([[s, d0], [s + tread + 0.03, d0], [s + tread + 0.03, d1], [s, d1]], y - 0.06, y, TREAD); // boards, and the dark under them
    face([at(s + tread, d0, y - 0.02), at(s + tread, d1, y - 0.02), at(s + tread, d1, y + 0.11), at(s + tread, d0, y + 0.11)], '#3c3128');
    if (i % 5 === 4) yield;
  }
  for (const d of [d0, d1]) {
    const q = [at(from, d, low - 0.4), at(to, d, low - 0.4), at(to, d, deck - 0.05), at(from, d, low + 0.05)]; face(q, CONCRETE); face([...q].reverse(), CONCRETE);
    pipe([at(from, d, low + 0.95), at(to, d, deck + 0.95)], 0.024, STEEL, 6);
    for (let i = 0; i <= 5; i++) { const s = from + ((to - from) * i) / 5, y = low + ((deck - low) * i) / 5; pipe([at(s, d, y), at(s, d, y + 0.95)], 0.02, STEEL, 6); }
  }
  yield;

  // ---- the trampoline, the benches of pale timber
  { const [s, d] = [7, 6.2], L = 1.55, W = 1, F = 0.36, y = Math.max(...[-1, 1].flatMap((i) => [-1, 1].map((j) => ground(s + i * (L + F), d + j * (W + F))))) + 0.1;
    for (const [a0, b0, a1, b1] of [[-L - F, -W - F, L + F, -W], [-L - F, W, L + F, W + F], [-L - F, -W, -L, W], [L, -W, L + F, W]]) block([[s + a0, d + b0], [s + a1, d + b0], [s + a1, d + b1], [s + a0, d + b1]], y - 0.4, y, PINK);
    block([[s - L, d - W], [s + L, d - W], [s + L, d + W], [s - L, d + W]], y - 0.4, y - 0.02, '#2c2e31'); }
  for (const [s0, e0, s1, e1] of BENCHES) {
    const l = Math.hypot(s1 - s0, e1 - e0), ux = (s1 - s0) / l, uz = (e1 - e0) / l, low = Math.max(ground(s0, e0), ground(s1, e1));
    for (let i = 0; i < 5; i++) { const o = -0.24 + i * 0.12, P = (t, w) => [s0 + ux * t - uz * w, e0 + uz * t + ux * w]; block([P(0, o - 0.05), P(l, o - 0.05), P(l, o + 0.05), P(0, o + 0.05)], low + 0.33, low + 0.45, PALE); }
    for (const t of [0.3, l / 2, l - 0.3]) { const P = (u, w) => [s0 + ux * u - uz * w, e0 + uz * u + ux * w]; block([P(t - 0.06, -0.24), P(t + 0.06, -0.24), P(t + 0.06, 0.24), P(t - 0.06, 0.24)], Math.min(ground(s0, e0), ground(s1, e1)) - 0.2, low + 0.34, PALE); }
  }
  for (const [s, d] of MASTS) {
    const y = ground(s, d), top = y + 9;
    add(new T.CylinderGeometry(0.055, 0.085, 9.3, 9).translate(...at(s, d, y + 4.35)), '#77736d');
    for (const [a1, up] of [[0.6, 0.5], [2.4, 0.7], [4.4, 0.95]]) { const g = new T.CylinderGeometry(0.1, 0.1, 0.34, 9).rotateX(0.6).translate(0, 0, 0.24).rotateY(a1); add(g.translate(...at(s, d, top - up)), BLACK); }
  }
  return { solid, rock: yield* cliff(T, ground, at) };
}

/** m the rubber lies over ctx.heightAt: the ground is drawn in large triangles that stand up to 8 cm over it here, and 12 at two ridges. */
const RIDGES = [[30.6, 18.6, 0.075], [26.5, 6.2, 0.06]]; // s, d, m more
const lift = (s, d) => RIDGES.reduce((y, [a, b, up]) => y + up * Math.exp(-((s - a) ** 2 + (d - b) ** 2) / 5), 0.075);

/** The coloured ground: a net over the yard, cut to its outline by the shader, which also paints the fields. look = kind, s, d. */
export function rubber(T, h, x0, y0, z0) {
  const p = [], look = [], ix = [], step = 0.5, n = 70, m = 50; // fine enough for the square under it, which is drawn on the same slope
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const s = 1 + i * step, d = 1 + j * step, [x, z] = spot(s, d); p.push(x - x0, h(x, z) + lift(s, d) - y0, z - z0); look.push(LOOK.RUBBER, s, d); if (i && j) { const q = j * (n + 1) + i; ix.push(q - n - 2, q - 1, q, q - n - 2, q, q - n - 1); } }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aLook', new T.Float32BufferAttribute(look, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.length).fill(1), 3)); g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/** The rock face behind it: blasted gneiss, steep towards the yard, running into the hill at the top. It hides the corner of the museum's terrace, at s 37.7, d 20.9. */
function* cliff(T, ground, at) {
  const out = { p: [], n: [], c: [] }, S = [34.5, 53], D = [1.9, 25.2], NS = 64, ND = 66, V = (i, j, w) => Math.sin(i * 12.9898 + j * 78.233 + w * 37.7) * 43758.5453, lot = (i, j, w) => { const v = V(i, j, w); return v - Math.floor(v); };
  const soft = (x, z, w) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (lot(i, j, w) * (1 - a) + lot(i + 1, j, w) * a) * (1 - b) + (lot(i, j + 1, w) * (1 - a) + lot(i + 1, j + 1, w) * a) * b; };
  const rows = [];
  for (let j = 0; j <= ND; j++) {
    const row = [], d = D[0] + ((D[1] - D[0]) * j) / ND, face = Math.min(36.1 + 1.5 * soft(d / 3.1, 1, 1) + 0.7 * soft(d / 0.9, 4, 2) + (d > 17.5 ? 0.35 * (d - 17.5) : 0), 36.2 + 0.25 * soft(d / 0.9, 4, 2) + Math.abs(d - 20.9)), top = YARD + 4.6 + 1.1 * soft(d / 4, 2, 3) - Math.max(0, 5 - d) * 0.75;
    for (let i = 0; i <= NS; i++) {
      const s = S[0] + (S[1] - S[0]) * (i / NS) ** 1.7, g = ground(s, d), in_ = s - face, ledge = 0.75;
      let y = g - 0.5;
      if (in_ > 0) { // up in ledges, then a rounded top
        const lie = 0.12 * d + 0.5 * soft(s / 2, d / 2, 5), climb = YARD - 0.6 + in_ * 4.2 + 0.9 * soft(s * 1.3, d / 1.1, 6), step = Math.floor((climb + lie) / ledge) * ledge - lie + Math.min(ledge, Math.max(0, ((climb + lie) % ledge) - ledge * 0.55) * 2.2);
        y = Math.max(g - 0.5, Math.min(step, top + in_ * 0.12 + 0.35 * soft(s / 1.6, d / 1.6, 7)));
        const away = Math.min(1, Math.max(0, (S[1] - 1 - s) / 6)); y = (y - g + 0.5) * away + g - 0.5;
      }
      row.push(at(s, d, y));
    }
    rows.push(row);
    if (j % 6 === 5) yield;
  }
  const a = new T.Vector3(), b = new T.Vector3();
  for (let j = 0; j < ND; j++) for (let i = 0; i < NS; i++) for (const q of [[rows[j][i], rows[j + 1][i], rows[j + 1][i + 1]], [rows[j][i], rows[j + 1][i + 1], rows[j][i + 1]]]) {
    a.set(...q[1]).sub(b.set(...q[0])); const c = new T.Vector3(...q[2]).sub(b); a.cross(c).normalize();
    const side = a.y < 0.55, rust = soft(i / 7, j / 5, 8), shade = (side ? 0.6 : 0.95) * (0.82 + 0.3 * lot(i, j, 9)) * (0.75 + 0.5 * soft(i / 4, j / 3, 11)); // fresh breaks are darker than the weathered top
    for (const v of q) { out.p.push(...v); out.n.push(a.x, a.y, a.z); out.c.push((0.25 + 0.06 * rust) * shade, (0.225 + 0.015 * rust) * shade, (0.2 - 0.03 * rust) * shade); }
  }
  return out;
}
