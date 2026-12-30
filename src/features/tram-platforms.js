// Platforms at the tram stops (T10): a low paved strip with a kerb where the doors open, wherever the track runs
// on its own ground. In a street the pavement does that job. Built after `ready`, a few ms at a time.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flatToXZArray, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { Strips } from '../core/strips.js';
import { alsoWalked, roadWidth } from '../core/road-width.js';
import { likeMesh } from '../core/warm-programs.js';
import { keepRight, SHIFT_STEP } from './trams.js';
import { calls } from './trams/lines.js';
import { SIGN_REACH, stopSigns } from './trams/stop-signs.js';
import { busPlatforms, WIDEST, wideShelters, wideStop } from './trams/wide-stops.js';

const TOP = 0.3;                        // m above the ground: 6 cm over the rails, low enough to ride across
const LENGTH = 31;                      // m, a whole tram and a step
const FACE = 1.43;                      // m from the middle of the tram to the kerb
const WIDTHS = [2.6, 2.2, 1.8, 1.4, 1];// m, the widest that fits
const VIADUCT = 2;                      // m above the ground from which the tracks of a stop lie on a viaduct: its platforms are footways there (pipeline/tram_stop_decks.py)
const STEP = 1, SHORTEST = 8, RAMP = 1.6; // m
const REACH = 350;                      // m
const RAIL_ROOM = 1.5, RAIL_FAR = 4.2;  // m from the kerb: a railing stands between the waiting people and a carriageway in this range
const RAIL_TOP = 1.02, POST_STEP = 2, RAIL_REACH = 160; // m
const AROUND = ['tree', 'shelter', 'mast', 'lamp', 'bench'], PATIENCE = 900; // frames
const SIGN_FAR = 170, SIGN_OFF = [2.6, 3.6, 1.8, 5, 6.5, 8.5]; // m a stop sign is seen from; how far it may stand from the front end, best first
const BARE_ACROSS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7], BARE_OFF = [...SIGN_OFF, 11, 14, 18, 22]; // m from the kerb, and from the front end, where there is no platform: the nearest free place
const SHELTER_OFF = [10, 11.5, 8.5, 13, 14.5, 16, 7, 18, 20], ROOFED = 8; // the same for the middle of a shelter; one stands this near already: no other
const LETTER_NEAR = 120;                // dm from a stop to the letter of its platform on the map
const SIGN_GLOW = 0.7;                  // how bright a stop sign is at night, by day about 1
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);

export default {
  name: 'tram-platforms',
  order: 46,
  init(ctx) {
    let work = null, done = false;
    const photo = ctx.materials.use(['concrete-slabs', 'granite-slabs']);
    ctx.onUpdate(() => {
      if (done) return;
      work ||= build(ctx, photo);
      let step;
      ctx.spare(() => { step = work.next(); return step.done || step.value; }); // true: it waits for data
      done = step?.done ?? false;
      if (done) work = null;
    });
  },
};

