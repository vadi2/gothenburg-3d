// node shot.mjs outPrefix [dist] name:x:z:yaw:pitch:height ... ; ?t=14, standard. camera free
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire('/home/user/gothenburg-3d/'); const { chromium } = require('playwright');
const [prefix, port, ...cams] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
await Promise.all([0,1].map(async (w) => {
  const mine = cams.filter((_, i) => w === 0); if (!mine.length) return;
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  const [, x0, z0] = mine[0].split(':');
  await p.goto(`http://localhost:${port}/?ride&t=14&x=${x0}&z=${z0}`); 
  await p.waitForFunction(() => window.__game?.ready, null, { timeout: 500000 });
  await p.evaluate(() => { const r = window.__game.ctx.renderer, o = r.render.bind(r); window.__o = o; window.__mode = 'off'; r.render = (s, c) => { if (window.__mode === 'off' && !(c.isOrthographicCamera && c.far === 600)) return; if (window.__mode === 'on' && c === window.__game.ctx.camera) window.__set?.(); o(s, c); }; });
  await p.waitForFunction(() => { const c = window.__game.ctx; return c.trees && c.lampHeads && c.shops && c.stats.parked !== undefined && c.stats.streetProps && c.platforms && c.traffic?.network; }, null, { timeout: 150000, polling: 500 }).catch(() => console.log('not all placed'));
  for (const c of mine) {
    const [n, x, z, yaw, pitch, h] = c.split(':').map((v, i) => i ? +v : v);
    await p.evaluate(([x, z]) => window.__game.land(x, z), [x, z]);
    await p.evaluate(() => { window.__mode = 'off'; });
    await p.waitForTimeout(9000);
    await p.evaluate(([x, z, yaw, pitch, h]) => {
      const { ctx } = window.__game, y = ctx.heightAt(x, z) + h, a = yaw * Math.PI / 180, q = pitch * Math.PI / 180, cam = ctx.camera;
      window.__set = () => { cam.position.set(x, y, z); cam.up.set(0, 1, 0); cam.lookAt(x + Math.sin(a) * Math.cos(q) * 100, y + Math.sin(q) * 100, z - Math.cos(a) * Math.cos(q) * 100); cam.updateMatrixWorld(true); };
      window.__mode = 'on';
    }, [x, z, yaw, pitch, h]);
    await p.waitForTimeout(5000);
    await p.screenshot({ path: `${prefix}-${n}.png` });
    console.log(n);
  }
}));
await b.close();
