// Where every bridge deck runs, how high, and where it meets others: all that follows from the map alone. That takes a
// while, so the build does it (vite.config.js) and the game reads the result from data/bridges.bin. The dev server works
// it out itself, through the same packing. No three.js or ctx here.
import { flatToXZArray, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { isIndoors } from './indoors.js';
import { poolStreet } from './harbour-pool.js';
import { levelPaths } from './level-paths.js';
import { openPassages } from './passages.js';
import { levelTracks } from './tram-decks.js';
import { AS_IS, BRIDGE, cutRailBridges, cutStreet, findRaised, findViaducts, layFlat, widthOf } from './raised.js';
import { BOMMEN_HALF, isBommen, isResidens } from './bommen-place.js';
import { isLattice } from './lattice-place.js';
import { onStone } from './stone-place.js';
import { findHoles, STREETS } from './holes.js';
import { levelAsphalt } from './level-asphalt.js';
import { tiltDecks } from './tilt.js';
import { roadWidth } from '../core/road-width.js';

const STEP = 3;          // m between deck samples
export const HEADROOM = 1.2;    // a deck further than this above you is a ceiling, not a floor
export const STEP_DOWN = 1;     // a floor further than this below you is one to fall down to, not to ride on to
const BEND = 0.6;        // m: how far the round end of a piece fills the wedge to the next one at its full width
const EDGE = 0.5;        // forgiveness beyond the railing, so tight corners on narrow footbridges don't trap a bike
const STILL_STREET = 0.3; // m: a deck lower than this is still the street that it comes from
export const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);
/** Decks with a crossfall where they are low (tilt.js): ramps for cars. */
export const leans = (d) => d.land && !d.rail && !PATHS.has(d.s.c) && d.s.c !== 'cycleway';
// slope at the start, height it levels out at, and how far inland the climb starts
const CANAL = { slope: 0.12, top: 1.8, inland: 0, reach: 40 };
const LEVEL_GIRDER = { slope: 0.1, top: 0.35, inland: 0, reach: 40 }; // nearly level: bridges/bommen.js, residens.js
const STRAIGHT = { slope: 0.12, top: 0.12, inland: 0, reach: 40 }; // level from bank to bank: bridges/lattice.js, bridges/stone.js
export const PIER = { slope: 0.1, top: 0.3, inland: 0, reach: 40 };
/** Is this deck a wooden jetty? A street, or the few metres of a cycle path that cross the corner of a quay, only lies as low as one. */
export const isJetty = (d) => d.profile === PIER && (PATHS.has(d.s.c) || (d.s.c === 'cycleway' && d.wet > 8));
const RIVER = { slope: 0.075, top: 11, inland: 110, reach: 260 };
// Älvsborgsbron: from the hill on one side to the hill on the other, `crest` higher in the middle. Ships pass below.
// north, south: height of the ground where it lands; crest: m above the line between them; reach: how far from the middle the hills are looked for.
export const HIGH = { north: 31, south: 35.5, crest: 11, reach: 700 };
const ROAD_Y = 0.14;     // m: the asphalt of a street, see features/roads.js
const ON_GROUND = 0.08;  // m: a cycle path without a bridge, see CYCLE_Y in features/roads.js
const MAJOR_SPAN = 100;  // m over water that makes a river bridge

/** The deck of street s, without its course. */
function deckOf(s, wet, profile, major, land = false) {
  const rail = s.t === 'rail', path = PATHS.has(s.c);
  return {
    s, rail, wet, major, land, profile, hw: isBommen({ land, rail, wet, s }) ? BOMMEN_HALF : widthOf(s) / 2,
    lift: rail || path || land ? 0.1 : 0.14,
    // Overlapping decks differ by a few cm between samples, so pavements and tracks stand clear of the asphalt.
    kerb: rail || land ? 0 : path ? 0.11 : s.c === 'cycleway' ? 0.05 : 0,
    low: s.c === 'cycleway' ? ON_GROUND : null, // where it meets the ground it is as low as a cycle path there
  };
}

/** Whether two lines of the map (dm) have an end in common. */
const sharesEnd = (p, q) => [0, p.length - 2].some((i) => [0, q.length - 2].some((j) => p[i] === q[j] && p[i + 1] === q[j + 1]));

/** Whether the bridge of path d keeps close to that of street o, all the way over the water. */
function runsAlong({ xz, hw }, o) {
  const reach = (hw + o.hw + 2) ** 2, n = xz.length;
  const near = (x, z) => { for (let i = 0; i < o.xz.length - 2; i += 2) if (distSqToSegment(x, z, o.xz[i], o.xz[i + 1], o.xz[i + 2], o.xz[i + 3]) < reach) return true; return false; };
  return near(xz[0], xz[1]) && near(xz[n - 2], xz[n - 1]) && near((xz[0] + xz[n - 2]) / 2, (xz[1] + xz[n - 1]) / 2);
}

/**
 * The gap between the foot or cycle path of a canal bridge and the street beside it that has not reached its own bridge yet: on a skew bank
 * one of the two begins metres later. Closed like the gap between two decks, but at the height of the street: see layWedges.
 */
function besideStreets(decks, segments, owned, ground) {
  const alone = []; // [piece, side, name of its gap there]
  for (const d of decks) if (!d.land && !d.major && d.profile === CANAL && (PATHS.has(d.s.c) || d.s.c === 'cycleway')) for (const [side, key] of [[1, 'gapL'], [-1, 'gapR']]) {
    // Only where a street goes over with it, not one that passes the end of a footbridge.
    if (d.pts.some(({ piece: q }) => q && q[key] !== null)) for (const { piece: q } of d.pts) if (q?.[key] === null) alone.push([q, side, key]);
  }
  const grid = new Grid(20), mid = ({ a, b }) => [(a.x + b.x) / 2, (a.z + b.z) / 2, (a.y + b.y) / 2];
  for (const e of alone) { const [x, z] = mid(e[0]); grid.insert(e, x - 25, z - 25, x + 25, z + 25); }
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || s.br || s.lv < 0 || owned.has(s) || PATHS.has(s.c) || s.c === 'cycleway') continue;
    const xz = flatToXZArray(s.p), half = widthOf(s) / 2;
    for (let i = 0; i < xz.length - 2; i += 2) {
      const [ax, az, bx, bz] = xz.subarray(i, i + 4), l = Math.hypot(bx - ax, bz - az), seen = new Set();
      for (let t = 0; t <= l; t += 10) for (const e of grid.at(ax + ((bx - ax) * t) / l, az + ((bz - az) * t) / l)) {
        const [q, side, key] = e;
        if (q[key] !== null || seen.has(e)) continue;
        seen.add(e);
        const { a, b, d } = q, [x, z, y] = mid(q);
        if (Math.abs((b.x - a.x) * (bx - ax) + (b.z - a.z) * (bz - az)) < 0.9 * l * Math.hypot(b.x - a.x, b.z - a.z)) continue; // crosses the end of the bridge
        for (let g = 0.5; g <= 4.5; g += 0.5) {
          const px = x + a.nx * (d.hw + g) * side, pz = z + a.nz * (d.hw + g) * side;
          if (distSqToSegment(px, pz, ax, az, bx, bz) < half * half) { if (Math.abs(ground(px, pz) - y) < 0.8) { q[key] = g; q[side > 0 ? 'streetL' : 'streetR'] = true; } break; }
        }
      }
    }
  }
  // The filler of the piece that follows, between the two bridges, begins at the same height: no slit to the water.
  for (const d of new Set(alone.map(([q]) => q.d))) for (const [mark, key] of [['streetL', 'gapL'], ['streetR', 'gapR']]) {
    const marked = d.pts.map(({ piece: q }) => !!q?.[mark]);
    d.pts.forEach(({ piece: q }, i) => { if (q && q[key] !== null && (marked[i - 1] || marked[i + 1])) q[mark] = true; });
  }
}

