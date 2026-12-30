// The other cyclists behave: at busy cycle paths some are about, they stay on the path, keep right, stop for cars and trams, ride through
// nobody and nothing, and nobody stands still for good. Watches three minutes of game time at each place. Draws nothing.
// Build first (npm run build). Usage: node tests/cyclists.mjs [outDir] [--list]
// run-all: 95 s
import { readFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';
import { cycleNetwork } from '../src/cyclists/network.js';
import { newRider, think, move } from '../src/cyclists/riders.js';

const PLACES = [['Hisingsbron', -60, -1010, 5], ['Skånegatan', 390, 900, 2], ['Järntorget', -1000, 1200, 2], ['under the E6 by Örgryte', 1680, 1040, 1], ['the lights at (490, -735)', 490, -735, 1]]; // the fourth with traffic overhead that is no reason to stop; and how many ride there at least, on average
const LONGEST = 60; // seconds that somebody stands: a red light takes 17.5
const ASTRAY = 1;   // m beside the path, nowhere more than this
let failed = 0;
const list = process.argv.includes('--list');
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
const sum = { poses: 0, off: 0, left: 0, wall: 0, car: 0, each: 0, foot: 0, post: 0, jump: 0, crossed: 0, red: 0 }, where = [];

const others = (row, r) => row.filter((o) => o !== r).map((o) => ({ x: o.x, z: o.z, vx: Math.sin(o.h) * o.v, vz: Math.cos(o.h) * o.v, room: 0.36, who: o }));
const z60 = (r) => r.z > 60 && r.z < 72; // on the crossing of that test
/** Metres that r is beside the path it rides, less than 0 on it, and whether it is on the left half of one where there is a right one: of the piece that r is on, not of one that ended behind r. */
function beside(r) {
  let best = Infinity, left = false, past = Infinity, near = Infinity;
  for (const { xz, mid, half, base } of r.route.slice(0, 4)) for (let k = 0; k + 3 < xz.length; k += 2) {
    const [ax, az, bx, bz] = xz.subarray(k, k + 4), l = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / l, uz = (bz - az) / l;
    const on = (r.x - ax) * ux + (r.z - az) * uz, t = Math.max(0, Math.min(l, on)), d = Math.hypot(r.x - ax - ux * t, r.z - az - uz * t) - Math.abs(mid) - half, beyond = Math.abs(on - t);
    best = Math.min(best, d);
    if (d <= 0.5 && (beyond < past || (beyond === past && d < near))) { past = beyond; near = d; left = base > mid && (r.z - az) * ux - (r.x - ax) * uz < mid - 0.2; }
  }
  return [best, left];
}
{ // Just past where a divided path runs on, round a slight bend, as one of 2.6 m without a side for people on foot: as at (1861, 1014), where many wait for the cars.
  const path = (xz, mid, half) => ({ xz: Float32Array.from(xz), mid, half, base: mid + half * 0.5 }), route = [path([-7.1, -2.8, 0, 0], 0.99, 1.31), path([0, 0, 6.1, 1], 0, 1.3)];
  const side = (x, right) => beside({ x: x - 0.16 * right, z: 0.16 * x + right, route })[1], at = [0.4, 0.8, 1.2, 2, 4];
  const wrong = at.filter((x) => side(x, 0.7)), missed = at.filter((x) => !side(x, -0.7));
  check('left and right are told apart where paths meet', !wrong.length && !missed.length, `on the right, but called left: ${wrong.length} of ${at.length}; on the left, but not seen: ${missed.length}`);
}
{ // Everywhere in the city, without anybody else: 1500 of them for two minutes each.
  let seed = 7, all = 0, off = 0, left = 0, worst = 0, there = '';
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; }, at = {};
  const steps = cycleNetwork(JSON.parse(readFileSync('public/data/roads.json')).segments);
  let done;
  do done = steps.next(); while (!done.done);
  const { edges } = done.value;
  for (let n = 0; n < 1500; n++) {
    const e = edges[Math.floor(random() * edges.length)], r = newRider(e, random() * e.len, random);
    for (let i = 0; i < 2400; i++) {
      if (i % 6 === 0) think(r, [], [], () => false);
      move(r, 0.05, 5, random);
      if (i % 5) continue;
      const [away, wrong] = beside(r);
      all++;
      if (away > worst) { worst = away; there = `${Math.round(r.x)} ${Math.round(r.z)}`; }
      if (away > 0.5) { off++; const w = `${Math.round(r.x / 10) * 10} ${Math.round(r.z / 10) * 10}`; at[w] = (at[w] || 0) + 1; } else if (wrong) left++;
    }
  }
  const km = edges.reduce((a, e) => a + e.len, 0) / 2000;
  check('every path can be ridden', (100 * off) / all < 0.5 && (100 * left) / all < 2, `${km.toFixed(0)} km; ${((100 * off) / all).toFixed(2)}% beside the path, at most 0.5%, ${((100 * left) / all).toFixed(2)}% on the left, at most 2%`);
  check('nobody loses the way in a bend', worst < ASTRAY, `${worst.toFixed(1)} m beside the path at most (${there}), limit ${ASTRAY}`);
  if (list) console.log(Object.entries(at).sort((a, b) => b[1] - a[1]).slice(0, 15).map((w) => w.join(': ')).join(', '));
}

