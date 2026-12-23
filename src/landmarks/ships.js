// The floating ship museum west of Göteborgsoperan, two more ships and the houseboats on the river. The map data has
// them as buildings, so without this they are drawn as blocks of flats standing in the water.
// Position, length, beam and heading come from the data outline. The type of ship is real; hull height, deck
// layout and most colours are simplified from general knowledge of such ships, not measured.
//
// Same local frame as the other river models: u points to the bow, v to port, y up from the water.

const GREY = '#8d979c', DARK = '#5d666b', BLACK = '#24282b', CREAM = '#efeae0', RED = '#983a32', WOOD = '#7d5233', PLANK = '#a08763', STEEL = '#767d80', ANTIFOUL = '#703832', BUFF = '#d2a24a';

/** Name in the data → builder, and the hull: `deck` height amidships, rise at bow and stern, bulwark, paint. */
const SHIPS = {
  'HMS Småland': [destroyer, { deck: 4.3, bow: 3.1, stern: 0.2, hull: GREY, boot: BLACK, floor: DARK, transom: 0.55, fine: 1.7 }],
  'HMS Hugin': [patrolBoat, { deck: 2.1, bow: 1.5, stern: 0, hull: GREY, boot: BLACK, floor: DARK, transom: 0.85, fine: 1.9 }],
  Kalmarsund: [navalTender, { deck: 2.1, bow: 1.4, stern: 0.2, hull: GREY, boot: BLACK, floor: DARK, transom: 0.7, bulwark: 0.7 }],
  Nordkaparen: [submarine],
  Sölve: [monitor, { deck: 0.75, bow: 0.15, stern: 0.1, hull: DARK, boot: ANTIFOUL, floor: STEEL, transom: 0.35, fine: 2.6 }],
  'M/S Fryken': [coaster, { deck: 2.5, bow: 2.1, stern: 1.2, hull: BLACK, boot: ANTIFOUL, floor: '#7a4a38', transom: 0.45, bulwark: 0.9, fine: 3.2 }],
  'S/S Marieholm': [steamer, { deck: 3.9, bow: 2, stern: 0.9, hull: CREAM, boot: ANTIFOUL, floor: PLANK, transom: 0.4, bulwark: 1 }],
  Betelskeppet: [steamer, { deck: 3.6, bow: 1.9, stern: 0.8, hull: '#26384a', boot: ANTIFOUL, floor: PLANK, transom: 0.45, bulwark: 1 }],
  Fladen: [lightship, { deck: 2.6, bow: 1.5, stern: 0.8, hull: RED, boot: BLACK, floor: PLANK, transom: 0.35, bulwark: 0.8 }],
  'Flodsprutan II': [fireBoat, { deck: 1.5, bow: 0.9, stern: 0.3, hull: RED, boot: BLACK, floor: PLANK, transom: 0.5, bulwark: 0.5 }],
  Herkules: [tug, { deck: 1.3, bow: 1.3, stern: 0.4, hull: BLACK, boot: ANTIFOUL, floor: PLANK, transom: 0.5, bulwark: 0.6 }],
  Stormprincess: [tug, { deck: 1.2, bow: 1.2, stern: 0.3, hull: '#2f4a3c', boot: ANTIFOUL, floor: PLANK, transom: 0.5, bulwark: 0.5 }],
  'Dan Broström': [carFerry],
  'Ada I': [barge, { deck: 1.7, bow: 0.5, stern: 0.4, hull: BLACK, boot: ANTIFOUL, floor: PLANK, transom: 0.6, fine: 4.5 }],
  'Ada II': [barge, { deck: 1.8, bow: 0.5, stern: 0.4, hull: '#5a3a2c', boot: ANTIFOUL, floor: PLANK, transom: 0.6, fine: 4.5 }],
  'ESAB IV': [workshopBoat, { deck: 1, bow: 0.3, stern: 0.1, hull: BLACK, boot: ANTIFOUL, floor: STEEL, transom: 0.85, fine: 4.5 }],
  Göteborgspråm: [barge, { deck: 1, bow: 0.3, stern: 0.3, hull: WOOD, boot: BLACK, floor: PLANK, transom: 0.7, fine: 4.5 }],
};

/** Everything painted; planks and wood stay matte. */
const PAINT = [GREY, DARK, BLACK, CREAM, RED, STEEL, ANTIFOUL, BUFF, '#26384a', '#2f4a3c', '#5a3a2c'];

/** Whether this data building is one of ours. */
export const isShip = (b) => (b.n in SHIPS && Math.abs(b.r[0][0]) < 9000 && Math.abs(b.r[0][1]) < 9000) || b.c === 'houseboat';

/** Draws the vessel whose outline (metres, east/north) is `ring`. `glass` = { cabin } pane colour. */
export function buildShip(s, b, ring, glass) {
  const { e, n, angle, half, beam } = axis(ring);
  s.at(e, n, angle);
  s.finish(PAINT, 0.42);
  const [draw, spec] = SHIPS[b.n] ?? [houseboat];
  const ship = { s, L: half, B: beam, glass: glass.cabin };
  if (spec) Object.assign(ship, hull(s, half, beam, spec));
  draw(ship, Math.abs(Math.round(e * 7 + n)));
  s.at(0, 0, 0);
}

