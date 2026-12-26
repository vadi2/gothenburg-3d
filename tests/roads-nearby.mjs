// What the features that place things ask by the hundred thousand. No browser.
// 1. ctx.roadsNearby() finds what ctx.nearestRoad() finds, wherever one asks and in whatever order.
// 2. A Grid that remembers the cell asked about last still sees what is put there afterwards.
// 3. ctx.spare() gives a feature its time, no more, and ends its turn when it waits for others; ctx.turn() spreads the looks around over frames.
// 4. ctx.postAt() without a direction finds whatever stands there, also beside something that has been put away,
//    and below a bridge or on it, whichever it stands on.
// 5. ctx.nearestRoad() itself finds what the slow way finds, and a Grid holds a river only where it is.
import { createRoadIndex } from '../src/core/road-index.js';
import { createSpareTime, waiting } from '../src/core/spare-time.js';
import { distSqToSegment, ringTester } from '../src/core/geo.js';
import { Grid } from '../src/core/spatial.js';
import posts, { MARGIN } from '../src/features/posts.js';
import { groundY } from '../src/core/street-height.js';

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
  const roads = createRoadIndex(), all = [];
  let wrong = 0, met = 0;
  for (let n = 0; n < 3000; n++) { // more points than the index has room for at first
    const xz = [(rnd() - 0.5) * 3000, (rnd() - 0.5) * 3000];
    for (let i = 0; i < 100; i++) xz.push(xz.at(-2) + (rnd() - 0.5) * 60, xz.at(-1) + (rnd() - 0.5) * 60);
    all.push({ xz: new Float64Array(xz), wide: rnd() < 0.3 });
    roads.add(all.at(-1));
  }
  for (let q = 0; q < 300; q++) {
    const x = (rnd() - 0.5) * 3300, z = (rnd() - 0.5) * 3300, r = [2, 8, 60][q % 3], filter = q % 2 ? (s) => s.wide : null, got = roads.nearest(x, z, r, filter);
    let bd = r * r, seg = null;
    for (const s of all) if (!filter || filter(s)) for (let i = 0; i + 3 < s.xz.length; i += 2) { const d = distSqToSegment(x, z, ...s.xz.subarray(i, i + 4)); if (d < bd) { bd = d; seg = s; } }
    if (got) met++;
    if (got?.seg !== (seg ?? undefined) || (got && (Math.abs(got.dist - Math.sqrt(bd)) > 1e-9 || Math.abs(Math.hypot(got.x - x, got.z - z) - got.dist) > 1e-6))) wrong++;
  }
  check('the nearest street, as found the slow way', !wrong && met > 100, `300 spots, a street near ${met}, ${wrong} wrong`);
}
{ // the city has 36,000 streets: more than the index has room for at first
  const roads = createRoadIndex(), many = 70000, at = (n) => [(n % 300) * 20 - 3000, Math.floor(n / 300) * 20 - 2400];
  for (let n = 0; n < many; n++) { const [x, z] = at(n); roads.add({ n, xz: new Float64Array([x, z, x + 5, z]) }); }
  let wrong = 0;
  for (let n = 0; n < many; n += 97) { const [x, z] = at(n), got = roads.nearest(x + 2, z + 1, 4); if (got?.seg.n !== n || Math.abs(got.dist - 1) > 1e-9) wrong++; }
  check('the last of very many streets as well as the first', !wrong, `${many} streets, ${wrong} wrong`);
}
{ // a river with bends and a hundred corners
  const ring = [], grid = new Grid(40), river = {};
  for (let i = 0; i < 100; i++) ring.push(i * 30 - 1500, 300 * Math.sin(i / 7) - 60 * rnd());
  for (let i = 99; i >= 0; i--) ring.push(i * 30 - 1500, 300 * Math.sin(i / 7) + 60 + 90 * rnd());
  const inside = ringTester(ring);
  grid.insertRing(river, ring, inside);
  let missed = 0, wet = 0, held = 0;
  for (let i = 0; i < 40000; i++) { const x = (rnd() - 0.5) * 3400, z = (rnd() - 0.5) * 1000, has = grid.at(x, z).length; if (inside(x, z)) { wet++; if (has !== 1) missed++; } held += has; }
  check('a river is found wherever it is, and not all over its bounds', !missed && wet > 2000 && held < 20000, `${wet} spots in it, ${missed} missed, ${held} of 40000 ask it`);
}
{
  const roads = createRoadIndex(), ask = roads.nearby();
  roads.add({ xz: new Float64Array([0, 0, 10, 0]) });
  ask(NaN, 0, 4);
  check('without a radius, and after a spot that is none', ask(5, 1)?.dist === 1 && ask(5, 1, 4)?.dist === 1);
}
{ // where streets meet they are equally near, and the first one counts, whatever was asked before
  const roads = createRoadIndex(), ask = roads.nearby();
  for (let i = 0; i < 12; i++) { const a = 1.8 + 2.7 * ((i * 5) % 12) / 11, b = 25 + 5 * (i % 7); roads.add({ xz: new Float64Array([0, 0, b * Math.cos(a), b * Math.sin(a)]) }); } // all to the west
  let wrong = 0;
  for (let i = 0; i < 4000; i++) { const x = rnd() * 12, z = (rnd() - 0.5) * 4; ask(x - rnd() * 40, z * 9, 25); if (ask(x, z, 25).seg !== roads.nearest(x, z, 25).seg) wrong++; }
  check('at a junction the same street', !wrong, `${wrong} wrong`);
}
{
  const grid = new Grid(6), all = [];
  let wrong = 0;
  for (let i = 0; i < 20000; i++) {
    const x = (rnd() - 0.5) * 60, z = (rnd() - 0.5) * 60, r = (i % 3) * 2, cell = (v) => Math.floor(v / 6);
    const right = (r) => all.filter((p) => cell(p.x) >= cell(x - r) && cell(p.x) <= cell(x + r) && cell(p.z) >= cell(z - r) && cell(p.z) <= cell(z + r)).length;
    if (i % 100 === 0) all.push({ x, z });
    if (grid.at(x, z).length !== right(0) - (i % 100 === 0)) wrong++; // asked right before something is put there, and after
    if (i % 100 === 0) grid.insert(all.at(-1), x, z, x, z);
    if (grid.at(x, z).length !== right(0) || grid.near(x, z, r).length !== right(r)) wrong++;
  }
  check('a grid finds what has just been put there', !wrong, `${all.length} things, ${wrong} wrong`);
}
for (const hurried of [true, false]) {
  const real = performance.now, time = createSpareTime(() => hurried), said = hurried ? 'behind the loading screen' : 'while riding';
  let now = 0, calls = 0;
  performance.now = () => now; // a clock of our own: a slow machine must not matter
  const turn = (step) => { calls = 0; time.frame(); return time.spare(() => { calls++; return step(); }); };
  check(`a step that waits ends the turn ${said}`, turn(() => { waiting(); return false; }) === false && calls === 1, `${calls} calls`);
  check(`and the next one gets its own ${said}`, turn(() => calls >= 37) === true && calls === 37, `${calls} calls`);
  if (!hurried) check('no more than one step too many while riding', turn(() => { now += calls > 60 ? 3 : 0.1; return false; }) === false && now < 8 + 3.01, `${now.toFixed(1)} ms`);
  performance.now = real;
}
{ // Ten features come due in the same frame, each needs 4 ms for its look around.
  const real = performance.now, who = Array.from({ length: 10 }, (_, i) => `feature ${i}`);
  let now = 0, hidden = false;
  performance.now = () => now;
  const time = createSpareTime(() => hidden), frame = (due) => { now += 16; time.frame(); return due.filter((w) => time.turn(w) && (now += 4)); };
  let due = who, most = 0, frames = 0;
  while (due.length && frames < 50) { const had = frame(due); most = Math.max(most, had.length); due = due.filter((w) => !had.includes(w)); frames++; }
  check('those who look around at the same time do it one after another', most === 1 && frames === 10, `${frames} frames, at most ${most} in one`);
  let longest = 0; // the first comes again in every frame: the others get their turns all the same
  const waits = new Map(who.map((w) => [w, 0]));
  most = 0;
  for (let i = 0; i < 200; i++) { const had = frame(who); most = Math.max(most, had.length); for (const w of who) { waits.set(w, had.includes(w) ? 0 : waits.get(w) + 1); longest = Math.max(longest, waits.get(w)); } }
  check('nobody is kept waiting by one who always asks first', most <= 2 && longest < 30, `at most ${longest} frames, ${most} in one`);
  hidden = true;
  check('all at once behind the loading screen', frame(who).length === who.length);
  performance.now = real;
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
  check('up to the largest disc that may be asked about', ctx.postAt(20.99, 0, MARGIN) && !ctx.postAt(21.01, 0, MARGIN));
  check('nothing where nothing stands', !ctx.postAt(10, 0, 0.5) && !ctx.postAt(20.8, 0, 0.5));
}
{ // Below a bridge 6 m up: a car on the ground stops whoever rides there, a lamp on the bridge whoever rides on it.
  const updates = [], ctx = { posts: [], stats: {}, heightAt: () => 6, groundAt: () => 0, onUpdate: (fn) => updates.push(fn), spare: (step) => { while (!step()); return true; } };
  posts.init(ctx);
  const round = [[0, 0, 0, 0, 0.2]];
  ctx.posts.push({ kind: 'vehicle', foot: groundY, items: [{ x: 0, z: 0 }], parts: round }, { kind: 'lamp', items: [{ x: 20, z: 0 }], parts: round });
  for (let i = 0; i < 5; i++) updates.forEach((fn) => fn());
  const hit = (x, y) => !!ctx.postAt(x, 0, 0.5, undefined, undefined, y);
  check('a car below a bridge is solid on the ground, not on the bridge', hit(0, 0) && !hit(0, 6));
  check('a lamp on a bridge is solid on the bridge, not below it', hit(20, 6) && !hit(20, 0));
}
process.exit(failed ? 1 : 0);
