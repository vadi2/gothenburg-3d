import { createRequire } from 'node:module';
import { spawn, execSync } from 'node:child_process';
const pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
for (const root of process.argv.slice(2)) {
  const port = 7000 + Math.floor(Math.random() * 1000);
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort'], { stdio: 'pipe', cwd: root });
  await new Promise((r) => server.stdout.on('data', (d) => String(d).includes(String(port)) && r()));
  const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 320, height: 180 } });
  await p.goto(`http://localhost:${port}/?ride&x=667&z=566&t=14`);
  await p.waitForFunction(() => window.__game?.ready, null, { timeout: 240000 });
  console.log(root.split('/').pop(), JSON.stringify(await p.evaluate(() => { const t = window.__game.ctx.timings; return Object.fromEntries(Object.entries(t).filter(([k]) => /ready|road/i.test(k))); })), await p.evaluate(() => JSON.stringify(window.__game.ctx.stats).slice(0, 300)));
  await b.close(); server.kill();
}
