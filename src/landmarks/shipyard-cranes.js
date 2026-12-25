// The four slewing cranes left at the old Götaverken yard: 10, 11, 42 and 47. Places from OpenStreetMap; sizes and shapes from
// "Hamn- och varvskranar i Västra Götalands län" (Västarvet 2018) and its photographs, see docs/reference/shipyard-cranes.md.
// Crane 24 was taken down in May 2026, 43, 50 and 89 before that: they must not come back.
// Drawn with the sculptor of landmarks-river.js: u along the crane rails (above the slewing ring: the way the jib points), v across, y up.

/** Rail direction `rail`, and which way the jib points from there (`slew`), both in radians counter-clockwise. */
export const YARD_CRANES = [
  { name: 'Kran 10', e: -801, n: 146.8, rail: 1.228, slew: -2.5, kind: 'hensen', luff: 1.22, jib: '#b8704a', legs: '#84443a' },
  { name: 'Kran 11', e: -861.4, n: -30, rail: 1.228, slew: 2.75, kind: 'hensen', luff: 1.29, jib: '#c98468', legs: '#8a4240' },
  { name: 'Kran 42', e: -994.5, n: -37.5, rail: 1.201, slew: 0.45, kind: 'kampnagel', luff: 0.86, jib: '#9c6039', legs: '#743634' },
  { name: 'Kran 47', e: -1028, n: -123.8, rail: 1.201, slew: 2.2, kind: 'kone', luff: 0.76, jib: '#bd5136', legs: '#923432' },
];

const glass = (hex, g = 1, lit = 0) => ({ hex, g, lit });
const PANE = glass('#3f5a68'), STEEL = '#55504b', WHEEL = '#4a3a32', ROOF = '#77736c', HOUSE = '#93a9c6', REAR = '#4e6880', SEA = '#86aba6', SKY = '#5f9dae', HOOK = '#c9a227', PALE = '#b9b7ae', WEIGHT = '#6d655c';
/** Shades of old paint: as it is, sooty, bleached by the sun, and rusting through. */
const worn = (hex) => [[0, 0], ['#3a2a24', 0.22], ['#e0c0ae', 0.14], ['#7a4a30', 0.4]].map(([to, t]) => (to ? blend(hex, to, t) : hex));
const blend = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
export const rect = (u, v, du, dv) => [[u - du, v - dv], [u + du, v - dv], [u + du, v + dv], [u - du, v + dv]];

/** Builder for one crane of the list above; `tips` collects where the red lamps go, in world metres above its base. */
export const yardCrane = (c, tips) => (s, _ring, ground) => {
  const cos = Math.cos(c.rail), sin = Math.sin(c.rail), world = ([u, v]) => [c.e + u * cos - v * sin, c.n + u * sin + v * cos];
  const h = (u, v) => ground(...world([u, v]));
  s.finish([c.jib, c.legs, HOUSE, REAR, SEA, SKY], 0.62); s.finish([STEEL, WHEEL], 0.7);
  s.at(c.e, c.n, c.rail);
  // The rails lie flush, so that a bike can cross them; they end where the pier does.
  for (const v of [-7.5, 7.5]) for (let u = -40; u < 40; u += 4) {
    const a = h(u, v), b = h(u + 4, v);
    if (Math.abs(a - h(0, v)) < 0.3 && Math.abs(b - h(0, v)) < 0.3) s.quad([u, v - 0.11, a + 0.07], [u + 4, v - 0.11, b + 0.07], [u + 4, v + 0.11, b + 0.07], [u, v + 0.11, a + 0.07], STEEL); // over the asphalt of car-park-ground.js
  }
  const p = parts(s, c, h), solids = p[c.kind]();
  const a = c.rail + c.slew;
  for (const [u, , y] of p.tips) tips.push([c.e + u * Math.cos(a), y, c.n + u * Math.sin(a)]);
  return solids.map((r) => r.map(world));
};

