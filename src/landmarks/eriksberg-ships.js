// The ships along the two jetties at Eriksberg's quay, beside the three-master (three-master.js), which the map does not have. Place, length, beam, heading, the colours of
// the decks and what stands on them are read off the city's aerial photo of 2025 (CC0); five lie up to 2 m further out than there, clear of the map's jetties. Guesses: every height, the colours of the hulls, the rigs. No names on them.
// Drawn with the sculptor of landmarks-river.js: u points to the bow, v to port, y up from the water. No three.js or ctx here.
import { pointInRing } from '../core/geo.js';
import { ANTIFOUL, BLACK, CREAM, DARK, GREY, PLANK, STEEL, WOOD, funnel, hatch, house, hull, mast, ports, rails } from './ship-parts.js';

const WHITE = '#e9e9e4', NAVY = '#27476e', AQUA = '#7fb0bb', SEA = '#53806a', MOSS = '#7d927a', TARP = '#4d7a70', HAZE = '#8f9a94', ROOF = '#1f5a4c', CANVAS = '#cfcab8', TAR = '#33302e', SHEET = '#8b8f88';
const PANE = { hex: '#3f5a68', g: 1, lit: 0.35 };

/** Bow and stern [x, z], beam, the hull as ship-parts.js takes it, and what stands on deck. */
const SHIPS = [
  { bow: [-2881.2, 645.8], stern: [-2874, 674.1], beam: 6.2, build: yacht, spec: { deck: 1.9, bow: 1.5, stern: 0.2, hull: WHITE, boot: NAVY, floor: NAVY, transom: 0.7, bulwark: 0.3 } },
  { bow: [-2870.8, 630.8], stern: [-2865.2, 647.2], beam: 4.8, build: yacht, spec: { deck: 1.3, bow: 1.1, stern: 0.2, hull: WHITE, boot: ANTIFOUL, floor: '#b9bcb6', transom: 0.6, bulwark: 0.2 } },
  { bow: [-2821.2, 708], stern: [-2846.2, 647.6], beam: 10.2, build: cargo, spec: { deck: 3.3, bow: 1.8, stern: 1.2, hull: '#3f6350', boot: ANTIFOUL, floor: MOSS, transom: 0.5, bulwark: 0.9, fine: 3.4, raised: [0.7, 1.7] } },
  { bow: [-2810.1, 743.3], stern: [-2822.3, 714.1], beam: 7, build: guard, spec: { deck: 2.1, bow: 1.5, stern: 0.1, hull: GREY, boot: BLACK, floor: '#4b514e', transom: 0.75, bulwark: 0.4 } },
  { bow: [-2905.9, 724.4], stern: [-2896.1, 757.2], beam: 9.2, build: liner, spec: { deck: 2.9, bow: 1.8, stern: 0.6, hull: NAVY, boot: ANTIFOUL, floor: AQUA, transom: 0.5, bulwark: 0.9 } },
  { bow: [-2923, 738.8], stern: [-2914.6, 763], beam: 5.2, build: twoMaster, spec: { deck: 1.5, bow: 1.1, stern: 0.5, hull: '#cfd3cc', boot: '#3b5a4c', floor: HAZE, transom: 0.45, bulwark: 0.45 } },
  { bow: [-2902.8, 796], stern: [-2912.8, 769.6], beam: 7.4, build: oldSailer, spec: { deck: 2.1, bow: 1.4, stern: 0.9, hull: TAR, boot: ANTIFOUL, floor: '#6b635c', transom: 0.55, bulwark: 0.8 } },
  { bow: [-2885.6, 786.8], stern: [-2894, 764.2], beam: 5, build: workBoat, spec: { deck: 1.3, bow: 0.9, stern: 0.2, hull: '#33483f', boot: ANTIFOUL, floor: SEA, transom: 0.7, bulwark: 0.4, fine: 3.5 } },
  { bow: [-2887.7, 765.9], stern: [-2882.7, 780.9], beam: 4.4, build: covered, spec: { deck: 1.1, bow: 0.8, stern: 0.3, hull: '#e2e0d6', boot: ANTIFOUL, floor: PLANK, transom: 0.45 } },
  { bow: [-2838.8, 760.2], stern: [-2826, 794.4], beam: 9.6, build: tender, spec: { deck: 2.6, bow: 2, stern: 0.7, hull: '#5d7f6d', boot: ANTIFOUL, floor: SEA, transom: 0.6, bulwark: 0.8, raised: [0.12, 1.6] } },
].map(placed);

