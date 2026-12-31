// loads of two builds in turns, one page at a time: node lone.mjs <portA> <portB> <rounds>
import { execSync } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [a, b, n] = process.argv.slice(2), got = { [a]: [], [b]: [] };
for (let i = 0; i < n; i++) for (const port of i % 2 ? [b, a] : [a, b]) {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await br.newPage({ viewport: { width: 640, height: 360 } });
  await p.goto(`http://127.0.0.1:${port}/?ride&t=13&x=460&z=737`); await p.waitForFunction(() => window.__game?.ready, null, { timeout: 420000 });
  got[port].push(await p.evaluate(() => Math.round(__game.ctx.timings.ready))); console.log(port, got[port].at(-1)); await br.close();
}
const med = (l) => l.sort((x, y) => x - y)[l.length >> 1]; console.log('median', med(got[a]), med(got[b]), ((med(got[b]) / med(got[a]) - 1) * 100).toFixed(1) + '%');
