// The whole city boots in Cinematic without errors, shows a picture, and asks what to do when it runs slowly.
// Build first (npm run build). Usage: node tests/cinematic.mjs [outDir]
import { drawing, screenshot } from './lib/frames.mjs';
import { check, finish, open, out, page, state } from './lib/quality-page.mjs';

await page.addInitScript(() => localStorage.setItem('gothenburg3d.quality', 'cinematic')); // as the switch leaves it
await open('?ride&x=0&z=0&t=13');
await screenshot(page, { path: `${out}/cinematic.png`, timeout: 120_000 });
// The picture goes through several textures on its way to the screen (post.js): it must not get lost there.
const picture = await page.evaluate(() => new Promise((r) => {
  const { renderer } = window.__game.ctx, gl = renderer.getContext(), px = new Uint8Array(4), seen = [];
  const { render } = renderer;
  renderer.render = function (...args) { // read right after the last drawing of a frame: the canvas is cleared later
    render.apply(this, args);
    if (renderer.getRenderTarget() || seen.length) return;
    const { width: w, height: h } = renderer.domElement;
    for (const y of [0.2, 0.4, 0.6, 0.95]) for (const x of [0.2, 0.5, 0.8]) {
      gl.readPixels(w * x, h * y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      seen.push(px[0] + px[1] + px[2]);
    }
    renderer.render = render;
    r(seen);
  };
}));
check('Cinematic shows a picture', Math.max(...picture) > 200 && new Set(picture).size > 6, picture.join(' '));
const d = await state();
check('remembers the choice and boots the whole city in Cinematic', d.quality === 'cinematic' && d.mode === 'ride');
const ratio = () => page.evaluate(() => window.__game.ctx.renderer.getPixelRatio());
check('draws at a higher resolution', await ratio() === 2);
// Software rendering is slow enough for the question to come up by itself.
await page.waitForSelector('#slow-ui', { timeout: 90_000 });
check('asks when it stays choppy, without lowering the resolution', await ratio() === 2);
await screenshot(page, { path: `${out}/cinematic-slow.png`, timeout: 120_000 });
await drawing(page, false); // seconds per frame would also delay the answer to a click
await page.click('#slow-ui button:last-of-type');
check('keeps Cinematic when told to', await page.locator('#slow-ui').count() === 0 && (await state()).quality === 'cinematic');
await finish();
