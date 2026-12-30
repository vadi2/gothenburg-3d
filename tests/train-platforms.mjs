// The platforms of the railway stations: clear of the tracks, level, with a ramp at the open end that a wheel gets up, and sides that it does not. People and benches stand on top,
// the posts of the roofs in the middle, and no roof hangs over a track.
// Build first (npm run build). Usage: node tests/train-platforms.mjs
// run-all: 60 s
import { cityPage } from './lib/city-page.mjs';

let failed = 0, city;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

try {
  city = await cityPage();
  const r = await city.page.evaluate(async () => {
    const { ctx } = window.__game, { islands } = ctx.trainPlatforms, { segments } = await ctx.load('roads'), out = { islands: islands.length, roofs: ctx.stats.trainPlatforms.roofs, posts: ctx.stats.trainPlatforms.posts };
    const rails = segments.filter((s) => s.t === 'rail' && !s.tu).flatMap(({ p }) => Array.from({ length: p.length / 2 - 1 }, (_, i) => [p[2 * i] / 10, -p[2 * i + 1] / 10, p[2 * i + 2] / 10, -p[2 * i + 3] / 10]));
    const toRail = (x, z) => Math.sqrt(Math.min(...rails.map(([ax, az, bx, bz]) => {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      return (ax + dx * t - x) ** 2 + (az + dz * t - z) ** 2;
    })));
    const at = (q, o) => [q.x + q.nx * o, q.z + q.nz * o], high = (x, z) => ctx.heightAt(x, z) + ctx.platformAt(x, z);
    out.track = Infinity; out.roofTrack = Infinity; out.low = Infinity; out.slope = 0; out.step = 0; out.open = []; out.sides = []; out.walled = []; out.noRoof = 0;
    for (const { n, rows, roof } of islands) {
      rows.forEach((q, i) => {
        for (const o of [q.l, -q.r]) out.track = Math.min(out.track, toRail(...at(q, o)));
        if (i > 2 && i < rows.length - 3) out.low = Math.min(out.low, ctx.platformAt(q.x, q.z));
        if (i > 1) out.slope = Math.max(out.slope, Math.abs(q.y - rows[i - 1].y) / (q.s - rows[i - 1].s));
        if (roof && i > roof[0] && i < roof[1]) { if (!(ctx.roofAt(q.x, q.z)?.under > q.full + 3)) out.noRoof++; }
      });
      // Onto it over its eastern end, from 1 m outside, and along it.
      const e = rows.at(-1), f = rows.at(-6), l = Math.hypot(e.x - f.x, e.z - f.z), ux = (f.x - e.x) / l, uz = (f.z - e.z) / l;
      let y = high(e.x - ux, e.z - uz);
      for (let s = -1; s < 14; s += 0.1) {
        const x = e.x + ux * s, z = e.z + uz * s, h = high(x, z);
        out.step = Math.max(out.step, Math.abs(h - y)); y = h;
        if (ctx.blockedAt(x, z)?.kind === 'platform-edge') out.open.push(`${n} at ${x.toFixed(0)},${z.toFixed(0)}`);
      }
      const q = rows[rows.length >> 1]; // and not up its sides
      const { position } = ctx.player, was = position.clone(), closed = (o) => ctx.blockedAt(...at(q, o))?.kind === 'platform-edge', edges = [q.l - 0.1, -q.r + 0.1];
      const from = (o) => { const [x, z] = at(q, o); position.set(x, ctx.heightAt(x, z), z); };
      edges.forEach((o, k) => { from(k ? -q.r - 0.8 : q.l + 0.8); if (!closed(o)) out.sides.push(n); });
      from(0); // who is up there may ride down
      if (edges.some(closed)) out.walled.push(n);
      position.copy(was);
    }
    const { stops } = ctx.trainPlatforms; // where a track ends before the station house
    out.stops = stops.length; out.walledIn = stops.filter(({ x, z }) => ctx.blockedAt(x, z)?.kind === 'building').length;
    const all = ctx.posts.filter((l) => l.kind === 'buffer-stop').flatMap((l) => l.items);
    out.twice = stops.filter((o) => all.filter((q) => Math.hypot(q.x - o.x, q.z - o.z) < 2.6).length !== 1).length;
    out.overTrack = 0;
    for (const [ax, az, bx, bz] of rails) if (ax > 470 && ax < 700 && az < -170 && az > -400) for (let t = 0; t < 1; t += 0.1) { const o = ctx.roofAt(ax + (bx - ax) * t, az + (bz - az) * t); if (o && o.under < 12) out.overTrack++; }
    // Who waits
    window.__game.land(596, -262);
    const feet = new Map();
    for (let i = 0; i < 900; i++) {
      ctx._update(0.05);
      for (const g of ctx.crowd.groups) if (g.it?.on?.train) for (const [x, z] of ctx.crowd.placesOf(g)) feet.set(g, Math.max(feet.get(g) ?? 0, Math.abs(ctx.floor.above(x, z, ctx.heightAt(x, z)) - ctx.trainPlatforms.at(x, z))) + (ctx.trainPlatforms.at(x, z) < 0.3 ? 9 : 0));
      if (i % 20 === 19) await new Promise((done) => { setTimeout(done, 0); });
    }
    out.waiting = feet.size; out.beside = [...feet.values()].filter((v) => v > 0.1).length;
    const benches = ctx.posts.filter((p) => p.kind === 'bench').flatMap((p) => p.items).filter((q) => ctx.trainPlatforms.at(q.x, q.z) > 0.3);
    out.benches = benches.length; out.sunk = benches.filter((q) => Math.abs(q.y - high(q.x, q.z)) > 0.1).length;
    return out;
  });
  check('islands with roofs', r.islands === 9 && r.roofs === 8 && r.posts > 80, `${r.islands}, ${r.roofs} with a roof on ${r.posts} posts and things`);
  check('room for the trains', r.track > 1.5, `nearest edge ${r.track.toFixed(2)} m from the middle of a track`);
  check('as high as one steps out', r.low > 0.45 && r.slope < 0.1, `${r.low.toFixed(2)} m or more above the ground, slopes up to ${(r.slope * 100).toFixed(0)} %`);
  check('a wheel gets up at the end', r.step < 0.3 && !r.open.length, `highest step ${r.step.toFixed(2)} m, blocked ${r.open.slice(0, 5).join(' ') || 'nowhere'}`);
  check('but not up the side', !r.sides.length, r.sides.join(' ') || 'all closed');
  check('who is on top may ride off it', !r.walled.length, r.walled.join(' ') || 'all open');
  check('a roof over the middle, none over the tracks', !r.noRoof && !r.overTrack, `${r.noRoof} places without, ${r.overTrack} places of tracks under one`);
  check('a buffer stop at the end of each track, outside the walls', r.stops === 15 && !r.walledIn && !r.twice, `${r.stops}, ${r.walledIn} in a house, ${r.twice} with another in the same place`);
  check('people wait on top', r.waiting > 5 && !r.beside, `${r.waiting} groups, ${r.beside} beside or in it`);
  check('so do the benches of the map', r.benches > 0 && !r.sunk, `${r.benches}, ${r.sunk} sunk`);
} catch (err) { failed++; console.error(err); } finally { await city?.close(); }
process.exit(failed ? 1 : 0);
