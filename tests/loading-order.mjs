// The city must be the same however long one part of it takes: what stands beside something waits until that stands, or can no longer come, and never for a number of rounds. Behind the
// loading screen a round may take a few milliseconds, so that "900 frames at most" were over before the thing had been built, on fast machines only. Here each part that others wait for is held back, for
// HELD rounds after all that it waits for itself, and the city compared with one in which nobody was held. And a part that breaks keeps none of the others from coming.
// Build first (npm run build). Usage: node tests/loading-order.mjs [outDir] [--part=1/2]: 1 what comes late, 2 what breaks; without it both
// run-all: 340 s, 6 GB
import { globSync, readFileSync } from 'node:fs';
import { gameReady } from './lib/frames.mjs';
import { check, finish, open } from './lib/loading-page.mjs';

const HELD = 1000;
const NEEDED = 'environment,terrain,terrain-yards,terrain-undergrowth,buildings,roads,landuse,furniture,trees,posts,doorsteps,playgrounds,park-hedges,cemetery-walls,yards,cemeteries,traffic,street-details,catenary,hung-lamps,'
  + 'trams,track-beds,tram-platforms,tram-crossings,tram-stop-lights,highway-signs,highway-rails,motorcycles';

/** Opens part of the city. held: what stands still at first, in the order in which they are let go. Returns what stands there in the end. */
async function city({ held = [], spoil = '' } = {}) {
  const { page, errors: thrown } = await open(`?t=13&only=${NEEDED}`, async (p) => {
    const files = { walls: /data\/cemetery-walls\./, lamps: /data\/furniture\./ };
    if (files[spoil]) await p.route(files[spoil], (route) => route.abort());
    await p.addInitScript(({ held, spoil, rounds }) => {
      const undrawn = Object.getOwnPropertyDescriptor(window, '__game'); // startUndrawn in lib/frames.mjs
      Object.defineProperty(window, '__game', { ...undrawn, set(g) {
        undrawn.set(g);
        const { ctx } = g;
        const there = { // is it there, so that the next may begin to wait? For those not in here ctx.postsComing knows.
          furniture: () => ctx.furniture?.done, catenary: () => ctx.catenary?.masts, 'street-details': () => ctx.streetDetails?.pavedAt, trees: () => ctx.trees, posts: () => ctx.postsIndexed,
          'hung-lamps': () => ctx.kerbLamps?.done, traffic: () => ctx.carsComing === false, 'track-beds': () => ctx.trackBedsComing === false, motorcycles: () => ctx.motorcyclesComing === false, 'terrain-undergrowth': () => ctx.deadwoodComing === false,
        };
        const queue = [...held];
        let left = rounds;
        if (queue.length) ctx._idle = new Set(queue);
        ctx.waitFor('what is held back', () => queue.length > 0);
        ctx.onUpdate(() => {
          if (!queue.length) return;
          ctx.loading.stir(); // however long these rounds take
          if (left > 0) { left--; return; }
          if (ctx._idle.delete(queue[0]) && !there[queue[0]]) { // the cars must know that it is still to come, and have waited
            if (!ctx.postsComing.has(queue[0])) g.errors.push(`nobody knows that ${queue[0]} is still to come`);
            if (ctx.stats.parked !== undefined) g.errors.push(`the cars did not wait for ${queue[0]}`);
          }
          if (there[queue[0]] ? !there[queue[0]]() : ctx.postsComing.has(queue[0])) return;
          queue.shift(); left = rounds;
          if (!queue.length) ctx._idle = null;
        });
        if (['playgrounds', 'yards'].includes(spoil)) { // laying them out throws, each time
          const { _building, onUpdate } = ctx;
          let name = '';
          ctx._building = (feature) => { name = feature; _building(feature); };
          ctx.onUpdate = (fn) => onUpdate(name !== spoil ? fn : (dt) => {
            const { roadsNearby } = ctx;
            ctx.roadsNearby = () => { throw new Error('on purpose'); };
            try { fn(dt, ctx); } finally { ctx.roadsNearby = roadsNearby; }
          });
        }
        if (spoil === 'posts') ctx.posts.push({ kind: 'spoilt', items: [{ x: 1e5, z: 1e5 }], parts: () => { throw new Error('on purpose'); } });
      } });
      if (spoil === 'buildings') window.Worker = class extends Worker { constructor(url, how) { super(url, how); if (String(url).includes('worker-buildings')) this.postMessage = () => {}; } }; // never answers
    }, { held, spoil, rounds: HELD });
  });
  await gameReady(page);
  const found = await page.evaluate(() => {
    const { ctx, errors } = window.__game, { playgrounds, tramPlatforms, tramCrossings, guardRailMetres, parked, yards, graves, gantries } = ctx.stats, city = { playgrounds, tramPlatforms, tramCrossings, guardRailMetres, parked, yards, graves, gantries };
    const mark = (list) => list.reduce((sum, v) => (Math.imul(sum, 31) + Math.round(v * 10)) | 0, 0);
    city.lamps = [ctx.lampHeads?.length, mark([...ctx.lampHeads ?? []])];
    city.solid = ctx.postsIndexed; city.trees = ctx.trees?.list.length; city.doorThings = !!ctx.stats.doorThings;
    const kinds = {};
    for (const { kind, items } of ctx.posts) if (kind !== 'spoilt') (kinds[kind] ??= []).push(`${items.length} at ${mark(items.flatMap(({ x, z }) => [x, z]))}`);
    for (const kind in kinds) city[`posts: ${kind}`] = kinds[kind].sort();
    return { city, errors };
  });
  found.errors.push(...thrown);
  await page.context().close();
  return found;
}
const differences = (was, is) => Object.keys({ ...was, ...is }).filter((k) => JSON.stringify(was[k]) !== JSON.stringify(is[k])).map((k) => `${k}: ${JSON.stringify(was[k])} became ${JSON.stringify(is[k])}`.slice(0, 200));

