// The Standard / Cinematic switch: at the top left, and in the time-and-weather panel (key T) for small screens.
// What it switches: src/core/quality.js. Someone with a strong graphics card is told about Cinematic once.
// Cinematic is drawn at a higher resolution, which never drops by itself. When it stays choppy the player is asked.
import { t } from '../core/i18n.js';
import { cinematicPixelRatio, switchQuality } from '../core/quality.js';

const CHOPPY = 25, PATIENCE = 10; // fps; seconds in a row below it before asking
const KEEP = 'gothenburg3d.keepCinematic', TOLD = 'gothenburg3d.toldCinematic';
const ABOUT = t('Finer picture. Needs a strong graphics card. Loads the city again.');
// Firefox names an older card "or similar" instead of the real one, so that name stands for all newer ones.
const STRONG = /\bRTX\b|GTX 980.*similar|\bRX [679]\d{3}\b|\bArc\b.*\b[AB][57]\d0\b|Apple M\d+ (Pro|Max|Ultra)/i;
const CSS = `
#quality-switch { position: fixed; z-index: 5; top: var(--hud-gap, 12px); left: calc(var(--hud-gap, 12px) + 88px); display: flex; height: 34px;
  box-sizing: border-box; padding: 3px; border-radius: 9px; background: var(--hud-bg, #1d2b38e6); }
#quality-switch button { padding: 0 11px; border: 0; border-radius: 7px; background: none; color: var(--hud-ink, #f3efe6);
  font: 600 13px system-ui, sans-serif; cursor: pointer; }
#quality-switch button:hover { background: #ffffff1f; }
#quality-switch button[aria-pressed=true] { background: #f2c14e; color: #1d2b38; cursor: default; }
#quality-switch button:focus-visible { outline: 2px solid var(--hud-accent, #f2c14e); outline-offset: 2px; }
html.touch #quality-switch { display: none; }
@media (max-width: 520px) { #quality-switch { display: none; } }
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
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
    addSwitch(ctx);
    const panel = document.getElementById('sky-ui');
    if (panel) {
      const label = document.createElement('label'), box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = cinematic;
      label.title = ABOUT;
      label.append(box, ` ${t('Cinematic')}`);
      box.addEventListener('change', () => { box.disabled = true; switchQuality(ctx, box.checked ? 'cinematic' : 'standard'); });
      panel.append(label);
    }
    if (cinematic) {
      const sharpen = () => ctx.renderer.setPixelRatio(cinematicPixelRatio(innerWidth, innerHeight, devicePixelRatio));
      sharpen();
      addEventListener('resize', sharpen);
    }
    const watch = cinematic && !stored(KEEP) ? choppy(() => ask(ctx)) : null;
    let first = true;
    ctx.onUpdate(() => {
      if (ctx.loading.active) return; // nothing to measure yet, nor anyone to tell
      if (first) { first = false; if (!cinematic && !stored(TOLD) && strongCard(ctx.renderer)) tell(ctx); }
      watch?.();
    });
  },
};

function stored(key) {
  try { return !!localStorage.getItem(key); } catch { return false; }
}
function store(key) {
  try { localStorage.setItem(key, '1'); } catch { /* asked again next time */ }
}

function addSwitch(ctx) {
  const root = Object.assign(document.createElement('div'), { id: 'quality-switch' });
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', t('Picture quality'));
  for (const [level, name, title] of [['standard', t('Standard'), t('Smooth on any computer. Loads the city again.')], ['cinematic', t('Cinematic'), ABOUT]]) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: name, title });
    b.setAttribute('aria-pressed', String(level === ctx.quality));
    b.addEventListener('click', () => {
      b.blur(); // Space and Enter stay game keys
      if (level !== ctx.quality) switchQuality(ctx, level);
    });
    root.append(b);
  }
  document.body.append(root);
}

function strongCard(renderer) {
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  return STRONG.test(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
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
  card(t('Cinematic runs slowly on this computer.'), [t('Use Standard'), () => switchQuality(ctx, 'standard')], [t('Keep Cinematic'), () => store(KEEP)]);
}

function tell(ctx) {
  card(t('Your graphics card looks strong enough for Cinematic, a finer picture.'),
    [t('Switch to Cinematic'), () => { store(TOLD); switchQuality(ctx, 'cinematic'); }], [t('Not now'), () => store(TOLD)]);
}

/** A question in the middle of the screen. choices: [text, what it does], the suggested one first. */
function card(text, ...choices) {
  const ui = Object.assign(document.createElement('div'), { id: 'slow-ui' });
  ui.setAttribute('role', 'status');
  ui.append(Object.assign(document.createElement('p'), { textContent: text }), ...choices.map(([name, act]) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: name });
    b.addEventListener('click', () => { ui.remove(); act(); });
    return b;
  }));
  document.body.append(ui);
}