/** Longest axis of an outline, pointing to its finer end. */
function axis(ring) {
  let best = 0, p, q;
  for (const a of ring) for (const b of ring) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > best) { best = d; p = a; q = b; } }
  if (ring.length === 4) { // a plain rectangle: along its longer sides, not its diagonal
    const side = (i) => Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]);
    const i = side(0) > side(1) ? 0 : 1; p = ring[i]; q = ring[i + 1];
  }
  let angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const c = Math.cos(angle), k = Math.sin(angle), local = ring.map(([x, y]) => [x * c + y * k, y * c - x * k]);
  const us = local.map((r) => r[0]), vs = local.map((r) => r[1]);
  const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), u = (u0 + u1) / 2, v = (v0 + v1) / 2;
  const width = (at) => { // of the outline across the axis
    const hit = [];
    for (let i = 0; i < local.length; i++) { const [a, f] = local[i], [b, g] = local[(i + 1) % local.length]; if (a < at !== b < at) hit.push(f + ((g - f) * (at - a)) / (b - a)); }
    return hit.length ? Math.max(...hit) - Math.min(...hit) : 0;
  };
  const near = (f) => width(u + f * (u1 - u0));
  if (near(-0.44) + near(-0.38) < near(0.44) + near(0.38)) angle += Math.PI;
  return { e: u * c - v * k, n: u * k + v * c, angle, half: (u1 - u0) / 2, beam: (v1 - v0) / 2 };
}

/** Lofted hull with deck. Returns helpers: deck height and half beam at u. */
function hull(s, L, B, { deck, bow, stern, hull: paint, boot, floor, transom = 0.4, bulwark = 0, fine = 2.3 }) {
  const sheer = (t) => deck + bulwark + (t > 0 ? bow : stern) * t * t;
  const at = (t, y) => {
    const h = Math.max(0, Math.min(1, y / sheer(t))), a = Math.abs(t);
    const u = t * (L - (t > 0 ? 0.07 * L : 0.035 * L) * (1 - h));
    const w = t > 0 ? 1 - a ** (fine + 0.9 * h) : 1 - (1 - transom * (0.55 + 0.45 * h)) * a ** 4;
    return [u, B * (0.9 + 0.1 * h) * Math.max(0, w)];
  };
  const T = Array.from({ length: 29 }, (_, i) => Math.sin(((i / 14 - 1) * Math.PI) / 2) * 0.7 + (i / 14 - 1) * 0.3);
  const rows = [() => -1.2, () => 0.3, (t) => sheer(t) * 0.55, (t) => sheer(t) - 0.12, sheer], colour = [boot, paint, paint, floor === DARK ? paint : CREAM];
  const P = (t, y, d, w = 0) => { const [u, v] = at(t, y); return [u, d * Math.max(0, v - w), y]; };
  for (const d of [-1, 1]) {
    s.grid(rows.map((f) => T.map((t) => P(t, f(t), d))), (r) => colour[r], d < 0);
    if (bulwark) s.grid([(t) => sheer(t) - bulwark - 0.02, sheer].map((f) => T.map((t) => P(t, f(t), d, 0.1))), () => (floor === DARK ? paint : CREAM), d > 0);
  }
  for (let r = 0; r < 4; r++) { // flat stern
    const a = rows[r](-1), b = rows[r + 1](-1);
    s.quad(P(-1, a, 1), P(-1, a, -1), P(-1, b, -1), P(-1, b, 1), colour[r]);
    if (bulwark && r === 3) s.quad([-L + 0.12, -B * transom, a - bulwark], [-L + 0.12, B * transom, a - bulwark], [-L + 0.12, B * transom, b], [-L + 0.12, -B * transom, b], CREAM);
  }
  for (let i = 0; i < T.length - 1; i++) {
    const [a, wa] = at(T[i], 99), [b, wb] = at(T[i + 1], 99), ya = sheer(T[i]) - bulwark - 0.02, yb = sheer(T[i + 1]) - bulwark - 0.02;
    s.quad([a, -wa, ya], [b, -wb, yb], [b, wb, yb], [a, wa, ya], floor);
  }
  const rail = (u) => sheer(u / L);
  return { rail, deck: (u) => rail(u) - bulwark, side: (u, y = 99) => at(u / L, y)[1] };
}

// ---------- Parts ----------

