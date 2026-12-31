// The parking bays that the map has as areas of their own, beside streets and where no aisle is mapped: public/data/bays.json, from
// pipeline/bays.py. This file finds out which side they are driven into from, paves them up to the carriageway and paints and fills them;
// src/traffic/parked.js draws all that with its own bays, and street-details.js leaves out the kerb and the pavement in front (ctx.bays).
import { distSqToSegment, hash01, pointInRing, rng } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { fillKey } from '../traffic/car-park-fill.js';
import { fillHogsboDeck } from '../traffic/hogsbo-deck.js';
import { fillKungstorget, onKungstorget } from '../traffic/kungstorget.js';
import { fillQuay, onQuay, quayGround } from '../traffic/quay-row.js';
import { fillSkanstorget, onSkanstorget } from '../traffic/skanstorget.js';
import { ASIDE, surveyLines } from '../traffic/survey-lines.js';
import { KERBED } from '../core/road-width.js';
import { nearKerb } from '../core/near-kerb.js';

const NO_CARS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway']);
const BESIDE = 2.7, NEAR = 4;    // m from the carriageway to the bays: up to this they lie right at it, along streets with a pavement and along others
const OUT = 1.6;                 // m: as far as a row moves back where the street of the game is wider than the real one
const SHORTER = 1, NARROWER = 0.25; // m that bays lose at most between a wall and the street, side by side and end to end: there are cars that fit
const NOSE = 0.2; // m that a row moved off the street stays behind its edge: a long car sticks out of its bay a little
const SIDES = Array.from({ length: 16 }, (_, i) => i / 7.5 - 1).flatMap((b) => [[0.9, b * 0.97], [-0.9, b * 0.97]]); // points along a car's sides, in halves of its width and length, closer together than a parapet is thick (0.3 m): its corners can lie beyond one
const TRACK = 1.7;               // m from the middle of a track: a tram is 2.65 m wide
const LINE = 5;                  // m, the painted lines of parked.js
const LIFT = 0.08;               // m, as parked.js

const drivable = (s) => !NO_CARS.has(s.cls) && !s.bridge && !s.tunnel;

