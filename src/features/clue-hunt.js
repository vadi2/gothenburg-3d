// The clue hunt: a clue from the history of a building, the ride there, and a stamp for the album (src/ui/clue-hunt.js). On until somebody says "Just
// explore" on its card, or switches off "Clues" in the menu; both are remembered in this browser. `?explore` begins without it and `?hunt` with it, whatever
// is remembered. A browser that a test steers begins without it. While it is off nothing is fetched, drawn or done in a frame.
import { t } from '../core/i18n.js';
import { isGameKey } from '../core/keys.js';
import { createClueHunt } from '../ui/clue-hunt.js'; // not import() later: see histories.js
import { browserStore, createAlbum, hasMet, rememberMet, rememberSwitch, startsOn } from '../ui/clue-hunt-state.js';

let on = startsOn(location.search, navigator.webdriver, browserStore), changed = () => {}; // changed: once the button in the menu is there, it says what `on` is

/** The address says what this visit is, so that loading again changes nothing. */
function address(name, not) {
  const url = new URL(location.href);
  url.searchParams.delete(not);
  if (name) url.searchParams.set(name, '');
  history.replaceState(history.state, '', url.href.replace(/=(?=&|#|$)/g, ''));
}

// The way out on the start screen, there as soon as this file is.
const link = document.getElementById('explore-link');
if (on && link) {
  link.hidden = false;
  link.addEventListener('click', (e) => {
    e.preventDefault();
    on = false;
    address('explore', 'hunt');
    changed();
    link.replaceWith(Object.assign(document.createElement('span'), { id: 'explore-link', role: 'status', textContent: t('Without the clue hunt, then.') }));
  });
}

export default {
  name: 'clue-hunt',
  order: 94, // after histories.js, whose texts and card it uses
  init(ctx) {
    if (!ctx.histories) return; // ?only= without them
    const NAME = t('Clues'), button = Object.assign(document.createElement('button'), { type: 'button', id: 'clue-hunt-toggle', textContent: NAME, title: t('Find buildings by their history, and fill an album') });
    let hunt = null, coming = null, fetched = null, watching = false;
    const get = async () => {
      const [answer, texts] = await Promise.all([fetch(`${import.meta.env.BASE_URL}data/clues.json`), ctx.histories.fetch()]);
      if (!answer.ok) throw new Error(`clues.json: ${answer.status}`);
      fetched = { clues: (await answer.json()).clues, texts };
    };
    const show = (note) => {
      button.setAttribute('aria-pressed', String(on));
      ctx.clues = on; // hud.js lists its keys
      hunt?.show(on, note);
    };
    function make() {
      hunt = createClueHunt(ctx, { clues: fetched.clues, tales: ctx.histories.make(fetched.texts), album: createAlbum(browserStore), leave: () => change(false, true), welcome: !hasMet(browserStore), begun: () => rememberMet(browserStore) });
      ctx.histories.opened = hunt.told;
      ctx.hunt = hunt;
      show();
    }
    /** Fetches what the game needs, once. Never fails: then the button in the menu says so. */
    function start() {
      if (!watching) {
        watching = true;
        ctx.onUpdate((dt) => {
          if (!on || !fetched || ctx.loading.active) return;
          if (!hunt) make();
          hunt.update(dt);
        }, 'clue-hunt');
      }
      return (coming ??= get().catch((err) => {
        coming = null;
        console.warn('[clue-hunt]', err.message);
        on = false;
        show();
        button.textContent = t('No clues, try again');
      }));
    }
    /** Somebody decided, and that is remembered. */
    function change(now, note = false) {
      on = now;
      rememberSwitch(on, browserStore);
      address('', on ? 'explore' : 'hunt');
      button.textContent = NAME;
      show(note);
      if (on) start();
    }
    button.addEventListener('click', () => { change(!on); button.blur(); }); // blur so Space/Enter stay game keys
    addEventListener('keydown', (e) => {
      if (!on || !hunt || e.repeat || !isGameKey(e)) return;
      if (e.code === 'KeyX') hunt.guess();
      else if (e.code === 'KeyI') hunt.hint();
      else if (e.code === 'KeyJ' && ctx.mode !== 'landing') hunt.page.open();
    });
    document.getElementById('hud-menu').append(button);
    changed = show;
    show();
    if (on) ctx.background('clue-hunt', start());
  },
};
