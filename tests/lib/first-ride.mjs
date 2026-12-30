// For smoke.mjs and loading.mjs: a page with the finished game, on the bike and undrawn (frames.mjs).
import { drawOnce, screenshot } from './frames.mjs';

const RIDE = 10; // metres it must get

/** Rides at least 10 m, then flies, with three pictures: ride-start, ride-after, fly. Returns { ride, after, errors }: what the second one drew, where the bike is, and the faults of features and of the colours of paths. */
export async function firstRide(page, out) {
  const shot = async (name) => { const drawn = await drawOnce(page); await screenshot(page, { path: `${out}/${name}.png` }); return drawn; };
  await page.evaluate(() => { const { sky } = window.__game.ctx; sky.setTime(sky.time); }); // while the clock runs, reflections of the sky are drawn again and again: slow without a graphics card
  await page.waitForTimeout(1500);
  await shot('ride-start');
  const from = await page.evaluate(() => { const { player } = window.__game; player.autopilot = { throttle: 1, steer: 0 }; return player.distance; });
  await page.waitForTimeout(4000);
  await page.waitForFunction((m) => window.__game.player.distance > m, from + RIDE, { timeout: 60_000 }); // a slow machine needs longer
  const ride = await shot('ride-after');
  const after = await page.evaluate(() => { const p = window.__game.player; return { distance: p.distance, bumps: p.bumps, x: p.position.x, z: p.position.z }; });
  const stood = await page.evaluate(async () => { // five seconds more with the clock running, as visitors ride
    const { ctx } = window.__game, { sky, player } = ctx, { time } = sky, { distance } = player;
    sky.run(true);
    for (let i = 0; i < 50; i++) { ctx._update(0.1); if (i % 10 === 0) await new Promise((r) => { setTimeout(r, 0); }); }
    const still = [sky.time === time && 'the clock', player.distance === distance && 'the bike'].filter(Boolean);
    sky.setTime(sky.time);
    return still.map((what) => `${what} stood still in the ride with the clock running`);
  });
  await page.keyboard.press('KeyF');
  await page.waitForTimeout(800);
  await shot('fly');
  // Paths and drives have their direction in their colour (footpathColor in core/ribbons.js): with fewer digits, pieces of them are not drawn.
  const coarse = await page.evaluate(() => ['roads', 'paths'].filter((name) => !(window.__game.ctx.scene.getObjectByName(name)?.geometry.attributes.color?.array instanceof Float32Array)));
  return { ride, after, errors: [...await page.evaluate(() => window.__game.errors), ...stood, ...coarse.map((name) => `the colours of ${name} are not Float32Array`)] };
}
