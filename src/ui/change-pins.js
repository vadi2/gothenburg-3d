// A golden flag on the city, seen from above, with what is new there and when, for each place where something changed in the last hours. Near ones share a pin with a number.
// A click shows before and after, "Ride there" and "Walk there". "Show" goes to the newest of the last hour, then to the next older one each time. Only changes whose pictures say where they were taken (scripts/pr-photos.mjs --at): never guessed.
import { agentName } from '../../public/updates/agents.js';
import { el, plural, titleOf } from '../../public/updates/feed.js';
import { t } from '../core/i18n.js';
import { openDialog } from '../core/keys.js';
import { button, isHere, joinFeed, keepToItself, PAGE, pair, short } from './live-feed.js';
import { onScreen, panelBoxes } from './sight.js';
import './change-pins.css';

const HOUR = 3600_000, HOURS = 6, MOST = 12; // how far back; pins at once
const LINE = 58, LETTER = 8.6, WIDEST = 250; // px: the line up to the words of a pin; about the width of a letter; of the words
const CLICKED_THROUGH = '#hud-card, #hud-help, #touch .hint'; // panels that elementFromPoint does not see
const STEER = /^(Key[WASDQE]|Arrow.*)$/;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), low = matchMedia('(max-height: 520px)'); // a phone held sideways: as in the style sheet
const NEAR = 0.07; // two places closer than this part of the camera's distance share a pin

/** What changed in the last hours and says where, newest first: one item for each place of a change. */
const recent = (list) => list.filter((u) => u.at > Date.now() - HOURS * HOUR)
  .flatMap((update) => update.pictures.filter((p) => p.at).map((picture) => ({ update, picture, ...picture.at })));

/** Joins what lies near each other: [{ x, z, items }]. Each pin stands on its newest change. */
function groups(items, near) {
  const pins = [];
  for (const item of items) {
    const pin = pins.find((p) => Math.hypot(p.x - item.x, p.z - item.z) < near);
    if (!pin) pins.push({ x: item.x, z: item.z, items: [item] });
    else if (!pin.items.some((i) => i.update === item.update)) pin.items.push(item);
  }
  return pins;
}

