// On foot you meet people face to face: they stay there (behind a bike whoever comes near the lens dissolves) and walk round you in time.
// Steps the game, draws nothing. Build first (npm run build). Usage: node tests/people-meet.mjs
// run-all: 40 s
import { cityPage } from './lib/city-page.mjs';

const MEET = 12, SQUARE = 3, CORNER = [329.9, 773.5], KERB = [445.4, 809.8], TOUCH = 0.6, LENS = 0.7; // meetings on footpaths, and of pairs on a square; where the corner of a house leaves 35 cm beside the path; a pavement with room on the side of the houses; m between the middle of somebody and the visitor; m within which people may dissolve
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

const city = await cityPage();
try {
  const { met, overtaken } = await city.page.evaluate(async ({ meetings, square, corner, kerb, lens }) => {
    const { ctx, player, land } = window.__game, P = player.position, met = [], overtaken = [], used = new Set();
    let moved = false;
    land(471, 739);
    player.walk(true);
    try {
    const step = async (n) => { for (let i = 0; i < n; i++) ctx._update(1 / 30); await new Promise((r) => { setTimeout(r, 0); }); };
    for (let i = 0; i < 20; i++) await step(10);
    const meet = async (g, at, h, behind, where, aside = false) => { // aside: the visitor looks across their way
      let nearest = 9, gone = 0, road = 0, passed = false;
      for (let i = 0; i < 100 && !passed; i++) {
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
        P.x = from[0] + Math.sin(h) * 2.2 * i / 30; P.z = from[1] + Math.cos(h) * 2.2 * i / 30; player.heading = h; player.speed = 2.2;
        await step(1);
        const [p] = g.members, rx = p.x - P.x, rz = p.z - P.z;
        if (Math.hypot(rx, rz) < 1 || rx * Math.sin(h) + rz * Math.cos(h) < 0.6) { overtaken.push(+Math.abs(rx * Math.cos(h) - rz * Math.sin(h)).toFixed(2)); break; }
      }
      player.speed = 0;
    };
    const free = (o) => ctx.crowd.isOut(o) && !o.fresh && !o.run && !o.lit && !(o.pause > 0) && o.v > 0.8 && !used.has(o);
    for (let n = 0, tries = 0; n < meetings + square && tries < 200; tries++) {
      const roam = n >= meetings; // the last ones on Gustaf Adolfs torg
      if (roam && !moved) { moved = true; land(0, 0); player.walk(true); for (let i = 0; i < 20; i++) await step(10); }
      const behind = n % 3 === 2; // some come from behind
      const pair = roam || n % 2 === 1; // two abreast need more room
      const g = ctx.crowd.groups.find((o) => (o.members.length > 1) === pair && free(o)
        && (roam ? o.mode === 'roam' && Math.hypot(o.tx - o.x, o.tz - o.z) > 7 : o.mode === 'path' && Math.min(o.s, o.e.len - o.s) > 9)
        && [3, 5, 7].every((m) => !ctx.blockedAt(o.x + Math.sin(o.h) * m, o.z + Math.cos(o.h) * m)));
      if (!g) { await step(15); continue; }
      used.add(g); n++;
      const { h } = g, at = [g.x + Math.sin(h) * 6, g.z + Math.cos(h) * 6];
      await meet(g, at, h, behind, g.mode, n % 4 === 1);
      if (n !== meetings) continue;
      // Beside the corner of a house and beside a kerb, from both sides, alone and in pairs: put on that path, 5 m away.
      for (const [name, spot] of [['corner', corner], ['kerb', kerb]]) for (const dir of [1, -1]) for (const two of [false, true]) {
        const way = ctx.crowd.pathsNear(spot[0], spot[1], 2)[0];
        if (!way) continue;
        const w = ctx.crowd.groups.find((o) => (o.members.length > 1) === two && o.mode === 'path' && ctx.crowd.isOut(o) && !o.run && !used.has(o));
        if (!w) continue;
        used.add(w);
        Object.assign(w, { e: way.e, s: Math.max(0.1, Math.min(way.e.len - 0.1, way.s - dir * 5)), i: 0, dir, pause: 0, lane: 0, px: 0, pz: 0, ax: 0, az: 0, fresh: true });
        await step(1);
        await meet(w, spot, w.h, false, name);
      }
      land(471, 739); player.walk(true); // back from the corner
      for (let i = 0; i < 40 && overtaken.length < 4; i++) {
        const w = ctx.crowd.groups.find((o) => o.members.length === 1 && o.mode === 'path' && free(o) && Math.min(o.s, o.e.len - o.s) > 14
          && [1.3, -1.3].some((d) => [0, 2, 4, 6].every((m) => !ctx.blockedAt(o.x + Math.sin(o.h) * m + Math.cos(o.h) * d, o.z + Math.cos(o.h) * m - Math.sin(o.h) * d)))); // room beside them
        if (w) { used.add(w); await overtake(w); } else await step(15);
      }
    }
    return { met, overtaken };
    } finally { player.walk(false); }
  }, { meetings: MEET, square: SQUARE, corner: CORNER, kerb: KERB, lens: LENS });
  const show = (l) => l.map((m) => `${m.who} (${m.where}) at ${m.at}${m.behind ? ' from behind' : ''}: ${m.nearest} m, ${m.gone} gone`).join('; ');
  check('there are walkers to meet', met.length === MEET + SQUARE + 8, `${met.length} groups`);
  check('nobody dissolves in front of somebody on foot', met.every((m) => !m.gone), show(met.filter((m) => m.gone)));
  const through = met.filter((m) => m.nearest < TOUCH);
  check('and they walk round the visitor, not through', !through.length, show(through));
  const roomy = met.filter((m) => m.where !== 'kerb'), wide = roomy.filter((m) => m.nearest > 0.72).length; // the rest slid past, shoulder to shoulder, as many do beside a kerb
  check('most of them in good time', wide >= roomy.length * 0.7, `${wide} of ${roomy.length}`);
  check('nor does one walk into the back of somebody', overtaken.length === 4 && overtaken.every((d) => d >= 0.5), `${overtaken.join(', ')} m aside`);
  const wet = met.filter((m) => m.where === 'kerb' && m.road);
  check('on a pavement they do not step into the road for it', !wet.length, show(wet));
  const open = met.filter((m) => m.where !== 'corner'); // there they may turn back
  check('most get past', open.filter((m) => m.passed).length >= open.length * 0.6, `${open.filter((m) => m.passed).length} of ${open.length}`); // others turn off before
  console.log(`     ${show(met)}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; '));
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
