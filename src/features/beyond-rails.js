// The railways and tramways beyond the edge of the map (T24): they go on over the hills of outskirts.js instead of ending in the grass at the line.
// pipeline/beyond_rails.py says where. One bed of ballast per track, in the look of track-beds.js, and rails on it.
import { Grid } from '../core/spatial.js';
import { distSqToSegment, flatToXZArray } from '../core/geo.js';
import { railStrips, RAIL_COLOURS } from '../core/rail-look.js';
import { addTrack, trackBeside, YARD } from '../core/side-tracks.js';
import { bedMaterial, BED_PHOTOS } from './track-beds.js';
import { holdsWagons, yardWagons } from './trams/yard-wagons.js';

const STEP = 4;            // m between two cross-sections: humps of the ground must not come through between two
const HALF = { tram: 1.7, standard_gauge: 2 }; // m from the middle of a track to where its ballast begins to slope down
const FIELD = { tram: 6, standard_gauge: YARD }; // m between two tracks up to which the ballast goes on from one to the next
const LIFT = 0.19, FOOT = 0.15; // m: the top of the bed above the ground, as in track-beds.js; how far its foot reaches into the ground
const SLOPE = 1.4, WIDEST = 5; // m that the edge goes out for each metre down, and at most
const BANK = 0.7;          // m that the ground half way to the next track may lie higher or lower: more is a bank, with grass on it
const LAP = 0.3;           // m before the middle between two tracks at which the bed of each begins to go down below that of the other
const INNER = 1.4;         // m from the middle within which the bed lies as high as the rails
const FLAT = 0.5;          // m above the ground from which a track lies on a bank, not in asphalt
const LEVEL = 8;           // m, the same where a track lies in asphalt
const ASIDE = [2.2, 2.8, 3.4]; // m from the middle of a track where asphalt on both sides says that it is paved
const PAVED = 3, ONTO = 0.045; // `bed.z` of asphalt in track-beds.js, and how much higher it lies than ballast: the rails are flush with it
const BUMP = { bed: 0.1, paved: 0.2, top: 4, ramp: 0.06 }; // m that the land may stand out of the evened track, in asphalt a little more; m before and after it that the track is raised as much; m per m from there down
const PAIR = { up: 2, along: 16, fade: 1.5 }; // m: a track is raised to the one beside it by no more; so far from asphalt or a bridge it is as high as that; before the distance at which two are no pair
const CROSSING = { under: 0.02, ramp: 0.04, gap: 14 }; // m: so much below the asphalt between the rails; m per m on the way up to it; m from one street to the next up to which it is all asphalt
export const EVEN = { tram: 30, standard_gauge: 60 }; // m before and after over which the height is evened out: the model of the land out there is rough, but a tram climbs with the street
const SEEN = 350;          // m from the camera up to which the rails are drawn
const CELL = 1500;         // m, what is hidden or shown as a whole
const RAISED = 0.3;        // m above the ground at the edge of the map: a track that comes off a bridge so high goes down from there only by FALL until it meets the ground
const FALL = 0.015;        // m per m, about as steep as a railway may be
const BRIDGE = 1;           // m from the top of the ballast on a bridge down to its underside
const BANKS = 25;           // m before and after a bridge in which the top of its bank is looked for
const HEADROOM = 5.2, ARCH = 0.015; // m from the ground up to the track, if the way is long enough to climb so high: at most so much for each metre between the banks
const CLEARS = 2.5;         // m above the ground from which a bridge is drawn as one: the land out there does not have every street that goes under the tracks, and there it is a crossing
const DECK = 0.12;         // m that the rails lie lower on a bridge than here
const PILLARS = 14, PILLAR = [0.45, 0.8]; // m from one to the next below a bridge; half as thick along it and across
const CONCRETE = '#85868a', VIADUCT = '#a5a29a', COPING = 0.25; // the wall beside such a track; m it stands out
const BESIDE = 2.5;        // m from the middle of a track at which a tram still runs on it
const CLEAR = 5;           // m beside a track without a tree