{ // Alone on a straight path, over a crossing that is green for 6.5 of 24 seconds: from every distance, at every moment and speed.
  const path = { xz: Float32Array.from([0, 0, 0, 900]), cum: Float32Array.from([0, 900]), len: 900, own: true, mid: 0, half: 1, base: 0, to: [] };
  const wrong = (t) => { const s = t % 24; return s <= 12.5 ? Math.min(12.5 - s, s + 5) : Math.max(0, s - 19); }; // seconds from the nearest green
  let runs = 0, over = 0, worst = 0, stopped = 0;
  for (const from of [10, 20, 35, 50]) for (let start = 0; start < 24; start += 0.5) for (const pace of [4.2, 5, 6]) {
    const r = newRider(path, from, () => 0.5);
    r.v = pace; runs++;
    for (let f = 0, on = false; f < 3000; f++) {
      const t = start + f / 60;
      if (f % 6 === 0) think(r, [], [], () => false, (x, z, dx, dz, later) => (z > 60 && z < 72 ? { green: wrong(t + later) === 0, phase: 0 } : null));
      move(r, 1 / 60, pace, () => 0.5);
      if (z60(r) && !on) { on = true; over++; worst = Math.max(worst, wrong(t)); }
      if (z60(r) && r.z > 61 && r.v < 0.5) { stopped++; break; }
    }
  }
  check('nobody rides over a red light', worst < 1 && over === runs && !stopped, `${over} of ${runs} got across, at most ${worst.toFixed(1)} s from green, limit 1; ${stopped} stopped on the street`);
  { // The path turns sharply right before a crossing, as at (479, -770): whoever cuts that corner is on the crossing sooner than the path is, and closer to it than the path is long. Also at 20 frames a second.
    const line = (xz) => { const cum = [0]; for (let k = 2; k < xz.length; k += 2) cum.push(cum.at(-1) + Math.hypot(xz[k] - xz[k - 2], xz[k + 1] - xz[k - 1])); return { xz: Float32Array.from(xz), cum: Float32Array.from(cum), len: cum.at(-1), own: true, mid: 1, half: 1.3, base: 1.6, to: [] }; };
    const round = line([440, -757, 458.7, -763.9, 463.2, -765.4, 467.9, -767.4, 471.7, -768.5, 475.5, -769.9, 477.3, -770.7, 479.5, -772.1]), over = line([479.5, -772.1, 483.3, -766.8, 485.1, -764.3, 488.9, -759.6, 520, -720]);
    round.to = [over];
    const crosses = (x, z, dx, dz) => Math.abs((x - 483.3) * 0.816 - (z + 766.8) * 0.578) < 4 && Math.abs((z + 766.8) * 0.816 + (x - 483.3) * 0.578) < 5.09 && Math.abs(dx * 0.816 - dz * 0.578) < 0.8;
    let runs = 0, across = 0, red = 0;
    for (const fps of [60, 20]) for (let start = 0; start < 24; start += 0.5) for (const pace of [4.2, 5, 6]) {
      const r = newRider(round, 5, () => 0.5);
      r.v = pace; runs++;
      for (let f = 0; f < 3000; f++) {
        const t = start + f / fps;
        if (f % 6 === 0) think(r, [], [], () => false, (x, z, dx, dz, later) => (crosses(x, z, dx, dz) ? { green: wrong(t + later) === 0, phase: 0 } : null));
        move(r, 1 / fps, pace, () => 0.5);
        if (crosses(r.x, r.z, Math.sin(r.h), Math.cos(r.h))) { across++; if (wrong(t) >= 1) red++; break; }
      }
    }
    check('nor over one right behind a corner', across === runs && !red, `${across} of ${runs} got across, ${red} of them at red`);
  }
  let close = Infinity, waited = 0;
  for (const gap of [2, 3, 4, 6]) for (const pace of [4.2, 5, 6]) { // three in a row, the ones behind faster, at a light that stays red
    const row = [0, 1, 2].map((i) => Object.assign(newRider(path, 40 - i * gap, () => 0.5), { v: pace, pace: pace + i * 0.5, seed: i }));
    for (let f = 0; f < 1800; f++) for (const r of row) {
      if ((f + r.seed) % 6 === 0) think(r, others(row, r), [], () => false, (x, z) => (z > 60 && z < 72 ? { green: false, phase: 0 } : null));
      move(r, 1 / 60, r.pace, () => 0.5);
      if (f > 1200) for (const o of row) if (o !== r) close = Math.min(close, Math.hypot(o.x - r.x, o.z - r.z));
    }
    waited += row.filter((r) => r.v < 0.1 && r.z < 61).length;
  }
  const inside = (row) => row.some((r) => row.some((o) => o !== r && Math.hypot(o.x - r.x, o.z - r.z) < 0.45));
  let level = 0, pairs = 0;
  for (const half of [1, 1.5]) for (const aside of [0, 0.3, 0.6]) for (const lead of [0, 0.2, 0.4, 0.6]) for (const first of [0, 1]) for (const pace of [4.2, 5.5]) { // two at the same pace, side by side, before a red light
    const wide = { ...path, half, base: half / 2 };
    const row = [0, 1].map((i) => Object.assign(newRider(wide, 35 - i * lead, () => 0.5), { v: pace, seed: i ^ first, shift: i * aside, to: i * aside }));
    let long = 0;
    for (let f = 0; f < 1200; f++) {
      for (const r of row) {
        if ((f + 3 * r.seed) % 6 === 0) think(r, others(row, r), [], () => false, (x, z) => (z > 60 && z < 72 ? { green: false, phase: 0 } : null));
        move(r, 1 / 60, pace, () => 0.5);
      }
      if (f > 180 && inside(row)) long++;
    }
    pairs++;
    if (long) level++;
  }
  check('of two side by side one falls back', !level, `${level} of ${pairs} are still inside each other after 3 s`);
  let walked = 0, queues = 0;
  for (const aside of [0.7, 0.9, 1.1]) for (const lead of [-0.4, -0.2, 0, 0.2, 0.4]) for (const first of [0, 1]) for (const to of [0, 1]) for (const beyond of [0, 0.9]) { // two side by side in a queue as wide as the path; one was about to move over to where the other stands now, or beyond
    const wide = { ...path, half: 2, base: 1 }, shifts = [0, aside], front = [-0.6, 0.2, 1, 1.8].map((shift) => ({ x: shift - 1, z: 37, vx: 0, vz: 0, room: 0.5 }));
    const row = shifts.map((shift, i) => Object.assign(newRider(wide, i ? 35 - 2.5 + lead : 35 - 2.5, () => 0.5), { x: shift - 1, v: 0, seed: i ^ first, shift, to: i === to ? shifts[1 - i] + (i ? -beyond : beyond) : shift }));
    let close = false;
    for (let f = 0; f < 114; f++) { // for as long as they wait: later they push past
      for (const r of row) { if ((f + 3 * r.seed) % 6 === 0) think(r, [...front, ...others(row, r)], [], () => false); move(r, 1 / 60, 4.2, () => 0.5); }
      close ||= inside(row);
    }
    queues++;
    if (close) walked++;
  }
  check('in a queue nobody walks sideways into whoever stands beside', !walked, `${walked} of ${queues}`);
  let near = Infinity;
  for (const deg of [50, 80, 100, 120]) for (const side of [1, -1]) for (const behind of [0, 1, 2, 3]) for (const pace of [4.2, 5, 6]) for (const from of [[59, 25], [50, 40], [40, 50]]) { // somebody waits at a red light just round a corner, or gets there just before
    const w = (deg * Math.PI) / 180, ex = side * Math.sin(w), ez = Math.cos(w), corner = { xz: Float32Array.from([0, 0, 0, 60, 600 * ex, 60 + 600 * ez]), cum: Float32Array.from([0, 60, 660]), len: 660, own: true, mid: 0, half: 1.3, base: 0.65, to: [] };
    const beyond = (x, z) => x * ex + (z - 60) * ez, row = from.map((s, i) => Object.assign(newRider(corner, s, () => 0.5), { v: s === 59 ? 0 : pace, seed: i }));
    for (let f = 0; f < 1200; f++) {
      for (const r of row) {
        if ((f + 3 * r.seed) % 6 === 0) think(r, others(row, r), [], () => false, (x, z, dx, dz) => (beyond(x, z) > behind + 2 && dx * ex + dz * ez > 0.9 ? { green: false, phase: 0 } : null));
        move(r, 1 / 60, pace, () => 0.5);
      }
      near = Math.min(near, Math.hypot(row[0].x - row[1].x, row[0].z - row[1].z));
    }
  }
  let stood = 0, corners = 0;
  for (const deg of [80, 100, 110]) for (const side of [1, -1]) for (const gap of [3, 5, 7]) for (const half of [1, 2]) for (const first of [0, 1]) for (const pace of [4.2, 5, 6]) { // no light, and somebody ahead who rides on: no reason to stop
    const w = (deg * Math.PI) / 180, corner = { xz: Float32Array.from([0, 0, 0, 60, side * 600 * Math.sin(w), 60 + 600 * Math.cos(w)]), cum: Float32Array.from([0, 60, 660]), len: 660, own: true, mid: 0, half, base: half / 2, to: [] };
    const row = [45, 45 - gap].map((s, i) => Object.assign(newRider(corner, s, () => 0.5), { v: pace, seed: i ^ first }));
    let least = pace;
    for (let f = 0; f < 900; f++) {
      for (const r of row) { if ((f + 3 * r.seed) % 6 === 0) think(r, others(row, r), [], () => false); move(r, 1 / 60, pace, () => 0.5); }
      least = Math.min(least, row[1].v);
    }
    corners++;
    if (least < 0.5) stood++;
  }
  check('nobody stops in a bend because of somebody who rides on', !stood, `${stood} of ${corners}`);
  check('nobody rides into somebody who waits round a corner', near > 0.6, `${near.toFixed(2)} m apart at least, limit 0.6`);
  let tight = Infinity, rows = 0, touching = 0;
  for (const [mid, half] of [[1, 1.3], [-1, 1.3], [0.6, 1], [1.5, 1.3], [-1.5, 1.3], [2, 1.3], [-2, 1.3]]) for (const behind of [0.5, 1.5, 3, 5]) for (const gap of [2, 3, 5]) for (const pace of [4.2, 5, 6]) { // a red light where a divided path runs on without a side for people on foot, so that the usual line jumps
    const piece = (z0, z1, mid, half, to) => ({ xz: Float32Array.from([0, z0, 0, z1]), cum: Float32Array.from([0, z1 - z0]), len: z1 - z0, own: true, mid, half, base: mid + half / 2, to });
    const on = piece(60, 900, 0, 1.3, []), row = [0, 1, 2].map((i) => Object.assign(newRider(piece(0, 60, mid, half, [on]), 40 - i * gap, () => 0.5), { v: pace, pace: pace + i * 0.5, seed: i }));
    let least = Infinity;
    for (let f = 0; f < 1800; f++) for (const r of row) {
      if ((f + r.seed) % 6 === 0) think(r, others(row, r), [], () => false, (x, z) => (z > 60 + behind && z < 72 ? { green: false, phase: 0 } : null));
      move(r, 1 / 60, r.pace, () => 0.5);
      if (f > 1200) for (const o of row) if (o !== r) least = Math.min(least, Math.hypot(o.x - r.x, o.z - r.z));
    }
    rows++; tight = Math.min(tight, least);
    if (least < 0.6) touching++;
  }
  check('nobody stops inside somebody else where the path gets another middle', !touching, `${touching} of ${rows}, ${tight.toFixed(2)} m apart at least, limit 0.6`);
  let stuck = 0, merges = 0, joined = 0;
  for (const deg of [20, 30, 40]) for (const n of [3, 4]) for (const off of [0.5, 1, 1.5, 2]) for (const pace of [4.2, 5.5]) { // from two paths into one, with a red light just behind that turns green
    const a = (deg / 360) * Math.PI, line = (x0, z0, z1, to) => ({ xz: Float32Array.from([x0, z0, 0, z1]), cum: Float32Array.from([0, Math.hypot(x0, z1 - z0)]), len: Math.hypot(x0, z1 - z0), own: true, mid: 0, half: 1, base: 0, to });
    const on = line(0, 0, 600, []), from = [1, -1].map((s) => line(s * Math.sin(a) * 60, -Math.cos(a) * 60, 0, [on]));
    on.to.push(on);
    const row = Array.from({ length: n }, (_, i) => Object.assign(newRider(from[i % 2], 40 - (i >> 1) * 3 - (i % 2) * off, () => 0.5), { v: pace, seed: i }));
    let long = 0;
    for (let f = 0; f < 5400; f++) {
      for (const r of row) {
        if ((f + r.seed) % 6 === 0) think(r, others(row, r), [], () => false, (x, z, dx, dz, later) => (z > 1 && z < 11 ? { green: f / 60 + later >= 30, phase: 0 } : null));
        move(r, 1 / 60, pace, () => 0.5);
      }
      if (inside(row)) long++;
    }
    merges++;
    if (long > 60) joined++;
    if (row.some((r) => r.z < 40)) stuck++;
  }
  check('where two paths meet nobody waits for each other for good', !stuck, `${stuck} of ${merges}, a minute after green`);
  check('where two paths meet nobody ends up inside somebody else', !joined, `${joined} of ${merges} for more than a second`);
  let through = 0, met = 0;
  for (const half of [1.5, 2]) for (const before of [4, 6, 8, 10, 12]) for (const pace of [4.2, 5, 5.5, 6]) for (const gap of [3, 4]) { // three in a row, and somebody on foot who stands before the red light
    const wide = { ...path, half, base: half / 2 }, on = { x: -half / 2, z: 60 - before, vx: 0, vz: 0, room: 0.55 };
    const row = [0, 1, 2].map((i) => Object.assign(newRider(wide, 30 - i * gap, () => 0.5), { v: pace, seed: i }));
    let near = 9;
    for (let f = 0; f < 1200; f++) for (const r of row) {
      if ((f + r.seed) % 6 === 0) think(r, [on, ...others(row, r)], [], () => false, (x, z) => (z > 60 && z < 72 ? { green: false, phase: 0 } : null));
      move(r, 1 / 60, pace, () => 0.5);
      near = Math.min(near, Math.hypot(r.x - on.x, r.z - on.z));
    }
    met++;
    if (near < 0.4) through++;
  }
  let trapped = 0, tried = 0;
  for (const half of [0.9, 1.5]) for (const ahead of [1.5, 1.9, 2.3]) for (const dx of [-0.3, 0, 0.3]) for (const dz of [-0.8, -0.3, 0]) for (const pace of [4.2, 6]) { // behind somebody on foot, and somebody else has walked into r from behind
    const r = Object.assign(newRider({ ...path, half, base: half / 2 }, 10, () => 0.5), { v: 1, seed: 1 }), feet = [[0, ahead], [dx, dz]].map(([x, z]) => ({ x: r.x + x, z: r.z + z, vx: 0, vz: 1, room: 0.55 }));
    let long = 0, most = 0;
    for (let f = 0; f < 1200; f++) {
      for (const m of feet) m.z += 1 / 60;
      if (f % 6 === 0) think(r, feet, [], () => false);
      move(r, 1 / 60, pace, () => 0.5);
      long = feet.some((m) => Math.hypot(m.x - r.x, m.z - r.z) < 0.4) ? long + 1 : 0;
      most = Math.max(most, long);
    }
    tried++;
    if (most > 180) trapped++;
  }
  let walls = 0, late = 0, houses = 0;
  for (const half of [1.6, 2, 2.4]) for (const wall of [0.2, 0.35, 0.5]) for (const deep of [1.5, 3, 6]) for (const first of [-1, 0, 1, 2, 4]) for (const second of [-1, 0, 1, 2]) for (const aside of [0.5, 0.8]) for (const pace of [4.2, 5.5]) { // the corner of a house stands just right of where bikes ride, two people beside it on the left: as at Skånegatan (557, 1008)
    const usual = -half / 2, solid = (x, z) => x < usual - wall && z > 60 && z < 60 + deep, r = Object.assign(newRider({ ...path, half, base: half / 2 }, 20, () => 0.5), { v: pace, seed: 0 });
    const feet = [[aside, first], [aside + 0.9, second]].map(([x, before]) => ({ x: usual + x, z: 60 - before, vx: 0, vz: 0, room: 0.55 }));
    let hit = false;
    for (let f = 0; f < 5400 && r.z < 70; f++) {
      if (f % 6 === 0) think(r, feet, [], solid);
      move(r, 1 / 60, pace, () => 0.5);
      hit ||= solid(r.x + 0.1, r.z - 0.1) && solid(r.x + 0.1, r.z + 0.1); // more than touching it
    }
    houses++;
    if (hit) walls++;
    if (r.z < 70) late++;
  }
  for (const next of [5, 6, 8]) for (const pace of [4.2, 5, 6]) { // one wall on the right and soon another on the left: no line is free all the way
    const solid = (x, z) => (x < -0.6 && z > 60 && z < 61) || (x > -0.9 && z > 60 + next && z < 61 + next), r = Object.assign(newRider({ ...path, half: 2, base: 1 }, 20, () => 0.5), { v: pace, seed: 0 });
    let inside = 0;
    for (let f = 0; f < 5400 && r.z < 75; f++) {
      if (f % 6 === 0) think(r, [], [], solid);
      move(r, 1 / 60, pace, () => 0.5);
      if (solid(r.x, r.z)) inside++;
    }
    houses++;
    if (inside > 3) walls++; // frames: more than touching it
    if (r.z < 75) late++;
  }
  let kept = 0, touched = 0, cars = 0, shoved = 0; // a car has stopped with its nose over the path, and its driver waits until nobody is in front of it
  for (const half of [1, 1.5, 2]) for (const turn of [-0.6, 0, 0.6]) for (const from of [-1, 1]) for (const nose of [-1, -0.4, 0.2, 0.8]) for (const pace of [4.2, 5.5]) {
    const h = -from * Math.PI / 2 + turn, dx = Math.sin(h), dz = Math.cos(h), long = 2.3, wide = 0.95, base = -half / 2;
    const c = { x: base - from * nose - dx * long, z: 60 - dz * long, dx, dz, half: long, room: wide + 0.55, speed: 0 }, r = Object.assign(newRider({ ...path, half, base: half / 2 }, 20, () => 0.5), { v: pace, seed: 0 });
    let hit = false, t = 0;
    for (; t < 40 * 60 && r.z < 72; t++) {
      if (t % 6 === 0) think(r, [], [c], () => false);
      move(r, 1 / 60, pace, () => 0.5);
      if (Math.abs((r.x - c.x) * dx + (r.z - c.z) * dz) < long && Math.abs((r.x - c.x) * dz - (r.z - c.z) * dx) < wide) hit = true;
    }
    cars++;
    if (r.z < 72) kept++;
    if (hit) touched++;
  }
  for (const rail of [true, false]) { // a tram, or a car right across: no way round that
    const c = { x: 0, z: 60, dx: 1, dz: 0, half: 7, room: 1.5, speed: 0, rail }, r = Object.assign(newRider({ ...path, half: 1.5, base: 0.75 }, 40, () => 0.5), { v: 5, seed: 0 });
    for (let t = 0; t < 2400; t++) { if (t % 6 === 0) think(r, [], [c], () => false); move(r, 1 / 60, 5, () => 0.5); }
    if (r.z > 59) shoved++;
  }
  let run = 0, streets = 0, across = 0;
  for (const gap of [2, 3, 4, 6, 9]) for (const speed of [2, 4, 6, 8]) for (const every of [12, 15, 20, 25]) for (const way of [1, -1]) { // behind the car that stands others drive past in the next lane, now and then with a gap
    const still = { x: -0.75 - way * -0.2 - way * 2.3, z: 60, dx: way, dz: 0, half: 2.3, room: 1.5, speed: 0 }, by = [0, 1, 2, 3, 4, 5].map((i) => ({ i, x: 0, z: 60 + gap, dx: -way, dz: 0, half: 2.3, room: 1.5, speed }));
    const r = Object.assign(newRider({ ...path, half: 1.5, base: 0.75 }, 40, () => 0.5), { v: 5, seed: 0 });
    let hit = false;
    for (let t = 0; t < 5400 && r.z < 80; t++) {
      for (const c of by) c.x = -c.dx * (60 - ((t / 60) * speed + c.i * speed * every / 6 * 1.8) % 120);
      if (t % 6 === 0) think(r, [], [still, ...by], () => false);
      move(r, 1 / 60, 5, () => 0.5);
      if ([still, ...by].some((c) => Math.abs(r.x - c.x) < 2.3 && Math.abs(r.z - c.z) < 0.95)) hit = true;
    }
    streets++;
    if (hit) run++;
    if (r.z >= 80) across++;
  }
  let slow = 0, ran = 0, rolls = 0; // a driver who rolls on whenever nobody is in front of the car, and every 5 s as well: as in the city, where some waited 90 s
  for (const nose of [-1, -0.5, 0, 0.5, 1]) for (const from of [-1, 1]) for (const turn of [-0.6, -0.3, 0, 0.3, 0.6]) for (const half of [1.5, 2]) for (const fps of [20, 60]) {
    const h = -from * Math.PI / 2 + turn, dx = Math.sin(h), dz = Math.cos(h), c = { x: -half / 2 - from * nose - dx * 2.3, z: 60 - dz * 2.3, dx, dz, half: 2.3, room: 1.5, speed: 0 };
    const r = Object.assign(newRider({ ...path, half, base: half / 2 }, 45, () => 0.5), { v: 5, seed: 0 });
    let hit = false, stuck = 0, creep = 0, t = 0;
    for (; t < 60 * fps && r.z < 66; t++) {
      const f = (r.x - c.x) * dx + (r.z - c.z) * dz, b = Math.abs((r.x - c.x) * dz - (r.z - c.z) * dx), seen = f > 2.1 && f < 5.3 && b < 1.25;
      stuck = c.speed < 0.3 ? stuck + 1 / fps : 0;
      if (seen && stuck > 5) creep = 3;
      creep -= 1 / fps;
      const want = seen ? (creep > 0 && f > 2.7 ? 0.7 : 0) : t > 6 * fps ? 5 : 0;
      c.speed = Math.max(0, c.speed + Math.max(-8 / fps, Math.min(1.5 / fps, want - c.speed)));
      c.x += dx * c.speed / fps; c.z += dz * c.speed / fps;
      if (t % 6 === 0) think(r, [], [c], () => false);
      move(r, 1 / fps, 5, () => 0.5);
      if (Math.abs((r.x - c.x) * dx + (r.z - c.z) * dz) < 2.3 && Math.abs((r.x - c.x) * dz - (r.z - c.z) * dx) < 0.95) hit = true;
    }
    rolls++;
    if (r.z < 66 || t > 30 * fps) slow++;
    if (hit) ran++;
  }
  check('nor starts to wait again whenever that car rolls on a little', !slow && !ran, `${slow} of ${rolls} take longer than half a minute, ${ran} ride into it`);
  check('nor walks into the cars beside that one', !run && across >= 50, `${run} of ${streets}, ${across} get to the other side`);
  let sudden = 0, stops = 0;
  for (let ahead = 1.3; ahead < 5; ahead += 0.1) for (const v of [1.2, 1.6, 2, 2.4]) if (ahead > (v * v) / 6 + 0.45) { // a car stops right in front of a slow rider, who still has room to stop
    const r = Object.assign(newRider({ ...path, half: 1.5, base: 0.75 }, 40, () => 0.5), { v, seed: 0 }), z = r.z + ahead + 0.95, c = { x: -1.5, z, dx: 1, dz: 0, half: 2.3, room: 1.5, speed: 0 };
    let hit = false;
    for (let t = 0; t < 1200; t++) { if (t % 6 === 0) think(r, [], [c], () => false); move(r, 1 / 60, 5, () => 0.5); if (Math.abs(r.x - c.x) < 2.3 && Math.abs(r.z - z) < 0.95) hit = true; }
    stops++;
    if (hit) sudden++;
  }
  check('nobody rides into a car that has just stopped', !sudden, `${sudden} of ${stops}`);
  // What stands or drives beside the way round that car: each of these must neither be walked through nor keep everybody there.
  const nosed = (nose, way) => ({ x: -0.75 + way * (nose - 2.3), z: 60, dx: way, dz: 0, half: 2.3, room: 1.5, speed: 0 });
  const rides = (name, least, cases) => {
    let hurt = 0, gone = 0;
    for (const { others = [], feet = [], post = () => false, light = () => null, row = 1, step = () => {}, bad = () => false } of cases) for (const nose of [-0.5, 0, 0.5, 1, 1.4, 1.8, 2.2]) for (const way of [1, -1]) {
      const car = nosed(nose, way), all = [...others.map((o) => o(car)), car], rs = Array.from({ length: row }, (_, i) => Object.assign(newRider({ ...path, half: 1.5, base: 0.75 }, 40 - i * 3, () => 0.5), { v: 5, seed: i }));
      let hit = false, close = 0;
      for (let t = 0; t < 3600 && rs.some((r) => r.z < 80); t++) {
        step(all, t / 60);
        rs.forEach((r, i) => {
          if ((t + 2 * i) % 6 === 0) think(r, [...feet, ...rs.filter((o) => o !== r).map((o) => ({ x: o.x, z: o.z, vx: Math.sin(o.h) * o.v, vz: Math.cos(o.h) * o.v, room: 0.36, who: o }))], all, post, light);
          move(r, 1 / 60, 4.5 + i * 0.4, () => 0.5);
          if (r.z < 65 && all.some((c) => Math.abs(r.x - c.x) < c.half && Math.abs(r.z - c.z) < c.room - 0.55) || post(r.x, r.z) || bad(r, t / 60) || feet.some((f) => Math.hypot(f.x - r.x, f.z - r.z) < 0.4)) hit = true;
        });
        close = rs.some((a, i) => rs.some((b, j) => j > i && a.z < 65 && Math.hypot(a.x - b.x, a.z - b.z) < 0.45)) ? close + 1 : 0;
        if (close > 60) hit = true;
      }
      if (hit) hurt++;
      if (rs.every((r) => r.z > 65)) gone++;
    }
    check(`round a car that stands in the way, ${name}`, !hurt && gone >= least, `${hurt} go through something, ${gone} of ${cases.length * 14} get past, at least ${least} should`);
  };
  rides('along a rail', 30, [1.5, 1.7, -1.6, -1.8].map((x) => ({ post: (px, pz) => Math.abs(px - x) < 0.1 && pz > 40 && pz < 57.8 })));
  rides('beside somebody who stands there', 130, [-1.1, -0.7, 0.5, 0.9, 1.3].flatMap((dx) => [55.5, 56.25, 57, 57.75].map((z) => ({ feet: [{ x: -0.75 + dx, z, vx: 0, vz: 0, room: 0.55 }] }))));
  let into = 0, stay = 0, meets = 0; // the car stands beside the usual line, and somebody further on makes riders move over
  for (const nose of [0, 0.1, 0.2, 0.3, 0.5, 0.8]) for (const x of [-0.75, -1.05, -0.4]) for (const pace of [4, 5]) for (const [walks, ...at] of [[0, 60, 61, 62, 63, 64, 65, 66], [-1.2, 62, 65, 68, 71, 74, 77, 80], [1.2, 46, 49, 52, 55, 58, 60]]) for (const z of at) {
    const c = { x: nose + 2.3, z: 60, dx: -1, dz: 0, half: 2.3, room: 1.5, speed: 0 }, foot = { x, z, vx: 0, vz: walks, room: 0.55 }, r = Object.assign(newRider({ ...path, half: 1.5, base: 0.75 }, 40, () => 0.5), { v: pace, seed: 0 });
    let hit = false;
    for (let t = 0; t < 3600 && r.z < 75; t++) {
      foot.z += walks / 60;
      if (t % 6 === 0) think(r, [foot], [c], () => false);
      move(r, 1 / 60, pace, () => 0.5);
      if (Math.abs(r.x - c.x) < 2.3 && Math.abs(r.z - 60) < 0.95) hit = true;
    }
    meets++;
    if (hit) into++;
    if (r.z < 75) stay++;
  }
  check('nobody moves over for somebody on foot into a car that stands beside the way', !into && !stay, `${into} of ${meets} do, ${stay} stay there`);
  let ridden = 0, stuckAt = 0, along = 0; // a car that stands along the path, or nearly, wherever on it
  for (const half of [1.5, 2, 2.5]) for (let x = -half - 1; x < half + 1; x += 0.2) for (const turn of [0, 0.3, -0.3, 2.84, 3.44]) {
    const c = { x, z: 60, dx: Math.sin(turn), dz: Math.cos(turn), half: 2.3, room: 1.5, speed: 0 }, r = Object.assign(newRider({ ...path, half, base: half / 2 }, 40, () => 0.5), { v: 5, seed: 0 });
    let hit = false;
    for (let t = 0; t < 3600 && r.z < 72; t++) {
      if (t % 6 === 0) think(r, [], [c], () => false);
      move(r, 1 / 60, 5, () => 0.5);
      if (Math.abs((r.x - c.x) * c.dx + (r.z - c.z) * c.dz) < 2.3 && Math.abs((r.x - c.x) * c.dz - (r.z - c.z) * c.dx) < 0.95) hit = true;
    }
    along++;
    if (hit) ridden++;
    if (r.z < 72) stuckAt++;
  }
  check('everybody gets round a car that stands along the path', !ridden && !stuckAt, `${ridden} of ${along} go through it, ${stuckAt} stay there`);
  let caught = 0, leaves = 0, left = 0; // that car sets off while they walk beside it, as soon as nobody is in front of it
  for (const half of [1.5, 2, 2.5]) for (let x = -half; x < half; x += 0.2) for (const turn of [0, 0.15, -0.15, 2.99, 3.29]) for (const after of [9, 11, 13]) {
    const c = { x, z: 59, dx: Math.sin(turn), dz: Math.cos(turn), half: 2.3, room: 1.5, speed: 0 }, r = Object.assign(newRider({ ...path, half, base: half / 2 }, 40, () => 0.5), { v: 5, seed: 0 });
    let hit = false;
    for (let t = 0; t < 3600 && r.z < 72; t++) {
      const f = (r.x - c.x) * c.dx + (r.z - c.z) * c.dz, b = Math.abs((r.x - c.x) * c.dz - (r.z - c.z) * c.dx), seen = f > 0 && f < 6 && b < 1.25;
      c.speed = Math.max(0, c.speed + (t > after * 60 && !seen ? Math.min(1.5 / 60, 6 - c.speed) : -8 / 60));
      c.x += c.dx * c.speed / 60; c.z += c.dz * c.speed / 60;
      if (t % 6 === 0) think(r, [], [c], () => false);
      move(r, 1 / 60, 5, () => 0.5);
      if (Math.abs((r.x - c.x) * c.dx + (r.z - c.z) * c.dz) < 2.3 && Math.abs((r.x - c.x) * c.dz - (r.z - c.z) * c.dx) < 0.95) hit = true;
    }
    leaves++;
    if (hit) caught++;
    if (r.z < 72) left++;
  }
  check('nobody steps back into that car when it sets off', caught < 5 && !left, `${caught} of ${leaves} do, at most 4 (one grazes its tail), ${left} stay there`);
  let boarded = 0;
  for (const nose of [0, 0.5, 1]) for (const way of [1, -1]) { // the end of a tram stands over the path: it may set off any time
    const c = { x: -0.75 + way * (nose - 7), z: 60, dx: way, dz: 0, half: 7, room: 1.95, speed: 0, rail: true }, r = Object.assign(newRider({ ...path, half: 1.5, base: 0.75 }, 40, () => 0.5), { v: 5, seed: 0 });
    for (let t = 0; t < 2400; t++) { if (t % 6 === 0) think(r, [], [c], () => false); move(r, 1 / 60, 5, () => 0.5); }
    if (r.z > 60) boarded++;
  }
  check('nobody walks round a tram that stands there', !boarded, `${boarded} of 6`);
  rides('three in a row', 10, [{ row: 3 }]);
  rides('while another car pulls up behind it', 240, [5, 7, 9, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15].flatMap((at) => [4, 7].map((fast) => ({ // listed before it
    others: [(car) => ({ ...car, back: car })],
    step: ([c], t) => { const left = Math.max(0, at + 3 - t), brakes = fast / 2.5; c.speed = Math.min(fast, 2.5 * left); c.x = c.back.x - c.dx * (6.6 + (left < brakes ? 1.25 * left * left : (left - brakes / 2) * fast)); },
  }))));
  rides('and a red light behind it', 0, [{ light: (x, z) => (z > 60 && z < 72 ? { green: false, phase: 1 } : null), bad: (r) => r.z > 60.5 }]);
  check('nobody waits for good for a car that stands in the way', !kept && !touched && !shoved, `${kept} of ${cars} do after 40 s, ${touched} ride through it, ${shoved} of 2 through one that leaves no way round`);
  let longest = 0;
  for (let px = -1.355; px < -1.15; px += 0.02) for (let pz = 65.59; pz < 66.6; pz += 0.1) { // a lamp post on the right and three people on the left, further on: now this side looks free, now that one
    const r = Object.assign(newRider({ ...path, half: 2.368, base: 1.184 }, 20, () => 0.5), { v: 5.317, seed: 0 });
    const feet = [[0.884, 68.47], [1.76, 68.32], [0.571, 68.54]].map(([x, z]) => ({ x, z, vx: 0, vz: 0, room: 0.55 }));
    let stood = 0;
    for (let f = 0; f < 7200 && r.z < 75; f++) {
      if (f % 6 === 0) think(r, feet, [], (x, z) => Math.hypot(x - px, z - pz) < 0.3);
      move(r, 1 / 60, 5.317, () => 0.5);
      stood = r.v < 0.3 ? stood + 1 / 60 : 0;
      longest = Math.max(longest, stood);
    }
  }
  check('nobody stands for long between a post and people, now for this side, now for that', longest < 25, `${longest.toFixed(0)} s at most, limit 25`);
  check('nobody rides through the corner of a house to get past somebody', !walls && !late, `${walls} of ${houses} did, ${late} never got past`);
  check('nobody goes on riding inside somebody on foot', !trapped, `${trapped} of ${tried} for more than 3 s`);
  check('nobody rides through somebody on foot before the light', !through, `${through} of ${met}`);
  check('they queue at a red light', waited === 36 && close > 0.6, `${waited} of 36 wait, ${close.toFixed(1)} m apart at least, limit 0.6`);
}