function* build(ctx, photo) {
  const net = ctx.trams?.network, trains = ctx.trainPlatforms; // train-platforms.js
  if (!net) {
    if (trains) { ctx.platformAt = trains.at; ctx.platforms = trains.waits; }
    return;
  }
  const { THREE } = ctx, H = ctx.groundAt ?? ctx.heightAt;
  let segments = null;
  ctx.load('roads').then((d) => { segments = d.segments; });
  while (!segments) yield true;
  while (ctx.farRailsComing) yield true; // the platforms beyond the old edge are level with them
  // The railings leave gaps for shelters, bins and lamps, so those have to be there first.
  while (ctx.streetDetails && !(ctx.streetDetails.done && ctx.postsIndexed)) yield true;

  // Only streets and rails near a stop matter.
  const stops = [], near = new Set(), cell = (v) => Math.floor(v / 60);
  for (const e of net.edges) for (const stop of e.stops) {
    const { s } = stop;
    if (e.tunnel && s > e.tunnel[0] - 5 && s - LENGTH < e.tunnel[1] + 5) continue;
    const q = pointAt(e, Math.max(0, s - LENGTH / 2));
    stops.push({ e, s, stop });
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) near.add(`${cell(q.x) + i},${cell(q.z) + j}`);
  }
  const lanes = new Grid(20), walks = new Grid(20);
  let n = 0;
  for (const s of segments) {
    if (++n % 200 === 0) yield;
    if (s.tu || s.br || s.c === 'tram') continue;
    const walk = s.t === 'road' && (WALK.has(s.c) || alsoWalked(s)), cars = s.t === 'road' && s.c !== 'cycleway';
    const p = flatToXZArray(s.p), r = s.t === 'road' ? roadWidth(s) / 2 + 0.1 : 1.9;
    for (let i = 0; i < p.length - 2; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4);
      const k = Math.ceil(Math.hypot(bx - ax, bz - az) / 50);
      let used = false;
      for (let j = 0; j <= k && !used; j++) used = near.has(`${cell(ax + ((bx - ax) * j) / (k || 1))},${cell(az + ((bz - az) * j) / (k || 1))}`);
      if (used) for (const g of walk ? (s.c === 'cycleway' ? [walks, lanes] : [walks]) : [lanes]) g.insert([ax, az, bx, bz, r, cars], Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r); // bikes never ride over a platform, also where people walk beside them
    }
  }

  const { stations = [], halfLen, halfDepth } = ctx.bikeShare ?? {};
  const docks = stations.map((s) => ({ x: s.x, z: s.z, sin: Math.sin(s.facing), cos: Math.cos(s.facing) })), around = halfLen + halfDepth + 0.6;
  const atDocks = (x, z) => docks.some((s) => {
    const dx = x - s.x, dz = z - s.z, { sin, cos } = s;
    return Math.abs(dx) < around && Math.abs(dz) < around && Math.abs(dx * cos - dz * sin) < halfLen + 0.3 && Math.abs(dx * sin + dz * cos) < halfDepth + 0.3;
  });
  let far = false; // is the stop beyond the old edge? There the track is evened out, and its platforms are level with it
  /** A street there, where roads.json has none. */
  const farStreet = (x, z) => { const road = ctx.nearestRoad(x, z, 12, (s) => !s.bridge && !WALK.has(s.cls)); return !!road && road.dist < road.seg.width / 2 + 0.1; };
  const free = (x, z, own) => {
    if (far && farStreet(x, z)) return false;
    for (const [ax, az, bx, bz, r] of lanes.at(x, z)) if (distSqToSegment(x, z, ax, az, bx, bz) < r * r) return false;
    for (const [ax, az, bx, bz] of net.grid.near(x, z, FACE)) {
      if (distSqToSegment(x, z, ax, az, bx, bz) < (own ? FACE - 0.3 : FACE) ** 2) return false;
    }
    if (ctx.bridges && Math.abs(ctx.heightAt(x, z) - H(x, z)) > 0.05) return false;
    return !ctx.blockedAt(x, z) && !atDocks(x, z);
  };

  // For wheels, feet, benches and shelters: how far the platform at x,z lies above the ground, or 0. On a viaduct it is a platform only
  // to who says to be up there, at height y, and as far above the deck.
  const pieces = new Strips(), upstairs = new Strips(), deck = (x, z) => ctx.heightAt(x, z, Infinity); // Infinity: the highest there is
  const platformAt = (x, z, y) => {
    const top = y === undefined ? -Infinity : upstairs.at(x, z);
    if (Math.abs(top - y) < 1) return Math.max(0, top - ctx.heightAt(x, z, y));
    const low = pieces.at(x, z);
    return y > low + 1 ? 0 : Math.max(0, low - H(x, z)); // who is on a bridge above it stands on that
  };
  const freeUp = (x, z, y) => Math.abs(deck(x, z) - y) < 0.2 && !net.grid.near(x, z, FACE).some(([ax, az, bx, bz]) => distSqToSegment(x, z, ax, az, bx, bz) < (FACE - 0.3) ** 2);

  // Where a railing belongs: between a stop and the cars behind it, with gaps for paths, shelters, masts and doors.
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const clear = (x, z, rx, rz) => {
    for (const [ax, az, bx, bz] of walks.near(x, z, 1.3)) { // a path along the platform may pass close by, one that crosses needs a gap
      const over = Math.abs((bx - ax) * rx + (bz - az) * rz) > 0.5 * Math.hypot(bx - ax, bz - az);
      if (distSqToSegment(x, z, ax, az, bx, bz) < (over ? 1.3 : 0.3) ** 2) return false;
    }
    return !DIRS.some(([i, j]) => ctx.blockedAt(x + i * 0.4, z + j * 0.4) || ctx.postAt?.(x, z, 0.35, i, j)) && !atDocks(x, z);
  };
  const driven = (x, z) => farStreet(x, z) || [...lanes.at(x, z)].some(([ax, az, bx, bz, r, road]) => road && distSqToSegment(x, z, ax, az, bx, bz) < r * r);
  const cars = (x, z) => {
    let hit = false;
    for (const [ax, az, bx, bz, r, road] of lanes.at(x, z)) if (distSqToSegment(x, z, ax, az, bx, bz) < r * r) { if (!road) return -1; hit = true; }
    return hit ? 1 : 0;
  };
  function railing(rows) {
    const runs = [];
    let run = [];
    const end = () => { if (run.length > 3) runs.push(run); run = []; };
    for (const q of rows) {
      let at = null;
      if (!(ctx.bridges?.trackAt?.('tram', q.x, q.z) > H(q.x, q.z) + 0.1)) {
        for (let o = 0; o <= RAIL_FAR + 0.3; o += 0.15) {
          const c = cars(q.x + q.rx * (q.face + o), q.z + q.rz * (q.face + o));
          if (c) { if (c > 0 && o > RAIL_ROOM + 0.3) at = o - 0.35; break; }
        }
      }
      // No jumps: where the street edge steps back, a new piece begins.
      if (at === null || (run.length && Math.abs(at - run[run.length - 1].o) > 0.35)) end();
      if (at === null) continue;
      const x = q.x + q.rx * (q.face + at), z = q.z + q.rz * (q.face + at);
      if (!clear(x, z, q.rx, q.rz)) { end(); continue; }
      run.push({ x, z, o: at, y: H(x, z) + platformAt(x, z) });
    }
    end();
    return runs;
  }

  const group = new THREE.Group(), material = paving(THREE, photo);
  group.name = 'tram-platforms';
  const laid = [], platforms = []; // for those who wait there (people.js): points along the kerb, rx, rz = away from the track
  let count = 0, tris = 0, railed = 0;
  const tube = new THREE.MeshLambertMaterial({ color: '#2c4a3d' }), mesh_ = wire(THREE), fences = [];
  for (const m of [material, tube, mesh_]) ctx.prepare(likeMesh(m));
  tube.name = 'platform-railing';
  // Railings leave gaps for these, so they come first (posts.js has them once it has timed them). Not for ever: ?only=... may leave them out.
  for (let n = 0; n < PATIENCE && AROUND.some((kind) => ctx.stats.postsMs?.[kind] === undefined); n++) yield true;
  const lay = ({ rows, w }, high) => {
    const mesh = new THREE.Mesh(strip(THREE, rows, w, high ? deck : H, high ? upstairs : pieces), material);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.userData.maxDist = REACH;
    group.add(mesh);
    platforms.push({ w, kerb: rows.map((q) => ({ x: q.x + q.rx * q.face, z: q.z + q.rz * q.face, rx: q.rx, rz: q.rz })) });
    count++;
    tris += mesh.geometry.index.count / 3;
  };
  for (const { e, s, stop } of stops) {
    const shift = (e.shift ||= keepRight(e, net.grid)), rows = [];
    const mid = pointAt(e, Math.max(0, s - LENGTH / 2));
    far = ctx.farRailAt?.(mid.x, mid.z) !== undefined;
    const high = ctx.bridges?.trackAt?.('tram', mid.x, mid.z) > H(mid.x, mid.z) + VIADUCT;
    const front = pointAt(e, s), wide = wideStop(front.x, front.z, front.rz, -front.rx);
    const { back, ahead } = wide ?? { back: LENGTH - 0.5, ahead: 0.5 }, widths = wide ? [WIDEST, WIDEST - 0.4, ...WIDTHS] : WIDTHS;
    for (let d = Math.max(0, s - back); d <= Math.min(e.len, s + ahead); d += STEP) {
      const q = pointAt(e, d), u = d / SHIFT_STEP, i = Math.min(shift.length - 2, Math.floor(u));
      q.face = FACE + shift[i] + (shift[i + 1] - shift[i]) * (u - i);
      q.d = d;
      q.width = 0;
      if (far) q.base = ctx.farRailAt(q.x, q.z);
      const up = ctx.bridges?.trackAt?.('tram', q.x, q.z) ?? -Infinity; // on a viaduct (bridges.js) the doors open far above the ground
      for (let w = 0; w <= widths[0] + 0.01 && (high || !(up > H(q.x, q.z) + 0.1)); w += 0.2) {
        const o = q.face + w, x = q.x + q.rx * o, z = q.z + q.rz * o;
        if (!(high ? freeUp(x, z, up) : free(x, z, w < 0.3))) break;
        q.width = w;
      }
      rows.push(q);
    }
    yield;
    for (const run of railing(rows)) {
      const [bars, mesh] = fence(THREE, run);
      for (const [g, m] of [[bars, tube], [mesh, mesh_]]) {
        const o = new THREE.Mesh(g, m);
        o.castShadow = m === tube;
        o.matrixAutoUpdate = false;
        o.userData.maxDist = RAIL_REACH;
        group.add(o);
      }
      for (let i = 1; i < run.length; i++) fences.push({ x: run[i].x, z: run[i].z, rot: 0, to: run[i - 1] });
      railed += run.length - 1;
      tris += bars.index.count / 3;
    }
    yield;
    // The widest strip that has a decent length.
    let best = null;
    for (const w of widths) {
      for (let i = 0; i < rows.length; i++) {
        let j = i;
        while (j < rows.length && rows[j].width >= w - 0.01) j++;
        const len = (j - i - 1) * STEP;
        if (len >= SHORTEST && (!best || len > best.len * 1.3)) best = { w, len, rows: rows.slice(i, j) };
        i = j;
      }
    }
    if (!best) { if (!high) laid.push({ rows, w: 0, high, e, stop }); continue; } // a sign all the same
    lay(best, high);
    laid.push({ ...best, high, wide, e, stop });
    yield;
  }
  for (const platform of busPlatforms(STEP)) lay(platform);
  yield;
  if (fences.length) ctx.posts.push({ kind: 'railing', items: fences, shade: [], parts: ({ x, z, to }) => [[0, 0, to.x - x, to.z - z, 0.03]] });
  for (let n = 0; n < PATIENCE && ctx.postsIndexed === false; n++) yield true; // signs and shelters keep off the railings
  yield* furnish(ctx, group, laid, H, clear, free, driven, platformAt);
  ctx.scene.add(group);
  /** Height of a platform on a viaduct above x,z, or undefined. */
  ctx.highPlatformAt = (x, z) => { const y = upstairs.at(x, z); return y > -Infinity ? y : undefined; };
  ctx.platformAt = trains ? (x, z, y) => platformAt(x, z, y) || trains.at(x, z, y) : platformAt; // others take its presence as a sign that all platforms are there
  for (let n = 0; n < PATIENCE && ctx.postsIndexed === false; n++) yield true; // or people would wait inside the new glass
  ctx.platforms = trains ? platforms.concat(trains.waits) : platforms;
  ctx.stats.tramPlatforms = { count, triangles: tris, railing: railed };
}

