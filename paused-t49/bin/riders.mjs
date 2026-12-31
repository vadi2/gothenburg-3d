// node riders.mjs outPrefix x z [t] : rides (standing) at x,z, reports cyclists, pictures of the nearest ones from the side/front/behind
import { createRequire } from 'node:module';
import { spawn, execSync } from 'node:child_process';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const { paceFrames, screenshot, startUndrawn, drawOnce, hurry } = await import('/home/user/gothenburg-3d/tests/lib/frames.mjs');
const [,, prefix, x, z, t = '14'] = process.argv, port = 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'pipe', cwd: process.env.ROOT || process.cwd() });
await new Promise((r) => server.stdout.on('data', (d) => String(d).includes(String(port)) && r()));
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', (e) => console.error('PAGE', String(e)));
page.on('console', (m) => m.type() === 'error' && console.error('CON', m.text().slice(0, 1500)));
await paceFrames(page); await startUndrawn(page);
await page.goto(`http://localhost:${port}/?ride&x=${x}&z=${z}&t=${t}${process.env.Q ? '&quality=' + process.env.Q : ''}`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180000 });
await page.evaluate(() => {
  const { ctx } = window.__game, up = ctx._update.bind(ctx);
  ctx._update = (dt) => { up(window.__still ? 0 : dt); const v = window.__view; if (v?.eye) { ctx.camera.position.set(...v.eye); ctx.camera.lookAt(...v.at); ctx.camera.updateMatrixWorld(); } };
});
await hurry(page, true);
await page.waitForTimeout(+(process.env.SETTLE || 30000));
const say = () => page.evaluate(() => { const g = window.__game, { ctx } = g, l = ctx.cyclists.list; return { errors: g.errors, wanted: ctx.stats.cyclistsWanted, out: ctx.stats.cyclists, n: l.length, edges: ctx.cyclists.network?.edges.length, v: l.slice(0, 12).map((r) => [r.x, r.z, r.v, r.shift, r.roll, r.height].map((q) => +(q ?? -99).toFixed(2)).join(' ')) }; });
console.log(JSON.stringify(await say(), null, 1));
const n = +(process.env.N || 3);
for (let i = 0; i < n; i++) {
  for (const [name, side, front, up] of [['side', 4.6, 0.6, 1.3], ['front', 1.2, 3.6, 1.6], ['back', -1.5, -4, 1.9]]) {
    const ok = await page.evaluate(([i, side, front, up]) => {
      const { ctx } = window.__game, p = ctx.player.position;
      if (side === 4.6) { window.__still = false; window.__who = ctx.cyclists.list.filter((r) => r.shown > 0.9).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[i * 2]; window.__still = true; }
      const r = window.__who; if (!r) return null;
      if (i % 2) { r.stand = 1; r.crank = 2; r.roll = 0.07; }
      const s = Math.sin(r.h), c = Math.cos(r.h), k = 0.8;
      p.set(r.x - s * 7 + c * 5, r.height, r.z - c * 7 - s * 5); ctx.player.heading = r.h;
      window.__view = { eye: [r.x + (c * side + s * front) * k, r.height + up, r.z + (-s * side + c * front) * k], at: [r.x, r.height + 0.85, r.z] };
      return [r.x, r.z, r.v, r.stand, r.has].map((q) => +q.toFixed(2)).join(' ');
    }, [i, side, front, up]);
    if (!ok) break;
    await page.waitForTimeout(1500); await drawOnce(page); await drawOnce(page);
    await screenshot(page, { path: `${prefix}${i}-${name}.png` }); console.log(i, name, ok);
  }
}
await browser.close(); server.kill(); process.exit(0);
