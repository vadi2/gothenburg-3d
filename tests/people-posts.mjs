// Nobody stands in a bollard, a bin or a parked bike or walks through one, and nobody shoots sideways.
// Steps the game, draws nothing. Build first (npm run build). Usage: node tests/people-posts.mjs
// run-all: 50 s
import { cityPage } from './lib/city-page.mjs';

// Gustaf Adolfs torg, Avenyn, Haga and narrow pavements with bollards, sandwich boards and lamps in them; m round the camera (from 30 m on, people out of the picture are left where they were drawn last); m in a thirtieth of a second, and how many in 10,000 steps may be longer (12 on 30 December before this was looked at, then 0.2); how many of 10,000 steps may be inside something (13 to 33, then below 1)
const PLACES = [[0, 0], [471, 739], [329, 773], [-430, 985], [365, 633], [448, 911], [61, -42]], NEAR = 26, LEAP = 0.2, LEAPS = 5, THROUGH = 4;
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

const city = await cityPage({ looks: false });
try {
  const { inside, seen, through, lost, guests, standing, walkers, steps, leaps, wide, aside, walls } = await city.page.evaluate(async ({ places, near, leap }) => {
    const { ctx, player, land } = window.__game, P = player.position, cam = ctx.camera.position, inside = new Map(), seen = new Map(), stand = new Set(), walk = new Set();
    let wide = 0, aside = 0, walls = 0, steps = 0, leaps = 0, through = 0, lost = 0, guests = 0;
    const pause = () => new Promise((r) => { setTimeout(r, 0); });
    const inPost = (x, z) => ctx.postAt(x, z, 0.1, undefined, undefined, ctx.heightAt(x, z));
    try {
      for (const [x, z] of places) {
        land(x, z);
        player.walk(true);
        for (let i = 0; i < 300; i++) { ctx._update(1 / 30); if (i % 10 === 0) await pause(); }
        // Those who stand, all over the neighbourhood, unless they step aside for somebody just now. (stood Infinity: at a market stall, close to it on purpose)
        for (const g of ctx.crowd.groups) if (g.mode === 'stand' && !g.fresh && g.stood !== Infinity && Math.hypot(g.px, g.pz) < 0.02) for (const [a, b] of ctx.crowd.placesOf(g)) {
          stand.add(`${a} ${b}`);
          const hit = inPost(a, b);
          if (hit) inside.set(`${a} ${b}`, `stands in ${hit.kind} at ${a.toFixed(1)}, ${b.toFixed(1)}`);
        }
        // Somebody whom another feature brings, as trams/boarding.js does: not made by people.js.
        const like = ctx.crowd.groups.find((g) => g.mode === 'path' && g.members.length === 1 && !g.pram && !g.cases && Math.hypot(g.x - x, g.z - z) < 20);
        const guest = like && { ...like.members[0] };
        if (guest) {
          for (const k of ['round', 'offx', 'offz', 'x', 'z']) delete guest[k];
          if (ctx.crowd.add({ mode: 'stand', x: like.x, z: like.z, y: 0.05, rank: 0, members: [guest] })) guests++;
        }
        let last = new Map();
        for (let i = 0; i < 600; i++) {
          if (i === 450) player.walk(false);
          if (i >= 450) { // now a bike comes along the pavement, back and forth, and everybody steps aside
            const u = (i - 450) / 150, a = u * Math.PI * 2;
            P.x = x + Math.sin(a) * 12; P.z = z + Math.sin(2 * a) * 6; player.heading = Math.atan2(Math.cos(a) * 12, Math.cos(2 * a) * 12); player.speed = 5;
          }
          ctx._update(1 / 30);
          if (i % 15 === 0) await pause();
          const now = new Map();
          for (const g of ctx.crowd.groups) if (g.mode !== 'sit' && g.mode !== 'led' && g.stood !== Infinity && ctx.crowd.isOut(g) && !g.fresh && Math.hypot(g.x - cam.x, g.z - cam.z) < near) for (const p of g.members) {
            if (!Number.isFinite(p.x + p.z)) { lost++; continue; }
            const was = last.get(p), hit = inPost(p.x, p.z);
            now.set(p, [p.x, p.z]); steps++;
            if (g.mode !== 'stand') walk.add(p);
            if (g.mode === 'path') {
              if (['building', 'landmark', 'water'].includes(ctx.blockedAt(p.x, p.z)?.kind)) walls++;
              if (g.e.lanes && i < 450) { wide++; if (Math.abs(g.wide) > 1) aside++; }
            }
            if (was && Math.hypot(p.x - was[0], p.z - was[1]) > leap) leaps++;
            if (hit) { through++; seen.set(p, `${hit.kind} at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }
          }
          last = now;
        }
      }
    } finally { player.speed = 0; player.walk(false); }
    return { inside: [...inside.values()], seen: [...seen.values()], through, lost, guests, standing: stand.size, walkers: walk.size, steps, leaps, wide, aside, walls };
  }, { places: PLACES, near: NEAR, leap: LEAP });
  check('there are people to look at', standing > 40 && walkers > 60, `(${standing} standing, ${walkers} walking)`);
  check('everybody has a place, also who is brought by another feature', lost === 0 && guests > 0, `(${guests} brought, ${lost} steps without a place)`);
  check('nobody stands in something', inside.length === 0, inside.slice(0, 8).join('; '));
  check('nor do they walk through it', through / steps * 1e4 < THROUGH, `(${through} of ${steps} steps, ${seen.length} people: ${seen.slice(0, 8).join('; ')})`);
  check('nobody shoots sideways', leaps / steps * 1e4 < LEAPS, `(${leaps} steps of more than ${LEAP} m in ${steps})`);
  check('on wide pavements they walk side by side, not all in one row', wide > 1000 && aside / wide > 0.25, `(${Math.round(aside / wide * 100)}% of ${wide} steps more than 1 m beside the middle of the path)`);
  check('and not through walls', walls / steps * 1e4 < THROUGH, `(${walls} of ${steps} steps)`);
  const errors = await city.errors();
  check('no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await city.close(); }
process.exit(failed ? 1 : 0); // also when all is well: on a shared city the connection to the browser would keep this running
