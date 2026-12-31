const { cityPage } = await import(`${process.env.ROOT}/tests/lib/city-page.mjs`);
const city = await cityPage({ x: 1928, z: 2485, t: 14 });
console.log(JSON.stringify(await city.page.evaluate(() => { const { ctx } = window.__game, me = ctx.player.position, out = [];
  for (const [x, z, x1, z1] of [[1920, 2462, 1925, 2477], [1928, 2485, 1933, 2500], [1935, 2507, 1938, 2515], [1944, 2533, 1949, 2553]]) { const l = Math.hypot(x1 - x, z1 - z), dx = (x1 - x) / l, dz = (z1 - z) / l; me.set(x, ctx.groundAt(x, z), z);
    out.push([x, z, ...Array.from({ length: 25 }, (_, i) => { const o = -4 + i / 3, c = ctx.blockedAt(x - dz * o, z + dx * o); return c ? `${o.toFixed(1)}:${c.kind}` : null; }).filter(Boolean)]); }
  return out; })));
await city.close();