export default {
  name: 'beyond-rails',
  order: 7, // after outskirts.js, whose job waits for these lines before it plants its trees
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    /** Resolves to a function: is there a track within a few metres of x, z? */
    ctx.farTracks = ctx.load('beyond-rails').then(({ tracks }) => beside(tracks));
    ctx.farTracks.catch(() => {}); // the job below says so
    ctx.farRailsComing = true; // until ctx.farRailAt is there, or never will be
    ctx.later('beyond-rails', async ({ add, pause, until }) => {
      try {
        const { tracks } = await ctx.load('beyond-rails');
        await until(() => !ctx.outskirtsBuilding);
        await ctx.farPaving; // for the tracks that lie in asphalt
        if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
        await add(await draw(ctx, tracks, pause));
        ctx.stats.beyondRails = tracks.length;
      } finally { ctx.farRailsComing = false; }
    }, { standard: true });
  },
};

/** Is the track paved at q: does it lie in a yard or a street, between asphalt on both sides? */
function inAsphalt(ctx, q, across) {
  if ([-1, 1].every((side) => ASIDE.some((u) => { const at = across(q, side * u); return ctx.onFarYard?.(...at) || ctx.onFarPaving?.(...at); }))) return true;
  const street = ctx.nearestRoad(q.x, q.z, 9, (s) => !s.bridge); // not what crosses above
  return !!street && street.dist < street.seg.width / 2 + 1;
}

/** How high the ground has to be at q for the rails to lie in the street that crosses there: outskirts.js draws those above it. Undefined without one; a bridge above does not count. */
function streetAt(ctx, q, H) {
  const low = H(q.x, q.z), top = Math.max(...[-1, 0, 1].map((k) => ctx.terrain.streetAt(q.x + q.nz * k * STEP / 3, q.z - q.nx * k * STEP / 3, low)));
  return top > low + LIFT + ONTO ? top - LIFT - ONTO + CROSSING.under : undefined;
}

function beside(tracks) {
  const grid = new Grid(40);
  for (const { p } of tracks) {
    const xz = flatToXZArray(p);
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const s = xz.slice(i, i + 4), [ax, az, bx, bz] = s;
      grid.insert(s, Math.min(ax, bx) - CLEAR, Math.min(az, bz) - CLEAR, Math.max(ax, bx) + CLEAR, Math.max(az, bz) + CLEAR);
    }
  }
  return (x, z) => grid.at(x, z).some((s) => distSqToSegment(x, z, ...s) < CLEAR * CLEAR);
}

/** Two tram tracks side by side lie level, on one bed: on a hillside the lower one is raised to the other. Not in asphalt or on a bridge, and by and by from there on. */
function levelPairs(lines) {
  const reach = FIELD.tram, grid = new Grid(20);
  for (const line of lines) for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    grid.insert([line, a, b], Math.min(a.x, b.x) - reach, Math.min(a.z, b.z) - reach, Math.max(a.x, b.x) + reach, Math.max(a.z, b.z) + reach);
  }
  const all = lines.map((line) => {
    const free = line.map((q) => (q.paved || q.deck || q.raised ? 0 : PAIR.along));
    for (let i = 1; i < line.length; i++) free[i] = Math.min(free[i], free[i - 1] + line[i].d - line[i - 1].d);
    for (let i = line.length - 2; i >= 0; i--) free[i] = Math.min(free[i], free[i + 1] + line[i + 1].d - line[i].d);
    const up = line.map((q, i) => {
      let most = 0;
      if (free[i]) for (const [other, a, b] of grid.at(q.x, q.z)) if (other !== line) {
        const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.z - a.z) * dz) / (dx * dx + dz * dz || 1))), off = Math.hypot(q.x - a.x - dx * t, q.z - a.z - dz * t);
        if (off < reach) most = Math.max(most, Math.min(PAIR.up, a.y + (b.y - a.y) * t - q.y) * Math.min(1, (reach - off) / PAIR.fade));
      }
      return most * free[i] / PAIR.along;
    });
    return up.map((_, i) => { let sum = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(up.length - 1, i + 2); k++) { sum += up[k]; n++; } return sum / n; });
  });
  lines.forEach((line, n) => line.forEach((q, i) => { q.y += all[n][i]; }));
}

/** Gives a function: how high the ground counts for a tram on the track nearest to x, z: evened out as the track is. Undefined where there is none. Not in draw(), or it would keep all the corners there. */
function tramHeights(trams, H) {
  const base = (q) => (q.deck ? q.y : Math.max(q.y, H(q.x, q.z)));
  return (x, z) => {
    let best = BESIDE * BESIDE, y;
    for (const [a, b] of trams.at(x, z)) {
      const d = distSqToSegment(x, z, a.x, a.z, b.x, b.z);
      if (d >= best) continue;
      const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      best = d; y = base(a) + (base(b) - base(a)) * t;
    }
    return y;
  };
}

