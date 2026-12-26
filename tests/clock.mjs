console.log('FAIL trial: broken on purpose'); process.exit(1);
// The clock of the game: it runs by itself, a whole day in 15 minutes, stands still where that is asked for, and what depends on
// the time of day follows it. Build first (npm run build).
// run-all: 18 s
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

// The panel.
await page.keyboard.press('t');
const run = page.locator('#sky-ui .run'), slider = page.locator('#sky-ui input[type=range]');
await run.click();
b = await pass(15);
check('the button lets it run', Math.abs(b - 12.4) < 0.02, b.toFixed(2));
check('the clock on the panel follows', (await page.locator('#sky-ui button').first().textContent()).includes('12:24'));
await slider.evaluate((el) => { el.value = 22; el.dispatchEvent(new Event('input')); });
b = await pass(15);
check('it goes on from where the slider is put', Math.abs(b - 22.4) < 0.02, b.toFixed(2));
await run.click();
a = await time();
check('the button stops it', await pass(5) === a);

await open(`?ride&x=0&z=0&t=8.5&${ONLY}`);
await still();
check('a time in the address stands still', await pass(5) === 8.5);
await finish();