const counted = globSync('src/**/*.js').filter((file) => /for \(let (\w+) = 0; \1 < \w+ && [^\n]*; \1\+\+\) yield true/.test(readFileSync(file, 'utf8')));
check('nobody waits for another feature for a number of rounds', !counted.length, counted.join());

const part = process.argv.find((a) => a.startsWith('--part='))?.[7];
if (part !== '2') {
  const RAILS = ['track-beds', 'tram-platforms', 'tram-crossings', 'highway-rails'];
  const [usual, late] = await Promise.all([city(), city({ held: ['furniture', 'catenary', 'street-details', 'trees', 'posts', 'hung-lamps', ...RAILS, 'traffic', 'motorcycles', 'terrain-undergrowth'] })]);
  const n = Object.keys(usual.city).length;
  check('there is a city to compare', n > 20 && usual.city.solid && usual.city.tramPlatforms?.count > 50 && usual.city.tramCrossings && usual.city.guardRailMetres > 0 && usual.city.parked > 1000 && !usual.errors.length, JSON.stringify([n, usual.city.tramPlatforms, usual.city.tramCrossings, usual.city.guardRailMetres, usual.city.parked, usual.errors]));
  const other = differences(usual.city, late.city);
  check('whatever comes late, the same city stands there in the end', !other.length && !late.errors.length, [...other, ...late.errors].join('\n  '));
  // There the cars stood still themselves until the railings were up. Here they may park whenever they like, and have to wait of their own accord.
  const [rails, spoilt] = await Promise.all([city({ held: RAILS }), city({ spoil: 'posts' })]), early = differences(usual.city, rails.city), missing = differences(usual.city, spoilt.city);
  check('the cars wait for railings, crossings and guard rails that come late', !early.length && !rails.errors.length, [...early, ...rails.errors].join('\n  '));
  check('a list of posts that breaks is reported, and everything else is there all the same', !missing.length && spoilt.errors.length === 1, [...missing, ...spoilt.errors].join('\n  '));
}
if (part !== '1') {
  // What waited for the part that broke comes all the same, and the game says what broke.
  const costs = async (spoil, what, ...names) => {
    const { city: is, errors } = await city({ spoil }), gone = names.filter((k) => !(Array.isArray(is[k]) ? is[k][0] : is[k]));
    check(what, errors.length && !gone.length, JSON.stringify({ gone, errors }));
  };
  await Promise.all([costs('walls', 'a missing file costs what is in it, not the cars, the yards and the graves', 'lamps', 'trees', 'parked', 'playgrounds', 'doorThings', 'yards', 'graves'),
    costs('playgrounds', 'playgrounds that break cost the playgrounds, no more', 'parked', 'doorThings', 'yards', 'graves')]);
  await Promise.all([costs('yards', 'yards that break do not keep the graves from coming', 'parked', 'playgrounds', 'doorThings', 'graves'),
    costs('lamps', 'without the file of the lamps and trees the houses still have their doors, yards and graves', 'doorThings', 'yards', 'graves')]);
  await costs('buildings', 'houses whose worker never answers are given up, and all else comes without them', 'lamps', 'trees', 'parked', 'playgrounds', 'doorThings', 'yards', 'graves');
}
await finish();
