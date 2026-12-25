// Makes the browser of a test as slow as on a bad day on GitHub, whose machines are shared: there the same test takes up to three and a half times as long from one run to the next, and the
// game has drawn 4 pictures a second. `node tests/run-all.mjs --slow` loads this file into every test before it starts, so a test needs nothing for it. For one test: --slow --only=keyboard.
// What it does, once the game is there: every picture takes 230 ms longer, and one in seven 560. Always the same ones, so a run can be repeated.
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const slow = () => {
  let seed = 1;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ask = window.requestAnimationFrame.bind(window);
  const loop = () => {
    if (window.__game?.ready) { const end = performance.now() + (chance() < 0.15 ? 560 : 230); while (performance.now() < end); }
    ask(loop);
  };
  ask(loop);
};

// The programs that a test starts, such as its server, get this file too, and leave it at that.
if (/[\\/]tests[\\/][^\\/]+\.mjs$/.test(process.argv[1] ?? '')) {
  const { chromium } = createRequire(`${execSync('npm root -g', { env: { ...process.env, NODE_OPTIONS: '' } }).toString().trim()}/`)('playwright');
  const slowed = async (context) => { await context.addInitScript(slow); return context; };
  const { launch, launchPersistentContext } = chromium;
  chromium.launchPersistentContext = async (...a) => slowed(await launchPersistentContext.apply(chromium, a));
  chromium.launch = async (...a) => {
    const browser = await launch.apply(chromium, a), { newContext } = browser;
    browser.newContext = async (...b) => slowed(await newContext.apply(browser, b)); // newPage uses it too
    return browser;
  };
}
