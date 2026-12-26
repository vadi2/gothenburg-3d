// node shoot.mjs <repo> <outPrefix> "<x,z,h,yaw,pitch;...>" [only] ; h metres above ground, yaw 0=north clockwise, pitch down in degrees
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
const [repo, out, views, only = '', q = ''] = process.argv.slice(2);
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
process.chdir(repo);
const PORT = 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r) => server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r()));
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1100, height: 620 } });
page.on('pageerror', (e) => console.log('ERR', String(e)));
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text()));
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
const V = views.split(';').map((v) => v.split(',').map(Number)), t0 = Date.now();
await page.goto(`http://localhost:${PORT}/?ride&t=14&x=${V[0][0]}&z=${V[0][1]}${only ? '&only=' + only : ''}${q ? '&quality=' + q : ''}`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 400000, polling: 200 });
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)) { visibility: hidden !important }' });
console.log('ready', (Date.now() - t0) / 1000);
let k = 0;
for (const [x, z, h, yaw, pitch = 0] of V) {
  const steps = k ? 40 : 140;
  await page.evaluate(async ({ x, z, h, yaw, pitch, steps }) => {
    const { ctx, player } = window.__game, { camera, renderer } = ctx, real = window.__r ??= renderer.render;
    ctx.sky?.setTime?.(14);
    const skip = function (s, c) { if (c !== camera && this.getRenderTarget()) real.call(this, s, c); };
    const set = () => { camera.position.set(x, ctx.heightAt(x, z) + h, z); const a = yaw * Math.PI / 180, p = -pitch * Math.PI / 180; camera.up.set(0, 1, 0); camera.lookAt(x + Math.sin(a) * Math.cos(p) * 10, camera.position.y + Math.sin(p) * 10, z - Math.cos(a) * Math.cos(p) * 10); camera.updateMatrixWorld(); };
    player.position.x = x; player.position.z = z; if (player.model) player.model.visible = false;
    ctx.mode = 'photo';
    renderer.render = skip;
    if (ctx.buildings?.ready) await ctx.buildings.ready;
    for (let i = 0; i < steps; i++) { set(); ctx._update(0.05); await new Promise((r) => setTimeout(r, 2)); }
    set(); renderer.render = real; ctx._update(0.001); set(); 
    renderer.render(ctx.scene, camera);
  }, { x, z, h, yaw, pitch, steps });
  await page.screenshot({ path: `${out}${++k}.png`, timeout: 120000 });
  console.log(k, (Date.now() - t0) / 1000);
}
await browser.close(); server.kill(); process.exit(0);
