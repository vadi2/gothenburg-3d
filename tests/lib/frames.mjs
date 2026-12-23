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
    return raf((t) => { fn(t); gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); });
  };
  window.__holdFrames = (on) => {
    if (on) { held ??= []; return; }
    const q = held ?? [];
    held = null;
    q.forEach((fn) => window.requestAnimationFrame(fn));
  };
});

/** page.screenshot of a page with paceFrames, with no new frames meanwhile. */
export async function screenshot(page, options) {
  await page.evaluate(() => window.__holdFrames(true));
  await page.screenshot(options);
  await page.evaluate(() => window.__holdFrames(false));
}

/** Once the game is ready: switch drawing off, for checks that need no picture, or on again. The rest of the game
 *  loop (physics, input, features) keeps running. */
export const drawing = (page, on) => page.evaluate((draw) => {
  const { renderer } = window.__game.ctx;
  window.__render ??= renderer.render;
  renderer.render = draw ? window.__render : () => {};
}, on);
