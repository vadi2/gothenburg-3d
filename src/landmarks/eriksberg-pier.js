// Before the shipyard's halls at Eriksberg: the boats along the first pier's east side, the two boats on the second pier's west side, the rails and piles of the ferry's floating stage, and
// two ship's propellers on the paving. Place, length, beam, heading and the colours seen from above: the city's aerial photo of 2025 (CC0; docs/reference/eriksberg.md).
// Two bows moved 1 m off the map's pier. Guesses: all heights, the rigs, the hulls' sides, the hubs under the propellers. No names on the boats.
// Drawn with the sculptor of landmarks-river.js: u points to the bow, v to port, y up from the water. No three.js or ctx here.
import { covered, outline, placed, stays } from './eriksberg-ships.js';
import { ANTIFOUL, CREAM, DARK, PLANK, STEEL, WOOD, house, hull, mast, rails } from './ship-parts.js';

const WHITE = '#e9e9e4', PALE = '#d3d6d2', NAVY = '#27476e', BLUE = '#2f7fb8', SEA = '#3f8f8c', TARP = '#7c8a90', SAND = '#c9b48c', PINK = '#b8565e', GLASSY = '#2b3940', ALU = '#c9ccca';
const PANE = { hex: '#3f5a68', g: 1, lit: 0.3 };
const SMALL = { deck: 1, bow: 0.45, stern: 0.05, hull: WHITE, boot: NAVY, floor: PALE, transom: 0.6 };

/** Bow and stern [x, z], beam, what stands on deck; spec: the hull where it differs from SMALL; line: m from the bow to where its ropes are made fast; quay: it lies along the quay to starboard (below 0: to port), whose rings are that far from its side; the rest is for `build`. */
const BOATS = [
  // the first pier, from its root outwards
  { bow: [-3036.9, 708.1], stern: [-3025.3, 702.1], beam: 3.6, quay: 2, build: laidUp, cloth: '#a9aeaa' },
  { bow: [-3051.2, 718.6], stern: [-3041.2, 712.6], beam: 3.8, quay: 2, build: laidUp, cloth: TARP },
  { bow: [-3050.1, 728.4], stern: [-3039.1, 726.4], beam: 3.8, build: sailer, high: 14 },
  { bow: [-3049.2, 735.2], stern: [-3035.5, 731.3], beam: 4.5, build: sailer, high: 17, panels: true, spec: { deck: 1.2 } },
  { bow: [-3046.9, 744.8], stern: [-3034.7, 743], beam: 4.5, build: motor, cloth: BLUE, spec: { deck: 1.3, bow: 0.7 } },
  { bow: [-3042.6, 751.2], stern: [-3032.1, 747.7], beam: 3.3, line: 3.5, build: sailer, high: 13, sail: NAVY },
  { bow: [-3042.1, 755.6], stern: [-3028.5, 752.9], beam: 4.3, line: 2.7, build: sailer, high: 17, hood: '#3a4a56', spec: { deck: 1.2 } },
  { bow: [-3041.6, 761.3], stern: [-3030, 759.5], beam: 3.8, build: sailer, high: 14, sail: BLUE, spec: { floor: PLANK } },
  { bow: [-3036.1, 784.3], stern: [-3028.9, 783.5], beam: 2.7, build: day, cloth: PINK, spec: { deck: 0.75, bow: 0.35 } },
  { bow: [-3034.4, 792.4], stern: [-3021.4, 791.3], beam: 3.8, build: sailer, high: 15, hood: BLUE, sail: BLUE, spec: { floor: SAND, stern: 0.3 } },
  { bow: [-3031.3, 805.1], stern: [-3013.3, 801.6], beam: 5, build: cruiser, spec: { deck: 1.5, bow: 1, stern: 0.1, transom: 0.8, bulwark: 0.3, floor: '#8f8578', boot: ANTIFOUL } },
  { bow: [-3030.2, 810.2], stern: [-3018.5, 809.3], beam: 3.2, build: sailer, high: 14, spec: { transom: 0.15, stern: 0.25 } },
  { bow: [-3028.6, 821.3], stern: [-3011.2, 814.2], beam: 6.1, build: broad, spec: { deck: 1.4, bow: 0.8, transom: 0.92, fine: 3.2 } },
  // the second pier: the old ferry with tables on deck, and the blue and white boat south of it
  { bow: [-3013.6, 698.2], stern: [-3009.3, 721.8], beam: 8.4, build: tables, fast: false, spec: { deck: 1.9, bow: 0.5, stern: 0.3, boot: BLUE, transom: 0.45, bulwark: 0.5, fine: 2.8 } },
  { bow: [-2994.6, 766.7], stern: [-2999.1, 753.6], beam: 4.6, build: motor, cloth: BLUE, fast: false, spec: { deck: 1.3, bow: 0.7, floor: BLUE } },
].map(placed);

