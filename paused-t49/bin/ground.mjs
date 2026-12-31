// ground along a cycle route: node ground.mjs x0,z0,x1,z1 ... : every path piece inside the box, height at its middle and 1.5 m to both sides
const root = process.env.ROOT || process.cwd();
const { cityPage } = await import(root + '/tests/lib/city-page.mjs');
const qs = process.argv.slice(2).map((a) => a.split(',').map(Number));
const city = await cityPage({ x: -130, z: -640, t: 14 });
console.log(await city.page.evaluate(async (qs) => { const { ctx } = window.__game, L = [], { segments } = await ctx.load('roads');
  segments.forEach((s, i) => { if (s.c !== 'cycleway' || s.br) return; const p = s.p; let far = 0, row = [];
    for (let k = 0; k + 3 < p.length; k += 2) { const ax = p[k] / 10, az = -p[k + 1] / 10, bx = p[k + 2] / 10, bz = -p[k + 3] / 10, l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
      for (let d = 0; d < l; d += 2) { const x = ax + ux * d, z = az + uz * d; if (qs.some((q) => x > q[0] && x < q[2] && z > q[1] && z < q[3])) row.push(`${x.toFixed(0)},${z.toFixed(0)}: ${[-1.5, 0, 1.5].map((o) => ctx.heightAt(x - uz * o, z + ux * o).toFixed(2)).join(' ')}`); } }
    if (row.length) L.push(`# ${i} w${s.w}`, ...row); });
  return L.join('\n'); }, qs)); await city.close();
