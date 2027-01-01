// The finished squares of the city's houses (src/features/buildings.js), see tests/lib/near-squares.mjs. Build first (npm run build). Usage: node tests/near-city.mjs [outDir]
// run-all: 150 s, 4 GB
import { nearSquares } from './lib/near-squares.mjs';

await nearSquares({
  group: 'city', feature: 'buildings', start: [-4200, 3900], query: 'environment,terrain,roads,passages,bridges,house-kit,lit-facades,canopies,water,buildings,sky-far-city',
  city: (page) => page.evaluate(async () => {
    const { ctx } = window.__game, { data, group, hung, gateTops, found: { 'water-banks': _, ...found }, entrances, edges, walls } = ctx.buildings;
    const plain = data.map((b) => JSON.stringify([b, hung.get(b)?.map((h) => [...h]), gateTops.get(b)]));
    const { houseKit, litFacades } = ctx.stats; let doors = [entrances, edges, walls].map((list) => [...list].join()).concat(JSON.stringify(found), houseKit, litFacades).join(';');
    const until = performance.now() + 60_000, { uBanks } = ctx.water.banks; // the houses in the map of what the water mirrors
    while (uBanks.value.image.width < 2 && performance.now() < until) await new Promise((r) => { setTimeout(r, 100); });
    if (uBanks.value.image.width < 2) throw new Error('the water has no map of its banks');
    doors += `;${[...new Uint8Array(await crypto.subtle.digest('SHA-256', uBanks.value.image.data))]} ${uBanks.value.image.width}`;
    return { houses: data.length, fetched: ctx.stats.cityFetched, plain, doors, meshes: group.children.length };
  }),
});