export default {
  name: 'parking-bays',
  order: 60.5, // after the traffic, before car-meets.js, whose cars have the last word
  init(ctx) {
    if (!ctx.parking) return;
    ctx.baysComing = true; // until ctx.bays is there, or it is certain that it won't be
    let data = null, tracks = null, asked = false, job = null;
    ctx.onUpdate(() => {
      if (!ctx.baysComing) return;
      if (!asked) { // not before the game runs: the start must not wait for it
        asked = true;
        fetch(`${import.meta.env.BASE_URL}data/bays.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
          .then((d) => ctx.load('roads').then(({ segments }) => { tracks = tracksOf(segments); data = d.rows; }))
          .catch((e) => { console.warn(`[parking-bays] ${e.message}`); ctx.baysComing = false; });
      }
      if (!data) return;
      job ??= arrange(ctx, data, tracks);
      ctx.spare(() => { const { done, value } = job.next(); if (done) { ctx.bays = value; ctx.baysComing = false; } return done || value === 'wait'; });
    });
    ctx.parking.push(function* (cars, pick, found) { if (ctx.bays) yield* fill(ctx, cars, pick, found); });
  },
};

/** Generator: every row with its front, and ctx.bays: { rows, mouth(x, z): no kerb and no pavement here, on(x, z): the asphalt of a row, bare(x, z): a kerb but no pavement }. */
function* arrange(ctx, data, tracks) {
  const rows = [], mouths = new Grid(20), laid = new Grid(20), within = (grid) => (x, z) => grid.at(x, z).some((q) => pointInRing(x, z, q));
  const survey = yield* surveyLines(ctx);
  let count = 0;
  for (const [x0, y0, x1, y1, n, long10, wide10, turn] of data) {
    if (++count % 20 === 0) yield;
    const a = (turn * Math.PI) / 180, lx = Math.cos(a), lz = -Math.sin(a); // l: along the bays
    let long = long10 / 10, wide = wide10 / 10;
    let dx = (x1 - x0) / 10, dz = -(y1 - y0) / 10;
    const span = Math.hypot(dx, dz), step = n > 1 ? span / (n - 1) : wide;
    if (n > 1) { dx /= span; dz /= span; } else { dx = -lz; dz = lx; }
    const lined = Math.abs(dx * lx + dz * lz) > 0.75; // end to end along the street, or side by side
    let nx = -dz, nz = dx; // from the front to the back
    const across = Math.abs(nx * lx + nz * lz);
    let half = lined ? wide / 2 : (long * across + wide * Math.sqrt(Math.max(0, 1 - across * across))) / 2;
    const cx = (x0 + x1) / 20, cz = -(y0 + y1) / 20;
    if (onQuay(cx, cz) || onSkanstorget(cx, cz) || onKungstorget(cx, cz)) continue; // quay-row.js, skanstorget.js and kungstorget.js have them
    const edge = (x, z) => { const r = nearKerb(ctx, x, z, 14, drivable); return r ? { gap: r.dist - (r.seg.width || 4) / 2, seg: r.seg } : null; };
    const one = edge(cx - nx * half, cz - nz * half), two = edge(cx + nx * half, cz + nz * half);
    if (two && (!one || two.gap < one.gap)) { nx = -nx; nz = -nz; }
    // The survey's walls, fences and hedges. pushed: m that a bay moves away from one behind it, which is `side` 1, or before it, -1.
    const pushed = (x, z, side = 1) => {
      const turned = lx * nx + lz * nz < 0 ? -side : side, [bx, bz, deep, broad] = lined ? [nx * side, nz * side, wide, long] : [lx * turned, lz * turned, long, wide]; // b: from the front of a bay to its back
      return survey.pushed(x - (bx * deep) / 2, z - (bz * deep) / 2, bx, bz, deep, broad) * (bx * nx + bz * nz) * side;
    };
    const cut = (side) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step).filter((e) => pushed(cx + dx * e, cz + dz * e, side) === Infinity).length;
    if (cut(1) > n / 2 && cut(-1) < cut(1)) { nx = -nx; nz = -nz; } // it stands between them and that street: nobody drives in from there
    // Bay by bay: many rows follow a bend.
    const bays = [];
    let into = 0;
    for (let i = 0; i < n; i++) {
      const along = (i - (n - 1) / 2) * step, x = cx + dx * along, z = cz + dz * along, e = edge(x - nx * half, z - nz * half);
      const at = e && e.gap < (KERBED.has(e.seg.cls) ? BESIDE : NEAR) ? e.gap : null;
      if (at !== null) into = Math.max(into, -at);
      bays.push({ x, z, gap: at });
    }
    if (into > OUT) continue; // the street of the game covers them
    if (into > 0) into += NOSE;
    // The row moves away from a wall right behind it, as far as there is room in front. Is that too little, as the street of the game is wider, the bays get shorter, if it is so for a third of them. One with a wall further in is left out.
    const room = Math.max(0, Math.min(ASIDE, ...bays.map((b) => (b.gap === null ? ASIDE : b.gap + into - NOSE))));
    const needs = bays.map((b) => pushed(b.x + nx * into, b.z + nz * into)), tight = needs.filter((by) => by > room && by <= room + (lined ? NARROWER : SHORTER));
    const by = Math.max(0, ...needs.filter((by) => by <= room), ...(tight.length >= n / 3 ? tight : [])), less = Math.max(0, by - room);
    into -= by - less / 2; // the front of shorter ones stays where it is
    if (lined) wide -= less; else long -= less / across;
    half -= less / 2;
    for (const b of bays) { b.x += nx * into; b.z += nz * into; if (b.gap !== null) b.gap += into + less / 2; }
    for (const b of bays) b.free = !pushed(b.x, b.z) && clear(ctx, tracks, b, lx, lz, long, wide);
    const row = { key: fillKey([x0, y0, x1, y1]), bays, dx, dz, nx, nz, lx, lz, long, wide, step, half, lined };
    rows.push(row);
    for (const q of split(row).flatMap(quadsOf)) {
      const xs = [q[0], q[2], q[4], q[6]], zs = [q[1], q[3], q[5], q[7]];
      for (const grid of q.open ? [laid, mouths] : [laid]) grid.insert(q, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));
    }
  }
  const quay = quayGround(ctx);
  for (const q of quay) mouths.insert(q, Math.min(q[0], q[2], q[4], q[6]), Math.min(q[1], q[3], q[5], q[7]), Math.max(q[0], q[2], q[4], q[6]), Math.max(q[1], q[3], q[5], q[7]));
  return { rows, quay, bare: onSkanstorget, on: within(laid), mouth: (x, z) => onKungstorget(x, z) || within(mouths)(x, z) };
}

/** Rails on the ground, for trams and trains. */
function tracksOf(segments) {
  const grid = new Grid(20);
  for (const { t, tu, lv, br, p } of segments) if (t === 'rail' && !tu && !br && !(lv > 0)) for (let i = 0; i + 3 < p.length; i += 2) {
    const l = [p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10];
    grid.insert(l, Math.min(l[0], l[2]) - TRACK, Math.min(l[1], l[3]) - TRACK, Math.max(l[0], l[2]) + TRACK, Math.max(l[1], l[3]) + TRACK);
  }
  return grid;
}

/** Is there room for a bay: no house, no water, no track and no other street? */
function clear(ctx, tracks, { x, z }, lx, lz, long, wide) {
  for (const u of [-0.45, 0, 0.45]) for (const w of [-0.42, 0, 0.42]) {
    const ax = x + lx * long * u - lz * wide * w, az = z + lz * long * u + lx * wide * w;
    if (ctx.blockedAt(ax, az) || tracks.at(ax, az).some((l) => distSqToSegment(ax, az, ...l) < TRACK * TRACK)) return false;
    const r = ctx.nearestRoad(ax, az, 7, drivable);
    if (r && r.dist < (r.seg.width || 4) / 2 - 0.1) return false;
  }
  const roof = ctx.roofAt?.(x, z);
  return !roof || !!roof.bays; // the open ground floor of a parking house has its own
}

/** The asphalt of a row: four corners for every stretch as far from the carriageway, from under its edge to just behind the bays. */
function quadsOf({ bays, dx, dz, nx, nz, step, half }) {
  const quads = [], reach = ({ gap }) => (gap === null ? 0.15 : gap + 0.4);
  for (let i = 0; i < bays.length;) {
    let j = i, front = reach(bays[i]);
    while (j + 1 < bays.length && (bays[j + 1].gap === null) === (bays[i].gap === null) && Math.abs(reach(bays[j + 1]) - reach(bays[i])) < 0.35) front = Math.max(front, reach(bays[++j]));
    const at = (b, along, deep) => [b.x + dx * along + nx * deep, b.z + dz * along + nz * deep], end = step / 2 + 0.1;
    const q = [...at(bays[i], -end, -half - front), ...at(bays[j], end, -half - front), ...at(bays[j], end, half + 0.15), ...at(bays[i], -end, half + 0.15)];
    q.open = bays[i].gap !== null;
    quads.push(q);
    i = j + 1;
  }
  return quads;
}

/** Generator: asphalt, lines and cars, into the lists of parked.js. */
function* fill(ctx, cars, pick, found) {
  const ground = ctx.groundAt ?? ctx.heightAt, me = ctx.player.position, have = new Grid(20), inside = (g, x, z) => g.at(x, z).some((q) => pointInRing(x, z, q));
  const solid = (x, z) => ctx.postAt?.(x, z, 0.5), stats = { bays: 0, cars: 0, atStreet: 0 };
  for (const q of found.rows) have.insert(q, Math.min(q[0], q[2], q[4], q[6]), Math.min(q[1], q[3], q[5], q[7]), Math.max(q[0], q[2], q[4], q[6]), Math.max(q[1], q[3], q[5], q[7]));
  const docks = ctx.bikeShare?.stations ?? [], paths = (s) => NO_CARS.has(s.cls) && !s.bridge && !s.tunnel;
  const parked = new Grid(8), inBox = (o, x, z) => { const a = x - o.x, b = z - o.z; return Math.abs(a * o.c - b * o.s) < o.w && Math.abs(a * o.s + b * o.c) < o.l; };
  for (const { x, z, rot, type } of cars) parked.insert({ x, z, s: Math.sin(rot), c: Math.cos(rot), w: type.width / 2, l: type.length / 2 }, x, z, x, z);
  let k = 0;
  for (const row of ctx.bays.rows) {
    if (++k % 4 === 0) yield;
    // By its place, not its number: a row put into bays.json or taken out leaves the cars of all others as they are.
    const { dx, dz, nx, nz, lx, lz, long, wide, step, lined } = row, random = rng(Math.floor(hash01(`bays ${row.key}`) * 2 ** 32)), busy = found.filled(row.key) ?? 0.35 + 0.5 * random();
    for (const b of row.bays) { // those along an aisle and the bike-share stations were there first
      if (b.free && (docks.some((s) => Math.hypot(s.x - b.x, s.z - b.z) < s.halfLen + 3.2) || [-0.45, 0, 0.45].some((u) => inside(have, b.x + lx * long * u, b.z + lz * long * u)))) b.free = false;
    }
    for (const part of split(row)) for (const q of quadsOf(part)) found.rows.push(q);
    row.bays.forEach((b, i) => {
      if (!b.free) return;
      stats.bays++;
      if (b.gap !== null) stats.atStreet++;
      const [ex, ez, size] = lined ? [nx, nz, wide] : [lx, lz, long]; // the lines run between neighbours
      for (const o of row.bays[i - 1]?.free ? [1] : [-1, 1]) {
        const x = b.x + (dx * o * step) / 2, z = b.z + (dz * o * step) / 2, s = size / 2, y0 = ground(x + ex * s, z + ez * s), y1 = ground(x - ex * s, z - ez * s);
        found.lines.push({ x, y: (y0 + y1) / 2, z, rot: Math.atan2(ex, ez), pitch: Math.atan2(y1 - y0, size), long: size / LINE });
      }
      if (random() > busy || Math.hypot(b.x - me.x, b.z - me.z) < 6) return;
      let car = pick(random);
      for (let t = 0; t < 12 && (car.type.length > long + 0.3 || car.type.width > wide - 0.3); t++) car = pick(random);
      const { type, paint } = car;
      if (type.length > long + 0.3 || type.width > wide - 0.3) return;
      const back = !lined && lx * nx + lz * nz < 0 ? -1 : 1, over = Math.max(0, type.length - long) / 2; // over: too long ones stick out in front
      const x = b.x - (lined ? 0 : lx * back * over), z = b.z - (lined ? 0 : lz * back * over);
      const nose = lined ? (nx * -lz + nz * lx > 0 ? 1 : -1) : random() < 0.72 ? back : -back; // along the street with the traffic, which keeps to the right
      const rot = Math.atan2(lx * nose, lz * nose) + (random() - 0.5) * 0.05, s = Math.sin(rot), c = Math.cos(rot), f = type.wheelbase / 2;
      for (const u of [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45]) for (const w of [-0.35, 0, 0.35]) if (solid(x + s * type.length * u + c * type.width * w, z + c * type.length * u - s * type.width * w)) return; // so close together that no thin stem stands between them
      if (ctx.nearestRoad(x, z, 1.8, paths)) return;
      // The corners stay out of walls, goods and streets; sometimes a bay was mapped twice, a little apart.
      const w = type.width / 2, l = type.length / 2, corner = (a, b) => [x + a * w * c + b * l * s, z - a * w * s + b * l * c];
      if ([[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const [ax, az] = corner(a, b), q = ctx.nearestRoad(ax, az, 7, drivable); return ctx.blockedAt(ax, az) || (q && q.dist < (q.seg.width || 4) / 2 - 0.05); })) return;
      if (SIDES.some(([a, b]) => ctx.blockedAt(...corner(a, b)))) return;
      const near = parked.near(x, z, 3.5);
      if (near.some((o) => Math.hypot(o.x - x, o.z - z) < 1.95 || inBox(o, ...corner(0.9, 0.9)) || inBox(o, ...corner(-0.9, 0.9)) || inBox(o, ...corner(0.9, -0.9)) || inBox(o, ...corner(-0.9, -0.9)))) return;
      const front = ground(x + s * f, z + c * f), rear = ground(x - s * f, z - c * f), left = ground(x + c * 0.8, z - s * 0.8), right = ground(x - c * 0.8, z + s * 0.8);
      if (Math.abs(front - rear) > 0.5 || Math.abs(left - right) > 0.3) return;
      parked.insert({ x, z, s, c, w, l }, x, z, x, z);
      cars.push({ x, z, y: (front + rear) / 2, rot, pitch: -Math.atan2(front - rear, 2 * f), roll: Math.atan2(left - right, 1.6), type, paint, looks: random() });
      stats.cars++;
    });
  }
  for (const q of ctx.bays.quay) found.rows.push(q);
  fillQuay(ctx, cars, pick, found, rng(47));
  yield;
  fillSkanstorget(ctx, cars, pick, found, rng(53));
  yield;
  fillKungstorget(ctx, cars, pick, found, rng(59));
  fillHogsboDeck(ctx, cars, pick, found, rng(61));
  ctx.stats.bays = stats;
}

/** The stretches of a row where the bays are free. */
function split(row) {
  const parts = [];
  let bays = [];
  for (const b of [...row.bays, null]) {
    if (b?.free) bays.push(b);
    else { if (bays.length) parts.push({ ...row, bays }); bays = []; }
  }
  return parts;
}
