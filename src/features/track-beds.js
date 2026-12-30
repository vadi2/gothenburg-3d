// What tram and train tracks lie in where they leave the carriageway (T11): grass, setts, asphalt or ballast with sleepers.
// In a street the asphalt is the track bed, so nothing is drawn there. Built a few ms at a time behind the loading screen.
import { flatToXZArray, distSqToSegment, pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { Strips } from '../core/strips.js';
import { roadWidth } from '../core/road-width.js';
import { addTrack, trackBeside, YARD } from '../core/side-tracks.js';
import { STREET_TRACKS, STREET_LAWNS } from './trams/street-tracks.js';

const STEP = 3;         // m between the places where the surroundings are looked at
const TOP = 0.19;       // m above the ground; the rails (roads.js, terrain-drape.js) lie at 0.24
const SHOULDER = 0.35;  // m of sloping edge
const BEND = 0.03;      // m the ground may bend away before a bed needs another cross-section
const TILE = 200, FAR_TILE = 1000;
const FAR = 500;        // m from the camera: from here on a bed is one flat strip, without its sloping edges, in the same colours
const EDGE = 0.1;         // m that paving stays narrower than the ballast on a side without another track
const EASE = 0.9;         // m over which paving comes up to the rails, too gently to be seen: the street, square or yard beside it goes on without a step
const WHOLE = 1;           // "how far to the ragged edge" for what has none
const COLUMN = 2.5;        // m across, at most, of one flat piece of that field: the ground is not level between the tracks
const BANK = 1, STEEP = 0.3; // m that the ground between them and the other track may lie higher or lower than a track, and its slope: more is a bank, with grass on it
const ABOVE = 2;           // m above the ground: a track on a bridge lower than that, or in a cutting, keeps the ballast of others away
const BESIDE = [2.8, 5.2]; // m between the middles of two tracks that lie in one surface
const FAINT = 3.46;        // how red it is elsewhere, from ASPHALT to RED: hardly redder than the street in the city's aerial photo
const OUT = 2.15, KERBSTONE = 0.2; // m from the middle of a track to the kerb of such a strip, and how wide that is
const SCRAP = 10;         // m of ballast or grass that a tram track must have at least
const LAP = 0.05;         // m the paving of one goes on below that of the other
const NONE = -1, BALLAST = 0, GRASS = 1, SETTS = 2, ASPHALT = 3, RED = 4, STEEL = 5, PLAIN = 6, STONE = 7, STRIP = 8; // RED: red-brown asphalt, as on the viaduct at Marklandsgatan; PLAIN: a rail without a groove; STONE: a kerb; STRIP: grass between two kerbs in a street, one lawn round both tracks
const ON_DECK = 0.07, KERB = 0.3, IN_ASPHALT = 0.085, HEAD = 0.14; // m that a bridge's ballast lies above its deck, below the top of the rails; m of its edge that stays bare; the asphalt of a tram viaduct, and the shining top of tram rails (bridges.js lays them at 0.13)
const SLOPE = 0.2, DEEP = 0.3; // m a slope at the edge of the ballast on a bridge reaches out, and down
const LAWN = new Set(['grass', 'park', 'garden', 'recreation_ground', 'village_green', 'meadow', 'green', 'flowerbed']);
const SQUARE = new Set(['pedestrian', 'plaza']);
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']);
// What the city's aerial photo of 2025 (CC0) shows between the platforms of the stops on their own ground (docs/reference/trams-and-tracks.md,
// "Stops and own ground"): x, z of the paved ones; the others lie in ballast or grass like the track around them.
const PAVED = [
  [-3218, 2029], [-3387, 2714], [-2858, 2345], [-1957, 909], [-1858, 3646], [-2343, 3863], [2204, 3245], [-1817, 1448], [-1435, 876], [-1859, 876],
  [-815, 787], [-222, 847], [-432, 1494], [-573, 1685], [-157, 2441], [374, 1912], [367, -50], [1927, 956], [-1836, -1489], [2290, -2331],
  [1402, -354], [2322, -1517], [1483, -685], [2266, -1011], [2812, -1102], [3162, -1223], [3374, -399],
];
const SAME_STOP = 45; // m between the two sides of one stop
// Grass tracks in the same photo that the map has no grass for: x, z, radius.
const GREEN = [[1147, 820, 30], [1149, 857, 8], [1153, 888, 4], [3412, -1203, 40], [3452, -1176, 57], [-908, -1497, 24], [-864, -1494, 24]];
// Tram viaducts that lie in asphalt in the same photo: Marklandsgatan, Axel Dahlströms torg, by the Central Station, over the motorway at Ullevi, and the
// path across the tracks at Vågmästareplatsen. x, z, radius; cutAtEdge() needs an end of a deck's piece inside.
// All the others carry ballast and sleepers, also at the stops up there.
const STREETLIKE = [[-1925, 3650, 78], [-2326, 3882, 32], [165, -420, 140], [234, -285, 20], [1605, -757, 120], [-1315, -1487, 3]];
// And the only tram bridges over water with ballast: over Säveån and beside the motorway on Hisingen. On the others the tracks lie in a street.
const LOOSE_OVER_WATER = [[2224, -2142, 90], [-768, -1218, 30]];
export const BED_PHOTOS = ['ballast', 'setts', 'asphalt-worn', 'lawn', 'soil', 'concrete']; // the shader below knows them by their places
// Tram depots whose asphalt is red-brown in the same photo: Majorna's. x, z, radius.
const RED_YARDS = [[-3168, 2196, 60]];
const HALF = { tram: 1.5, standard_gauge: 2.1, unknown: 1.9, narrow_gauge: 1 };

export default {
  name: 'track-beds',
  order: 45,
  init(ctx) {
    let work = null, done = false;
    ctx.trackBedsComing = true; // until they lie, or it is certain that they won't: shops.js sets no tables on them
    const photo = ctx.materials.use(BED_PHOTOS);
    ctx.onUpdate(() => {
      if (done) return;
      try {
        let step;
        ctx.spare(() => { step = (work ??= build(ctx, photo)).next(); return step.done || step.value; }); // true: it waits for data
        done = step?.done ?? false;
        if (done) { work = null; ctx.trackBedsComing = false; }
      } catch (err) {
        done = true; ctx.trackBedsComing = false;
        console.error('[feature track-beds]', err);
        window.__game?.errors.push(`track-beds: ${err.message}`);
      }
    });
  },
};

function* build(ctx, photo) {
  const { THREE } = ctx;
  let data = null, lost = null;
  Promise.all([ctx.load('roads'), ctx.load('landuse')]).then((d) => { data = d; }, (err) => { lost = err; });
  while (!data) { if (lost) throw lost; yield true; }
  const [{ segments }, { landuse }] = data;
  const H = ctx.groundAt ?? ctx.heightAt;
  const areas = new Grid(60);
  for (const a of landuse) {
    const kind = LAWN.has(a.c) ? GRASS : SQUARE.has(a.c) ? RED : NONE;
    if (kind === NONE) continue;
    const ring = flatToXZArray(a.r[0]), b = ringBounds(ring);
    areas.insert({ kind, ring, holes: a.r.slice(1).map(flatToXZArray) }, b.minx, b.minz, b.maxx, b.maxz);
    yield;
  }
  const roads = new Grid(20), places = tramPlaces(ctx);
  for (const s of segments) {
    if (s.t !== 'road' || s.tu || s.br) continue; // a bridge passes above the track
    const p = flatToXZArray(s.p), walk = WALK.has(s.c), r = (walk ? 2.6 : roadWidth(s) / 2 + 0.6);
    for (let i = 0; i < p.length - 2; i += 2) {
      roads.insert({ walk, r, p, i }, Math.min(p[i], p[i + 2]) - r, Math.min(p[i + 1], p[i + 3]) - r, Math.max(p[i], p[i + 2]) + r, Math.max(p[i + 1], p[i + 3]) + r);
    }
    yield;
  }

  // Two tracks side by side share their paving (the city's standard drawings 3543 and 3582): each bed reaches half way to the next track.
  const lines = new Grid(20);
  for (const s of segments) {
    if (s.t !== 'rail' || s.tu) continue;
    for (const p of ctx.bridges?.owns(s) ? ctx.bridges.onGround(s) : [flatToXZArray(s.p)]) addTrack(lines, s, p);
    yield;
  }
  const beside = (own, q, side, from, to) => trackBeside(lines, own, q, side, from, to);
  const decks = new Grid(20); // the pieces of railway on low bridges and in cuttings
  for (const pts of ctx.bridges?.railways ?? []) for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], half = a.piece && Math.max(a.piece.l, a.piece.r);
    if (half && Math.min(a.y, b.y) < H(a.x, a.z) + ABOVE) decks.insert({ a, b, half }, Math.min(a.x, b.x) - half, Math.min(a.z, b.z) - half, Math.max(a.x, b.x) + half, Math.max(a.z, b.z) + half);
  }
  const onDeck = (x, z) => decks.at(x, z).some(({ a, b, half }) => {
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), t = ((x - a.x) * dx + (z - a.z) * dz) / l;
    return t > 0.1 && t < l - 0.1 && Math.abs((x - a.x) * dz - (z - a.z) * dx) < half * l; // not where the track itself comes off its bridge
  });
  /** How far from the middle the paving at q stays level on one side: past the rails, or half way to the next track. */
  const level = (own, q, side) => { const next = beside(own, q, side, ...BESIDE); return next === Infinity ? HALF.tram - EDGE : next / 2 + LAP; };

  const inStrip = (x, z) => STREET_LAWNS.some(([a, b, r]) => Math.abs(a - x) < r && Math.hypot(a - x, b - z) < r);
  const kindAt = ({ x, z, nx, nz }, tram) => {
    const strip = tram && inStrip(x, z);
    let kind = strip ? STRIP : BALLAST;
    for (const { walk, r, p, i } of roads.at(x, z)) {
      if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) > r * r) continue;
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], along = Math.abs(dx * nx + dz * nz) < 0.4 * Math.hypot(dx, dz);
      if (!walk && !(strip && along)) return NONE;
      if (along) continue; // runs beside the track, not across
      kind = tram ? ASPHALT : SETTS;
    }
    if (!tram) return kind;
    for (const s of places.at(x, z)) if ((s.x - x) ** 2 + (s.z - z) ** 2 < s.r ** 2) { if (s.kind === NONE) return NONE; kind = kind === STRIP ? s.kind : Math.max(kind, s.kind); }
    for (const a of areas.at(x, z)) {
      if (a.kind > kind && pointInRing(x, z, a.ring) && !a.holes.some((h) => pointInRing(x, z, h))) kind = a.kind;
    }
    return kind;
  };

  const tiles = { near: new Map(), far: new Map() }, metres = [0, 0, 0, 0, 0], laid = new Strips(), loose = new Strips();
  let track = 0;
  for (const s of segments) {
    if (s.t !== 'rail' || s.tu) continue;
    const deck = ctx.bridges?.owns(s);
    if (s.br && !deck && s.c === 'tram') continue; // a railway bridge with nothing below it lies on the ground
    const lift = TOP - (track++ % 4) * 0.006; // neighbours overlap at switches
    for (const line of deck ? ctx.bridges.onGround(s) : [flatToXZArray(s.p)]) yield* lay(s, line, lift);
  }
  // Railway bridges carry their ballast with them, from edge to edge.
  for (const pts of ctx.bridges?.railways ?? []) {
    const lift = ON_DECK - (track++ % 4) * 0.006;
    for (let i = 0; i < pts.length - 1; i++) {
      const q = pts[i].piece;
      if (!q) continue; // on the ground
      deckQuad(tiles, pts[i], pts[i + 1], q.l - (q.gapL === null ? KERB : 0), -q.r + (q.gapR === null ? KERB : 0), lift);
      slopes(tiles, pts, i, lift);
      metres[BALLAST] += pts[i + 1].s - pts[i].s;
    }
    yield;
  }
  // Tram viaducts too, except where the rails are cut into worn asphalt, red-brown at the stops (docs/reference/trams-and-tracks.md, Marklandsgatan).
  for (const { cls, land, layer, pts, rails } of ctx.bridges?.list ?? []) if (cls === 'tram' && land) { layDeck(pts, rails, layer); yield; }
  for (const { layer, pts, rails } of ctx.bridges?.trams ?? []) {
    if (looseOverWater(pts)) layDeck(pts, rails, layer);
    else deckRails(rails); // the street's asphalt is there already
    yield;
  }

  /** layer: 0 to 3, the same for all decks of one track and another one for tracks that overlap it (plan.js). On different levels a slit would show the pale concrete at each joint. */
  function layDeck(whole, rails, layer) {
    const pts = cutAtEdge(whole), step = layer * 0.006, kinds = pts.map(deckKind);
    for (let i = 0; i < pts.length - 1; i++) {
      const q = pts[i].piece;
      if (!q) continue;
      const ballast = kinds[i] === BALLAST, l = q.l - (q.gapL === null ? KERB : 0), r = -q.r + (q.gapR === null ? KERB : 0);
      // One piece is ballast or paved as a whole: the numbers between the two mean grass and setts.
      if (ballast) { deckQuad(tiles, pts[i], pts[i + 1], l, r, ON_DECK - step); slopes(tiles, pts, i, ON_DECK - step); }
      else deckQuad(tiles, pts[i], pts[i + 1], l, r, IN_ASPHALT - step, kinds[i], kinds[i + 1] === BALLAST ? kinds[i] : kinds[i + 1]);
      metres[ballast ? BALLAST : ASPHALT] += pts[i + 1].s - pts[i].s;
    }
    deckRails(rails, (q) => (deckKind(q) === BALLAST ? PLAIN : STEEL));
  }

  /** Does a tram bridge over water carry ballast? */
  function looseOverWater(pts) { return LOOSE_OVER_WATER.some(([x, z, r]) => pts.some((q) => Math.hypot(q.x - x, q.z - z) < r)); }

  /** What a tram viaduct is made of at a place. */
  function deckKind({ x, z }) {
    const street = STREETLIKE.findIndex(([a, b, r]) => Math.hypot(a - x, b - z) < r);
    if (street < 0) return BALLAST;
    if (!places.at(x, z).some((s) => s.kind === RED && Math.hypot(s.x - x, s.z - z) < s.r)) return ASPHALT;
    return street === 0 ? RED : FAINT; // the first is Marklandsgatan
  }

  /** The sections of a viaduct, with one more wherever ballast meets asphalt: on both tracks at the same place, however long their pieces are. */
  function cutAtEdge(pts) {
    const out = [];
    pts.forEach((b, i) => {
      const a = pts[i - 1], ballast = a?.piece && deckKind(a) === BALLAST;
      if (a?.piece && ballast !== (deckKind(b) === BALLAST)) {
        const at = (t, keys) => Object.fromEntries(keys.map((k) => [k, a[k] + (b[k] - a[k]) * t]));
        let from = 0, to = 1;
        for (let k = 0; k < 10; k++) { const t = (from + to) / 2; if ((deckKind(at(t, ['x', 'z'])) === BALLAST) === ballast) from = t; else to = t; }
        out.push({ ...a, ...at(to, ['x', 'y', 'z', 's', 'nx', 'nz']) });
      }
      out.push(b);
    });
    return out;
  }

  function deckRails(rails, kindOf = () => STEEL) {
    for (let i = 0; i < rails.length - 1; i++) if (rails[i].piece) for (const o of [-1, 1]) deckRail(tiles, rails[i], rails[i + 1], o, kindOf(rails[i]));
  }

  /** The sections of a track, with one more where a strip of grass begins or ends: on both tracks at the same place. */
  function cutAtStrips(pts) {
    return pts.flatMap((b, i) => {
      const a = pts[i - 1], from = a && inStrip(a.x, a.z);
      if (!a || from === inStrip(b.x, b.z)) return [b];
      const at = (t) => Object.fromEntries(Object.keys(b).map((k) => [k, a[k] + (b[k] - a[k]) * t]));
      let low = 0, high = 1;
      for (let k = 0; k < 10; k++) { const t = (low + high) / 2, q = at(t); if (inStrip(q.x, q.z) === from) low = t; else high = t; }
      return [{ ...at(high), cut: true }, b];
    });
  }

  function* lay(s, line, lift) {
    const half = HALF[s.c] ?? 1.9, pts = s.c === 'tram' ? cutAtStrips(sections(line)) : sections(line);
    const kinds = pts.map((q) => kindAt(q, s.c === 'tram'));
    // A single odd one out is noise in the map, not another surface.
    for (let i = 1; i < kinds.length - 1; i++) if (kinds[i - 1] === kinds[i + 1] && kinds[i] < SETTS) kinds[i] = kinds[i - 1];
    const paved = (k) => k >= ASPHALT && k !== STRIP;
    // Nobody lays ballast or grass for a few metres between two stretches of paving: that is paved too. So is a paved bridge, where the track comes down from one.
    const onDeck = (q) => { const d = ctx.bridges?.deckAt(q.x, q.z, H(q.x, q.z) + 0.5)?.piece.d; return d?.s?.c === 'tram' && (d.land ? deckKind(q) !== BALLAST : !looseOverWater(d.pts)); }; // a cutting has no street of its own
    if (s.c === 'tram') for (let i = 0; i < kinds.length; i++) {
      if (kinds[i] === NONE || kinds[i] >= SETTS || (i ? kinds[i - 1] !== NONE && kinds[i - 1] < SETTS : !onDeck(pts[0]))) continue;
      let j = i;
      while (j < kinds.length && kinds[j] !== NONE && kinds[j] < SETTS) j++;
      const end = pts[Math.min(j, pts.length - 1)];
      if (end.d - pts[i].d < SCRAP && (j < kinds.length || onDeck(end))) kinds.fill(ASPHALT, i, j);
    }
    // Each piece takes the kind of the section it starts in, so paving starts one section early: a path must not end in ballast.
    if (s.c === 'tram') for (let i = 0; i < kinds.length - 1; i++) if (kinds[i] !== NONE && !paved(kinds[i]) && paved(kinds[i + 1]) && !pts[i + 1].cut) kinds[i] = kinds[i + 1];
    pts.forEach((q, i) => { // a piece of paving ends in the section where the next kind begins
      if (paved(kinds[i]) || paved(kinds[i - 1])) { q.l = level(s, q, 1); q.r = level(s, q, -1); }
      if (kinds[i] === STRIP || kinds[i - 1] === STRIP) for (const [key, side] of [['grassL', 1], ['grassR', -1]]) {
        const next = beside(s, q, side, ...BESIDE);
        q[key] = next === Infinity ? OUT : next / 2 + LAP;
      }
    });
    for (let i = 0; i < pts.length - 1;) {
      let j = i + 1;
      const kind = kinds[i];
      if (kind === NONE) { i = j; continue; }
      while (j < pts.length - 1 && kinds[j] === kind && straight(pts, i, j + 1, H, paved(kind) ? ['l', 'r'] : kind === STRIP ? ['grassL', 'grassR'] : [])) j++;
      metres[kind === STRIP ? GRASS : kind] += pts[j].d - pts[i].d;
      const [a, b] = [pts[i], pts[j]];
      if (paved(kind)) pavedQuad(tiles, laid, a, b, lift, kind, H);
      else if (kind === STRIP) stripQuad(tiles, [laid, loose], a, b, lift, [kinds[i - 1] !== STRIP, kinds[j] !== STRIP], H);
      else {
        quad(tiles, a, b, half, lift, kind, H);
        const side = (q, u = -half, x = q.x + q.nx * u, z = q.z + q.nz * u) => [x, H(x, z) + lift, z], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        for (const strips of kind === SETTS ? [laid] : [laid, loose]) strips.add(side(a), side(b), -(b.z - a.z) / l, (b.x - a.x) / l, 2 * half, SHOULDER, lift, side(a, half)[1], side(b, half)[1]);
      }
      i = j;
    }
    for (const side of [1, -1]) between(s, pts, kinds, side, half - SHOULDER, lift);
    yield;
  }

  /** The ballast goes on from one track to the next, in a yard and between the two of a line: each fills its half of the space, from `from` metres beside its middle. */
  function between(s, pts, kinds, side, from, lift) {
    const reach = s.c === 'tram' ? BESIDE[1] : YARD;
    const far = pts.map((q, i) => {
      const next = kinds[i] === BALLAST ? beside(s, q, side, 0.05, reach) : Infinity;
      if (next > reach || next < 2 * from) return 0; // closer than that (a switch) the beds touch already
      const y = H(q.x, q.z), n = Math.ceil((next - 2 * from) / COLUMN);
      for (let k = 0, last = NaN; k <= n; k++) { // all the way to the other track: no stones on a road, on a bank or over a track in its cutting
        const u = side * (from + (next - 2 * from) * k / n), x = q.x + q.nx * u, z = q.z + q.nz * u, h = H(x, z);
        if (Math.abs(h - y) > BANK || Math.abs(h - last) > STEEP * COLUMN || kindAt({ ...q, x, z }) === NONE || onDeck(x, z)) return 0;
        last = h;
      }
      return next / 2 + LAP;
    });
    // One piece reaches as far as the ground is even along its middle and its outer edge as well.
    const ground = (part) => pts.map((q, i) => H(q.x + q.nx * side * far[i] * part, q.z + q.nz * side * far[i] * part)), middle = ground(0.6), edge = ground(1);
    const even = (values, i, k, off) => {
      for (let m = i + 1; m < k; m++) if (Math.abs(values[i] + (values[k] - values[i]) * (pts[m].d - pts[i].d) / (pts[k].d - pts[i].d) - values[m]) > off) return false;
      return true;
    };
    for (let i = 0; i < pts.length - 1;) {
      let j = i + 1;
      if (!far[i] || !far[j]) { i = j; continue; }
      while (j < pts.length - 1 && far[j + 1] && straight(pts, i, j + 1, H) && even(far, i, j + 1, 0.05) && even(middle, i, j + 1, 2 * BEND) && even(edge, i, j + 1, 2 * BEND)) j++;
      fill(tiles, laid, [pts[i], pts[j]], [far[i], far[j]], from, side, lift, H);
      i = j;
    }
  }

  const group = new THREE.Group();
  group.name = 'track-beds';
  let tris = 0;
  for (const [name, material] of [['near', bedMaterial(ctx, photo)], ['far', bedMaterial(ctx, photo, true)]]) for (const t of tiles[name].values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(t.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(t.nor, 3));
    g.setAttribute('bed', new THREE.Float32BufferAttribute(t.bed, 4));
    g.setIndex(t.idx);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    m.name = `track-beds-${name}`;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    if (name === 'near') m.userData.maxDist = FAR; else m.raycast = () => {}; // what looks for the ground finds the near one
    group.add(m);
    tris += t.idx.length / 3;
    yield;
  }
  for (const done of [tiles.near, tiles.far, roads.map, areas.map, lines.map, decks.map]) done.clear(); // or the two functions below would keep them
  ctx.prepare(group, true);
  ctx.scene.add(group);
  ctx.stats.trackBeds = { ballastM: Math.round(metres[BALLAST]), grassM: Math.round(metres[GRASS]), settsM: Math.round(metres[SETTS]), asphaltM: Math.round(metres[ASPHALT]), redM: Math.round(metres[RED]), triangles: tris };
  /** For wheels and feet: how far the bed at x,z lies above the ground, or 0. */
  ctx.trackBedAt = (x, z) => Math.max(0, laid.at(x, z) - H(x, z));
  /** Whether a track lies in gravel or grass at x,z: its rails stand free there, without a groove for the flanges. */
  ctx.looseBedAt = (x, z) => loose.at(x, z) > -Infinity;
  ctx.mark('trackBedsBuilt');
}