/** The heights at both ends of the asphalt in those gaps, as high as the street: wedgeL and wedgeR of a piece, for drawDeck, deckAt and findHoles. */
export function layWedges(decks, deckAt, ground) {
  for (const d of decks) for (const { piece: q } of d.pts) for (const [side, on, key, w] of q ? [[1, q.streetL, 'wedgeL', d.hw + q.gapL], [-1, q.streetR, 'wedgeR', d.hw + q.gapR]] : []) if (on) {
    q[key] = [q.a, q.b].map((c) => {
      const at = (o) => [c.x + c.nx * side * o, c.z + c.nz * side * o], deck = deckAt(...at(w), c.y, d);
      return Math.max(...[d.hw, (d.hw + w) / 2, w].map((o) => ground(...at(o)) + 0.04), deck && deck.y - c.y < 0.1 ? deck.y - 0.01 : ground(...at(w)) + ROAD_Y - 0.01);
    });
  }
}

const TRAM_ROOM = 48; // dm that a bridge beyond the old edge of the map leaves above the trams: they hang from no wire there, and its ramps stay short
/** The parts of a track of beyond-rails.json between its own bridges (br: numbers of the points where each begins and ends), as streets are given. */
const onGround = ({ c, p, br = [] }) => [0, ...br.map(([, to]) => to)].map((from, k) => ({ t: 'rail', c, p: p.slice(from * 2, (br[k]?.[0] ?? p.length) * 2 + 2), ...(c === 'tram' && { cl: TRAM_ROOM }) })).filter((s) => s.p.length > 2);

function plan({ segments, shore, ground, tracks }) {
  // ---------- Which segments cross water?
  const { inWater } = shore, decks = [], owned = new Set(), railCuts = cutRailBridges(segments, inWater), viaducts = findViaducts(segments);
  const boxes = new Float32Array(segments.length * 4); // world bounds of every segment
  for (let si = 0; si < segments.length; si++) {
    const s = segments[si], p = s.p;
    if (isIndoors(s)) owned.add(s); // no open deck, and nothing climbs to it
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < p.length; i += 2) {
      const x = p[i], y = p[i + 1];
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    boxes[si * 4] = x0 /= 10; boxes[si * 4 + 1] = -(y1 /= 10); boxes[si * 4 + 2] = x1 /= 10; boxes[si * 4 + 3] = -(y0 /= 10);
    if (s.tu || (s.lv < 0 && !s.br) || (s.t !== 'road' && s.t !== 'rail') || (s.t === 'rail' && s.c === 'unknown') || viaducts.has(s) || poolStreet(s)) continue;
    if (shore.allDry(x0, -y1, x1, -y0)) continue;
    let wet = 0;
    for (let i = 0; i < p.length - 2; i += 2) {
      const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az;
      const l = Math.hypot(dx, dz), n = Math.ceil(l / STEP);
      for (let k = 0; k < n; k++) if (shore.maybeWater(ax + (dx * (k + 0.5)) / n, az + (dz * (k + 0.5)) / n) && inWater(ax + (dx * (k + 0.5)) / n, az + (dz * (k + 0.5)) / n)) wet += l / n;
    }
    if (wet < 1) continue;
    const rail = s.t === 'rail';
    const bridge = rail || s.br || s.c === 'unknown'; // unclassified streets over a canal carry no bridge flag
    const profile = wet > MAJOR_SPAN && bridge ? (wet > 300 ? HIGH : RIVER) : bridge ? CANAL : PIER;
    decks.push({ ...deckOf(s, wet, profile, wet > MAJOR_SPAN && !!bridge), box: [x0, -y1, x1, -y0], xz: flatToXZArray(p) });
    owned.add(s);
  }

  // Gangways joined to a floating jetty stay as low as the jetty. A pavement is no gangway: it has the name of the bridge
  // beside it, or the map leaves it without one, and it runs along that bridge.
  const named = new Set(decks.filter((d) => d.profile === CANAL && !PATHS.has(d.s.c) && d.s.n).map((d) => d.s.n));
  const streets = decks.filter((d) => d.profile === CANAL && !PATHS.has(d.s.c) && !d.rail);
  const pavements = new Set(decks.filter((d) => d.profile === CANAL && PATHS.has(d.s.c) && (named.has(d.s.n) || streets.some((o) => runsAlong(d, o)))));
  for (const d of decks) if (d.profile === PIER && d.wet < 8 && [...pavements].some((p) => endsOn(d.xz, p.xz))) { d.profile = CANAL; pavements.add(d); } // and the corner of the quay it ends on is no jetty
  for (let again = true; again;) {
    again = false;
    const jetties = decks.filter((d) => d.profile === PIER);
    for (const d of decks) {
      if (d.profile !== CANAL || d.rail || !PATHS.has(d.s.c) || pavements.has(d)) continue;
      if (jetties.some((j) => j.box[0] < d.box[2] + 1 && j.box[2] > d.box[0] - 1 && j.box[1] < d.box[3] + 1 && j.box[3] > d.box[1] - 1 && (endsOn(d.xz, j.xz) || endsOn(j.xz, d.xz)))) { d.profile = PIER; again = true; }
    }
  }

  // The map cuts a high bridge where its roads part, over dry land already: those pieces belong to it, up to the hill.
  for (let i = 0; i < decks.length; i++) { // grows as it goes
    const { s: a, profile } = decks[i];
    if (profile !== HIGH || PATHS.has(a.c)) continue;
    for (const s of segments) {
      if (s === a || owned.has(s) || !s.br || s.tu || s.t !== 'road' || s.c !== a.c || !sharesEnd(a.p, s.p)) continue;
      decks.push({ ...deckOf(s, 0, HIGH, true), xz: flatToXZArray(s.p) });
      owned.add(s);
    }
  }
  const longer = [...spanHills(decks.filter((d) => d.profile === HIGH), segments, ground), ...fromRamps(decks.filter((d) => d.profile === CANAL && d.s.br && !d.rail && !PATHS.has(d.s.c)), segments, shore, ground)];

  // ---------- Height profile along each deck.
  const majors = decks.filter((d) => d.major);
  for (const d of decks) if (isLattice(d) || onStone(d)) d.profile = STRAIGHT; else if (isBommen(d) || isResidens(d)) d.profile = LEVEL_GIRDER;
  for (const d of decks) sampleDeck(d, majors, shore, ground);
  for (const d of decks) if (onStone(d)) straight(d.pts);
  levelMajors(majors.filter((d) => d.profile !== HIGH));
  for (const d of majors) if (!d.line) stayOnBank(d.pts);
  keepUp(majors.filter((d) => !d.line));
  for (const d of decks) if (d.rail && d.s.c !== 'tram') stayUp(d);
  for (const d of decks) if (d.s.c === 'cycleway') landEnds(d, decks);
  for (const d of decks) finishDeck(d);
  const fixed = new Map(); // heights at the vertices of bridges over water
  for (const { pts } of decks) for (const p of pts) if (p.keep) fixed.set(Math.round(p.x * 10) * 1e6 + Math.round(-p.z * 10), p.base + p.h);
  const comeDown = (pts) => { for (const end of [pts[0], pts[pts.length - 1]]) if (end.y - end.base > 0.3) carryOn(decks, end); };
  const land = findRaised({ segments, boxes, ground, owned, bridges: decks, fixed, viaducts, tracks: tracks.flatMap(onGround), carryOn: comeDown });
  for (const { s, pts } of land.decks) {
    const d = deckOf(s, 0, CANAL, false, true);
    d.pts = pts.map((p) => ({ x: p.x, z: p.z, wet: false, h: p.y - p.base, low: 0, base: p.base, keep: true }));
    finishDeck(d);
    decks.push(d); owned.add(s);
  }
  levelAgain(decks, fixed);
  levelAsphalt(decks, (d) => (d.rail ? d.s.c === 'tram' : isCar(d.s)), stays(segments, owned, fixed));
  for (const d of decks) if (d.land && d.rail) comeDown(d.pts);
  meetAgain(decks);

  const { grid, deckAt, trackAt } = indexDecks(decks);
  levelPaths(decks, deckAt);
  // Tracks in a raised street lie on top of whichever deck is the highest there.
  for (const d of decks) if (d.land && d.rail) for (const p of d.pts) {
    const o = deckAt(p.x, p.z, p.y, d);
    if (o && !o.piece.d.rail && o.y > p.y && o.y - p.y < 0.5) { p.h += o.y - p.y; p.y = o.y; }
  }
  // A pavement follows the asphalt beside it, a kerb higher. Each deck climbs by its own way to the shore, which on a skew
  // bridge is not the same: the asphalt came through the paving in patches.
  for (const d of decks) if (!d.land && !d.major && d.profile === CANAL && PATHS.has(d.s.c)) for (const p of d.pts) {
    if (!(p.h > 0.3)) continue;
    let top = null;
    for (const g of [-0.2, 0.6, 1.5]) for (const side of [1, -1]) {
      const r = (d.hw + g) * side, o = deckAt(p.x + p.nx * r, p.z + p.nz * r, p.y, d), n = o?.piece.d;
      if (n && top === null && !n.land && !n.major && !n.rail && !PATHS.has(n.s.c) && Math.abs(o.y - p.y) < 0.6) top = o.y + 0.07;
    }
    if (top !== null) { p.h += top - p.y; p.y = top; }
  }
  // Close gaps between neighbouring decks of the same bridge; edges with nothing beside them get a railing.
  for (const d of decks) for (const { piece: q } of d.pts) {
    if (!q) continue;
    const { a, b } = q, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, my = (a.y + b.y) / 2;
    for (const side of [1, -1]) {
      let gap = null;
      const alone = [0.5, 4.5].every((g) => grid.at(mx + a.nx * (d.hw + g) * side, mz + a.nz * (d.hw + g) * side).every((o) => o.d === d));
      if (!alone) q.shared = true;
      if (!alone) for (let g = 0.5; g <= 4.5; g += 0.5) {
        const o = (d.hw + g) * side, n = deckAt(mx + a.nx * o, mz + a.nz * o, my, d);
        if (!n || Math.abs(n.y - my) >= 1 || onwards(n, a, b) || isLattice(d) || isLattice(n.piece.d)) continue; // the water shows beside a lattice
        if (besideMotorway(d, n.piece.d)) break;
        // A path on land well above another one beside it ends there: it would hang over that one. Not where that one comes up to it, as stairs do.
        // Streets do reach over: guard rails stand on that asphalt.
        if (!(isPath(d) && isPath(n.piece.d) && my - n.y > OVER) || comesUp(n.piece.d, d, a, b)) gap = g;
        break;
      }
      q[side > 0 ? 'gapL' : 'gapR'] = gap;
    }
  }
  besideStreets(decks, segments, owned, ground);
  const flat = layFlat(segments, owned, (x, z) => trackAt('tram', x, z, widthOf({ t: 'rail' })));
  openPassages(grid, segments, owned, ground);
  chooseFeet(decks, roomBelow(decks, segments, grid));
  return { decks, deckAt, cuts: [...railCuts, ...longer, ...land.cuts, ...flat] };
}

