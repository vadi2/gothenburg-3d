// The marina at Klippan, before Sjömagasinet: old sailing boats of wood side by side, square to the long jetty, and the larger ones alongside, on the cross jetty, the northern arm and the outer corner.
// Places, lengths, headings, bowsprits and the colours seen from above: the city's aerial photo of April 2025 (CC0; docs/reference/majorna-west-from-above.md). Guesses: all heights, the rigs and
// their spars, the hulls' sides, what stands under the covers. No names on the boats. Drawn as those at Lilla Bommen (bommen-marina.js): u points to the bow, v to port, y up from the water.
import { ropes } from './bommen-marina.js';
import { covered, placed, stays } from './eriksberg-ships.js';
import { fleet, laidUp, motor } from './eriksberg-pier.js';
import { ANTIFOUL, CREAM, DARK, PLANK, WOOD, hatch, house, mast } from './ship-parts.js';

const WHITE = '#e9e9e4', TAR = '#33302e', MOSS = '#3f6350', PALE_GREEN = '#8fb3a0', TEAL = '#3f8a72', TARP = '#3d6f6c', VARNISH = '#a8662f', OLD_WOOD = '#7a5a3c', ROSE = '#b98a7c', DECKS = '#6b635c', BLUE = '#3d6f9e', RED = '#8f3f3c', SAILCLOTH = '#cfcab8', LEAD = '#8f9a94', BARGE = '#4a4d4e';

/** What the map's own boats have here gives way: x, z. */
export const inOldBoats = (x, z) => x > -3530 && x < -3437 && z > 1642 && z < 1752 && !(x < -3500 && z > 1720);

