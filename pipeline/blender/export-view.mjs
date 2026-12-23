// The camera, the lights and the bare colours of one view of the game, for target.py.
// Build first (npm run build). Usage:
//   node pipeline/blender/export-view.mjs out-prefix x z yaw pitch [up 1.7] [fov 60] [hours 13,19.25]
// yaw: compass degrees. pitch: degrees upwards. up: m above the ground. Writes <prefix>.json and <prefix>-albedo.png: the
// view with even white light only, so without sun, shadows, haze, sky, lamps, people and traffic.
import { writeFileSync } from 'node:fs';
import { drawOnce, screenshot } from '../../tests/lib/frames.mjs';
import { inGame, settled } from './game.mjs';

const [prefix, X, Z, YAW, PITCH, UP = 1.7, FOV = 60, HOURS = '13,19.25'] = process.argv.slice(2);
if (!prefix || PITCH === undefined) { console.error('Usage: export-view.mjs out-prefix x z yaw pitch [up] [fov] [hours]'); process.exit(2); }

await inGame(`x=${X}&z=${Z}&t=13&baked=0`, 1280, 720, async (page) => {
  await page.addStyleTag({ content: 'body *:not(.the-view) { display: none !important }' });
  await page.evaluate(() => window.__game.ctx.renderer.domElement.classList.add('the-view'));
  await page.evaluate(([x, z, yaw, pitch, y, fov]) => {
    const { ctx, player } = window.__game, c = ctx.camera, up = ctx._update, a = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    const stand = () => {
      const g = ctx.heightAt(x, z);
      c.position.set(x, g + y, z);
      c.lookAt(x + Math.sin(a) * Math.cos(p), g + y + Math.sin(p), z - Math.cos(a) * Math.cos(p));
      if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
      c.updateMatrixWorld();
    };
    ctx._update = (dt) => { stand(); up(dt); stand(); }; // the bike has its own ideas about the camera
    if (player.model) player.model.visible = false;
  }, [X, Z, YAW, PITCH, UP, FOV].map(Number));
  await settled(page);
  const lights = {};
  for (const t of HOURS.split(',').map(Number)) {
    lights[t] = await page.evaluate((t) => {
      const { ctx } = window.__game;
      ctx.sky.setTime(t);
      let h;
      ctx.scene.traverse((o) => { if (o.isHemisphereLight) h = o; });
      const rgb = (c, much) => c.toArray().map((v) => v * much);
      return { sky: rgb(h.color, h.intensity), ground: rgb(h.groundColor, h.intensity), sun: rgb(ctx.sun.color, ctx.sun.intensity), dir: ctx.sky.sunDir.toArray(), exposure: ctx.renderer.toneMappingExposure };
    }, t);
  }
  await page.evaluate(() => {
    const { ctx } = window.__game, { scene, renderer } = ctx, up = ctx._update;
    let h;
    ctx.sky.setTime(13);
    scene.traverse((o) => { if (o.isHemisphereLight) h = o; });
    ctx._update = (dt) => {
      up(dt);
      h.color.set(1, 1, 1); h.groundColor.set(1, 1, 1); h.intensity = Math.PI;
      ctx.sun.intensity = 0; scene.fog.near = 1e6; scene.fog.far = 2e6;
      scene.traverse((o) => { if (/^(people|trams|traffic|contact|old-trams|sky$)/.test(o.name) || (o.isLight && o !== h && !o.isSunLight)) o.visible = false; });
    };
    renderer.toneMapping = 0;
    scene.traverse((o) => { for (const m of [].concat(o.material ?? [])) m.needsUpdate = true; });
  });
  await page.waitForTimeout(3000);
  await drawOnce(page);
  await drawOnce(page);
  await screenshot(page, { path: `${prefix}-albedo.png`, timeout: 300_000 });
  const camera = await page.evaluate(() => { const c = window.__game.ctx.camera; return { pos: c.position.toArray(), quat: c.quaternion.toArray(), fov: c.fov }; });
  writeFileSync(`${prefix}.json`, JSON.stringify({ ...camera, lights }));
});
