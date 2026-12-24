// Finely modelled houses far away are drawn in a coarse version (src/core/far-models.js): far cheaper, and hardly to be told apart.
// Build first (npm run build). Usage: node tests/far-models.mjs [outDir]
import { drawing, startUndrawn } from './lib/frames.mjs';
import { check, finish, open, page } from './lib/quality-page.mjs';

await page.setViewportSize({ width: 960, height: 540 });
await startUndrawn(page); // the loop's own frames are not looked at
await open('?t=13&only=environment,terrain,buildings,landmarks-buildings,landmarks-city,landmarks-river,sky-ridges');
await page.evaluate(() => window.__game.ctx.renderer.setAnimationLoop(null));
await drawing(page, true);

const seen = await page.evaluate(async () => {
  const { ctx, land } = window.__game, { renderer, scene, camera } = ctx, gl = renderer.getContext();
  // Nothing is drawn while they are made: on CI a picture takes a second, and they get only a part of each frame.
  for (let last = -1, still = 0; still < 100; ctx._update(0.05)) {
    const n = ctx.stats.perf.farModels;
    still = n > 0 && n === last ? still + 1 : 0;
    last = n;
    if (still % 10 === 0) await new Promise((r) => setTimeout(r));
  }
  const settle = () => { for (let i = 0; i < 200; i++) ctx._update(0.05); };
  Object.assign(ctx.fly, { dist: 1500, yaw: 0.3, pitch: 0.2, still: true }); // over the centre
  ctx.fly.target.set(0, 5, 600);
  ctx.fly.place();
  settle();
  const far = scene.getObjectsByProperty('name', 'far version'), shown = far.filter((o) => o.layers.mask);
  const corners = (g) => g.index?.count ?? g.attributes.position.count;
  const sum = (list, of) => list.reduce((s, o) => s + corners(of(o)) / 3, 0);
  const out = {
    made: far.length, shown: shown.length, coarse: sum(shown, (o) => o.geometry), full: sum(shown, (o) => o.parent.geometry),
    both: far.filter((o) => o.layers.mask && o.parent.layers.mask).length,
  };
  const picture = () => {
    const px = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
    renderer.render(scene, camera);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return px;
  };
  picture();
  const now = picture();
  for (const o of shown) { o.layers.mask = 0; o.parent.layers.mask = 1; }
  const plain = picture();
  let n = 0;
  for (let i = 0; i < now.length; i += 4) if (Math.max(...[0, 1, 2].map((k) => Math.abs(now[i + k] - plain[i + k]))) > 24) n++;
  out.different = n / (now.length / 4);
  // Next to such a house its full model stands there.
  const house = far.find((o) => o.parent.name === 'Rådhuset'), { x, z } = house.parent.position;
  land(x, z);
  settle();
  out.near = [house.layers.mask, house.parent.layers.mask].join();
  // From Guldheden's hill the centre lies in the fog.
  land(30, 3010);
  settle();
  const beyond = far.flatMap((o) => [o, o.parent]).filter((o) => o.layers.mask && o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld).distanceTo(camera.position) - o.geometry.boundingSphere.radius > scene.fog.far + 20);
  out.fogged = beyond.filter((o) => !o.geometry.attributes.aTall).length;
  out.towers = beyond.filter((o) => o.geometry.attributes.aTall).map((o) => o.parent.name);
  // From the river in the centre the hills in the south stand beyond the fog, a little darker than the haze before them.
  Object.assign(ctx.fly, { dist: 200, yaw: 0, pitch: 0.2, still: true });
  land(0, 300);
  settle();
  const ridges = scene.getObjectByName('sky-ridges');
  camera.position.set(0, 120, 300);
  camera.lookAt(400, 100, 2600);
  camera.updateMatrixWorld();
  if (ridges) {
    const hills = picture();
    ridges.visible = false;
    const none = picture();
    let darker = 0, lighter = 0;
    for (let i = 0; i < hills.length; i += 4) {
      const d = hills[i] + hills[i + 1] + hills[i + 2] - none[i] - none[i + 1] - none[i + 2];
      if (d < -12) darker++; else if (d > 12) lighter++;
    }
    out.hills = [darker, lighter].map((v) => v / (hills.length / 4));
  }
  return out;
});
check('hills beyond the fog stand darker against the sky', seen.hills?.[0] > 0.002 && seen.hills[1] < seen.hills[0] / 10, seen.hills ? seen.hills.map((v) => `${(v * 100).toFixed(2)}%`).join(' darker, ') + ' lighter' : 'no hills');
check('houses far away have a coarse version', seen.made > 100 && seen.shown > 30, `${seen.made} made, ${seen.shown} in use`);
check('it has a third of the triangles at most', seen.coarse < seen.full / 3, `${Math.round(seen.coarse)} instead of ${Math.round(seen.full)}`);
check('no house is drawn twice', seen.both === 0, `${seen.both} are`);
check('towers stay in view beyond the fog', seen.towers.includes('Karlatornet'), seen.towers.join(', ') || 'none');
check('the picture stays the same but for a few edges', seen.different < 0.005, `${(seen.different * 100).toFixed(3)}% of the pixels differ visibly`);
check('close by the full model is drawn', seen.near === '0,1', seen.near);
check('what the fog hides is not drawn', seen.fogged === 0, `${seen.fogged} houses are`);
await finish();