/** Its middle is in the water beside the pier, where the ground of the map is as high as the quay. */
export const PIER_BOATS = { name: 'Boats at the first pier, Eriksberg', e: -3036, n: -768, afloat: true, build: (s) => fleet(s, BOATS) };
/** The berths that boats.data.json has by these two piers and along the quay between them give way: on the photo nobody else lies there. */
export const byFirstPier = (x, z) => x > -3126 && x < -2990 && z > 690 && z < 920;

export const PIER_TOP = 1.8; // m over the water

/** Boats made with placed(), each with a hull and what its `build` puts on it; also for bommen-marina.js. Returns their outlines. */
export function fleet(s, boats) {
  s.finish([WHITE, PALE, NAVY, BLUE, SEA, TARP, SAND, PINK, ALU, ANTIFOUL, CREAM, '#a9aeaa'], 0.4);
  const solids = boats.map((boat) => {
    const { e, n, angle, half, beam, build, spec: own, fast = true, line = 2, quay, ...look } = boat, spec = { ...SMALL, ...own };
    s.at(e, n, angle);
    const m = { s, L: half, B: beam / 2, glass: PANE, ...hull(s, half, beam / 2, spec), ...look };
    build(m);
    if (quay) for (const d of [-1, 1]) s.rope([d * half * 0.9, -Math.sign(quay) * m.side(d * half * 0.9) * 0.9, m.rail(d * half * 0.9)], [d * half * 0.8, -Math.sign(quay) * beam / 2 - quay, PIER_TOP - 0.1]);
    else if (fast) for (const d of [-1, 1]) { // to the pier, and to the ground behind
      s.rope([half * 0.93, d * 0.2, m.rail(half * 0.93)], [half + line, d * 2.2, PIER_TOP]);
      s.rope([-half * 0.97, d * m.side(-half * 0.97) * 0.9, m.rail(-half)], [-half - 4, d * 1.4, -0.1]);
    }
    return outline(boat, m, 4);
  });
  s.at(0, 0, 0);
  return solids;
}

