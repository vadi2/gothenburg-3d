// "History" among the words of the menu, or key B: off until somebody asks for it. Then a sign stands on every building whose history we can tell with a
// source, and a click on the sign or the building opens a card: src/ui/histories.js. The texts, public/data/histories.json, are not fetched before.
import { t } from '../core/i18n.js';
import { isGameKey } from '../core/keys.js';
import { createHistories, fetchHistories } from '../ui/histories.js'; // not import() at the click: once a new version is published, the file of the one that is open is gone

export default {
  name: 'histories',
  order: 93,
  init(ctx) {
    const NAME = t('History'), button = Object.assign(document.createElement('button'), { type: 'button', id: 'histories-toggle', textContent: NAME, title: t('Signs on buildings with a history (B)') });
    let on = false, coming = false, signs = null, texts = null;
    /** For features that tell of a building themselves (clue-hunt.js): the texts fetched once, then the signs made once. `opened(id)`: a card opens. */
    const histories = ctx.histories = {
      opened: null,
      fetch: () => (texts ??= fetchHistories().catch((err) => { texts = null; throw err; })),
      make: (fetched) => (signs ??= createHistories(ctx, fetched, (id) => histories.opened?.(id))),
    };
    function show(now) {
      on = now;
      button.setAttribute('aria-pressed', String(on));
      signs?.show(on);
    }
    async function toggle() {
      button.textContent = NAME;
      show(!on);
      if (!on || signs || coming) return;
      coming = true;
      try {
        histories.make(await histories.fetch()).show(on); // it may have been switched off meanwhile
      } catch (err) {
        console.warn('[histories]', err.message);
        show(false);
        button.textContent = t('No history, try again');
      } finally {
        coming = false;
      }
    }
    show(false);
    button.addEventListener('click', () => { toggle(); button.blur(); }); // blur so Space/Enter stay game keys
    addEventListener('keydown', (e) => { if (e.code === 'KeyB' && !e.repeat && isGameKey(e)) toggle(); });
    document.getElementById('hud-menu').append(button);
    ctx.onUpdate((dt) => signs?.follow(dt));
  },
};