/** Points every STEP metres or less along a track, with the sideways direction (mitred, so beds join). */
function sections(p) {
  const out = [];
  let d = 0;
  for (let i = 0; i < p.length - 2; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz);
    if (l < 0.05) continue;
    const n = Math.ceil(l / STEP);
    for (let k = 0; k < n; k++) out.push({ x: p[i] + (dx * k) / n, z: p[i + 1] + (dz * k) / n, d: d + (l * k) / n, nx: -dz / l, nz: dx / l });
    d += l;
    if (i >= p.length - 4) out.push({ x: p[i + 2], z: p[i + 3], d, nx: -dz / l, nz: dx / l });
  }
  const dir = out.map((q) => [q.nx, q.nz]);
  for (let i = 1; i < out.length - 1; i++) {
    const x = dir[i - 1][0] + dir[i][0], z = dir[i - 1][1] + dir[i][1], l2 = x * x + z * z;
    if (l2 > 1) { out[i].nx = (2 * x) / l2; out[i].nz = (2 * z) / l2; }
  }
  return out;
}

/** Can one flat piece reach from section i to j without leaving the track or the ground? */
function straight(pts, i, j, H, widths = []) {
  const a = pts[i], b = pts[j];
  if (b.d - a.d > 40) return false;
  const ha = H(a.x, a.z), hb = H(b.x, b.z);
  for (let k = i + 1; k < j; k++) {
    const q = pts[k], t = (q.d - a.d) / (b.d - a.d);
    if (Math.abs(a.x + (b.x - a.x) * t - q.x) + Math.abs(a.z + (b.z - a.z) * t - q.z) > 0.04) return false;
    if (Math.abs(ha + (hb - ha) * t - H(q.x, q.z)) > BEND) return false;
    if (widths.some((w) => Math.abs(a[w] + (b[w] - a[w]) * t - q[w]) > 0.05)) return false;
  }
  return true;
}