/** Deckhouse with rounded-off front, a row of windows and an overhanging roof. Returns the roof height. */
function house({ s, glass }, u0, u1, w, y0, h, wall, roof = CREAM, { nose = 0.6, frame = null, step = 1.7, sill = 0.45, over = 0.25 } = {}) {
  const p = [[u0, -w], [u1 - nose, -w], [u1, -w * 0.55], [u1, w * 0.55], [u1 - nose, w], [u0, w]], top = y0 + h;
  s.prism(p, y0 - 0.5, top, wall, roof);
  if (frame) s.windows(p, y0 + h * sill - 0.08, top - 0.32, frame, { step, gap: 0.4, out: 0.03 });
  s.windows(p, y0 + h * sill, top - 0.4, glass, { step, gap: 0.6, out: 0.06 });
  s.box(u0 - over, u1 + over, -w - over, w + over, top, top + 0.12, roof);
  return top + 0.12;
}
/** Raked funnel with a dark top and optional band. */
function funnel(s, u, y, h, r, k, band = null, v = 0) {
  const P = (f) => [u - h * 0.12 * f, v, y + h * f];
  s.beam(P(-0.1), P(1), r, r * 0.95, k, 12, true);
  if (band) s.beam(P(0.55), P(0.75), r * 1.03, r * 1.02, band, 12, true);
  s.beam(P(0.86), P(1.03), r * 1.04, r * 1.04, BLACK, 12, true);
}
function mast(s, u, y0, y1, k = BUFF, r = 0.13) { s.beam([u, 0, y0 - 0.3], [u - (y1 - y0) * 0.03, 0, y1], r, r * 0.45, k, 7, true); return [u - (y1 - y0) * 0.03, 0, y1]; }
/** Four-legged lattice mast with yards. */
function lattice(s, u, y0, y1, r, k) {
  const c = (f, i) => { const q = r * (1 - 0.75 * f); return [u + (i & 1 ? q : -q), (i & 2 ? q : -q), y0 + (y1 - y0) * f]; };
  for (let i = 0; i < 4; i++) s.beam(c(-0.02, i), c(1, i), 0.09, 0.06, k, 4);
  for (let f = 0; f < 0.95; f += 0.2) for (const [i, j] of [[0, 1], [1, 3], [3, 2], [2, 0]]) { s.beam(c(f, i), c(f + 0.2, j), 0.045, 0.045, k, 4); s.beam(c(f + 0.2, i), c(f + 0.2, j), 0.045, 0.045, k, 4); }
  for (const [f, w] of [[0.62, 2.6], [0.85, 1.8]]) s.beam([u, -w, y0 + (y1 - y0) * f], [u, w, y0 + (y1 - y0) * f], 0.06, 0.06, k, 4);
  s.beam([u, 0, y1 - 0.2], [u, 0, y1 + 2.4], 0.07, 0.03, k, 5);
}
/** Gun turret: faceted house with one or two barrels. dir = 1 points to the bow. */
function turret(s, u, y, r, h, dir, barrel, twin, k = GREY) {
  const p = [[-1, -0.7], [0.45, -0.8], [0.95, -0.4], [0.95, 0.4], [0.45, 0.8], [-1, 0.7]].map(([a, b]) => [u + dir * a * r, dir * b * r]);
  const q = p.map(([a, b]) => [u + (a - u) * 0.82 - dir * r * 0.05, b * 0.85]);
  s.beam([u, 0, y - 0.3], [u, 0, y + 0.25], r * 0.8, r * 0.8, k, 12, true);
  s.loft([[p, y + 0.2], [p, y + 0.2 + h * 0.5], [q, y + 0.2 + h]], k, k);
  for (const v of twin ? [-0.3, 0.3] : [0]) s.beam([u + dir * r * 0.7, v * r, y + h * 0.6], [u + dir * (r * 0.9 + barrel), v * r, y + h * 0.6 + barrel * 0.1], r * 0.07 + 0.04, r * 0.05 + 0.03, DARK, 7, true);
}
/** Guard rail along both sides between u0 and u1. */
function rails({ s, deck, side }, u0, u1, k = GREY, step = 2.4) {
  const n = Math.max(2, Math.round((u1 - u0) / step));
  for (const d of [-1, 1]) for (let i = 0; i <= n; i++) {
    const P = (j) => { const u = u0 + ((u1 - u0) * j) / n; return [u, d * Math.max(0, side(u) - 0.15), deck(u)]; }, a = P(i), up = ([x, v, y], h) => [x, v, y + h];
    s.beam(a, up(a, 1), 0.03, 0.03, k, 3);
    if (i < n) { const b = P(i + 1); for (const h of [0.5, 1]) s.beam(up(a, h), up(b, h), 0.022, 0.022, k, 3); }
  }
}
/** Portholes in the hull side. */
function ports({ s, side, glass }, u0, u1, step, y, r = 0.2) {
  for (const d of [-1, 1]) for (let u = u0; u <= u1; u += step) {
    const v = side(u, y) + 0.04, w = side(u + 0.3, y) + 0.04, lean = (w - v) / 0.3;
    s.poly(Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 * -d, x = Math.cos(a) * r; return [u + x, d * (v + lean * x), y + Math.sin(a) * r]; }), glass);
  }
}
/** Small open boat in chocks. */
function lifeboat(s, u, v, y, len = 5) {
  const p = [[-0.5, 0.05], [-0.33, 0.16], [0, 0.2], [0.33, 0.16], [0.5, 0.03]].map(([a, b]) => [a * len, b * len]);
  const ring = (f) => [...p.map(([a, b]) => [u + a * f, v - b * f]), ...p.slice().reverse().map(([a, b]) => [u + a * f, v + b * f])];
  s.loft([[ring(0.6), y], [ring(0.92), y + 0.45], [ring(1), y + 0.9]], CREAM, '#c96f35');
}
function hatch(s, u0, u1, w, y, k = '#6f7a63') { s.box(u0, u1, -w, w, y - 0.1, y + 0.8, STEEL); s.box(u0 - 0.1, u1 + 0.1, -w - 0.1, w + 0.1, y + 0.8, y + 0.95, k); }
/** Swedish flag on a staff at the stern. */
function ensign(s, u, y) {
  s.beam([u, 0, y - 0.2], [u - 0.5, 0, y + 2.6], 0.05, 0.03, CREAM, 5);
  const x = u - 0.5;
  s.box(x - 1.9, x, -0.02, 0.02, y + 1.35, y + 2.5, '#1f5fa8');
  s.box(x - 0.85, x - 0.6, -0.035, 0.035, y + 1.35, y + 2.5, '#f3c62f'); s.box(x - 1.9, x, -0.035, 0.035, y + 1.81, y + 2.04, '#f3c62f');
}