/** With its middle, its heading and half its length, from where bow and stern are. */
export function placed(ship) {
  const { bow: [x0, z0], stern: [x1, z1] } = ship;
  return { ...ship, e: (x0 + x1) / 2, n: -(z0 + z1) / 2, angle: Math.atan2(z1 - z0, x0 - x1), half: Math.hypot(x0 - x1, z0 - z1) / 2 };
}
/** The outline [east, north] of a hull along its rail, in 2 x `parts` steps a side. */
export function outline({ e, n, angle, half }, { side }, parts) {
  const c = Math.cos(angle), k = Math.sin(angle), us = Array.from({ length: 2 * parts + 1 }, (_, i) => (i / parts - 1) * half * 0.995);
  return [...us.map((u) => [u, -side(u)]), ...us.reverse().map((u) => [u, side(u)])].map(([u, v]) => [e + u * c - v * k, n + u * k + v * c]);
}

/** One model for them all. Its middle is in the water between the jetties, where the ground of the map is as high as the quay. */
export const ERIKSBERG_SHIPS = { name: 'Ships at Eriksberg', e: -2875, n: -720, afloat: true, build: fleet };

/** The two pontoons beside them, as eriksberg-pontoons.js draws them. */
const PONTOONS = [{ e: -2939.5, n: -697.7, angle: -1.13, half: 25.1, beam: 3.2 }, { e: -2913.8, n: -640.1, angle: 0.381, half: 25.3, beam: 2.2 }];

/** Is a boat 5 m across here in the way of one of them? Nobody else moors there. */
export const byShips = (x, z) => x > -2960 && x < -2795 && z > 620 && z < 810 && [...SHIPS, ...PONTOONS].some(({ e, n, angle, half, beam }) => {
  const c = Math.cos(angle), k = Math.sin(angle), a = half + 5, b = beam / 2 + 4;
  return pointInRing(x, z, [[a, b], [a, -b], [-a, -b], [-a, b]].flatMap(([u, v]) => [e + u * c - v * k, -(n + u * k + v * c)]));
});

function fleet(s) {
  s.finish([WHITE, NAVY, AQUA, SEA, MOSS, HAZE, GREY, STEEL, DARK, BLACK, CREAM, TAR, ROOF, ANTIFOUL, '#3f6350', '#33483f', '#5d7f6d', '#cfd3cc'], 0.42);
  const solids = SHIPS.map((ship) => {
    const { e, n, angle, half, beam, build, spec } = ship;
    s.at(e, n, angle);
    const m = { s, L: half, B: beam / 2, glass: PANE, ...hull(s, half, beam / 2, spec) };
    build(m);
    return outline(ship, m, 6);
  });
  s.at(0, 0, 0);
  return solids;
}

/** Shrouds and stays of a mast at u with its top `t`. */
export function stays({ s, L, side, rail }, u, t) {
  for (const d of [-1, 1]) for (const o of [-1.4, 0]) s.rope([t[0], 0, t[2] * 0.92], [u + o, d * side(u + o) * 0.95, rail(u + o)]);
  s.rope(t, [L * 0.96, 0, rail(L * 0.96)]); s.rope(t, [-L * 0.94, 0, rail(-L * 0.94)]);
}

