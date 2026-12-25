// Where am I, how fast, which keys: the card bottom left and the key hints above it.
// The main keys show for a few seconds the first time you fly or ride; H or the ? button shows all of them.
// With a gamepad in use (ctx.pad, set by gamepad.js) the same panel lists its buttons instead.
import { t } from '../core/i18n.js';
import { isGameKey } from '../core/keys.js';

const TICK_S = 0.2;
const HINTS_MS = 9000;       // how long the hints stay up on their own
const NAME_R = 25;           // metres to look for a named street
const STICKY = 4;            // metres another street must be closer before the name changes

const HINTS = {
  ride: [['W', 'S', t('Pedal, brake')], ['A', 'D', t('Steer')], [t('Shift'), t('Sprint')], [t('Drag'), t('Look around, or with Q and E')], ['R', t('Back to the street')], ['F', t('Fly over the city')]],
  fly: [[t('Click'), t('Ride there')], [t('Drag'), t('Move, or turn with the right button')], ['W', 'A', 'S', 'D', t('Move')], ['Q', 'E', t('Turn')], [t('Scroll'), '+', '-', t('Zoom')], ['F', t('Land in the middle')]],
  padRide: [['RT', t('Pedal')], ['LT', t('Brake')], [t('Left stick'), t('Steer')], [t('Right stick'), t('Look around')], ['A', t('Sprint')], ['X', t('Back to the street')], ['Y', t('Fly over the city')]],
  padFly: [['A', t('Land in the middle')], [t('Left stick'), t('Move')], [t('Right stick'), t('Turn')], ['RT', 'LT', t('Zoom')]],
  padExtra: [['View', t('Show or hide this')]],
  brief: [['M', t('Map')], ['H', t('All keys')]],
  small: [['+', '-', t('Zoom the small map')]],
  full: [['M', t('Map')], ['N', t('Small map: north up')], ['T', t('Time and weather')], ['V', t('Sound')], ['H', t('Hide keys')]],
};

export function createHud(ctx) {
  const el = (id) => document.getElementById(id);
  const root = el('hud'), speed = el('hud-speed'), street = el('hud-street'), district = el('hud-district'),
    hints = el('hud-help'), button = el('help-toggle'), prompt = el('hud-prompt');
  const seen = new Set();
  let since = Infinity, mode = null, pad = false, hintsUntil = 0, pinned = false;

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

  const keySet = () => (pad ? (mode === 'fly' ? 'padFly' : 'padRide') : mode === 'fly' ? 'fly' : 'ride');
  function moreKeys() {
    if (pad) return HINTS.padExtra;
    if (!pinned) return HINTS.brief;
    return mode === 'fly' ? HINTS.full : [...HINTS.small, ...HINTS.full]; // in the air + and - zoom the view instead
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
    root.dataset.mode = mode;
    root.toggleAttribute('data-pad', pad);
    set(prompt, pad ? t('Press A to land in the middle') : t('Click a street to ride there'));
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
    if (ctx.mode !== mode || !!ctx.pad !== pad) { enter(ctx.mode, !!ctx.pad); since = Infinity; }
    if (hintsUntil && performance.now() > hintsUntil) { hintsUntil = 0; showHints(pinned); } // real time: dt is capped on slow machines
    if ((since += dt) < TICK_S) return;
    since = 0;
    const area = ctx.minimap?.district || '';
    if (mode === 'fly') {
      set(street, 'Göteborg'); set(district, area);
    } else {
      const name = streetName();
      set(street, name || area || 'Göteborg');
      set(district, name ? area : '');
      set(speed.firstElementChild, String(Math.round(Math.abs(ctx.player.speed) * 3.6)));
    }
  };
}