/** What cranes are made of; ringon-cranes.js builds with it too. `h(u, v)` = height of the ground. */
export function parts(s, c, h) {
  const { jib: JIB, legs: LEGS } = c, tips = [], shades = new Map([[JIB, worn(JIB)], [LEGS, worn(LEGS)]]);
  for (const k of shades.values()) s.finish(k, 0.66);
  let count = 0;
  /** Every bar of the open frameworks has weathered in its own way. */
  const bar = (a, b, ra, rb, k) => { const old = shades.get(k), i = (count = (count * 5 + 3) % 16); s.beam(a, b, ra, rb, old ? old[i < 7 ? 0 : i < 11 ? 1 : i < 14 ? 2 : 3] : k, 4); };
  /** Box between two outlines of four corners, whichever way round they are given. */
  const hull = (a, b, k) => {
    const mid = [0, 1, 2].map((i) => [...a, ...b].reduce((t, p) => t + p[i], 0) / 8);
    const side = (p, q, r, t) => {
      const x = [0, 1, 2].map((i) => q[i] - p[i]), y = [0, 1, 2].map((i) => t[i] - p[i]), m = [0, 1, 2].map((i) => (p[i] + q[i] + r[i] + t[i]) / 4 - mid[i]);
      const out = (x[1] * y[2] - x[2] * y[1]) * m[0] + (x[2] * y[0] - x[0] * y[2]) * m[1] + (x[0] * y[1] - x[1] * y[0]) * m[2];
      if (out > 0) s.quad(p, q, r, t, k); else s.quad(t, r, q, p, k);
    };
    for (let i = 0; i < 4; i++) side(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]);
    side(...a); side(...b);
  };
  /** Corners across a girder that runs in the plane of the jib, at [u, y], heading (du, dy): `deep` in that plane, `wide` across it. */
  const across = ([u, y], [du, dy], deep, wide) => {
    const l = Math.hypot(du, dy) || 1, x = (-dy / l) * deep / 2, z = (du / l) * deep / 2;
    return [[u + x, wide / 2, y + z], [u + x, -wide / 2, y + z], [u - x, -wide / 2, y - z], [u - x, wide / 2, y - z]];
  };
  /** Box girder through points [u, y, deep, wide]. */
  const girder = (pts, k) => {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = [pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]];
      hull(across(a, d, a[2], a[3]), across(b, d, b[2], b[3]), k);
    }
  };
  /** Open framework of four corner bars, tied at every bay and braced in zigzag on all four sides. */
  const lattice = (a, b, bays, k, thick = 0.13, thin = 0.06) => {
    const P = (i, j) => mix(a[j % 4], b[j % 4], i / bays);
    for (let j = 0; j < 4; j++) {
      bar(a[j], b[j], thick, thick * 0.8, k);
      for (let i = 0; i < bays; i++) {
        bar(P(i, j + (i % 2)), P(i + 1, j + ((i + 1) % 2)), thin, thin, k);
        if (i) bar(P(i, j), P(i, j + 1), thin, thin, k);
      }
    }
  };
  /** Ladder with safety hoops. */
  const ladder = (a, b) => {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.5);
    for (const o of [-0.22, 0.22]) s.beam([a[0], a[1] + o, a[2]], [b[0], b[1] + o, b[2]], 0.03, 0.03, PALE, 4);
    for (let i = 1; i < n; i++) { const p = mix(a, b, i / n); s.quad([p[0], p[1] - 0.22, p[2]], [p[0], p[1] + 0.22, p[2]], [p[0], p[1] + 0.22, p[2] + 0.04], [p[0], p[1] - 0.22, p[2] + 0.04], PALE, true); }
  };
  /** Steep stair with treads and handrails, along the rails. */
  const flight = (a, b) => {
    const n = Math.round((b[2] - a[2]) / 0.21);
    for (const o of [-0.4, 0.4]) {
      const [p, q] = [a, b].map(([u, v, y]) => [u, v + o, y]), up = ([u, v, y], d) => [u, v, y + d];
      s.beam(p, q, 0.13, 0.13, LEGS, 4);
      for (const d of [0.55, 1.05]) s.beam(up(p, d), up(q, d), 0.025, 0.025, LEGS, 4);
      for (let i = 0; i <= 6; i++) { const m = mix(p, q, i / 6); s.beam(m, up(m, 1.05), 0.025, 0.025, LEGS, 4); }
    }
    for (let i = 1; i < n; i++) { const [u, v, y] = mix(a, b, i / n); s.box(u - 0.12, u + 0.12, v - 0.38, v + 0.38, y - 0.02, y + 0.02, STEEL); }
  };
  /** Wheels, bogies and the rocker beam under one leg, along the rail. */
  const bogie = (u, v, top = 1.9) => {
    const y = h(u, v) + 0.03;
    for (const d of [-1.25, 1.25]) {
      s.box(u + d - 1.05, u + d + 1.05, v - 0.42, v + 0.42, y + 0.55, y + 1.15, shades.get(LEGS)[3]);
      for (const w of [-0.52, 0.52]) s.beam([u + d + w, v - 0.16, y + 0.4], [u + d + w, v + 0.16, y + 0.4], 0.4, 0.4, WHEEL, 10, true);
    }
    s.box(u - 1.7, u + 1.7, v - 0.36, v + 0.36, y + 1.1, top, LEGS);
    s.box(u + (u < 0 ? -2.75 : 2.35), u + (u < 0 ? -2.35 : 2.75), v - 0.3, v + 0.3, y + 0.55, y + 0.95, WHEEL); // buffer
    return y;
  };
  const turn = () => s.at(c.e, c.n, c.rail + c.slew);
  const disc = (r, n = 16) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * Math.PI * 2), r * Math.sin((i / n) * Math.PI * 2)]);
  /** Machine house with a row of small windows, a gutter and a railed roof. */
  const house = (ring, y0, y1, k, sill, panes = { step: 2.4, gap: 1.2 }) => {
    s.prism(ring, y0, y1, k, ROOF, LEGS);
    s.windows(ring, sill, sill + 0.95, PANE, { ...panes, out: 0.03 });
    s.windows(ring, y1 - 0.14, y1 + 0.04, k, { step: 1e3, gap: 0, out: 0.08 });
    s.railing(ring, y1, 1.05, PALE, 1.8);
  };
  /** Driver's cab: glass all round the upper half. */
  const cab = (u0, u1, v0, v1, y0, y1, k) => {
    s.box(u0, u1, v0, v1, y0, y1, k, ROOF);
    const r = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    s.windows(r, y0 + 0.8, y1 - 0.25, PANE, { step: 1, gap: 0.12, out: 0.03 });
    s.quad([u1 + 0.03, v0 + 0.1, y0 + 0.1], [u1 + 0.03, v1 - 0.1, y0 + 0.1], [u1 + 0.03, v1 - 0.1, y0 + 0.72], [u1 + 0.03, v0 + 0.1, y0 + 0.72], PANE);
  };
  /** Ropes from the end of the jib with a yellow hook block. */
  const hook = (u, y, down, size) => {
    for (const d of [-0.25, 0.25]) for (const v of [-0.2, 0.2]) s.rope([u + d * size, v * size, y], [u + d * size, v * size, y - down]);
    s.beam([u, -0.3 * size, y - down - 0.4 * size], [u, 0.3 * size, y - down - 0.4 * size], 0.55 * size, 0.55 * size, HOOK, 10, true);
    s.beam([u, 0, y - down - 0.9 * size], [u, 0, y - down - 1.7 * size], 0.1 * size, 0.05 * size, STEEL, 5);
  };
  /** The pointed frame at the end of a double jib, from the head of the jib [u, y] and the corner behind it to the tip. */
  const flyJib = (head, back, tip, bays, wide) => {
    const w = wide / 2, t = 0.35;
    lattice([[...at(back, w)], [...at(back, -w)], [...at(head, -w)], [...at(head, w)]], [[tip[0], t, tip[1] + 0.45], [tip[0], -t, tip[1] + 0.45], [tip[0], -t, tip[1] - 0.45], [tip[0], t, tip[1] - 0.45]], bays, JIB, 0.17, 0.08);
    for (const q of [back, head, tip]) s.beam([q[0], -w * 0.9, q[1]], [q[0], w * 0.9, q[1]], 0.42, 0.42, JIB, 10, true); // pins and sheaves
    s.box(tip[0] - 1.1, tip[0] + 0.7, -0.75, 0.75, tip[1] + 0.4, tip[1] + 0.48, STEEL); // platform at the sheaves
    s.railing(rect(tip[0] - 0.2, 0, 0.9, 0.75), tip[1] + 0.48, 1, PALE, 1.8);
    tips.push([tip[0], 0, tip[1] + 1.7], [back[0], 0, back[1] + 0.8]);
  };
  const at = ([u, y], v) => [u, v, y];

  return {
    tips, bar, hull, across, girder, lattice, ladder, bogie, turn, disc, house, cab, hook, flyJib,
    /** Maschinefabriek Hensen, Rotterdam 1962; the jibs renewed in 1974. Gauge 15 m, 90 tons at 20 m, 25 tons at 57 m. */
    hensen() {
      const X = 6.4, Y = 7.5, TOP = 10.4, RING = 20;
      for (const v of [-Y, Y]) {
        for (const u of [-X, X]) {
          bogie(u, v);
          hull([...rect(u, v, 0.75, 0.55)].map((p) => [...p, 1.9]), rect(u * 0.95, v * 0.95, 0.95, 0.6).map((p) => [...p, TOP - 1.1]), LEGS);
          // Haunches where the legs meet the frame.
          hull(rect(u * 0.95 - Math.sign(u) * 0.9, v * 0.95, 0.1, 0.4).map((p) => [...p, TOP - 2.9]), rect(u * 0.95 - Math.sign(u) * 1.6, v * 0.95, 0.9, 0.4).map((p) => [...p, TOP - 1.1]), LEGS);
        }
        s.box(-X + 0.7, X - 0.7, v - 0.4, v + 0.4, 1.95, 2.75, LEGS);
        s.box(-X - 0.6, X + 0.6, v * 0.95 - 0.55, v * 0.95 + 0.55, TOP - 1.1, TOP, LEGS);
      }
      for (const u of [-X, X]) s.box(u * 0.95 - 0.5, u * 0.95 + 0.5, -Y + 0.8, Y - 0.8, TOP - 1.1, TOP, LEGS);
      const [U, V] = [X + 0.55, Y + 0.1];
      s.railing([[-4.6, -V], [U, -V], [U, V], [-U, V], [-U, -V], [-5.9, -V], [-5.9, -Y - 1.2], [-4.6, -Y - 1.2]], TOP, 1.05, PALE, 2, true); // open where the stair arrives, and on round its landing
      // Framework from the portal up to the slewing ring, tapering from the corners and from the middle of each side.
      const low = [[X, Y], [0, Y], [-X, Y], [-X, 0], [-X, -Y], [0, -Y], [X, -Y], [X, 0]].map(([u, v]) => [u * 0.95, v * 0.95]);
      low.forEach(([u, v], i) => {
        const l = Math.hypot(u, v), top = [(u / l) * 3.1, (v / l) * 3.1, RING - 0.6], foot = [u, v, TOP];
        if (i % 2 === 0) bar(foot, top, 0.42, 0.36, LEGS);
        else for (const j of [i - 1, (i + 1) % 8]) { const [a, b] = low[j], m = Math.hypot(a, b); bar(foot, mix([a, b, TOP], [(a / m) * 3.1, (b / m) * 3.1, RING - 0.6], 0.55), 0.2, 0.2, LEGS); }
      });
      const mid = [0, 2, 4, 6].map((i) => { const [u, v] = low[i], m = Math.hypot(u, v); return mix([u, v, TOP], [(u / m) * 3.1, (v / m) * 3.1, RING - 0.6], 0.55); });
      mid.forEach((p, i) => bar(p, mid[(i + 1) % 4], 0.2, 0.2, LEGS));
      hull(rect(0, 0, 1.3, 1.3).map((p) => [...p, TOP - 0.2]), rect(0, 0, 0.9, 0.9).map((p) => [...p, RING - 0.8]), LEGS); // shaft for cables and stairs
      s.prism(disc(3.5), RING - 0.9, RING, LEGS, STEEL, STEEL);
      s.railing(disc(4.3, 12), RING - 0.9, 1.05, PALE, 3); s.prism(disc(4.35, 12), RING - 1, RING - 0.9, STEEL, STEEL, STEEL);
      ladder([X + 0.95, Y * 0.95, 2.8], [X + 0.75, Y * 0.95, TOP + 1]);
      ladder([2.4, 0.2, TOP], [2.4, 0.2, RING - 1]);
      flight([1.8, -Y - 0.75, 2.8], [-4.6, -Y - 0.75, TOP]); s.box(-5.9, -4.6, -Y - 1.2, -Y - 0.18, TOP - 0.1, TOP, STEEL); // outside the frame, up to a landing beside it

      turn();
      const L = 40, a = c.luff, foot = [3.4, 23.6], P = (t) => [foot[0] + Math.cos(a) * L * t, foot[1] + Math.sin(a) * L * t], head = P(1);
      s.prism(disc(3.1), RING, RING + 0.9, STEEL, STEEL, STEEL);
      // The house, bleached to a pale blue, has its corners cut off at the rear, where the wall is darker and once bore the yard's badge: here a plain ring.
      const base = RING + 1.3, WALL = [[-9, 1.9], [-9, -1.9], [-7.5, -3.2], [2.2, -3.2], [2.2, 3.2], [-7.5, 3.2]], FLOOR = [[-7.8, 1.4], [-7.8, -1.4], [-6.8, -2.5], [2.2, -2.5], [2.2, 2.5], [-6.8, 2.5]];
      s.cap(FLOOR, RING + 0.7, LEGS, true); s.box(2.2, 3.6, -2.6, 2.6, RING + 0.7, base, LEGS, STEEL);
      house(WALL, base, RING + 6.2, HOUSE, RING + 3.6, { step: 3, gap: 1.8, filter: (a, b) => Math.abs(b[0] - a[0]) > 8 });
      s.windows(WALL, base + 0.05, RING + 6, HOUSE, { step: 1.87, gap: 1.79, out: 0.05 }); // welded ribs
      s.skin(FLOOR, () => RING + 0.7, WALL, () => base, LEGS); // its underside slopes in
      s.box(-9.07, -8.98, -1.8, 1.8, base + 0.1, RING + 6.1, REAR);
      for (let i = 0; i < 28; i++) { const [p, q] = [i, i + 1].map((k) => (k / 14) * Math.PI), at = (w, o) => [-9.09, 1.55 * o * Math.cos(w), RING + 3.9 + 1.1 * o * Math.sin(w)]; s.quad(at(p, 1), at(q, 1), at(q, 0.9), at(p, 0.9), PALE, true); }
      cab(3, 5.8, -4.6, -2.3, RING + 1.4, RING + 4, HOUSE);
      girder([[...foot, 1.3, 4], [...P(0.13), 3.1, 3.3], [...P(0.3), 2.9, 2.6], [...head, 1.5, 1.7]], JIB);
      for (const v of [-1.75, 1.75]) hull(rect(3.4, v, 0.8, 0.3).map((p) => [...p, RING + 1.3]), rect(3.4, v, 0.45, 0.3).map((p) => [...p, foot[1] + 0.7]), JIB);
      // Rear frame with the swinging counterweight, a pair of drums.
      const post = [-4.6, RING + 11];
      for (const v of [-1.7, 1.7]) {
        bar([-7.8, v, RING + 6.2], [...at(post, v * 0.8)], 0.28, 0.25, JIB);
        bar([1.2, v, RING + 6.2], [...at(post, v * 0.8)], 0.28, 0.25, JIB);
      }
      const arm = [post[0] - 4.6, post[1] - 2.2];
      girder([[post[0] + 1.2, post[1] + 0.5, 1, 1.4], [...arm, 1.4, 1.8]], JIB);
      s.beam([arm[0], -2.7, arm[1]], [arm[0], 2.7, arm[1]], 1.75, 1.75, JIB, 18, true);
      for (const v of [-1, 1]) s.beam([post[0] + 1.2, v, post[1] + 0.5], [...at(P(0.3), v)], 0.2, 0.2, STEEL, 5); // racks that raise the jib
      // The tie from the rear frame holds the pointed jib level while the main jib is raised.
      const back = [head[0] - 1.6, head[1] + 2.4], drop = -1.24 + (Math.PI / 2 - a) * 0.55, tip = [head[0] + Math.cos(drop) * 26, head[1] + Math.sin(drop) * 26];
      girder([[...post, 0.7, 1.5], [...mix(post, back, 0.5), 0.95, 1.1], [...back, 0.6, 0.8]], JIB);
      flyJib(head, back, tip, 8, 1.8);
      for (const v of [-0.5, 0.5]) { s.rope(at(back, v), at(tip, v * 0.4)); s.rope([-3, v, RING + 6.2], at(back, v)); }
      hook(tip[0] - 2.2, tip[1] - 0.2 + 2.2 * Math.tan(-drop), 9, 1.15);
      hook(tip[0], tip[1] - 0.4, 14, 0.5);
      return [-1, 1].map((d) => rect(0, d * Y, X + 2.8, 0.75));
    },

    /** Kampnagel, Hamburg 1954, on the wider portal of 1961. Gauge 15 m, 40 tons at 21 m, 6 tons at 39 m; an open framework throughout. */
    kampnagel() {
      const X = 8, Y = 7.5, RING = 20.5, LEVELS = [2, 7.6, 13.6, RING - 0.8];
      const corner = (i, y) => { const t = (y - 2) / (RING - 2.8), q = [[1, 1], [-1, 1], [-1, -1], [1, -1]][i % 4]; return [q[0] * (X + (2.3 - X) * t), q[1] * (Y + (2.3 - Y) * t), y]; };
      for (const u of [-X, X]) for (const v of [-Y, Y]) bogie(u, v, 2.1);
      for (let i = 0; i < 4; i++) {
        bar(corner(i, 2), corner(i, RING - 0.8), 0.42, 0.3, LEGS);
        for (let l = 1; l < 4; l++) {
          const y0 = LEVELS[l - 1], y1 = LEVELS[l], a = corner(i, y1), b = corner(i + 1, y1), m = mix(a, b, 0.5);
          bar(a, b, 0.24, 0.24, LEGS);
          if (l === 1) { // knees only, so that lorries get through
            bar(corner(i, 4.6), mix(a, b, 0.27), 0.16, 0.16, LEGS); bar(corner(i + 1, 4.6), mix(a, b, 0.73), 0.16, 0.16, LEGS);
          } else { bar(corner(i, y0), m, 0.17, 0.17, LEGS); bar(corner(i + 1, y0), m, 0.17, 0.17, LEGS); }
        }
      }
      for (const y of [LEVELS[1], LEVELS[2]]) { const r = [0, 1, 2, 3].map((i) => corner(i, y).slice(0, 2)); bar(corner(0, y), corner(2, y), 0.14, 0.14, LEGS); bar(corner(1, y), corner(3, y), 0.14, 0.14, LEGS); s.railing([r[2], r[1], r[0], r[3]], y + 0.2, 1, PALE, 2.4); }
      lattice(rect(0, 0, 0.8, 0.8).map((p) => [...p, LEVELS[1]]), rect(0, 0, 0.8, 0.8).map((p) => [...p, RING - 0.8]), 7, LEGS, 0.09, 0.05); // stair tower
      ladder([X + 0.5, Y, 2.1], [corner(0, LEVELS[1])[0] + 0.5, corner(0, LEVELS[1])[1], LEVELS[1] + 1]);
      s.prism(disc(3.3), RING - 0.9, RING - 0.2, LEGS, STEEL, STEEL);
      s.prism(disc(4.1, 12), RING - 1.4, RING - 1.3, STEEL, STEEL, STEEL); s.railing(disc(4.05, 12), RING - 1.3, 1.05, PALE, 3);
      for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2, u = 4.4 * Math.cos(t), v = 4.4 * Math.sin(t); s.beam([u, v, RING - 1.5], [u * 1.09, v * 1.09, RING - 2], 0.12, 0.34, PALE, 8, true); } // floodlights

      turn();
      const L = 39.5, a = c.luff, foot = [3.1, RING + 1.4], P = (t) => [foot[0] + Math.cos(a) * L * t, foot[1] + Math.sin(a) * L * t], d = [Math.cos(a), Math.sin(a)];
      const back = [[3, -2.8], [3, 2.8], [-5.4, 2.8], [-6.9, 1.4], [-6.9, -1.4], [-5.4, -2.8]].reverse();
      const plan = back.map(([u, v]) => [u, -v]).reverse();
      s.prism(plan.map(([u, v]) => [u * 0.97, v * 0.97]), RING - 0.1, RING + 0.6, LEGS, STEEL, LEGS);
      house(plan, RING + 0.6, RING + 5.1, SEA, RING + 2.6);
      cab(2.9, 5.3, -3.7, -1.5, RING + 0.7, RING + 3.2, SEA);
      // Open tower on the roof that carries the ropes of the jib.
      const peak = [-1.6, RING + 14.6];
      lattice(rect(-1.4, 0, 1.9, 1.9).map((p) => [...p, RING + 5.1]), rect(peak[0], 0, 0.75, 1.1).map((p) => [...p, peak[1]]), 3, JIB, 0.19, 0.1);
      s.box(peak[0] - 1.5, peak[0] + 1.6, -1.3, 1.3, peak[1], peak[1] + 0.12, STEEL); s.railing(rect(peak[0], 0, 1.5, 1.3), peak[1] + 0.12, 1, PALE, 1.5);
      for (const v of [-0.6, 0, 0.6]) s.beam([peak[0], v - 0.1, peak[1] + 0.7], [peak[0], v + 0.1, peak[1] + 0.7], 0.6, 0.6, JIB, 12, true);
      const cut = (t, deep, wide) => across(P(t), d, deep, wide);
      lattice(cut(0, 0.5, 4.2), cut(0.18, 2.4, 2.9), 3, JIB, 0.17, 0.08);
      lattice(cut(0.18, 2.4, 2.9), cut(0.6, 2.2, 2), 8, JIB, 0.16, 0.075);
      lattice(cut(0.6, 2.2, 2), cut(1, 0.9, 1), 10, JIB, 0.14, 0.065);
      const tip = P(1);
      for (const t of [0.985, 0.93]) { const q = P(t); s.beam([q[0], -0.55, q[1]], [q[0], 0.55, q[1]], 0.5, 0.5, JIB, 12, true); }
      for (const v of [-0.8, -0.3, 0.3, 0.8]) { s.rope([peak[0], v, peak[1] + 1.2], at(P(0.98), v * 0.5)); s.rope([peak[0], v, peak[1] + 1.2], [P(0.66)[0] - d[1] * 1.1, v, P(0.66)[1] + d[0] * 1.1]); s.rope([peak[0], v, peak[1] + 0.7], [-4.5, v, RING + 5.1]); }
      hook(P(0.93)[0], P(0.93)[1] - 0.3, 8, 1);
      hook(tip[0], tip[1] - 0.3, 13, 0.5);
      tips.push([tip[0], 0, tip[1] + 0.9], [peak[0], 0, peak[1] + 1.9]);
      return [-X, X].flatMap((u) => [-Y, Y].map((v) => rect(u, v, 2.8, 0.7)));
    },

    /** Kone K4476, 1974: portal 12 m high and 15 m wide, 75 m high with the jib stretched out, 12 tons at 63 m. */
    kone() {
      const Y = 7.5, KNEE = 7, HIGH = 17, COL = 35.4;
      for (const v of [-Y, Y]) {
        for (const u of [-8.6, -4.6, 4.6, 8.6]) bogie(u, v, 2);
        // Long skirts over the bogies, highest in the middle.
        const S = (w) => [[-11.4, 1.9], [11.4, 1.9], [11.4, 2.9], [4.6, KNEE], [-4.6, KNEE], [-11.4, 2.9]].map(([u, y]) => [u, v + w, y]);
        const f = S(-0.6), b = S(0.6);
        s.poly(f, LEGS); s.poly([...b].reverse(), LEGS);
        f.forEach((p, i) => { const j = (i + 1) % 6; s.quad(b[i], b[j], f[j], p, LEGS); });
        for (const u of [-3.2, 3.2]) hull(rect(u, v, 1.4, 0.6).map((p) => [...p, KNEE]), rect(u * 0.95, Math.sign(v) * 2.4, 1.5, 1).map((p) => [...p, HIGH - 3]), LEGS);
      }
      s.prism(rect(0, 0, 4.6, 3.5), HIGH - 3.4, HIGH, LEGS, STEEL, LEGS);
      s.railing(rect(0, 0, 4.5, 3.4), HIGH, 1.05, PALE, 1.8);
      s.box(-2.25, 2.25, -2.25, 2.25, HIGH, COL, LEGS);
      for (let y = HIGH + 3; y < COL; y += 3) s.windows(rect(0, 0, 2.25, 2.25), y, y + 0.12, LEGS, { step: 1e3, gap: 0, out: 0.05 }); // weld seams
      s.box(-3.5, -2.25, -0.9, 0.9, 27, 30, LEGS); s.box(-2.75, -2.25, -0.35, 0.35, HIGH, COL - 1, STEEL); // lift and its track
      ladder([0.6, 7.5 + 0.7, 2.2], [0.6, 7.5 + 0.7, KNEE]);
      ladder([2.6, 0.9, HIGH], [2.6, 0.9, COL - 0.6]);

      turn();
      const L = 49.5, a = c.luff, foot = [3.2, COL + 3], P = (t) => [foot[0] + Math.cos(a) * L * t, foot[1] + Math.sin(a) * L * t], head = P(1);
      s.prism(disc(2.9), COL - 0.5, COL + 0.7, STEEL, STEEL, STEEL);
      hull(rect(0, 0, 2.4, 2.4).map((p) => [...p, COL + 0.7]), rect(0, 0, 2.7, 2.4).map((p) => [...p, COL + 6.2]), SKY);
      const box = [[-12.6, -3], [-2.4, -3], [-2.4, 3], [-12.6, 3]];
      house(box, COL + 1.6, COL + 5.6, SKY, COL + 3.4);
      s.box(-13.6, -12.6, -2.9, 2.9, COL + 0.8, COL + 7, SKY, SKY); // ballast at the back
      cab(2.6, 6.4, -4.1, -1.8, COL + 0.9, COL + 3.8, JIB);
      // The mast leans back over the machine house and ends in a beam with the counterweight.
      const top = [-7.6, COL + 26];
      girder([[-0.4, COL + 6, 4.2, 3.2], [...top, 2.7, 2.2]], JIB);
      girder([[-5.2, COL + 26.3, 2, 2.3], [-13.6, COL + 27.3, 1.7, 2]], JIB);
      s.box(-15.4, -13.4, -1.5, 1.5, COL + 25, COL + 29.6, JIB, STEEL);
      s.box(-6.2, -2, -1.7, 1.7, COL + 20.6, COL + 23.6, SKY, ROOF); // winch cabin
      s.windows(rect(-4.1, 0, 2.1, 1.7), COL + 21.8, COL + 22.8, PANE, { step: 2, gap: 1, out: 0.03 });
      girder([[...foot, 3.3, 3.6], [...P(0.25), 3, 2.8], [...head, 1.7, 1.7]], JIB);
      for (const v of [-0.9, 0.9]) { bar([-4.5, v, COL + 20], [...at(P(0.27), v)], 0.24, 0.2, JIB); bar([-3.2, v, COL + 16], [...at(P(0.24), v)], 0.2, 0.2, JIB); }
      const back = [head[0] - 6.2, head[1] + 4.6], tip = [head[0] + 23, head[1] - 14];
      girder([[-7.4, COL + 27.4, 1.1, 1.6], [...mix([-7.4, COL + 27.4], back, 0.5), 1.2, 1.2], [...back, 0.8, 1]], JIB);
      flyJib(head, back, tip, 10, 2.2);
      for (const v of [-0.5, 0.5]) { s.rope([-10, v, COL + 26], [-11.5, v, COL + 5.6]); s.rope(at(back, v), at(tip, v * 0.4)); }
      hook(tip[0] - 2.4, tip[1] + 0.8, 9, 1.1);
      hook(tip[0], tip[1] - 0.4, 15, 0.5);
      return [-1, 1].map((d) => rect(0, d * Y, 11.6, 0.8));
    },
  };
}
