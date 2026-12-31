// The front of Broströmska stiftelsen, Kungsladugårdsgatan 17 to 27, homes for seamen of 1924 and a listed building since 2017: red brick with pilasters, portals and a cornice of stone.
// After a street photo of the whole front, close photos of the portals of 17, 19 and 23 (Wikimedia Commons, for reference only) and the city museum's conservation programme, part 2, pages 306 and 310;
// chimneys and turret from the city's aerial photo of 2025. The bays are read off the street photo and fit the city's outline of 142.6 m: the front is the same on both sides of its middle.
// Not known: the doors of 21, 25 and 27 up close, drawn like 17 and 19 on the other side; what the loggias are like inside; the pilasters of the end wall past its first eight metres.
// Metres along the wall from its southern corner, and up from the house's base.
const LONG = 142.6, MIDDLE = LONG / 2, INWARD = 5.95, RISE = 3.98; // from the front to the ridge, and from the eaves up to it
const DOORS = [-51, -17, 17, 51], GATES = [-34, 34], PIPES = [-59.5, -42.5, -25.5, -8.65, 8.65, 25.5, 42.5, 59.5];
const PILASTERS = [-9.15, -5.55, -1.7, 1.7, 5.55, 9.15], END = [2, 5, 8, 11]; // from the middle, and from either corner
const LOGGIA = 6.5;
const CHIMNEYS = [[11, 1.5], [18.8, 1.2], [26, 1.9], [34.5, 1.2], [43, 1.9], [52, 1.2], [61, 2]]; // from the middle, and how long
const FLOORS = [[1.95, 3.55], [4.8, 6.4], [7.65, 9.25]], WIDE = 1.42; // the windows' sills and tops
const PLINTH = 0.8, FRIEZE = 10.15, TOP = 11;
const BRICK = '#9a6e60', ARCH = '#8c6052', STONE = '#a39a8c', DARK_STONE = '#8d8676', CREAM = '#b9b196', WHITE = '#e9e7df', OAK = '#a8753a', RAIL = '#8a5c2c', IRON = '#26292a', TEAL = '#3c6470';
const CHIMNEY = '#74625a', SHEET = '#5a3029', GREEN = '#33453f';