function tileOf(tiles, { x, z }, level = 'near') {
  const size = level === 'near' ? TILE : FAR_TILE, key = Math.floor(x / size) + ',' + Math.floor(z / size);
  let t = tiles[level].get(key);
  if (!t) tiles[level].set(key, (t = { pos: [], nor: [], bed: [], idx: [] }));
  return t;
}

/** One flat piece from section a to b. ua, ub: where it begins and ends there, in metres beside the middle; y(q, x, z): how high it lies. */
function flat(t, a, b, ua, ub, y, kindA, kindB = kindA) {
  const v = t.pos.length / 3;
  for (const [q, us, kind] of [[a, ua, kindA], [b, ub, kindB]]) for (const u of us) {
    const x = q.x + q.nx * u, z = q.z + q.nz * u;
    t.pos.push(x, y(q, x, z), z);
    t.nor.push(0, 1, 0);
    t.bed.push(u, q.d ?? q.s, kind, WHOLE); // sections on the ground count in d, those of a bridge in s
  }
  t.idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
}

/** A flat strip on the deck of a bridge, from `l` to `r` metres beside its middle. */
function deckQuad(tiles, a, b, l, r, lift, kindA = BALLAST, kindB = kindA) {
  for (const level of ['near', 'far']) flat(tileOf(tiles, a, level), a, b, [r, l], [r, l], (q) => q.y + lift, kindA, kindB);
}

