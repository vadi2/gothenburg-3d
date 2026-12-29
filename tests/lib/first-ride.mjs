// For smoke.mjs and loading.mjs: a page with the finished game, on the bike and undrawn (frames.mjs).
import { drawOnce, screenshot } from './frames.mjs';

const RIDE = 10; // metres it must get

/** Rides at least 10 m, then flies, with three pictures: ride-start, ride-after, fly. Returns { ride, after, errors }: what the second one drew, where the bike is, and the faults of features. */
export async function firstRide(page, out) {
  const shot = async (name) => { const drawn = await drawOnce(page); await screenshot(page, { path: `${out}/${name}.png` }); return drawn; };
  await page.waitForTimeout(1500);
  await shot('ride-start');
  const from = await page.evaluate(() => { const { player } = window.__game; player.autopilot = { throttle: 1, steer: 0 }; return player.distance; });
  await page.waitForTimeout(4000);
  await page.waitForFunction((m) => window.__game.player.distance > m, from + RIDE, { timeout: 60_000 }); // a slow machine needs longer
  const ride = await shot('ride-after');
  const after = await page.evaluate(() => { const p = window.__game.player; return { distance: p.distance, bumps: p.bumps, x: p.position.x, z: p.position.z }; });
  await page.keyboard.press('KeyF');
  await page.waitForTimeout(800);
  await shot('fly');
  return { ride, after, errors: await page.evaluate(() => window.__game.errors) };
}