/** A sign at the front end of every platform, or beside the track where there is none (w: 0), and a shelter on the wide ones that have none on the map. */
function* furnish(ctx, group, laid, H, clear, free, driven, platformAt) {
  const { THREE } = ctx, at = (q, o) => ({ x: q.x + q.rx * (q.face + o), z: q.z + q.rz * (q.face + o) });
  const roofs = [], shelters = wideShelters(), signs = [];
  for (const { kind, items } of ctx.posts) if (kind === 'shelter') for (const { x, z } of items) roofs.push([x, z]);
  let buildings = null;
  ctx.load('buildings').then((d) => { buildings = d.buildings; });
  while (!buildings) yield true;
  for (const b of buildings) if (b.open) for (let i = 0; i < b.r[0].length; i += 2) roofs.push([b.r[0][i] / 10, -b.r[0][i + 1] / 10]);
  roofs.push(...shelters.map((p) => [p.x, p.z]));
  yield;
  const { lines, rounds, platforms } = ctx.trams, { sign, material } = stopSigns(THREE, lines, [...new Set(platforms.map((p) => p[2]))].sort());
  const letterOf = ([x, y]) => platforms.reduce((a, p) => { const d = Math.hypot(p[0] - x, p[1] - y); return d < a.d ? { d, letter: p[2] } : a; }, { d: LETTER_NEAR, letter: '' }).letter;
  ctx.sky?.onChange(({ night }) => material.emissive.setScalar(SIGN_GLOW * night));
  ctx.prepare(likeMesh(material));
  for (const { rows, w, high, wide, e, stop } of laid) {
    yield;
    const here = calls(rounds, e, stop), letter = letterOf(stop.at);
    const floor = (x, z) => (high ? ctx.heightAt(x, z, Infinity) : H(x, z));
    const clearHere = high ? (x, z) => !ctx.postAt?.(x, z, 0.35, 0, 0, floor(x, z)) : clear;
    const from = (off) => rows[rows.length - 1 - Math.round(off)], roofed = (p, r) => roofs.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < r);
    // The board hangs over the platform where that is wide enough, and points away from the track elsewhere.
    const back = Math.max(0.9, Math.min(w, WIDTHS[0]) - 0.2);
    // A step aside where a footpath runs along the back of the platform.
    const spots = (across, offs) => [false, true].flatMap((along) => across.flatMap((o) => offs.map((off) => [off, o, along])));
    const places = w ? [...spots([back, back - 0.45], SIGN_OFF), ...spots([back + 0.4], SIGN_OFF)] : spots(BARE_ACROSS, BARE_OFF); // off the back edge last
    if (here.length) for (const [off, o, along] of places) {
      const q = from(off), over = o - SIGN_REACH > 0.35;
      if (!q || o < 0.9) continue;
      const p = at(q, o), s = over ? -1 : 1, bx = along ? -q.rz : q.rx * s, bz = along ? q.rx : q.rz * s; // where the board points: along the track if it would be over a street
      if (!clearHere(p.x, p.z, q.rx, q.rz) || roofed(p, 1.2) || [0.6, SIGN_REACH].some((d) => ctx.postAt?.(p.x + bx * d, p.z + bz * d, 0.3, 1, 0)?.kind === 'tree')) continue;
      const tip = { x: p.x + bx * SIGN_REACH, z: p.z + bz * SIGN_REACH }; // not over a street: a lorry is higher
      if (!high && driven(tip.x, tip.z)) continue;
      if (!w && !(free(p.x, p.z) && !ctx.blockedAt(tip.x, tip.z) && !signs.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 2))) continue;
      const mesh = new THREE.Mesh(sign(letter, here), material);
      mesh.position.set(p.x, floor(p.x, p.z) + platformAt(p.x, p.z, high ? floor(p.x, p.z) : undefined), p.z);
      mesh.rotation.y = Math.atan2(-bz, bx);
      mesh.updateMatrix();
      mesh.matrixAutoUpdate = false; mesh.castShadow = true;
      mesh.userData = { maxDist: SIGN_FAR, letter, calls: here, at: stop };
      group.add(mesh);
      signs.push({ ...p, rot: 0, y: mesh.position.y, high });
      break;
    }
    if (w < 2.5 || wide || !ctx.streetDetails?.addShelters) continue;
    for (const off of SHELTER_OFF) {
      const q = from(off), along = [-2, -1, 0, 1, 2].map((d) => from(off + d)), ends = [along[0], along[4]];
      if (!q || along.some((e) => !e)) continue;
      const p = at(q, w - 0.84); // its back stands along the back edge
      if (roofed(p, ROOFED)) break;
      if (signs.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 3) || ends.some((e) => Math.abs(e.rx * q.rx + e.rz * q.rz) < 0.997)) continue; // not in a bend
      if (![0.95, 1.5, 2, w].every((d) => along.every((e) => { const c = at(e, d); return clearHere(c.x, c.z, 0, 0); }))) continue;
      roofs.push([p.x, p.z]);
      shelters.push({ ...p, rot: Math.atan2(-q.rx, -q.rz) });
      break;
    }
  }
  if (shelters.length) ctx.streetDetails?.addShelters?.(shelters);
  const post = { kind: 'stop', parts: [[0, 0, 0, 0, 0.055]] };
  ctx.posts.push({ ...post, items: signs.filter((p) => !p.high) }, { ...post, items: signs.filter((p) => p.high), onDeck: true, shade: [] });
  ctx.stats.stopSigns = { signs: signs.length, shelters: shelters.length };
}