const OVER = 0.5; // m
const isPath = (d) => d.land && !d.rail && !isCar(d.s);
/** Does path o end on the stretch of deck d from a to b? */
const comesUp = (o, d, a, b) => [o.pts[0], o.pts[o.pts.length - 1]].some((p) => p.y > Math.min(a.y, b.y) - OVER && p.y < Math.max(a.y, b.y) + OVER && distSqToSegment(p.x, p.z, a.x, a.z, b.x, b.z) < d.hw * d.hw);
/** A motorway and a path beside it lie on bridges of their own, with a parapet on each. */
const besideMotorway = (d, o) => d.land && o.land && !d.rail && !o.rail && [[d, o], [o, d]].some(([m, w]) => m.s.c === 'motorway' && !isCar(w.s));
const isCar = (s) => !PATHS.has(s.c) && s.c !== 'cycleway';

/** Which samples keep their height in levelAsphalt: at a bridge over water (fixed), and low ones where a street on the ground goes on from them or crosses them. */
function stays(segments, owned, fixed) {
  const node = (x, y) => x * 1e6 + y, ends = new Set(), streets = new Grid(20);
  for (const s of segments) if ((s.t === 'road' || s.c === 'tram') && !s.tu && !(s.lv < 0) && !owned.has(s)) {
    // Ways for people cross a path in the middle of its line as well.
    if (isCar(s)) ends.add(node(s.p[0], s.p[1])).add(node(...s.p.slice(-2))); else for (let i = 0; i < s.p.length; i += 2) ends.add(node(s.p[i], s.p[i + 1]));
    const xz = flatToXZArray(s.p), r = widthOf(s) / 2;
    if (s.t === 'road' && isCar(s)) for (let i = 0; i + 3 < xz.length; i += 2) {
      const [ax, az, bx, bz] = xz.subarray(i, i + 4);
      streets.insert({ ax, az, bx, bz, r }, Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r);
    }
  }
  return (p) => {
    const k = node(Math.round(p.x * 10), Math.round(-p.z * 10));
    if (p.keep && fixed.has(k)) return true;
    return p.h < STILL_STREET && ((p.keep && ends.has(k)) || streets.at(p.x, p.z).some((q) => distSqToSegment(p.x, p.z, q.ax, q.az, q.bx, q.bz) < q.r * q.r));
  };
}

/** finishDeck smooths each track by itself, which took those that raised.js had made level a little apart again. Where they join a bridge over water they stay. */
function levelAgain(decks, fixed) {
  const tracks = decks.filter((d) => d.land && d.rail).map(({ s, pts }) => ({ s, pts: pts.map((p) => {
    const y = p.base + p.h;
    return { x: p.x, z: p.z, y, base: fixed.has(Math.round(p.x * 10) * 1e6 + Math.round(-p.z * 10)) ? y : p.base, p };
  }) }));
  levelTracks(tracks);
  for (const { pts } of tracks) for (const { p, y } of pts) { p.y += y - p.base - p.h; p.h = y - p.base; }
}

/** Is this only the round end of the deck that goes on from a to b, or came before? It has its own edges, in line with these. */
export function onwards({ cap, piece: { a: p, b: q } }, a, b) {
  const x = b.x - a.x, z = b.z - a.z, u = q.x - p.x, v = q.z - p.z;
  return cap && Math.abs(x * u + z * v) > 0.95 * Math.hypot(x, z) * Math.hypot(u, v);
}

/** How much higher a deck that leans to the side is at `off` m to the left of its middle, t of the way from a to b. */
const lean = (a, b, t, off) => off * ((a.tilt || 0) * (1 - t) + (b.tilt || 0) * t);

const LANDED = 0.12; // m above the ground up to which a deck is over at its end: the cap there would stand out over ground that falls away
/** Does this piece come down to dry land at its start (or its end), with nothing of its deck beyond? */
function landed({ a, b, d, i }, start) {
  const p = start ? a : b;
  return !d.rail && !p.wet && p.h < LANDED && !d.pts[start ? i - 1 : i + 1]?.piece;
}

/** How wide the deck still is beside a piece's end, `along` of its length l, on one side: the asphalt over to a neighbour stops there with the piece, if the next one has none. */
function pastPiece(q, along, l, left) {
  if (Math.max(-along, along - 1) * l < BEND) return Infinity;
  const next = q.d.pts[q.i + (along < 0 ? -1 : 1)]?.piece, usual = q.d.hw + 0.4;
  return next ? Math.max(usual, left ? next.l : next.r) : usual;
}

