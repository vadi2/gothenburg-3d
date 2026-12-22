// The Standard / Cinematic switch in the time-and-weather panel (key T). What it switches: src/core/quality.js.
import { resume, switchQuality } from '../core/quality.js';

export default {
  name: 'quality-control',
  order: 90,
  init(ctx) {
    const panel = document.getElementById('sky-ui');
    if (panel) {
      const label = document.createElement('label'), box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = ctx.quality === 'cinematic';
      label.title = 'Finer picture. Needs a strong graphics card. Loads the city again.';
      label.append(box, ' Cinematic');
      box.addEventListener('change', () => { box.disabled = true; switchQuality(ctx, box.checked ? 'cinematic' : 'standard'); });
      panel.append(label);
    }
    // Updates start once every feature has been built.
    let first = true;
    ctx.onUpdate(() => { if (first) { first = false; resume(ctx); } });
  },
};
