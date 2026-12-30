// Keeps software rendering under control in tests. A frame of the city can take a second or more without a graphics
// card, and the game loop queues frames without waiting for them. The queue then grows until page.screenshot or a
// test's own time limit gives up (seen in CI), above all when other tests run at the same time.

/** Call before page.goto: waits for the GPU after every frame, so that no queue builds up. */
export const paceFrames = (page) => page.addInitScript(() => {
  let gl = null, held = null;
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const c = getContext.call(this, type, ...rest);
    if (type === 'webgl2' && c) gl ??= c;
    return c;
  };
  const px = new Uint8Array(4);
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (fn) => {
    if (held) { held.push(fn); return 0; }
    return raf((t) => {
      fn(t);
      if (window.__undrawn && !window.__drew) return; // nothing to wait for: 30 s less for the whole city
      window.__drew = false;
      gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    });
  };
  window.__holdFrames = (on) => {
    if (on) { held ??= []; return; }
    const q = held ?? [];
    held = null;
    q.forEach((fn) => window.requestAnimationFrame(fn));
  };
});

/** Plays these seconds of the game at once: its own loop, 20 frames a second, on a clock put forward to the next one each time. That takes as
 *  long as the frames need, not as long as the seconds last. Timers, CSS and the time that events say go by the real clock all the same. */
export const play = (page, seconds) => page.evaluate(async (s) => {
  if (!window.__ahead) {
    const now = performance.now.bind(performance);
    window.__ahead = { ms: 0 };
    performance.now = () => now() + window.__ahead.ms;
  }
  const real = window.requestAnimationFrame, held = [], { port1, port2 } = new MessageChannel();
  const pause = () => new Promise((r) => { port1.onmessage = r; port2.postMessage(0); }); // for whatever a frame has set off
  window.requestAnimationFrame = (fn) => { held.push(fn); return 0; };
  try {
    while (!held.length) await new Promise((r) => { real.call(window, r); }); // the frame that was asked for before still comes by itself, and asks for the next one here
    let last = performance.now();
    for (let left = s * 1000 - 0.001; left > 0;) {
      await pause();
      window.__ahead.ms += Math.max(0, 50 - (performance.now() - last));
      const now = performance.now();
      left -= Math.min(now - last, 100); // what a slow frame takes counts too, up to the longest step that main.js makes
      last = now;
      for (const fn of held.splice(0)) fn(now);
    }
  } finally {
    window.requestAnimationFrame = real;
    held.forEach((fn) => real.call(window, fn));
    port1.close();
  }
}, seconds);

/** page.screenshot of a page with paceFrames, with no new frames meanwhile. */
export async function screenshot(page, options) {
  await page.evaluate(() => window.__holdFrames(true));
  await page.screenshot(options);
  await page.evaluate(() => window.__holdFrames(false));
}

const draw = (on) => {
  const { renderer, camera } = window.__game.ctx;
  const render = window.__render ??= renderer.render;
  window.__undrawn = !on;
  renderer.render = on ? render : function (scene, cam) {
    if (cam === camera || !this.getRenderTarget()) return;
    window.__drew = true; // in Cinematic that is a dozen in every frame
    render.call(this, scene, cam);
  };
};

/** Once the game is there: switch drawing off, for checks that need no picture, or on again. The rest of the game
 *  loop (physics, input, features) keeps running, and so do the small pictures that features draw for themselves:
 *  without its look at the ground, grass grows on the paving. */
export const drawing = (page, on) => page.evaluate(draw, on);

/** Call before page.goto: no drawing until drawing(page, true), not even the first frame, which takes longest. */
export const startUndrawn = (page) => page.addInitScript(`{
  let game;
  Object.defineProperty(window, '__game', { configurable: true, get: () => game, set(g) { game = g; (${draw})(false); } });
}`);

/** With drawing off: draws one frame, which then stays on the screen, for a screenshot. Every frame more can take half a
 *  minute on a busy machine. Returns what was drawn: { drawCalls, triangles }. */
export const drawOnce = (page) => page.evaluate(() => new Promise((done) => {
  const { renderer } = window.__game.ctx, off = renderer.render, undrawn = window.__undrawn;
  renderer.render = window.__render;
  window.__undrawn = false;
  requestAnimationFrame(() => { // asked after the game loop, so it runs after it
    renderer.render = off;
    window.__undrawn = undrawn;
    done({ drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles });
  });
}));

/** For tests that step the game themselves and need the finished city: trees, kerbs and the like are built in a few
 *  milliseconds per frame (src/core/spare-time.js), which takes hundreds of frames, and far more on a busy machine. While this
 *  is on, performance.now() runs at a twentieth of its speed, so the game gets twenty times as much done in a frame.
 *  Measure a time limit with Date.now(). */
export const hurry = (page, on) => page.evaluate((fast) => {
  const now = window.__now ??= performance.now.bind(performance), from = now();
  performance.now = fast ? () => from + (now() - from) / 20 : now;
}, on);

/** After page.goto: waits until the city is finished. The limit is only for a game that hangs, after it would have
 *  given up itself (MOST in src/core/loading.js, which begins once the features are built) and before run-all.mjs stops the test: how long the city takes depends on the machine and on what runs beside it. It says how far the loading screen was. */
export const gameReady = async (page, options = {}) => {
  try { await page.waitForFunction(() => window.__game?.ready, null, { timeout: 900_000, ...options }); } catch (e) {
    const seen = await Promise.race([page.evaluate(() => `${document.querySelector('#loading-msg')?.textContent}, ${document.querySelector('#loading .bar')?.ariaValueNow}%`).catch(() => 'nothing'), new Promise((r) => { setTimeout(r, 5000, 'no answer'); })]);
    throw new Error(`the city was not finished; the loading screen: ${seen}`, { cause: e });
  }
};