/** The outline of a cabin that follows the hull, `share` of its width. */
function along(side, u0, u1, share) {
  const us = [0, 0.3, 0.6, 0.85, 1].map((t) => u0 + (u1 - u0) * t), wide = (u) => Math.max(0.25, side(u) * share);
  return [...us.map((u) => [u, -wide(u)]), ...us.reverse().map((u) => [u, wide(u)])];
}
/** A low cabin with a dark strip of windows. Returns its top. */
function coachroof({ s, side }, u0, u1, share, y, h, k = WHITE) {
  s.prism(along(side, u0, u1, share), y - 0.1, y + h, k, k);
  s.prism(along(side, u0, u1, share * 1.015).map(([u, v]) => [u0 + (u - u0) * 0.8 + (u1 - u0) * 0.08, v]), y + h * 0.35, y + h * 0.75, GLASSY, GLASSY);
  return y + h;
}
/** The well at the stern: a dark floor between low coamings, in pieces that follow the deck. */
function cockpit({ s, side, deck }, u0, u1) {
  const w = Math.min(side(u0), side(u1)) * 0.62, N = 4;
  for (let i = 0; i < N; i++) {
    const a = u0 + ((u1 - u0) * i) / N, b = u0 + ((u1 - u0) * (i + 1)) / N, y = Math.max(deck(a), deck(b));
    s.box(a, b, -w, w, y - 0.15, y + 0.03, '#8b8f8c');
    for (const d of [-1, 1]) s.box(a, b, d > 0 ? w : -w - 0.18, d > 0 ? w + 0.18 : -w, y - 0.15, y + 0.32, WHITE);
  }
}
/** A sprayhood: cloth over hoops, open towards the stern. */
function sprayhood({ s }, u, w, y, k) {
  s.prism([[u, -w], [u + 0.7, -w], [u + 1.35, -w * 0.7], [u + 1.35, w * 0.7], [u + 0.7, w], [u, w]], y - 0.1, y + 0.55, k, k);
  s.box(u - 0.15, u + 0.6, -w * 0.85, w * 0.85, y + 0.5, y + 0.75, k);
}
/** high: m of the mast over the deck; sail: the cover over the sail on its boom; panels: for the sun, on the coachroof. */
export function sailer(m) {
  const { s, L, deck, high, sail = '#d8d8d2', hood = NAVY, panels } = m, y = deck(0), u = L * 0.2;
  const top = coachroof(m, -L * 0.3, L * 0.55, 0.62, y, 0.5);
  cockpit(m, -L * 0.88, -L * 0.42);
  sprayhood(m, -L * 0.34, m.B * 0.55, top, hood);
  stays(m, u, mast(s, u, top, top + high, ALU, 0.09));
  s.beam([u - 0.2, 0, top + 0.95], [-L * 0.55, 0, top + 1.1], 0.17, 0.12, sail, 7, true);
  if (panels) for (const d of [-1, 1]) s.box(-L * 0.13, L * 0.16, d > 0 ? 0.12 : -1.05, d > 0 ? 1.05 : -0.12, top - 0.03, top + 0.05, '#26385c');
  rails(m, L * 0.62, L * 0.95, ALU, 1.6); rails(m, -L * 0.95, -L * 0.5, ALU, 1.8);
}
/** Under a tarpaulin, the mast still up. */
export function laidUp(m) {
  covered(m, m.cloth);
  mast(m.s, m.L * 0.15, m.deck(0), m.deck(0) + 13, ALU, 0.09);
}
/** A motor boat with a cabin forward and cloth over the well and the steering place on top. */
export function motor(m) {
  const { s, L, B, deck, cloth } = m, y = deck(0);
  coachroof(m, L * 0.18, L * 0.72, 0.7, y, 0.5);
  const a = house(m, -L * 0.3, L * 0.3, B * 0.74, y, 1.75, WHITE, WHITE, { nose: 1, step: 1.5, over: 0.1 });
  s.box(-L * 0.24, L * 0.12, -B * 0.6, B * 0.6, a - 0.05, a + 0.75, cloth);
  s.box(-L * 0.68, -L * 0.3, -B * 0.72, B * 0.72, y + 1.45, y + 1.6, cloth);
  for (const d of [-1, 1]) s.beam([-L * 0.66, d * B * 0.68, y], [-L * 0.66, d * B * 0.68, y + 1.45], 0.03, 0.03, ALU, 4);
  s.beam([-L * 0.3, 0, a], [-L * 0.34, 0, a + 2.3], 0.05, 0.03, WHITE, 5);
  rails(m, L * 0.35, L * 0.94, ALU, 1.5);
}
/** A small open boat, its forward half under a cloth. */
export function day(m) {
  const { s, L, B, deck, cloth } = m, y = deck(0);
  coachroof(m, -L * 0.05, L * 0.62, 0.78, y, 0.45, cloth); cockpit(m, -L * 0.8, -L * 0.1);
  s.box(-L * 0.12, -L * 0.02, -B * 0.55, B * 0.55, y + 0.3, y + 0.85, GLASSY);
  s.box(-L * 1.07, -L * 0.95, -0.25, 0.25, 0.1, y + 0.75, DARK);
}
/** A long white cruiser with an open deck at the stern, the front windows under green cloth and a plank out over the bow. */
function cruiser(m) {
  const { s, L, B, deck, rail } = m, y = deck(0), a = house(m, -L * 0.5, L * 0.52, B * 0.74, y, 2, WHITE, WHITE, { nose: 1.2, step: 1.7 });
  s.prism([[L * 0.34, -B * 0.62], [L * 0.52, -B * 0.42], [L * 0.52, B * 0.42], [L * 0.34, B * 0.62]], a - 0.02, a + 0.12, SEA, SEA);
  house(m, L * 0.02, L * 0.3, B * 0.5, a, 1.5, WHITE, WHITE, { nose: 0.7, step: 1.3, over: 0.1 });
  s.box(-L * 0.38, -L * 0.28, -B * 0.3, B * 0.3, a, a + 0.3, DARK);
  mast(s, -L * 0.06, a, a + 4.5, WHITE, 0.08);
  s.box(L * 0.9, L + 1, -0.3, 0.3, rail(L) - 0.1, rail(L), '#8f8578');
  rails(m, L * 0.5, L * 0.92, ALU, 1.8);
}
/** Broad and square: one white roof over nearly the whole of it. */
function broad(m) {
  const { s, L, B, deck } = m, y = deck(0), a = house(m, -L * 0.96, L * 0.46, B * 0.88, y, 2.1, WHITE, WHITE, { nose: 1.6, step: 2.1, over: 0.1 });
  s.box(-L * 0.62, -L * 0.52, -0.8, 0.8, a, a + 0.35, STEEL); s.box(-L * 0.1, L * 0.04, -1, 1, a, a + 0.3, DARK); s.box(L * 0.16, L * 0.3, -B * 0.7, -B * 0.2, a, a + 0.1, NAVY);
  rails(m, L * 0.48, L * 0.94, ALU, 1.8);
}
/** An old ferry, round at both ends: saloons on the main deck, tables on the open deck above, an awning amidships. */
function tables(m) {
  const { s, L, B, deck } = m, y = deck(0), wall = along(m.side, -L * 0.82, L * 0.7, 0.88), a = y + 2.4;
  s.prism(wall, y - 0.02, a - 0.1, WHITE, WHITE); s.prism(along(m.side, -L * 0.85, L * 0.73, 0.94), a - 0.1, a, WHITE, PALE);
  s.windows(wall, y + 0.95, y + 1.95, PANE, { step: 1.8, gap: 0.6, out: 0.06 });
  s.railing(wall, a, 1.05, ALU);
  s.box(-L * 0.16, L * 0.2, -B * 0.74, B * 0.74, a + 2.3, a + 2.42, NAVY);
  for (const u of [-L * 0.15, L * 0.19]) for (const d of [-1, 1]) s.beam([u, d * B * 0.7, a], [u, d * B * 0.7, a + 2.3], 0.05, 0.05, WHITE, 5);
  for (let u = -L * 0.66; u < L * 0.6; u += 2.3) for (const v of [-B * 0.5, 0, B * 0.5]) { // a table and its two benches
    s.box(u - 0.35, u + 0.35, v - 0.6, v + 0.6, a + 0.68, a + 0.73, PLANK); s.box(u - 0.05, u + 0.05, v - 0.3, v + 0.3, a, a + 0.68, DARK);
    for (const d of [-0.65, 0.65]) s.box(u + d - 0.15, u + d + 0.15, v - 0.6, v + 0.6, a + 0.4, a + 0.45, WOOD);
  }
}

