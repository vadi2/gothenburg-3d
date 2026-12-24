// ctx.roadsNearby() must find what ctx.nearestRoad() finds, wherever one asks and in whatever order. No browser.
import { createRoadIndex } from '../src/core/road-index.js';

let seed = 7, wrong = 0, met = 0, asked = 0;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const roads = createRoadIndex();
const street = () => {
  const xz = [rnd() * 600 - 300, rnd() * 600 - 300];
  for (let i = 0; i < 5; i++) xz.push(xz.at(-2) + rnd() * 80 - 40, xz.at(-1) + rnd() * 80 - 40);
  roads.add({ xz: new Float64Array(xz), wide: rnd() < 0.3 });
};
for (let i = 0; i < 150; i++) street();

for (const filter of [null, (s) => s.wide]) {
  const ask = roads.nearby(filter);
  for (let row = 0; row < 600; row++) {
    if (row % 100 === 50) street(); // one that comes later is found as well
    const a = rnd() * 6.283, r = row % 3 ? 4 : 18;
    let x = rnd() * 640 - 320, z = rnd() * 640 - 320;
    for (let i = 0; i < 60; i++, x += Math.cos(a) / 2, z += Math.sin(a) / 2) {
      const old = roads.nearest(x, z, r, filter), now = ask(x, z, r);
      asked++;
      if (old) met++;
      if (!old !== !now || (old && (old.seg !== now.seg || Math.abs(old.dist - now.dist) > 1e-9))) wrong++;
    }
  }
}
const ok = wrong === 0 && met > asked / 20 && met < asked * 0.95;
console.log(ok ? 'ok  ' : 'FAIL', `${asked} spots, a street near ${met} of them, ${wrong} other answers`);
process.exit(ok ? 0 : 1);
