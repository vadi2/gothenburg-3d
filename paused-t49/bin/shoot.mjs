// node shoot.mjs outPrefix views.json [t]  views: [{name, x, z, yaw?, eye:[x,y,z]?, at:[x,y,z]?, ride?:true}] ; eye.y/at.y above ground (heightAt) unless abs
import { createRequire } from 'node:module';
import { spawn, execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const { paceFrames, screenshot, startUndrawn, drawOnce, hurry } = await import('/home/user/gothenburg-3d/tests/lib/frames.mjs');
const [,, prefix, file, t = '14'] = process.argv, views = JSON.parse(readFileSync(file));
const port = 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'pipe', cwd: process.env.ROOT || process.cwd() });
await new Promise((r) => server.stdout.on('data', (d) => String(d).includes(String(port)) && r()));
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.error('PAGE', String(e)));
await paceFrames(page); await startUndrawn(page);
await page.goto(`http://localhost:${port}/?ride&x=${views[0].x}&z=${views[0].z}&t=${t}${process.env.Q ? '&quality=' + process.env.Q : ''}`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 400000 });
await page.evaluate(() => {
  const { ctx } = window.__game, up = ctx._update.bind(ctx);
  ctx._update = (dt) => { up(dt); const v = window.__view; if (v?.eye) { ctx.camera.position.set(...v.eye); ctx.camera.lookAt(...v.at); ctx.camera.updateMatrixWorld(); } };
});
await hurry(page, true);
await page.waitForTimeout(+(process.env.SETTLE || 15000));
for (const v of views) {
  await page.evaluate((v) => {
    const g = window.__game, { ctx } = g; window.__view = null;
    if (Math.hypot(g.player.position.x - v.x, g.player.position.z - v.z) > 3) g.land(v.x, v.z);
    const h = ([x, y, z]) => [x, v.abs ? y : ctx.heightAt(x, z, Infinity) + y, z];
    if (v.eye) window.__view = { eye: h(v.eye), at: h(v.at) };
  }, v);
  await page.waitForTimeout(v.wait || 6000);
  const p = await page.evaluate((v) => { const p = window.__game.player; if (v.yaw !== undefined) p.heading = v.yaw; return [p.position.x, p.position.y, p.position.z, p.heading]; }, v);
  await page.waitForTimeout(800);
  await drawOnce(page); await drawOnce(page);
  await page.addStyleTag({ content: '#hud-help{visibility:hidden!important}' });
  await screenshot(page, { path: `${prefix}${v.name}.png` });
  console.log(v.name, p.map((q) => +q.toFixed(1)).join(' '));
}
console.log('errors', JSON.stringify(await page.evaluate(() => window.__game.errors)));
await browser.close(); server.kill(); process.exit(0);
