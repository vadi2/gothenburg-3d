// node shoot.mjs <root> <outPrefix> <quality> <views.json> [names]
import { spawn, execSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const [root, prefix, quality, viewsFile, only] = process.argv.slice(2);
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const { paceFrames, drawing } = await import(root + '/tests/lib/frames.mjs');
const PORT = 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((r) => server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r()));
const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const quiet = async (page) => { await drawing(page, false); await page.evaluate(() => { const { renderer, scene } = window.__game.ctx; renderer.render = (s, c) => { if (s !== scene) window.__render.call(renderer, s, c); }; }); };
try {
  const page = await b.newPage({ viewport: { width: 1600, height: 900 } });
  if (process.env.LOSE) await page.addInitScript((n) => { const { texSubImage3D } = WebGL2RenderingContext.prototype; const seen = (window.__seen = {}); WebGL2RenderingContext.prototype.texSubImage3D = function (...a) { if (a[5] === 512 && a[6] === 512 && a[7] === 1 && a[10]?.length === 1048576 && a[4] < n) { seen[a[4]] = (seen[a[4]] ?? 0) + 1; if (seen[a[4]] <= 2) a[10] = new Uint8Array(1048576); } return texSubImage3D.apply(this, a); }; }, Number(process.env.LOSE));
  page.on('console', (m) => { if (m.type() === 'error' || /later|Shader Error|GL_INVALID/.test(m.text())) console.log(m.text().slice(0, 6000)); });
  page.on('pageerror', (e) => console.log(String(e)));
  await paceFrames(page);
  const views = JSON.parse(readFileSync(viewsFile)).filter((v) => !only || only.split(',').includes(v.name));
  const t0 = Date.now();
  await page.goto(`http://localhost:${PORT}/?ride&x=${views[0].at[0]}&z=${views[0].at[2]}&t=${views[0].t}&quality=${quality}${process.env.EXTRA ?? ''}`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 420000 });
  await page.addStyleTag({ content: 'body > *:not(:has(canvas)):not(canvas) { visibility: hidden !important }' }); await quiet(page);
  await page.waitForFunction(() => !window.__game.ctx.materials || window.__game.ctx.timings.materials || window.__game.ctx.stats.later?.failed, null, { timeout: 90000 }).catch(() => console.log('no materials'));

  await page.waitForFunction(() => window.__game.ctx.trees && window.__game.ctx.streetDetails?.done, null, { timeout: 200000 }); await page.waitForFunction(() => window.__game.ctx.shops, null, { timeout: 280000 });
  for (const v of views) {
    await page.evaluate(async (v) => {
      const { ctx } = window.__game, p = ctx.player;
      p.spawn(v.at[0], v.at[2], Math.atan2(v.to[0] - v.at[0], v.to[2] - v.at[2])); ctx.mode = v.at[1] > 20 ? 'shot' : 'ride'; ctx.sky.setTime(v.t); p.autopilot = { throttle: 0, steer: 0 };
      window.__view = v;
      if (!window.__hooked) {
        window.__hooked = true;
        ctx.onUpdate(() => { const { at, to, fov } = window.__view, g = ctx.heightAt(at[0], at[2]); p.model.visible = false;
          ctx.camera.position.set(at[0], g + at[1], at[2]); ctx.camera.lookAt(to[0], g + to[1], to[2]); if (fov) ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix(); });
      }
      await new Promise((r) => { let n = 0; ctx.onUpdate(() => { if (++n === 60) r(); }); });
    }, v);
    await page.waitForFunction(() => { const c = window.__game.ctx.camera.position; let near = false; window.__game.ctx.scene.traverse((m) => { if (m.isMesh && m.material?.name === 'shopfronts' && m.visible && m.geometry.boundingSphere?.distanceToPoint(c) < 5) near = true; }); return near; }, null, { timeout: 1500 }).catch(() => console.log('no shop near', v.name));
    await drawing(page, true);
    await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 4) r(); }); }));
    await page.evaluate(() => window.__holdFrames(true));
    console.log(v.name, await page.evaluate(() => { const { renderer, scene, camera } = window.__game.ctx, gl = renderer.getContext(), px = new Uint8Array(4), t = []; const r = window.__render ?? renderer.render; for (let i = 0; i < 15; i++) { const a = performance.now(); r.call(renderer, scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); } return t.slice(3).sort((a, b) => a - b).map(Math.round).join(' '); }));
    await page.screenshot({ path: `${prefix}-${v.name}.png`, type: 'png', timeout: 120000 });
    await page.evaluate(() => window.__holdFrames(false));
    await page.addStyleTag({ content: 'body > *:not(:has(canvas)):not(canvas) { visibility: hidden !important }' }); await quiet(page);
  }
} finally { await b.close(); server.kill(); }
