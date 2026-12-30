// node shoot.mjs repo out names... ; views: name:[x,z,dist,yawDeg,pitchDeg]
import { spawn, execSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [repo, out, ...names] = process.argv.slice(2);
const { paceFrames, screenshot, drawing } = await import(repo + '/tests/lib/frames.mjs');
mkdirSync(out, { recursive: true });
const V = JSON.parse(readFileSync(new URL('./views.json', import.meta.url)));
const PORT = +(process.env.PORT0 ?? 7000 + Math.floor(Math.random() * 1000));
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe', cwd: repo });
await new Promise((r) => server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r()));
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 675 } });
  page.on('pageerror', (e) => console.log('ERR', String(e)));
  page.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text()));
  await paceFrames(page);
  const q = process.env.Q ?? '';
  await page.goto(`http://localhost:${PORT}/?t=${process.env.T ?? 19.25}&ride&x=0&z=0${q}`);
  await page.waitForFunction(() => window.__game?.ready, null, { timeout: 520000 });
  await page.addStyleTag({ content: '#hud, #hud ~ *, body > *:not(canvas) { display: none !important }' });
  console.log(await page.evaluate(() => JSON.stringify(window.__game.ctx.timings.ready)));
  await drawing(page, false); await page.waitForFunction(() => window.__game.ctx.trees?.list?.length, null, { timeout: 200000 }); await page.waitForTimeout(8000); console.log(await page.evaluate(() => [window.__game.ctx.stats.guardRailMetres, window.__game.ctx.stats.treesMs, JSON.stringify(window.__game.ctx.furniture.lamps.items.reduce((c, l) => { c[l.kind] = (c[l.kind] || 0) + 1; return c; }, {}))].join(" plants, ms ")));
  for (const [name, v] of Object.entries(V)) {
    if (names.length && !names.some((n) => name.includes(n))) continue;
    await page.evaluate(([x, z, dist, yaw, pitch]) => {
      const { ctx, player } = window.__game, f = ctx.fly;
      if (ctx.mode === 'ride') { ctx.mode = 'fly'; player.model.visible = false; }
      f.still = true; f.target.set(x, ctx.heightAt(x, z) , z); f.dist = dist; f.yaw = yaw * Math.PI / 180; f.pitch = pitch * Math.PI / 180;
    }, v);
    await drawing(page, false); await page.waitForTimeout(+(process.env.WAIT ?? 2500)); await drawing(page, true);
    await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 3) r(); }); }));
    console.log(name, await page.evaluate(() => { const r = window.__game.ctx.renderer.info.render; return r.calls + ' calls ' + Math.round(r.triangles / 1000) + 'k triangles'; }));
    await screenshot(page, { path: `${out}/${name}.png` });
  }
} catch (e) { console.log(e); }
await browser.close(); server.kill(); process.exit(0);
