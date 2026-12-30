// At traffic lights people wait for the walker's green before they step onto the crossing, so that the drivers who have green can go. Some look round and
// cross at red (the owner, 26 December: not everybody is a robot), but only if nothing comes. Steps the game, draws nothing.
// Build first (npm run build). Usage: node tests/people-lights.mjs [outDir]
// run-all: 120 s
import { cityPage } from './lib/city-page.mjs';

const PLACES = [['Södra Vägen', 700, 700], ['Vasagatan', 330, 640], ['Vasagatan without traffic', 330, 640, true]]; // the bike stands beside the crossings: on one, the drivers would wait for it
const MINUTES = 3, RED = 3, STAND = 30; // s of game time that somebody waits at the most: a light is red for 17.5 of its 24 s, then a driver may still have to pass
// RED: groups that may step out at red in front of something that drives; one that swerves in front of the light may be counted.
let failed = 0, crossed = 0, red = 0, dared = 0;
const where = [];
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

let city;
try {
  city = await cityPage({ looks: false });
  for (const [name, x, z, empty] of PLACES) {
    const r = await city.page.evaluate(async ({ x, z, minutes, empty }) => {
      const { ctx, land } = window.__game, { traffic, trams } = ctx;
      if (empty) { ctx.traffic = { ...traffic, vehicles: [] }; ctx.trams = { ...trams, list: [] }; } // for the people nothing drives any more
      land(x, z);
      const on = new Map(), stood = new Map(), red = [];
      const patient = new Set();
      let crossed = 0, dared = 0, nowhere = 0, longest = 0, at = '';
      for (let i = 0; i < minutes * 1200 && !(empty && dared >= 3 && patient.size >= 3); i++) { // without traffic: until both have been seen
        ctx._update(0.05);
        if (i % 25 === 0) await new Promise((q) => { setTimeout(q, 0); });
        if (i % 5 || i < 400) continue; // 20 s: those who were put onto a crossing leave it
        const lightAt = ctx.streetDetails.lightAt;
        const drives = [...ctx.traffic.vehicles.filter((v) => !v.gone && v.heading !== null && v.speed > 1).map((v) => [v.x, v.z, Math.sin(v.heading), Math.cos(v.heading), v.speed, v.type.length / 2]),
          ...ctx.trams.list.filter((t) => t.state !== 'away' && t.speed > 1).flatMap((t) => t.cars.filter((c) => c.visible && c.depth <= 2).map((c) => [c.x, c.z, c.dx, c.dz, t.speed, 5.6]))];
        // Does one that drives straight on get within 2 m of the first 8 m of their way in the next 3 s?
        const comes = (g, dx, dz) => drives.some(([vx, vz, ux, uz, v, half]) => [0, 2, 4, 6, 8].some((m) => {
          const rx = g.x + dx * m - vx, rz = g.z + dz * m - vz, along = rx * ux + rz * uz;
          return along > -half && along < half + v * 3 && Math.abs(rx * uz - rz * ux) < 2;
        }));
        for (const g of ctx.crowd.groups) {
          if (g.fresh || g.mode !== 'path') { on.delete(g); continue; }
          const dx = Math.sin(g.h), dz = Math.cos(g.h), light = lightAt(g.x, g.z, dx, dz);
          if (light && on.get(g) === false && g.v > 0.3) {
            crossed++;
            if (!light.green && [-1.5, 1.5].every((s) => lightAt(g.x, g.z, dx, dz, s)?.green === false)) {
              if (g.e.lit?.some((l) => Number.isNaN(g.dir > 0 ? l.before : l.after))) nowhere++; // a path that comes along the street: no place to wait
              else if (comes(g, dx, dz)) red.push(`${Math.round(g.x)} ${Math.round(g.z)}${g.e.cross ? '' : ' beside a crossing'}${g.run ? ' runs' : ''}`);
              else dared++;
            }
          }
          on.set(g, !!light);
          const s = g.v < 0.1 && g.lit ? (stood.get(g) || 0) + 0.25 : 0;
          stood.set(g, s);
          if (s > 8) patient.add(g);
          if (s > longest) { longest = s; at = `${Math.round(g.x)} ${Math.round(g.z)}`; }
        }
      }
      Object.assign(ctx, { traffic, trams });
      return { crossed, dared, patient: patient.size, nowhere, red, longest, at };
    }, { x, z, minutes: empty ? 10 : MINUTES, empty });
    console.log(`     ${name}: ${r.crossed} groups crossed, ${r.dared} at red when nothing came, ${r.red.length} in front of something, ${r.nowhere} where there is no place to wait`);
    check(`nobody waits at the kerb for ever at ${name}`, r.longest < STAND, `${r.longest} s at ${r.at}, at most ${STAND}`);
    if (empty) {
      check('where nothing drives some do not wait for the green', r.dared >= 3, `${r.dared} groups, at least 3`);
      check('and others do all the same', r.patient >= 3, `${r.patient} stood for more than 8 s, at least 3`);
      continue;
    }
    crossed += r.crossed; dared += r.dared; red += r.red.length; where.push(...r.red);
  }
  check('people cross at the lights at all', crossed > 8, `${crossed} groups`);
  check('and hardly anybody steps out at red in front of something', red <= RED, `${red} of ${crossed}, and ${dared} when nothing came; at most ${RED}: ${[...new Set(where)].slice(0, 12).join(', ')}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; '));
} finally { await city?.close(); }
process.exit(failed ? 1 : 0);