async function draw(ctx, tracks, pause) {
  const { THREE } = ctx, group = new THREE.Group(), beds = new Map(), rails = new Map(), iron = Object.fromEntries(Object.entries(RAIL_COLOURS).map(([k, v]) => [k, new THREE.Color(v).toArray()]));
  group.name = 'beyond-rails';
  const cell = (cells, { x, z }) => {
    const key = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    if (!cells.has(key)) cells.set(key, { position: [], normal: [], bed: [], color: [], index: [] });
    return cells.get(key);
  };
  const across = (q, u) => [q.x + q.nx * u, q.z + q.nz * u];
  const H = ctx.terrain.drawnAt, ends = bridgeEnds(ctx.bridges), raised = new Grid(20), decks = new Grid(20), all = new Grid(20), walls = new Map(), colours = [CONCRETE, VIADUCT].map((c) => new THREE.Color(c).toArray());
  const trams = new Grid(20);
  const lines = tracks.map((track) => {
    const line = sections(track);
    line.c = track.c;
    for (const q of line) {
      q.street = streetAt(ctx, q, H);
      q.paved = q.street !== undefined || inAsphalt(ctx, q, across);
    }
    for (let i = 0, last = -1; i < line.length; i++) if (line[i].paved) { // no small patch of ballast between two streets
      if (last >= 0 && line[i].d - line[last].d < CROSSING.gap) for (let k = last + 1; k < i; k++) line[k].paved = true;
      last = i;
    }
    level(line, H, ends, EVEN[track.c]);
    const bridge = (i) => line[i - 1].deck || line[i].deck;
    if (track.c === 'tram') for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      trams.insert([a, b], Math.min(a.x, b.x) - BESIDE, Math.min(a.z, b.z) - BESIDE, Math.max(a.x, b.x) + BESIDE, Math.max(a.z, b.z) + BESIDE);
    }
    for (let i = 1; i < line.length; i++) addTrack(all, line, [line[i - 1].x, line[i - 1].z, line[i].x, line[i].z]);
    for (let i = 1; i < line.length; i++) if (bridge(i) || line[i - 1].raised && line[i].raised) {
      const [a, b] = [line[i - 1], line[i]], dx = (b.x - a.x) / 2, dz = (b.z - a.z) / 2; // half a section longer: the ends of two tracks are not quite level with each other
      addTrack(bridge(i) ? decks : raised, line, [a.x - dx, a.z - dz, b.x + dx, b.z + dz]);
    }
    return line;
  });
  levelPairs(lines.filter((line) => line.c === 'tram'));
  ctx.farRailAt = tramHeights(trams, H);
  for (const [n, track] of tracks.entries()) {
    const line = lines[n], yard = holdsWagons(track.p), half = HALF[track.c], lift = LIFT - (n % 4) * 0.006; // where two meet at a switch
    for (const q of line) {
      q.paved &&= !q.deck && !q.raised && q.y - H(q.x, q.z) < FLAT;
      [q.right, q.left] = [-1, 1].map((side) => edge(line, q, side, half, lift));
    }
    // Each section shares its corners with the one before, as long as both lie in the same cell.
    let bed = null, rail = null;
    line.slice(1).forEach((b, i) => {
      const a = line[i];
      const kind = a.paved || b.paved ? PAVED : 0;
      if (bed && bed.kind !== kind) bed = null;
      if (a.deck || b.deck) { viaduct(line, i, half, lift, decks, BRIDGE); bed = null; }
      else if (a.raised && b.raised) { viaduct(line, i, half, lift, raised); bed = null; }
      else bed = strip(cell(beds, a), bed, a, b, (t, q) => bedAcross(t, q, lift, kind));
      if (bed) bed.kind = kind;
      rail = strip(cell(rails, a), rail, a, b, (t, q) => railsAcross(t, q, lift, yard));
    });
    if (n % 20 === 19) await pause();
  }
  /** The faces from section a to b in t. across(t, q) adds the corners at q and says which of them follow each other. Returns what the next one goes on from. */
  function strip(t, before, a, b, across) {
    const from = before?.t === t ? before.at : t.position.length / 3;
    if (before?.t !== t) across(t, a);
    const at = t.position.length / 3;
    for (const k of across(t, b)) t.index.push(from + k, from + k + 1, at + k, from + k + 1, at + k + 1, at + k);
    return { t, at };
  }
  /** One side of the bed at q: how far it stays level, `u`, and its height there, `y`; and its foot, `out` metres from the middle: where the next track is near, the ballast goes on to that. */
  function edge(line, q, side, half, lift) {
    const next = q.deck ? Infinity : trackBeside(all, line, q, side, 0.05, FIELD[line.c]), joined = next < Infinity && Math.abs(H(...across(q, side * next / 2)) - q.y) < BANK;
    const u = joined ? Math.max(INNER + 0.1, next / 2 - LAP) : half, y = (q.deck ? q.y : Math.max(q.y, H(...across(q, side * u)))) + lift;
    const out = joined ? u + 3 * LAP : u + Math.min(WIDEST, Math.max(0.5, (y - H(...across(q, side * (u + 0.5)))) * SLOPE));
    return { side, joined, u, y, out };
  }
  function bedAcross(t, q, lift, kind) {
    const put = (u, y, edge, lean) => {
      const [x, z] = across(q, u);
      t.position.push(x, y, z);
      t.normal.push(q.nx * lean, 0.94, q.nz * lean);
      t.bed.push(u, q.d, kind, edge);
    };
    const { left, right } = q, up = kind ? ONTO : 0, inner = (u) => (q.deck ? q.y : Math.max(q.y, H(...across(q, u)))) + lift + up;
    const foot = ({ side, joined, y, out }) => (joined ? y - LAP : H(...across(q, side * out)) - FOOT); // between two tracks not down to the ground: their edges meet in a flat hollow
    put(-right.out, foot(right), right.joined ? 1 : 0, right.joined ? 0 : -0.35);
    put(-right.u, right.y + up, 1, 0);
    put(-INNER, inner(-INNER), 1, 0);
    put(INNER, inner(INNER), 1, 0);
    put(left.u, left.y + up, 1, 0);
    put(left.out, foot(left), left.joined ? 1 : 0, left.joined ? 0 : 0.35);
    return [0, 1, 2, 3, 4];
  }
  function railsAcross(t, q, lift, siding) {
    const strips = [];
    railStrips((off, w, up, colour) => {
      strips.push(2 * strips.length);
      const [mx, mz] = across(q, off), y = (q.deck ? q.y : Math.max(q.y, H(mx, mz))) + lift + 0.05 + up;
      for (const u of [off - w, off + w]) {
        const [x, z] = across(q, u);
        t.position.push(x, y, z);
        t.normal.push(0, 1, 0);
        t.color.push(...iron[colour]);
      }
    }, siding);
    return strips;
  }
  /** A track that is still above the ground, coming from a bridge: ballast as far as half way to the next one, and a concrete wall where there is none.
   *  A bridge (`deep`: metres down to its underside) is the same, open below. beside: the grid of the tracks that share it. */
  function viaduct(line, i, half, lift, beside, deep) {
    const grey = colours[deep ? 1 : 0], [a, b] = [line[i], line[i + 1]], t = cell(beds, a), v = t.position.length / 3, top = (q) => q.y + lift;
    const reach = [a, b].map((q) => [-1, 1].map((side) => { const next = trackBeside(beside, line, q, side, 1, YARD); return { side, wall: next === Infinity, u: side * (next === Infinity ? half + 0.4 : next / 2 + 0.2) }; }));
    [a, b].forEach((q, k) => { for (const { u } of reach[k]) {
      const [x, z] = across(q, u);
      t.position.push(x, top(q), z);
      t.normal.push(0, 1, 0);
      t.bed.push(u, q.d, 0, 1);
    } });
    t.index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    const quad = (corners, normal, colour) => {
      const w = cell(walls, a), k = w.position.length / 3;
      for (const at of corners) { w.position.push(...at); w.normal.push(...normal); w.color.push(...colour); }
      w.index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    };
    const face = (p, q, yp, yq, down) => { // from p to q, `down` metres deep, or to the ground
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      quad([[p, yp], [q, yq]].flatMap(([[x, z], y]) => [[x, y, z], [x, down ? y - down : H(x, z) - FOOT, z]]), [(q[1] - p[1]) / l, 0, -(q[0] - p[0]) / l], grey);
    };
    const crest = (q) => top(q) + 0.1, pale = grey.map((g) => g * 1.25);
    for (const k of [0, 1]) if (reach[0][k].wall) {
      const { side, u } = reach[0][k], o = reach[1][k].wall ? reach[1][k].u : u, [p, q] = [across(a, u), across(b, o)], [c, d] = [across(a, u + side * COPING), across(b, o + side * COPING)];
      const outwards = (p, q, down) => (side > 0 ? face(q, p, crest(b), crest(a), down) : face(p, q, crest(a), crest(b), down)); // where its normal points
      outwards(p, q, deep);
      quad((side > 0 ? [[p, a], [q, b], [c, a], [d, b]] : [[c, a], [d, b], [p, a], [q, b]]).map(([[x, z], at]) => [x, crest(at), z]), [0, 1, 0], pale);
      outwards(c, d, 0.35);
    }
    const end = i === 0 ? 0 : i === line.length - 2 ? 1 : -1; // seen between the decks that end here
    if (end >= 0) { const at = [a, b][end], [l, r] = reach[end]; face(across(at, l.u), across(at, r.u), top(at) - 0.1, top(at) - 0.1); }
    if (!deep) return;
    quad([a, b].flatMap((q, k) => reach[k].map(({ u }) => { const [x, z] = across(q, u); return [x, top(q) + 0.1 - deep, z]; })), [0, -1, 0], grey);
    [a, b].forEach((q, k) => { if (!q.deck) face(...(k ? [0, 1] : [1, 0]).map((s) => across(q, reach[k][s].u)), top(q) - 0.1, top(q) - 0.1); }); // the wall of the bank
    if (Math.floor(a.d / PILLARS) === Math.floor(b.d / PILLARS) || !b.deck || b.y - H(b.x, b.z) < CLEARS) return;
    const [along, wide] = PILLAR, dx = b.nz * along, dz = -b.nx * along, corner = (e, u) => { const [x, z] = across(b, u * wide); return [x + dx * e, z + dz * e]; };
    const feet = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((c) => corner(...c)), y = top(b) + 0.1 - deep;
    if (feet.some(([x, z]) => { const s = ctx.nearestRoad(x, z, 9); return s && s.dist < s.seg.width / 2 + 0.5 || ctx.blockedAt(x, z); })) return; // not in the street
    feet.forEach((p, k) => face(p, feet[(k + 1) % 4], y, y));
    ctx.addCollider(Float64Array.from(feet.flat()), 'pillar');
  }
  const make = (cells, material, name) => {
    for (const { index, ...rest } of cells.values()) {
      const g = new THREE.BufferGeometry();
      for (const [k, a] of Object.entries(rest)) if (a.length) g.setAttribute(k, new THREE.Float32BufferAttribute(a, k === 'bed' ? 4 : 3));
      g.setIndex(index);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, material);
      m.name = `beyond-rails-${name}`;
      m.matrixAutoUpdate = false;
      m.receiveShadow = true;
      if (name === 'rails') m.userData.maxDist = SEEN;
      group.add(m);
    }
  };
  make(beds, bedMaterial(ctx, ctx.materials.use(BED_PHOTOS)), 'beds');
  make(walls, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'walls');
  make(rails, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'rails');
  group.add(yardWagons(ctx, lines, H, LIFT + 0.08));
  return group;
}

