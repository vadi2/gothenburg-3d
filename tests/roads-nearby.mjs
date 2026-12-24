// What the features that place things ask by the hundred thousand. No browser.
// 1. ctx.roadsNearby() finds what ctx.nearestRoad() finds, wherever one asks and in whatever order.
// 2. ctx.postAt() without a direction finds whatever stands there, also beside something that has been put away.
import { createRoadIndex } from '../src/core/road-index.js';
import posts from '../src/features/posts.js';

let seed = 7, failed = 0;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

for (const [what, count, size, step] of [['streets far apart', 150, 600, 80], ['many streets close together', 150, 40, 10]]) {
  const roads = createRoadIndex(), add = (xz) => roads.add({ xz: new Float64Array(xz), wide: rnd() < 0.3 });
  for (let n = 0; n < count; n++) {
    const xz = [(rnd() - 0.5) * size, (rnd() - 0.5) * size];
    for (let i = 0; i < 5; i++) xz.push(xz.at(-2) + (rnd() - 0.5) * step, xz.at(-1) + (rnd() - 0.5) * step);
    add(xz);
  }
  let wrong = 0, met = 0, asked = 0;
  for (const filter of [null, (s) => s.wide]) {
    const ask = roads.nearby(filter);
    for (let row = 0; row < 600; row++) {
      const a = rnd() * 6.283;
      let x = (rnd() - 0.5) * size * 1.1, z = (rnd() - 0.5) * size * 1.1;
      for (let i = 0; i < 60; i++, x += Math.cos(a) / 2, z += Math.sin(a) / 2) {
        if (row % 100 === 50 && i % 20 === 10) add([x - 5, z + 0.3, x + 5, z + 0.3]); // one that comes while somebody is asking there
        const r = row % 3 ? 4 : i % 7 ? 9 : 18, old = roads.nearest(x, z, r, filter), now = ask(x, z, r);
        asked++;
        if (old) met++;
        if (!old !== !now || (old && (old.seg !== now.seg || Math.abs(old.dist - now.dist) > 1e-9))) wrong++;
      }
    }
  }
  check(`${what}: the same answers`, !wrong && met > asked / 20, `${asked} spots, a street near ${met}, ${wrong} wrong`);
}
{
  const roads = createRoadIndex(), ask = roads.nearby();
  roads.add({ xz: new Float64Array([0, 0, 10, 0]) });
  ask(NaN, 0, 4);
  check('without a radius, and after a spot that is none', ask(5, 1)?.dist === 1 && ask(5, 1, 4)?.dist === 1);
}
{
  const updates = [], ctx = { posts: [], stats: {}, heightAt: () => 0, onUpdate: (fn) => updates.push(fn), spare: (step) => { while (!step()); return true; } };
  posts.init(ctx);
  const round = [[0, 0, 0, 0, 0.2]];
  ctx.posts.push({ kind: 'table', items: [{ x: 0, z: 0 }, { x: 0.8, z: 0 }, { x: 20, z: 0 }], parts: round, away: (x) => x < 0.5 });
  for (let i = 0; i < 5; i++) updates.forEach((fn) => fn());
  check('a post is found on every side and from its middle', [[20.4, 0], [19.6, 0], [20, 0.4], [20, -0.4], [20, 0]].every(([x, z]) => ctx.postAt(x, z, 0.5)?.kind === 'table'));
  check('with a direction only what lies ahead', ctx.postAt(19.6, 0, 0.5, 1, 0) && !ctx.postAt(19.6, 0, 0.5, -1, 0));
  check('not what was put away, but what stands beside it', !ctx.postAt(-0.4, 0, 0.5) && Math.abs(ctx.postAt(0.4, 0, 0.5)?.x - 0.8) < 1e-6);
  check('nothing where nothing stands', !ctx.postAt(10, 0, 0.5) && !ctx.postAt(20.8, 0, 0.5));
}
process.exit(failed ? 1 : 0);