/** Pieces that several of these fronts share; every one is given the pens. */
function parts(p) {
  const { t, at, ux, uy, nx, ny, paint, brick, plaster, quad, flat, pane, box } = p;
  /** A half ring of stone or brick over (u, y), from r to R, `out` before the wall, with its outer and inner edge. */
  const ring = (u, y, r, R, out, n = 10) => {
    const spot = (k, q) => [u - q * Math.cos((k / n) * Math.PI), y + q * Math.sin((k / n) * Math.PI)];
    for (let k = 0; k < n; k++) {
      quad([spot(k, r), spot(k + 1, r), spot(k + 1, R), spot(k, R)], out);
      const m = ((k + 0.5) / n) * Math.PI, c = -Math.cos(m), s = Math.sin(m);
      for (const [q, sign] of [[R, 1], [r, -1]]) {
        const [a, b] = sign > 0 ? [spot(k, q), spot(k + 1, q)] : [spot(k + 1, q), spot(k, q)];
        t.setNormal(ux * c * sign, s * sign, -uy * c * sign);
        at(a[0], a[1], out); at(b[0], b[1], out); at(b[0], b[1], 0); at(a[0], a[1], 0); t.quad();
      }
    }
  };
  /** Half a disc over (u, y). */
  const half = (u, y, r, out, n = 10) => { for (let k = 0; k < n; k += 2) quad([[u, y], ...[k + 2, k + 1, k].map((i) => [u - r * Math.cos((i / n) * Math.PI), y + r * Math.sin((i / n) * Math.PI)])], out); };
  /** A ball on a small foot, eight-sided. */
  const ball = (u, y, r, out) => {
    const around = (a, b) => [u + r * Math.cos(a) * Math.cos(b), y + r * Math.sin(b), out + r * Math.sin(a) * Math.cos(b)];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const a = (i / 6) * Math.PI, a1 = ((i + 1) / 6) * Math.PI, b = (j / 4 - 0.5) * Math.PI, b1 = ((j + 1) / 4 - 0.5) * Math.PI, m = (a + a1) / 2, h = (b + b1) / 2;
      const c = Math.cos(m) * Math.cos(h), o = Math.sin(m) * Math.cos(h);
      t.setNormal(ux * c + nx * o, Math.sin(h), -(uy * c + ny * o));
      for (const [s, z] of [[a1, b], [a, b], [a, b1], [a1, b1]]) { const [e, f, g] = around(s, z); at(e, f, g); }
      t.quad();
    }
  };
  /** A white window of two casements, each with two panes side by side and three on top of one another. */
  const casement = (u, y0, y1, wide = WIDE) => {
    const a = u - wide / 2, b = u + wide / 2;
    paint(WHITE); flat(a, b, y0, y1, 0.05); paint(DARK_STONE); box(a - 0.05, b + 0.05, y0 - 0.07, y0, 0.12);
    const w = wide / 2 - 0.13, h = (y1 - y0 - 0.16) / 3;
    for (const l of [a + 0.08, u + 0.05]) {
      pane(l, l + w, y0 + 0.08, y1 - 0.08, 0.06);
      paint(WHITE); flat(l + w / 2 - 0.018, l + w / 2 + 0.018, y0 + 0.08, y1 - 0.08, 0.07); for (const j of [1, 2]) flat(l, l + w, y0 + 0.06 + j * h, y0 + 0.1 + j * h, 0.07);
    }
  };
  /** A pilaster of stone with a foot and the two scrolls of its capital. */
  const pilaster = (u) => {
    plaster(STONE); box(u - 0.27, u + 0.27, PLINTH, FRIEZE, 0.1); box(u - 0.34, u + 0.34, PLINTH, PLINTH + 0.28, 0.16);
    plaster(DARK_STONE); box(u - 0.4, u + 0.4, FRIEZE - 0.16, FRIEZE, 0.18);
    for (const s of [-1, 1]) box(u + s * 0.33 - 0.12, u + s * 0.33 + 0.12, FRIEZE - 0.42, FRIEZE - 0.16, 0.18);
  };
  /** The plinth from `low` up, open at `doors`: [middle, half the width], from left to right; and the cornice, with its blocks unless it is `plain`. */
  const edges = (L, low, doors = [], plain) => {
    plaster(DARK_STONE); [...doors, [L, 0]].reduce((from, [u, w]) => { if (u - w > from) box(from, u - w, low, PLINTH, 0.08); return u + w; }, 0);
    paint(CREAM); box(0, L, FRIEZE, TOP - (plain ? 0.16 : 0.28), 0.12); box(0, L, TOP - 0.16, TOP, plain ? 0.3 : 0.52);
    if (plain) return;
    const n = Math.round(L / 0.84);
    for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n; box(u - 0.17, u + 0.17, TOP - 0.28, TOP - 0.16, 0.44, 0.12); }
  };
  const cellar = (u) => { paint(DARK_STONE); flat(u - 0.26, u + 0.26, 0.16, 0.7, 0.09); pane(u - 0.2, u + 0.2, 0.22, 0.64, 0.1); };
  return { ring, half, ball, casement, pilaster, edges, cellar };
}

/** Pillars on both sides of an opening `w` wide; returns where the arch begins. */
function pillars({ plaster, box }, u, w, wide, low, high) {
  for (const s of [-1, 1]) {
    const m = u + s * (w / 2 + wide / 2), h = wide / 2;
    plaster(STONE); box(m - h, m + h, low, high - 0.14, 0.2); plaster(DARK_STONE); box(m - h - 0.05, m + h + 0.05, low, 0.35, 0.25); box(m - h - 0.06, m + h + 0.06, high - 0.14, high, 0.28);
  }
}