/** Is x, z past the end of a deck that comes down to land there? q: the piece nearest to it; past its start, or its end. */
function pastEnd(q, start, x, z) {
  for (; q; q = q.d.pts[start ? q.i - 1 : q.i + 1]?.piece) {
    const { a, b } = q, p = start ? a : b;
    if (((x - p.x) * (b.x - a.x) + (z - p.z) * (b.z - a.z)) * (start ? -1 : 1) < 0) return false; // beside this one
    if (landed(q, start)) return true;
  }
  return false;
}

/** Footprint index: which deck is at (x, z)? */
function indexDecks(decks) {
  const grid = new Grid(20);
  for (const d of decks) {
    const p = d.pts;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      if (!a.up && !b.up) continue;
      const q = { a, b, d, i, l: d.hw + 0.4, r: d.hw + 0.4 };
      a.piece = q;
      const m = d.hw + 5;
      grid.insert(q, Math.min(a.x, b.x) - m, Math.min(a.z, b.z) - m, Math.max(a.x, b.x) + m, Math.max(a.z, b.z) + m);
    }
  }
  /** Highest deck surface at (x, z) that is not a ceiling for something at height y, or null. drawn: not only within reach of its edge. wedge: on what layWedges laid beside it. past: beyond the end of a deck that has come
   *  down to land, where the ground counts unless there is water: at a skew quay the corners of a street still need its deck. */
  function deckAt(x, z, y, skip = null) {
    const top = y === undefined;
    if (top) y = Infinity;
    let best = null;
    for (const q of grid.at(x, z)) {
      if (q.d === skip || (top && q.d.land)) continue;
      const { a, b } = q, dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
      const along = ((x - a.x) * dx + (z - a.z) * dz) / l2, t = Math.max(0, Math.min(1, along));
      // Round caps only fill the wedge at bends; a piece that really spans the point wins, then the nearest cap.
      // Where ramps, stairs or streets on land overlap or part, you are on the one whose middle is nearest, of those at your height.
      const cap = along !== t;
      const ox = x - a.x - t * dx, oz = z - a.z - t * dz;
      const left = ox * -dz + oz * dx > 0, off = ox * ox + oz * oz, drawn = Math.min(left ? q.l - (q.inL ?? 0) : q.r - (q.inR ?? 0), cap ? pastPiece(q, along, Math.sqrt(l2), left) : Infinity);
      const wedge = off > q.d.hw * q.d.hw ? (left ? q.wedgeL : q.wedgeR) : undefined, w = drawn + (skip || wedge ? 0 : EDGE);
      if (off > w * w) continue;
      const h = wedge ? wedge[0] + t * (wedge[1] - wedge[0]) : a.y + t * (b.y - a.y) + (a.tilt || b.tilt ? lean(a, b, t, left ? Math.sqrt(off) : -Math.sqrt(off)) : 0);
      if (h > y + HEADROOM) continue;
      // First of all the floor you are on: at a bend, a ramp that passes below must not open a hole in it.
      const level = !top && h >= y - STEP_DOWN;
      if (!best || (best.level !== level ? level : (best.cap && !cap) || (best.cap === cap && (cap || (level && (q.d.land || best.piece.d.land)) ? off < best.off : h > best.y)))) best = { y: h, piece: q, cap, off, level, wedge: !!wedge, drawn: !cap && off <= drawn * drawn, past: cap && pastEnd(q, along < 0, x, z) };
    }
    return best;
  }

  /** Does a deck reach at least `within` m beyond (x, z) to either side, as it is drawn, at a height between low and high? In a bend its stretches end aslant: at the
   *  line across the corner, not at right angles. skip: this deck, or this stretch of one, doesn't count. */
  const coveredAt = (x, z, low, high, within, skip = null) => grid.at(x, z).some((q) => {
    const { a, b, d } = q;
    if (d === skip || q === skip) return false;
    const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, off = ((x - a.x) * -dz + (z - a.z) * dx) / Math.sqrt(l2);
    if (Math.abs(off) > d.hw) return false; // most of them: asked a hundred thousand times
    const l = Math.min(d.hw, q.l - (q.inL ?? 0)), r = -Math.min(d.hw, q.r - (q.inR ?? 0));
    // How far (x, z) lies to the left of the line from p, o beside the middle there, to n, m beside it.
    const left = (p, o, n, m) => {
      const px = p.x + p.nx * o, pz = p.z + p.nz * o, dx = n.x + n.nx * m - px, dz = n.z + n.nz * m - pz;
      return (dx * (z - pz) - dz * (x - px)) / (Math.hypot(dx, dz) || 1);
    };
    if (left(a, r, b, r) <= within || left(b, l, a, l) <= within || left(a, l, a, r) < 0 || left(b, r, b, l) < 0) return false;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)), y = a.y + t * (b.y - a.y) + lean(a, b, t, off);
    return y > low && y < high;
  });

  /** Height of street s itself (or of the tracks that carry it) at (x, z), whatever else lies above or below; undefined where it isn't raised.
   *  within: m past the end of the raised part that still count as on it. */
  const heightOn = (s, x, z, within = Infinity) => {
    let best = Infinity, y;
    for (const { a, b, d } of grid.at(x, z)) {
      if (d.s !== s && !(s.onTracks && d.land && d.rail)) continue;
      const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, along = ((x - a.x) * dx + (z - a.z) * dz) / l2, t = Math.max(0, Math.min(1, along));
      if (Math.abs(along - t) * Math.sqrt(l2) > within) continue;
      const off = Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
      if (off < best) { best = off; y = a.y + t * (b.y - a.y) + (a.tilt || b.tilt ? lean(a, b, t, (x - a.x - t * dx) * -dz + (z - a.z - t * dz) * dx > 0 ? off : -off) : 0); }
    }
    return y;
  };

  /** Height of the raised track of this class ('tram', 'standard_gauge') within r of (x, z), or null where it lies on the ground. */
  const trackAt = (cls, x, z, r = 0.6) => {
    let best = r, y = null;
    for (const { a, b, d } of grid.at(x, z)) {
      if (!d.land || !d.rail || d.s.c !== cls) continue;
      const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      const off = Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
      if (off < best) { best = off; y = a.y + t * (b.y - a.y); }
    }
    return y;
  };
  return { grid, deckAt, coveredAt, heightOn, trackAt };
}

/**
 * The course of a high bridge: d.line(x, z) is the height of its roadway. Where the map ends before the bridge has reached
 * the hill, its streets go on to there. Returns those, like findRaised() its cuts.
 */
function spanHills(decks, segments, ground) {
  if (!decks.length) return [];
  // Along the longest straight piece, from its middle out to where the ground is high enough on either side.
  let l = 0, ux, uz, mx, mz;
  for (const { xz } of decks) for (let i = 2; i < xz.length; i += 2) {
    const dx = xz[i] - xz[i - 2], dz = xz[i + 1] - xz[i - 1], e = Math.hypot(dx, dz);
    if (e > l) { l = e; ux = dx / e; uz = dz / e; mx = xz[i] - dx / 2; mz = xz[i + 1] - dz / 2; }
  }
  const landing = (way) => (uz * way > 0 ? HIGH.south : HIGH.north);
  const hill = (way) => { let t = 0; while (t < HIGH.reach && ground(mx + ux * t * way, mz + uz * t * way) < landing(way)) t += 2; return t * way; };
  const u0 = hill(-1), u1 = hill(1), along = (x, z) => (x - mx) * ux + (z - mz) * uz;
  const line = (x, z) => {
    const u = along(x, z), t = (u - u0) / (u1 - u0);
    return landing(-1) + (landing(1) - landing(-1)) * Math.min(1, Math.max(0, t)) + (t > 0 && t < 1 ? HIGH.crest * 4 * t * (1 - t) : -0.05 * Math.max(u0 - u, u - u1));
  };
  const longer = [];
  for (const d of decks) {
    const { s } = d, p = [...s.p], n = p.length;
    const on = (i, j) => { // the point to add behind vertex i, reached from vertex j
      if (segments.some((o) => o !== s && o.t === 'road' && [0, o.p.length - 2].some((k) => o.p[k] === p[i] && o.p[k + 1] === p[i + 1]))) return []; // the map goes on by itself, as a bridge or on the hill
      const x = p[i] / 10, z = -p[i + 1] / 10, u = along(x, z), way = Math.sign(u - along(p[j] / 10, -p[j + 1] / 10)), to = (way > 0 ? u1 : u0) - u;
      return to * way > 1 && to * way < 200 ? [Math.round((x + ux * to) * 10), Math.round(-(z + uz * to) * 10)] : [];
    };
    p.unshift(...on(0, 2)); p.push(...on(p.length - 2, p.length - 4));
    d.line = line;
    if (p.length === n) continue;
    s.p = p; d.xz = flatToXZArray(p);
    longer.push({ s, parts: [{ p, up: BRIDGE }] });
  }
  return longer;
}

