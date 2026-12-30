// On foot you meet people face to face: they stay there (behind a bike whoever comes near the lens dissolves) and walk round you in time.
// Steps the game, draws nothing. Build first (npm run build). Usage: node tests/people-meet.mjs
// run-all: 40 s
import { cityPage } from './lib/city-page.mjs';

// Always the same places, with nobody else around: whoever happens to come along may be about to turn off, to overtake somebody or to stop.
const PATHS = [[477.1, 768.6], [543.7, 856.5], [581.2, 860.2], [-117.3, -48.9], [-72.3, -78.2], [-81.3, 102.8]], SQUARE = [[-32, 8], [24, 8], [-24, 8]]; // straight for 15 m each way, 2 m free on either side; and on Gustaf Adolfs torg, walked from north to south
const CORNER = [329.9, 773.5], KERB = [445.4, 809.8], TOUCH = 0.6, LENS = 0.7; // where the corner of a house leaves 35 cm beside the path; a pavement with room on the side of the houses; m between the middle of somebody and the visitor; m within which people may dissolve
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

const city = await cityPage({ looks: false });
try {
  const { met, overtaken } = await city.page.evaluate(async ({ paths, square, corner, kerb, lens }) => {
    const { ctx, player, land } = window.__game, P = player.position, met = [], overtaken = [], used = new Set();
    try {
    const step = async (n) => { for (let i = 0; i < n; i++) ctx._update(1 / 30); await new Promise((r) => { setTimeout(r, 0); }); };
    const go = async (x, z) => { land(x, z); player.walk(true); for (let i = 0; i < 20; i++) await step(10); };
    /** Somebody alone or a few together, not yet met, taken out of the crowd round a place that is empty otherwise. */
    const take = async (mode, two, [x, z]) => {
      for (let i = 0; i < 40; i++) {
        const g = ctx.crowd.groups.find((o) => o.mode === mode && (o.members.length > 1) === two && ctx.crowd.isOut(o) && !o.run && !used.has(o));
        if (!g) { await step(15); continue; }
        used.add(g);
        for (const o of [...ctx.crowd.groups]) if (o !== g && Math.hypot(o.x - x, o.z - z) < 16) ctx.crowd.remove(o);
        return Object.assign(g, { lit: null, pause: 0, passing: 0, over: 0, px: 0, pz: 0, ax: 0, az: 0, fresh: true });
      }
      return null;
    };
    /** Puts them on the footpath there, so many metres before it. */
    const put = async (spot, dir, two, before) => {
      const way = ctx.crowd.pathsNear(spot[0], spot[1], 2)[0], g = way && await take('path', two, spot);
      if (!g) return null;
      Object.assign(g, { e: way.e, s: Math.max(0.1, Math.min(way.e.len - 0.1, way.s - dir * before)), i: 0, dir, lane: 0 });
      await step(1);
      return g;
    };
    const meet = async (g, at, h, behind, where, aside = false) => { // aside: the visitor looks across their way
      let nearest = 9, gone = 0, road = 0, passed = false;
      for (let i = 0; i < 100 && !passed; i++) {
        g.pause = 0; // nobody stops to look at something
        P.x = at[0]; P.z = at[1]; player.heading = behind ? h : aside ? h + Math.PI / 2 : h + Math.PI;
        await step(3);
        for (const p of g.members) {
          const d = Math.hypot(p.x - at[0], p.z - at[1]);
          nearest = Math.min(nearest, d);
          if (d < 3 && ctx.crowd.badSpot(p.x, p.z)) road++;
          if (d > lens + 0.3) gone = Math.max(gone, p.gone);
        }
        passed = (g.x - at[0]) * Math.sin(h) + (g.z - at[1]) * Math.cos(h) > 1.5;
      }
      met.push({ who: g.members.length, where, behind, nearest: +nearest.toFixed(2), gone: +gone.toFixed(2), road, passed, at: at.map(Math.round).join(' ') });
    };
    // The visitor walks up from 4 m behind somebody alone: how far aside are they when there is a metre between them?
    const overtake = async (g) => {
      const h = g.h, from = [g.x - Math.sin(h) * 4, g.z - Math.cos(h) * 4];
      for (let i = 0; i < 300; i++) {
        g.pause = 0;
        P.x = from[0] + Math.sin(h) * 2.2 * i / 30; P.z = from[1] + Math.cos(h) * 2.2 * i / 30; player.heading = h; player.speed = 2.2;
        await step(1);
        const [p] = g.members, rx = p.x - P.x, rz = p.z - P.z;
        if (Math.hypot(rx, rz) < 1 || rx * Math.sin(h) + rz * Math.cos(h) < 0.6) { overtaken.push(+Math.abs(rx * Math.cos(h) - rz * Math.sin(h)).toFixed(2)); break; }
      }
      player.speed = 0;
    };
    // On footpaths and on a square: some come from behind, and two abreast need more room.
    let n = 0;
    for (const spot of paths) {
      await go(...spot);
      for (const dir of [1, -1]) {
        const g = await put(spot, dir, n % 2 === 0, 6);
        n++;
        if (g) await meet(g, [g.x + Math.sin(g.h) * 6, g.z + Math.cos(g.h) * 6], g.h, n % 3 === 0, 'path', n % 4 === 1);
      }
    }
    await go(0, 0);
    for (const spot of square) {
      const g = await take('roam', true, spot);
      if (!g) continue;
      Object.assign(g, { x: spot[0], z: spot[1] - 6, tx: spot[0], tz: spot[1] + 8, h: 0 });
      await meet(g, spot, 0, false, 'roam');
    }
    // Beside the corner of a house and beside a kerb, from both sides, alone and in pairs.
    for (const [name, spot] of [['corner', corner], ['kerb', kerb]]) {
      await go(...spot);
      for (const dir of [1, -1]) for (const two of [false, true]) {
        const g = await put(spot, dir, two, 5);
        if (g) await meet(g, spot, g.h, false, name);
      }
    }
    for (const spot of paths.slice(0, 2)) {
      await go(...spot);
      for (const dir of [1, -1]) {
        const g = await put(spot, dir, false, 6);
        if (g) await overtake(g);
      }
    }
    return { met, overtaken };
    } finally { player.walk(false); }
  }, { paths: PATHS, square: SQUARE, corner: CORNER, kerb: KERB, lens: LENS });
  const show = (l) => l.map((m) => `${m.who} (${m.where}) at ${m.at}${m.behind ? ' from behind' : ''}: ${m.nearest} m, ${m.gone} gone`).join('; ');
  check('there are walkers to meet', met.length === PATHS.length * 2 + SQUARE.length + 8, `${met.length} groups`);
  check('nobody dissolves in front of somebody on foot', met.every((m) => !m.gone), show(met.filter((m) => m.gone)));
  const through = met.filter((m) => m.nearest < TOUCH);
  check('and they walk round the visitor, not through', !through.length, show(through));
  const open = met.filter((m) => m.where !== 'corner'), past = open.filter((m) => m.passed); // at the corner they may turn back
  check('they get past', past.length >= open.length - 2, `${past.length} of ${open.length}`);
  const wide = past.filter((m) => m.nearest > 0.72).length; // the rest slid past, shoulder to shoulder
  check('most of them in good time', wide >= open.length * 0.7, `${wide} of ${open.length}`);
  check('nor does one walk into the back of somebody', overtaken.length === 4 && overtaken.every((d) => d >= 0.5), `${overtaken.join(', ')} m aside`);
  const wet = met.filter((m) => m.where === 'kerb' && (m.road || m.nearest < 0.72 || !m.passed));
  check('beside a kerb they take the side of the houses', !wet.length, show(wet));
  console.log(`     ${show(met)}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; '));
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