{ // On a straight path of 3 m, without the city: past somebody on foot with a post behind them, and past slower ones on bikes.
  const straight = (from, len, to) => ({ xz: Float32Array.from([0, from, 0, from + len]), cum: Float32Array.from([0, len]), len, own: true, mid: 0, half: 1.5, base: 0.75, to });
  const end = straight(400, 9000, []), path = straight(0, 400, [end]);
  end.to.push(end);
  const ride = (riders, people, posts, each) => {
    const stands = (x, z) => posts.some((p) => Math.hypot(p.x - x, p.z - z) < 0.38);
    for (let f = 0; f < 1200; f++) {
      const all = [...people, ...riders.map((r) => ({ x: r.x, z: r.z, vx: Math.sin(r.h) * r.v, vz: Math.cos(r.h) * r.v, room: 0.36, who: r }))];
      for (const r of riders) { if ((f + r.seed) % 6 === 0) think(r, all.filter((m) => m.who !== r), [], stands); move(r, 1 / 60, r.pace, () => 0.5); }
      each();
    }
  };
  const rider = (s, pace, seed) => Object.assign(newRider(path, s, () => 0.5), { pace, seed, v: pace, height: 0 });
  let hits = 0, tries = 0, touched = 0;
  for (let gap = 1; gap <= 8; gap++) for (let s = 20; s < 22; s += 0.25) { // the person stands on the right, the post where bikes go round them
    const r = rider(s, 5, 1), post = { x: 0.3, z: 60 + gap };
    let near = 9;
    ride([r], [{ x: -0.75, z: 60, vx: 0, vz: 0, room: 0.55 }], [post], () => { near = Math.min(near, Math.hypot(r.x - post.x, r.z - post.z)); });
    tries++;
    if (near < 0.23 || r.z < 70) hits++;
  }
  check('past somebody on foot, and not through the post behind them', !hits, `${hits} of ${tries}`);
  for (let gap = 6; gap < 20; gap += 0.5) { // slow, faster, fastest: each passes the one in front
    const [a, b, c] = [rider(60, 3.8, 50), rider(40, 5, 1), rider(40 - gap, 6.5, 90)];
    let hit = false;
    ride([a, b, c], [], [], () => { for (const [p, q] of [[a, b], [a, c], [b, c]]) if (Math.abs(p.x - q.x) < 0.4 && Math.abs(p.z - q.z) < 1.2) hit = true; });
    if (hit) touched++;
  }
  check('nobody who passes somebody comes back into them', !touched, `${touched} of 28`);
  let bends = 0, across = 0;
  for (const radius of [12, 18, 25]) for (let gap = 4; gap < 16; gap++) for (const pace of [4.5, 5, 5.5]) { // the same, but only a little faster, round a circle to the left, wide enough to go to either side
    const n = 72, xz = new Float32Array(2 * n + 2), cum = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) { const w = (i / n) * 2 * Math.PI; xz[2 * i] = radius * Math.cos(w); xz[2 * i + 1] = -radius * Math.sin(w); if (i) cum[i] = cum[i - 1] + Math.hypot(xz[2 * i] - xz[2 * i - 2], xz[2 * i + 1] - xz[2 * i - 1]); }
    const round = { xz, cum, len: cum[n], own: true, mid: 0, half: 2, base: 1, to: [] };
    round.to.push(round);
    const [a, b] = [[30, 4, 1], [30 - gap, pace, 50]].map(([s, pace, seed]) => Object.assign(newRider(round, s, () => 0.5), { pace, seed, v: pace, height: 0 }));
    let hit = false;
    ride([a, b], [], [], () => { if (Math.hypot(a.x - b.x, a.z - b.z) < 0.45) hit = true; });
    bends++;
    if (hit) across++;
  }
  check('nor in a bend', !across, `${across} of ${bends}`);
}