const RAMP = { near: 30, beyond: 12, high: 1.5 };
/**
 * The survey of the ground has the ramps up to a bridge, but not the bridge: a street fell from the top of the ramp to the water and climbed
 * again. Where a ramp near the bank rises `high` m above the hump the deck would get there, the deck goes straight from its top to the highest
 * ground near the other bank. The top may lie up to `beyond` m past the end of the bridge on the map, if one street goes on there; then the
 * joint of the two moves to it. They have to share an end: traffic finds its way by that. Returns those streets, like findRaised() its cuts.
 */
function fromRamps(decks, segments, shore, ground) {
  const moved = [], key = (p, k) => p[k] * 1e6 + p[k + 1], meet = new Map(); // the streets at the ends of these bridges
  for (const { s: { p } } of decks) for (const k of [0, p.length - 2]) meet.set(key(p, k), []);
  for (const s of segments) if (s.t === 'road') for (let k = 0; k < s.p.length; k += 2) meet.get(key(s.p, k))?.push(s);
  for (const d of decks) {
    const { xz } = d, n = xz.length, pts = [];
    const nextAt = (i) => { // the one street that goes on from vertex i, which end of it that is, and how long its first stretch there
      const at = key(d.s.p, i), on = (meet.get(at) ?? []).filter((o) => o !== d.s);
      if (on.length !== 1) return null;
      const [s] = on, last = s.p.length - 2, end = [0, last].find((k) => key(s.p, k) === at), k = end ? last - 2 : 2;
      return end === undefined ? null : { s, end, long: Math.hypot(s.p[k] - s.p[end], s.p[k + 1] - s.p[end + 1]) / 10 };
    };
    const more = (i, j) => { // m past vertex i, reached from vertex j
      const dx = xz[i] - xz[j], dz = xz[i + 1] - xz[j + 1], l = Math.hypot(dx, dz) || 1;
      return Array.from({ length: Math.max(0, Math.min(RAMP.beyond, Math.floor((nextAt(i)?.long ?? 0) - 1))) }, (_, k) => ({ x: xz[i] + (dx / l) * (k + 1), z: xz[i + 1] + (dz / l) * (k + 1), out: k + 1 }));
    };
    pts.push(...more(0, 2).reverse());
    for (let i = 0; i < n - 2; i += 2) {
      const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], m = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
      for (let k = 0; k < m; k++) pts.push({ x: xz[i] + (dx * k) / m, z: xz[i + 1] + (dz * k) / m, out: 0 });
    }
    pts.push({ x: xz[n - 2], z: xz[n - 1], out: 0 }, ...more(n - 2, n - 4));
    let s = 0;
    pts.forEach((p, i) => { if (i) s += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z); p.s = s; p.y = ground(p.x, p.z); });
    const wet = pts.filter((p) => !p.out && shore.inWater(p.x, p.z));
    if (!wet.length) continue;
    const from = wet[0].s, to = wet[wet.length - 1].s, best = (list) => list.reduce((a, b) => (b.y > a.y + 0.02 * (Math.abs(b.s - (from + to) / 2) - Math.abs(a.s - (from + to) / 2)) ? b : a), list[0]); // of two as high the nearer one
    const a = best(pts.filter((p) => p.s < from && p.s > from - RAMP.near).reverse()), b = best(pts.filter((p) => p.s > to && p.s < to + RAMP.near));
    if (!a || !b || ![[a, wet[0]], [b, wet[wet.length - 1]]].some(([top, p]) => top.y > shore.near(p.x, p.z, RAMP.near).bank + CANAL.top + RAMP.high)) continue;
    d.ramp = true;
    d.line = (x, z) => {
      let near = Infinity, y = 0;
      for (const p of pts) { const e = (p.x - x) ** 2 + (p.z - z) ** 2; if (e < near) { near = e; y = p.s > a.s && p.s < b.s ? a.y + ((b.y - a.y) * (p.s - a.s)) / (b.s - a.s) : -Infinity; } }
      return y;
    };
    if (!a.out && !b.out) continue;
    const ends = [[a, 0], [b, n - 2]].filter(([top]) => top.out).map(([top, i]) => ({ to: [Math.round(top.x * 10), Math.round(-top.z * 10)], next: nextAt(i) }));
    for (const { to, next } of ends) { const p = [...next.s.p]; p.splice(next.end, 2, ...to); next.s.p = p; moved.push({ s: next.s, parts: [{ p, up: AS_IS }] }); }
    d.s.p = [...(a.out ? ends[0].to : []), ...d.s.p, ...(b.out ? ends.at(-1).to : [])]; d.xz = flatToXZArray(d.s.p);
    moved.push({ s: d.s, parts: [{ p: d.s.p, up: BRIDGE }] });
  }
  return moved;
}

const DRY = { dist: 0, bank: 0 };
const rise = (f, t) => f.top * (1 - Math.exp((-t * f.slope) / f.top));

function sampleDeck(d, majors, shore, ground) {
  const { xz, profile: f } = d, pts = (d.pts = []);
  let s = 0;
  const add = (x, z, keep) => {
    const wet = shore.inWater(x, z), last = pts[pts.length - 1];
    if (last) s += Math.hypot(x - last.x, z - last.z);
    if (d.line) { const base = ground(x, z); pts.push({ x, z, s, wet, h: Math.max(0, d.line(x, z) - base), low: 0, base, keep }); return; }
    const n = wet || d.major ? shore.near(x, z, f.reach, d.major) : DRY;
    const t = (wet ? n.dist : -n.dist) + f.inland;
    const h = t > 0 && (wet || d.major) ? rise(f, t) : 0;
    pts.push({ x, z, s, wet, h, low: wet && d.major ? rise(CANAL, n.dist) : 0, base: wet ? n.bank : ground(x, z), keep });
  };
  for (let i = 0; i < xz.length - 2; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / STEP));
    for (let k = 0; k < n; k++) add(xz[i] + (dx * k) / n, xz[i + 1] + (dz * k) / n, k === 0);
  }
  add(xz[xz.length - 2], xz[xz.length - 1], true);

  if (d.major && !d.line) {
    // A ramp that ends without joining another river bridge has to come down to the street (or the map edge).
    // Side by side, carriageways start climbing at the same point even where one of them is drawn further out.
    const TAPER = 130, own = openEnds(d, majors);
    for (const e of own) {
      let flat = 0;
      for (const m of majors) if (m !== d) for (const o of openEnds(m, majors)) {
        const dx = o.x - e.x, dz = o.z - e.z, along = dx * e.ux + dz * e.uz, across = Math.abs(dx * e.uz - dz * e.ux);
        if (o.ux * e.ux + o.uz * e.uz > 0.9 && across < 40 && along < 80) flat = Math.max(flat, along);
      }
      for (const p of pts) p.h *= Math.max(0, Math.min(1, ((e.first ? p.s : s - p.s) - flat) / TAPER));
    }
  }
}

