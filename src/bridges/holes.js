// Where two bridges part, or a street and its cycle path bend away from each other at the bank, their straight edges leave
// a small corner open between them, with the water below. Here those corners are found: spots of water shut in by decks and
// quays. The build does it, with the rest of the plan (plan.js). No three.js or ctx here.
// Between ramps on land, and a ramp and the street that it comes down to, lies a traffic island: left open it would be a pit with railings.

import { distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { HEADROOM } from './plan.js';

export const CELL = 0.25; // m
/** under: m below the decks, it reaches a little under them. around: m beyond the decks that are looked at. largest: m², anything larger is a piece of the canal, or has grass and slopes of its own. floor: m, decks further apart in height leave no hole in a floor; slope: and how much further for every metre of its length. least, most: m above the ground, of the highest deck beside it. */
const WATER = { under: 0.03, around: 3, largest: 8, floor: 1, least: 0, most: Infinity }, ISLAND = { under: 0.1, around: 12, largest: 60, floor: 2, least: 0.4, most: 3 };
const HIGH = { under: 0.1, around: 12, largest: 60, floor: 0.35, slope: 0.045, least: 3, most: Infinity }; // above that, where ramps meet on a bridge
const PAVED = 5;          // m²: a smaller one between ramps is a crack in the asphalt, no island
const SMALLEST = 4;       // cells: less is a slit along a quay, but not between decks
export const STREETS = /^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|service)$/;
const ASPHALT = 0.14;     // m that the asphalt of a street lies above the ground: ROAD_Y in features/roads.js

/**
 * The cells that close the holes between these decks, which are no jetties (there the water is meant to show):
 * [{ i, j, y, land: 0 over water, 1 on land, 2 a traffic island there, 3 high up between ramps }], x = i * CELL, z = j * CELL, y at (i, j), (i + 1, j), (i, j + 1) and (i + 1, j + 1).
 * decks with their crossfall (tilt.js). streets: those on the ground, [{ xz, half }], in metres.
 */
export function findHoles(decks, streets, inWater, ground) {
  const corners = new Map(), done = new Set(), shapes = (of) => of.flatMap((d) => d.pts.filter((p) => p.piece).map((p) => shape(p.piece)));
  const low = decks.filter((d) => !d.land && !d.major && (!d.rail || d.s.c === 'tram')), ramps = decks.filter((d) => d.land && !d.rail);
  const water = close(low.filter((d) => d.wet && !d.rail), shapes(low), inWater, ground, WATER, corners, done);
  const islands = close(ramps.filter((d) => STREETS.test(d.s.c)), [...shapes(ramps), ...streets.flatMap((s) => onGround(s, ground))], () => true, ground, ISLAND, corners, done);
  const high = close(ramps.filter((d) => STREETS.test(d.s.c)), shapes(ramps), () => true, ground, HIGH, corners, done);
  return [...water.map((c) => ({ ...c, land: 0 })), ...high.map((c) => ({ ...c, land: 3 })), ...islands.map((c) => ({ ...c, land: c.area < PAVED ? 1 : 2 }))];
}

const span = (items, key) => Math.max(...items.map((c) => c[key])) - Math.min(...items.map((c) => c[key]));

