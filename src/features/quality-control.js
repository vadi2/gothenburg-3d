// The Standard / Cinematic switch in the time-and-weather panel (key T). What it switches: src/core/quality.js.
// Cinematic is drawn at a higher resolution, which never drops by itself. When it stays choppy the player is asked.
import { cinematicPixelRatio, resume, switchQuality } from '../core/quality.js';

const CHOPPY = 25, PATIENCE = 10; // fps; seconds in a row below it before asking
const KEEP = 'gothenburg3d.keepCinematic';
const CSS = `
#slow-ui { position: fixed; left: 50%; top: 25%; transform: translateX(-50%); z-index: 6; box-sizing: border-box; width: max-content;
  max-width: calc(100vw - 32px); padding: 12px 16px; border-radius: 12px; background: var(--hud-bg, #1d2b38e6); color: var(--hud-ink, #f3efe6);
  font-size: 14px; text-align: center; }
#slow-ui p { margin: 0 0 10px; }
#slow-ui button { min-height: 36px; margin: 0 4px; padding: 0 14px; border: 0; border-radius: 9px; background: #ffffff1f; color: inherit;
  font: inherit; cursor: pointer; }
#slow-ui button:first-of-type { background: #f2c14e; color: #1d2b38; }`;

export default {
  name: 'quality-control',
  order: 90,
  init(ctx) {
    const cinematic = ctx.quality === 'cinematic';
    const panel = document.getElementById('sky-ui');
    if (panel) {
      const label = document.createElement('label'), box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = cinematic;
      label.title = 'Finer picture. Needs a strong graphics card. Loads the city again.';
      label.append(box, ' Cinematic');
      box.addEventListener('change', () => { box.disabled = true; switchQuality(ctx, box.checked ? 'cinematic' : 'standard'); });
      panel.append(label);
    }
    if (cinematic) {
      const sharpen = () => ctx.renderer.setPixelRatio(cinematicPixelRatio(innerWidth, innerHeight, devicePixelRatio));
      sharpen();
      addEventListener('resize', sharpen);
    }
    const watch = cinematic && !kept() ? choppy(() => ask(ctx)) : null;
    // Updates start once every feature has been built.
    let first = true;
    ctx.onUpdate(() => {
      if (first) { first = false; resume(ctx); }
      watch?.();
    });
  },
};

function kept() {
  try { return !!localStorage.getItem(KEEP); } catch { return false; }
}

/** Calls fn once, after PATIENCE seconds below CHOPPY frames per second. */
function choppy(fn) {
  let t0 = performance.now(), frames = 0, seconds = 0, done = false;
  const restart = () => { t0 = performance.now(); frames = 0; };
  document.addEventListener('visibilitychange', restart); // nothing is drawn in a background tab
  return () => {
    if (done) return;
    frames++;
    const dt = (performance.now() - t0) / 1000;
    if (dt < 2) return;
    // At most 4 s per measurement: one long gap (the computer slept) is not a slow game, but frames of seconds each are.
    seconds = frames / dt < CHOPPY ? seconds + Math.min(dt, 4) : 0;
    restart();
    if (seconds > PATIENCE) { done = true; fn(); }
  };
}

function ask(ctx) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const ui = Object.assign(document.createElement('div'), { id: 'slow-ui' });
  ui.setAttribute('role', 'status');
  ui.innerHTML = '<p>Cinematic runs slowly on this computer.</p><button type="button">Use Standard</button><button type="button">Keep Cinematic</button>';
  const [standard, keep] = ui.querySelectorAll('button');
  standard.addEventListener('click', () => switchQuality(ctx, 'standard'));
  keep.addEventListener('click', () => {
    ui.remove();
    try { localStorage.setItem(KEEP, '1'); } catch { /* asked again next time */ }
  });
  document.body.append(ui);
}
