// The Standard / Cinematic switch brings the player back to the same place, time and weather. cinematic.mjs tests the
// whole city in Cinematic; apart, each has its own time limit. Build first (npm run build).
// Usage: node tests/quality.mjs [outDir]
// run-all: 36 s, 1.9 GB
import { readFileSync, readdirSync } from 'node:fs';
import { startUndrawn } from './lib/frames.mjs';
import { check, finish, open, page, ready, state } from './lib/quality-page.mjs';

const SWITCH = '#sky-ui label:has-text("Cinematic") input';
const flip = async () => { // in a narrow window the switch is in the panel, in a wide one among the words at the bottom
  const wide = page.viewportSize();
  await page.setViewportSize({ width: 480, height: 800 });
  await page.keyboard.press('t');
  await Promise.all([page.waitForNavigation(), page.click(SWITCH)]);
  await ready();
  await page.setViewportSize(wide);
};

// The scene's directional light is swapped for one with cascaded shadows, so shader code that asks for it is skipped silently.
const lost = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.js') && !f.endsWith('sun-shadow.js')
  && /directionalLights|NUM_DIR_LIGHTS/.test(readFileSync(`src/${f}`, 'utf8')));
check('shaders read the sun from SUN_DIRECTION and SUN_COLOR (src/core/sun-shadow.js)', !lost.length, lost.join(', '));

// Only what the switch needs: this part is about being put back, not about the picture.
await page.setViewportSize({ width: 960, height: 540 }); // wide enough for the switch among the words
await startUndrawn(page); // nor after a switch: unfinished frames of the old page would hold up the new one
await open('?ride&x=0&z=0&only=environment,roads,quality-control');
check('starts in Standard', (await state()).quality === 'standard');
await page.evaluate(() => {
  const { ctx, player: p } = window.__game;
  p.spawn(p.position.x + 40, p.position.z + 25, 2.5);
  ctx.sky.setTime(21.5);
  ctx.sky.setRain(true);
});
const a = await state();
await flip();
const b = await state();
check('the switch at the bottom shows the level', await page.getAttribute('#quality-switch button:has-text("Cinematic")', 'aria-pressed') === 'true');
check('switches to Cinematic', b.quality === 'cinematic' && await page.isChecked(SWITCH));
check('comes back to the same place', b.mode === 'ride' && Math.hypot(a.x - b.x, a.z - b.z) < 1 && Math.abs(a.heading - b.heading) < 0.05, JSON.stringify([a, b]));
check('keeps time and weather', Math.abs(b.time - 21.5) < 0.1 && !!b.rain);

await page.evaluate(() => { window.__game.player.walk(true); });
await page.evaluate(() => { const { ctx } = window.__game; ctx.mode = 'fly'; ctx.fly.dist = 420; ctx.fly.still = true; });
await page.waitForFunction(() => document.documentElement.classList.contains('flying')); // then the words stand elsewhere: a click on its way there would miss
await Promise.all([page.waitForNavigation(), page.click('#quality-switch button:has-text("Standard")')]);
await ready();
const c = await state();
check('switches back to Standard, still flying', c.quality === 'standard' && c.mode === 'fly' && Math.abs(c.dist - 420) < 5, JSON.stringify(c));
check('and still on foot, though the address says ?ride', await page.evaluate(() => window.__game.player.walking));

await finish();
