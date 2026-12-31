const root = process.cwd(); const { cityPage } = await import(root + '/tests/lib/city-page.mjs');
const { writeFileSync } = await import('node:fs');
const city = await cityPage({ x: -130, z: -640, t: 14 });
const o = await city.page.evaluate(() => { const { ctx } = window.__game; return { stats: ctx.stats, trees: (ctx.trees?.list || ctx.treeList || []).length, keys: Object.keys(ctx).filter((k) => /tree|furn|post/i.test(k)) }; });
writeFileSync(process.argv[2], JSON.stringify(o)); await city.close();
