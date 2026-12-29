// Cinematic: streets mirror the houses while it rains, and cost nothing extra when it does not.
// Build first (npm run build). Usage: node tests/wet-streets.mjs [outDir]
// run-all: 165 s, 2.7 GB
import { drawing, hurry, screenshot, startUndrawn } from './lib/frames.mjs';
import { check, finish, open, out, page } from './lib/quality-page.mjs';

await page.setViewportSize({ width: 480, height: 270 });
await startUndrawn(page); // only the few frames that are looked at are drawn: without a graphics card each takes seconds
await open('?ride&rain&x=458&z=955&t=13&quality=cinematic&only=environment,terrain,buildings,roads,street-details');
await page.evaluate(() => { window.__game.player.heading = -2.4; });

/** Watches one whole frame. Returns the share of the picture in which the mirror found something, or null if it was not drawn. */
const mirrored = () => page.evaluate(() => new Promise((done) => {
  const { renderer } = window.__game.ctx, { render } = renderer;
  let whole = false, share = null;
  renderer.render = function (scene, camera) {
    render.call(this, scene, camera);
    const target = renderer.getRenderTarget();
    if (whole && scene.material?.name === 'wet mirror') {
      const px = new Uint8Array(4 * target.width * target.height);
      renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, px);
      let n = 0;
      for (let i = 3; i < px.length; i += 4) if (px[i] > 127) n++;
      share = n / (px.length / 4);
    }
    if (target) return; // the last drawing of a frame goes to the canvas
    if (whole) { renderer.render = render; done(share); }
    whole = true;
  };
}));

await hurry(page, true);
// Pavements are built while you ride, long after the rain has begun: they must get wet all the same.
// The game is stepped here, not by its own loop: without trees and masts (left out above) it waits 900 frames for them before it builds any.
const wetStone = await page.evaluate(async () => {
  const { ctx } = window.__game;
  for (const start = Date.now(); Date.now() - start < 120_000;) {
    for (let i = 0; i < 20; i++) ctx._update(0.05);
    const tiles = ctx.scene.getObjectByName('street-details')?.children.filter((o) => o.isGroup) ?? [];
    const stone = tiles.flatMap((t) => t.children.filter((o) => !o.isInstancedMesh).map((o) => o.material)).filter((m) => m.isMeshStandardMaterial);
    if (tiles.length > 2 && new Set(stone).size > 1 && stone.every((m) => m.customProgramCacheKey().startsWith('wet|'))) return true;
    await new Promise((r) => { setTimeout(r, 0); });
  }
  return false;
});
await hurry(page, false);
check('pavements that are built during the rain are wet too', wetStone);
await drawing(page, true);
const wet = await mirrored();
await screenshot(page, { path: `${out}/wet-street.png`, timeout: 120_000 });
check('a wet street mirrors the houses', wet > 0.02, `in ${(100 * (wet ?? 0)).toFixed(1)}% of the picture`);
await page.evaluate(() => window.__game.ctx.sky.setRain(false));
check('a dry one mirrors nothing, and the mirror is not drawn', await mirrored() === null);
await finish();
