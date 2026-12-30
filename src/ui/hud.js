// Where am I, how fast, which keys: large at the bottom left, and the key hints above it.
// The main keys show for a few seconds the first time you fly or ride; H or the word Keys shows all of them.
// With a gamepad in use (ctx.pad, set by gamepad.js) the same panel lists its buttons instead.
import { t } from '../core/i18n.js';
import { isGameKey } from '../core/keys.js';

const TICK_S = 0.2;
const HINTS_MS = 9000;       // how long the hints stay up on their own
const NAME_R = 25;           // metres to look for a named street
const STICKY = 4;            // metres another street must be closer before the name changes

const HINTS = {
  ride: [['W', 'S', t('Pedal, brake')], ['A', 'D', t('Steer')], [t('Shift'), t('Sprint')], [t('Drag'), t('Look around, or with Q and E')], ['R', t('Back to the street')], ['G', t('Get off and walk')], ['F', 'Esc', t('Fly over the city')]],
  walk: [['W', 'S', t('Walk')], ['A', 'D', t('Turn')], [t('Drag'), t('Look around')], [t('Shift'), t('Walk faster')], ['Q', 'E', t('Step to the side')], ['R', t('Back to the street')], ['G', t('Get on the bike')], ['F', 'Esc', t('Fly over the city')]],
  fly: [[t('Drag'), t('Move, or turn with the right button')], ['W', 'A', 'S', 'D', t('Move')], ['Q', 'E', t('Turn')], [t('Scroll'), '+', '-', t('Zoom')], ['G', t('Ride or walk')], ['F', t('Land in the middle')]],
  padRide: [['RT', t('Pedal')], ['LT', t('Brake')], [t('Left stick'), t('Steer')], [t('Right stick'), t('Look around')], ['A', t('Sprint')], ['X', t('Back to the street')], ['B', t('Get off and walk')], ['Y', t('Fly over the city')]],
  padWalk: [[t('Left stick'), t('Walk')], [t('Right stick'), t('Look around')], ['A', t('Walk faster')], ['X', t('Back to the street')], ['B', t('Get on the bike')], ['Y', t('Fly over the city')]],
  padFly: [['A', t('Land in the middle')], ['B', t('Ride or walk')], [t('Left stick'), t('Move')], [t('Right stick'), t('Turn')], ['RT', 'LT', t('Zoom')]],
  padExtra: [['View', t('Show or hide this')]],
  brief: [['M', t('Map')], ['H', t('All keys')]],
  full: [['M', t('Map')], ['T', t('Weather')], ['V', t('Sound')], ['B', t('Buildings with a history')], ['H', t('Hide keys')]],
  clues: [['X', t('This is the building')], ['I', t('Hint')], ['J', t('Album')]], // while the clue hunt is on
  padClues: [['LB', t('This is the building')], ['RS', t('Hint')], ['☰', t('Album')]],
};

