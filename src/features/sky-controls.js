// The clock is the sun itself: it stands where the sun is in the picture, on its way across this sky, with the hours on it. Drag it to change the time.
// When the sun is behind you or down, the clock waits at the top right. From the air there is no sky to see: the top edge is the light of the whole day.
// A click, or key T, opens the rest: stop and start, the time as a slider, rain.
import * as THREE from 'three';
import { t } from '../core/i18n.js';
import { clearWay, onScreen } from '../ui/sight.js';
import { formatTime, sunAt } from './sky-model.js';
import './sky-controls.css';

const FAR = 900;             // m: how far away the way of the sun is drawn
const SIGHT = 400;           // m: houses further away hide nothing of the sky
const STEP = 0.25;           // h between two points of the way
const HOME = [128, 46];      // px from the right and from the top: where the clock waits
const PER_HOUR = 70;         // px, for a clock that is dragged at home
const EDGE = 26;             // px, the height of the day along the top

export function addControls(ctx, onOpen) {
  const { sky } = ctx;
  const ui = Object.assign(document.createElement('div'), { id: 'sky-ui', className: 'closed' });
  ui.innerHTML = `<button type="button" class="sun" title="${t('Drag to change the time, click for the weather (T)')}" aria-expanded="false"><i></i><b></b></button>
    <div class="more"><button type="button" class="run"></button><input type="range" min="0" max="23.75" step="0.25" aria-label="${t('Time of day')}">
    <label><input type="checkbox"> ${t('Rain')}</label></div>`;
  const [button, more] = ui.children, clock = button.lastElementChild, [run, range, label] = more.children;
  const check = label.firstElementChild;
  const way = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  way.id = 'sun-way';
  way.setAttribute('aria-hidden', 'true');
  way.innerHTML = '<path class="shade"/><path/>';
  const day = Object.assign(document.createElement('div'), { id: 'day-edge' });
  day.setAttribute('aria-hidden', 'true'); // the slider says the same
  document.body.append(way, day, ui);

  const toggle = () => {
    const open = !ui.classList.toggle('closed');
    button.setAttribute('aria-expanded', String(open));
    if (open) onOpen();
  };
  run.addEventListener('click', () => sky.run(!sky.running));
  // The clock waits while it is held, and goes on from there.
  let held = null;
  const hold = () => { held ??= sky.running; sky.run(false); };
  const letGo = () => { if (held !== null) sky.run(held); held = null; };
  const turnTo = (h) => { const on = sky.running; sky.setTime(h); if (on) sky.run(true); };
  range.addEventListener('pointerdown', hold);
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, letGo);
  range.addEventListener('input', () => turnTo(range.valueAsNumber));
  check.addEventListener('change', () => sky.setRain(check.checked));
  // Keys pressed inside the panel must not steer the bike...
  ui.addEventListener('keydown', (e) => e.stopPropagation());
  // ...and after a mouse/touch interaction the keyboard goes straight back to it.
  ui.addEventListener('pointerup', () => setTimeout(() => document.activeElement?.blur(), 0));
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
  button.addEventListener('click', (e) => { if (!dragged || !e.detail) toggle(); }); // the end of a drag is no click
  day.addEventListener('pointerdown', (e) => turnTo(e.clientX / innerWidth * 24));

  // ---------- The way of the sun: the same every day, so worked out once
  const hours = [], sun = new THREE.Vector3(), spot = {};
  for (let t = 0; t < 24; t += STEP) {
    const s = sunAt(t);
    if (s.elevation > -1) hours.push({ t, dir: new THREE.Vector3(s.x, s.y, s.z), open: false, x: 0, y: 0, on: false, mark: null });
  }
  for (const h of hours) {
    if (h.t % 1 || h.dir.y < 0.03) continue;
    h.mark = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    h.mark.innerHTML = `<circle r="4"/><text y="-13">${h.t}</text>`;
    way.append(h.mark);
  }
  const paths = [...way.querySelectorAll('path')];
  day.style.background = `linear-gradient(90deg, ${Array.from({ length: 49 }, (_, i) => `${light(sunAt(i / 2).elevation)} ${(i / 48 * 100).toFixed(1)}%`).join(', ')})`;
  day.innerHTML = [3, 6, 9, 12, 15, 18, 21].map((t) => `<span class="${sunAt(t).elevation > 3 ? 'light' : ''}" style="left: ${t / 24 * 100}%">${t}</span>`).join('');

  const place = (dir, out) => { const c = ctx.camera.position; return onScreen(ctx.camera, c.x + dir.x * FAR, c.y + dir.y * FAR, c.z + dir.z * FAR, out); };
  /** The hour whose place in the sky is nearest to a point of the screen, not far from the hour it is. */
  function nearestHour(x, y) {
    let best = sky.time, least = Infinity;
    for (let t = sky.time - 2; t <= sky.time + 2; t += 1 / 30) {
      const s = sunAt(t);
      if (s.y < -0.01) continue;
      const { x: px, y: py } = place(sun.set(s.x, s.y, s.z), spot), far = Math.hypot(px - x, py - y);
      if (far < least) { least = far; best = t; }
    }
    return best;
  }

  const at = { x: innerWidth - HOME[0], y: HOME[1], inSky: false };
  let next = 0, seen = true, wait = 0, drawn = '';
  /** Called in every frame. */
  function follow(dt) {
    if (ctx.loading.active) return; // the picture stands still while a jump is prepared
    const { camera, mode } = ctx, flying = mode === 'fly', width = innerWidth;
    camera.updateMatrixWorld();
    if (day.hidden === flying) day.hidden = !flying;
    way.style.display = flying ? 'none' : '';
    let x = width - HOME[0], y = HOME[1], inSky = false;
    if (flying) { x = Math.max(20, Math.min(width - 20, sky.time / 24 * width)); y = EDGE; }
    else {
      // A few points of the way in each frame: which of them a house hides changes slowly.
      for (let i = 0; i < 3; i++) { const h = hours[next = (next + 1) % hours.length]; h.open = clearWay(ctx, camera.position, h.dir, SIGHT); }
      let d = '', pen = false;
      for (const h of hours) {
        place(h.dir, h);
        const on = h.open && h.dir.y > 0 && h.x > -200 && h.x < width + 200 && h.y > -200 && h.y < innerHeight && facing(h.dir);
        if (on) d += `${pen ? 'L' : 'M'}${h.x.toFixed(1)} ${h.y.toFixed(1)}`;
        pen = on;
        if (h.mark) {
          const shown = on && h.on && Math.abs(h.t - sky.time) > 0.35;
          h.mark.style.display = shown ? '' : 'none';
          if (shown) h.mark.setAttribute('transform', `translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})`);
        }
      }
      if (d !== drawn) { drawn = d; for (const p of paths) p.setAttribute('d', d); }
      if (sky.sunDir.y > 0 && !sky.rain) {
        const s = place(sky.sunDir, spot);
        // Below the edge of the screen, above the street, clear of the thumbs and of the menu.
        if (s.on && s.x > 30 && s.x < width - 30 && s.y > 30 && s.y < innerHeight * 0.72 && !underThumb(s, width) && !onMenu(s, width)) { ({ x, y } = s); inSky = true; }
      }
      if ((wait -= dt) <= 0) { wait = 0.25; seen = !inSky || clearWay(ctx, camera.position, sky.sunDir, SIGHT); }
    }
    // From its corner into the sky and back in a moment, not in a jump; there it stays with the sky.
    if (inSky !== at.inSky || flying !== at.flying) { at.from = [at.x, at.y]; at.go = 0; at.inSky = inSky; at.flying = flying; }
    at.go = Math.min(1, at.go + dt * 3);
    const k = at.go * at.go * (3 - 2 * at.go), [fx, fy] = at.from;
    at.x = fx + (x - fx) * k; at.y = fy + (y - fy) * k;
    button.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
    if (!ui.classList.contains('closed')) more.style.top = `${at.y > 40 && at.y < 190 ? at.y + 38 : 84}px`; // not over the sun, which closes it
    ui.classList.toggle('left', at.x > width - 120); // no room for the time on its right
    ui.classList.toggle('behind', inSky && !seen);
  }
  const touch = document.documentElement.classList;
  /** Where the stick and the buttons are on a phone (src/features/touch-controls.js), with room for the time beside the sun. */
  const underThumb = ({ x, y }, width) => touch.contains('touch') && y > innerHeight - 350 && (x < 200 || x > width - 260);
  /** The menu stands at the top left in narrow windows and on phones, there with the changes of today below it. */
  const onMenu = ({ x, y }, width) => (touch.contains('touch') ? y < 115 : width <= 1000 && y < 72) && (x < 330 || width <= 600);
  const ahead = new THREE.Vector3();
  const facing = (dir) => ctx.camera.getWorldDirection(ahead).dot(dir) > 0.1;
  ctx.onUpdate(follow);

  let shown = '';
  sky.onChange(() => {
    const now = formatTime(sky.time) + sky.running + sky.rain + (sky.night > 0.5);
    if (now === shown) return; // it is called in every frame
    shown = now;
    clock.textContent = formatTime(sky.time);
    ui.classList.toggle('night', sky.night > 0.5);
    ui.classList.toggle('rain', !!sky.rain);
    const e = sunAt(sky.time).elevation;
    document.documentElement.style.setProperty('--sky-ink', sky.night > 0.5 ? '#cfe0ff' : e < 17 && !sky.rain ? '#fff0c9' : '#fff');
    run.textContent = (held ?? sky.running) ? '❚❚' : '▶';
    run.title = (held ?? sky.running) ? t('Stop the clock') : t('Let the clock run');
    run.setAttribute('aria-label', run.title);
    if (held === null && document.activeElement !== range) range.value = sky.time;
    check.checked = !!sky.rain;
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
