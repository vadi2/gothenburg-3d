// The finished squares of the city's houses (src/features/buildings.js), see tests/lib/near-squares.mjs. Build first (npm run build). Usage: node tests/near-city.mjs [outDir]
// run-all: 150 s, 4 GB
import { nearSquares } from './lib/near-squares.mjs';

await nearSquares({
  group: 'city', feature: 'buildings', start: [-4200, 3900], query: 'environment,terrain,roads,passages,bridges,house-kit,lit-facades,canopies,buildings,sky-far-city',
  city: (page) => page.evaluate(async () => {
    const { ctx } = window.__game, { data, ready, group, hung, gateTops, found } = ctx.buildings;
    await ready;
    const plain = data.map((b) => JSON.stringify([b, hung.get(b)?.map((h) => [...h]), gateTops.get(b)]));
    const { houseKit, litFacades } = ctx.stats, doors = [ctx.buildings.entrances, ctx.buildings.edges, ctx.buildings.walls].map((list) => [...list].join()).concat(JSON.stringify(found), houseKit, litFacades).join(';');
    return { houses: data.length, fetched: ctx.stats.cityFetched, plain, doors, meshes: group.children.length };
  }),
});
