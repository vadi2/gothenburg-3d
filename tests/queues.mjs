// Traffic keeps moving: at busy junctions nobody stands still for good because two drivers wait for each other. Watches five
// minutes of game time at each place and measures how long anybody stands, and counts who drives through whom. And nobody tips over
// where streets lie above, below or beside each other: every wheel keeps to its own street. Draws nothing.
// Build first (npm run build). Usage: node tests/queues.mjs [outDir]
// run-all: 130 s
import { cityPage } from './lib/city-page.mjs';
import { near } from './lib/near.mjs';

const PLACES = [['Redbergsplatsen', 1548, -808], ['Partihandelsgatan', 1368, -1256], ['Södra Allégatan', -380, 880]]; // the last: a cycle path pushes its two lanes onto one line
const MERGE = ['Dag Hammarskjöldsleden', -985, 3200]; // its slip road at (-1407, 3177) lies on it for 30 m: some 25 pairs in three minutes before they fell in behind each other
const LONGEST = 120; // seconds; the longest red light is far shorter, a deadlock lasts until the rider leaves
const STACKED = { x: 246, z: -575 }, STEEP = 0.001; // ramps, a cutting and level crossings on one spot; before, 1 to 2% of the poses were steep
const THREE = { x: 418, z: 528 }; // Parkgatan
const CLASHES = 12; // pairs that overlap by more than 5 cm a side, all places together: 13 and 20 before the halves of a street kept apart, 1 to 5 since each also leaves room at forks, hairpins and crossings (five runs)
const BESIDE = 3; // of them side by side in the two lanes of a city street: 8 in two rides of three minutes at Södra Allégatan before they zipped together at tight places, 1 in seven since
const OVER = 0.35, KERBS = 100; // m that a car may reach over the kerb where a street gets narrower (up to 1.07 m on 27 streets before it moved over in time); how many such lanes there are at least
let failed = 0, clashes = 0, beside = 0;
const where = [];
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