/** Points along a track, at most STEP apart: place, sideways direction, metres along it, and whether it is on a bridge there. */
export function sections({ p, br = [] }) {
  const xz = flatToXZArray(p), out = [], last = xz.length / 2 - 1;
  const deck = (i) => br.some(([a, b]) => i > a && i < b);
  let d = 0;
  for (let i = 0; i < last; i++) {
    const x = xz[2 * i], z = xz[2 * i + 1], dx = xz[2 * i + 2] - x, dz = xz[2 * i + 3] - z, l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / STEP));
    for (let k = 0; k < n; k++) out.push({ x: x + dx * k / n, z: z + dz * k / n, d: d + l * k / n, deck: deck(i + k / n) });
    d += l;
  }
  out.push({ x: xz[2 * last], z: xz[2 * last + 1], d, deck: deck(last) });
  out.forEach((q, i) => {
    const a = out[Math.max(i - 1, 0)], b = out[Math.min(i + 1, out.length - 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    q.nx = -(b.z - a.z) / l; q.nz = (b.x - a.x) / l;
  });
  return out;
}

/** (x, z) => how high the deck is at the end of a railway or tram bridge there, or undefined. */
function bridgeEnds(bridges) {
  const ends = [...(bridges?.railways ?? []), ...(bridges?.list ?? []).filter((b) => b.cls === 'tram').map((b) => b.pts)].flatMap((pts) => [pts[0], pts.at(-1)]);
  return (x, z) => ends.find((p) => Math.hypot(p.x - x, p.z - z) < 0.5)?.y;
}

/** Gives every section its height: that of the ground, evened out along the track but not at its ends; a bridge goes straight from one bank to the other.
 *  Where a bridge ends in the air at the edge of the map (`ends`), the track goes down gently from that height until it meets the ground. */
export function level(line, H, ends, even = EVEN.standard_gauge) {
  const bare = line.map((q) => H(q.x, q.z)), ground = bare.slice(); // the land, and the bed on it
  for (const way of [1, -1]) {
    const start = way > 0 ? 0 : line.length - 1, y = ends?.(line[start].x, line[start].z) - DECK;
    const height = (i) => y - Math.abs(line[i].d - line[start].d) * FALL;
    if (y > ground[start] + RAISED) for (let i = start; line[i] && ground[i] < height(i); i += way) { ground[i] = height(i); line[i].raised = true; }
  }
  // Up to the asphalt of a street that crosses, level with it for as long as the height is evened out there, and by and by down to the land again.
  for (const [i, { street, d }] of line.entries()) if (street !== undefined) for (const way of [1, -1]) for (let k = i; line[k]; k += way) {
    const far = Math.abs(line[k].d - d) - LEVEL, up = street - bare[i] - far * CROSSING.ramp;
    if (up <= 0) break;
    ground[k] = Math.max(ground[k], far > 0 ? bare[k] + up : street);
  }
  for (let i = 0; i < line.length; i++) if (line[i].deck) {
    let j = i;
    while (line[j]?.deck) j++;
    // From the top of one bank to that of the other: the map has a bridge begin where the slope of the bank does, or a little below.
    const top = (at, way) => { let best = at; for (let k = at; line[k] && !line[k].deck && Math.abs(line[k].d - line[at].d) <= BANKS; k += way) if (ground[k] > ground[best] + 0.05) best = k; return best; };
    const a = i ? top(i - 1, -1) : 0, b = j < line.length ? top(j, 1) : line.length - 1, long = line[b].d - line[a].d || 1, lowest = Math.min(...bare.slice(i, j));
    const rise = line[i].d === line[0].d || j === line.length ? 0 : Math.max(0, Math.min(ARCH * long, lowest + HEADROOM - (ground[a] + ground[b]) / 2)); // so much higher in the middle, for what goes below
    if (rise + (ground[a] + ground[b]) / 2 - lowest > CLEARS) for (let k = a + 1; k < b; k++) {
      const t = (line[k].d - line[a].d) / long;
      const y = ground[a] + (ground[b] - ground[a]) * t + 4 * rise * t * (1 - t);
      if (y - bare[k] > CLEARS) line[k].deck = true; // so high above the slope of its bank it is a bridge there too
      ground[k] = y;
      line[k].bank = true;
    } else for (let k = i; k < j; k++) line[k].deck = false; // a crossing
    i = Math.max(j, b);
  }
  const free = line.map((q) => (q.paved && !q.deck ? LEVEL : even)); // in asphalt the track lies as the ground does, and only little by little evened out further away from there
  for (let i = 1; i < line.length; i++) free[i] = Math.min(free[i], free[i - 1] + line[i].d - line[i - 1].d);
  for (let i = line.length - 2; i >= 0; i--) free[i] = Math.min(free[i], free[i + 1] + line[i + 1].d - line[i].d);
  line.forEach((q, i) => {
    const r = Math.min(free[i], q.d - line[0].d, line.at(-1).d - q.d) + 0.01;
    let from = i, to = i, sum = 0;
    while (from > 0 && q.d - line[from - 1].d <= r) from--;
    while (to < line.length - 1 && line[to + 1].d - q.d <= r) to++;
    for (let k = from; k <= to; k++) sum += ground[k];
    q.y = sum / (to - from + 1);
  });
  if (even !== EVEN.tram) return;
  // Where the land stands out of a tram track all the same, the track goes over it in a long curve, not up and down with each bump.
  const over = line.map((q, i) => (q.deck ? 0 : Math.max(0, bare[i] - q.y))), up = over.slice();
  for (const [i, h] of over.entries()) if (h > (line[i].paved ? BUMP.paved : BUMP.bed)) for (const way of [1, -1]) for (let k = i + way; line[k] && !line[k].deck; k += way) {
    const y = h - Math.max(0, Math.abs(line[k].d - line[i].d) - BUMP.top) * BUMP.ramp;
    if (y <= 0) break;
    up[k] = Math.max(up[k], y);
  }
  line.forEach((q, i) => { q.y += up[i]; });
}