/** One rail on a deck, 0.72 m to the left (side 1) or right (-1) of the middle: the head outside, the groove inside. */
function deckRail(tiles, a, b, side, kind) {
  const t = tileOf(tiles, a), v = t.pos.length / 3;
  for (const q of [a, b]) for (const u of [-0.09, 0.09]) { // u: towards the middle
    const at = side * 0.72 - side * u;
    t.pos.push(q.x + q.nx * at, q.y + at * (q.tilt || 0) + (q.up2?.[side > 0 ? 1 : 0] ?? 0) + HEAD, q.z + q.nz * at);
    t.nor.push(0, 1, 0);
    t.bed.push(u, q.s, kind, WHOLE);
  }
  if (side < 0) t.idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); else t.idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
}

/** Where the ballast of a bridge ends beside a lower track, or where the deck gets narrower, it slopes down to the concrete below. */
function slopes(tiles, pts, i, lift) {
  const a = pts[i], b = pts[i + 1], q = a.piece, l = b.s - a.s || 1, ex = (b.x - a.x) / l * SLOPE, ez = (b.z - a.z) / l * SLOPE;
  const top = (p, u) => ({ ...p, u, y: p.y + lift }), low = (p, u, e = 0) => ({ s: p.s + e * SLOPE, u, x: p.x + e * ex, z: p.z + e * ez, nx: p.nx, nz: p.nz, y: p.y + lift - DEEP });
  if (q.gapL !== null) slope(tiles, a, top(a, q.l), low(a, q.l + SLOPE), top(b, q.l), low(b, q.l + SLOPE));
  if (q.gapR !== null) slope(tiles, a, low(a, -q.r - SLOPE), top(a, -q.r), low(b, -q.r - SLOPE), top(b, -q.r));
  const narrower = (o) => o?.piece && (o.piece.l < q.l - 0.05 || o.piece.r < q.r - 0.05);
  if (narrower(pts[i + 1])) slope(tiles, a, top(b, -q.r), top(b, q.l), low(b, -q.r, 1), low(b, q.l, 1));
  if (narrower(pts[i - 1])) slope(tiles, a, low(a, -q.r, -1), low(a, q.l, -1), top(a, -q.r), top(a, q.l));
}