// ---------- Ships ----------

/** Halland class: twin 12 cm turret fore and aft, two funnels, lattice mast, torpedo tubes, pennant 19. */
function destroyer(m) {
  const { s, L, B, deck, side, rail } = m, y = deck(0);
  turret(s, L * 0.66, deck(L * 0.66), 2.9, 2.6, 1, 5.2, true);
  s.box(L * 0.47, L * 0.56, -2.4, 2.4, y - 0.2, y + 2.7, GREY); turret(s, L * 0.525, y + 2.7, 1.9, 1.8, 1, 3.2, true);
  const a = house(m, L * 0.2, L * 0.47, B * 0.72, y, 2.7, GREY, DARK, { step: 3.4, sill: 0.6 }), b = house(m, L * 0.26, L * 0.45, B * 0.6, a, 2.5, GREY, DARK, { step: 2.4, sill: 0.6 });
  const c = house(m, L * 0.31, L * 0.43, B * 0.52, b, 2.4, GREY, DARK, { step: 1.1, sill: 0.5 });
  s.beam([L * 0.35, 0, c - 0.1], [L * 0.35, 0, c + 1.6], 1.5, 1.3, GREY, 12, true); s.beam([L * 0.35, -2.4, c + 1.7], [L * 0.35, 2.4, c + 1.7], 0.22, 0.22, DARK, 6, true);
  lattice(s, L * 0.21, a, 27, 1.7, GREY);
  s.box(L * 0.18, L * 0.235, -0.5, 0.5, 19.2, 19.4, DARK); s.beam([L * 0.2, -2.1, 20.2], [L * 0.2, 2.1, 20.2], 0.55, 0.55, STEEL, 6, true);
  s.box(-L * 0.2, L * 0.2, -B * 0.5, B * 0.5, y - 0.2, y + 2.3, GREY, DARK);
  for (const u of [L * 0.1, -L * 0.13]) { s.box(u - 3, u + 2.6, -1.7, 1.7, y + 2.2, y + 3.4, GREY); funnel(s, u, y + 3.2, 5.6, 1.45, GREY); }
  for (const u of [L * 0.0, -L * 0.24]) for (const v of [-1.2, -0.6, 0, 0.6, 1.2]) s.beam([u - 3.6, v, y + (u ? 1 : 3)], [u + 3.6, v, y + (u ? 1 : 3)], 0.29, 0.29, DARK, 7, true);
  const f = house(m, -L * 0.5, -L * 0.33, B * 0.5, y, 2.6, GREY, DARK, { step: 3.4, sill: 0.6 });
  mast(s, -L * 0.36, f, 17, GREY, 0.2);
  turret(s, -L * 0.45, f, 1.6, 1.5, -1, 2.4, false);
  turret(s, -L * 0.66, deck(-L * 0.66), 2.9, 2.6, -1, 5.2, true);
  for (const d of [-1, 1]) { lifeboat(s, L * 0.04 - 9, d * (B * 0.72), y + 1.3, 7); for (const u of [L * 0.16, -L * 0.29]) turret(s, u, y + 2.3, 0.8, 0.9, 1, 1.9, false); }
  for (const d of [-1, 1]) number(m, 19, L * 0.56, d, 2.6);
  rails(m, -L * 0.96, L * 0.93, GREY, 3.2); ports(m, -L * 0.6, L * 0.5, 4.4, 2.7); ensign(s, -L + 1.2, rail(-L));
  for (const [u, w] of [[L * 0.2, 27], [-L * 0.36, 17]]) s.rope([u, 0, w - 1], [u > 0 ? L * 0.95 : -L * 0.95, 0, deck(u > 0 ? L * 0.95 : -L * 0.95) + 1]);
}
/** Two-digit pennant number painted on the hull side, as seven-segment strokes. */
function number({ s, side }, n, u, d, y0) {
  const SEG = { 1: 'bc', 2: 'abged', 9: 'abcdfg' }, W = 1.15, H = 1.05, t = 0.17;
  String(n).split('').forEach((c, i) => {
    const x0 = (i - 0.5) * 1.9 - W / 2;
    const bar = (xa, xb, ya, yb) => { // x runs left to right as seen from that side
      const P = (x, y) => { const q = u - d * x; return [q, d * (side(q, y) + 0.05), y]; };
      s.quad(P(xa, ya), P(xb, ya), P(xb, yb), P(xa, yb), '#f2f3f2');
    };
    const m = y0 + H, e = y0 + 2 * H;
    const strokes = { a: [0, W, e - t, e + t], g: [0, W, m - t, m + t], d: [0, W, y0 - t, y0 + t], b: [W - t, W + t, m, e], c: [W - t, W + t, y0, m], f: [-t, t, m, e], e: [-t, t, y0, m] };
    for (const k of SEG[c]) { const [a, b, f, g] = strokes[k]; bar(x0 + a, x0 + b, f, g); }
  });
}

