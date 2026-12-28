// The clock is the sun itself: it stands where the sun is in the picture. A click stops it and lets it run again, dragging it changes the time.
// When the sun is behind you or down, the clock waits at the top right. From the air there is no sky to see: the top edge is the light of the whole day.
// The word Weather in the menu, or key T, opens the rest: the time as a slider, rain (and fog and snow, where the renderer can show them).
import { t } from '../core/i18n.js';
import { clearWay, onScreen } from '../ui/sight.js';
import { formatTime, sunAt } from './sky-model.js';
import './sky-controls.css';

const FAR = 900;             // m: how far away the sun is, for its place on the screen
const SIGHT = 400;           // m: houses further away hide nothing of the sky
const HOME = [128, 46];      // px from the right and from the top: where the clock waits
const PER_HOUR = 70;         // px, for a clock that is dragged at home
const EDGE = 26;             // px, the height of the day along the top
const WEATHERS = [['clear', 'Clear'], ['rain', 'Rain'], ['fog', 'Fog'], ['snow', 'Snow']];

export function addControls(ctx, onOpen) {
  const { sky } = ctx;
  const ui = Object.assign(document.createElement('div'), { id: 'sky-ui', className: 'closed' });
  const names = { Clear: t('Clear'), Rain: t('Rain'), Fog: t('Fog'), Snow: t('Snow') }, any = !!ctx.renderer.weathers;
  ui.innerHTML = `<button type="button" class="sun"><i></i><b></b></button>
    <div class="more"><button type="button" class="run"></button><input type="range" min="0" max="23.75" step="0.25" aria-label="${t('Time of day')}">
    ${any ? `<select aria-label="${t('Weather')}">${WEATHERS.map(([kind, name]) => `<option value="${kind}">${names[name]}</option>`).join('')}</select>` : `<label><input type="checkbox"> ${names.Rain}</label>`}</div>`;
  const [button, more] = ui.children, clock = button.lastElementChild, [run, range, last] = more.children;
  const check = any ? null : last.firstElementChild, choice = any ? last : null;
  const opener = Object.assign(document.createElement('button'), { type: 'button', id: 'weather-open', textContent: t('Weather'), title: t('Time and weather (T)') });
  const menu = document.getElementById('hud-menu');
  opener.setAttribute('aria-expanded', 'false');
  opener.addEventListener('click', () => { toggle(); opener.blur(); }); // blur so Space/Enter stay game keys
  menu.append(opener);
  const day = Object.assign(document.createElement('div'), { id: 'day-edge' });
  day.setAttribute('aria-hidden', 'true'); // the slider says the same
  document.body.append(day, ui);

  const toggle = () => {
    const open = !ui.classList.toggle('closed');
    opener.setAttribute('aria-expanded', String(open));
    if (open) onOpen();
  };
  const stopOrGo = () => sky.run(!sky.running);
  run.addEventListener('click', stopOrGo);
  // The clock waits while it is held, and goes on from there.
  let held = null;
  const hold = () => { held ??= sky.running; sky.run(false); };
  const letGo = () => { if (held !== null) sky.run(held); held = null; };
  const turnTo = (h) => { const on = sky.running; sky.setTime(h); if (on) sky.run(true); };
  range.addEventListener('pointerdown', hold);
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, letGo);
  range.addEventListener('input', () => turnTo(range.valueAsNumber));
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

  // ---------- Dragging the sun
  let grab = null, dragged = false; // { x, y, t0, dx, dy, along, moved }
  button.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    button.setPointerCapture(e.pointerId);
    grab = { x: e.clientX, y: e.clientY, dx: at.x - e.clientX, dy: at.y - e.clientY, t0: sky.time, along: at.inSky, moved: false };
  });
  button.addEventListener('pointermove', (e) => {
    if (!grab) return;
    if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5) return;
    if (!grab.moved) { grab.moved = true; hold(); }
    const x = e.clientX + grab.dx, y = e.clientY + grab.dy;
    if (ctx.mode === 'fly') turnTo(Math.max(0, Math.min(23.99, x / innerWidth * 24)));
    else if (grab.along) turnTo(nearestHour(x, y));
    else turnTo(grab.t0 + (e.clientX - grab.x) / PER_HOUR);
  });
  button.addEventListener('pointerup', () => { dragged = !!grab?.moved; grab = null; });
  button.addEventListener('pointercancel', () => { grab = null; }); // no click follows
  button.addEventListener('click', (e) => { if (!dragged || !e.detail) stopOrGo(); }); // the end of a drag is no click
  day.addEventListener('pointerdown', (e) => turnTo(e.clientX / innerWidth * 24));

  // ---------- Where it stands
  const spot = {};
  day.style.background = `linear-gradient(90deg, ${Array.from({ length: 49 }, (_, i) => `${light(sunAt(i / 2).elevation)} ${(i / 48 * 100).toFixed(1)}%`).join(', ')})`;
  day.innerHTML = [3, 6, 9, 12, 15, 18, 21].map((t) => `<span class="${sunAt(t).elevation > 3 ? 'light' : ''}" style="left: ${t / 24 * 100}%">${t}</span>`).join('');

  const place = (dir, out) => { const c = ctx.camera.position; return onScreen(ctx.camera, c.x + dir.x * FAR, c.y + dir.y * FAR, c.z + dir.z * FAR, out); };
  /** The hour whose place in the sky is nearest to a point of the screen, not far from the hour it is. */
  function nearestHour(x, y) {
    let best = sky.time, least = Infinity;
    for (let t = sky.time - 2; t <= sky.time + 2; t += 1 / 30) {
      const s = sunAt(t);
      if (s.y < -0.01) continue;
      const { x: px, y: py } = place(s, spot), far = Math.hypot(px - x, py - y);
      if (far < least) { least = far; best = t; }
    }
    return best;
  }

  const at = { x: innerWidth - HOME[0], y: HOME[1], inSky: false };
  let seen = true, wait = 0, words = { top: Infinity }; // where the menu is
  /** Called in every frame. */
  function follow(dt) {
    if (ctx.loading.active) return; // the picture stands still while a jump is prepared
    const { camera, mode } = ctx, flying = mode === 'fly', width = innerWidth;
    camera.updateMatrixWorld();
    if (day.hidden === flying) day.hidden = !flying;
    let x = width - HOME[0], y = HOME[1], inSky = false;
    if (flying) { x = Math.max(20, Math.min(width - 20, sky.time / 24 * width)); y = EDGE; }
    else {
      const look = (wait -= dt) <= 0;
      if (look) { wait = 0.25; words = menu.getBoundingClientRect(); }
      if (words.top < 60 && words.right > x - 26) y = words.bottom + (width < 380 && touch.contains('touch') ? 69 : 30); // below the words, not on them, and in the narrowest windows not on the changes of today
      if (sky.sunDir.y > 0 && !dull()) {
        const s = place(sky.sunDir, spot);
        // Below the edge of the screen, above the street, clear of the thumbs and of the menu.
        if (s.on && s.x > 30 && s.x < width - 30 && s.y > 30 && s.y < innerHeight * 0.72 && !underThumb(s, width) && !onMenu(s, width)) { ({ x, y } = s); inSky = true; }
      }
      if (look) seen = !inSky || clearWay(ctx, camera.position, sky.sunDir, SIGHT);
    }
    // From its corner into the sky and back in a moment, not in a jump; there it stays with the sky.
    if (inSky !== at.inSky || flying !== at.flying) { at.from = [at.x, at.y]; at.go = 0; at.inSky = inSky; at.flying = flying; }
    at.go = Math.min(1, at.go + dt * 3);
    const k = at.go * at.go * (3 - 2 * at.go), [fx, fy] = at.from;
    at.x = fx + (x - fx) * k; at.y = fy + (y - fy) * k;
    button.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
    if (!ui.classList.contains('closed')) more.style.top = `${at.y > 40 && at.y < 190 ? at.y + 38 : 84}px`; // not over the sun
    ui.classList.toggle('left', at.x > width - 120); // no room for the time on its right
    ui.classList.toggle('behind', inSky && !seen);
  }
  const touch = document.documentElement.classList;
  /** No sun to see: a grey sky. */
  const dull = () => !!(sky.rain || sky.fog || sky.snow);
  const kindNow = () => (sky.snow || sky.snowLies ? 'snow' : sky.fog ? 'fog' : sky.rain ? 'rain' : 'clear');
  /** Where the stick and the buttons are on a phone (src/features/touch-controls.js), with room for the time beside the sun. */
  const underThumb = ({ x, y }, width) => touch.contains('touch') && y > innerHeight - 350 && (x < 200 || x > width - 260);
  /** The menu stands at the top left in narrow windows and on phones, there with the changes of today below it. */
  const onMenu = ({ x, y }, width) => words.top < 60 && y < words.bottom + (touch.contains('touch') ? 69 : 32) && (x < Math.max(330, words.right + 26) || width <= 600);
  ctx.onUpdate(follow);

  let shown = '';
  sky.onChange(() => {
    const now = formatTime(sky.time) + sky.running + kindNow() + (sky.night > 0.5);
    if (now === shown) return; // it is called in every frame
    shown = now;
    clock.textContent = formatTime(sky.time);
    ui.classList.toggle('night', sky.night > 0.5);
    ui.classList.toggle('rain', dull());
    const e = sunAt(sky.time).elevation;
    document.documentElement.style.setProperty('--sky-ink', sky.night > 0.5 ? '#cfe0ff' : e < 17 && !dull() ? '#fff0c9' : '#fff');
    const goes = held ?? sky.running;
    ui.classList.toggle('stopped', !goes);
    button.title = goes ? t('Click to stop the clock, drag to change the time') : t('Click to let the clock run, drag to change the time');
    run.textContent = goes ? '❚❚' : '▶';
    run.title = goes ? t('Stop the clock') : t('Let the clock run');
    run.setAttribute('aria-label', run.title);
    if (held === null && document.activeElement !== range) range.value = sky.time;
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
