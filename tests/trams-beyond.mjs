// Trams do not vanish at the edge of the map: they run on over the rails of beyond-rails.js, at their height, and come back on the track beside it.
// Build first (npm run build). Usage: node tests/trams-beyond.mjs
import { cityPage } from './lib/city-page.mjs';

let failed = false;
const check = (what, ok, seen) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} (${seen})`); failed ||= !ok; };
// Where a line leaves the map [x, z]. At (-3973, -677) a tunnel follows after 180 m, which the data leaves out: there they still turn round at the edge.
const LINES = { Frolunda: [-2478, 4141], Saltholmen: [-3973, 3045], Molndal: [2616, 4141], Kortedala: [3014, -2538], Bergsjon: [3759, -1524] };
const LEAST = 495, TRACK = 0.3, SECONDS = 420; // m beyond the map; m that a car may stand above or below its rails (0.1 seen); game time to watch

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
      return last.filter((e) => Math.hypot(end(e)[0] - x, end(e)[1] - z) < 1200).map((e) => [out(...end(e)), Math.hypot(end(e)[0] - e.returnBy.pts[0], end(e)[1] - e.returnBy.pts[1])]);
    };
    return Object.fromEntries(Object.entries(lines).map(([name, at]) => [name, follow(at)]));
  }, LINES);
  for (const [name, ends] of Object.entries(net)) {
    check(`${name}: trams go on beyond the map and come back beside`, ends?.length > 0 && ends.every(([far, back]) => far > LEAST && back < 10), ends ? ends.map((e) => `${e.map(Math.round).join(' m out, back ')} m away`).join('; ') || 'no end' : 'no trams on it');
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
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('; ') || 'none');
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
