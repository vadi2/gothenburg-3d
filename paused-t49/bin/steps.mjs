import { readFileSync } from 'node:fs';
const root = process.env.ROOT || process.cwd();
const { cityPage } = await import(root + '/tests/lib/city-page.mjs');
const rs = JSON.parse(readFileSync(process.argv[2])).flatMap((r) => r.step.map((p) => ({ ...p, n: r.n })));
const src = (f) => readFileSync(root + f, 'utf8').replace(/^(import .*|export .* from .*)$/gm, '').replace(/^export /gm, '');
const city = await cityPage({ x: -130, z: -640, t: 14 });
const out = await city.page.evaluate(({ rs, ground }) => {
  const f = new Function(ground + '\nreturn surface;')(), { ctx } = window.__game, me = ctx.player.position;
  ctx.floor = { slab: (x, z) => ctx.heightAt(x, z) + ctx.streetDetails.pavedAt(x, z) };
  return rs.map((p) => {
    const hit = ctx.nearestRoad(p.x, p.z, 5, (r) => r.cls === 'cycleway' || r.cls === 'path'); if (!hit) return p.x + ',' + p.z + ' none';
    const dx = Math.sin(hit.dir), dz = Math.cos(hit.dir), y = ctx.heightAt(hit.x, hit.z, ctx.bridges.heightOn(hit.seg.way, hit.x, hit.z) ?? ctx.groundAt(hit.x, hit.z)); me.set(hit.x, y, hit.z);
    let best = [0]; let prev = null;
    for (let t = -3; t <= 3; t += 0.25) {
      const x = hit.x + dx * t, z = hit.z + dz * t, h = ctx.heightAt(x, z, y), d = f(ctx, x, y, z), g = ctx.groundAt(x, z);
      const kinds = new Set(); ctx.nearestRoad(x, z, 0.01, (s) => { kinds.add(s.cls + (s.bridge ? '*' : '') + ':' + s.top.toFixed(3)); return false; });
      const now = { h, d, g, bed: ctx.trackBedAt?.(x, z), plat: ctx.platformAt?.(x, z), bay: ctx.baysAt?.(x, z), stair: ctx.stairAt?.(x, z, true), deck: !!ctx.bridges?.deckUnder(x, z, y), paved: ctx.streetDetails.pavedAt(x, z) };
      if (prev && Math.abs(now.h + now.d - prev.h - prev.d) > Math.abs(best[0])) best = [now.h + now.d - prev.h - prev.d, t, prev, now];
      prev = now;
    }
    const r = (o) => Object.entries(o || {}).filter(([, v]) => v !== null && v !== undefined && v !== false && v !== 0).map(([k, v]) => k + ' ' + (v === true ? 'y' : v.toFixed(3))).join(' ');
    return `${p.x},${p.z} ${p.what} ${p.n} ${hit.seg.cls}${hit.seg.bridge ? '*' : ''} | ${(best[0] * 100).toFixed(0)} cm @${best[1]} | ${r(best[2])} -> ${r(best[3])}`;
  });
}, { rs, ground: src('/src/core/geo.js') + src('/src/bike/ground.js') });
console.log(out.join('\n')); await city.close();