/** Place on a track, with the direction to the right of travel. */
export function pointAt(e, s) {
  const { pts: p, cum } = e;
  let k = 1;
  while (k < cum.length - 1 && cum[k] < s) k++;
  const l = cum[k] - cum[k - 1] || 1, f = (s - cum[k - 1]) / l;
  const dx = (p[2 * k] - p[2 * k - 2]) / l, dz = (p[2 * k + 1] - p[2 * k - 1]) / l;
  return { x: p[2 * k - 2] + dx * l * f, z: p[2 * k - 1] + dz * l * f, rx: -dz, rz: dx };
}

/** Kerb face, top and back edge; both ends slope down to the ground. `plat` = metres from the kerb, along, 1 on upright faces. */
function strip(THREE, rows, w, H, pieces) {
  const pos = [], nor = [], plat = [], idx = [], last = rows.length - 1;
  for (let i = 0; i <= last; i++) {
    const q = rows[i];
    const up = Math.min(1, (Math.min(i, last - i) * STEP) / RAMP);
    const at = (o, y, nx, ny, upright) => {
      const x = q.x + q.rx * (q.face + o), z = q.z + q.rz * (q.face + o);
      // Follows the ground, so the pools of lamplight (sky-lamps.js, 0.32 above it) stay on top.
      const ground = H(x, z), top = Math.max(ground, q.base ?? -Infinity) + 0.02 + (TOP - 0.02) * up;
      pos.push(x, y ? top : ground - 0.15, z);
      nor.push(q.rx * nx, ny, q.rz * nx);
      plat.push(upright ? y * 0.3 : o, q.d, upright);
    };
    at(0, 0, -1, 0, 1); at(0, 1, -1, 0, 1);
    at(0, 1, 0, 1, 0); at(w, 1, 0, 1, 0);
    at(w, 1, 1, 0, 1); at(w, 0, 1, 0, 1);
  }
  for (let i = 0; i < last; i++) {
    const a = (i * 6 + 2) * 3;
    pieces.add(pos.slice(a, a + 3), pos.slice(a + 18, a + 21), rows[i].rx, rows[i].rz, w, 0, 0, pos[a + 4], pos[a + 22]);
  }
  for (let i = 0; i < last; i++) for (const k of [0, 2, 4]) {
    const a = i * 6 + k, b = a + 6;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('plat', new THREE.Float32BufferAttribute(plat, 3));
  g.setIndex(idx);
  return g;
}

/** Tube railing along the points of a run, a post with a ball on top every other metre, and wire mesh between the tubes. */
function fence(THREE, run) {
  const parts = [], up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), turn = new THREE.Quaternion();
  const bar = (p, q, r, sides) => {
    a.set(...p); b.set(...q);
    const len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
    parts.push(new THREE.CylinderGeometry(r, r, len, sides, 1, true).applyQuaternion(turn.setFromUnitVectors(up, b.sub(a).normalize())).translate(mid.x, mid.y, mid.z));
  };
  const last = run.length - 1, stops = [];
  for (let i = 0; i < last; i += POST_STEP) stops.push(i);
  if (last - stops[stops.length - 1] < POST_STEP && stops.length > 1) stops.pop(); // no short bay at the end
  stops.push(last);
  const pos = [], uv = [], idx = [];
  stops.forEach((i, k) => {
    const p = run[i];
    bar([p.x, p.y - 0.3, p.z], [p.x, p.y + RAIL_TOP + 0.06, p.z], 0.03, 7);
    parts.push(new THREE.SphereGeometry(0.048, 8, 6).translate(p.x, p.y + RAIL_TOP + 0.09, p.z));
    if (!k) return;
    const q = run[stops[k - 1]], len = Math.hypot(p.x - q.x, p.z - q.z), n = pos.length / 3;
    for (const h of [RAIL_TOP, 0.16]) bar([q.x, q.y + h, q.z], [p.x, p.y + h, p.z], 0.021, 6);
    for (const [e, u] of [[q, 0], [p, len]]) for (const h of [0.16, RAIL_TOP]) { pos.push(e.x, e.y + h, e.z); uv.push(u, h - 0.16); }
    idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return [mergeGeometries(parts), g];
}

/** Black welded wire, 5 cm by 5: from afar it becomes an even grey veil instead of flicker. */
function wire(THREE) {
  const m = new THREE.MeshBasicMaterial({ color: '#0d0f0f', transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.name = 'platform-railing-wire';
  m.defines = { USE_UV: '' };
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <alphamap_fragment>', `
      vec2 px = max(fwidth(vUv), vec2(1e-5)), off = (0.5 - abs(fract(vUv / 0.05) - 0.5)) * 0.05; // metres to the nearest wire
      vec2 line = clamp((0.0025 + px * 0.5 - off) / px, 0.0, 1.0) * min(vec2(1.0), 0.005 / px + step(px, vec2(0.005)));
      line = mix(line, vec2(0.1), smoothstep(0.015, 0.035, px));
      diffuseColor.a *= 1.0 - (1.0 - line.x) * (1.0 - line.y);`);
  };
  return m;
}

/** Granite kerb, a pale ribbed strip to feel with a cane, concrete slabs. Patterns fade where finer than a pixel. */
function paving(THREE, photo) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.name = 'tram-platform';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 plat; varying vec3 vPlat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlat = plat;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPlat;
${photo.glsl}
Photo laid = PHOTO_NONE;
vec2 laidX, laidY;
float platHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float platNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f);
  return mix(mix(platHash(i), platHash(i + vec2(1, 0)), f.x), mix(platHash(i + vec2(0, 1)), platHash(i + 1.0), f.x), f.y); }
float platJoint(vec2 q, vec2 size, float w, float px) { // 1 in the joints between slabs, evened out from afar
  vec2 e = (0.5 - abs(fract(q) - 0.5)) * size; float a = max(px, 0.004);
  return max(1.0 - smoothstep(w, w + a, e.x), 1.0 - smoothstep(w, w + a, e.y)) * clamp(1.3 - px / 0.05, 0.0, 1.0);
}`).replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 at = vPlat.xy; float px = max(length(fwidth(at)), 1e-4), u = at.x;
  float fine = clamp(1.4 - px / 0.02, 0.0, 1.0), broad = platNoise(at * vec2(1.1, 0.7)), speck = mix(0.5, platHash(floor(at / 0.012)), fine);
  laidX = dFdx(at); laidY = dFdy(at);
  if (photoOn > 0.0 && (u < 0.3 || u >= 0.7 || vPlat.z > 0.5)) { // the guide strip stays drawn
    bool kerb = u < 0.3 || vPlat.z > 0.5;
    vec2 fit = vec2(1.0, kerb ? 0.9 : 1.0);
    laid = photoPick(kerb ? 1 : 0, (at - vec2(kerb ? 0.0 : 0.7, 0.0)) * fit, laidX * fit, laidY * fit);
    speck = mix(speck, 0.5, photoOn);
  }
  vec3 c;
  if (u < 0.3 || vPlat.z > 0.5) { // kerb stones, a metre each
    vec2 q = vec2(0.5, at.y);
    c = mix(vec3(0.43, 0.42, 0.40), vec3(0.58, 0.565, 0.54), platHash(vec2(floor(q.y), 3.0)) * 0.5 + speck * 0.5);
    c *= 1.0 - 0.55 * platJoint(q, vec2(1.0), 0.006, px);
    c *= 1.0 - 0.4 * (1.0 - smoothstep(0.004, 0.012 + px, abs(u - 0.3))) * (1.0 - step(0.5, vPlat.z));
  } else if (u < 0.7) { // guide strip
    float rib = mix(0.5, smoothstep(0.25, 0.45, abs(fract(u / 0.067) - 0.5)), clamp(1.4 - px / 0.025, 0.0, 1.0));
    c = vec3(0.74, 0.73, 0.69) * (1.0 - 0.28 * rib) * (0.92 + 0.12 * speck);
    c *= 1.0 - 0.4 * platJoint(vec2(0.5, at.y / 0.4), vec2(1.0, 0.4), 0.004, px);
  } else {
    vec2 q = vec2((u - 0.7) / 0.35, at.y / 0.35); q.y += photoOn > 0.5 ? 0.0 : 0.5 * mod(floor(q.x), 2.0); // the photographed ones lie in straight rows
    c = mix(vec3(0.40, 0.385, 0.36), vec3(0.53, 0.51, 0.475), platHash(floor(q)) * 0.55 + speck * 0.45);
    c *= 1.0 - 0.45 * platJoint(q, vec2(0.35), 0.004, px);
  }
  c *= 0.82 + 0.26 * broad;                                                  // damp and dirt
  vec2 g = floor(at / 0.3), o = vec2(platHash(g + 7.0), platHash(g + 19.0)) * 0.24 + 0.03; // chewing gum
  c *= 1.0 - 0.4 * step(0.72, platHash(g + 31.0)) * fine * (1.0 - smoothstep(0.011, 0.016 + px, length(at - g * 0.3 - o)));
  if (vPlat.z > 0.5) c *= 0.8;
  diffuseColor.rgb = c * mix(vec3(1.0), laid.tint, photoOn);
}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (dot(laid.tilt, laid.tilt) > 1e-4) normal = photoBend(normal, -vViewPosition, laidX, laidY, laid.tilt * photoOn);');
  };
  return m;
}
