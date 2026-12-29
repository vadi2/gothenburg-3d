// Every tram runs on the tracks of its own line, the real one of public/data/tram-lines.json, with that line's number and the right destination on its signs, and none gets stuck.
// The signs at the stops name the lines that stop there, and no others.
// Build first (npm run build). Usage: node tests/tram-lines.mjs [seconds of game time]
// run-all: 40 s
import { cityPage } from './lib/city-page.mjs';

const SECONDS = Number(process.argv[2]) || 400;
const BESIDE = 13, TURN = 300;       // m that a tram may be beside its line; how far from an end inside the map it may be on the way round, off both tracks (257 seen)
const LAST_STOP = 200;               // m from the end of its line within which its signs may name the way back while it is still on the track it came by
const STILL = 90, AWAY = 200;        // s a tram may stand anywhere but at a stop, and be off the map
const BOTH_WAYS = 3600;              // s of game time in which each line has to be seen in both directions, looked at only as long as it takes: line 10, with two trams, goes round in 35 minutes
const SLOW = 3;                      // m/s that each gets along at least, stops and time off the map included (5.9 seen)
let failed = false;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); failed ||= !ok; };

const city = await cityPage({ x: 0, z: 0, t: 17 });
try {
  const r = await city.page.evaluate(async ({ SECONDS, BESIDE, TURN, LAST_STOP, SLOW, BOTH_WAYS }) => {
    const { ctx } = window.__game, { list, lost, rounds } = ctx.trams, { lines } = await ctx.load('tram-lines'), was = ctx.trams.restarts ?? 0;
    const ways = new Map(lines.map((l) => [l.n, l.ways.map(({ p }) => { const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i] / 10, -p[i + 1] / 10]); return q; })]));
    /** How far a car is from a way of a line that goes in its direction. */
    const beside = (way, c) => {
      let best = Infinity;
      for (let i = 1; i < way.length; i++) {
        const [ax, az] = way[i - 1], dx = way[i][0] - ax, dz = way[i][1] - az, l = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, ((c.x - ax) * dx + (c.z - az) * dz) / (l * l)));
        if (dx * c.dx + dz * c.dz > 0.3 * l) best = Math.min(best, Math.hypot(ax + dx * t - c.x, az + dz * t - c.z));
      }
      return best;
    };
    /** Whether a tram of line n may be here on this way: on its track, or near an end of the line inside the map, where it turns. d: m beside the line. */
    const fits = (n, k, c) => {
      const both = ways.get(n), d = beside(both[k], c), { steps } = rounds.find((r) => r.n === n);
      if (d < BESIDE) return { ok: true, d };
      const end = Math.min(...[0, 1].filter((w) => !steps.some((s) => s.leaves && s.way === w)).map((w) => Math.hypot(both[w].at(-1)[0] - c.x, both[w].at(-1)[1] - c.z)));
      return { ok: end < (beside(both[1 - k], c) < BESIDE ? LAST_STOP : TURN), d };
    };
    // The whole way of every line, whether a tram gets there now or not.
    const astray = new Set();
    let metres = 0;
    for (const { n, steps } of rounds) for (const { e, way, turn = Infinity } of steps) for (let i = 2, s = 0; i < e.pts.length; i += 2) {
      const [ax, az, bx, bz] = e.pts.subarray(i - 2, i + 2), l = Math.hypot(bx - ax, bz - az), many = Math.ceil(l / 10);
      for (let q = 0.5; q < many; q++) {
        const c = { x: ax + (bx - ax) * q / many, z: az + (bz - az) * q / many, dx: (bx - ax) / l, dz: (bz - az) / l }, k = s + l * q / many > turn ? 1 - way : way, { ok, d } = fits(n, k, c);
        if (!ok) astray.add(`line ${n} at ${Math.round(c.x)}, ${Math.round(c.z)} to ${lines.find((x) => x.n === n).ways[k].to}, ${Math.round(d)} m`);
      }
      s += l; metres += l;
    }
    // The signs at the stops: every line on them runs there that way, and none that does is missing.
    const boards = [], boardOf = new Map(), untrue = new Set(), bare = [];
    ctx.scene.traverse((o) => { if (o.material?.name === 'tram-stop-sign') boards.push(o.userData); });
    for (const { calls, at, letter } of boards) {
      boardOf.set(at.group, calls);
      const edge = ctx.trams.network.edges.find((e) => e.stops.includes(at)), k = Math.max(1, edge.cum.findIndex((s) => s >= at.s)), [ax, az, bx, bz] = edge.pts.subarray(2 * k - 2, 2 * k + 2), l = Math.hypot(bx - ax, bz - az), f = (at.s - edge.cum[k - 1]) / l;
      const c = { x: ax + (bx - ax) * f, z: az + (bz - az) * f, dx: (bx - ax) / l, dz: (bz - az) / l }, there = `${Math.round(c.x)}, ${Math.round(c.z)}`;
      if (!calls.length) untrue.add(`${there}: no line`);
      if (!ctx.trams.platforms.some((p) => p[2] === letter && Math.hypot(p[0] - at.at[0], p[1] - at.at[1]) < 120)) untrue.add(`${there}: letter ${letter || 'missing'}`);
      for (const [n, way] of calls) if (!fits(n, way, c).ok) untrue.add(`${there}: line ${n} to ${lines.find((x) => x.n === n).ways[way].to}`);
      for (const [n, both] of ways) if (n !== at.not && both.some((way) => beside(way, c) < 1.5) && !calls.some((q) => q[0] === n)) untrue.add(`${there}: line ${n} is missing`);
    }
    for (const e of ctx.trams.network.edges) for (const s of e.stops) if (!boardOf.has(s.group) && !e.tunnel && rounds.some((q) => q.n !== s.not && q.steps.some((k) => k.e === e))) bare.push(`${Math.round(s.at[0] / 10)}, ${Math.round(-s.at[1] / 10)}`);
    const halts = new Set();
    const signs = ctx.scene.getObjectByName('tram-signs'), cell = signs.geometry.attributes.cell, row = (k) => Math.round(-cell.getY(k) * lines.length);
    const wrong = new Set(), sign = new Set(), still = new Map(), places = new Map(), moved = new Map(), seen = {}, jumps = new Set();
    let looks = 0, stood = [0, ''], worst = [0, ''], gone = [0, ''];
    const away = new Map();
    for (let i = 0; i < SECONDS * 5; i++) {
      ctx._update(0.2);
      if (i % 50 === 0) await new Promise((q) => { setTimeout(q); });
      if (i % 5) continue;
      list.forEach((t, j) => {
        const { n } = t.line, c = t.cars[0], at = `line ${n} at ${Math.round(t.x)}, ${Math.round(t.z)}`;
        still.set(t, t.state === 'run' && t.speed < 0.05 ? (still.get(t) ?? 0) + 1 : 0);
        if (still.get(t) > stood[0]) stood = [still.get(t), at];
        const before = places.get(t);
        places.set(t, t.state === 'away' ? null : [t.x, t.z, t.speed]);
        away.set(t, t.state === 'away' ? (away.get(t) ?? 0) + 1 : 0);
        if (away.get(t) > gone[0]) gone = [away.get(t), `line ${n}`];
        if (t.state === 'away') return;
        if (before) { const d = Math.hypot(t.x - before[0], t.z - before[1]); moved.set(t, (moved.get(t) ?? 0) + d); if (d > Math.max(before[2], t.speed) + 3) jumps.add(at); }
        const board = t.state === 'dwell' && boardOf.get(t.lastStop);
        if (board) { halts.add(`${n} ${t.lastStop}`); if (!board.some(([m, way]) => m === n && way === t.way)) untrue.add(`${at} to ${t.line.ways[t.way].to} stops there`); }
        if (!c.visible) return;
        looks++;
        (seen[n] ??= [0, 0])[t.way]++;
        if (Math.round(cell.getX(2 * j) * 3) !== t.way || lines[row(2 * j)]?.n !== n || row(2 * j + 1) !== row(2 * j)) sign.add(at);
        const { ok, d } = fits(n, t.way, c);
        if (ok) { if (d < BESIDE && d > worst[0]) worst = [d, at]; return; }
        wrong.add(`${at} to ${t.line.ways[t.way].to}, ${Math.round(d)} m`);
      });
    }
    const restarts = (ctx.trams.restarts ?? 0) - was, slow = list.filter((t) => !((moved.get(t) ?? 0) > SLOW * SECONDS)).map((t) => `line ${t.line.n}: ${Math.round(moved.get(t) ?? 0)} m`);
    // The two trams of line 10 may both be going the same way for a while: look on until each line was there both ways.
    const missing = () => lines.flatMap((l) => l.ways.flatMap(({ to }, k) => (seen[l.n]?.[k] ? [] : [`line ${l.n} to ${to}`])));
    let longer = 0;
    for (; missing().length && longer < BOTH_WAYS; longer++) {
      for (let i = 0; i < 5; i++) ctx._update(0.2);
      if (longer % 10 === 0) await new Promise((q) => { setTimeout(q); });
      for (const t of list) if (t.state !== 'away' && t.cars[0].visible) (seen[t.line.n] ??= [0, 0])[t.way]++;
    }
    // One that is taken off the tracks starts again far from the others of its line, not just behind one of them.
    const near = [], p = ctx.player.position, place = (t) => (t.round.steps[t.first].from + t.s) % t.round.len;
    for (const { n, len } of rounds) {
      const all = list.filter((t) => t.line.n === n), t = all.find((o) => o.state === 'run' && Math.hypot(o.x - p.x, o.z - p.z) > 500);
      if (!t || all.length < 2) continue;
      Object.assign(t, { speed: 0, stuck: 60 });
      ctx._update(0.001);
      const gap = Math.min(...all.filter((o) => o !== t).map((o) => { const d = Math.abs(place(o) - place(t)); return Math.min(d, len - d); })) * all.length / len;
      near.push([gap, n]);
    }
    const count = {};
    for (const t of list) count[t.line.n] = (count[t.line.n] ?? 0) + 1;
    return { bare, boards: boards.length, halts: halts.size, untrue: [...untrue], lost, looks, wrong: [...wrong], sign: [...sign], jumps: [...jumps], stood, worst, gone, astray: [...astray], km: metres / 1000, seen, count, restarts, slow, missing: missing(), longer, near,
      trams: list.map((t) => `${t.line.n}${'ab'[t.way]}:${Math.round(t.round.steps[t.first].from + t.s)}/${Math.round(t.round.len)}`) };
  }, { SECONDS, BESIDE, TURN, LAST_STOP, SLOW, BOTH_WAYS });
  const say = (l) => l.slice(0, 8).join('; ') || 'none';
  check('every line can be followed on the tracks of the game', !r.lost.length, say(r.lost));
  check('the whole way of every line is on its own tracks', r.km > 200 && !r.astray.length, `${Math.round(r.km)} km; wrong: ${say(r.astray)}`);
  check('all twelve lines run, both ways', Object.keys(r.count).length === 12 && !r.missing.length, `${Object.entries(r.count).map(([n, k]) => `${n}: ${k}`).join(', ')}; looked ${r.longer} s longer; missing: ${say(r.missing)}`);
  check('every tram is on the tracks of its line, on the way its sign names', r.looks > 1000 && !r.wrong.length, `${r.looks} looks, up to ${r.worst[0].toFixed(1)} m beside, ${r.worst[1]}; wrong: ${say(r.wrong)}`);
  check('its signs show that number and that way', !r.sign.length, say(r.sign));
  check('the signs at the stops name the lines that stop there, and no others', r.boards > 180 && r.bare.length <= 8 && r.halts > 100 && !r.untrue.length, `${r.boards} signs, ${r.halts} times a line at a stop; ${r.bare.length} stops without, at most 8: ${r.bare.join('; ')}; wrong: ${say(r.untrue)}`);
  check('no tram jumps', !r.jumps.length, say(r.jumps));
  check('nobody is stuck', !r.restarts && r.stood[0] < STILL, `${r.restarts} taken off the tracks, longest wait ${r.stood[0]} s, ${r.stood[1]}`);
  check('who leaves the map comes back', r.gone[0] < AWAY, `at most ${r.gone[0]} s later, ${r.gone[1]}`);
  // About a whole usual distance when the others are where they should be; with five trams spread evenly without it, still 0.63. Where another line's tram stands it starts further on.
  check('one taken off starts again far from the others of its line', r.near.length > 6 && r.near.every(([gap]) => gap > 0.5), r.near.map(([gap, n]) => `${n}: ${gap.toFixed(2)}`).join(', '));
  check('they get along', !r.slow.length, say(r.slow));
  if (process.argv[3]) console.log(r.trams.join(' '), JSON.stringify(r.seen));
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
