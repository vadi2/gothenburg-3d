// Small pill below the sound button, top left: clock, time-of-day slider and rain toggle. Key T opens/closes it.
import { formatTime } from './sky-model.js';

const CSS = `
#sky-ui { position: fixed; left: 12px; top: 50px; z-index: 5; display: flex; align-items: center; gap: 10px; padding: 4px 12px 4px 4px;
  border-radius: 20px; background: #1d2b38b3; color: #f3efe6; font-size: 13px; }
#sky-ui.closed { padding-right: 4px; }
#sky-ui.closed > :not(button) { display: none; }
#sky-ui button { min-height: 32px; padding: 0 12px; border: 0; border-radius: 16px; background: #ffffff1f; color: inherit; font: inherit;
  font-variant-numeric: tabular-nums; cursor: pointer; }
#sky-ui label { display: flex; align-items: center; gap: 5px; cursor: pointer; }
#sky-ui input { accent-color: #f2c14e; }
#sky-ui input[type=range] { width: 150px; }
/* Narrow screens: slider on its own row, clear of the minimap. */
@media (max-width: 600px) {
  #sky-ui:not(.closed) { flex-wrap: wrap; box-sizing: border-box; width: calc(68vw - 40px); max-width: 230px; }
  #sky-ui input[type=range] { order: 1; width: 100%; height: 28px; margin: 0 0 0 8px; }
}`;

export function addControls({ sky }, onOpen) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const ui = Object.assign(document.createElement('div'), { id: 'sky-ui', className: 'closed' });
  ui.innerHTML = `<button type="button" title="Time and weather (T)" aria-expanded="false"></button>
    <input type="range" min="0" max="23.75" step="0.25" aria-label="Time of day">
    <label><input type="checkbox"> Rain</label>`;
  const [button, range, label] = ui.children;
  const check = label.firstElementChild;
  const toggle = () => {
    const open = !ui.classList.toggle('closed');
    button.setAttribute('aria-expanded', String(open));
    if (open) onOpen();
  };

  button.addEventListener('click', toggle);
  range.addEventListener('input', () => sky.setTime(range.valueAsNumber));
  check.addEventListener('change', () => sky.setRain(check.checked));
  // Keys pressed inside the panel must not steer the bike...
  ui.addEventListener('keydown', (e) => e.stopPropagation());
  // ...and after a mouse/touch interaction the keyboard goes straight back to it.
  ui.addEventListener('pointerup', () => setTimeout(() => document.activeElement?.blur(), 0));
  addEventListener('keydown', (e) => { if (e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey) toggle(); });

  sky.onChange(() => {
    button.textContent = `${sky.rain ? '🌧' : sky.night > 0.5 ? '🌙' : '☀️'} ${formatTime(sky.time)}`;
    if (document.activeElement !== range) range.value = sky.time;
    check.checked = !!sky.rain;
  });
  document.body.appendChild(ui);
}