function yacht(m) {
  const { s, L, B, deck } = m, y = deck(0);
  const a = house(m, -L * 0.86, L * 0.42, B * 0.76, y, 2.1, WHITE, WHITE, { nose: 1.6, step: 1.9 }), b = house(m, -L * 0.3, L * 0.22, B * 0.62, a, 1.9, WHITE, WHITE, { nose: 1.2, step: 1.4 });
  s.beam([-L * 0.05, 0, b], [-L * 0.09, 0, b + 2.2], 0.09, 0.05, WHITE, 6); s.box(-L * 0.1, -L * 0.04, -0.9, 0.9, b + 1.2, b + 1.35, WHITE);
  rails(m, L * 0.4, L * 0.94, '#c9ccca', 1.8);
}
/** A coaster: bridge and engine aft, one long row of hatches, two derricks before the forecastle. */
function cargo(m) {
  const { s, L, B, deck, rail } = m, y = deck(-L * 0.7);
  const a = house(m, -L * 0.84, -L * 0.5, B * 0.64, y, 2.5, CREAM, CANVAS, { step: 2.2 }), b = house(m, -L * 0.72, -L * 0.48, B * 0.72, a, 2.4, CREAM, CANVAS, { step: 1.9 }), c = house(m, -L * 0.6, -L * 0.48, B * 0.8, b, 2.3, CREAM, WHITE, { step: 1.1 });
  funnel(s, -L * 0.68, b, 4, 1.1, SEA, CREAM); mast(s, -L * 0.55, c, c + 5, CREAM);
  const N = 15, u0 = -L * 0.42, step = (L * 0.8) / N;
  s.box(u0, u0 + L * 0.8, -B * 0.55, B * 0.55, deck(0) - 0.1, deck(0) + 1.1, MOSS);
  for (let i = 0; i < N; i++) s.box(u0 + i * step + 0.06, u0 + (i + 1) * step - 0.06, -B * 0.58, B * 0.58, deck(0) + 1.1, deck(0) + 1.3, SHEET);
  hatch(s, L * 0.44, L * 0.6, B * 0.5, deck(L * 0.45), DARK);
  for (const d of [-1, 1]) { const f = [L * 0.72, d * B * 0.36, deck(L * 0.72)]; s.beam(f, [f[0], f[1], f[2] + 7.5], 0.24, 0.18, CREAM, 8, true); s.beam([f[0] - 0.4, f[1], f[2] + 1.2], [L * 0.42, d * B * 0.3, f[2] + 3.4], 0.14, 0.1, CREAM, 6, true); s.rope([f[0], f[1], f[2] + 7.4], [L * 0.42, d * B * 0.3, f[2] + 3.4]); }
  s.beam([L * 0.72, -B * 0.36, deck(L * 0.72) + 7.2], [L * 0.72, B * 0.36, deck(L * 0.72) + 7.2], 0.12, 0.12, CREAM, 6);
  s.beam([L * 0.85, -0.9, rail(L * 0.85) - 0.3], [L * 0.85, 0.9, rail(L * 0.85) - 0.3], 0.42, 0.42, STEEL, 8, true);
  ports(m, -L * 0.85, -L * 0.5, 2.7, 2.2);
}
/** A grey ship of the kind the navy or the coast guard sells off. */
function guard(m) {
  const { s, L, B, deck } = m, y = deck(0);
  const a = house(m, -L * 0.45, L * 0.35, B * 0.68, y, 2.2, GREY, '#59605c', { step: 2.6 }), b = house(m, -L * 0.05, L * 0.28, B * 0.56, a, 2.1, GREY, '#59605c', { step: 1.1 });
  const t = mast(s, -L * 0.02, b, b + 6, DARK, 0.12); s.beam([t[0] + 0.1, -1.6, b + 4], [t[0] + 0.1, 1.6, b + 4], 0.06, 0.06, DARK, 4); stays(m, -L * 0.02, t);
  funnel(s, -L * 0.24, a, 2.4, 0.7, GREY); hatch(s, -L * 0.8, -L * 0.58, B * 0.4, deck(-L * 0.7), SHEET); rails(m, -L * 0.95, L * 0.93, '#7b847f', 2.2);
}
/** Dark blue with decks in pale blue, white houses, a white hatch on the after deck. */
function liner(m) {
  const { s, L, B, deck } = m, y = deck(0);
  s.box(L * 0.52, L * 0.72, -B * 0.5, B * 0.5, deck(L * 0.6), deck(L * 0.6) + 0.25, NAVY);
  const a = house(m, -L * 0.12, L * 0.52, B * 0.8, y, 2.4, WHITE, AQUA, { step: 1.9 }), b = house(m, L * 0.12, L * 0.5, B * 0.66, a, 2.3, WHITE, WHITE, { step: 1.2 });
  funnel(s, L * 0.02, a, 4.2, 1, NAVY, WHITE); stays(m, L * 0.1, mast(s, L * 0.1, b, b + 7, WHITE));
  hatch(s, -L * 0.52, -L * 0.22, B * 0.36, deck(-L * 0.4), WHITE); house(m, -L * 0.88, -L * 0.7, B * 0.5, deck(-L * 0.8), 2, WHITE, WHITE, { step: 1.4 });
  ports(m, -L * 0.7, L * 0.6, 2.6, 1.7);
}
/** Two masts without sails and a pole at the bow. */
function twoMaster(m) {
  const { s, L, B, deck, rail } = m;
  house(m, -L * 0.6, -L * 0.12, B * 0.55, deck(-L * 0.4), 1.3, HAZE, CREAM, { step: 1.5 }); house(m, L * 0.05, L * 0.3, B * 0.45, deck(L * 0.2), 0.9, HAZE, '#9c5a52', { step: 1.3 });
  for (const [u, h] of [[L * 0.38, 15], [-L * 0.3, 12.5]]) { stays(m, u, mast(s, u, deck(u), h, WOOD, 0.14)); s.beam([u - 0.3, 0, deck(u) + 2.3], [u - L * 0.45, 0, deck(u) + 2.6], 0.12, 0.1, CANVAS, 7, true); }
  s.beam([L * 0.85, 0, rail(L * 0.85)], [L + 6, 0, rail(L) + 1.4], 0.13, 0.07, WOOD, 6, true);
}
/** Dark, broad and old: houses fore and aft, a bowsprit, two short masts. */
function oldSailer(m) {
  const { s, L, B, deck, rail } = m;
  house(m, -L * 0.85, -L * 0.5, B * 0.62, deck(-L * 0.7), 1.7, '#5a4637', '#7b7f85', { step: 1.5 }); hatch(s, -L * 0.3, -L * 0.02, B * 0.42, deck(0), '#6b635c'); house(m, L * 0.18, L * 0.42, B * 0.5, deck(L * 0.3), 1.6, '#5a4637', CREAM, { step: 1.4 });
  for (const [u, h] of [[L * 0.08, 14], [-L * 0.4, 11.5]]) stays(m, u, mast(s, u, deck(u), h, '#5f4a36', 0.17));
  s.beam([L * 0.8, 0, rail(L * 0.8)], [L + 8.2, 0, rail(L) + 1.9], 0.19, 0.09, '#5f4a36', 7, true);
}
function workBoat(m) {
  const { s, L, B, deck } = m, y = deck(0);
  const a = house(m, -L * 0.75, -L * 0.15, B * 0.6, y, 1.7, SEA, CREAM, { step: 1.8 }); house(m, L * 0.12, L * 0.45, B * 0.55, y, 2.2, CREAM, WHITE, { step: 1 });
  hatch(s, -L * 0.12, L * 0.08, B * 0.5, y, NAVY); mast(s, L * 0.2, y + 2.2, y + 6.5, CREAM, 0.08); funnel(s, -L * 0.3, a, 1.5, 0.35, DARK);
}
/** A sailing boat laid up under a tarpaulin over a ridge, from the stern (-1) forward over the parts `T` of its length. */
export function covered({ s, L, side, rail }, cloth = TARP, T = [-0.97, -0.6, -0.2, 0.2, 0.6, 0.97]) {
  const at = (t, o, y) => [t * L, o * side(t * L), rail(t * L) + y];
  const up = (t) => 1.5 * (1 - 0.5 * t * t);
  for (let i = 0; i < T.length - 1; i++) {
    const [a, b] = [T[i], T[i + 1]];
    s.quad(at(a, -1.02, -0.15), at(b, -1.02, -0.15), at(b, 0, up(b)), at(a, 0, up(a)), cloth); s.quad(at(a, 0, up(a)), at(b, 0, up(b)), at(b, 1.02, -0.15), at(a, 1.02, -0.15), cloth);
  }
  for (const [t, d] of [[T[0], -1], [T.at(-1), 1]]) { const p = [at(t, -d * 1.02, -0.15), at(t, d * 1.02, -0.15), at(t, 0, up(t))]; s.poly(p, cloth); }
}
/** Green decks, a dark green house amidships, a pale awning over the stern. */
function tender(m) {
  const { s, L, B, deck } = m, y = deck(-L * 0.1), aft = deck(-L * 0.7) + 2.5;
  const a = house(m, -L * 0.42, L * 0.06, B * 0.78, y, 2.4, WHITE, '#77706a', { step: 1.9 }), b = house(m, -L * 0.12, L * 0.05, B * 0.7, a, 2.2, WHITE, ROOF, { step: 1.1, nose: 1.2 });
  stays(m, -L * 0.05, mast(s, -L * 0.05, b, b + 6.5, CREAM)); funnel(s, -L * 0.24, a, 3, 0.8, SEA, WHITE);
  const edge = [-0.46, -0.6, -0.75, -0.88, -0.97].map((t) => [t * L, m.side(t * L) * 0.96]);
  s.prism([...edge, ...edge.reverse().map(([u, v]) => [u, -v])], aft, aft + 0.12, CANVAS, CANVAS);
  for (const [u, v] of edge) for (const d of [-1, 1]) s.beam([u, d * v * 0.96, deck(u)], [u, d * v * 0.96, aft], 0.05, 0.05, CREAM, 5);
  hatch(s, L * 0.24, L * 0.42, B * 0.36, deck(L * 0.3), SEA);
  s.beam([L * 0.62, 0, deck(L * 0.62)], [L * 0.62, 0, deck(L * 0.62) + 1.3], 0.7, 0.6, STEEL, 10, true); ports(m, -L * 0.5, L * 0.5, 2.6, 1.6);
}
