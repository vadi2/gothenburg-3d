// Piers, jetties and marina pontoons of the map: decks just above the quay's level that you can ride out on.
// The map gives them as outlines, or as lines where they are narrow. No three.js or ctx here.
import { flatToXZArray, pointInRing } from '../core/geo.js';
import { pileFoot } from '../core/low-water.js';
import { inDock } from './pontoons.js';
import { inPool } from './harbour-pool.js';
import { BELLEVUE_JETTIES } from './bellevue-jetties.js';
import { ERIKSBERG_DECK } from './eriksberg-deck.js';
import { inMarina } from '../landmarks/bommen-marina.js';
import { inYachtHarbour } from '../landmarks/lindholmen-yachts.js';
import { inOldBoats } from '../landmarks/klippan-marina.js';
import { byHouseboats } from '../landmarks/ringon-houseboats.js';
import { HARBOUR_MOUTH, REPLACED } from './harbour-mouth.js';
import { BY_HISINGSBRON } from './by-hisingsbron.js';

const ABOVE = 0.2;    // m over the quay, below the platforms round houses and the jetties with a footpath
const HALF = 1.2;     // half the width of a pier that is only a line
const OLD_JETTY = 1.6; // the same at Klippan's marina, off the aerial photo
const INTO = 1.2;     // m a line reaches further at its ends, so that it meets the quay
const BROAD = 6.5;    // from this width on a deck is concrete, narrower ones are timber, but for Lilla Bommen, Lindholmen's basin and Klippan's marina, where all are grey on the aerial photo
const APART = 4;      // m between piles

const areaOf = (r) => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += (r[j] * r[i + 1] - r[i] * r[j + 1]) / 2; return a; };
const sides = function* (r) { for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (Math.hypot(r[i] - r[j], r[i + 1] - r[j + 1]) > 0.05) yield [r[j], r[j + 1], r[i], r[i + 1]]; };

/** Outline of a strip along a line, `half` to each side. */
function strip(p, half) {
  const n = p.length / 2, left = [], right = [];
  const dir = (i, j) => { const x = p[2 * j] - p[2 * i], z = p[2 * j + 1] - p[2 * i + 1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  for (let i = 0; i < n; i++) {
    const a = i ? dir(i - 1, i) : dir(0, 1), b = i < n - 1 ? dir(i, i + 1) : a, k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
    const nx = (-(a[1] + b[1]) / k) * half, nz = ((a[0] + b[0]) / k) * half, e = i === 0 ? -INTO : i === n - 1 ? INTO : 0;
    const x = p[2 * i] + a[0] * e, z = p[2 * i + 1] + a[1] * e;
    left.push([x + nx, z + nz]); right.push([x - nx, z - nz]);
  }
  return [...left, ...right.reverse()].flat();
}

/** Points spread over the inside of a ring. */
function* spread(r, step) {
  const xs = r.filter((_, i) => !(i % 2)), zs = r.filter((_, i) => i % 2);
  for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) for (let z = Math.min(...zs) + step / 2; z < Math.max(...zs); z += step) if (pointInRing(x, z, r)) yield [x, z];
}

/** Every pier that stands in water and is not drawn as a jetty with a path on it already. */
export function planPiers(lines, shore, deckAt, ground) {
  const list = [];
  for (const { c, p, colour, solid, up = 0, free } of lines ? [...lines, ...HARBOUR_MOUTH, ...BELLEVUE_JETTIES, ...ERIKSBERG_DECK, ...BY_HISINGSBRON] : []) {
    if (c !== 'pier' || p.length < 4) continue;
    const xz = [...flatToXZArray(p)], n = xz.length, closed = n > 6 && Math.hypot(xz[0] - xz[n - 2], xz[1] - xz[n - 1]) < 0.2;
    if (inDock((xz[0] + xz[n - 2]) / 2, (xz[1] + xz[n - 1]) / 2)) continue; // afloat: pontoons.js
    if (inPool(xz[0], xz[1])) continue; // harbour-pool.js
    if (byHouseboats((xz[0] + xz[n - 2]) / 2, (xz[1] + xz[n - 1]) / 2)) continue; // it draws its own, afloat
    if (REPLACED.some(([x, z]) => Math.hypot((xz[0] + xz[n - 2]) / 2 - x, (xz[1] + xz[n - 1]) / 2 - z) < 0.5)) continue;
    let edge = closed ? xz.slice(0, n - 2) : strip(xz, inOldBoats(xz[0], xz[1]) ? OLD_JETTY : HALF);
    const size = Math.abs(areaOf(edge));
    if (size < 4) continue;
    let length = 0; for (const [ax, az, bx, bz] of sides(edge)) length += Math.hypot(bx - ax, bz - az);
    const wide = (2 * size) / length;
    let all = 0, wet = 0, decked = 0, level = -Infinity;
    for (const [x, z] of spread(edge, Math.max(0.8, Math.min(4, wide / 2)))) { all++; if (shore.inWater(x, z)) { wet++; level = Math.max(level, ground(x, z)); } if (deckAt(x, z)) decked++; }
    if (!all || wet < all * 0.5 || (!closed && decked > all * 0.5)) continue;
    if (areaOf(edge) < 0) edge = turned(edge);
    // Where two piers overlap, the later one lies a hair lower
    const y = level + ABOVE + up - (list.length % 7) * 0.006;
    list.push({ pier: true, edge, y, foot: pileFoot(level), gangway: null, box: null, wide, colour: colour ?? (wide > BROAD || inMarina(xz[0], xz[1]) || inYachtHarbour(xz[0], xz[1]) || inOldBoats(xz[0], xz[1]) ? 'pier' : 'wood'), solid, up, free });
  }
  return list;
}
const turned = (r) => { const out = []; for (let i = r.length - 2; i >= 0; i -= 2) out.push(r[i], r[i + 1]); return out; };

/** The deck in pieces with two sides along its longest side, which is how the boards know where to run. */
export function pieces(edge) {
  let best = 0, ux = 1, uz = 0;
  for (const [ax, az, bx, bz] of sides(edge)) { const l = Math.hypot(bx - ax, bz - az); if (l > best) { best = l; ux = (bx - ax) / l; uz = (bz - az) / l; } }
  const e = [...sides(edge)].map(([ax, az, bx, bz]) => [ax * ux + az * uz, az * ux - ax * uz, bx * ux + bz * uz, bz * ux - bx * uz]);
  const cuts = [...new Set(e.map((q) => Math.round(q[1] * 100) / 100))].sort((a, b) => a - b), out = [];
  const world = (u, v) => [u * ux - v * uz, u * uz + v * ux];
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], b = cuts[i], m = (a + b) / 2, at = (q, v) => q[0] + ((q[2] - q[0]) * (v - q[1])) / (q[3] - q[1]);
    const cross = e.filter((q) => q[1] > m !== q[3] > m).sort((p, q) => at(p, m) - at(q, m));
    for (let k = 1; k < cross.length; k += 2) out.push([world(at(cross[k - 1], a), a), world(at(cross[k], a), a), world(at(cross[k], b), b), world(at(cross[k - 1], b), b)]);
  }
  return out;
}

