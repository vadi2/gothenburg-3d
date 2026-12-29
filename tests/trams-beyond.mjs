// Trams do not vanish at the edge of the map: they run on over the rails of beyond-rails.js, at their height, and come back on the track beside it.
// Build first (npm run build). Usage: node tests/trams-beyond.mjs
import { cityPage } from './lib/city-page.mjs';

let failed = false;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); failed ||= !ok; };
// Where a line leaves the map [x, z]. At (-3973, -677) a tunnel follows after 180 m, which the data leaves out: there they still turn round at the edge.
// Frolunda: up to the bridge of Tunnlandsgatan, which is too low (LOW_BRIDGES in src/features/trams/beyond.js).
const LINES = { Frolunda: [-2478, 4141], Saltholmen: [-3973, 3045], Molndal: [2616, 4141], Kortedala: [3014, -2538], Bergsjon: [3759, -1524], Angered: [2273, -2538] };
const LEAST = { Frolunda: 180 }, ALL = 495, TRACK = 0.3, SECONDS = 420; // m beyond the map; m that a car may stand above or below its rails (0.1 seen); game time to watch

const city = await cityPage();
try {
  const net = await city.page.evaluate(async (lines) => {
    const { ctx } = window.__game, [west, south, east, north] = (await ctx.load('meta')).extent_m, { edges } = ctx.trams.network;
    const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0)), end = (e) => e.pts.slice(-2);
    /** From where a line leaves the map to where its trams disappear: how far out that is, and how far from where they appear again. */
    const follow = ([x, z]) => {
      const start = edges.find((e) => Math.hypot(end(e)[0] - x, end(e)[1] - z) < 3), seen = new Set([start]), last = [];
      if (!start) return null;
      for (const e of seen) { if (!e.next.length) last.push(e); for (const f of e.next) seen.add(f); }
      return last.filter((e) => Math.hypot(end(e)[0] - x, end(e)[1] - z) < 1200).flatMap((e) => {
        const back = ctx.trams.rounds.flatMap(({ steps }) => steps.flatMap((s, i) => (s.e === e ? [steps[(i + 1) % steps.length].e.pts] : []))); // where the lines that leave here come back
        return (back.length ? back : [[Infinity, 0]]).map((pts) => [out(...end(e)), Math.hypot(end(e)[0] - pts[0], end(e)[1] - pts[1])]);
      });
    };
    return Object.fromEntries(Object.entries(lines).map(([name, at]) => [name, follow(at)]));
  }, LINES);
  for (const [name, ends] of Object.entries(net)) {
    check(`${name}: trams go on beyond the map and come back beside`, ends?.length > 0 && ends.every(([far, back]) => far > (LEAST[name] ?? ALL) && back < 10), ends ? ends.map((e) => `${e.map(Math.round).join(' m out, back ')} m away`).join('; ') || 'no end' : 'no trams on it');
  }

  const seen = await city.page.evaluate(async ({ SECONDS }) => {
    const { ctx } = window.__game, [west, south, east, north] = (await ctx.load('meta')).extent_m, r = { looks: 0, off: 0, none: 0, far: 0 };
    const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
    for (let i = 0; i < SECONDS * 5; i++) {
      ctx._update(0.2);
      if (i % 100 === 0) await new Promise((q) => { setTimeout(q); });
      if (i % 5 === 0) for (const t of ctx.trams.list) for (const c of t.cars) if (c.visible && out(c.x, c.z) > 6) {
        const y = ctx.farRailAt(c.x, c.z);
        r.looks++; r.far = Math.max(r.far, out(c.x, c.z));
        if (y === undefined) r.none++; else r.off = Math.max(r.off, Math.abs(c.y - 0.24 - y)); // RAIL_Y in trams.js
      }
    }
    return r;
  }, { SECONDS });
  check('trams are seen out there', seen.looks > 100 && seen.far > 200, `${seen.looks} looks, up to ${Math.round(seen.far)} m out`);
  check('they stand on their rails', seen.none === 0 && seen.off < TRACK, `${seen.off.toFixed(2)} m off at most, ${seen.none} beside the track`);

  // Nothing stands in their way out there, and no bridge is too low for a tram of 3.6 m.
  const way = await city.page.evaluate(async () => {
    const { ctx } = window.__game, [west, south, east, north] = (await ctx.load('meta')).extent_m, posts = new Set(), low = new Set();
    const out = (x, z) => Math.hypot(Math.max(west - x, x - east, 0), Math.max(-north - z, z + south, 0));
    let m = 0;
    for (const { pts } of ctx.trams.network.edges) for (let i = 0; i + 3 < pts.length; i += 2) {
      const dx = pts[i + 2] - pts[i], dz = pts[i + 3] - pts[i + 1], l = Math.hypot(dx, dz);
      for (let d = 0; d < l; d += 0.5) {
        const x = pts[i] + dx * d / l, z = pts[i + 1] + dz * d / l;
        if (out(x, z) < 1) continue;
        m += 0.5;
        const y = ctx.farRailAt(x, z) ?? ctx.heightAt(x, z);
        for (const o of [-0.7, 0, 0.7]) {
          const u = x - dz / l * o, v = z + dx / l * o, hit = ctx.postAt(u, v, 0.7, undefined, undefined, y) ?? ctx.blockedAt(u, v), deck = ctx.heightAt(u, v, Infinity) - y;
          if (hit && hit.kind !== 'tram' && hit.kind !== 'pillar' /* below the track */) posts.add(`${hit.kind} at ${Math.round(u)}, ${Math.round(v)}`);
          if (deck > 0.5 && deck < 4.2) low.add(`${deck.toFixed(1)} m at ${Math.round(u)}, ${Math.round(v)}`);
        }
      }
    }
    return { m, posts: [...posts], low: [...low] };
  });
  check('nothing stands on the tracks out there', way.m > 3000 && !way.posts.length, `${way.m} m, ${way.posts.slice(0, 8).join('; ') || 'free'}`);
  check('no bridge out there is too low', !way.low.length, way.low.slice(0, 8).join('; ') || 'none');
  // Every track out there has its two rails, also past the last tram, and Mölndal's go on below the station; the viaduct by the shops of Biskopsgården has room below it.
  const drawn = await city.page.evaluate(async () => {
    const { ctx } = window.__game, { tracks } = await ctx.load('beyond-rails'), at = new Set(), key = (x, z) => `${Math.round(x / 4)},${Math.round(z / 4)}`;
    ctx.scene.getObjectByName('beyond-rails').traverse((o) => { if (o.name === 'beyond-rails-rails') { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) at.add(key(p.getX(i), p.getZ(i))); } });
    let m = 0, bare = 0;
    for (const { p } of tracks) for (let i = 2; i < p.length; i += 2) {
      const [ax, az, bx, bz] = [p[i - 2] / 10, -p[i - 1] / 10, p[i] / 10, -p[i + 1] / 10], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4);
      for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; m += 4; if (![-1, 0, 1].some((a) => [-1, 0, 1].some((b) => at.has(key(x + a * 4, z + b * 4))))) bare += 4; }
    }
    const room = [[-4405, -654.5], [-4400, -656]].map(([x, z]) => ctx.farRailAt(x, z) - ctx.heightAt(x, z));
    // What the beds are made of below streets that cross over them: 0 is ballast, 3 asphalt.
    const spots = [[2934, 4731], [2993, 5057], [-4374, -1797], [-4256, -2814], [-4343, -2323], [-2499, 4348]], below = spots.map(() => ({ far: Infinity, kind: -1 }));
    ctx.scene.getObjectByName('beyond-rails').traverse((o) => {
      const { position: p, bed } = o.geometry?.attributes ?? {};
      if (bed) for (let i = 0; i < p.count; i++) spots.forEach(([x, z], k) => { const far = Math.hypot(p.getX(i) - x, p.getZ(i) - z); if (far < below[k].far) below[k] = { far, kind: bed.getZ(i) }; });
    });
    return { m, bare, room, below, station: [5735, 5745, 5760, 5770].map((z) => [3006, 3008, 3010, 3012, 3014, 3016].filter((x) => ctx.farRailAt(x, z) !== undefined).length) };
  });
  check('every track has rails', drawn.m > 130000 && !drawn.bare, `${Math.round(drawn.m / 1000)} km, ${drawn.bare} m without`);
  check('the tracks go on below the station of Mölndal', drawn.station.every((n) => n > 1), drawn.station.join(', '));
  check('there is room below the viaduct in Biskopsgården', drawn.room.every((y) => y > 3), drawn.room.map((y) => y.toFixed(1)).join(', '));
  check('tracks lie on ballast below the bridges of streets', drawn.below.every((b) => b.far < 6 && b.kind === 0), drawn.below.map((b) => `${b.kind} (${b.far.toFixed(1)} m)`).join(', '));
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
