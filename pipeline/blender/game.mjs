// Opens the built game in a headless browser, for the export scripts here.
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { hurry, paceFrames, startUndrawn } from '../../tests/lib/frames.mjs';

/** Runs `work(page)` once one stands in the game at `query` (x=..&z=..), in Standard. Then ends the program: 1 if anything failed. */
export async function inGame(query, width, height, work) {
  let pw;
  try { pw = await import('playwright'); } catch { pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
  const port = 7000 + Math.floor(Math.random() * 1000);
  const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
  await new Promise((r, j) => { server.stdout.on('data', (d) => String(d).includes(String(port)) && r()); server.on('exit', (c) => j(new Error(`vite preview exited ${c}`))); });
  const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let failed = 0;
  try {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => console.error(String(e)));
    await paceFrames(page);
    await startUndrawn(page);
    await page.goto(`http://localhost:${port}/?ride&quality=standard&${query}`);
    await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
    await hurry(page, true);
    await work(page);
  } catch (e) { console.error(e); failed = 1; }
  await browser.close();
  server.kill();
  process.exit(failed);
}

/** Waits until the scene has stopped growing. */
export async function settled(page) {
  for (let calm = 0, last = '', i = 0; calm < 4 && i < 150; i++) {
    await page.waitForTimeout(700);
    const now = await page.evaluate(() => { const { scene, stats } = window.__game.ctx; let n = 0; scene.traverse(() => n++); return `${n}/${stats.later?.waiting ?? 0}`; });
    calm = now === last && now.endsWith('/0') ? calm + 1 : 0;
    last = now;
  }
}
