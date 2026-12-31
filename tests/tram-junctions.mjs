// Trams that come to a junction from everywhere at once all get through: none waits for one that waits for it, and no two are in each other.
// Build first (npm run build). Usage: node tests/tram-junctions.mjs [file with junctions, for a version of the game that does not know them: written with "write <file>"]
// run-all: 60 s
import { readFileSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';

const LONGEST = 400, STEP = 0.2; // s of game time in which everybody has to be through, stops included; s per step
const [how, file] = process.argv[2] === 'write' ? process.argv.slice(2) : ['read', process.argv[2]];
let failed = false;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); failed ||= !ok; };

const city = await cityPage({ x: 0, z: 0, t: 17 });
try {
  const r = await city.page.evaluate(async ({ given, LONGEST, STEP }) => {
    const { ctx } = window.__game, { list, rounds } = ctx.trams, LENGTH = (list[0].body.length / 2 - 1) * 5, R = Math.round;
    const KEPT = ['first', 'path', 'total', 's', 'speed', 'state', 'dwell', 'stuck', 'held', 'lastStop', 'exit', 'door'], spot = ctx.player.position.clone(), idle = ctx._idle, cars = (ctx.traffic?.vehicles ?? []).filter((v) => !v.gone);
    const before = list.map((t) => Object.fromEntries(KEPT.map((k) => [k, k === 'path' ? [...t.path] : t[k]])));
    ctx._idle = { has: (n) => n !== 'trams' }; // only the trams move
    for (const v of cars) v.gone = true;
    // Every junction once: [[line, m along its round where it waits, until where it is in the way], ...]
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
    const stuck = [], into = new Set();
    let most = 0, longest = 0, trams = 0;
    for (const ways of places) {
      const there = [], bodies = [];
      for (const t of list) Object.assign(t, { state: 'away', dwell: 1e9 });
      for (const [n, start, until] of ways) {
        const t = list.find((o) => o.line.n === n && !there.some((q) => q.t === o));
        if (!t) continue;
        for (let back = 5; back < 200; back += 10) { // behind another on the same track
          const body = put(t, start - back);
          if (bodies.some((b) => b.some(([x, z]) => body.some(([a, c]) => Math.hypot(a - x, c - z) < 6)))) continue;
          bodies.push(body); there.push({ t, left: until + back }); break;
        }
        if (there.at(-1)?.t !== t) Object.assign(t, { state: 'away', dwell: 1e9 });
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
        for (const q of there) if (q.left > 0) {
          if (q.t.state === 'away') { q.left = 0; continue; }
          const { len } = q.t.round, at = q.t.round.steps[q.t.first].from + q.t.s;
          q.left -= (at - was.get(q.t) + 1.5 * len) % len - len / 2;
          was.set(q.t, at);
        }
        for (const { t } of there) if (t.state !== 'away') for (const { t: o } of there) if (o.id > t.id && o.state !== 'away' && t.cars.some((c) => c.depth < 1 && o.cars.some((k) => k.depth < 1 && Math.hypot(c.x - k.x, c.z - k.z) < 2))) into.add(`lines ${t.line.n} and ${o.line.n} at ${R(t.x)}, ${R(t.z)}`);
      }
      longest = Math.max(longest, s);
      const left = there.filter((q) => q.left > 0);
      if (left.length) stuck.push(left.map(({ t }) => `line ${t.line.n} at ${R(t.body[0])}, ${R(t.body[1])}`).join(' and '));
      await new Promise((q) => { setTimeout(q); });
    }
    list.forEach((t, i) => Object.assign(t, before[i])); // the page as it was, for the next test
    for (const v of cars) v.gone = false;
    ctx.player.position.copy(spot);
    ctx._update(0.001);
    ctx._idle = idle;
    return { places, stuck, into: [...into], most, longest, trams };
  }, { given: how === 'read' && file ? JSON.parse(readFileSync(file, 'utf8')) : null, LONGEST, STEP });
  if (how === 'write') writeFileSync(file, JSON.stringify(r.places));
  const say = (l) => `${l.length}: ${l.slice(0, 8).join('; ') || 'none'}`;
  check('there are junctions to look at', r.places.length > 50 && r.trams > 200, `${r.places.length} junctions, ${r.trams} trams, up to ${r.most} at a time`);
  check('everybody gets through', !r.stuck.length, `the slowest took ${Math.round(r.longest)} s; not through: ${say(r.stuck)}`);
  check('no tram is in another', !r.into.length, say(r.into));
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
