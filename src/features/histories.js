// "History" among the words of the menu, or key B: off until somebody asks for it. Then a sign stands on every building whose history we can tell with a
// source, and a click on the sign or the building opens a card. Nothing of it is fetched before: src/ui/histories.js, public/data/histories.json.
import { t } from '../core/i18n.js';
import { isGameKey } from '../core/keys.js';

export default {
  name: 'histories',
  order: 93,
  init(ctx) {
    const NAME = t('History'), button = Object.assign(document.createElement('button'), { type: 'button', id: 'histories-toggle', textContent: NAME, title: t('Signs on buildings with a history (B)') });
    let on = false, coming = false, signs = null;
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
        const { createHistories } = await import('../ui/histories.js');
        signs = await createHistories(ctx);
        signs.show(on); // it may have been switched off meanwhile
      } catch (err) {
        console.warn('[histories]', err.message);
        coming = false;
        show(false);
        button.textContent = t('No history, try again');
      }
    }
    show(false);
    button.addEventListener('click', () => { toggle(); button.blur(); }); // blur so Space/Enter stay game keys
    addEventListener('keydown', (e) => { if (e.code === 'KeyB' && !e.repeat && isGameKey(e)) toggle(); });
    document.getElementById('hud-menu').append(button);
    ctx.onUpdate((dt) => signs?.follow(dt));
  },
};
