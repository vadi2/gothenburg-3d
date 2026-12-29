// The railways and tramways beyond the edge of the map (T24): they go on over the hills of outskirts.js instead of ending in the grass at the line.
// pipeline/beyond_rails.py says where. One bed of ballast per track, in the look of track-beds.js, and rails on it as far as one can tell them apart.
import { Grid } from '../core/spatial.js';
import { distSqToSegment, flatToXZArray } from '../core/geo.js';
import { railStrips, RAIL_COLOURS } from '../core/rail-look.js';
import { addTrack, trackBeside, YARD } from '../core/side-tracks.js';
import { bedMaterial, BED_PHOTOS } from './track-beds.js';
import { holdsWagons, yardWagons } from './trams/yard-wagons.js';

const STEP = 12, FINE = 4; // m between two cross-sections, and where there are rails: humps of the ground must not come through between two
const HALF = { tram: 1.5, standard_gauge: 2.25 }; // m; tracks of a railway lie 4.5 m apart, so that the beds of two touch
const SHOULDER = 0.35, LIFT = 0.19, FOOT = 0.4; // m of sloping edge; its top above the ground, as in track-beds.js; how far its foot reaches into the ground
const EVEN = 60;           // m before and after over which the height is evened out: the model of the land out there is rough
export const RAILS = 500;  // m beyond the map up to which there are rails, and sections FINE apart
const SEEN = 350;          // m from the camera up to which the rails are drawn
const CELL = 1500;         // m, what is hidden or shown as a whole
const RAISED = 0.3;        // m above the ground at the edge of the map: a track that comes off a bridge so high goes down from there only by FALL until it meets the ground
const FALL = 0.015;        // m per m, about as steep as a railway may be
const DECK = 0.12;         // m that the rails lie lower on a bridge than here
const CONCRETE = '#85868a', COPING = 0.25; // the wall beside such a track; m it stands out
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
    ctx.later('beyond-rails', async ({ add, pause, until }) => {
      const { tracks } = await ctx.load('beyond-rails'), { extent_m: [west, south, east, north] } = await ctx.load('meta');
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
      await add(await draw(ctx, tracks, out, pause));
      ctx.stats.beyondRails = tracks.length;
    }, { standard: true });
  },
};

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