export const BROSTROM = {
  brostromFront(pens, _, { L, ground, eaves }) {
    const { t, paint, brick, plaster, quad, back, flat, pane, box } = pens, { ring, half, ball, casement, pilaster, edges, cellar } = parts(pens);
    const k = L / LONG, mid = MIDDLE * k, low = Math.min(ground(0), ground(0.5), ground(1)) - 0.2, from = (m) => mid + m * k;
    brick(BRICK); flat(0, L, PLINTH - 0.1, FRIEZE + 0.1, 0.02);
    edges(L, low, [...[...DOORS, 0].map((m) => [from(m), 0.75]), ...GATES.map((m) => [from(m), 1.2])].sort((a, b) => a[0] - b[0]));

    // Windows: four to a section on every floor, two each side of the door; between the pilasters of the middle; and in the end bays.
    const middles = [...DOORS, ...GATES].flatMap((m) => [-6.6, -2.4, 2.4, 6.6].map((d) => from(m + d))).concat([-7.4, -3.55, 3.55, 7.4].map(from), [3.45, 9.5].flatMap((d) => [d * k, L - d * k]));
    for (const u of middles) { cellar(u); for (const [y0, y1] of FLOORS) casement(u, y0, y1); }
    for (const [y0, y1] of FLOORS.slice(1)) casement(mid, y0, y1);
    for (const m of PILASTERS) pilaster(from(m));
    for (const d of END) for (const u of [d * k, L - d * k]) pilaster(u);
    paint(IRON); for (const m of PIPES) { const u = from(m); box(u - 0.05, u + 0.05, low, FRIEZE + 0.3, 0.16, 0.04); }

    // The doors of 17 and 21: oak with a low pane, a fan of glass above, balls on the pillars and on the keystone.
    for (const m of DOORS) {
      const u = from(m), y = 2.62;
      paint(OAK); flat(u - 0.56, u + 0.56, low, y, 0.04); half(u, y, 0.56, 0.04);
      paint(RAIL); for (const [a, b] of [[0.45, 0.85], [1.05, 1.45], [1.65, 1.85]]) for (const h of [a, b]) flat(u - 0.36, u + 0.36, h - 0.02, h + 0.02, 0.05);
      pane(u - 0.34, u + 0.34, 2.05, 2.32, 0.05);
      t.setDepth(0); pane(u - 0.42, u + 0.42, y + 0.06, y + 0.3, 0.05); pane(u - 0.24, u + 0.24, y + 0.3, y + 0.46, 0.05);
      paint(RAIL); for (const s of [-0.2, 0, 0.2]) quad([[u + s * 0.3 - 0.015, y], [u + s * 0.3 + 0.015, y], [u + s * 1.2 + 0.015, y + 0.5], [u + s * 1.2 - 0.015, y + 0.5]], 0.055);
      pillars(pens, u, 1.12, 0.42, low, y);
      plaster(STONE); ring(u, y, 0.56, 0.74, 0.16); quad([[u - 0.13, y + 0.5], [u + 0.13, y + 0.5], [u + 0.2, y + 1.12], [u - 0.2, y + 1.12]], 0.24); box(u - 0.27, u + 0.27, y + 1.12, y + 1.24, 0.32);
      for (const s of [-1, 1]) ball(u + s * 0.79, y + 0.26, 0.2, 0.14);
      ball(u, y + 1.4, 0.15, 0.16);
    }
    // The gateways of 19 and its twin: oak in a lattice, a brick arch, shells on the pillars and a shield over the keystone.
    for (const m of GATES) {
      const u = from(m), y = 2.5, r = 1.05;
      paint(OAK); flat(u - r, u + r, low, y, 0.04); half(u, y, r, 0.04);
      paint(RAIL);
      for (let i = -4; i <= 8; i++) for (const s of [-1, 1]) { // slanting rails, cut off at the edges of the leaf
        const line = (x) => 0.15 + i * 0.52 + s * (x + r) * 1.15, x0 = -r, x1 = r, stop = (v) => Math.min(Math.max(v, 0.1), y + 0.35), inv = (v) => ((v - 0.15 - i * 0.52) / (s * 1.15)) - r;
        const a = [line(x0), line(x1)].map(stop), b = a.map((v) => Math.min(Math.max(inv(v), x0), x1));
        if (Math.abs(b[1] - b[0]) > 0.1) quad([[u + b[0], a[0] - 0.035], [u + b[1], a[1] - 0.035], [u + b[1], a[1] + 0.035], [u + b[0], a[0] + 0.035]], 0.05);
      }
      flat(u - 0.5, u - 0.47, low, 2.2, 0.055); flat(u + 0.45, u + 0.48, low, 2.2, 0.055); flat(u - 0.5, u + 0.48, 2.18, 2.22, 0.055);
      pillars(pens, u, 2 * r, 0.44, low, y);
      brick(ARCH); ring(u, y, r, r + 0.3, 0.08);
      plaster(STONE); box(u - 0.17, u + 0.17, y + r - 0.12, y + r + 0.42, 0.26);
      quad([[u - 0.16, y + r + 0.42], [u + 0.16, y + r + 0.42], [u + 0.34, y + r + 0.9], [u - 0.34, y + r + 0.9]], 0.16); half(u, y + r + 0.9, 0.34, 0.16);
      for (const s of [-1, 1]) { const x = u + s * (r + 0.22); quad([[x - 0.1, y], [x + 0.1, y], [x + 0.2, y + 0.42], [x - 0.2, y + 0.42]], 0.2); half(x, y + 0.42, 0.2, 0.2, 6); }
    }
    // The portal of 23: two leaves with small panes under a fan of glass, urns on banded pillars, and the shield with a ship.
    const y = 2.45, r = 0.66;
    paint('#5b4030'); flat(mid - r, mid + r, low, y, 0.04); half(mid, y, r, 0.04);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const l = mid + s * 0.33 - 0.2 + i * 0.21; pane(l, l + 0.18, 0.75 + j * 0.36, 1.06 + j * 0.36, 0.05); }
    pane(mid - 0.5, mid + 0.5, y + 0.06, y + 0.34, 0.05); pane(mid - 0.3, mid + 0.3, y + 0.34, y + 0.54, 0.05);
    pillars(pens, mid, 2 * r, 0.5, low, y); plaster(STONE);
    for (const s of [-1, 1]) { const x = mid + s * (r + 0.25); for (const h of [0.9, 1.6]) box(x - 0.29, x + 0.29, h, h + 0.12, 0.25); quad([[x - 0.1, y], [x + 0.1, y], [x + 0.21, y + 0.55], [x - 0.21, y + 0.55]], 0.2); }
    ring(mid, y, r, r + 0.2, 0.18); box(mid - 0.12, mid + 0.12, y + r - 0.08, y + r + 0.3, 0.26);
    const s0 = y + r + 0.3; quad([[mid - 0.3, s0], [mid + 0.3, s0], [mid + 0.4, s0 + 0.95], [mid - 0.4, s0 + 0.95]], 0.14); quad([[mid - 0.46, s0 + 0.95], [mid + 0.46, s0 + 0.95], [mid + 0.12, s0 + 1.18], [mid - 0.12, s0 + 1.18]], 0.18);
    paint(DARK_STONE); quad([[mid - 0.18, s0 + 0.2], [mid + 0.18, s0 + 0.2], [mid + 0.24, s0 + 0.32], [mid - 0.24, s0 + 0.32]], 0.16); quad([[mid - 0.17, s0 + 0.35], [mid + 0.17, s0 + 0.35], [mid + 0.1, s0 + 0.7], [mid - 0.06, s0 + 0.7]], 0.16);

    // In the end bays two loggias over an arched niche with a grille, on corbels of brick; the upper one has a roof of dark sheet.
    for (const u of [LOGGIA * k, L - LOGGIA * k]) {
      const w = 0.72, out = 0.42;
      paint(IRON); flat(u - 0.33, u + 0.33, 1.75, 2.9, 0.04); half(u, 2.9, 0.33, 0.04); plaster(DARK_STONE); box(u - 0.45, u + 0.45, 1.6, 1.75, 0.14); box(u - 0.1, u + 0.1, 3.2, 3.5, 0.1);
      for (const floor of [4.45, 7.15]) {
        paint(TEAL); flat(u - w, u + w, floor, floor + 1.95, 0.04); paint('#23383f'); flat(u - w, u + w, floor + 1.35, floor + 1.95, 0.05);
        pane(u - 0.4, u + 0.3, floor + 0.1, floor + 1.35, 0.055);
        brick(BRICK); t.setNormal(pens.nx * 0.8, -0.6, -pens.ny * 0.8);
        for (const [x, y, o] of [[u - w + 0.35, floor - 0.72, 0.03], [u + w - 0.35, floor - 0.72, 0.03], [u + w, floor - 0.14, out], [u - w, floor - 0.14, out]]) pens.at(x, y, o);
        t.quad();
        for (const s of [-1, 1]) { const e = u + s * w, i = u + s * (w - 0.35); t.setNormal(pens.ux * s, 0, -pens.uy * s); const q = [[i, floor - 0.72, 0.03], [e, floor - 0.14, 0.03], [e, floor - 0.14, out]]; for (const [a, b, c] of s < 0 ? [q[0], q[0], q[1], q[2]].reverse() : [q[0], q[0], q[1], q[2]]) pens.at(a, b, c); t.quad(); }
        plaster(DARK_STONE); box(u - w - 0.06, u + w + 0.06, floor - 0.14, floor, out + 0.05);
        paint(IRON); for (const x of [-w, -0.03, w - 0.06]) box(u + x, u + x + 0.06, floor, floor + 1.95, out, out - 0.06);
        box(u - w, u + w, floor + 0.86, floor + 0.92, out, out - 0.05); for (let x = -w + 0.12; x < w - 0.05; x += 0.13) box(u + x, u + x + 0.02, floor, floor + 0.86, out - 0.01, out - 0.03);
      }
      paint(IRON); box(u - w - 0.1, u + w + 0.1, 9.1, 9.28, out + 0.1); box(u - 0.35, u + 0.35, 9.28, 9.42, 0.22); box(u - 0.03, u + 0.03, 9.42, 10, 0.12, 0.06);
    }

    // On the ridge: wide chimneys where two sections meet, narrower ones over the doors, all with a lid of red-brown sheet, and the turret with its gallery and mast.
    const ridge = eaves + RISE, block = (a, b, y0, y1, half_) => { box(a, b, y0, y1, half_ - INWARD, -half_ - INWARD); back([[b, y0], [a, y0], [a, y1], [b, y1]], -half_ - INWARD); };
    for (const [m, long] of CHIMNEYS) for (const s of [-1, 1]) {
      const u = from(s * m);
      brick(CHIMNEY); block(u - long / 2, u + long / 2, ridge - 0.9, ridge + 1.15, 0.6);
      paint(SHEET); block(u - long / 2 - 0.12, u + long / 2 + 0.12, ridge + 1.15, ridge + 1.25, 0.72);
    }
    // A spike with a ball where the hip of each end meets the ridge.
    for (const u of [INWARD, L - INWARD]) { paint(GREEN); for (const [w, y0, y1] of [[0.07, -0.4, 0.6], [0.24, 0.6, 0.95], [0.07, 0.95, 1.35], [0.17, 1.35, 1.55], [0.035, 1.55, 2.6]]) block(u - w, u + w, ridge + y0, ridge + y1, w); }
    const foot = ridge + 0.7, body = foot + 2.8, h = 1.1;
    paint(SHEET); block(mid - 1.25, mid + 1.25, ridge - 1.4, foot, 1.25); block(mid - h + 0.1, mid + h - 0.1, foot, body, h - 0.1);
    for (const a of [-1, 1]) for (const o of [-1, 1]) { // posts at its corners, with spikes
      const x = mid + a * (h - 0.1), z = o * (h - 0.1) - INWARD, post = (w, y0, y1) => { box(x - w, x + w, y0, y1, z + w, z - w); back([[x + w, y0], [x - w, y0], [x - w, y1], [x + w, y1]], z - w); };
      paint(SHEET); post(0.17, foot, foot + 0.75); post(0.12, foot + 0.75, body); paint(GREEN); post(0.09, body + 0.12, body + 0.22); post(0.035, body + 0.22, body + 1.2);
    }
    paint(SHEET); block(mid - 1.35, mid + 1.35, body, body + 0.12, 1.35); block(mid - 0.75, mid + 0.75, body + 0.12, body + 0.55, 0.75);
    paint(GREEN); block(mid - 0.95, mid + 0.95, body + 1.2, body + 1.28, 0.95);
    for (let i = 0; i <= 4; i++) for (const o of [-1, 1]) {
      const x = mid - 0.85 + i * 0.425; box(x - 0.03, x + 0.03, body + 0.55, body + 1.2, o * 0.85 + 0.03 - INWARD, o * 0.85 - 0.03 - INWARD);
      box(mid + o * 0.85 - 0.03, mid + o * 0.85 + 0.03, body + 0.55, body + 1.2, i * 0.425 - 0.82 - INWARD, i * 0.425 - 0.88 - INWARD);
    }
    paint('#cfd2d0'); block(mid - 0.04, mid + 0.04, body + 0.55, body + 6.6, 0.04); block(mid - 0.6, mid + 0.6, body + 3.9, body + 3.96, 0.03);
    // A window of white lattice in each of its sides; those to the sides are drawn by hand.
    const lattice = (put) => { paint('#3a4144'); put(-0.27, 0.27, foot + 0.6, foot + 2.3, 0.02); paint(WHITE); for (const x of [-0.27, -0.12, 0.08, 0.23]) put(x, x + 0.04, foot + 0.6, foot + 2.3, 0.03); for (let i = 0; i <= 7; i++) put(-0.27, 0.27, foot + 0.6 + i * 0.238, foot + 0.64 + i * 0.238, 0.03); };
    const face = h - 0.1;
    lattice((a, b, y0, y1, o) => flat(mid + a, mid + b, y0, y1, face + o - INWARD));
    lattice((a, b, y0, y1, o) => back([[mid + b, y0], [mid + a, y0], [mid + a, y1], [mid + b, y1]], -face - o - INWARD));
    for (const s of [-1, 1]) lattice((a, b, y0, y1, o) => { t.setNormal(pens.ux * s, 0, -pens.uy * s); const x = mid + s * (face + o), [p, q] = s > 0 ? [b, a] : [a, b]; pens.at(x, y0, p - INWARD); pens.at(x, y0, q - INWARD); pens.at(x, y1, q - INWARD); pens.at(x, y1, p - INWARD); t.quad(); });
  },
  /** The walls to Oxhagsgatan, the yard and the north, not seen on any photo: the same windows and a plain oak door at each way in. `doors`: x, z, … of the house's doors, which stand on the ground before them; `clear`: x, z and half the width of a tower on the wall, no window there. */
  brostromPlain(pens, { doors = [], drop = 0, clear }, { L, ground: soil, ax, ay, ux, uy }) {
    const { brick, paint, flat, pane } = pens, { casement, edges, cellar } = parts(pens), n = Math.round(L / 4.2), ways = [], ground = (s) => soil(s) + drop;
    const along = (x, z) => (x - ax) * ux + (-z - ay) * uy, off = (x, z) => Math.abs((x - ax) * uy - (-z - ay) * ux);
    for (let i = 0; i < doors.length; i += 2) { const u = along(doors[i], doors[i + 1]); if (off(doors[i], doors[i + 1]) < 1.5 && u > 1 && u < L - 1) ways.push(u); }
    const tower = clear && off(clear[0], clear[1]) < clear[2] ? [along(clear[0], clear[1]), clear[2]] : [0, -9];
    ways.sort((a, b) => a - b);
    const low = Math.min(ground(0), ground(0.5), ground(1)) - 0.2;
    brick(BRICK); flat(0, L, PLINTH - 0.1, FRIEZE + 0.1, 0.02);
    edges(L, low, ways.map((u) => [u, 0.62]), 1);
    const foot = (u) => ground(u / L) + 0.1;
    for (const u of ways) { const y = foot(u); paint(STONE); flat(u - 0.62, u + 0.62, low, y + 2.32, 0.05); paint(OAK); flat(u - 0.5, u + 0.5, y, y + 2.2, 0.06); pane(u - 0.34, u + 0.34, y + 1.1, y + 2.05, 0.07); }
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * L) / n, g = ground(u / L), door = ways.find((d) => Math.abs(d - u) < 1.6);
      if (Math.abs(u - tower[0]) < tower[1] + 0.85) continue;
      if (g < 0.1 && door === undefined) cellar(u);
      for (const [y0, y1] of FLOORS) if (y0 > g + 0.15 && !(door !== undefined && y0 < foot(door) + 2.5)) casement(u, y0, y1);
    }
  },
  /** The end towards Ståthållaregatan: its first bay by the corner is on the street photo, a pilaster and then a window; the rest of the wall goes on with windows only. */
  brostromEnd(pens, _, { L, ground }) {
    const { brick, flat } = pens, { casement, pilaster, edges, cellar } = parts(pens);
    brick(BRICK); flat(0, L, PLINTH - 0.1, FRIEZE + 0.1, 0.02);
    edges(L, Math.min(ground(0), ground(1)) - 0.2);
    pilaster(L - 3.2);
    const n = Math.floor((L - 4.9 - 1.6) / 4.2) + 1;
    for (let i = 0; i < n; i++) { const u = L - 4.9 - i * 4.2; const g = ground(u / L); if (g < 0.1) cellar(u); for (const [y0, y1] of FLOORS) if (y0 > g + 0.15) casement(u, y0, y1); }
  },
};