/** Deck, fascia with a low kerb, and piles. `other` tells the height of another deck at a point: one at about the same height joins on, a bridge high above does not. */
export function drawPiers(list, structure, piles, inWater, other) {
  for (const p of list) {
    const { edge, y, foot, colour, wide, solid } = p, deep = solid ? y - foot : wide > BROAD ? 0.7 : 0.4;
    for (const [a, b, c, d] of pieces(edge)) structure.quad(d[0], y, d[1], c[0], y, c[1], b[0], y, b[1], a[0], y, a[1], colour);
    for (const [ax, az, bx, bz] of sides(edge)) {
      const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, nx = uz, nz = -ux; // outwards: the ring turns that way
      const n = Math.max(1, Math.round(l / APART)), open = (t) => { const x = ax + ux * t + nx * 0.4, z = az + uz * t + nz * 0.4; const h = other(x, z, p); return inWater(x, z) && (h === null || Math.abs(h - y) > 1); };
      for (let k = 0; k < n; k++) {
        let s = (k * l) / n, t = ((k + 1) * l) / n;
        // Only over the water: at the root of a pier the kerb would lie across the quay's coping.
        const over = (q) => inWater(ax + ux * q - nx * 0.1, az + uz * q - nz * 0.1);
        while (s < t && !over(s)) s += 0.2;
        while (t > s && !over(t)) t -= 0.2;
        if (t - s < 0.1) continue;
        const X = (q, o) => ax + ux * q + nx * o, Z = (q, o) => az + uz * q + nz * o;
        if (!open((s + t) / 2)) continue;
        structure.quad(X(t, 0), y - deep, Z(t, 0), X(s, 0), y - deep, Z(s, 0), X(s, 0), y + 0.12, Z(s, 0), X(t, 0), y + 0.12, Z(t, 0), colour);
        structure.quad(X(s, 0), y + 0.12, Z(s, 0), X(s, -0.2), y + 0.12, Z(s, -0.2), X(t, -0.2), y + 0.12, Z(t, -0.2), X(t, 0), y + 0.12, Z(t, 0), colour);
        structure.quad(X(s, -0.2), y, Z(s, -0.2), X(t, -0.2), y, Z(t, -0.2), X(t, -0.2), y + 0.12, Z(t, -0.2), X(s, -0.2), y + 0.12, Z(s, -0.2), colour);
        const px = X(s, -0.3), pz = Z(s, -0.3);
        if (!solid && inWater(px, pz)) piles.push(px, foot, pz, y - 0.05 - foot);
      }
    }
  }
}