export function createPins(ctx) {
  const root = el('div'), note = el('div', 'note'), words = el('span'), panel = el('section', 'panel');
  root.id = 'change-pins';
  root.setAttribute('aria-label', t('What has improved here'));
  root.setAttribute('role', 'group');
  panel.hidden = note.hidden = true;
  const onward = button('go', '', '', go);
  onward.addEventListener('keydown', (e) => { if (e.repeat) e.preventDefault(); }); // held down, Enter goes on by one
  const toggle = button('', '', '', () => hide(!gone));
  note.append(words, onward, toggle);
  root.append(note, panel);
  document.body.append(root);
  for (const part of [note, panel]) keepToItself(part);

  let pins = [], dist = 0, wait = 0, gone = false; // gone: hidden by someone, who sees only the button that brings them back
  let items = []; // recent(), without what a pin leaves out: more pictures of one change at one place
  let goal = null; // the item the camera glides to; `there`: it has arrived; `before`: what `last` was
  let last = null; // idOf() the one of stops() that was shown last, or is glided to
  const seen = new Set(); // the same of those shown in this round of go(). Not their numbers: new ones come in at the front
  const idOf = ({ update, x, z }) => `${update.id} ${x} ${z}`; // a change at one of its places
  let shown = null; // the open panel: { pin, item, back, w, h, under }; `back`: where the keyboard goes afterwards, if not to the pin
  const spot = {};
  let on = false; // the news are
  const looking = () => on && ctx.mode === 'fly' && !ctx.covered;
  const feed = joinFeed({ onChange: arrange, wanted: () => looking() && !gone });
  hide(false);

  /** Which pins there are: after news, and after the camera has come much nearer or gone away. */
  function arrange() {
    if (gone) return;
    dist = ctx.fly.dist;
    const old = new Map(pins.map((p) => [p.key, p]));
    const all = recent(feed.list()), grouped = groups(all, dist * NEAR);
    items = all.filter((i) => grouped.some((g) => g.items.includes(i)));
    pins = grouped.map((g) => {
      const key = JSON.stringify(g.items.map((i) => [i.update.id, i.update.title, i.x, i.z, i.picture.src])), had = old.get(key);
      old.delete(key);
      return had ?? { ...g, key, y: ctx.heightAt(g.x, g.z) + 12 };
    });
    if (shown && !pins.includes(shown.pin)) { // the panel goes on with the pin that has its change now
      const { pin, i } = find(shown.item);
      if (pin && place(pin)) open(pin, hasKeys(), i, shown.back); else close();
    }
    const focused = [...old.values()].find((p) => p.node && p.node === document.activeElement), { pin } = focused ? find(focused.items[0]) : {};
    if (pin && place(pin)) { draw(pin, true); pin.node.focus(); } else if (focused) keepKeys();
    for (const p of old.values()) p.node?.remove();
    wait = 0; // follow() counts them, once the new ones have their place
  }

  /** The pin with this change at this place, or else with this change, and which of its items that is. */
  function find({ update: { id }, picture: { src } }) {
    for (const same of [(o) => o.update.id === id && o.picture.src === src, (o) => o.update.id === id]) {
      const pin = pins.find((p) => p.items.some(same));
      if (pin) return { pin, i: pin.items.findIndex(same) };
    }
    return {};
  }

  /** Puts the keyboard on the first of these that can be seen, or else on the line: with none, the next Enter would land. */
  const keepKeys = (...first) => [...first, onward, toggle].find((e) => e?.isConnected && !e.hidden).focus();

  /** Where a pin is on the screen; whether it can be seen. */
  function place(pin) {
    ({ x: pin.left, y: pin.top, on: pin.on } = onScreen(ctx.camera, pin.x, pin.y, pin.z, spot, 1.02));
    return pin.on;
  }
  /** Shows or hides it, and moves it by transform only. Most pins are never seen, and have no element. */
  function draw(pin, on) {
    if (on && !pin.node) {
      const n = pin.items.length, { title } = pin.items[0].update;
      pin.node = button(`pin${pin.items.some((i) => isHere(i.update)) ? '' : ' next'}`, n > 1 ? String(n) : '', n > 1 ? t('{n} improvements here, the latest: {title}', { n, title }) : title, (e) => open(pin, !e.detail));
      if (n === 1) pin.node.lang = 'en'; // a title, as in titleOf()
      pin.node.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') e.stopPropagation(); }); // Enter would also land
      root.insertBefore(pin.node, note);
    }
    if (!pin.node) return;
    if (pin.node.hidden === on) {
      const keys = !on && pin.node.matches(':focus-visible');
      pin.node.hidden = !on;
      if (keys) keepKeys();
    }
    if (on) pin.node.style.transform = `translate(${pin.left.toFixed(1)}px, ${pin.top.toFixed(1)}px)`;
  }

  /** In sight, and no part of it behind the card, the map, another panel or the edge of the screen. */
  function isClear(pin, over) {
    return pin.on && !over.some((r) => pin.left + 17 > r.left && pin.left - 17 < r.right && pin.top + 17 > r.top && pin.top - 17 < r.bottom) && [[-17, -17], [17, -17], [-17, 17], [17, 17]].every(([x, y]) => {
      const top = document.elementFromPoint(pin.left + x, pin.top + y);
      return top && (top === ctx.renderer.domElement || top.closest('#change-pins :is(.pin, .panel)'));
    });
  }
  const newest = () => pins.filter((p) => p.items[0].update.at > Date.now() - HOUR);

  /** Which pins have room for their words, the newest first; the others are only a line. ctx.pinWords: where they are, for the names on the skyline. */
  function name() {
    const top = 34, taken = panelBoxes(), drawn = pins.filter((p) => p.node && !p.node.hidden); // top: under the light of the day
    const others = taken.length;
    for (const p of drawn) taken.push([p.left - 12, p.top - LINE - 4, p.left + 12, p.top + 12, p]); // the lines come first: no words across one
    for (const p of drawn) {
      const n = p.items.length, { title, at } = p.items[0].update, words = `${title}\n${n > 1 ? `${t('and {n} more', { n: n - 1 })}, ` : ''}${short(at)}`;
      if (p.node.dataset.words !== words) p.node.dataset.words = words; // drawn by the style sheet
      const wide = Math.min(WIDEST, 14 + LETTER * Math.max(...words.split('\n').map((l) => l.length)));
      const turned = p.left + wide > innerWidth - 12, l = turned ? p.left - wide : p.left, high = p.top - LINE - 4, box = [l, high, l + wide, high + 44];
      const free = high > top && l > 0 && !taken.some(([a, b, c, d, own]) => own !== p && box[0] < c && box[2] > a && box[1] < d && box[3] > b);
      p.node.classList.toggle('named', free);
      p.node.classList.toggle('turned', turned);
      if (free) taken.push(box);
    }
    ctx.pinWords = taken.slice(others);
  }

  /** What go() leads through, the newest first: each place of the changes of the last hour, or else of the last hours, that can be seen in this version. If none can: the same of those in the next one. */
  function stops() {
    const isLate = (i) => i.update.at > Date.now() - HOUR, now = items.filter((i) => isHere(i.update)), all = now.length ? now : items, late = all.filter(isLate);
    return late.length ? late : all;
  }
  /** On the button: "Show", or where one is, "Next (2 of 11)". */
  function label(list) {
    const i = list.length > 1 ? list.findIndex((s) => idOf(s) === last) : -1;
    const text = i < 0 ? t('Show') : t('Next ({i} of {n})', { i: i + 1, n: list.length });
    const title = i < 0 && (list.length < 2 || !list.some((s) => seen.has(idOf(s)))) ? t('Show the newest one') : t('Show the next one');
    if (onward.textContent === text && onward.title === title) return;
    onward.textContent = text;
    onward.title = title;
    onward.setAttribute('aria-label', i < 0 ? onward.title : text);
  }

  /** "4 places here improved in the last hour": what can be seen now. If nothing can, how many there are elsewhere. The button stays while there is more than one to go to. */
  function tell() {
    const over = [...document.querySelectorAll(CLICKED_THROUGH)].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => e.getBoundingClientRect());
    const clear = new Set(pins.filter((p) => isClear(p, over))), late = newest(), here = late.filter((p) => clear.has(p)), told = here.length ? here : late;
    const next = told.filter((p) => !isHere(p.items[0].update)).length;
    const later = !next ? '' : next === told.length ? t(', to be seen in the next version') : t(', {n} of them in the next version', { n: next });
    const places = plural(told.length, 'place', 'places'), changed = here.length ? t('{places} here improved in the last hour', { places }) : t('{places} improved in the last hour', { places });
    const text = told.length ? changed + later : t('Improved in the last hours');
    if (words.textContent !== text) words.textContent = text;
    const list = stops(), [only] = list;
    label(list);
    const useful = list.length > 1 || (only && !clear.has(find(only).pin) && metres(only) > ctx.fly.dist * 0.02); // there already: a panel lies over the middle
    if (!useful && document.activeElement === onward) ([...clear].find((p) => p.node && !p.node.hidden)?.node ?? toggle).focus(); // or the next Enter would land
    onward.hidden = !useful;
    note.hidden = !pins.length;
  }

  const metres = (place) => Math.hypot(place.x - ctx.fly.target.x, place.z - ctx.fly.target.z);
  /** To the newest that was not shown yet; after the last one from the beginning. */
  function go() {
    const list = stops(), isNew = (s) => !seen.has(idOf(s));
    if (!list.length) return;
    if (!list.some(isNew)) {
      seen.clear();
      if (list.length > 1 && idOf(list[0]) === last) seen.add(last); // the newest came in last, and is on the screen
    }
    close();
    goal = { ...list.find(isNew), before: goal ? goal.before : last };
    ctx.fly.still = true;
    passed(goal);
  }
  function passed(item) {
    const id = idOf(item), list = stops();
    seen.add(id);
    if (list.some((s) => idOf(s) === id)) last = id;
    label(list);
  }
  /** The camera stays where it is: what it did not reach was not shown. */
  function stay() {
    if (!goal) return;
    seen.delete(idOf(goal));
    last = goal.before;
    goal = null;
    label(stops());
  }
  /** Whoever steers takes over. */
  function glide(dt) {
    if ([...ctx.fly.keys].some((k) => STEER.test(k))) { stay(); return; }
    const { target, dist: height } = ctx.fly, part = calm.matches ? 1 : 1 - Math.exp(-4 * dt);
    target.x += (goal.x - target.x) * part;
    target.z += (goal.z - target.z) * part;
    if (calm.matches) target.y = ctx.heightAt(goal.x, goal.z); // main.js would ease it: up a hill the pin would be out of sight at first
    if (metres(goal) < height * 0.005) goal.there = true;
  }
  /** Before and after, for where the camera has arrived. The keyboard stays on the button: the next Enter goes on. */
  function arrive() {
    const { pin, i } = find(goal);
    goal = null;
    if (pin && place(pin)) open(pin, false, i, onward);
  }
  addEventListener('pointerdown', (e) => { if (e.target !== onward) stay(); }, { capture: true });

  /** Called in every frame. */
  function follow(dt) {
    const look = looking();
    if (root.hidden === look) { root.hidden = !look; if (look) feed.again(); else { close(); stay(); ctx.pinWords = []; } }
    if (!look || gone) return;
    const gliding = !!goal, there = goal?.there; // since the frame before: the camera follows a frame later
    if (gliding && !there) glide(dt);
    ctx.camera.updateMatrixWorld();
    if (dist && Math.abs(Math.log(ctx.fly.dist / dist)) > 0.25) arrange();
    if (there) arrive();
    let n = 0;
    for (const p of pins) draw(p, place(p) && (++n <= MOST || p === shown?.pin)); // the newest of those in sight
    if (shown) { if (shown.pin.on) beside(); else close(); }
    if ((wait -= dt) <= 0 && !gliding && !openDialog()) { // what is clear now shows only a frame later; behind a large picture nothing is
      wait = 0.5;
      name();
      tell();
    }
  }

  const hasKeys = () => panel.contains(document.activeElement);
  function open(pin, keyboard, i = 0, back = null) {
    stay();
    close(true);
    draw(pin, true);
    shown = { pin, back };
    ctx.fly.still = true; // as after a drag: no more idle drift for who has found something
    pin.node.classList.add('open');
    panel.hidden = false;
    show(i);
    if (keyboard) panel.querySelector('button:enabled').focus();
    addEventListener('keydown', escape);
    addEventListener('resize', measure);
  }
  /** `on`: another one opens, or the ride begins. */
  function close(on = false) {
    if (!shown) return;
    const { pin, back } = shown, keys = hasKeys();
    shown = null;
    panel.hidden = true;
    pin.node.classList.remove('open');
    removeEventListener('keydown', escape);
    removeEventListener('resize', measure);
    if (keys && !on) keepKeys(back, pin.node);
  }
  function escape(e) { if (e.key === 'Escape') close(); }

  /** Its size is read once, not in every frame. */
  function measure() { const { width: w, height: h } = panel.getBoundingClientRect(); Object.assign(shown, { w, h, under: note.getBoundingClientRect().bottom + 8 }); beside(); }
  /** Beside its pin, wholly on the screen, and below the line with the button if there is room. */
  function beside() {
    const { pin, w, h, under } = shown, off = 25;
    let left = pin.left + off, top = pin.top - h / 2;
    if (left + w > innerWidth - 12) left = pin.left - off - w;
    if (left < 12) { left = pin.left - w / 2; top = pin.top + off + h < innerHeight - 12 ? pin.top + off : pin.top - off - h; } // no room beside it on a phone: below or above
    if (top < under && under + h <= innerHeight - 12) top = under;
    panel.style.transform = `translate(${Math.round(Math.max(12, Math.min(innerWidth - w - 12, left)))}px, ${Math.round(Math.max(12, Math.min(innerHeight - h - 12, top)))}px)`;
  }

  function show(i) {
    const { items } = shown.pin, { update: u, picture, x, z } = shown.item = items[i];
    passed(shown.item);
    const head = el('header'), foot = el('footer'), more = el('a', '', t('See more'));
    const step = (n, sign, label) => {
      const b = button('', sign, label, (e) => { show(i + n); if (!e.detail) (panel.querySelector(`[aria-label="${label}"]:enabled`) ?? panel.querySelector('button:enabled')).focus(); });
      b.disabled = !items[i + n];
      return b;
    };
    if (items.length > 1) head.append(step(-1, '‹', t('Newer improvement here')), el('span', '', t('{i} of {n}', { i: i + 1, n: items.length })), step(1, '›', t('Older improvement here')));
    head.append(el('span', 'room'), button('', '×', t('Close'), () => close()));
    more.href = `${PAGE}#u${u.id}`;
    more.target = '_blank';
    more.rel = 'opener'; // so that it finds its way back here: ride-there.js
    const go = (words, walking) => button('ride', words, '', () => { close(true); ctx.player.walk(walking); ctx.land(x, z, false, null, true); });
    if (isHere(u)) foot.append(go(t('Ride there'), false), go(t('Walk there'), true));
    else foot.append(el('em', '', t('Finished, and in the next version of the game')));
    foot.append(more);
    const half = Math.min(200, Math.floor(((low.matches ? innerWidth / 2 - 37 : innerWidth - 24) - 28 - 2) / 2));
    panel.replaceChildren(head, pair(u, picture, half, Math.round(half * 9 / 16)).box, titleOf('h2', u), el('p', '', `${agentName(u.agent)} · ${short(u.at)}`), foot);
    measure();
  }

  /** Hides the pins, or shows them again. The button for it stays in its place, and the keyboard on it. */
  function hide(now) {
    gone = now;
    const label = now ? t('Show improvements') : t('Hide the pins');
    toggle.textContent = now ? label : t('Hide');
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    words.hidden = now;
    if (!now) { feed.again(); arrange(); return; }
    close();
    stay();
    for (const p of pins) p.node?.remove();
    pins = [];
    onward.hidden = true;
    ctx.pinWords = [];
  }
  /** The news are switched on or off. */
  function turn(now) { on = now; if (on) feed.again(); else follow(0); }
  return { follow, turn };
}
