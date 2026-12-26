// The sun as the clock, and the names on the skyline: they stand where the thing itself is, a house hides them, a click on the sun stops the
// clock, and dragging it changes the time. Build first (npm run build).
// run-all: 150 s, 2 GB
import { drawOnce, startUndrawn } from './lib/frames.mjs';
import { check, finish, open, out, page } from './lib/quality-page.mjs';

const ONLY = 'only=environment,buildings,roads,skyline,quality-control,minimap,audio,histories';
/** From here on only pass() lets time go by. */
const still = () => page.evaluate(() => window.__game.ctx.renderer.setAnimationLoop(null));
const pass = (frames) => page.evaluate((n) => { for (let i = 0; i < n; i++) window.__game.ctx._update(0.05); }, frames);
const look = (heading) => page.evaluate((h) => { // the camera behind the bike, level, in that direction
  const { ctx, player } = window.__game, c = ctx.camera, p = player.position;
  player.heading = h;
  c.position.set(p.x - Math.sin(h) * 5, p.y + 2.2, p.z - Math.cos(h) * 5);
  c.lookAt(p.x + Math.sin(h) * 20, p.y + 5, p.z + Math.cos(h) * 20);
}, heading);
const clock = () => page.evaluate(() => {
  const { ctx } = window.__game, s = ctx.sky.sunDir, c = ctx.camera, v = c.position.clone().addScaledVector(s, 900).project(c);
  const b = document.querySelector('#sky-ui .sun').getBoundingClientRect(), ui = document.getElementById('sky-ui');
  return { time: ctx.sky.time, text: ui.querySelector('.sun b').textContent, x: b.left, y: b.top, sun: [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight], behind: ui.classList.contains('behind') };
});
/** The boxes of the clock, for overlapping(). */
const clockBoxes = () => page.evaluate(() => ['i', 'b'].map((e) => { const r = document.querySelector(`#sky-ui .sun ${e}`).getBoundingClientRect(); return { name: 'the clock', l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
const names = () => page.evaluate(() => [...document.querySelectorAll('#skyline > .on')].map((n) => { const r = n.getBoundingClientRect(); return { name: n.children[1].textContent, far: n.children[2].textContent, l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
const overlapping = (list) => list.flatMap((a, i) => list.slice(i + 1).filter((b) => a.name !== b.name && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t).map((b) => `${a.name} x ${b.name}`));

/** Words of the menu of which some part belongs to something else on a click. */
const underTheClock = (size) => page.evaluate((s) => [...document.querySelectorAll('#hud-menu button')].filter((b) => {
  const r = b.getBoundingClientRect();
  return b.checkVisibility() && [0.1, 0.5, 0.9].some((k) => document.elementFromPoint(r.x + r.width * k, r.y + r.height / 2)?.closest('button') !== b);
}).map((b) => `${s}: ${b.textContent}`), size);

/** In windows of several sizes: words at the edges that lie on each other. `street` is one with a long name. */
async function narrow(way, street = '') {
  const found = [], covered = [];
  await page.evaluate(() => document.getElementById('sound').classList.add('on')); // its slider makes the menu longest
  for (const [width, height] of [[480, 720], [600, 720], [760, 720], [770, 720], [1160, 720], [1170, 720], [1370, 720], [1600, 1200]]) {
    await page.setViewportSize({ width, height });
    await pass(20);
    covered.push(...await underTheClock(width));
    found.push(...await page.evaluate(([width, street]) => {
      if (street) document.getElementById('hud-street').textContent = street;
      const all = [...document.querySelectorAll('#hud-speed, #hud-street, #hud-menu button, #credits-link, #updates-link, #sky-ui .sun')].filter((e) => e.checkVisibility({ visibilityProperty: true }))
        .map((e) => { const text = document.createRange(); text.selectNodeContents(e); return [e.id || e.textContent, text.getBoundingClientRect()]; });
      return all.flatMap(([n, a], i) => all.slice(i + 1).filter(([, b]) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top).map(([m]) => `${width}: ${n} x ${m}`));
    }, [width, street]));
  }
  for (const width of [360, 390, 430]) {
    await page.setViewportSize({ width, height: 740 });
    await page.evaluate(() => document.documentElement.classList.add('touch'));
    await pass(20);
    covered.push(...await underTheClock(`phone ${width}`));
    await page.evaluate(() => document.documentElement.classList.remove('touch'));
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await pass(20);
  check(`every word of the menu can be clicked, also with the sound on, ${way}`, !covered.length, covered.join(', '));
  check(`no words lie on others in windows of other sizes, ${way}`, !found.length, found.join(', '));
}

await startUndrawn(page);
await page.setViewportSize({ width: 1280, height: 720 });

// On the wide water front, looking at the evening sun.
await open(`?ride&x=-60&z=-560&t=19&${ONLY}`);
await still();
const toSun = await page.evaluate(() => { const s = window.__game.ctx.sky.sunDir; return Math.atan2(s.x, s.z); });
await page.evaluate(() => { const { ctx } = window.__game; ctx.blockedReal = ctx.blockedAt; ctx.blockedAt = () => null; }); // an open field first
await look(toSun); await pass(40);
let c = await clock();
check('the clock stands where the sun is', Math.hypot(c.x - c.sun[0], c.y - c.sun[1]) < 2, JSON.stringify(c));
check('and shows the time', c.text === '19:00' && !c.behind, c.text);
await page.mouse.move(c.x, c.y); await page.mouse.down(); await page.mouse.move(c.x + 60, c.y + 35, { steps: 4 }); await page.mouse.up();
await pass(1);
let after = await clock();
check('dragged down its way, it is later', after.time > c.time + 0.2 && after.time < c.time + 2, `${c.time} to ${after.time}`);
check('and the sun is near the hand', Math.hypot(after.x - c.x - 60, after.y - c.y - 35) < 45, JSON.stringify(after));
const runs = () => page.evaluate(() => window.__game.ctx.sky.running && !document.getElementById('sky-ui').classList.contains('stopped')), panel = page.locator('#sky-ui .more');
check('a drag does not start the clock', !(await runs()));
await page.mouse.click(after.x, after.y);
check('a click lets it run', await runs() && !(await panel.isVisible()));
await page.mouse.click(after.x, after.y);
check('and a second one stops it', !(await runs()));
await page.click('#weather-open');
check('Weather in the menu opens the panel', await panel.isVisible());
await page.click('#weather-open');
check('and closes it', !(await panel.isVisible()));

// With the clock running: it waits while it is held, and goes on from there.
const running = await page.evaluate(() => { window.__game.ctx.sky.setTime(19); window.__game.ctx.sky.run(true); return window.__game.ctx.sky.running; });
await pass(5);
c = await clock();
await page.mouse.move(c.x, c.y); await page.mouse.down(); await page.mouse.move(c.x + 60, c.y + 35, { steps: 4 });
const held = (await clock()).time; await pass(20);
check('the clock waits while the sun is held', running && Math.abs((await clock()).time - held) < 1e-6, `${held} to ${(await clock()).time}`);
await page.mouse.up(); await pass(60);
check('and runs on when it is let go', (await clock()).time > held + 0.05, `${held} to ${(await clock()).time}`);
await page.evaluate(() => { window.__game.ctx.sky.run(false); window.__game.ctx.sky.setTime(19); });

// The names, first in the open field, where the nearest stand close together.
let best = { list: [] };
for (let k = 0; k < 8; k++) {
  const heading = toSun + k * Math.PI / 4;
  await look(heading); await pass(60);
  const list = await names(), clash = overlapping([...list, ...await clockBoxes()]);
  check(`no name lies on another or on the clock (${k * 45}°, ${list.length})`, !clash.length, clash.join(', '));
  if (list.length > best.list.length) best = { heading, list };
}
check('several names in one direction', best.list.length > 1, best.list.map((n) => `${n.name} ${n.far}`).join(', '));
await look(best.heading); await pass(60);
const open1 = (await names()).length;

// A wall right round the bike.
await page.evaluate(() => { const { ctx, player } = window.__game, p = player.position; ctx.blockedAt = (x, z) => (Math.hypot(x - p.x, z - p.z) > 15 ? { kind: 'building', data: { h: 1200 } } : null); });
await pass(60);
check('no name shines through the wall', open1 > 1 && !(await names()).length, `${open1} before, ${(await names()).length} behind it`);
await look(toSun); await pass(60);
c = await clock();
check('behind a house the sun is a ring', c.behind, JSON.stringify(c));
await look(toSun + Math.PI); await pass(20);
c = await clock();
check('with the sun behind you the clock waits at the top right', c.x > 1100 && c.y < 80, `${c.x},${c.y}`);
await page.evaluate(() => { const { ctx } = window.__game; ctx.blockedAt = ctx.blockedReal; ctx.sky.setTime(23.5); });
await pass(5);
c = await clock();
check('at night too, with the time', c.text === '23:30' && c.x > 1100, c.text);
const before = c.time;
await page.mouse.move(c.x, c.y); await page.mouse.down(); await page.mouse.move(c.x - 140, c.y, { steps: 4 }); await page.mouse.up();
after = await clock();
check('dragged there, 70 pixels are an hour', Math.abs(before - after.time - 2) < 0.05, after.time);

// Real houses: from the quay one sees across the water.
await page.evaluate(() => window.__game.ctx.sky.setTime(14));
const seen = new Map();
for (let k = 0; k < 8; k++) { await look(k * Math.PI / 4); await pass(60); for (const n of await names()) seen.set(n.name, n.far); }
check('names on the skyline of the city', seen.size > 0, JSON.stringify([...seen]));
await narrow('riding', 'Kungsportsavenyen');
{
  await page.setViewportSize({ width: 900, height: 700 });
  await page.evaluate(() => { window.__game.ctx.blockedAt = () => null; });
  const under = new Set();
  let inSky = 0;
  // At 17:45 and 18:00 the sun would lie on the words, if it did not step aside. Later it is below them, however wide the letters are: that proves it is there at all.
  for (const hour of [17.75, 18, 18.25, 18.5, 19, 19.5]) {
    const s = await page.evaluate((h) => { const { sky } = window.__game.ctx; sky.setTime(h); return Math.atan2(sky.sunDir.x, sky.sunDir.z); }, hour);
    for (let k = -12; k <= 12; k++) {
      await look(s + k / 20); await pass(8);
      const c = await clock();
      if (Math.hypot(c.x - c.sun[0], c.y - c.sun[1]) < 2) inSky++;
      for (const n of await page.evaluate(() => [...document.querySelectorAll('#hud-menu button')].filter((b) => { const r = b.getBoundingClientRect(); return b.checkVisibility() && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('#sky-ui'); }).map((b) => b.textContent))) under.add(n);
    }
  }
  check('the sun never takes the clicks of the menu', !under.size && inSky > 50, `${[...under].join(', ')}; ${inSky} times in the sky`);
  await page.setViewportSize({ width: 1280, height: 720 });
}

// From the air, with the game running by itself, as a player has it.
await open(`?t=14&${ONLY}`);
const frames = (n) => page.evaluate((left) => new Promise((done) => { window.__game.ctx.onUpdate(() => { if (--left === 0) done(); }); }), n);
await page.evaluate(() => { const f = window.__game.ctx.fly; f.still = true; f.target.set(690, 0, 780); f.dist = 600; f.yaw = 0.35; f.pitch = 0.62; });
await frames(120);
c = await clock();
check('from the air the clock stands on the day along the top', Math.abs(c.x - 14 / 24 * 1280) < 3 && c.y < 40, `${c.x},${c.y}`);
await page.mouse.click(1280 * 18 / 24, 8);
await frames(60);
c = await clock();
check('a click on the day goes to that hour', Math.abs(c.time - 18) < 0.05 && Math.abs(c.x - 960) < 3 && (await page.evaluate(() => window.__game.ctx.mode)) === 'fly', `${c.time} at ${c.x}`);
const above = await names(), clash = overlapping([...above, ...await clockBoxes()]);
check('names over the city, none on another or on the clock', above.length > 1 && !clash.length, `${above.map((n) => n.name).join(', ')}; ${clash.join(', ')}`);
await drawOnce(page);
await page.screenshot({ path: `${out}/skyline-air.png` });
await narrow('flying');
{
  const off = []; let all = 0;
  for (const size of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(size);
    await frames(2); // the camera takes the new shape
    for (const [dist, pitch] of [[300, 0.4], [600, 0.5], [1200, 0.6]]) for (let k = 0; k < 8; k++) {
      await page.evaluate(([d, p, y]) => { const f = window.__game.ctx.fly; Object.assign(f, { still: true, dist: d, pitch: p, yaw: y }); f.place(); for (let i = 0; i < 40; i++) window.__game.ctx._update(0.05); }, [dist, pitch, k * Math.PI / 4]);
      for (const n of await names()) { all++; if (n.t < 26 || n.l < 0 || n.r > size.width) off.push(`${n.name} at ${Math.round(n.l)},${Math.round(n.t)} to ${Math.round(n.r)} of ${size.width}`); }
    }
  }
  check('every name is wholly in the picture, below the day', all > 40 && !off.length, `${off.length} of ${all}: ${off.slice(0, 5).join('; ')}`);
}
check('nothing says that a street can be clicked', !(await page.locator('#hud-prompt').isVisible()) && await page.locator('#hud-district').isVisible());
await finish();
