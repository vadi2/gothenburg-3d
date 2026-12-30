// The clock: a small sun, at night a moon, at the top right. A click stops it and lets it run again, dragging it changes the time.
// From the air it stands on the top edge, which is the light of the whole day.
// With the keyboard: Enter for a click, the arrow keys for a quarter of an hour. The word Weather in the menu, or key T, opens the weather: rain (and fog and snow, where the renderer can show them).
import { t } from '../core/i18n.js';
import { formatTime, sunAt } from './sky-model.js';
import './sky-controls.css';

const HOME = [128, 46];      // px from the right and from the top: where the clock stands
const PHONE = [98, 26];      // the same on a phone, whose clock is smaller: at the end of the first line of the menu
const PER_HOUR = 70;         // px, for a clock that is dragged there
const EDGE = 26;             // px, the height of the day along the top
const TIP = 4;               // s that the clock says it can be dragged, once pressed
const DRAGGED = 'gothenburg3d.clock-dragged';
const WEATHERS = [['clear', 'Clear'], ['rain', 'Rain'], ['fog', 'Fog'], ['snow', 'Snow']];

export function addControls(ctx, onOpen) {
  const { sky } = ctx;
  const ui = Object.assign(document.createElement('div'), { id: 'sky-ui', className: 'closed' });
  const names = { Clear: t('Clear'), Rain: t('Rain'), Fog: t('Fog'), Snow: t('Snow') }, any = !!ctx.renderer.weathers;
  ui.innerHTML = `<button type="button" class="sun"><i></i><b></b><span class="tip" hidden>${t('Drag to change the time')}</span></button>
    <div class="more">${any ? `<select aria-label="${t('Weather')}">${WEATHERS.map(([kind, name]) => `<option value="${kind}">${names[name]}</option>`).join('')}</select>` : `<label><input type="checkbox"> ${names.Rain}</label>`}</div>`;
  const [button, more] = ui.children, [, clock, tip] = button.children;
  const check = any ? null : more.querySelector('input'), choice = any ? more.firstElementChild : null;
  const opener = Object.assign(document.createElement('button'), { type: 'button', id: 'weather-open', textContent: t('Weather'), title: t('Weather (T)') });
  const menu = document.getElementById('hud-menu');
  opener.setAttribute('aria-expanded', 'false');
  opener.addEventListener('click', () => { toggle(); opener.blur(); }); // blur so Space/Enter stay game keys
  menu.append(opener);
  const day = Object.assign(document.createElement('div'), { id: 'day-edge' });
  day.setAttribute('aria-hidden', 'true'); // the clock says the same
  document.body.append(day, ui);

  const toggle = () => {
    const open = !ui.classList.toggle('closed');
    opener.setAttribute('aria-expanded', String(open));
    if (open) onOpen();
  };
  const stopOrGo = () => sky.run(!sky.running);
  // The clock waits while it is held, and goes on from there.
  let held = null;
  const hold = () => { held ??= sky.running; sky.run(false); };
  const letGo = () => { if (held !== null) sky.run(held); held = null; };
  const turnTo = (h) => { const on = sky.running; sky.setTime(h); if (on) sky.run(true); };
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, letGo);
  check?.addEventListener('change', () => sky.setRain(check.checked));
  // Chosen with the mouse, the arrows steer the bike again; with the arrows themselves, one goes on choosing.
  let byMouse = false;
  choice?.addEventListener('pointerdown', () => { byMouse = true; });
  choice?.addEventListener('keydown', () => { byMouse = false; });
  choice?.addEventListener('change', () => { sky.setWeather(choice.value); if (byMouse) choice.blur(); });
  // Keys pressed inside the panel must not steer the bike...
  ui.addEventListener('keydown', (e) => e.stopPropagation());
  // ...and after a mouse/touch interaction the keyboard goes straight back to it.
  ui.addEventListener('pointerup', () => setTimeout(() => { if (document.activeElement !== choice || !choice) document.activeElement?.blur(); }, 0)); // (the list of the choice would close)
  addEventListener('keydown', (e) => { if (e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey) toggle(); });

  // ---------- The clock itself
  button.addEventListener('keydown', (e) => {
    const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.code];
    if (way) { e.preventDefault(); turnTo(sky.time + way / 4); }
  });
  let grab = null, dragged = false; // { x, y, t0, dx, moved }
  // Down in the street nothing shows that the clock can be dragged: it says so when it is pressed, until the visitor has done it once. While flying it stands on the light of the day.
  let known = false, tipFor = 0; // s that it still shows
  try { known = !!localStorage.getItem(DRAGGED); } catch { /* then it says so on every visit */ }
  const tell = (seconds) => { tipFor = seconds; tip.hidden = !(seconds > 0); };
  const learnt = () => { tell(0); if (known) return; known = true; try { localStorage.setItem(DRAGGED, 'yes'); } catch { /* for this visit */ } };
  button.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    button.setPointerCapture(e.pointerId);
    grab = { x: e.clientX, y: e.clientY, dx: at.x - e.clientX, t0: sky.time, moved: false };
    if (!known && ctx.mode !== 'fly' && ui.classList.contains('closed')) tell(TIP); // the open weather lies where it would stand
  });
  button.addEventListener('pointermove', (e) => {
    if (!grab) return;
    if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5) return;
    if (!grab.moved) { grab.moved = true; hold(); learnt(); }
    if (ctx.mode === 'fly') turnTo(Math.max(0, Math.min(23.99, (e.clientX + grab.dx) / innerWidth * 24)));
    else turnTo(grab.t0 + (e.clientX - grab.x) / PER_HOUR);
  });
  button.addEventListener('pointerup', () => { dragged = !!grab?.moved; grab = null; });
  button.addEventListener('pointercancel', () => { grab = null; }); // no click follows
  button.addEventListener('click', (e) => { if (!dragged || !e.detail) stopOrGo(); }); // the end of a drag is no click
  day.addEventListener('pointerdown', (e) => turnTo(e.clientX / innerWidth * 24));

  // ---------- Where it stands
  day.style.background = `linear-gradient(90deg, ${Array.from({ length: 49 }, (_, i) => `${light(sunAt(i / 2).elevation)} ${(i / 48 * 100).toFixed(1)}%`).join(', ')})`;
  day.innerHTML = [3, 6, 9, 12, 15, 18, 21].map((t) => `<span class="${sunAt(t).elevation > 3 ? 'light' : ''}" style="left: ${t / 24 * 100}%">${t}</span>`).join('');

  const at = { x: innerWidth - HOME[0], y: HOME[1] };
  let wait = 0, words = { top: Infinity }; // where the menu is
  /** Called in every frame. */
  function follow(dt) {
    if (ctx.loading.active) return; // the picture stands still while a jump is prepared
    const flying = ctx.mode === 'fly', width = innerWidth, touch = document.documentElement.classList.contains('touch');
    const right = touch && width <= 600 ? PHONE[0] : HOME[0]; // as in sky-controls.css
    if (day.hidden === flying) day.hidden = !flying;
    if (tipFor > 0) tell(flying || !ui.classList.contains('closed') ? 0 : tipFor - dt);
    let x = width - right, y = touch ? PHONE[1] : HOME[1];
    if (flying) { x = Math.max(20, Math.min(width - 20, sky.time / 24 * width)); y = EDGE; }
    else {
      if ((wait -= dt) <= 0) { wait = 0.25; words = menu.getBoundingClientRect(); }
      if (words.top < 60 && words.right > x - 26 && !touch) y = words.bottom + 30; // below the words, not on them; on a phone they leave it room (style.css)
    }
    // From one place to the other in a moment, not in a jump.
    if (flying !== at.flying) { at.from = [at.x, at.y]; at.go = 0; at.flying = flying; }
    at.go = Math.min(1, at.go + dt * 3);
    const k = at.go * at.go * (3 - 2 * at.go), [fx, fy] = at.from;
    at.x = fx + (x - fx) * k; at.y = fy + (y - fy) * k;
    button.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
    if (!ui.classList.contains('closed')) more.style.top = `${at.y > 40 && at.y < 190 ? at.y + 38 : words.top < 60 ? Math.max(84, words.bottom + 6) : 84}px`; // not over the clock, nor the words
    ui.classList.toggle('left', at.x > width - right + 8); // no room for the time on its right
  }
  /** No sun to see: a grey sky. */
  const dull = () => !!(sky.rain || sky.fog || sky.snow);
  const kindNow = () => (sky.snow || sky.snowLies ? 'snow' : sky.fog ? 'fog' : sky.rain ? 'rain' : 'clear');
  ctx.onUpdate(follow);

  let shown = '';
  sky.onChange(() => {
    const now = formatTime(sky.time) + sky.running + kindNow() + (sky.night > 0.5);
    if (now === shown) return; // it is called in every frame
    shown = now;
    clock.textContent = formatTime(sky.time);
    button.setAttribute('aria-label', `${t('Time of day')} ${formatTime(sky.time)}`);
    ui.classList.toggle('night', sky.night > 0.5);
    ui.classList.toggle('rain', dull());
    const e = sunAt(sky.time).elevation;
    document.documentElement.style.setProperty('--sky-ink', sky.night > 0.5 ? '#cfe0ff' : e < 17 && !dull() ? '#fff0c9' : '#fff');
    const goes = held ?? sky.running;
    ui.classList.toggle('stopped', !goes);
    button.title = goes ? t('Click to stop the clock, drag it or press the arrow keys to change the time') : t('Click to let the clock run, drag it or press the arrow keys to change the time');
    if (check) check.checked = !!sky.rain; else choice.value = kindNow();
  });
}

/** Colour of the light when the sun is that many degrees up. */
function light(e) {
  const rows = [[-16, 20, 30, 56], [-8, 52, 56, 104], [-3, 150, 104, 128], [1, 244, 170, 104], [8, 226, 204, 178], [18, 150, 190, 218], [40, 104, 162, 212]];
  let i = 0;
  while (i < rows.length - 2 && e > rows[i + 1][0]) i++;
  const [a, b] = [rows[i], rows[i + 1]], t = Math.max(0, Math.min(1, (e - a[0]) / (b[0] - a[0])));
  return `rgb(${[1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * t)).join(' ')})`;
}
