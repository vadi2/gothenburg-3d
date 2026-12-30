// "News" among the words of the menu: the improvements of the day, on the card (live-card.js) and as pins on the city (change-pins.js). Off until somebody
// asks for it, which this browser remembers. While it is off nothing is fetched, drawn or done in a frame, and only "Made with AI" leads to the changes.
// Only in the published game: elsewhere there is no list of them, and no word in the menu.
import { t } from '../core/i18n.js';
import { browserStore } from './clue-hunt-state.js';
import { loadFeed } from './live-feed.js'; // not import() at the click: see src/features/histories.js

const SWITCH = 'g3d-news';
const WAIT = 1.5; // s of play before a visit that begins with the news asks for them

/** `make(ctx)` gives one part of the news, { follow(dt), turn(on) }: called once, when they are switched on for the first time. */
export function addNews(ctx, make) {
  if (document.querySelector('meta[name=updates]')) (ctx.news ??= createSwitch(ctx)).push(make);
}

/** Puts the word into the menu. Returns the list of what makes the parts. */
function createSwitch(ctx) {
  const button = Object.assign(document.createElement('button'), { type: 'button', id: 'news-toggle' });
  const makes = [], parts = [];
  let on = browserStore.get(SWITCH) === 'on', wait = WAIT, watching = false, asked = false;

  function show(lost = false) {
    button.textContent = lost ? t('Try again') : t('News');
    button.title = lost ? t('The news did not come') : t('What was improved in the game today');
    button.setAttribute('aria-pressed', String(on));
    for (const part of parts) part.turn(on);
  }
  async function load() {
    asked = true;
    try { await loadFeed(); } catch (err) {
      console.warn('[news]', err.message);
      asked = false;
      if (!on) return; // switched off meanwhile
      on = false;
      show(true);
      return;
    }
    for (const make of makes) try {
      const part = make(ctx);
      parts.push(part);
      ctx.onUpdate((dt) => { if (on) part.follow(dt); }, 'news');
    } catch (err) { reportError(err); } // a fault of ours, not of the network: the other part comes all the same
    show(); // it may have been switched off meanwhile
  }
  function start() {
    if (watching) return;
    watching = true;
    ctx.onUpdate((dt) => { if (on && !asked && !ctx.loading.active && (wait -= dt) <= 0) load(); }, 'news');
  }
  button.addEventListener('click', () => {
    on = !on;
    browserStore.set(SWITCH, on ? 'on' : 'off');
    wait = 0;
    show();
    if (on) start();
    button.blur(); // so Space/Enter stay game keys
  });
  document.getElementById('hud-menu').append(button);
  show();
  if (on) start();
  return makes;
}