/** How hulls of wood differ from one another: a plank edge and more spring at bow and stern than on the new ones. */
const SMALL = { deck: 0.8, bow: 0.65, stern: 0.3, transom: 0.35, bulwark: 0.12, boot: ANTIFOUL, floor: PLANK }, LARGE = { deck: 1.5, bow: 1.2, stern: 0.6, transom: 0.4, bulwark: 0.4, boot: ANTIFOUL, floor: DECKS };
const SOUTH = 2.3; // m: the map's jetties lie that much further south than the photo's, and the boats with them
/** Bow and stern [x, z] on the photo, without the bowsprit, beam, what stands on deck. masts: part of the half length and m over the deck; sprit: m of the bowsprit before the bow. */
const BOATS = [
  // the outer corner and the northern arm
  { bow: [-3524.3, 1680], stern: [-3509.7, 1666.7], beam: 6.2, far: 9.5, build: cutter, masts: [[0.2, 17], [-0.54, 11]], sprit: 2.9, cabin: '#c99a5c', spec: { ...LARGE, deck: 1.8, hull: MOSS, floor: '#4d6f5c' } },
  { bow: [-3501, 1675.7], stern: [-3488.3, 1665], beam: 5, build: motor, cloth: BLUE, spec: { deck: 1.4, bow: 0.8, transom: 0.75 } },
  { bow: [-3482.7, 1660], stern: [-3467.3, 1646.7], beam: 6.4, far: 9.5, build: barge, spec: { ...LARGE, deck: 1.6, bow: 0.8, hull: BARGE, floor: LEAD, transom: 0.7, fine: 3.4 } },
  // north of the cross jetty, square to the long one
  { bow: [-3491, 1682.3], stern: [-3500.7, 1691], beam: 3.6, build: cutter, masts: [[0.15, 13]], sprit: 2.2, spec: { ...SMALL, deck: 1, hull: WHITE, floor: LEAD } },
  { bow: [-3496.3, 1696], stern: [-3487.7, 1687], beam: 3.2, build: cutter, masts: [[0.15, 13]], spec: { ...SMALL, deck: 0.9, hull: WHITE, floor: LEAD } },
  { bow: [-3492.7, 1699.7], stern: [-3480, 1688], beam: 3.8, build: cutter, masts: [[0.25, 14], [-0.55, 9]], cabin: WHITE, spec: { ...SMALL, deck: 1.1, hull: TEAL, floor: TEAL } },
  // the cross jetty, its northern side (both 0.9 m further out than on the photo, clear of the map's jetty) and its southern one
  { bow: [-3474.3, 1683], stern: [-3461.6, 1671.6], beam: 5.4, build: cutter, masts: [[0.25, 15], [-0.5, 11]], cabin: '#8d8178', spec: { ...LARGE, hull: TAR } },
  { bow: [-3446.6, 1658], stern: [-3457.9, 1668.6], beam: 5.8, build: cutter, masts: [[0.2, 16]], sprit: 3.9, cabin: OLD_WOOD, spec: { ...LARGE, hull: TAR, floor: '#77594a' } },
  { bow: [-3440.3, 1666.7], stern: [-3450.3, 1674.7], beam: 4.6, build: cutter, masts: [[0.2, 13]], sprit: 3.7, cabin: WHITE, spec: { ...LARGE, deck: 1.2, bow: 0.9, hull: TAR, floor: RED } },
  { bow: [-3453, 1677], stern: [-3462.3, 1685], beam: 4.6, build: motor, cloth: BLUE, spec: { deck: 1.2, bow: 0.8, bulwark: 0.2 } },
  { bow: [-3465, 1687], stern: [-3474.7, 1695.3], beam: 4.6, build: motor, cloth: SAILCLOTH, spec: { deck: 1.2, bow: 0.7 } },
  // the row, from the cross jetty towards the land
  { bow: [-3484.7, 1704.7], stern: [-3475.3, 1697.7], beam: 4.2, build: tilt, cloth: WHITE, to: 0.35, spec: { ...SMALL, hull: VARNISH, floor: VARNISH } },
  { bow: [-3482.1, 1710], stern: [-3473.7, 1703.3], beam: 3.7, build: cutter, masts: [[0.15, 11]], cabin: WHITE, spec: { ...SMALL, hull: WHITE, floor: SAILCLOTH } },
  { bow: [-3478, 1714.3], stern: [-3471, 1706.7], beam: 3.3, build: cutter, masts: [[0.15, 11]], cabin: WHITE, spec: { ...SMALL, hull: OLD_WOOD } },
  { bow: [-3475, 1717], stern: [-3466.3, 1709.3], beam: 3.2, build: cutter, masts: [[0.15, 12]], cabin: WHITE, spec: { ...SMALL, hull: WHITE, floor: LEAD } },
  { bow: [-3472, 1721.3], stern: [-3463, 1712.3], beam: 3.2, build: laidUp, cloth: TARP, spec: { ...SMALL, hull: TAR } },
  { bow: [-3469.5, 1724.3], stern: [-3459.3, 1715.3], beam: 3.3, build: cutter, masts: [[0.25, 11], [-0.6, 7]], sail: RED, spec: { ...SMALL, hull: WHITE } },
  { bow: [-3465.5, 1726.5], stern: [-3458.8, 1720], beam: 2.9, build: cutter, masts: [[0.15, 10]], cabin: WHITE, spec: { ...SMALL, hull: WHITE, floor: SAILCLOTH } },
  { bow: [-3463.3, 1729.7], stern: [-3457.7, 1725], beam: 2.5, build: cutter, masts: [[0.15, 8]], spec: { ...SMALL, deck: 0.65, bow: 0.45, hull: WHITE } },
  { bow: [-3460.7, 1732.2], stern: [-3455.5, 1727.7], beam: 2.4, build: cutter, masts: [[0.15, 8]], cabin: WHITE, spec: { ...SMALL, deck: 0.65, bow: 0.45, hull: WHITE } },
  { bow: [-3455.3, 1735.3], stern: [-3452.6, 1733.2], beam: 1.5, build: dinghy, spec: { deck: 0.45, bow: 0.25, stern: 0.1, bulwark: 0.25, hull: WHITE, floor: PLANK } },
  // the outer side; the two at the ferry stage beside it are left out, as the map does not have the stage
  { bow: [-3465.3, 1739], stern: [-3479.7, 1726.3], beam: 5.8, build: cutter, masts: [[0.3, 15], [-0.45, 12]], cabin: SAILCLOTH, spec: { ...LARGE, hull: PALE_GREEN, floor: PALE_GREEN } },
  { bow: [-3455.7, 1749.3], stern: [-3464, 1741.7], beam: 3.9, far: 9.5, build: dinghy, spec: { ...SMALL, deck: 0.9, bulwark: 0.4, hull: OLD_WOOD, floor: '#3f6a5a' } },
].map((b) => placed({ ...b, bow: [b.bow[0], b.bow[1] + SOUTH], stern: [b.stern[0], b.stern[1] + SOUTH], fast: false }));