function close(looked, pieces, inside, ground, { under: below, around: beyond, largest, floor, slope = 0, least, most }, corners, done) {
  const out = [], beside = new Grid(20), ofDeck = new Map(looked.map((d) => [d, []]));
  for (const q of pieces) { beside.insert(q, q.x0, q.z0, q.x1, q.z1); ofDeck.get(q.d)?.push(q); }
  for (const own of [...ofDeck.values()].flatMap((all) => stretches(all, least, most))) {
    const i0 = Math.floor((Math.min(...own.map((q) => q.x0)) - beyond) / CELL), j0 = Math.floor((Math.min(...own.map((q) => q.z0)) - beyond) / CELL);
    const w = Math.ceil((Math.max(...own.map((q) => q.x1)) + beyond) / CELL) - i0, h = Math.ceil((Math.max(...own.map((q) => q.z1)) + beyond) / CELL) - j0;
    const cover = new Float32Array(w * h).fill(NaN); // height of the deck there
    const middle = [(i0 + w / 2) * CELL, (j0 + h / 2) * CELL];
    for (const q of new Set(beside.near(...middle, Math.max(w, h) / 2 * CELL))) {
      for (let j = Math.max(0, Math.floor(q.z0 / CELL) - j0); j < Math.min(h, Math.ceil(q.z1 / CELL) - j0); j++) {
        for (let i = Math.max(0, Math.floor(q.x0 / CELL) - i0); i < Math.min(w, Math.ceil(q.x1 / CELL) - i0); i++) {
          const y = q.at((i + i0 + 0.5) * CELL, (j + j0 + 0.5) * CELL);
          if (y !== null && !(cover[j * w + i] >= y)) cover[j * w + i] = y;
        }
      }
    }
    const covered = (k) => k >= 0 && k < w * h && !Number.isNaN(cover[k]);
    const open = (k) => Number.isNaN(cover[k]) && inside((k % w + i0 + 0.5) * CELL, (Math.floor(k / w) + j0 + 0.5) * CELL);
    const around = (k) => [k % w ? k - 1 : -1, k % w < w - 1 ? k + 1 : -1, k - w, k + w].filter((o) => o >= 0 && o < w * h);
    const seen = new Uint8Array(w * h); // 1: looked at, 2: and part of something that is no hole
    for (let start = 0; start < w * h; start++) {
      if (seen[start] || !(covered(start - 1) || covered(start + 1) || covered(start - w) || covered(start + w)) || !open(start)) continue;
      const cells = [start];
      let shut = true;
      seen[start] = 1;
      for (let n = 0; n < cells.length && shut; n++) {
        const k = cells[n], i = k % w;
        if (i === 0 || i === w - 1 || k < w || k >= w * (h - 1)) shut = false;
        for (const o of around(k)) if (seen[o] === 2) shut = false; else if (!seen[o] && open(o)) { seen[o] = 1; cells.push(o); }
        if (cells.length * CELL * CELL > largest) shut = false;
      }
      if (!shut) { for (const k of cells) seen[k] = 2; continue; }
      const hole = new Set(cells), rim = new Set(cells.flatMap((k) => [k - 1, k + 1, k - w, k + w, k - w - 1, k - w + 1, k + w - 1, k + w + 1]).filter((k) => !hole.has(k)));
      const held = [...rim].filter((k) => !Number.isNaN(cover[k])).map((k) => ({ i: k % w + i0 + 0.5, j: Math.floor(k / w) + j0 + 0.5, y: cover[k] }));
      if (held.length < (cells.length < SMALLEST ? rim.size * 0.75 : 2) || span(held, 'y') > floor + slope * CELL * Math.hypot(span(held, 'i'), span(held, 'j'))) continue;
      const up = Math.max(...held.map((c) => c.y - ground(c.i * CELL, c.j * CELL)));
      if (up < least || up > most) continue;
      for (const k of rim) if (Number.isNaN(cover[k])) { const i = k % w + i0 + 0.5, j = Math.floor(k / w) + j0 + 0.5; held.push({ i, j, y: ground(i * CELL, j * CELL) + below }); } // the quay, just below its coping
      const quay = (i, j) => { const k = (j - j0) * w + i - i0; return rim.has(k) && Number.isNaN(cover[k]); }, deckY = (i, j) => cover[(j - j0) * w + i - i0] ?? NaN;
      /** Between the decks and the quay around it; on the quay itself on the ground. Holes next to each other share their corners. */
      const height = (i, j) => {
        const key = `${i},${j}`, four = [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]];
        if (corners.has(key)) return corners.get(key);
        let sum = 0, y = 0;
        for (const c of held) { const f = 1 / ((c.i - i) ** 2 + (c.j - j) ** 2); sum += f; y += f * c.y; }
        y = Math.min(y / sum, ...four.map(([a, b]) => deckY(a, b)).filter((v) => !Number.isNaN(v))) - below; // under each deck that it touches
        if (four.some(([a, b]) => quay(a, b))) { const g = ground(i * CELL, j * CELL); y = four.every(([a, b]) => Number.isNaN(deckY(a, b))) ? g : Math.max(g, y); }
        corners.set(key, y);
        return y;
      };
      // A little further under the decks: the tip of a wedge is narrower than a cell.
      const under = new Set([...rim].filter((k) => !Number.isNaN(cover[k])));
      for (let ring = 0; ring < 2; ring++) for (const k of [...under]) for (const o of around(k)) if (!hole.has(o) && !Number.isNaN(cover[o])) under.add(o);
      for (const k of under) if (!rim.has(k)) held.push({ i: k % w + i0 + 0.5, j: Math.floor(k / w) + j0 + 0.5, y: cover[k] });
      for (const k of new Set([...cells, ...rim, ...under])) {
        const i = k % w + i0, j = Math.floor(k / w) + j0;
        if (done.has(`${i},${j}`)) continue; // two decks have the same hole
        done.add(`${i},${j}`);
        out.push({ i, j, area: cells.length * CELL * CELL, y: [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => height(i + a, j + b)) });
      }
    }
  }
  return out;
}