function slope(tiles, at, ...corners) {
  const t = tileOf(tiles, at), v = t.pos.length / 3;
  for (const c of corners) {
    t.pos.push(c.x + c.nx * c.u, c.y, c.z + c.nz * c.u);
    t.nor.push(0, 1, 0);
    t.bed.push(c.u, c.s, BALLAST, WHOLE);
  }
  t.idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
}

function quad(tiles, a, b, half, lift, kind, H) {
  const t = tileOf(tiles, a), v = t.pos.length / 3;
  for (const q of [a, b]) {
    for (const [u, y] of [[-half, 0], [SHOULDER - half, lift], [half - SHOULDER, lift], [half, 0]]) {
      const x = q.x + q.nx * u, z = q.z + q.nz * u;
      t.pos.push(x, H(x, z) + y, z);
      const tilt = y ? 0 : Math.sign(u) * 0.35;
      t.nor.push(q.nx * tilt, 0.94, q.nz * tilt);
      t.bed.push(u, q.d, kind, kind !== BALLAST ? WHOLE : y ? SHOULDER : 0);
    }
  }
  for (let k = 0; k < 3; k++) t.idx.push(v + k, v + k + 1, v + k + 4, v + k + 1, v + k + 5, v + k + 4);
  flat(tileOf(tiles, a, 'far'), a, b, [-half, half], [-half, half], (q, x, z) => H(x, z) + lift, kind);
}

/** Ballast between two tracks: from `from` to `far` metres beside the middle, on one side of it. */
function fill(tiles, laid, ends, far, from, side, lift, H) {
  const t = tileOf(tiles, ends[0]), v = t.pos.length / 3, n = Math.max(1, Math.ceil((Math.max(...far) - from) / COLUMN)), at = [];
  ends.forEach((q, i) => {
    for (let k = 0; k <= n; k++) {
      const u = side * (from + (far[i] - from) * k / n), x = q.x + q.nx * u, z = q.z + q.nz * u, p = [x, H(x, z) + lift, z];
      at.push(p);
      t.pos.push(...p);
      t.nor.push(0, 1, 0);
      t.bed.push(u, q.d, BALLAST, WHOLE);
    }
  });
  for (let k = 0; k < n; k++) {
    const a = k, b = k + 1, c = n + 1 + k, d = c + 1;
    for (const [i, j, m] of side > 0 ? [[a, b, c], [b, d, c]] : [[a, c, b], [b, c, d]]) {
      t.idx.push(v + i, v + j, v + m);
      laid.triangle(at[i], at[j], at[m]);
    }
  }
  flat(tileOf(tiles, ends[0], 'far'), ...ends, ...far.map((w) => [side * from, side * w]), (q, x, z) => H(x, z) + lift, BALLAST);
}

/** Paving: level with the rails from q.r metres right of the middle to q.l left of it, then gently down. */
function pavedQuad(tiles, laid, a, b, lift, kind, H) {
  const t = tileOf(tiles, a), v = t.pos.length / 3, inner = HALF.tram - EDGE, at = [];
  for (const q of [a, b]) for (const [u, y] of [[-q.r - EASE, 0], [-q.r, lift], [-inner, lift], [inner, lift], [q.l, lift], [q.l + EASE, 0]]) {
    const x = q.x + q.nx * u, z = q.z + q.nz * u;
    at.push([x, H(x, z) + y, z]);
    t.pos.push(...at.at(-1));
    t.nor.push(0, 1, 0);
    t.bed.push(u, q.d, kind === RED ? FAINT : kind, WHOLE);
  }
  const end = (reach) => (reach > inner ? reach : reach + EASE / 2); // half way to the next track, or as far as the paving shows
  flat(tileOf(tiles, a, 'far'), a, b, ...[a, b].map((q) => [-end(q.r), end(q.l)]), (q, x, z) => H(x, z) + lift, kind === RED ? FAINT : kind);
  const n = at.length / 2;
  for (let k = 0; k < n - 1; k++) for (const [i, j, m] of [[k, k + 1, k + n], [k + 1, k + n + 1, k + n]]) {
    t.idx.push(v + i, v + j, v + m);
    laid.triangle(at[i], at[j], at[m]);
  }
}

