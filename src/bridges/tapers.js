// Where two raised carriageways of different width meet, the outer edge of the wider one runs over to the edge of the
// other along a slope, with its railing and edge line, as streets on the ground do (core/road-taper.js). No three.js.
import { edgeTowards, sameDashes, slopeLength, widthChanges } from '../core/road-taper.js';
import { linesOf, roadWidth } from '../core/road-width.js';

/**
 * Gives such decks `drawn`: their samples, moved sideways and narrowed, for everything that is drawn at an offset from
 * them. Their pieces get inL and inR, how far the edge lies further in, for deckAt. A side with a deck beside it stays.
 * The painted lines go from their own places to those of the other deck, on both sides: `painted`, per stretch between two
 * samples, as linesOf gives them, with `to`, the offset at its end. Samples get `slim`: m that half the road is narrower there.
 */
export function taperDecks(segments, decks) {
  const deckOf = new Map(decks.map((d) => [d.s, d]));
  for (const { wide, slim, branch, close } of widthChanges(segments)) {
    const d = deckOf.get(wide.s), o = deckOf.get(slim.s), { pts } = d ?? {};
    if (!d || !o || d.sides || d.group || (branch === slim && !close)) continue; // a deck can only become narrower: before a fork only where its arms begin on top of each other
    const { p } = wide.s, x = p[wide.end ? p.length - 2 : 0] / 10, z = -p[wide.end ? p.length - 1 : 1] / 10;
    const last = pts[pts.length - 1], far = Math.hypot(last.x - x, last.z - z) < Math.hypot(pts[0].x - x, pts[0].z - z);
    if (Math.hypot((far ? last : pts[0]).x - x, (far ? last : pts[0]).z - z) > 1) continue;
    const by = (roadWidth(wide.s) - roadWidth(slim.s)) / 2, long = slopeLength(by, 0.9 * (last.s - pts[0].s));
    const from = (q) => (far ? last.s - q.s : q.s - pts[0].s), zone = pts.slice(0, -1).filter((q, i) => Math.min(from(q), from(pts[i + 1])) < long);
    if (!zone.length || zone.some((q) => !q.piece)) continue;
    const near = pts.map((q) => Math.max(0, 1 - from(q) / long)), own = linesOf(wide.s), next = linesOf(slim.s), at = (l, k) => edgeTowards(l, wide.s, slim.s, k);
    const same = sameDashes(wide.s, slim.s);
    d.painted ??= pts.map(() => own);
    for (const [i, k] of near.entries()) {
      if (k) pts[i].slim = k * by;
      const m = near[i + 1];
      if (!k && !m) continue;
      // Another number of lanes ahead: its dashes for the second half.
      d.painted[i] = (same || k + m < 1 ? own : next).map((l) => (l.gap ? l : { ...l, off: at(l, k), to: at(l, m) }));
    }
    const open = (gap) => (zone.every((q) => q.piece[gap] === null) ? by : 0), left = open('gapL'), right = open('gapR');
    if (!left && !right) continue;
    const mine = (d.drawn ?? pts).map((q, i) => {
      const k = Math.max(0, 1 - from(pts[i]) / long), l = 1 - (k * left) / d.hw, r = 1 - (k * right) / d.hw, mid = ((l - r) / 2) * d.hw, half = (l + r) / 2;
      return k ? { ...q, x: q.x + q.nx * mid, z: q.z + q.nz * mid, y: q.y + mid * q.tilt, nx: q.nx * half, nz: q.nz * half, tilt: q.tilt * half } : q;
    });
    d.drawn = mine;
    for (const q of zone) {
      const k = Math.max(0, 1 - (from(q) + from(pts[pts.indexOf(q) + 1])) / 2 / long);
      q.piece.inL = Math.max(q.piece.inL ?? 0, k * left); q.piece.inR = Math.max(q.piece.inR ?? 0, k * right);
    }
  }
}