/** A strake of wood along the rail on both sides. */
function strakes({ s, L, plate, rail }, k = WOOD) {
  const T = [-0.98, -0.75, -0.45, -0.1, 0.25, 0.5, 0.7, 0.85, 0.95];
  for (const d of [-1, 1]) for (let i = 1; i < T.length; i++) {
    const at = (t) => { const y = rail(t * L) - 0.02, [u, v] = plate(t, y); return [u, d * v, y]; };
    s.beam(at(T[i - 1]), at(T[i]), 0.06, 0.06, k, 5, true);
  }
}
/** An old sailing boat with one mast or two: spars of wood, the sail furled between boom and gaff, a low cabin with a hatch, a bowsprit if it has one. */
function cutter(m) {
  const { s, L, B, deck, rail, masts, sprit, cabin = OLD_WOOD, sail = SAILCLOTH, spec } = m, big = L > 7, h = big ? 1.1 : 0.7;
  strakes(m);
  const aft = house(m, -L * 0.45, L * 0.02, B * 0.5, deck(-L * 0.2), h, cabin, big ? cabin : PLANK, { nose: 0.4, step: 1.2, over: 0.06, sill: big ? 0.35 : 0.2 });
  if (big) { hatch(s, L * 0.32, L * 0.52, B * 0.32, deck(L * 0.35), OLD_WOOD); house(m, -L * 0.8, -L * 0.6, B * 0.42, deck(-L * 0.7), 1.9, cabin, CREAM, { nose: 0.3, step: 0.9, over: 0.12 }); }
  else { s.box(-L * 0.82, -L * 0.48, -B * 0.42, B * 0.42, deck(-L * 0.6) - 0.1, deck(-L * 0.8) + 0.04, '#5f4a36'); s.beam([-L * 0.93, 0, deck(-L * 0.93)], [-L * 0.7, 0, deck(-L * 0.7) + 0.5], 0.04, 0.03, WOOD, 5); } // the well and the tiller
  masts.forEach(([t, high], i) => {
    const u = t * L, y = deck(u), foot = Math.max(aft, deck(-L * 0.7) + (big ? 2.1 : 0)) + 0.55, end = i ? -L * 1.05 : Math.max(-L * 0.9, u - high * 0.6) + (masts[1] ? L * 0.35 : 0);
    const top = mast(s, u, y, y + high, WOOD, big ? 0.15 : 0.09); stays(m, u, top);
    s.beam([u - 0.2, 0, foot], [end, 0, foot + 0.15], 0.07, 0.05, WOOD, 6, true); s.beam([u - 0.25, 0, foot + 0.24], [end + 0.5, 0, foot + 0.32], big ? 0.2 : 0.13, 0.09, sail, 7, true); s.beam([u - 0.3, 0, foot + 0.5], [end + 0.9, 0, foot + 0.46], 0.06, 0.04, WOOD, 6, true);
    s.rope([end + 0.2, 0, foot + 0.15], top);
  });
  if (sprit) { const tip = [L + sprit, 0, rail(L) + 0.12 * sprit + 0.1]; s.beam([L * 0.8, 0, rail(L * 0.8) + 0.05], tip, big ? 0.14 : 0.09, 0.05, WOOD, 7, true); s.rope(tip, [L * 0.93, 0, 0.35]); const [t, high] = masts[0]; s.rope(tip, [t * L - high * 0.027, 0, deck(t * L) + high * 0.9]); }
}
/** A boat of varnished wood with its cover from the stern to the part `to` of its length. */
function tilt(m) {
  strakes(m, OLD_WOOD); covered(m, m.cloth, [-0.97, -0.65, -0.3, 0, m.to]);
  mast(m.s, m.L * 0.5, m.deck(m.L * 0.5), m.deck(0) + 9, WOOD, 0.08);
}
/** An open boat: thwarts across, a small box over the engine. */
function dinghy(m) {
  const { s, L, B, deck, side } = m;
  strakes(m);
  for (const t of [-0.55, -0.05, 0.42]) { const w = Math.min(side(t * L - 0.15), side(t * L + 0.15)) - 0.12, y = deck(t * L) + 0.1; s.box(t * L - 0.15, t * L + 0.15, -w, w, y, y + 0.06, WOOD); }
  if (L > 4) s.box(-L * 0.42, -L * 0.18, -B * 0.25, B * 0.25, deck(-L * 0.3) - 0.1, deck(-L * 0.3) + 0.65, CREAM);
}
/** A low grey vessel without masts: a wheelhouse amidships, a long flat roof forward of it, an open deck at the stern. */
function barge(m) {
  const { s, L, B, deck } = m, y = deck(0);
  strakes(m, SAILCLOTH);
  s.box(L * 0.12, L * 0.72, -B * 0.55, B * 0.55, y - 0.1, y + 0.75, LEAD); house(m, -L * 0.18, L * 0.1, B * 0.6, y, 2.1, LEAD, '#b9c4c8', { nose: 0.5, step: 1.1 });
  s.box(-L * 0.88, -L * 0.62, -B * 0.5, B * 0.5, deck(-L * 0.75) - 0.1, deck(-L * 0.88) + 0.06, ROSE);
  hatch(s, -L * 0.5, -L * 0.28, B * 0.4, deck(-L * 0.4), DARK);
}

/** The jetties of the map, in the middle, [x, z, x, z]; two of them a little short, so that ropes round their ends are made fast on it. */
const JETTIES = [[-3474.6, 1647.1, -3515.6, 1682.9], [-3515.6, 1682.9, -3492.3, 1706.7], [-3492.3, 1706.7, -3454.5, 1744.6], [-3442.4, 1663.7, -3493.2, 1707.5]];

/** Its middle is in the water, where the ground of the map is as high as the quay. */
export const KLIPPAN_MARINA = { name: 'Marina at Klippan', e: -3472, n: -1690, afloat: true, build(s) {
  s.finish([WHITE, TAR, MOSS, PALE_GREEN, TEAL, VARNISH, OLD_WOOD, LEAD, BARGE, RED, BLUE], 0.5);
  const solids = fleet(s, BOATS);
  for (const b of BOATS) ropes(s, JETTIES, b, 1.6);
  s.at(0, 0, 0);
  return solids;
} };