/** Missile patrol boat: 57 mm gun forward, wheelhouse amidships, radar mast, launch boxes aft. */
function patrolBoat(m) {
  const { s, L, B, deck, rail } = m;
  turret(s, L * 0.48, deck(L * 0.48), 1.5, 1.6, 1, 2.8, false);
  const a = house(m, -L * 0.25, L * 0.24, B * 0.66, deck(0), 1.9, GREY, DARK, { step: 3, sill: 0.62 }), b = house(m, -L * 0.02, L * 0.2, B * 0.55, a, 1.8, GREY, DARK, { step: 1, sill: 0.45 });
  lattice(s, -L * 0.04, a, b + 6, 0.8, GREY); s.beam([L * 0.07, 0, b], [L * 0.07, 0, b + 1.2], 0.7, 0.6, CREAM, 10, true);
  for (const d of [-1, 1]) for (const u of [-0.45, -0.68]) s.beam([L * u - 1.4, d * B * 0.5, deck(-L) + 0.6], [L * u + 1.5, d * B * 0.68, deck(-L) + 1.7], 0.5, 0.5, DARK, 4);
  rails(m, -L * 0.95, L * 0.9); ensign(s, -L + 0.4, rail(-L));
}
function navalTender(m) {
  const { s, L, B, deck, rail } = m;
  const a = house(m, -L * 0.45, L * 0.12, B * 0.62, deck(0), 2.2, GREY, DARK, {}), b = house(m, -L * 0.12, L * 0.09, B * 0.5, a, 2.1, GREY, DARK, { step: 1 });
  mast(s, -L * 0.1, b, b + 6, GREY); funnel(s, -L * 0.28, a, 2.4, 0.7, GREY);
  hatch(s, L * 0.24, L * 0.48, B * 0.4, deck(L * 0.3), DARK);
  const top = mast(s, L * 0.55, deck(L * 0.55), 9, GREY); s.beam([L * 0.54, 0, deck(0) + 1.4], [L * 0.26, 0, deck(0) + 4.6], 0.1, 0.07, GREY, 6); s.rope(top, [L * 0.95, 0, rail(L * 0.95)]);
  ports(m, -L * 0.6, L * 0.5, 3, 1.5); ensign(s, -L + 0.6, rail(-L));
}
/** Draken class: rounded casing low in the water, fin with periscopes, tapering to the stern. */
function submarine({ s, L, B }) {
  const r = (t) => B * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** (t > 0 ? 3.4 : 2.1))), top = (t) => 1.55 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** (t > 0 ? 6 : 3)));
  const T = Array.from({ length: 25 }, (_, i) => Math.sin(((i / 12 - 1) * Math.PI) / 2)), N = 10;
  // Rows run from the starboard waterline over the top to port.
  s.grid(Array.from({ length: N + 1 }, (_, j) => { const a = -0.35 + ((Math.PI + 0.7) * j) / N; return T.map((t) => [t * L, -Math.cos(a) * r(t), Math.sin(a) * top(t) - 0.05]); }), (j) => (j === 0 || j === N - 1 ? '#5a2c28' : '#2b3034'), true);
  const w = B * 0.3;
  for (let i = 0; i < 12; i++) { const a = -L * 0.72 + i * L * 0.125; s.box(a, a + L * 0.125, -w, w, 0.9, 1.68, '#2b3034', '#40474b'); }
  const fin = (g, x = 0) => [[-3.6 - g + x, 0], [-1.5 + x, -0.85 - g], [2.2 + x, -0.85 - g], [3.5 + g + x, -0.35], [3.5 + g + x, 0.35], [2.2 + x, 0.85 + g], [-1.5 + x, 0.85 + g]].map(([a, b]) => [a + L * 0.1, b]);
  s.loft([[fin(0.25), 1.4], [fin(0.05), 3], [fin(-0.05), 5.4]], '#2b3034', '#40474b');
  for (const [u, h, q] of [[0.4, 8.6, 0.12], [-0.7, 7.9, 0.15], [-1.9, 7, 0.2]]) s.beam([L * 0.1 + u, 0, 5.2], [L * 0.1 + u, 0, h], q, q * 0.8, STEEL, 7, true);
  for (const d of [-1, 1]) { s.box(L * 0.72, L * 0.77, d > 0 ? 0.6 : -2.6, d > 0 ? 2.6 : -0.6, 0.75, 0.9, '#2b3034'); for (let u = -L * 0.68; u < L * 0.76; u += L * 0.09) s.beam([u, d * w, 1.6], [u, d * w, 2.5], 0.025, 0.025, STEEL, 3); s.rope([-L * 0.68, d * w, 2.5], [L * 0.74, d * w, 2.5]); }
  ensign(s, -L * 0.72, 1.7);
}
/** Coastal monitor of 1875: almost no freeboard, a gun house and a funnel. */
function monitor(m) {
  const { s, L, B, deck } = m, y = deck(0);
  s.beam([L * 0.32, 0, y - 0.2], [L * 0.32, 0, y + 2.3], 2.5, 2.5, DARK, 18, true); s.beam([L * 0.32 + 2, 0, y + 1.3], [L * 0.32 + 5, 0, y + 1.4], 0.36, 0.26, BLACK, 9, true);
  s.beam([L * 0.32, 0, y + 2.3], [L * 0.32, 0, y + 3.2], 0.75, 0.7, DARK, 10, true);
  house(m, -L * 0.42, -L * 0.02, B * 0.42, y, 1.9, STEEL, DARK, { step: 2.4 });
  funnel(s, -L * 0.12, y + 1.9, 4.4, 0.65, BLACK); mast(s, -L * 0.5, y, 9, WOOD, 0.12);
  rails(m, -L * 0.9, L * 0.92, STEEL, 2.6); ensign(s, -L + 1, y);
}
/** Coaster: bridge and engine aft, two holds, mast with derricks between them. */
function coaster(m) {
  const { s, L, B, deck, rail } = m;
  const a = house(m, -L * 0.86, -L * 0.42, B * 0.72, deck(-L * 0.6) + 0.1, 2.3, CREAM, PLANK, { frame: WOOD }), b = house(m, -L * 0.62, -L * 0.44, B * 0.62, a, 2.1, CREAM, PLANK, { frame: WOOD, step: 1.1 });
  const c = house(m, -L * 0.57, -L * 0.45, B * 0.5, b, 2, WOOD, CREAM, { step: 1 });
  funnel(s, -L * 0.68, a, 4.6, 0.95, BLACK, CREAM); mast(s, -L * 0.5, c, c + 5, BUFF);
  for (const d of [-1, 1]) lifeboat(s, -L * 0.76, d * B * 0.5, a + 0.3, 5);
  hatch(s, -L * 0.34, -L * 0.02, B * 0.52, deck(0)); hatch(s, L * 0.12, L * 0.5, B * 0.52, deck(L * 0.1));
  const top = mast(s, L * 0.05, deck(0), 16, BUFF, 0.24);
  for (const d of [-1, 1]) { s.beam([L * 0.05 + d * 0.4, 0, 4.3], [L * 0.05 + d * L * 0.3, 0, 7.4], 0.15, 0.09, BUFF, 6, true); s.rope(top, [L * 0.05 + d * L * 0.3, 0, 7.4]); }
  s.rope(top, [L * 0.95, 0, rail(L * 0.95)]); s.rope(top, [-L * 0.5, 0, c + 4]);
  s.beam([L * 0.74, -0.8, deck(L * 0.74) + 0.5], [L * 0.74, 0.8, deck(L * 0.74) + 0.5], 0.4, 0.4, STEEL, 8, true);
  ports(m, -L * 0.8, -L * 0.45, 2.6, 2.1); ensign(s, -L + 0.5, rail(-L));
}
/** 1930s passenger steamer: two saloon decks, bridge forward, one funnel, two masts. */
function steamer(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.68, L * 0.5, B * 0.78, y, 2.5, CREAM, PLANK, { step: 1.9, nose: 1.4 });
  s.railing([[-L * 0.68, -B * 0.8], [L * 0.48, -B * 0.8], [L * 0.48, B * 0.8], [-L * 0.68, B * 0.8]], a, 1, CREAM, 2.2);
  const b = house(m, -L * 0.42, L * 0.4, B * 0.56, a, 2.4, CREAM, PLANK, { step: 1.9, nose: 1.2 }), c = house(m, L * 0.2, L * 0.36, B * 0.54, b, 2.2, WOOD, CREAM, { step: 1 });
  funnel(s, -L * 0.02, b, 5.6, 1.35, BUFF);
  const f = mast(s, L * 0.6, deck(L * 0.6), 19, BUFF, 0.2), k = mast(s, -L * 0.6, a, 17, BUFF, 0.18);
  s.rope(f, k); s.rope(f, [L * 0.97, 0, rail(L * 0.97)]); s.rope(k, [-L * 0.95, 0, rail(-L * 0.95)]);
  for (const [q, u] of [[f, 0.6], [k, -0.6]]) for (const d of [-1, 1]) for (const o of [-1.5, 0]) s.rope([q[0], 0, q[2] * 0.9], [L * u + o, d * m.side(L * u) * 0.95, rail(L * u)]);
  for (const d of [-1, 1]) for (const u of [-0.32, -0.16]) lifeboat(s, L * u, d * B * 0.66, a + 0.5, 6);
  for (const u of [0.08, -0.12]) for (const d of [-1, 1]) s.beam([L * u, d * 1.4, b], [L * u, d * 1.4, b + 1.5], 0.24, 0.24, CREAM, 8, true);
  ports(m, -L * 0.75, L * 0.66, 2.7, y - 1.5, 0.24); ensign(s, -L + 0.6, rail(-L));
}
/** Lightship: red hull and a lantern on a stout mast amidships. */
function lightship(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.5, L * 0.36, B * 0.55, y, 2.1, CREAM, PLANK, { frame: WOOD });
  s.beam([0, 0, a - 0.2], [0, 0, a + 6.2], 0.55, 0.42, RED, 12, true);
  s.beam([0, 0, a + 6.2], [0, 0, a + 6.4], 1.3, 1.3, CREAM, 12, true); s.beam([0, 0, a + 6.4], [0, 0, a + 8], 0.85, 0.85, m.glass, 10); s.beam([0, 0, a + 8], [0, 0, a + 8.9], 1, 0.15, RED, 10, true);
  s.railing(Array.from({ length: 8 }, (_, i) => [1.25 * Math.cos((i * Math.PI) / 4), 1.25 * Math.sin((i * Math.PI) / 4)]), a + 6.4, 0.9, CREAM, 2);
  const k = mast(s, -L * 0.62, y, 12, BUFF); house(m, L * 0.12, L * 0.3, B * 0.42, a, 1.9, WOOD, CREAM, { step: 1 });
  s.rope([0, 0, a + 6], [L * 0.95, 0, rail(L * 0.95)]); s.rope([0, 0, a + 6], k); s.rope(k, [-L * 0.95, 0, rail(-L * 0.95)]);
  ports(m, -L * 0.6, L * 0.55, 3, 1.7); ensign(s, -L + 0.4, rail(-L));
}
function fireBoat(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.45, L * 0.3, B * 0.6, y, 1.9, CREAM, CREAM, { frame: WOOD, step: 1.5 }); house(m, L * 0.02, L * 0.24, B * 0.5, a, 1.8, WOOD, CREAM, { step: 0.9 });
  funnel(s, -L * 0.14, a, 3, 0.6, BUFF); mast(s, -L * 0.25, a, 8.5, BUFF, 0.09);
  for (const u of [L * 0.42, -L * 0.41]) { const q = u > 0 ? deck(u) : a; s.beam([u, 0, q - 0.1], [u, 0, q + 1], 0.22, 0.18, RED, 8, true); s.beam([u, 0, q + 0.9], [u + 1.5, 0, q + 1.6], 0.14, 0.08, '#b98a3e', 7, true); }
  ensign(s, -L + 0.4, rail(-L));
}
function tug(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.3, L * 0.38, B * 0.58, y, 1.8, WOOD, CREAM, { step: 1.4, frame: CREAM }), b = house(m, L * 0.08, L * 0.36, B * 0.48, a, 1.7, WOOD, CREAM, { step: 0.8 });
  funnel(s, -L * 0.08, a, 2.8, Math.min(0.62, B * 0.26), BLACK, RED); mast(s, L * 0.04, b, b + 3.5, BUFF, 0.08);
  s.beam([-L * 0.52, 0, y - 0.1], [-L * 0.52, 0, y + 0.8], 0.16, 0.16, BLACK, 7, true); // towing post
  for (const d of [-1, 1]) for (let u = -L * 0.5; u < L * 0.6; u += 2.2) s.beam([u, d * (m.side(u, 0.9) + 0.18), 0.45], [u, d * (m.side(u, 0.9) + 0.18), 1.25], 0.2, 0.2, BLACK, 7, true);
  ensign(s, -L + 0.3, rail(-L));
}
/** Double-ended car ferry: open deck, ramps at both ends, wheelhouse on a bridge across. */
function carFerry({ s, L, B, glass }) {
  const y = 1.5, p = [[-L * 0.82, -B * 0.95], [L * 0.82, -B * 0.95], [L * 0.86, -B * 0.55], [L * 0.86, B * 0.55], [L * 0.82, B * 0.95], [-L * 0.82, B * 0.95], [-L * 0.86, B * 0.55], [-L * 0.86, -B * 0.55]];
  s.prism(p, -1, 0.3, ANTIFOUL, DARK); s.prism(p, 0.3, y, '#26384a', DARK);
  for (const d of [-1, 1]) {
    s.box(-L * 0.72, L * 0.72, d > 0 ? B * 0.72 : -B * 0.94, d > 0 ? B * 0.94 : -B * 0.72, y, y + 1.1, CREAM);
    s.box(-L * 0.3, L * 0.3, d > 0 ? B * 0.6 : -B * 0.94, d > 0 ? B * 0.94 : -B * 0.6, y, y + 4.2, CREAM);
    const v0 = d > 0 ? B * 0.6 : -B * 0.94, v1 = d > 0 ? B * 0.94 : -B * 0.6;
    s.windows([[-L * 0.3, v0], [L * 0.3, v0], [L * 0.3, v1], [-L * 0.3, v1]], y + 2.3, y + 3.3, glass, { step: 1.5, gap: 0.6, out: 0.04 });
    s.quad([d * L * 0.86, -d * B * 0.5, y], [d * L, -d * B * 0.5, y + 1.3], [d * L, d * B * 0.5, y + 1.3], [d * L * 0.86, d * B * 0.5, y], STEEL, true);
    for (const v of [-0.02, 0.02]) s.box(-L * 0.7, L * 0.7, d * B * 0.3 + v - 0.05, d * B * 0.3 + v + 0.05, y, y + 0.02, CREAM);
  }
  s.box(-L * 0.12, L * 0.12, -B * 0.94, B * 0.94, y + 4.2, y + 4.5, CREAM);
  house({ s, glass }, -L * 0.12, L * 0.12, B * 0.35, y + 4.5, 2.1, CREAM, CREAM, { step: 0.9 });
  s.beam([0, 0, y + 6.6], [0, 0, y + 10], 0.1, 0.05, BUFF, 6, true);
}
function barge(m) {
  const { s, L, B, deck } = m;
  const big = L > 12, n = big ? 3 : 1;
  for (let i = 0; i < n; i++) { const a = -L * (big ? 0.5 : 0.6) + (i * L * 1.2) / n; hatch(s, a, a + (L * 1.2) / n - 0.7, B * 0.62, deck(a), big ? '#6f7a63' : WOOD); }
  if (big) { house(m, -L * 0.88, -L * 0.6, B * 0.45, deck(-L * 0.7), 2, CREAM, WOOD, { frame: WOOD, step: 1.4 }); const t = mast(s, L * 0.76, deck(L * 0.76), 9, BUFF); s.rope(t, [L * 0.97, 0, deck(L)]); }
  for (const u of [-L * 0.94, L * 0.82]) s.beam([u, -B * 0.25, deck(u) - 0.1], [u, -B * 0.25, deck(u) + 0.6], 0.14, 0.17, BLACK, 7, true);
}
/** Floating welding workshop: one long shed on a pontoon hull. */
function workshopBoat(m) {
  const { s, L, B, deck } = m;
  house(m, -L * 0.75, L * 0.6, B * 0.72, deck(0), 2.4, '#c8b13f', DARK, { step: 1.8 }); mast(s, L * 0.75, deck(0), 5.5, BLACK, 0.08); funnel(s, -L * 0.55, deck(0) + 2.4, 1.2, 0.2, BLACK);
}
/** Houseboat: a timber or rendered house with a deck around it on a concrete pontoon. */
function houseboat({ s, L, B, glass }, seed) {
  const wall = ['#6e2f27', '#3f4a4d', '#d9d2c2', '#5a6b5b', '#8a6a48'][seed % 5], trim = seed % 5 === 2 ? '#3c4245' : CREAM, two = L > 11.5;
  s.box(-L, L, -B, B, -0.8, 0.55, '#8b8c88', PLANK);
  const p = [[-L * 0.8, -B * 0.76], [L * 0.72, -B * 0.76], [L * 0.72, B * 0.76], [-L * 0.8, B * 0.76]];
  const panes = (q, y) => { s.windows(q, y + 0.75, y + 2.25, trim, { step: 2.8, gap: 0.9, out: 0.03 }); s.windows(q, y + 0.85, y + 2.15, glass, { step: 2.8, gap: 1.1, out: 0.06 }); };
  s.prism(p, 0.5, 3.4, wall, PLANK); panes(p, 0.55);
  s.box(-L * 0.8 - 0.3, L * 0.72 + 0.3, -B * 0.76 - 0.3, B * 0.76 + 0.3, 3.4, 3.6, '#3a3f42', two ? PLANK : '#3a3f42');
  if (two) {
    const q = [[-L * 0.78, -B * 0.72], [L * 0.2, -B * 0.72], [L * 0.2, B * 0.72], [-L * 0.78, B * 0.72]];
    s.prism(q, 3.6, 6.3, wall, PLANK); panes(q, 3.6); s.box(-L * 0.78 - 0.3, L * 0.2 + 0.3, -B * 0.72 - 0.3, B * 0.72 + 0.3, 6.3, 6.5, '#3a3f42');
    s.railing([[L * 0.22, -B * 0.76], [L * 0.72, -B * 0.76], [L * 0.72, B * 0.76], [L * 0.22, B * 0.76]], 3.6, 1, trim, 1.8, true);
  }
  s.railing([[-L + 0.15, -B + 0.15], [L - 0.15, -B + 0.15], [L - 0.15, B - 0.15], [-L + 0.15, B - 0.15]], 0.55, 0.95, trim, 2.4);
}
