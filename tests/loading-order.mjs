// The city must be the same however long one part of it takes: what stands beside something waits until that stands, or can no longer come, and never for a number of rounds. Behind the
// loading screen a round may take a few milliseconds, so that "900 frames at most" were over before the thing had been built, on fast machines only. Here each part that others wait for is held back, for
// HELD rounds after all that it waits for itself, and the city compared with one in which nobody was held. And a part that breaks keeps none of the others from coming.
// Build first (npm run build). Usage: node tests/loading-order.mjs [outDir]
// run-all: 240 s, 6 GB
import { globSync, readFileSync } from 'node:fs';
import { gameReady } from './lib/frames.mjs';
import { check, finish, open } from './lib/loading-page.mjs';

const HELD = 1000;
const NEEDED = 'environment,terrain,terrain-yards,terrain-undergrowth,buildings,roads,landuse,furniture,trees,posts,doorsteps,playgrounds,park-hedges,cemetery-walls,yards,cemeteries,traffic,street-details,catenary,hung-lamps,'
  + 'trams,tram-platforms,tram-stop-lights,highway-signs,highway-rails,motorcycles';

/** Opens part of the city. held: what stands still at first, in the order in which they are let go. Returns what stands there in the end. */
async function city({ held = [], spoil = '' } = {}) {
  const { page } = await open(`?t=13&only=${NEEDED}`, (p) => p.addInitScript(({ held, spoil, rounds }) => {
    const undrawn = Object.getOwnPropertyDescriptor(window, '__game'); // startUndrawn in lib/frames.mjs
    Object.defineProperty(window, '__game', { ...undrawn, set(g) {
      undrawn.set(g);
      const { ctx } = g;
      const there = { // is it there, so that the next may begin to wait?
        furniture: () => ctx.furniture?.done, catenary: () => ctx.catenary?.masts, 'street-details': () => ctx.streetDetails?.pavedAt, trees: () => ctx.trees, posts: () => ctx.postsIndexed,
        'hung-lamps': () => ctx.kerbLamps?.done, traffic: () => ctx.carsComing === false, 'terrain-undergrowth': () => ctx.deadwoodComing === false,
      };
      const queue = [...held];
      let left = rounds;
      if (queue.length) ctx._idle = new Set(queue);
      ctx.waitFor('what is held back', () => queue.length > 0);
      ctx.onUpdate(() => {
        if (!queue.length) return;
        ctx.loading.stir(); // however long these rounds take
        if (left > 0) { left--; return; }
        ctx._idle.delete(queue[0]);
        if (!there[queue[0]]()) return;
        queue.shift(); left = rounds;
        if (!queue.length) ctx._idle = null;
      });
      if (spoil === 'posts') ctx.posts.push({ kind: 'spoilt', items: [null], parts: [[0, 0, 0, 0, 1]] });
    } });
  }, { held, spoil, rounds: HELD }));
  await gameReady(page);
  const found = await page.evaluate(() => {
    const { ctx, errors } = window.__game, { playgrounds, tramPlatforms, parked, yards, graves, gantries } = ctx.stats, city = { playgrounds, tramPlatforms, parked, yards, graves, gantries };
    const mark = (list) => list.reduce((sum, v) => (Math.imul(sum, 31) + Math.round(v * 10)) | 0, 0);
    city.lamps = [ctx.lampHeads?.length, mark([...ctx.lampHeads ?? []])];
    city.solid = ctx.postsIndexed;
    const kinds = {};
    for (const { kind, items } of ctx.posts) if (kind !== 'spoilt') (kinds[kind] ??= []).push(`${items.length} at ${mark(items.flatMap(({ x, z }) => [x, z]))}`);
    for (const kind in kinds) city[`posts: ${kind}`] = kinds[kind].sort();
    return { city, errors };
  });
  await page.context().close();
  return found;
}
const differences = (was, is) => Object.keys({ ...was, ...is }).filter((k) => JSON.stringify(was[k]) !== JSON.stringify(is[k])).map((k) => `${k}: ${JSON.stringify(was[k])} became ${JSON.stringify(is[k])}`.slice(0, 200));

const counted = globSync('src/**/*.js').filter((file) => /for \(let (\w+) = 0; \1 < \w+ && [^\n]*; \1\+\+\) yield true/.test(readFileSync(file, 'utf8')));
check('nobody waits for another feature for a number of rounds', !counted.length, counted.join());

const [usual, late] = await Promise.all([city(), city({ held: ['furniture', 'catenary', 'street-details', 'trees', 'posts', 'hung-lamps', 'traffic', 'terrain-undergrowth'] })]);
const n = Object.keys(usual.city).length;
check('there is a city to compare', n > 20 && usual.city.solid && usual.city.tramPlatforms?.count > 50 && usual.city.parked > 1000 && !usual.errors.length, JSON.stringify([n, usual.city.tramPlatforms, usual.city.parked, usual.errors]));
const other = differences(usual.city, late.city);
check('whatever comes late, the same city stands there in the end', !other.length && !late.errors.length, [...other, ...late.errors].join('\n  '));
const spoilt = await city({ spoil: 'posts' }), missing = differences(usual.city, spoilt.city);
check('a list of posts that breaks is reported, and everything else is there all the same', !missing.length && spoilt.errors.length === 1, [...missing, ...spoilt.errors].join('\n  '));
await finish();