const KERB_RUN = 3; // m from the end of such a bridge to where its kerbs have their full height
/** Over the water straight from one end to the other: the shore just beside a bridge can slope down to its quays, and the outer decks sagged after it. */
function straight(pts) {
  const a = pts[0], b = pts[pts.length - 1];
  for (const p of pts) if (p.wet) { p.base = a.base + ((b.base - a.base) * p.s) / b.s; p.h = 0; }
}

/** A river bridge leaves the top of its bank straight on: it doesn't follow the slope down to the quay and climb again from there. */
function stayOnBank(pts) {
  const last = pts.length - 1;
  for (const way of [1, -1]) {
    let top = -Infinity;
    for (let k = 0; k <= last / 2; k++) {
      const p = pts[way > 0 ? k : last - k];
      if (!p.wet) top = Math.max(top, p.base);
      else if (p.base + p.h >= top) break;
      p.h = Math.max(p.h, top - p.base);
    }
  }
}

/** The pavement or cycle path beside a higher river deck comes up to it, within the slope that its own ends leave it. */
function keepUp(decks) {
  const SLOPE = 0.06, BESIDE = 12, MOST = 2, grid = new Grid(20);
  for (const d of decks) for (const p of d.pts) grid.insert({ d, x: p.x, z: p.z, y: p.base + p.h }, p.x, p.z, p.x, p.z);
  for (const d of decks) if (PATHS.has(d.s.c) || d.s.c === 'cycleway') {
    const { pts } = d, end = pts[pts.length - 1], y = pts.map((p) => p.base + p.h), up = [...y];
    pts.forEach((p, i) => {
      for (const o of grid.near(p.x, p.z, BESIDE)) if (o.d !== d && o.y > up[i] && o.y - y[i] < MOST && Math.hypot(o.x - p.x, o.z - p.z) < BESIDE) up[i] = o.y;
      up[i] = Math.max(y[i], Math.min(up[i], y[0] + p.s * SLOPE, y[y.length - 1] + (end.s - p.s) * SLOPE));
    });
    for (let i = 1; i < pts.length; i++) up[i] = Math.max(up[i], up[i - 1] - (pts[i].s - pts[i - 1].s) * SLOPE);
    for (let i = pts.length - 2; i >= 0; i--) up[i] = Math.max(up[i], up[i + 1] - (pts[i + 1].s - pts[i].s) * SLOPE);
    pts.forEach((p, i) => { p.h += up[i] - y[i]; });
  }
}

/** Where river decks run into each other (a fork, twin carriageways) they share the lower height; it fades out along the deck. */
function levelMajors(majors) {
  const FADE = 0.05, REACH = 16, grid = new Grid(20);
  for (const d of majors) for (const p of d.pts) grid.insert({ p, d }, p.x, p.z, p.x, p.z);
  // Per sample, the closest sample of every other deck beside it.
  const beside = new Map(majors.map((d) => [d, d.pts.map((p) => {
    const by = new Map();
    for (const o of grid.near(p.x, p.z, REACH)) {
      if (o.d === d || o.d.profile !== d.profile) continue;
      const e = Math.hypot(o.p.x - p.x, o.p.z - p.z);
      if (e < d.hw + o.d.hw + 2 && !(by.get(o.d)?.e <= e)) by.set(o.d, { e, p: o.p });
    }
    return [...by.values()];
  })]));
  for (let pass = 0; pass < 4; pass++) for (const d of majors) {
    const { pts } = d, cut = pts.map((p, i) => {
      let c = 0;
      for (const o of beside.get(d)[i]) if (p.h - o.p.h > c && p.h - o.p.h < 3) c = p.h - o.p.h;
      return c;
    });
    for (let i = 1; i < pts.length; i++) cut[i] = Math.max(cut[i], cut[i - 1] - (pts[i].s - pts[i - 1].s) * FADE);
    for (let i = pts.length - 2; i >= 0; i--) cut[i] = Math.max(cut[i], cut[i + 1] - (pts[i + 1].s - pts[i].s) * FADE);
    pts.forEach((p, i) => { p.h = Math.max(0, p.h - cut[i]); });
  }
}

/** A railway bridge that leads far on over land beside the water stays up all along, like the map says. */
function stayUp({ s: { bs = [] }, pts }) {
  const LONG = 300, HIGH = 6.2, SLOPE = 0.035;
  for (let i = 0; i < bs.length; i += 2) {
    const a = bs[i] / 10, b = bs[i + 1] / 10;
    if (b - a > LONG) for (const p of pts) p.h = Math.max(p.h, HIGH - SLOPE * Math.max(0, a - p.s, p.s - b));
  }
}

/** A cycle path that ends in the air beside nothing but a path on the ground comes down to it. */
function landEnds({ pts }, decks) {
  const SLOPE = 0.06, MOST = 1.5, last = pts.length - 1, long = pts[last].s;
  for (const end of [pts[0], pts[last]]) {
    if (end.wet || !(end.h > 0.02 && end.h < MOST) || decks.some((o) => o.pts !== pts && !o.rail && touches(o.xz, end.x, end.z))) continue;
    const by = end.h, room = Math.min(long / 2, by / SLOPE);
    for (const p of pts) p.h = Math.max(0, p.h - by * Math.max(0, 1 - Math.abs(p.s - end.s) / room));
  }
}

/** Smooths the profile and turns it into deck surface heights. */
function finishDeck(d) {
  const { pts } = d, ground = pts.map((p) => p.base);
  // Over water never lower than a small bridge, which may be what this one runs into.
  for (const p of pts) p.h = Math.max(p.h, p.low);
  // On land it is the deck itself that has to be even, not its height above the ground: that falls away steeply below it.
  if (d.land || d.ramp) for (let pass = 2; pass > 0; pass--) {
    const y = pts.map((p) => p.base + p.h);
    for (let i = 1; i < pts.length - 1; i++) if (d.land || pts[i].h > 0) pts[i].h = Math.max(0, (y[i - 1] + 2 * y[i] + y[i + 1]) / 4 - pts[i].base); // a street that goes on from its ramp lies on the ground there
  } else for (let pass = d.major ? 24 : 2; pass > 0; pass--) {
    let prev = pts[0].h, pb = pts[0].base;
    for (let i = 1; i < pts.length - 1; i++) {
      const h = pts[i].h, b = pts[i].base;
      pts[i].h = (prev + 2 * h + pts[i + 1].h) / 4;
      if (d.major || pts[i].wet) pts[i].base = (pb + 2 * b + pts[i + 1].base) / 4;
      prev = h; pb = b;
    }
  }
  // Where it is hardly above the ground it follows the real one, not the smoothed one.
  if (d.major && !d.rail && (d.low !== null || !d.line)) pts.forEach((p, i) => { if (!p.wet) p.base = ground[i] + (p.base - ground[i]) * Math.min(1, p.h / 0.5); });
  for (const p of pts) p.up = p.wet || p.h > 0.05;
  // Keep dense samples only where the deck is; elsewhere the original vertices, like any other street.
  d.pts = pts.filter((p, i) => p.keep || p.up || pts[i - 1]?.up || pts[i + 1]?.up);
  dress(d);
}

