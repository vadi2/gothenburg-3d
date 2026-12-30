// The trains that stand at the Central Station: on their rails, clear of platforms, posts, houses, roofs and each other, and not to be ridden through.
// Build first (npm run build). Usage: node tests/standing-trains.mjs
// run-all: 45 s
import { cityPage } from './lib/city-page.mjs';

let failed = 0, city;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

try {
  city = await cityPage();
  const r = await city.page.evaluate(() => {
    const { ctx } = window.__game, trains = ctx.standingTrains, out = { trains: trains.length, cars: 0, platform: [], post: [], through: [], roof: [], off: 0, meet: Infinity }, spots = [];
    trains.forEach(({ name, cars }, n) => cars.forEach(([a, b], k) => {
      out.cars++;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, ya = ctx.heightAt(...a), yb = ctx.heightAt(...b);
      for (let t = 0; t <= 1.0001; t += 1 / 24) {
        const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, place = `${name} ${n}.${k} at ${x.toFixed(1)},${z.toFixed(1)}`;
        out.off = Math.max(out.off, Math.abs(ya + (yb - ya) * t - ctx.heightAt(x, z)));
        for (const o of [-1.46, 1.46]) {
          const [px, pz] = [x + nx * o, z + nz * o];
          if (ctx.trainPlatforms.at(px, pz) > 0) out.platform.push(place);
          const post = ctx.postAt(px, pz, 0.05);
          if (post) out.post.push(`${place} ${post.kind}`);
        }
        // The body is round: how high it reaches at so many metres from its middle, with what stands on its roof and the rail under it.
        for (const [o, high] of [[1.46, 3.05], [1.39, 3.4], [1.26, 3.8], [0.91, 4.15], [0.75, 4.47], [0, 4.47]]) for (const side of [-o, o]) {
          const roof = ctx.roofAt(x + nx * side, z + nz * side);
          if (roof && roof.under < ya + (yb - ya) * t + high) out.roof.push(place);
        }
        if (t > 0.02 && t < 0.98 && !ctx.blockedAt(x, z)) out.through.push(place);
        spots.push([n, x, z]);
      }
    }));
    for (const [n, x, z] of spots) for (const [m, u, v] of spots) if (m > n) out.meet = Math.min(out.meet, Math.hypot(x - u, z - v));
    return out;
  });
  const some = (list) => (list.length ? `${list.length}: ${list.slice(0, 5).join('; ')}` : 'none');
  check('trains stand there', r.trains === 9 && r.cars > 30, `${r.trains} trains, ${r.cars} cars`);
  check('none cuts into a platform', !r.platform.length, some(r.platform));
  check('none into a post', !r.post.length, some(r.post));
  check('none into a roof', !r.roof.length, some(r.roof));
  check('nor into each other', r.meet > 3.2, `${r.meet.toFixed(2)} m from middle to middle`);
  check('no bike gets through', !r.through.length, some(r.through));
  check('on their rails', r.off < 0.15, `at most ${r.off.toFixed(2)} m above or below them`);
} catch (err) { failed++; console.error(err); } finally { await city?.close(); }
process.exit(failed ? 1 : 0);