// ---------- The ferry's stage. Its deck is a pier of bridges/eriksberg-deck.js.
/** Corners [x, z] of its open edge, without the landward side, and the gap in it where the ferry lies. */
const EDGE = [[-3074.1, 736.7], [-3078.4, 743.6], [-3073.4, 746.3], null, [-3070.4, 747.9], [-3065.1, 750.7], [-3061.5, 744.5], [-3064.7, 742.6]];
const PILES = [[-3077.3, 738.6], [-3062.3, 742.1]]; // two piles that hold it, with pale caps
const STAGE_TOP = 1.79; // m over the water, as the deck lies

export const STAGE = { name: "The ferry's stage at Eriksberg", e: -3069, n: -752, afloat: true, build(s) {
  s.finish([ALU, WHITE], 0.4);
  EDGE.forEach((a, i) => {
    const b = EDGE[i + 1]; if (!a || !b) return;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.6)), at = (t, y) => [a[0] + (b[0] - a[0]) * t, -(a[1] + (b[1] - a[1]) * t), STAGE_TOP + y];
    for (const h of [0.35, 0.7, 1.1]) s.beam(at(0, h), at(1, h), 0.03, 0.03, ALU, 4);
    for (let k = 0; k <= n; k++) s.beam(at(k / n, -0.05), at(k / n, 1.1), 0.035, 0.035, ALU, 4);
  });
  for (const [x, z] of PILES) { s.beam([x, -z, -1.5], [x, -z, 3.2], 0.36, 0.36, STEEL, 12, true); s.beam([x, -z, 3.2], [x, -z, 3.6], 0.4, 0.1, WHITE, 12, true); }
  return PILES.map(([x, z]) => [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]].map(([u, v]) => [x + u, -z + v]));
} };