const CREST = 26; // m that it stays nearly level, clear of the street just beyond the end
/** Where a raised railway on land runs into the track of a bridge over water, that track comes down from there gently. */
function carryOn(decks, end) {
  for (const d of decks) {
    const { land, rail, pts, lift } = d;
    if (land || !rail) continue;
    const at = pts.findIndex((p) => Math.hypot(p.x - end.x, p.z - end.z) < 0.3);
    if (at < 0) continue;
    d.raised = true;
    for (const step of [-1, 1]) {
      let y = end.y + lift, m = 0;
      for (let i = at; pts[i]; i += step) {
        const p = pts[i], q = pts[i + step];
        if (p.y >= y && i !== at) break;
        p.h += Math.max(0, y - p.y); p.y = Math.max(p.y, y); p.up = p.h > 0.05 || p.wet;
        const l = q ? Math.hypot(q.x - p.x, q.z - p.z) : 0;
        y -= (m < CREST ? 0.02 : 0.055) * l; m += l;
        if (y <= p.base + lift && !p.wet) break;
      }
    }
  }
}

/** A railway on land whose end lies on a track that carryOn() raised since goes up with it: all of the step at that end, nothing at the other. */
function meetAgain(decks) {
  const over = decks.filter((d) => d.raised).flatMap((d) => d.pts);
  for (const { land, rail, s, pts } of decks) if (land && rail && s.c !== 'tram') for (const end of [pts[0], pts[pts.length - 1]]) {
    const on = over.find((p) => Math.hypot(p.x - end.x, p.z - end.z) < 0.1), step = on ? on.y - end.y : 0, long = pts[pts.length - 1].s;
    if (step > 0.1) for (const p of pts) { const up = step * (1 - Math.abs(p.s - end.s) / long); p.h += up; p.y += up; p.up = p.h > 0.05; }
  }
}

/** What follows from the outline and height of a deck: distance along it, direction, height of its surface. */
function dress(d) {
  const long = d.pts.reduce((sum, p, i, a) => sum + (i && Math.hypot(p.x - a[i - 1].x, p.z - a[i - 1].z)), 0);
  let s = 0;
  d.pts.forEach((p, i, a) => {
    const q = a[Math.max(0, i - 1)], r = a[Math.min(a.length - 1, i + 1)];
    const dx = r.x - q.x, dz = r.z - q.z, l = Math.hypot(dx, dz) || 1;
    if (i) s += Math.hypot(p.x - a[i - 1].x, p.z - a[i - 1].z);
    p.s = s;
    p.nx = -dz / l; p.nz = dx / l;
    // Level with the street at the ends.
    const full = Math.min(1, onStone(d) ? Math.min(s, long - s) / KERB_RUN : p.h / 0.3);
    p.kerb = d.kerb * full;
    p.y = p.base + p.h + (d.low === null ? d.lift : d.low + (d.lift - d.low) * full) + p.kerb;
  });
}

const WIDE = 5; // m between points of two tracks whose asphalt may overlap (a point every 3 m, 3 to 4 m of asphalt)
const BENT = 0.94; // cosine of the angle between two tracks up to which one goes on in the other
/** Where a track goes on from one deck to the next at a slight angle, both end on one line, halfway: square to its own way, each would leave a wedge open between them.
 *  d.next: the decks that go on from d; d.layer, of a tram track: 0 to 3, for its asphalt (track-beds.js), the same for all decks of one track. */
function joinTracks(decks) {
  const ends = new Map();
  for (const d of decks) if (d.rail) for (const [p, q] of [[d.pts[0], d.pts[1]], [d.pts.at(-1), d.pts.at(-2)]]) {
    const k = `${Math.round(p.x * 10)},${Math.round(p.z * 10)}`, l = Math.hypot(q.x - p.x, q.z - p.z) || 1, end = { d, p, x: (q.x - p.x) / l, z: (q.z - p.z) / l };
    if (ends.has(k)) ends.get(k).push(end); else ends.set(k, [end]);
  }
  for (const l of ends.values()) if (l.length === 2 && l[0].x * l[1].x + l[0].z * l[1].z < -BENT) { // not two that part there
    const [{ d, p }, { d: o, p: q }] = l, back = p.nx * q.nx + p.nz * q.nz < 0 ? -1 : 1; // -1: the two are drawn in opposite directions
    const nx = p.nx + back * q.nx, nz = p.nz + back * q.nz, n = Math.hypot(nx, nz);
    p.nx = nx / n; p.nz = nz / n; q.nx = back * p.nx; q.nz = back * p.nz;
    (d.next ??= []).push(o); (o.next ??= []).push(d);
  }
  const lines = [], seen = new Set();
  for (const first of decks) if (first.rail && first.s.c === 'tram' && !seen.has(first)) {
    const line = [first];
    seen.add(first);
    for (const d of line) for (const o of d.next ?? []) if (!seen.has(o)) { seen.add(o); line.push(o); }
    lines.push(line);
  }
  // The layer that the tracks over it or beside it have least: none of them, if there is one.
  const cells = new Map(), cell = (x, z) => Math.floor(x / WIDE) * 10007 + Math.floor(z / WIDE);
  for (const line of lines) {
    const taken = [0, 0, 0, 0];
    for (const d of line) for (const p of d.pts) for (const ox of [-WIDE, 0, WIDE]) for (const oz of [-WIDE, 0, WIDE]) for (const { q, layer } of cells.get(cell(p.x + ox, p.z + oz)) ?? []) {
      if (Math.abs(q.y - p.y) < 0.5) taken[layer] += Math.max(0, WIDE - Math.hypot(q.x - p.x, q.z - p.z)) ** 2;
    }
    const layer = taken.indexOf(Math.min(...taken));
    for (const d of line) { d.layer = layer; for (const q of d.pts) { const k = cell(q.x, q.z), l = cells.get(k); if (l) l.push({ q, layer }); else cells.set(k, [{ q, layer }]); } }
  }
}

/** Ends of a river deck that join no other one, each with its direction towards the bridge. */
function openEnds(d, majors) {
  if (d.open) return d.open;
  const { xz } = d, n = xz.length;
  return (d.open = [true, false].flatMap((first) => {
    const x = xz[first ? 0 : n - 2], z = xz[first ? 1 : n - 1];
    if (majors.some((m) => m !== d && touches(m.xz, x, z))) return [];
    // Direction to the first vertex at least 60 m away: the last bend before the street doesn't count.
    let ux = 0, uz = 0;
    for (let k = 1; k < n / 2 && Math.hypot(ux, uz) < 60; k++) { const i = first ? 2 * k : n - 2 - 2 * k; ux = xz[i] - x; uz = xz[i + 1] - z; }
    const l = Math.hypot(ux, uz) || 1;
    return [{ first, x, z, ux: ux / l, uz: uz / l }];
  }));
}

function touches(xz, x, z) {
  for (let i = 0; i < xz.length - 2; i += 2) if (distSqToSegment(x, z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3]) < 1) return true;
  return false;
}

const endsOn = (a, b) => touches(b, a[0], a[1]) || touches(b, a[a.length - 2], a[a.length - 1]);

/** Where columns stand under a deck on land, across it in shares of half its width. */
export const feet = (d) => (d.hw > 2.5 ? [-0.55, 0.55] : [0]);

/** Tells whether a column of deck d that is y high at (x, z) and r around stands clear of every street, path and track that passes below: on the ground, or on a lower deck. */
function roomBelow(decks, segments, grid) {
  const MOST = 1.1, lines = new Grid(20), own = new Set(decks.map((d) => d.s));
  for (const s of segments) if ((s.t === 'road' || s.t === 'rail') && !(s.lv < 0 && (s.tu || s.t === 'rail' && s.c !== 'tram')) && !s.onTracks) { // not a tunnel, nor a street on a raised track: that is on its deck
    const hw = widthOf(s) / 2, m = hw + MOST, raised = own.has(s);
    for (let i = 2; i < s.p.length; i += 2) {
      const ax = s.p[i - 2] / 10, az = -s.p[i - 1] / 10, bx = s.p[i] / 10, bz = -s.p[i + 1] / 10;
      lines.insert({ s, hw, raised, ax, az, bx, bz }, Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m);
    }
  }
  const above = (e, x, z, y) => e.raised && grid.at(x, z).some(({ a, b, d }) => d.s === e.s && (a.y + b.y) / 2 > y - 1.5 && distSqToSegment(x, z, a.x, a.z, b.x, b.z) < (d.hw + MOST) ** 2);
  return (d, x, z, y, r) => !lines.at(x, z).some((e) => e.s !== d.s && distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) < (e.hw + r) ** 2 && !above(e, x, z, y));
}

