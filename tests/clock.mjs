// The clock of the game: it runs by itself, a whole day in 15 minutes, stands still where that is asked for, and what depends on
// the time of day follows it. Build first (npm run build).
// run-all: 18 s, 1.4 GB
import { startUndrawn } from './lib/frames.mjs';
import { check, finish, open, page } from './lib/quality-page.mjs';

/** Lets `seconds` of game time pass, without drawing. */
const pass = (seconds) => page.evaluate((s) => { const { ctx } = window.__game; for (let t = 0; t < s - 1e-6; t += 0.05) ctx._update(0.05); return ctx.sky.time; }, seconds);
const time = () => page.evaluate(() => window.__game.ctx.sky.time);
const hours = (a, b) => (b - a + 24) % 24; // from a to b
/** From here on only pass() lets time go by, and nothing is drawn: the reflections of a whole day would take minutes. */
const still = () => page.evaluate(() => { const { renderer } = window.__game.ctx; renderer.setAnimationLoop(null); renderer.render = () => {}; });

const ONLY = 'only=environment,roads,quality-control';
await startUndrawn(page);
await open(`?ride&x=0&z=0&${ONLY}`);
const first = await time();
check('starts in the evening sun', hours(19.25, first) < 0.5, first.toFixed(2));
await still();
let a = await time(), b = await pass(75);
check('two hours in 75 seconds', Math.abs(hours(a, b) - 2) < 0.02, hours(a, b).toFixed(3));
const night = await page.evaluate(() => window.__game.ctx.sky.night);
a = b; b = await pass(900);
check('a whole day in 15 minutes', Math.min(hours(a, b), hours(b, a)) < 0.02, `${a.toFixed(2)} to ${b.toFixed(2)}`);
check('it gets dark and light again', night > 0.3 && await page.evaluate(() => { const s = window.__game.ctx.sky; s.setTime(12); return s.night; }) === 0, night.toFixed(2));
check('setTime makes it stand still', await pass(5) === 12);

// By hand: a click lets it run or stops it, the arrow keys turn it.
const sun = page.locator('#sky-ui .sun'), click = () => sun.evaluate((e) => e.click());
await click();
b = await pass(15);
check('a click lets it run', Math.abs(b - 12.4) < 0.02, b.toFixed(2));
check('the clock says so', (await sun.textContent()).includes('12:24'));
await sun.focus();
for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
b = await pass(15);
check('an arrow turns it by a quarter of an hour, and it goes on from there', Math.abs(b - 11.8) < 0.02, b.toFixed(2));
await click();
a = await time();
check('another click stops it', await pass(5) === a);
await page.evaluate(() => document.activeElement.blur());
await page.keyboard.press('t');
const inPanel = await page.locator('#sky-ui .more').evaluate((e) => [...e.querySelectorAll('button, input')].filter((i) => i.checkVisibility()).map((i) => i.closest('label')?.textContent.trim() ?? i.className));
check('the panel holds the weather (and the picture quality where there is no room among the words), and no second clock', inPanel.filter((n) => n !== 'Cinematic').join() === 'Rain', inPanel.join());

// Pressed, it says that it can be dragged, for a few seconds; not any more once somebody has done it.
await page.keyboard.press('t'); // the weather closed again
const tip = () => page.locator('#sky-ui .tip').isVisible(), press = async (dx = 0) => {
  const { x, y } = await page.evaluate(() => { const r = document.querySelector('#sky-ui .sun i').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await page.mouse.move(x, y); await page.mouse.down(); if (dx) await page.mouse.move(x + dx, y); await page.mouse.up();
};
const told = [await tip()];
await press(); told.push(await tip()); await pass(5); told.push(await tip());
check('pressed, the clock says for a while that it can be dragged', told.join() === 'false,true,false', told.join());
await press(); a = await time(); await press(-70);
b = await time();
check('dragging it changes the time, and it stops saying so', Math.abs(hours(b, a) - 1) < 0.05 && !await tip(), `${a.toFixed(2)} to ${b.toFixed(2)}`);
await press();
check('nor does it say so ever again', !await tip());

await open(`?ride&x=0&z=0&t=8.5&${ONLY}`);
await still();
check('a time in the address stands still', await pass(5) === 8.5);
await press();
check('also not on the next visit', !await tip());
await finish();