let city;
try {
  city = await cityPage({ looks: false });
  const { page } = city, errors = [];
  const watch = async ([name, x, z]) => {
    const r = await page.evaluate(async ({ x, z }) => {
      const { ctx, land } = window.__game;
      land(x, z);
      const pairs = new Map(), overlap = (a, b) => { // two boxes: is there a line between them?
        for (const o of [a, b]) for (const h of [o.heading, o.heading + Math.PI / 2]) {
          const ux = Math.sin(h), uz = Math.cos(h);
          const reach = (v) => (v.type.length / 2 - 0.05) * Math.abs(Math.sin(v.heading) * ux + Math.cos(v.heading) * uz) + (v.type.width / 2 - 0.05) * Math.abs(Math.cos(v.heading) * ux - Math.sin(v.heading) * uz);
          if (Math.abs((a.x - b.x) * ux + (a.z - b.z) * uz) > reach(a) + reach(b)) return false;
        }
        return true;
      };
      let beside = 0, merging = 0;
      const clashes = [], street = (v) => `${v.lane.seg?.n || v.lane.seg?.c || 'crossing'}${v.lane.internal ? ' (crossing)' : ''}`;
      let longest = 0, at = '', all = 0, standing = 0;
      for (let i = 0; i < 6000; i++) {
        ctx._update(0.05);
        if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
        if (i % 5) continue;
        const near = ctx.traffic.vehicles.filter((v) => v.heading !== null);
        for (let a = 0; a < near.length; a++) for (let b = a + 1; b < near.length; b++) {
          const v = near[a], o = near[b];
          if (Math.abs(v.x - o.x) > 14 || Math.abs(v.z - o.z) > 14 || Math.abs(v.y - o.y) > 2 || !overlap(v, o)) continue;
          if (!pairs.has(v)) pairs.set(v, new Set());
          if (!pairs.get(v).has(o) && !pairs.get(o)?.has(v)) { pairs.get(v).add(o); if (v.lane === o.lane && v.lane.wide && !v.lane.highway) beside++; if (v.lane !== o.lane && v.lane.to === o.lane.to && v.lane.to.out.length === 1) merging++; clashes.push(`${Math.round(v.x)} ${Math.round(v.z)}: ${v.type.name} on ${street(v)}, ${o.type.name} on ${street(o)}`); }
        }
        if (i % 20) continue;
        for (const v of ctx.traffic.vehicles) {
          all++;
          if (v.stuck > 25) standing++;
          if (v.stuck > longest) { longest = v.stuck; at = `${v.type.name} at ${Math.round(v.x)} ${Math.round(v.z)}`; }
        }
      }
      return { clashes, beside, merging, longest, at, standing: (100 * standing) / all, vehicles: Math.round(all / 300), errors: window.__game.errors };
    }, { x, z });
    check(`nobody stands still for good at ${name}`, r.longest < LONGEST && r.vehicles > 50,
      `longest ${Math.round(r.longest)} s (${r.at}), at most ${LONGEST}; ${r.standing.toFixed(1)}% of ${r.vehicles} vehicles stood for more than 25 s`);
    errors.push(...r.errors);
    return r;
  };
  for (const place of PLACES) {
    const r = await watch(place);
    clashes += r.clashes.length; beside += r.beside; where.push(...r.clashes);
  }
  check('vehicles do not drive through each other', clashes <= CLASHES, `${clashes} pairs, at most ${CLASHES}`);
  for (const w of where) console.log(`       ${w}`);
  near('vehicles that drive through each other', clashes, CLASHES);
  check('nor side by side where the street has no room for two', beside <= BESIDE, `${beside} pairs, at most ${BESIDE}`);
  const { merging } = await watch(MERGE);
  check('where two one-way streets become one they fall in behind each other', merging === 0, `${merging} pairs drive through each other`);
  const kerbs = await page.evaluate((OVER) => {
    const { ctx } = window.__game, { pointOnLane, network } = ctx.traffic, p = {}, over = [];
    let lanes = 0;
    for (const l of network.lanes) {
      if (l.highway || l.internal || l.bridge) continue;
      const i = l.xz.length / 2 & ~1, seg = ctx.nearestRoad((l.xz[i - 2] + l.xz[i]) / 2, (l.xz[i - 1] + l.xz[i + 1]) / 2, 3, (s) => s.way === l.seg)?.seg;
      if (!seg?.halfAt) continue;
      lanes++;
      let worst = 0, where = '';
      for (const side of l.laneGap ? [-1, 1] : [0]) for (let s = 0; s <= l.length; s += 0.5) for (const out of l.reverse ? [0.95] : [0.95, -0.95]) { // half a car
        pointOnLane(l, s, l.laneGap * side, p);
        const x = p.x - p.dz * out, z = p.z + p.dx * out, at = ctx.nearestRoad(x, z, 9, (o) => o === seg);
        if (at && at.dist - seg.halfAt(x, z) > worst) { worst = at.dist - seg.halfAt(x, z); where = `${Math.round(x)} ${Math.round(z)}`; }
      }
      if (worst > OVER) over.push(`${worst.toFixed(2)} m on ${l.seg.n ?? l.seg.c} at ${where}`);
    }
    return { lanes, over };
  }, OVER);
  check('cars keep off the kerb where a street gets narrower', kerbs.lanes > KERBS && !kerbs.over.length, `${kerbs.lanes} lanes, at most ${OVER} m; ${kerbs.over.join('; ')}`);
  const poses = await page.evaluate(async ({ x, z }) => {
    const { ctx, land } = window.__game;
    land(x, z);
    let all = 0, steep = 0, at = '';
    for (let i = 0; i < 2400; i++) {
      ctx._update(0.05);
      if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
      for (const v of ctx.traffic.vehicles) {
        if (Math.hypot(v.x - x, v.z - z) > 250) continue;
        all++;
        if (Math.max(Math.abs(v.pitch), Math.abs(v.tilt)) > 0.26) { steep++; at = `${v.type.name} at ${Math.round(v.x)} ${Math.round(v.z)}`; }
      }
    }
    return { all, steep, at };
  }, STACKED);
  check('vehicles stay level by Hisingsbron', poses.all > 20_000 && poses.steep < poses.all * STEEP, `${poses.steep} of ${poses.all} poses steeper than 15° ${poses.at}`);
  // Nya Allén, Parkgatan and Ullevigatan: cars in all three lanes, and those that change lanes glide over.
  const three = await page.evaluate(async ({ x, z }) => {
    const { ctx, land } = window.__game;
    land(x, z);
    const seen = [0, 0, 0], last = new Map();
    let jump = 0, at = '', moved = 0, late = 0;
    for (let i = 0; i < 2400; i++) {
      ctx._update(0.05);
      if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
      for (const v of ctx.traffic.vehicles) {
        const on = !v.lane.highway && v.lane.seg?.ow && v.lane.seg.ln === 3, p = last.get(v);
        if (v.heading === null || !(on || p?.on)) { last.delete(v); continue; } // also the first step onto the next street
        if (p) {
          const step = Math.abs((v.x - p.x) * Math.cos(v.heading) - (v.z - p.z) * Math.sin(v.heading));
          if (step > jump) { jump = step; at = `${v.type.name} at ${Math.round(v.x)} ${Math.round(v.z)}`; }
          if (p.lane === v.lane && p.side !== v.side) { moved++; if (v.held.length || v.lane.internal) late++; }
        }
        last.set(v, { x: v.x, z: v.z, side: v.side, lane: v.lane, on });
        if (on && i % 20 === 0) seen[v.side + 1]++;
      }
    }
    const all = seen[0] + seen[1] + seen[2];
    return { all, share: seen.map((n) => n / all), jump, at, moved, late };
  }, THREE);
  check('cars use all three lanes', three.all > 500 && Math.min(...three.share) > 0.08, `${three.share.map((n) => `${Math.round(100 * n)}%`).join(', ')} from left to right, each at least 8%`);
  check('cars change lanes in the city, but not at a crossing', three.moved > 0 && !three.late, `${three.moved} times, ${three.late} of them at a crossing`);
  check('nobody jumps sideways', three.jump < 0.4, `at most ${three.jump.toFixed(2)} m in 0.05 s (${three.at}), less than 0.4`);
  errors.push(...await city.errors());
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
