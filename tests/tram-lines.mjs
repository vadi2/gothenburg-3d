// Every tram runs on the tracks of its own line, the real one of public/data/tram-lines.json, with that line's number and the right destination on its signs, and none gets stuck.
// Build first (npm run build). Usage: node tests/tram-lines.mjs [seconds of game time]
import { cityPage } from './lib/city-page.mjs';

const SECONDS = Number(process.argv[2]) || 900;
const BESIDE = 13, AT_END = 750;     // m that a tram may be beside its line; how far from its end it may be on the way round, off both tracks
const LAST_STOP = 200;               // m from the end of its line within which its signs may name the way back while it is still on the track it came by
const STILL = 90, JUMP = 15;         // s a tram may stand anywhere but at a stop; m it may move within a second
let failed = false;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); failed ||= !ok; };

const city = await cityPage({ x: 0, z: 0, t: 17 });
try {
  const r = await city.page.evaluate(async ({ SECONDS, BESIDE, AT_END, LAST_STOP, STILL, JUMP }) => {
    const { ctx } = window.__game, { list, lost } = ctx.trams, { lines } = await ctx.load('tram-lines'), was = ctx.trams.restarts ?? 0;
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
    const signs = ctx.scene.getObjectByName('tram-signs'), cell = signs.geometry.attributes.cell;
    const wrong = new Set(), sign = new Set(), still = new Map(), places = new Map(), moved = new Map(), seen = {}, jumps = new Set();
    let looks = 0, stood = [0, ''], worst = [0, ''];
    for (let i = 0; i < SECONDS * 5; i++) {
      ctx._update(0.2);
      if (i % 50 === 0) await new Promise((q) => { setTimeout(q); });
      if (i % 5) continue;
      list.forEach((t, j) => {
        const { n } = t.line, c = t.cars[0], at = `line ${n} at ${Math.round(t.x)}, ${Math.round(t.z)}`;
        still.set(t, t.state === 'run' && t.speed < 0.05 ? (still.get(t) ?? 0) + 1 : 0);
        if (still.get(t) > stood[0]) stood = [still.get(t), at];
        const before = places.get(t);
        places.set(t, t.state === 'away' ? null : [t.x, t.z]);
        if (t.state === 'away') return;
        if (before) { const d = Math.hypot(t.x - before[0], t.z - before[1]); moved.set(t, (moved.get(t) ?? 0) + d); if (d > JUMP) jumps.add(at); }
        if (!c.visible) return;
        looks++;
        (seen[n] ??= [0, 0])[t.way]++;
        if (Math.round(cell.getX(2 * j) * 3) !== t.way || lines[Math.round(-cell.getY(2 * j) * lines.length)]?.n !== n || Math.round(-cell.getY(2 * j + 1) * lines.length) !== Math.round(-cell.getY(2 * j) * lines.length)) sign.add(at);
        const [way, back] = [ways.get(n)[t.way], ways.get(n)[1 - t.way]], d = beside(way, c), end = Math.min(...[way[0], way.at(-1)].map(([x, z]) => Math.hypot(x - c.x, z - c.z)));
        if (d < BESIDE || end < (beside(back, c) < BESIDE ? LAST_STOP : AT_END)) { if (d < BESIDE && d > worst[0]) worst = [d, at]; return; }
        wrong.add(`${at} to ${t.line.ways[t.way].to}, ${Math.round(d)} m`);
      });
    }
    const count = {};
    for (const t of list) count[t.line.n] = (count[t.line.n] ?? 0) + 1;
    return { lost, looks, wrong: [...wrong], sign: [...sign], jumps: [...jumps], stood, worst, seen, count, restarts: (ctx.trams.restarts ?? 0) - was, slow: list.filter((t) => !((moved.get(t) ?? 0) > SECONDS)).map((t) => `line ${t.line.n}: ${Math.round(moved.get(t) ?? 0)} m`),
      trams: list.map((t) => `${t.line.n}${'ab'[t.way]}:${Math.round(t.round.steps[t.first].from + t.s)}/${Math.round(t.round.len)}`) };
  }, { SECONDS, BESIDE, AT_END, LAST_STOP, STILL, JUMP });
  const say = (l) => l.slice(0, 8).join('; ') || 'none';
  check('every line can be followed on the tracks of the game', !r.lost.length, say(r.lost));
  check('all twelve lines run, both ways', Object.keys(r.count).length === 12 && Object.values(r.seen).every((w) => w[0] && w[1]), Object.entries(r.count).map(([n, k]) => `${n}: ${k}`).join(', '));
  check('every tram is on the tracks of its line, on the way its sign names', r.looks > 1000 && !r.wrong.length, `${r.looks} looks, up to ${r.worst[0].toFixed(1)} m beside, ${r.worst[1]}; wrong: ${say(r.wrong)}`);
  check('its signs show that number and that way', !r.sign.length, say(r.sign));
  check('no tram jumps', !r.jumps.length, say(r.jumps));
  check('nobody is stuck', !r.restarts && r.stood[0] < STILL, `${r.restarts} taken off the tracks, longest wait ${r.stood[0]} s, ${r.stood[1]}`);
  check('they get along', !r.slow.length, say(r.slow));
  if (process.argv[3]) console.log(r.trams.join(' '), JSON.stringify(r.seen));
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