let city;
try {
  city = await cityPage({ light: true });
  await city.page.evaluate(`window.__beside = ${beside}`);
  for (const [name, x, z, least] of PLACES) {
    const r = await city.page.evaluate(async ({ x, z }) => {
      const { ctx, land } = window.__game, n = { poses: 0, off: 0, left: 0, wall: 0, car: 0, each: 0, foot: 0, post: 0, jump: 0, crossed: 0, red: 0 }, where = {}, lights = new WeakMap(), stood = new Map(), high = new WeakMap();
      const hit = (key, r, more = '') => { n[key]++; (where[key] ??= new Set()).add(`${Math.round(r.x)} ${Math.round(r.z)}${more}`); };
      for (let i = 0; i < 4000 && !ctx.scene.getObjectByName('cyclists-near'); i++) { ctx._update(0.05); await new Promise((q) => { setTimeout(q, 0); }); }
      land(x, z);
      let longest = 0, at = '', speed = 0;
      for (let i = 0; i < 3600; i++) {
        ctx._update(0.05);
        if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
        if (i % 5 || i < 200) continue;
        const list = ctx.cyclists.list.filter((r) => r.shown > 0.9);
        for (const r of list) {
          n.poses++; speed += r.v;
          const dx = Math.sin(r.h), dz = Math.cos(r.h);
          const [best, wrong] = window.__beside(r);
          if (best > 0.5) hit('off', r, ` ${best.toFixed(1)}`);
          else if (wrong && ![...ctx.cyclists.list, ...(ctx.crowd?.groups ?? [])].some((o) => o !== r && Math.hypot(o.x - r.x, o.z - r.z) < 14)) hit('left', r); // or else they may be passing somebody
          ctx.placing = true; // only what stands still: cars and trams are counted below
          const wall = ctx.blockedAt(r.x, r.z);
          ctx.placing = false;
          if (wall) hit('wall', r, ` ${wall.kind}`);
          if (ctx.trams?.at(r.x, r.z, 0)) hit('car', r, ' tram');
          if (ctx.postAt?.(r.x, r.z, 0.15, dx, dz)) hit('post', r);
          for (const v of ctx.traffic.vehicles) if (!v.gone && v.heading !== null && Math.abs(v.x - r.x) < 12 && Math.abs(v.z - r.z) < 12) {
            const a = (r.x - v.x) * Math.sin(v.heading) + (r.z - v.z) * Math.cos(v.heading), b = (r.x - v.x) * Math.cos(v.heading) - (r.z - v.z) * Math.sin(v.heading);
            if (Math.abs(a) < v.type.length / 2 && Math.abs(b) < v.type.width / 2 && Math.abs(v.y - r.height) < 2) hit('car', r, ` ${v.type.name} v${v.speed.toFixed(0)}, rider v${r.v.toFixed(1)}`);
          }
          for (const o of list) if (o !== r && Math.hypot(o.x - r.x, o.z - r.z) < 0.45) hit('each', r, ` v${r.v.toFixed(1)}/${o.v.toFixed(1)}`);
          for (const g of ctx.crowd?.groups ?? []) if (g.shown > 0.9 && Math.hypot(g.x - r.x, g.z - r.z) < 0.4) hit('foot', r, ` v${r.v.toFixed(1)}/${g.v.toFixed(1)}`);
          const light = ctx.streetDetails.lightAt(r.x, r.z, dx, dz) ?? null; // null: not across a street at its lights
          if (light !== null && lights.get(r) === null) { n.crossed++; if (!light.green && [-1, 1].every((s) => ctx.streetDetails.lightAt(r.x, r.z, dx, dz, s)?.green === false)) hit('red', r, ` v${r.v.toFixed(1)}`); }
          lights.set(r, light);
          const last = high.get(r);
          if (last && Math.abs(r.height - last[0]) > 0.12 + 0.12 * Math.hypot(r.x - last[1], r.z - last[2])) hit('jump', r, ` ${(r.height - last[0]).toFixed(2)}`);
          high.set(r, [r.height, r.x, r.z]);
          const s = r.v < 0.3 ? (stood.get(r) || 0) + 0.25 : 0;
          stood.set(r, s);
          if (s > longest) { longest = s; at = `${Math.round(r.x)} ${Math.round(r.z)}`; }
        }
      }
      return { n, where: Object.fromEntries(Object.entries(where).map(([k, v]) => [k, [...v].slice(0, 25)])), longest, at, speed: speed / n.poses, about: n.poses / 680, wanted: ctx.stats.cyclistsWanted };
    }, { x, z });
    check(`cyclists ride at ${name}`, r.about >= least && r.speed > 3, `${r.about.toFixed(1)} on average, at least ${least}; ${(r.speed * 3.6).toFixed(0)} km/h`);
    check(`nobody stands still for good at ${name}`, r.longest < LONGEST, `longest ${Math.round(r.longest)} s (${r.at}), at most ${LONGEST}`);
    for (const k in sum) sum[k] += r.n[k];
    where.push([name, r.where, r.n, r.wanted]);
  }
  const share = (k) => (100 * sum[k]) / sum.poses;
  const most = (what, k, limit) => check(what, share(k) <= limit, `${share(k).toFixed(2)}% of ${sum.poses} poses, at most ${limit}%`);
  most('they stay on the path', 'off', 0.2);
  most('they keep right with nobody near', 'left', 0.5);
  most('nobody rides in a wall', 'wall', 0);
  most('nobody rides through a car or tram', 'car', 0.1);
  most('nobody rides through somebody else on a bike', 'each', 0.2);
  most('nobody rides through people on foot', 'foot', 0.2);
  most('nobody rides through posts', 'post', 0.2);
  most('nobody jumps up or down', 'jump', 0.5);
  // Within a second of green it isn't a red light run: the wheel is on the street a moment before or after.
  check('they wait for a red light', sum.crossed >= 10 && sum.red <= 0.1 * sum.crossed, `${sum.red} of ${sum.crossed} went at red, at most 10%`);
  if (list || failed) console.log(JSON.stringify(where, null, 1));
  const errors = await city.errors();
  const known = await city.page.evaluate(async () => { // drivers have to know every place where a cycle path crosses their street, to stop before it and not on it
    const { ctx } = window.__game, cells = new Map(), out = [];
    let all = 0;
    for (const s of (await ctx.load('roads')).segments) if (s.c === 'cycleway' && !s.tu && !s.br && !s.lv) for (let i = 0; i < s.p.length - 2; i += 2) {
      const [ax, ay, bx, by] = s.p.slice(i, i + 4).map((v) => v / 10), n = Math.ceil(Math.hypot(bx - ax, by - ay)) || 1;
      for (let k = 0; k <= n; k++) { // every metre: into the cell it lies in
        const x = ax + ((bx - ax) * k) / n, z = -(ay + ((by - ay) * k) / n), key = `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
        if (!cells.has(key)) cells.set(key, new Set());
        cells.get(key).add(s.p.slice(i, i + 4).join());
      }
    }
    for (const l of ctx.traffic.network.lanes) {
      if (l.highway || l.bridge || l.seg.lv || l.internal) continue;
      for (let i = 0; i < l.xz.length - 2; i += 2) {
        const [ax, az, bx, bz] = l.xz.slice(i, i + 4), long = Math.hypot(bx - ax, bz - az), near = new Set();
        for (let d = 0; d <= long; d++) for (const q of cells.get(`${Math.floor((ax + ((bx - ax) * d) / long) / 4)},${Math.floor((az + ((bz - az) * d) / long) / 4)}`) ?? []) near.add(q);
        for (const q of near) {
          const [px, py, qx, qy] = q.split(',').map((v) => v / 10), side = (x, z) => ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / long, a = side(px, -py), b = side(qx, -qy), t = a / (a - b);
          if (a * b > 1e-6 || Math.abs(a - b) < 0.4 * Math.hypot(qx - px, qy - py)) continue; // not across, or nearly along the street
          const x = px + (qx - px) * t, z = -(py + (qy - py) * t), at = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / long;
          if (at < 0 || at > long) continue;
          all++;
          if (!l.zebras.some((o) => Math.abs(o - l.cum[i / 2] - at) < 4)) out.push([Math.round(x), Math.round(z)]);
        }
      }
    }
    return { all, out };
  });
  check('drivers know where cycle paths cross their street', known.all > 2000 && known.out.length <= 12, `${known.out.length} of ${known.all} they do not, at most 12: ${JSON.stringify(known.out.slice(0, 12))}`); // counts every lane and piece. 0 of 5000; 1062 before the drivers looked for cycle paths
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
