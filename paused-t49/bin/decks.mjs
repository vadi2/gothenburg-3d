const root = process.env.ROOT || process.cwd();
const { cityPage } = await import(root + '/tests/lib/city-page.mjs');
const qs = process.argv.slice(2).map((a) => a.split(',').map(Number));
const city = await cityPage({ x: -130, z: -640, t: 14 });
console.log(await city.page.evaluate((qs) => { const { ctx } = window.__game, B = ctx.bridges, L = [];
  L.push(Object.keys(B).join(' '));
  for (const [x, z] of qs) { L.push('== ' + x + ',' + z);
    const seen = new Set();
    for (const d of (B.list || [])) for (const p of d.pts) if (Math.hypot(p.x - x, p.z - z) < 14) { if (!seen.has(d)) { seen.add(d); L.push(`${d.cls} ${d.name} land ${d.land} wet ${d.wet}: ` + d.pts.map((q) => `(${q.x.toFixed(0)},${q.z.toFixed(0)} y${q.y.toFixed(2)} g${q.base.toFixed(2)})`).slice(0, 60).join(' ')); } }
  } return L.join('\n'); }, qs)); await city.close();