/**
 * Height of what closes a hole at (x, z), or null where there is none. For somebody at height `from` one far above them is a ceiling;
 * without it those high up between ramps don't count. Both as deckAt() in plan.js has it for the ramps themselves.
 */
export function overHoles(cells) {
  const at = new Map(); // by i, then by j: asked with every height of the ground, and nearly always there is nothing at i
  for (const c of cells) { if (!at.has(c.i)) at.set(c.i, new Map()); at.get(c.i).set(c.j, c); }
  return (x, z, from) => {
    const i = Math.floor(x / CELL), j = Math.floor(z / CELL), c = at.get(i)?.get(j);
    if (!c || (from === undefined && c.land === 3)) return null;
    const { y } = c;
    const u = x / CELL - i, v = z / CELL - j;
    const h = (y[0] * (1 - u) + y[1] * u) * (1 - v) + (y[2] * (1 - u) + y[3] * u) * v;
    return h > from + HEADROOM ? null : h;
  };
}

/** A deck's pieces, without those that are too high up or too low for a hole beside them: one row for each stretch in between. */
function stretches(all, least, most) {
  const out = [];
  let last = -2;
  all.forEach((q, i) => {
    if (q.low > most + 1 || q.high < least - 1) return; // 1: a deck comes down, or goes up, beside a hole
    if (last === i - 1) out.at(-1).push(q); else out.push([q]);
    last = i;
  });
  return out;
}

/** What a street on the ground covers, piece by piece. */
function onGround({ xz, half }, ground) {
  const out = [];
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const [ax, az, bx, bz] = xz.slice(i, i + 4);
    out.push({ d: null, x0: Math.min(ax, bx) - half, x1: Math.max(ax, bx) + half, z0: Math.min(az, bz) - half, z1: Math.max(az, bz) + half,
      at: (x, z) => (distSqToSegment(x, z, ax, az, bx, bz) < half * half ? ground(x, z) + ASPHALT : null) });
  }
  return out;
}

/** What a piece of a deck covers, as drawDeck() in features/bridges.js draws it: the deck, and lower down (beside a path as low as next to a kerb) what fills the gap to the next one. */
function shape({ a, b, d, gapL, gapR, wedgeL, wedgeR }) {
  const l = d.hw + (gapL ?? 0), r = d.hw + (gapR ?? 0);
  const ring = [[a, l], [b, l], [b, -r], [a, -r]].map(([p, o]) => [p.x + p.nx * o, p.z + p.nz * o]), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, filler = d.kerb > 0.1 ? 0.3 : 0.03 + d.lift / 2 + d.kerb; // 0.3: the asphalt beside a kerb
  const [s, t] = [a, b].map((p) => p.tilt || 0);
  return { d, low: Math.min(a.h, b.h), high: Math.max(a.h, b.h), x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), at(x, z) {
    for (let i = 0, sign = 0; i < 4; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % 4], c = (bx - ax) * (z - az) - (bz - az) * (x - ax);
      if (c && sign && Math.sign(c) !== sign) return null;
      sign ||= Math.sign(c);
    }
    const along = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)), side = Math.sign((x - a.x) * a.nx + (z - a.z) * a.nz);
    const off = Math.abs((x - a.x) * dz - (z - a.z) * dx) / Math.sqrt(l2), wedge = off > d.hw && (side > 0 ? wedgeL : wedgeR);
    if (wedge) return wedge[0] + (wedge[1] - wedge[0]) * along; // at the height of the street: layWedges in plan.js
    return a.y + (b.y - a.y) * along + side * Math.min(off, d.hw) * (s + (t - s) * along) - (off > d.hw ? filler : 0);
  } };
}
