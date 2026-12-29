// The whole city boots in Cinematic without errors, shows a picture, and asks what to do when it runs slowly.
// Build first (npm run build). Usage: node tests/cinematic.mjs [outDir]
// run-all: 200 s, 10.2 GB
import { screenshot, startUndrawn } from './lib/frames.mjs';
import { check, finish, open, out, page, state } from './lib/quality-page.mjs';

// Without a graphics card a frame takes seconds, and every question to the page waits for one: ask few, in a small
// window (drawn at twice this size in each direction).
await page.setViewportSize({ width: 480, height: 270 });
await page.addInitScript(() => localStorage.setItem('gothenburg3d.quality', 'cinematic')); // as the switch leaves it
await startUndrawn(page); // one picture is enough: most of the time here goes to drawing
await open('?ride&x=0&z=0&t=13');
// The picture goes through several textures on its way to the screen (post.js): it must not get lost there.
const { picture, ratio, quality, mode } = await page.evaluate(() => new Promise((r) => {
  const { ctx } = window.__game, { renderer } = ctx, gl = renderer.getContext(), px = new Uint8Array(4), seen = [];
  const off = renderer.render;
  renderer.render = function (...args) { // read right after the last drawing of a frame: the canvas is cleared later
    window.__render.apply(this, args);
    if (renderer.getRenderTarget() || seen.length) return;
    const { width: w, height: h } = renderer.domElement;
    for (const y of [0.2, 0.4, 0.6, 0.95]) for (const x of [0.2, 0.5, 0.8]) {
      gl.readPixels(w * x, h * y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      seen.push(px[0] + px[1] + px[2]);
    }
    renderer.render = off; // this picture stays on the screen
    r({ picture: seen, ratio: renderer.getPixelRatio(), quality: ctx.quality, mode: ctx.mode });
  };
}));
await screenshot(page, { path: `${out}/cinematic.png`, timeout: 120_000 });
check('Cinematic shows a picture', Math.max(...picture) > 200 && new Set(picture).size > 6, picture.join(' '));
check('remembers the choice and boots the whole city in Cinematic', quality === 'cinematic' && mode === 'ride');
check('draws at a higher resolution', ratio === 2);
// Slow frames without the drawing: 20 a second on any machine. Drawn on a busy one, a single frame can take half a minute.
await page.evaluate(() => window.__game.ctx.onUpdate(() => { const end = performance.now() + 50; while (performance.now() < end); }));
await page.waitForSelector('#slow-ui', { timeout: 90_000 });
await screenshot(page, { path: `${out}/cinematic-slow.png`, timeout: 120_000 });
check('asks when it stays choppy, without lowering the resolution', await page.evaluate(() => window.__game.ctx.renderer.getPixelRatio()) === 2);
await page.click('#slow-ui button:last-of-type');
check('keeps Cinematic when told to', await page.locator('#slow-ui').count() === 0 && (await state()).quality === 'cinematic');
await finish();