// ---------- The propellers, lying flat on their hubs, four blades each. turn: of the first blade, from east towards north.
const PROPELLERS = [
  { at: [-3142.8, 785.1], r: 2.8, turn: 0.37, paint: '#b5463f', hub: '#8f332f' },
  { at: [-3129.7, 768], r: 2.7, turn: -0.33, paint: '#8d7f55', hub: '#6d6243' },
];
const LIFT = 1.45; // m from the paving to the middle of the hub, from the length of the shadows

export const SHIP_PROPELLERS = PROPELLERS.map(({ at: [x, z], r, turn, paint, hub }, i) => ({ name: `Ship's propeller ${i + 1}, Eriksberg`, e: x, n: -z, build(s) {
  s.finish([paint, hub], 0.5); s.at(x, -z, turn);
  s.beam([0, 0, -0.3], [0, 0, LIFT - 0.35], 0.75, 0.6, '#8f8c85', 14, true); s.beam([0, 0, LIFT - 0.45], [0, 0, LIFT + 0.35], 0.52, 0.44, hub, 14, true); s.beam([0, 0, LIFT + 0.35], [0, 0, LIFT + 0.75], 0.44, 0.1, hub, 14, true);
  const N = 8, M = 4;
  for (let b = 0; b < 4; b++) {
    s.at(x, -z, turn + (b * Math.PI) / 2);
    const row = (t, up) => Array.from({ length: M + 1 }, (_, j) => {
      const o = (j / M) * 2 - 1, d = 0.4 + (r - 0.4) * t, half = r * 0.3 * Math.sqrt(Math.max(0, 1 - ((t - 0.62) / (t < 0.62 ? 0.86 : 0.385)) ** 2)), pitch = 1 - 0.6 * t, across = half * o + r * 0.07 * t * t;
      return [d, across * Math.cos(pitch), LIFT + across * Math.sin(pitch) + up * 0.06 * (1 - o * o) * (1.2 - t)];
    });
    for (const up of [1, -1]) s.grid(Array.from({ length: N + 1 }, (_, i2) => row(i2 / N, up)), () => paint, up < 0);
  }
  const ring = Array.from({ length: 10 }, (_, j) => [x + Math.cos((j / 5) * Math.PI) * r * 0.8, -z + Math.sin((j / 5) * Math.PI) * r * 0.8]);
  s.at(0, 0, 0);
  return [ring];
} }));