async function draw(ctx, tracks, out, pause) {
  const { THREE } = ctx, group = new THREE.Group(), beds = new Map(), rails = new Map(), iron = Object.fromEntries(Object.entries(RAIL_COLOURS).map(([k, v]) => [k, new THREE.Color(v).toArray()]));
  group.name = 'beyond-rails';
  const cell = (cells, { x, z }) => {
    const key = `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`;
    if (!cells.has(key)) cells.set(key, { position: [], normal: [], bed: [], color: [], index: [] });
    return cells.get(key);
  };
  const across = (q, u) => [q.x + q.nx * u, q.z + q.nz * u];
  const H = ctx.terrain.drawnAt, ends = bridgeEnds(ctx.bridges), raised = new Grid(20), walls = new Map(), grey = new THREE.Color(CONCRETE).toArray();
  const trams = new Grid(20), base = (q) => (q.deck ? q.y : Math.max(q.y, H(q.x, q.z)));
  const lines = tracks.map((track) => {
    const line = sections(track, holdsWagons(track.p) ? () => 0 : out);
    level(line, H, ends);
    if (track.c === 'tram') for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      if (out(a.x, a.z) < RAILS + STEP) trams.insert([a, b], Math.min(a.x, b.x) - BESIDE, Math.min(a.z, b.z) - BESIDE, Math.max(a.x, b.x) + BESIDE, Math.max(a.z, b.z) + BESIDE);
    }
    for (let i = 1; i < line.length; i++) if (line[i - 1].raised && line[i].raised) {
      const [a, b] = [line[i - 1], line[i]], dx = (b.x - a.x) / 2, dz = (b.z - a.z) / 2; // half a section longer: the ends of two tracks are not quite level with each other
      addTrack(raised, line, [a.x - dx, a.z - dz, b.x + dx, b.z + dz]);
    }
    return line;
  });
  /** How high the ground counts for a tram on the track nearest to x, z, where it has rails: evened out as the track is. Undefined where there is none. */
  ctx.farRailAt = (x, z) => {
    let best = BESIDE * BESIDE, y;
    for (const [a, b] of trams.at(x, z)) {
      const d = distSqToSegment(x, z, a.x, a.z, b.x, b.z);
      if (d >= best) continue;
      const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      best = d; y = base(a) + (base(b) - base(a)) * t;
    }
    return y;
  };
  for (const [n, track] of tracks.entries()) {
    const line = lines[n], yard = holdsWagons(track.p), half = HALF[track.c], lift = LIFT - (n % 4) * 0.006; // where two meet at a switch
    line.slice(1).forEach((b, i) => {
      const a = line[i], t = cell(beds, a), v = t.position.length / 3, onDeck = a.raised && b.raised;
      if (onDeck) viaduct(line, i, half, lift);
      else for (const q of [a, b]) for (const u of [-half, SHOULDER - half, half - SHOULDER, half]) {
        const [x, z] = across(q, u), foot = Math.abs(u) === half, side = Math.sign(u) * (foot ? 0.35 : 0);
        t.position.push(x, foot ? (q.deck ? q.y : Math.min(q.y, H(x, z))) - FOOT : q.deck ? q.y + lift : Math.max(q.y, H(x, z)) + lift, z);
        t.normal.push(q.nx * side, 0.94, q.nz * side);
        t.bed.push(u, q.d, 0, foot ? 0 : SHOULDER);
      }
      if (!onDeck) for (let k = 0; k < 3; k++) t.index.push(v + k, v + k + 1, v + k + 4, v + k + 1, v + k + 5, v + k + 4);
      if (out(a.x, a.z) > RAILS && !yard) return;
      const r = cell(rails, a);
      railStrips((off, w, up, colour) => {
        const v = r.position.length / 3;
        for (const q of [a, b]) for (const u of [off - w, off + w]) {
          const [x, z] = across(q, u), [mx, mz] = across(q, off);
          r.position.push(x, (q.deck ? q.y : Math.max(q.y, H(mx, mz))) + lift + 0.05 + up, z);
          r.normal.push(0, 1, 0);
          r.color.push(...iron[colour]);
        }
        r.index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }, yard);
    });
    if (n % 20 === 19) await pause();
  }
  /** A track that is still above the ground, coming from a bridge: ballast as far as half way to the next one, and a concrete wall where there is none. */
  function viaduct(line, i, half, lift) {
    const [a, b] = [line[i], line[i + 1]], t = cell(beds, a), v = t.position.length / 3, top = (q) => q.y + lift;
    const reach = [a, b].map((q) => [-1, 1].map((side) => { const next = trackBeside(raised, line, q, side, 1, YARD); return { side, wall: next === Infinity, u: side * (next === Infinity ? half + 0.4 : next / 2 + 0.2) }; }));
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
      outwards(p, q);
      quad((side > 0 ? [[p, a], [q, b], [c, a], [d, b]] : [[c, a], [d, b], [p, a], [q, b]]).map(([[x, z], at]) => [x, crest(at), z]), [0, 1, 0], pale);
      outwards(c, d, 0.35);
    }
    const end = i === 0 ? 0 : i === line.length - 2 ? 1 : -1; // seen between the decks that end here
    if (end >= 0) { const at = [a, b][end], [l, r] = reach[end]; face(across(at, l.u), across(at, r.u), top(at) - 0.1, top(at) - 0.1); }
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

/** Points along a track, at most STEP (or FINE) apart: place, sideways direction, metres along it, and whether it is on a bridge there. */
export function sections({ p, br = [] }, beyond) {
  const xz = flatToXZArray(p), out = [], last = xz.length / 2 - 1;
  const deck = (i) => br.some(([a, b]) => i > a && i < b);
  let d = 0;
  for (let i = 0; i < last; i++) {
    const x = xz[2 * i], z = xz[2 * i + 1], dx = xz[2 * i + 2] - x, dz = xz[2 * i + 3] - z, l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / (beyond(x, z) > RAILS ? STEP : FINE)));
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
export function level(line, H, ends) {
  const ground = line.map((q) => H(q.x, q.z));
  for (const way of [1, -1]) {
    const start = way > 0 ? 0 : line.length - 1, y = ends?.(line[start].x, line[start].z) - DECK;
    const height = (i) => y - Math.abs(line[i].d - line[start].d) * FALL;
    if (y > ground[start] + RAISED) for (let i = start; line[i] && ground[i] < height(i); i += way) { ground[i] = height(i); line[i].raised = true; }
  }
  for (let i = 0; i < line.length; i++) if (line[i].deck) {
    let j = i;
    while (line[j]?.deck) j++;
    const a = Math.max(i - 1, 0), b = Math.min(j, line.length - 1);
    for (let k = i; k < j; k++) ground[k] = ground[a] + (ground[b] - ground[a]) * (line[k].d - line[a].d) / (line[b].d - line[a].d || 1);
    i = j;
  }
  line.forEach((q, i) => {
    const r = Math.min(EVEN, q.d - line[0].d, line.at(-1).d - q.d) + 0.01;
    let from = i, to = i, sum = 0;
    while (from > 0 && q.d - line[from - 1].d <= r) from--;
    while (to < line.length - 1 && line[to + 1].d - q.d <= r) to++;
    for (let k = from; k <= to; k++) sum += ground[k];
    q.y = sum / (to - from + 1);
  });
}
