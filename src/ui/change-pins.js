// A glowing pin on the city, seen from above, for each place where something changed in the last hours. Near ones share a pin with a number.
// A click shows before and after, and "Ride there". Only changes whose pictures say where they were taken (scripts/pr-photos.mjs --at): never guessed.
import * as THREE from 'three';
import { agentName } from '../../public/updates/agents.js';
import { el, plural } from '../../public/updates/feed.js';
import { button, isHere, joinFeed, keepToItself, PAGE, pair, short } from './live-feed.js';
import './change-pins.css';

const HOUR = 3600_000, HOURS = 6, MOST = 12; // how far back; pins at once
const NEAR = 0.07; // two places closer than this part of the camera's distance share a pin

/** Joins what lies near each other, newest first: [{ x, z, updates }]. Each pin stands on its newest change. */
export function groups(updates, near, most) {
  const pins = [];
  for (const u of updates) {
    const pin = pins.find((p) => Math.hypot(p.x - u.x, p.z - u.z) < near);
    if (pin) pin.updates.push(u.update); else pins.push({ x: u.x, z: u.z, updates: [u.update] });
  }
  return pins.slice(0, most);
}
const recent = (list) => list.filter((u) => u.at > Date.now() - HOURS * HOUR).flatMap((update) => {
  const at = update.pictures.find((p) => p.at)?.at;
  return at ? [{ ...at, update }] : [];
});

export function createPins(ctx) {
  const root = el('div'), note = el('div', 'note'), words = el('span'), panel = el('section', 'panel');
  root.id = 'change-pins';
  root.setAttribute('aria-label', 'What has changed here');
  root.setAttribute('role', 'group');
  panel.hidden = note.hidden = true;
  note.append(words, button('', '×', 'Hide the pins for good', hide));
  root.append(note, panel);
  document.body.append(root);
  keepToItself(root);
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { const { from } = shown; close(); from?.focus(); } });

  let pins = [], dist = 0, wait = 0, gone = false, shown = null;
  const point = new THREE.Vector3();
  const looking = () => ctx.mode === 'fly' && !ctx.covered;
  const { feed, leave } = joinFeed({ onChange: arrange, wanted: () => looking() });

  /** Which pins there are: after news, and after the camera has come much nearer or gone away. */
  function arrange() {
    if (gone) return;
    dist = ctx.fly.dist;
    const old = new Map(pins.map((p) => [p.key, p]));
    pins = groups(recent(feed.list()), dist * NEAR, MOST).map((g) => {
      const key = g.updates.map((u) => u.id).join(), had = old.get(key);
      if (had) { old.delete(key); return had; }
      const pin = { ...g, key, y: ctx.heightAt(g.x, g.z) + 12 }, n = g.updates.length, [first] = g.updates;
      pin.node = button(`pin${g.updates.some(isHere) ? '' : ' next'}`, n > 1 ? String(n) : '', n > 1 ? `${n} changes here, the latest: ${first.title}` : first.title, (e) => open(pin, e.detail ? null : pin.node));
      root.insertBefore(pin.node, note);
      return pin;
    });
    for (const p of old.values()) p.node.remove();
    tell();
  }

  /** Puts a pin where its place is on the screen, by transform only. */
  function place(pin) {
    point.set(pin.x, pin.y, pin.z).project(ctx.camera);
    const on = point.z < 1 && Math.abs(point.x) < 1.02 && Math.abs(point.y) < 1.02;
    if (on !== pin.on) { pin.on = on; pin.node.hidden = !on; }
    if (on) pin.node.style.transform = `translate(${((point.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - point.y) / 2 * innerHeight).toFixed(1)}px)`;
  }

  /** "4 places here changed in the last hour": what can be seen now, and only if there is any. */
  function tell() {
    const last = pins.filter((p) => p.on && p.updates[0].at > Date.now() - HOUR), next = last.filter((p) => !isHere(p.updates[0])).length;
    note.hidden = !last.length;
    const text = `${plural(last.length, 'place')} here changed in the last hour${next === 0 ? '' : next === last.length ? ', to be seen in the next version' : `, ${next} of them in the next version`}`;
    if (last.length && words.textContent !== text) words.textContent = text;
  }

  /** Called in every frame. */
  function follow(dt) {
    if (gone) return;
    const on = looking();
    if (root.hidden === on) { root.hidden = !on; if (on) feed.again(); else close(); }
    if (!on) return;
    if (dist && Math.abs(Math.log(ctx.fly.dist / dist)) > 0.25) arrange();
    pins.forEach(place);
    if ((wait -= dt) <= 0) { wait = 0.5; tell(); }
  }

  function open(pin, from) {
    close();
    shown = { pin, from, drifted: !ctx.fly.still };
    ctx.fly.still = true; // the city waits while someone reads
    pin.node.classList.add('open');
    show(0);
    panel.hidden = false;
    // Beside the pin, and wholly on the screen.
    const { width: w, height: h } = panel.getBoundingClientRect(), p = pin.node.getBoundingClientRect(), gap = 8;
    let left = p.right + gap, top = p.top + p.height / 2 - h / 2;
    if (left + w > innerWidth - 12) left = p.left - gap - w;
    if (left < 12) { left = p.left + p.width / 2 - w / 2; top = p.bottom + gap + h < innerHeight - 12 ? p.bottom + gap : p.top - gap - h; } // no room beside it on a phone: below or above
    panel.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, left))}px`;
    panel.style.top = `${Math.max(12, Math.min(innerHeight - h - 12, top))}px`;
    if (from) panel.querySelector('button').focus();
  }
  function close() {
    if (!shown) return;
    if (shown.drifted) ctx.fly.still = false;
    shown.pin.node.classList.remove('open');
    shown = null;
    panel.hidden = true;
  }

  function show(i) {
    const { pin } = shown, u = pin.updates[i], many = pin.updates.length > 1, picture = u.pictures.find((p) => p.at);
    const head = el('header'), title = el('h2', '', u.title), foot = el('footer');
    const step = (n, sign, label) => { const b = button('', sign, label, (e) => { show(i + n); if (!e.detail) (panel.querySelector(`[aria-label="${label}"]:enabled`) ?? panel.querySelector('button')).focus(); }); b.disabled = !pin.updates[i + n]; return b; };
    if (many) head.append(step(-1, '‹', 'Newer change here'), el('span', '', `${i + 1} of ${pin.updates.length}`), step(1, '›', 'Older change here'));
    head.append(el('span', 'room'), button('', '×', 'Close', () => { const { from } = shown; close(); from?.focus(); }));
    const half = Math.min(200, Math.floor((innerWidth - 24 - 28 - 2) / 2)), large = el('a', '', 'See it large');
    large.href = `${PAGE}#u${u.id}`;
    large.target = '_blank';
    if (isHere(u)) foot.append(button('ride', 'Ride there', '', () => { close(); ctx.land(picture.at.x, picture.at.z); }));
    else foot.append(el('em', '', 'Finished, and in the next version of the game'));
    foot.append(large);
    panel.replaceChildren(head, pair(picture.src, half, Math.round(half * 9 / 16)).box, title, el('p', '', `${agentName(u.agent)} · ${short(u.at)}`), foot);
  }

  function hide() {
    close();
    gone = true;
    try { localStorage.setItem('gothenburg3d.hiddenPins', '1'); } catch { /* then until the next visit */ }
    leave();
    root.remove();
  }
  return { follow };
}
