// The two tram stops high on a viaduct have platforms up there: a shelter, people who wait on them and not on the street below, and a way up that a wheel
// can take; and below them the street stays free. And no stop has a shelter of the game's own beside the real one from the map.
// Build first (npm run build). Usage: node tests/viaduct-stops.mjs
// run-all: 5 s
import { cityPage } from './lib/city-page.mjs';

// Each: the middle of the shelter, and a way up from the street: [x, z] by [x, z].
const PLATFORMS = [
  { name: 'Eketrägatan, north', shelter: [-2838, -1242.8], way: [[-2856.4, -1243.6], [-2866.5, -1239.6], [-2865.9, -1235.8], [-2859, -1237.5], [-2857.2, -1237.9], [-2834.5, -1243.4]] },
  { name: 'Eketrägatan, south', shelter: [-2834.2, -1232.7], way: [[-2851.6, -1227.4], [-2856.8, -1225.1], [-2861.8, -1223.8], [-2863.4, -1224.2], [-2863.6, -1225.8], [-2857, -1227.5], [-2855.4, -1227.9], [-2832.6, -1233.3]] },
  { name: 'by the footbridge, north', shelter: [-1285.3, -1491.8], way: [[-1314.8, -1491.7], [-1309.8, -1491.7], [-1290.2, -1491.4]] },
  { name: 'by the footbridge, south', shelter: [-1287.2, -1481.5], way: [[-1315, -1482.2], [-1310, -1482.1], [-1289.3, -1481.7]] },
];
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
try {
  city = await cityPage();
  for (const { name, shelter, way } of PLATFORMS) {
    const r = await city.page.evaluate(({ shelter: [x, z], way }) => {
      const { ctx } = window.__game, top = ctx.highPlatformAt?.(x, z) ?? null, roof = ctx.roofAt(x, z), ground = ctx.groundAt(x, z);
      const [[ax, az], [bx, bz]] = way.slice(-2), long = Math.hypot(bx - ax, bz - az), across = (it) => Math.abs((it.x - x) * (bz - az) - (it.z - z) * (bx - ax)) / long;
      const mine = (it) => Math.hypot(it.x - x, it.z - z) < 25 && across(it) < 3 && ctx.highPlatformAt(it.x, it.z) !== null; // not on the one across the tracks
      // Up along the way: the largest step of a wheel, and the height it ends at.
      let y = way[0][0] < -2000 ? ctx.groundAt(...way[0]) : ctx.heightAt(...way[0], Infinity), step = 0;
      for (let i = 1; i < way.length; i++) {
        const [ax, az] = way[i - 1], [bx, bz] = way[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2);
        for (let k = 1; k <= n; k++) {
          const px = ax + ((bx - ax) * k) / n, pz = az + ((bz - az) * k) / n, h = ctx.heightAt(px, pz, y), to = h + (ctx.platformAt(px, pz, h) || 0);
          step = Math.max(step, Math.abs(to - y)); y = to;
        }
      }
      return {
        top: top === null ? null : +(top - ground).toFixed(2), kerb: top === null ? null : +(top - ctx.heightAt(x, z, Infinity)).toFixed(2), roof: roof && +(roof.under - top).toFixed(2),
        below: +(ctx.platformAt(x, z, ground)).toFixed(2), stops: ctx.crowd.stops.filter(mine).length, sign: ctx.posts.filter((p) => p.kind === 'stop').flatMap((p) => p.items).filter(mine).length,
        step: +step.toFixed(2), end: +(y - top).toFixed(2),
      };
    }, { shelter, way });
    check(`${name}: a platform on the viaduct`, r.top > 2 && Math.abs(r.kerb - 0.3) < 0.03, `${r.top} m above the ground, ${r.kerb} m above the deck`);
    check(`${name}: its shelter stands on it`, r.roof > 2 && r.roof < 3, `${r.roof} m of room below the roof`);
    check(`${name}: a sign, and a place where people wait`, r.stops === 1 && r.sign === 1, `${r.stops} places, ${r.sign} signs`);
    check(`${name}: one gets up there`, r.step < 0.36 && Math.abs(r.end) < 0.1, `highest step ${r.step} m, ends ${r.end} m from it`);
    check(`${name}: the street below knows nothing of it`, r.below === 0, `${r.below} m`);
  }
  // Whoever waits there stands on the platform.
  const waiting = await city.page.evaluate(async ([x, z]) => {
    const { ctx } = window.__game;
    window.__game.land(x, z + 12);
    let seen = [];
    for (let i = 0; i < 600 && !seen.length; i++) {
      ctx._update(0.05);
      seen = ctx.crowd.groups.filter((g) => g.waiting && ctx.highPlatformAt(g.x, g.z) !== null).map((g) => +(g.at - ctx.heightAt(g.x, g.z, Infinity)).toFixed(2));
      if (i % 20 === 19) await new Promise((done) => { setTimeout(done, 0); });
    }
    return seen;
  }, PLATFORMS[3].shelter);
  check('who waits stands up there', waiting.length > 0 && waiting.every((d) => Math.abs(d) < 0.05), `${waiting.length} groups, ${waiting.filter((d) => Math.abs(d) >= 0.05).length} elsewhere`);

  const twice = await city.page.evaluate(async () => {
    const { ctx } = window.__game, { buildings } = await ctx.load('buildings'), real = buildings.filter((b) => b.c === 'shelter').map((b) => b.r[0]);
    const own = ctx.posts.filter((p) => p.kind === 'shelter').flatMap((p) => p.items), close = ({ x, z }, r) => r.some((_, i) => i % 2 === 0 && Math.hypot(r[i] / 10 - x, -r[i + 1] / 10 - z) < 3);
    return { own: own.length, twice: own.filter((o) => real.some((r) => close(o, r))).map((o) => `${Math.round(o.x)} ${Math.round(o.z)}`) };
  });
  check('no second shelter beside a real one', twice.own > 100 && twice.twice.length < 13, `${twice.twice.length} of ${twice.own}: ${twice.twice.slice(0, 12).join('; ')}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0);
