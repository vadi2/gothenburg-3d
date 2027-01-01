// The finished squares of houses beyond the map (src/features/eastern-estates.js), see tests/lib/near-squares.mjs. Build first (npm run build). Usage: node tests/near-estates.mjs [outDir]
// run-all: 150 s, 4 GB
import { nearSquares } from './lib/near-squares.mjs';

await nearSquares({
  group: 'estates', feature: 'eastern-estates', start: [545, 800], query: 'environment,terrain,roads,buildings,canopies,outskirts,eastern-estates,sky-far-city',
  city: (page) => page.evaluate(async () => {
    const { ctx } = window.__game, all = await ctx.farHouses, doors = await ctx.farEntrances, group = ctx.scene.getObjectByName('eastern-estates');
    const plain = all.map((b) => JSON.stringify(b, Object.keys(b).sort()));
    return { houses: ctx.stats.easternEstates, fetched: ctx.stats.easternEstatesFetched, plain, doors: [...doors].join(), meshes: group.children.length };
  }),
});