/** Marks the samples under which columns stand, moved along where a street is in the way. */
function chooseFeet(decks, free) {
  const taken = new Grid(20);
  for (const d of decks) {
    if (!d.land) continue;
    const apart = d.hw > 2.5 ? 22 : 14;
    for (const p of d.pts) {
      const { x, z, y, h, nx, nz } = p;
      if (h < 2.6 || taken.near(x, z, apart).some((c) => c.hw === d.hw && Math.hypot(c.x - x, c.z - z) < apart && Math.abs((c.x - x) * nx + (c.z - z) * nz) < 2 * d.hw + 1)) continue; // not those of a bridge beside it
      if (!feet(d).every((f) => free(d, x + nx * d.hw * f, z + nz * d.hw * f, y, 1.1))) continue;
      taken.insert({ x, z, hw: d.hw }, x, z, x, z);
      p.foot = true;
    }
  }
}

// ------------------------------------------------------------------ the file

const PROFILES = [CANAL, PIER, RIVER, HIGH, STRAIGHT, LEVEL_GIRDER];
const UNITS = 10000; // per metre

/** Tells whether a plan was made for these streets and this water. */
const stamp = (segments, shore) => [segments.length, shore.rings];
export const fits = (a, segments, shore) => stamp(segments, shore).every((v, i) => a[i] === v);

/**
 * tracks: those of beyond-rails.json, which are no segments.
 * The plan as one row of whole numbers, lengths in tenths of a mm:
 *   number of streets, water outlines, cuts, decks and samples;
 *   per cut street its number and that of its parts, then per part: what becomes of it (raised.js), number of coordinates, coordinates (dm);
 *   per deck: street, profile, major, land 1 or lifted by a railway on land 2, length over water, number of samples;
 *   per sample its x, z, height above the ground and ground height, column by column, each as the change of the step from the one before;
 *   per sample: wet 1, up 2, shared 4, foot 8, gapL x 16, gapR x 256 (gaps in half metres, 0 for none), open 4096 (passages.js), streetL 8192, streetR 16384 (besideStreets);
 *   number of cells over holes, per cell its place, what it is, and the heights of its corners in cm (holes.js).
 */
export function packPlan({ segments, shore, ground, tracks = [] }) {
  const copy = segments.map((s) => ({ ...s })); // the streets themselves are cut by openPlan()
  const number = new Map(copy.map((s, i) => [s, i]));
  const { decks, deckAt, cuts } = plan({ segments: copy, shore, ground, tracks });
  copy.forEach((s, i) => number.set(s, i)); // with the parts added
  const pts = decks.flatMap((d) => d.pts), out = [...stamp(segments, shore), cuts.length, decks.length, pts.length];
  for (const { s, parts } of cuts) {
    out.push(number.get(s), parts.length);
    for (const { up, p } of parts) { out.push(up, p.length); for (const v of p) out.push(v); }
  }
  for (const d of decks) out.push(number.get(d.s), PROFILES.indexOf(d.profile), +d.major, +d.land | !!d.raised << 1, Math.round(d.wet * UNITS), d.pts.length);
  for (const k of ['x', 'z', 'h', 'base']) { let last = 0, step = 0; for (const p of pts) { const v = Math.round(p[k] * UNITS), d = v - last; out.push(d - step); last = v; step = d; } }
  for (const { wet, up, piece: q, foot } of pts) out.push(wet | up << 1 | !!q?.shared << 2 | !!foot << 3 | (q?.gapL ?? 0) * 2 << 4 | (q?.gapR ?? 0) * 2 << 8 | !!q?.open << 12 | !!q?.streetL << 13 | !!q?.streetR << 14);
  tiltDecks(decks, ground, leans);
  layWedges(decks, deckAt, ground);
  const raised = new Set(decks.map((d) => d.s)), onLand = copy.filter((s) => s.t === 'road' && !s.tu && !(s.lv < 0) && !raised.has(s) && !s.onTracks && STREETS.test(s.c));
  const cells = findHoles(decks.filter((d) => !isJetty(d)), onLand.map((s) => ({ xz: flatToXZArray(s.p), half: roadWidth(s) / 2 })), shore.inWater, ground);
  out.push(cells.length);
  for (const { i, j, y, land } of cells) out.push(i, j, land, ...y.map((v) => Math.round(v * 100)));
  return Int32Array.from(out);
}

/**
 * Cuts the streets where ramps start and returns { decks, owned (their streets), deckAt, coveredAt, heightOn, trackAt, holes }. A deck has samples
 * pts: [{ x, z, y: surface, base: ground, h: rise, s: distance along it, nx, nz: to its left, wet, up, piece, tilt: see tilt.js }].
 */
export function openPlan(a, segments) {
  let at = 5;
  const [, , cuts, count, n] = a, decks = new Array(count), owned = new Set();
  for (let i = 0; i < cuts; i++) {
    const s = segments[a[at++]], parts = new Array(a[at++]);
    for (let k = 0; k < parts.length; k++) { const up = a[at++], l = a[at++]; parts[k] = { up, p: Array.from(a.subarray(at, at += l)) }; }
    cutStreet(segments, s, parts);
  }
  const X = at + 6 * count, Z = X + n, H = Z + n, B = H + n, F = B + n;
  let x = 0, z = 0, h = 0, base = 0, dx = 0, dz = 0, dh = 0, db = 0;
  for (let i = 0, k = 0; i < count; i++, at += 6) {
    const s = segments[a[at]], d = decks[i] = deckOf(s, a[at + 4] / UNITS, PROFILES[a[at + 1]], !!a[at + 2], !!(a[at + 3] & 1));
    d.raised = !!(a[at + 3] & 2);
    owned.add(s);
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    d.pts = new Array(a[at + 5]);
    for (let j = 0; j < d.pts.length; j++, k++) {
      x += dx += a[X + k]; z += dz += a[Z + k]; h += dh += a[H + k]; base += db += a[B + k];
      const f = a[F + k];
      d.pts[j] = { x: x / UNITS, z: z / UNITS, y: 0, base: base / UNITS, h: h / UNITS, s: 0, nx: 0, nz: 0, kerb: 0, wet: !!(f & 1), up: !!(f & 2), foot: !!(f & 8), more: f, piece: undefined, tilt: 0 };
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z;
    }
    d.box = [x0 / UNITS, z0 / UNITS, x1 / UNITS, z1 / UNITS];
    dress(d);
  }
  joinTracks(decks);
  const { deckAt, coveredAt, heightOn, trackAt } = indexDecks(decks);
  for (const d of decks) for (const { piece: q, more } of d.pts) if (q) {
    q.shared = !!(more & 4); q.open = !!(more & 4096); q.streetL = !!(more & 8192); q.streetR = !!(more & 16384);
    q.gapL = (more >> 4 & 15) / 2 || null; q.gapR = (more >> 8 & 15) / 2 || null;
    q.l = d.hw + (q.gapL ?? 0.4); q.r = d.hw + (q.gapR ?? 0.4);
  }
  const holes = Array.from({ length: a[F + n] }, (_, k) => { const [i, j, land, ...y] = a.subarray(F + n + 1 + 7 * k, F + n + 8 + 7 * k); return { i, j, land, y: y.map((v) => v / 100) }; });
  return { decks, owned, deckAt, coveredAt, heightOn, trackAt, holes };
}
