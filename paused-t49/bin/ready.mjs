const root = process.env.ROOT; const { cityPage } = await import(root + '/tests/lib/city-page.mjs');
const c = await cityPage({ x: -130, z: -640, t: 14 }); console.log(JSON.stringify(await c.page.evaluate(() => ({ ready: window.__game.ctx.timings.ready | 0, tri: window.__game.ctx.stats.drapedTriangles })))); await c.close();
