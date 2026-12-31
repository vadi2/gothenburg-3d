// Trams that come to a junction from everywhere at once, two in a row where the line has them, all get through: none waits for one that waits for it, and no two are in each other.
// Every place where the ways of two lines meet belongs to such a junction.
// Build first (npm run build). Usage: node tests/tram-junctions.mjs [--write=<file> | --read=<file>]: the junctions, for the same test on a version of the game that does not know them
// run-all: 60 s
import { readFileSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';

const LONGEST = 600, STEP = 0.2; // s of game time in which everybody has to be through, stops included; s per step
const [read, write] = ['--read=', '--write='].map((o) => process.argv.find((a) => a.startsWith(o))?.slice(o.length));
let failed = false;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); failed ||= !ok; };

const city = await cityPage({ x: 0, z: 0, t: 17 });
try {
  const r = await city.page.evaluate(async ({ given, LONGEST, STEP }) => {
    const { ctx } = window.__game, { list, rounds } = ctx.trams, HALF_L = 4.7, HALF_W = 1.1, restarts = ctx.trams.restarts ?? 0, LENGTH = (list[0].body.length / 2 - 1) * 5, R = Math.round;
    const spot = ctx.player.position.clone(), { _idle: idle, crowd } = ctx, cars = (ctx.traffic?.vehicles ?? []).filter((v) => !v.gone);
    const before = list.map((t) => ({ ...t, path: [...t.path], body: t.body.slice(), cars: t.cars.map((c) => ({ ...c })) }));
    ctx.crowd = null; // nobody gets on or off: the people stand still
    ctx._idle = { has: (n) => n !== 'trams' }; // only the trams move
    for (const v of cars) v.gone = true;
    // Every junction once: [[line, m along its round where it waits, how many m from there until its tail is out of the way], ...]
    const places = given ?? [...new Map(rounds.flatMap((round) => round.junctions.filter((j) => j.rivals.length).map((j) => {
      const ways = [[round.n, j.start, j.end - j.start + LENGTH], ...j.rivals.map((o) => [o.round.n, o.start, o.until])].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      return [ways.map(([n, start]) => `${n} ${R(start)}`).join(), ways];
    }))).values()];
    /** Puts the front of a tram `at` metres along its round, and says where it stands: a point every 4 m. */
    const put = (t, at) => {
      const { steps, len } = t.round, tail = (((at - LENGTH) % len) + len) % len, first = steps.findLastIndex((s) => s.from <= tail), { e } = steps[first], points = [];
      Object.assign(t, { first, path: [e], total: e.len, s: tail - steps[first].from + LENGTH, speed: 0, state: 'run', dwell: 0, stuck: 0, held: 0, lastStop: null, exit: null });
      for (let d = 0; d <= LENGTH; d += 4) {
        const step = steps.findLast((s) => s.from <= (tail + d) % len), { pts, cum } = step.e, s = (tail + d) % len - step.from, i = Math.max(1, cum.findIndex((c) => c >= s)), f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
        points.push([pts[2 * i - 2] + (pts[2 * i] - pts[2 * i - 2]) * f, pts[2 * i - 1] + (pts[2 * i + 1] - pts[2 * i - 1]) * f]);
      }
      return points;
    };
    const nearTrack = (x, z) => ctx.trams.network.edges.some(({ pts }) => {
      for (let i = 2; i < pts.length; i += 2) {
        const [ax, az, bx, bz] = pts.subarray(i - 2, i + 2), dx = bx - ax, dz = bz - az, f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        if (Math.hypot(ax + dx * f - x, az + dz * f - z) < 20) return true;
      }
      return false;
    });
    /** Whether two cars are in each other: boxes a little smaller than they are, for two that pass on neighbouring tracks. */
    const overlap = (c, k) => {
      const x = k.x - c.x, z = k.z - c.z;
      if (Math.hypot(x, z) > 2 * HALF_L + 1) return false;
      const along = Math.abs(c.dx * k.dx + c.dz * k.dz), across = Math.abs(c.dx * k.dz - c.dz * k.dx);
      return [c, k].every(({ dx, dz }) => Math.abs(x * dx + z * dz) < HALF_L + HALF_L * along + HALF_W * across && Math.abs(x * dz - z * dx) < HALF_W + HALF_W * along + HALF_L * across);
    };
    // Where two lines meet, found here once more without junctions.js: tracks that end in the same node, and tracks that cross.
    const used = [...new Set(rounds.flatMap(({ steps }) => steps.map(({ e }) => e)))], meets = [], missed = [];
    const boxes = used.map(({ pts }) => { const x = pts.filter((_, i) => i % 2 === 0), z = pts.filter((_, i) => i % 2); return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]; });
    used.forEach((e, i) => used.forEach((f, k) => {
      if (e === f) return;
      if (e.single === f) { meets.push([e, e.len / 2]); return; }
      if (e.b === f.b) { meets.push([e, e.len - 0.5]); return; }
      const p = e.pts, q = f.pts, a = boxes[i], b = boxes[k];
      if (a[0] > b[2] || b[0] > a[2] || a[1] > b[3] || b[1] > a[3]) return;
      for (let m = 2, s = 0; m < p.length; m += 2) {
        const dx = p[m] - p[m - 2], dz = p[m + 1] - p[m - 1], l = Math.hypot(dx, dz);
        for (let n = 2; n < q.length; n += 2) {
          const ux = q[n] - q[n - 2], uz = q[n + 1] - q[n - 1], det = dx * uz - dz * ux, rx = q[n - 2] - p[m - 2], rz = q[n - 1] - p[m - 1], g = (rx * uz - rz * ux) / det, h = (rx * dz - rz * dx) / det;
          if (!(g >= 0 && g <= 1 && h >= 0 && h <= 1)) continue;
          const here = s + g * l, there = f.cum[n / 2 - 1] + h * Math.hypot(ux, uz);
          if (![[e.a, here], [e.b, e.len - here]].some(([node, d]) => d < 5 && ((f.a === node && there < 5) || (f.b === node && f.len - there < 5)))) meets.push([e, here]); // else it is their switch
        }
        s += l;
      }
    }));
    for (const { n, len, steps, junctions = [] } of rounds) for (const { e, from } of steps) for (const [f, s] of meets) if (f === e) {
      if (!junctions.some((j) => j.rivals.length && (from + s - j.start + 2 * len) % len <= j.end - j.start)) missed.push(`line ${n} at ${R(e.pts[0])}, ${R(e.pts[1])}, ${R(s)} m on`);
    }
    const lacking = [], stuck = [], into = new Set();
    let most = 0, longest = 0, trams = 0;
    for (const ways of places) {
      const there = [], bodies = [];
      for (const t of list) Object.assign(t, { state: 'away', dwell: 1e9 });
      for (const [n, start, until] of [...ways, ...ways]) { // the second time one behind each
        const t = list.find((o) => o.line.n === n && !there.some((q) => q.t === o));
        if (!t) { if (there.length < ways.length) lacking.push(n); continue; }
        let back = 1;
        for (; back < 400; back += 3) { // in no junction yet, and behind another on the same track
          if (t.round.junctions?.some((j) => { const d = (start - back - j.start + 2 * t.round.len) % t.round.len; return j.rivals.length && d > 0 && d < j.end - j.start + LENGTH; })) continue;
          const body = put(t, start - back);
          if (bodies.some((b) => b.some(([x, z]) => body.some(([a, c]) => Math.hypot(a - x, c - z) < 6)))) continue;
          bodies.push(body); there.push({ t, left: until + back }); break;
        }
        if (back >= 400) Object.assign(t, { state: 'away', dwell: 1e9 });
      }
      if (there.length < 2) continue;
      // The rider stands near them, off the tracks: nobody is taken off the tracks.
      const [x, z] = bodies[0][0], clear = Array.from({ length: 64 }, (_, i) => [x + (60 + 4 * i) * Math.cos(i), z + (60 + 4 * i) * Math.sin(i)]).find(([a, c]) => !nearTrack(a, c));
      ctx.player.position.set(clear[0], 0, clear[1]);
      trams += there.length; most = Math.max(most, there.length);
      const was = new Map(there.map(({ t }) => [t, t.round.steps[t.first].from + t.s]));
      let s = 0;
      for (; s < LONGEST && there.some((q) => q.left > 0); s += STEP) {
        ctx._update(STEP);
        for (const q of there) { // stops as long in every run
          if (q.t.state === 'dwell' && !q.stands) q.t.dwell = 8 + (q.t.id * 5 + trams) % 10;
          q.stands = q.t.state === 'dwell';
        }
        for (const q of there) if (q.left > 0) {
          if (q.t.state === 'away') { q.left = 0; continue; }
          const { len } = q.t.round, at = q.t.round.steps[q.t.first].from + q.t.s;
          q.left -= (at - was.get(q.t) + 1.5 * len) % len - len / 2;
          was.set(q.t, at);
        }
        for (const { t } of there) if (t.state !== 'away') for (const { t: o } of there) if (o.id > t.id && o.state !== 'away' && t.cars.some((c) => c.visible && o.cars.some((k) => k.visible && Math.abs(c.depth - k.depth) < 3 && overlap(c, k)))) into.add(`lines ${t.line.n} and ${o.line.n} at ${R(t.x)}, ${R(t.z)}`);
      }
      longest = Math.max(longest, s);
      const left = there.filter((q) => q.left > 0);
      if (left.length) stuck.push(left.map(({ t }) => `line ${t.line.n} at ${R(t.body[0])}, ${R(t.body[1])}`).join(' and '));
      await new Promise((q) => { setTimeout(q); });
    }
    // At Drottningtorget the tracks of lines 3 and 4 lie 3 m apart for a while: with their fronts side by side neither is ahead of the other, and both go on, before the safety net takes one off.
    const pair = [3, 4].map((n) => {
      const t = list.find((o) => o.line.n === n), best = [Infinity, 0];
      for (const { e, from } of t.round.steps) for (let i = 2; i < e.pts.length; i += 2) {
        const [ax, az, bx, bz] = e.pts.subarray(i - 2, i + 2), dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), f = Math.max(0, Math.min(1, ((325 - ax) * dx - (42.5 + az) * dz) / (l * l))), d = Math.hypot(ax + dx * f - 325, az + dz * f + 42.5);
        if (dx > 0 && d < best[0]) best.splice(0, 2, d, from + e.cum[i / 2 - 1] + f * l);
      }
      return { t, at: best[1] };
    });
    for (const t of list) Object.assign(t, { state: 'away', dwell: 1e9 });
    for (const { t, at } of pair) put(t, at);
    ctx._update(0.001);
    const abreast = Math.hypot(pair[0].t.body[0] - pair[1].t.body[0], pair[0].t.body[1] - pair[1].t.body[1]);
    let together = 0;
    for (; together < 30 && pair.some(({ t, at }) => t.round.steps[t.first].from + t.s < at + 40); together += STEP) ctx._update(STEP);
    list.forEach((t, i) => { // the page as it was, for the next test
      const { body, cars: were, ...rest } = before[i];
      Object.assign(t, rest); t.body.set(body); t.cars.forEach((c, k) => Object.assign(c, were[k]));
    });
    for (const v of cars) v.gone = false;
    ctx.player.position.copy(spot);
    ctx._update(0.001);
    ctx._idle = idle; ctx.crowd = crowd;
    return { places, stuck, into: [...into], most, longest, trams, meets: meets.length, missed: [...new Set(missed)], abreast, together, lacking, taken: (ctx.trams.restarts ?? 0) - restarts };
  }, { given: read ? JSON.parse(readFileSync(read, 'utf8')) : null, LONGEST, STEP });
  if (write) writeFileSync(write, JSON.stringify(r.places));
  const say = (l) => `${l.length}: ${l.slice(0, 8).join('; ') || 'none'}`;
  check('there are junctions to look at', r.places.length > 50 && r.trams > 200, `${r.places.length} junctions, ${r.trams} trams, up to ${r.most} at a time`);
  check('every place where lines meet is in a junction', r.meets > 100 && !r.missed.length, `${r.meets} places; missed: ${say(r.missed)}`);
  check('a tram on every way', !r.lacking.length, say(r.lacking));
  check('everybody gets through', !r.stuck.length && !r.taken, `${r.taken} taken off the tracks; the slowest took ${Math.round(r.longest)} s; not through: ${say(r.stuck)}`);
  check('no tram is in another', !r.into.length, say(r.into));
  check('two side by side on neighbouring tracks both go on', r.abreast < 3.2 && r.together < 30, `${r.abreast.toFixed(2)} m apart, ${Math.round(r.together)} s`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