export function createHud(ctx) {
  const el = (id) => document.getElementById(id);
  const root = el('hud'), speed = el('hud-speed'), street = el('hud-street'), district = el('hud-district'),
    hints = el('hud-help'), button = el('help-toggle');
  const seen = new Set();
  const [byBike, onFoot] = el('hud-travel').children;
  let since = Infinity, mode = null, pad = false, walking = null, hintsUntil = 0, pinned = false;

  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const showHints = (on) => {
    if (on) listKeys(); // when hiding, keep the text while it fades
    hints.classList.toggle('shown', on);
    button.setAttribute('aria-expanded', String(on));
  };
  function toggleHints() {
    pinned = pad ? !hints.classList.contains('shown') : !pinned; // the pad list has no longer version to open
    hintsUntil = 0;
    showHints(pinned);
  }
  button.addEventListener('click', () => { toggleHints(); button.blur(); }); // blur so Space/Enter stay game keys
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyH' && !e.repeat && isGameKey(e)) toggleHints();
  });

  // The note with the address opens and closes by itself (index.html). It must not leave Space and Enter to its button after a click, and Escape only closes it.
  const contact = document.getElementById('contact');
  document.getElementById('contact-link').addEventListener('click', (e) => { if (e.detail) e.currentTarget.blur(); }); // 0: pressed with a key, which goes on from there
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && contact.matches(':popover-open')) e.stopImmediatePropagation(); }, true); // not the map or a history below it either

  // On a phone these two, the badge (live-card.css) and the hint about dragging stand clear of the menu, whose words may take two lines.
  new ResizeObserver(([menu]) => document.documentElement.style.setProperty('--menu', `${menu.target.offsetHeight}px`)).observe(el('hud-menu'));
  [byBike, onFoot].forEach((b, i) => b.addEventListener('click', () => { ctx.player.walk(!!i); b.blur(); }));
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyG' && !e.repeat && isGameKey(e)) ctx.player.walk();
  });

  const keySet = () => {
    const what = mode === 'fly' ? 'fly' : walking ? 'walk' : 'ride';
    return pad ? `pad${what[0].toUpperCase()}${what.slice(1)}` : what;
  };
  function moreKeys() {
    if (pad) return [...(ctx.clues ? HINTS.padClues : []), ...HINTS.padExtra];
    return pinned ? [...(ctx.clues ? HINTS.clues : []), ...HINTS.full] : HINTS.brief;
  }
  function listKeys() {
    hints.replaceChildren(...[...HINTS[keySet()], ...moreKeys()].map((row) => {
      const li = document.createElement('li'), what = row.at(-1), caps = document.createElement('span');
      for (const k of row.slice(0, -1)) caps.append(Object.assign(document.createElement('kbd'), { textContent: k }));
      li.append(caps, what);
      return li;
    }));
  }

  function enter(next, withPad) {
    mode = next;
    pad = withPad;
    walking = ctx.player.walking;
    root.toggleAttribute('data-walk', walking);
    byBike.setAttribute('aria-pressed', String(!walking));
    onFoot.setAttribute('aria-pressed', String(walking));
    root.dataset.mode = mode;
    document.documentElement.classList.toggle('flying', mode === 'fly');
    root.toggleAttribute('data-pad', pad);
    const keys = keySet();
    if (mode === 'landing') { showHints(false); return; }
    if (!seen.has(keys)) { seen.add(keys); hintsUntil = performance.now() + HINTS_MS; }
    showHints(pinned || hintsUntil > 0);
  }

  /** Name of the street the bike is on. Keeps the current name at crossings until another street is clearly closer. */
  let current = '';
  function streetName() {
    const { x, z } = ctx.player.position;
    const near = ctx.nearestRoad(x, z, NAME_R, (s) => !!s.name);
    if (near && near.seg.name !== current) {
      const old = current && ctx.nearestRoad(x, z, NAME_R, (s) => s.name === current);
      if (!old || old.dist > near.dist + STICKY) current = near.seg.name;
    } else if (!near) current = '';
    return current;
  }

  return function update(dt) {
    if (ctx.mode !== mode || !!ctx.pad !== pad || ctx.player.walking !== walking) { enter(ctx.mode, !!ctx.pad); since = Infinity; }
    if (hintsUntil && performance.now() > hintsUntil) { hintsUntil = 0; showHints(pinned); } // real time: dt is capped on slow machines
    if ((since += dt) < TICK_S) return;
    since = 0;
    const area = ctx.minimap?.district || '';
    if (mode === 'fly') {
      set(district, area);
    } else {
      const name = ctx.ferry?.aboard ? 'Göta älv' : streetName();
      const text = name || area || 'Göteborg';
      set(street, text);
      street.style.setProperty('--longest', String(Math.max(...text.split(/[ -]/).map((word) => word.length)))); // on a phone: style.css
      set(district, name ? area : '');
      set(speed.firstElementChild, String(Math.round(Math.abs(ctx.player.speed) * 3.6)));
    }
  };
}
