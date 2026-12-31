// node shots.mjs outDir [quality] name=x,z,yaw[,up[,pitch]] ... : one page, one picture each, 14:00
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
process.chdir('/home/user/gothenburg-3d');
const { paceFrames, screenshot, startUndrawn, drawing, drawOnce, hurry } = await import('/home/user/gothenburg-3d/tests/lib/frames.mjs');
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [out0, ...rest] = process.argv.slice(2); let q = 'standard'; const shots = [];
for (const a of rest) if (a.includes('=')) { const [n, v] = a.split('='); shots.push([n, ...v.split(',').map(Number)]); } else q = a;
const out = '/tmp/claude-0/s/429443551983/scratchpad/' + out0; mkdirSync(out, { recursive: true });
const port = 7100 + Math.floor(Math.random() * 800);
const dist = process.env.DIST || 'dist';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--outDir', dist, '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r) => { server.stdout.on('data', (d) => String(d).includes(String(port)) && r()); server.stderr.pipe(process.stderr); });
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const t0 = Date.now(), say = (s) => console.log(((Date.now() - t0) / 1000).toFixed(1), s);
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 620 } });
  page.on('pageerror', (e) => say('ERROR ' + e)); page.on('console', (m) => m.type() === 'error' && say('console ' + m.text()));
  await startUndrawn(page);
  const [, x0, z0] = shots[0];
  await page.goto(`http://localhost:${port}/?ride&t=14&quality=${q}&x=${x0}&z=${z0}`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 500000 }); say('ready');
  await hurry(page, true); await page.waitForTimeout(+process.env.WAIT || 9000); await hurry(page, false); say('settled'); if (process.env.PROBE) say(JSON.stringify(await page.evaluate(process.env.PROBE)));
  for (const [n, x, z, yaw, up = 2.2, pitch = 0] of shots) {
    await page.evaluate(([x, z]) => window.__game.land(x, z), [x, z]);
    await hurry(page, true); await page.waitForTimeout(1500); await hurry(page, false);
    await page.evaluate(([x, z, yaw, up, pitch]) => {
      const { ctx } = window.__game, c = ctx.camera, a = yaw * Math.PI / 180, p = pitch * Math.PI / 180, y = ctx.heightAt(x, z) + up;
      const set = () => { c.position.set(x, y, z); c.lookAt(x + Math.sin(a) * Math.cos(p) * 50, y + Math.sin(p) * 50, z - Math.cos(a) * Math.cos(p) * 50); c.updateMatrixWorld(); };
      const r = window.__render ??= ctx.renderer.render; 
      window.__cam = set; if (!window.__hooked) { window.__hooked = 1; const f = r; window.__render = function (s, cam) { if (cam === c) window.__cam(); f.call(this, s, cam); }; }
    }, [x, z, yaw, up, pitch]);
    await drawOnce(page); await drawOnce(page);
    await page.addStyleTag({ content: 'body>*:not(canvas):not(:has(canvas)){display:none!important}' }).catch(() => {});
    await page.screenshot({ path: `${out}/${n}.png`, timeout: 90000 }); say(n);
  }
} finally { await browser.close(); server.kill(); }
