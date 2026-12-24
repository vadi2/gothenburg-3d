// Walls close by are drawn as bare depth first (src/core/depth-first.js). That saves work, and must never show.
// Build first (npm run build). Usage: node tests/depth-first.mjs [outDir]
import { drawing, startUndrawn } from './lib/frames.mjs';
import { check, finish, open, page } from './lib/quality-page.mjs';

await page.setViewportSize({ width: 480, height: 270 });
await startUndrawn(page); // the loop's own frames are not looked at
await open('?ride&x=0&z=0&t=13&only=environment,terrain,buildings,landmarks-buildings,landmarks-city');
await page.evaluate(() => window.__game.ctx.renderer.setAnimationLoop(null));
await drawing(page, true);

const seen = await page.evaluate(() => {
  const { ctx, land, player } = window.__game, { renderer, scene, camera } = ctx, gl = renderer.getContext();
  const size = gl.drawingBufferWidth * gl.drawingBufferHeight * 4;
  const picture = () => {
    const px = new Uint8Array(size);
    renderer.render(scene, camera);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  };
  const marks = [];
  scene.traverse((o) => { if (o.userData.depthFirst && /^landmarks/.test(o.parent.name)) marks.push(o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)); });
  const some = marks.filter((_, i) => i % Math.ceil(marks.length / 12) === 0);
  const out = { places: 0, copies: 0, most: 0, different: [] };
  for (const { x, z } of [{ x: -900, z: 900 }, { x: 900, z: 500 }, { x: 458, z: 746 }, ...some]) {
    land(x, z);
    player.spawn(player.position.x, player.position.z, Math.atan2(x - player.position.x, z - player.position.z)); // look at it
    for (let i = 0; i < 40; i++) ctx._update(0.05);
    const copies = scene.getObjectsByProperty('name', 'depth-first');
    picture(); // cascades and mirrors may take a frame to follow
    const now = picture();
    for (const c of copies) c.visible = false;
    const plain = picture();
    let n = 0;
    for (let i = 0; i < size; i++) if (now[i] !== plain[i]) n++;
    if (n) out.different.push([Math.round(x), Math.round(z), n]);
    out.places++; out.copies += copies.length > 0; out.most = Math.max(out.most, copies.length);
    for (const c of copies) c.visible = true;
  }
  return out;
});
check('there are walls to draw first wherever there are houses', seen.copies === seen.places, `${seen.copies} of ${seen.places} places`);
check('only what is close by is drawn twice', seen.most <= 40, `at most ${seen.most} meshes`);
check('the picture is exactly the same without it', !seen.different.length, JSON.stringify(seen.different));
await finish();
