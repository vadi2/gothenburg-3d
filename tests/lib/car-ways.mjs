// Where the game's cars, buses and lorries can drive, for pipeline/traffic_islands.py and the test that nobody drives over an island.
//   node tests/lib/car-ways.mjs data-raw/car-ways.json     (after npm run build)
import { writeFileSync } from 'node:fs';
import { cityPage } from './city-page.mjs';

/** The middle of every way that somebody may take, as [half the width of the widest that does, [x, z, x, z, ...]] in metres: along all lanes, and over all crossings. */
export const carWays = (page) => page.evaluate(() => {
  const { ctx } = window.__game, { network, pointOnLane, wayAcross, types } = ctx.traffic, p = {}, out = [];
  const half = (...names) => Math.max(...types.filter((t) => names.length ? names.includes(t.name) : t.share > 0).map((t) => t.width / 2)), CAR = half(), BIG = half('bus', 'lorry');
  const places = (l) => (!l.wide ? [0] : l.mid === null ? [-1, 1] : [-1, 0, 1]), cm = (v) => Math.round(v * 100) / 100;
  const shut = (l) => l.closed && l.busClosed;
  for (const l of network.lanes) {
    if (shut(l) || l.bridge || l.seg.tu) continue;
    const w = l.cls.bus || l.cls.lorries ? BIG : CAR;
    for (const side of places(l)) {
      const pts = [], n = Math.max(1, Math.ceil(l.length / 1.5));
      for (let i = 0; i <= n; i++) { pointOnLane(l, (l.length * i) / n, side ? l.laneGap * side : l.mid ?? 0, p); pts.push(cm(p.x), cm(p.z)); }
      out.push([w, pts]);
    }
    const kept = l.ways, on = l.to.out.filter((o) => o !== l.reverse && !shut(o));
    for (const to of on.length ? on : l.reverse ? [l.reverse] : []) {
      const wide = l.wide ? l : to;
      for (const side of places(wide)) out.push([to.cls.bus || to.cls.lorries ? w : CAR, wayAcross(l, to, { route: [to], side, looks: 0.5 }).pts.map(cm)]);
    }
    l.ways = kept;
  }
  return out;
});

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const city = await cityPage();
  const ways = await carWays(city.page);
  writeFileSync(process.argv[2], JSON.stringify(ways));
  console.log(`${ways.length} ways, half as wide as ${[...new Set(ways.map(([w]) => w))].join(', ')} m`);
  await city.close();
}
