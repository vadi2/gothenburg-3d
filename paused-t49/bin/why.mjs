// node why.mjs x,z ... : what lies along the path at a place (run from the checkout whose dist to look at)
const { cityPage } = await import(process.cwd() + '/tests/lib/city-page.mjs');
const P = process.argv.slice(2).map((a) => a.split(',').map(Number)), city = await cityPage({ x: P[0][0], z: P[0][1], t: 14 });
const o = await city.page.evaluate((P) => {
  const { ctx } = window.__game, out = [];
  for (const [X, Z] of P) {
    const hit = ctx.nearestRoad(X, Z, 6, (s) => s.cls === 'path' || s.cls === 'cycleway'); if (!hit) continue;
    const dx = Math.sin(hit.dir), dz = Math.cos(hit.dir), g = ctx.heightAt(hit.x, hit.z, ctx.bridges.heightOn(hit.seg.way, hit.x, hit.z) ?? ctx.groundAt(hit.x, hit.z));
    out.push(`== ${X},${Z} on ${hit.seg.cls} ${hit.seg.name} w${hit.seg.width} br${+hit.seg.bridge} lv${hit.seg.level} dir ${hit.dir.toFixed(2)}`);
    for (let t = -3; t <= 3; t += 0.5) {
      const x = hit.x + dx * t, z = hit.z + dz * t, h = ctx.heightAt(x, z, g), d = ctx.bridges.deckAt(x, z, g), on = new Set();
      ctx.nearestRoad(x, z, 15, (s) => { for (const p of s.drawn) for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], az = p[i + 1], bx = p[i + 2] - ax, bz = p[i + 3] - az, k = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))), e = Math.hypot(ax + bx * k - x, az + bz * k - z); if (e < s.width / 2) on.add(s.cls + '@' + s.top); } return false; });
      const pv = ctx.streetDetails?.pavedAt?.(x, z);
      out.push(`${t.toFixed(1)} h${h.toFixed(2)} ${d ? `deck ${d.piece.d.s.c}${d.piece.d.land ? ' land' : ''} up${(d.y - ctx.groundAt(x, z)).toFixed(2)}` : ''} rise${ctx.pathRise(x, z).toFixed(3)} paved ${typeof pv === 'number' ? (pv - h).toFixed(2) : pv} | ${[...on].join(' ')}`);
    }
  }
  return out;
}, P);
console.log(o.join('\n')); await city.close(); process.exit(0);