/** Grass in a street, level from kerb to kerb round one or two tracks. `ends`: whether it ends at a, at b: closed there, as paving falls away beside its rails. */
function stripQuad(tiles, strips, a, b, lift, ends, H) {
  const t = tileOf(tiles, a), kerb = (u) => (Math.abs(u) === OUT ? KERBSTONE : 0), top = (q, u, x = q.x + q.nx * u, z = q.z + q.nz * u) => [x, H(x, z) + lift, z];
  const put = (corners, nor, kind) => { // corners: [q, u, how far below the top]
    const v = t.pos.length / 3;
    for (const [q, u, down] of corners) { const [x, y, z] = top(q, u); t.pos.push(x, y - down, z); t.nor.push(...nor); t.bed.push(u, q.d, kind, WHOLE); }
    t.idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
  };
  // In columns, as the ground is not level across the street.
  const us = (q) => [-q.grassR, -0.72, 0.72, q.grassL], ua = us(a), ub = us(b);
  for (let k = 0; k < 3; k++) {
    put([[a, ua[k], 0], [a, ua[k + 1], 0], [b, ub[k], 0], [b, ub[k + 1], 0]], [0, 1, 0], GRASS);
    const [p, q, r, s] = [top(a, ua[k]), top(a, ua[k + 1]), top(b, ub[k]), top(b, ub[k + 1])];
    for (const o of strips) { o.triangle(p, q, r); o.triangle(q, s, r); }
  }
  for (const [side, from, to] of [[1, a.grassL, b.grassL], [-1, a.grassR, b.grassR]]) {
    if (!kerb(from) && !kerb(to)) continue;
    const e = side * (OUT + KERBSTONE), i = side * from, j = side * to;
    put(side > 0 ? [[a, i, 0], [a, e, 0], [b, j, 0], [b, e, 0]] : [[a, e, 0], [a, i, 0], [b, e, 0], [b, j, 0]], [0, 1, 0], STONE);
    put(side > 0 ? [[a, e, 0], [a, e, lift], [b, e, 0], [b, e, lift]] : [[a, e, lift], [a, e, 0], [b, e, lift], [b, e, 0]], [a.nx * side * 0.9, 0.45, a.nz * side * 0.9], STONE);
    const [p, q, r, s] = [top(a, i), top(a, e), top(b, j), top(b, e)];
    strips[0].triangle(p, q, r); strips[0].triangle(q, s, r);
  }
  const wide = (q) => [-q.grassR - kerb(q.grassR), q.grassL + kerb(q.grassL)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  [a, b].forEach((q, i) => {
    if (!ends[i]) return;
    const out = (i ? 0.9 : -0.9) / l, [from, till] = wide(q);
    put([[q, from, 0], [q, till, 0], [q, from, lift], [q, till, lift]], [(b.x - a.x) * out, 0.45, (b.z - a.z) * out], STONE);
  });
  flat(tileOf(tiles, a, 'far'), a, b, wide(a), wide(b), (q, x, z) => H(x, z) + lift, GRASS);
}

/** The material for all these surfaces, near or far, and those of beyond-rails.js; the pattern fades to its average colour where it gets finer than a pixel. */
export function bedMaterial(ctx, photo, far = false) {
  const { THREE } = ctx, m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bed; varying vec3 vBed; varying vec2 vAt; varying float vEdge;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBed = bed.xyz; vEdge = bed.w; vAt = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBed; varying vec2 vAt; varying float vEdge;
${photo.glsl}
Photo bedding = PHOTO_NONE;
vec2 beddingX, beddingY;
float bedHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float bedNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f);
  return mix(mix(bedHash(i), bedHash(i + vec2(1, 0)), f.x), mix(bedHash(i + vec2(0, 1)), bedHash(i + 1.0), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
${far ? `if (length(vViewPosition) < ${FAR}.0) discard;` : ''}
{
  vec2 at = mod(vAt, 512.0);
  float px = max(length(fwidth(vBed.xy)), 1e-4), broad = bedNoise(at * 0.35);
  float fine = clamp(1.4 - px / 0.05, 0.0, 1.0), mid = clamp(1.4 - px / 0.22, 0.0, 1.0);
  float u = abs(vBed.x), rail = 1.0 - smoothstep(0.05, 0.3, abs(u - 0.72));
  // Stones lie loosely where ballast ends on the ground, and grass grows in between: no straight line. vEdge: metres to there.
  if (vEdge < ${SHOULDER} && px < 0.6) {
    float bare = 0.3 * bedNoise(at * 0.8) + 0.16 * (bedNoise(at * 4.0) - 0.3) + 0.12 * (bedNoise(at * 17.0) - 0.4) * mid;
    if (vEdge < min(bare, ${SHOULDER} - 0.01) * (1.0 - smoothstep(0.3, 0.6, px))) discard;
  }
  vec3 c;
  // Photographed stones, also those that lie over the sleepers; the shape of these, rust and the shade under the rails stay drawn.
  float laid = photoOn;
  beddingX = dFdx(vBed.xy); beddingY = dFdy(vBed.xy);
  // Grass is worn down to the earth along both sides of a rail, here more and there less (docs/reference/browser-finds.md, D16).
  bool lawn = vBed.z > 0.5 && vBed.z < 1.5;
  float earth = lawn && abs(u - 0.72) < 0.33 ? smoothstep(-0.05, 0.05, 0.02 + 0.2 * bedNoise(at * 0.9) + 0.1 * (bedNoise(at * 7.0) - 0.5) - abs(u - 0.72)) : 0.0;
  // Concrete sleepers, wider under the rails. inset: metres in from the edge, below 0 outside.
  float along = (fract(vBed.y / 0.65) - 0.5) * 0.65, inset = -1.0;
  if (vBed.z < 0.5 && u < 1.6) inset = min(0.115 + 0.025 * smoothstep(0.3, 0.55, u) - abs(along), 1.25 - u);
  bool sleeper = inset > 0.0 && mid > 0.0;
  float cover = 1.0, under = 0.0; // how much of the ballast shows here, and how deep the sleeper lies in its shade
  if (laid > 0.0) { // a bed is too narrow for the repeat of ballast or grass to show, so one read is enough (sleepers: a second one below)
    if (vBed.z < 0.5) bedding = photoFixed(0, vBed.xy, beddingX, beddingY);
    else if (lawn) bedding = photoFixed(earth > 0.5 ? 4 : 3, vBed.xy, beddingX, beddingY);
    else if (vBed.z < 2.5) bedding = photoPick(1, vBed.xy, beddingX, beddingY);
    else if (vBed.z < 4.5) bedding = photoPick(2, vBed.xy, beddingX, beddingY);
  }
  if (sleeper) {
    // The stones of the photo itself lie over the sleeper, the highest ones first: deep at its edges and in patches, few in its middle.
    float heap = 1.0 - smoothstep(0.0, 0.065, inset + 0.05 * (bedNoise(at * 6.0) - 0.5)) + 0.65 * smoothstep(0.45, 0.85, bedNoise(at * 1.7 + 31.0));
    float over = bedding.occlusion - mix(1.22, 0.7, min(heap, 1.0));
    cover = smoothstep(-0.05, 0.05, over);
    under = 0.5 * smoothstep(-0.3, 0.0, over);
    if (laid > 0.0 && cover < 1.0) { // the photo is one of concrete panels: from the middle outwards, both ends fit inside one of them
      vec2 way = vec2(0.9, vBed.x < 0.0 ? -0.9 : 0.9);
      Photo slab = photoFixed(5, vec2(0.37 + 0.9 * along, 0.79 + 0.9 * u), beddingX.yx * way, beddingY.yx * way);
      slab.tilt = vec2(slab.tilt.y * sign(vBed.x), slab.tilt.x); // as the ballast lies: across the track, along it
      bedding = photoMix(slab, bedding, cover);
    }
  }
  fine *= 1.0 - laid;
  if (vBed.z < 0.5) {
    float stone = fine > 0.0 ? mix(0.5, bedHash(floor(at / 0.055)), fine) : 0.5;
    // In the city's aerial photo a track bed is brown, 0.3 to 0.4 times as bright as the street, and its sleepers hardly show (docs/reference/trams-and-tracks.md).
    float wide = bedNoise(at * 0.09); // rust from the brakes lies thicker in some places, and dirt gathers at the sides
    c = mix(vec3(0.125, 0.112, 0.095), vec3(0.235, 0.215, 0.187), stone * 0.7 + broad * 0.3) * (0.78 + 0.3 * wide);
    c = mix(c, vec3(0.145, 0.092, 0.057), max(rail * 0.6, (1.0 - smoothstep(0.9, 2.0, u)) * (0.4 + 0.3 * wide)));
    vec3 slab = vec3(0.19, 0.168, 0.142) * (0.8 + 0.4 * bedHash(vec2(floor(vBed.y / 0.65), 5.0)));
    slab = mix(slab, vec3(0.22, 0.15, 0.1), rail * 0.55);
    float clip = (1.0 - smoothstep(0.045, 0.05 + px, abs(along))) * (1.0 - smoothstep(0.035, 0.04 + px, abs(abs(u - 0.72) - 0.115)));
    slab = mix(slab, vec3(0.075, 0.055, 0.042), clip); // what holds the rail
    slab *= 1.0 - under;
    c = mix(mix(c, slab, 0.24 * (1.0 - smoothstep(1.2, 1.3, u))), mix(slab, c, cover), mid) * mix(vec3(1.0), bedding.tint, laid);
  } else if (vBed.z < 1.5) {
    // The colours of the lawns beside it (LAWN in terrain.js), with clover in patches and straw where it is dry.
    float blade = fine > 0.0 ? mix(0.5, bedNoise(at * 14.0), fine) : 0.5;
    c = mix(vec3(0.125, 0.165, 0.052), vec3(0.168, 0.2, 0.066), broad) * (0.8 + 0.4 * blade);
    c = mix(c, vec3(0.225, 0.2, 0.095), 0.45 * (1.0 - smoothstep(0.15, 0.4, broad)));
    float clover = smoothstep(0.5, 0.65, bedNoise(at * 0.8));
    c *= mix(vec3(1.0), vec3(0.75, 0.9, 0.85), 0.6 * clover);
    if (clover > 0.0 && px < 0.028) {
      vec2 cell = floor(at / 0.1), head = at - (cell + 0.25 + 0.5 * vec2(bedHash(cell), bedHash(cell + 71.0))) * 0.1;
      c = mix(c, vec3(0.62, 0.6, 0.52), 0.8 * clover * step(0.7, bedHash(cell + 19.0)) * clamp(1.4 - px / 0.02, 0.0, 1.0) * (1.0 - smoothstep(0.006, 0.011 + px, length(head))));
    }
    // A steel tie holds the rails apart every few metres; the grass hides most of them.
    float tie = (1.0 - smoothstep(0.03, 0.035 + px, abs(fract(vBed.y / 2.6) - 0.5) * 2.6)) * step(u, 0.72) * mid;
    if (tie > 0.0) tie *= smoothstep(0.45, 0.6, bedNoise(at * 2.7));
    c = mix(mix(c, vec3(0.2, 0.178, 0.15) * (0.8 + 0.4 * broad), earth), vec3(0.13, 0.1, 0.08), 0.8 * tie) * mix(vec3(1.0), bedding.tint, laid);
  } else if (vBed.z > 6.5) {
    // Kerbs of pale granite, about a metre long each, a little lighter or darker by turns, dark in the joints.
    float stone = floor(vBed.y / 1.05 + 0.2), gap = abs(fract(vBed.y / 1.05 + 0.2) - 0.5) * 1.05;
    c = vec3(0.43, 0.415, 0.385) * (0.82 + 0.2 * bedHash(vec2(stone, 9.0)) + 0.16 * (broad - 0.5) + 0.16 * (bedNoise(at * 60.0) - 0.5) * clamp(1.4 - px / 0.02, 0.0, 1.0));
    c *= 1.0 - 0.6 * mid * smoothstep(0.525 - 0.008 - px, 0.525 - 0.004, gap);
  } else if (vBed.z > 4.5) {
    // The same rail as street-wear.js draws: head, groove, a thin lip and a joint of uneven width, seen from the outer side inwards.
    float to = vBed.x, soft = 0.5 * px + 0.001;
    #define UNTIL(edge) (1.0 - smoothstep((edge) - soft, (edge) + soft, to))
    float joint = 0.008 + 0.004 * sin(vBed.y * 4.7) + 0.003 * sin(vBed.y * 17.0);
    vec3 steel = vec3(0.3, 0.32, 0.345) * (0.8 + 0.3 * broad) * (0.55 + 0.45 * smoothstep(0.0, 0.02, 0.033 - abs(to + 0.029)));
    if (vBed.z > 5.5) { // in ballast: the head alone, with the rust of its foot on both sides
      float off = abs(to + 0.029);
      if (off > 0.048) discard;
      c = mix(steel, vec3(0.07, 0.05, 0.036), smoothstep(0.033 - soft, 0.033 + soft, off));
    } else {
      c = mix(vec3(0.02), vec3(0.07, 0.05, 0.036), 1.0 - UNTIL(0.047));
      c = mix(c, steel, UNTIL(0.004));
      float street = max(UNTIL(-0.062 - joint), 1.0 - UNTIL(0.063 + joint));
      c = mix(c, vec3(0.012), max(UNTIL(-0.062), 1.0 - UNTIL(0.063)));
      if (street > 0.5) discard;
    }
    // Thinner than a pixel or two, head and groove would take turns and look like dashes: their average instead.
    c = mix(c, vec3(0.155, 0.16, 0.168) * (0.8 + 0.3 * broad), smoothstep(0.02, 0.07, fwidth(to)));
  } else if (vBed.z > 2.5) {
    // Old asphalt: pale and dark by turns, mended in rectangles with a tarred edge, cracked beside the rails, moss where nothing rolls.
    float thin = clamp(1.3 - px / 0.12, 0.0, 1.0), n = floor(vBed.y / 11.0), k = bedHash(vec2(n, 3.0)), way = bedHash(vec2(n, 7.0));
    c = mix(vec3(0.15, 0.147, 0.14), vec3(0.235, 0.228, 0.215), 0.65 * broad + 0.35 * bedNoise(at * 1.7));
    c = mix(c, vec3(0.19, 0.115, 0.088) * (0.75 + 0.5 * broad), 0.85 * smoothstep(0.3, 0.7, vBed.z - 3.0));
    vec2 q = abs(vec2(vBed.x - (way < 0.5 ? 0.0 : way < 0.75 ? 1.25 : -1.25), vBed.y - (n + 0.3 + 0.4 * way) * 11.0)) - vec2(way < 0.5 ? 0.6 : 0.42, 0.6 + 2.2 * k);
    float inside = max(q.x, q.y), mended = step(0.45, bedHash(vec2(n, 13.0)));
    c *= 1.0 + mended * (k < 0.6 ? -0.28 : 0.16) * (1.0 - smoothstep(-px, px, inside));
    c *= 1.0 - 0.3 * thin * mended * (1.0 - smoothstep(0.012, 0.03 + px, abs(inside)));
    float crack = abs(u - 0.93 - 0.05 * sin(vBed.y * 1.9 + 2.0 * sin(vBed.y * 0.7)) - 0.02 * sin(vBed.y * 9.0));
    c *= 1.0 - 0.4 * thin * step(0.4, bedHash(vec2(floor(vBed.y / 4.0), step(0.0, vBed.x)))) * (1.0 - smoothstep(0.006, 0.018 + px, crack));
    c = mix(c, vec3(0.13, 0.09, 0.065), rail * (0.3 + 0.25 * broad));
    c = mix(c, vec3(0.095, 0.105, 0.055), 0.5 * smoothstep(1.2, 2.1, u + 0.9 * (bedNoise(at * 2.3) - 0.5)) * smoothstep(0.45, 0.7, bedNoise(at * 0.6)));
    c *= mix(vec3(1.0), bedding.tint, laid);
  } else {
    vec2 q = vec2(vBed.x / 0.14, vBed.y / 0.2); q.y += 0.5 * mod(floor(q.x), 2.0);
    vec2 e = abs(fract(q) - 0.5);
    float joint = mix(0.25, max(smoothstep(0.40, 0.47, e.x), smoothstep(0.42, 0.48, e.y)), fine);
    c = mix(vec3(0.27, 0.262, 0.25), vec3(0.40, 0.385, 0.365), mix(0.5, bedHash(floor(q)), fine) * 0.7 + broad * 0.3);
    c = mix(c, vec3(0.15, 0.145, 0.135), joint * 0.7) * mix(vec3(1.0), bedding.tint * (0.85 + 0.3 * photoBlotch(at * 0.35)), laid);
  }
  diffuseColor.rgb = c;
}`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;') // where edges cross in a bend a piece lies upside down: lit like the rest
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (dot(bedding.tilt, bedding.tilt) > 1e-4) normal = photoBend(normal, -vViewPosition, beddingX, beddingY, bedding.tilt * photoOn);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, bedding.occlusion, photoOn);')
      .replace('#include <opaque_fragment>', `if (vBed.z > 0.5 && vBed.z < 1.5) diffuseColor.g += 0.1; // sky-wet.js: grass soaks up the rain\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `track-beds|${far}`;
  return m;
}

/** Discs along the tram network: red-brown paving at the stops that have it, grass that the map lacks, nothing on top of tunnels. */
function tramPlaces(ctx) {
  const g = new Grid(20), put = (x, z, r, kind) => g.insert({ x, z, r, kind }, x - r, z - r, x + r, z + r);
  const add = (e, s, r, kind) => {
    let k = 0;
    while (k < e.cum.length - 2 && e.cum[k + 1] < s) k++;
    const t = (s - e.cum[k]) / (e.cum[k + 1] - e.cum[k] || 1), p = e.pts;
    const x = p[2 * k] + (p[2 * k + 2] - p[2 * k]) * t, z = p[2 * k + 1] + (p[2 * k + 3] - p[2 * k + 1]) * t;
    if (kind === RED && !PAVED.some(([a, b]) => Math.hypot(a - x, b - z) < SAME_STOP)) return;
    put(x, z, r, kind);
  };
  for (const [x, z, r] of GREEN) put(x, z, r, GRASS);
  for (const [x, z, r] of STREET_TRACKS) put(x, z, r, ASPHALT);
  for (const [x, z, r] of RED_YARDS) put(x, z, r, RED);
  for (const [x, z] of PAVED) put(x, z, 22, RED); // also where no tram of the game stops
  for (const e of ctx.trams?.network.edges || []) {
    for (const { s } of e.stops) add(e, Math.max(0, s - 16), 22, RED); // a tram stands with its nose at s
    if (e.tunnel) for (let s = e.tunnel[0]; s <= e.tunnel[1]; s += 3) add(e, s, 3, NONE);
  }
  return g;
}
