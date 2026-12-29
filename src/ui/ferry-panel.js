// By a ferry stage and aboard: where the ferry goes and when, and a key for who does not want to wait. The dark while time jumps is here too.
import './ferry-panel.css';
import { isGameKey } from '../core/keys.js';
import { t } from '../core/i18n.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function createFerryPanel(ctx, onHurry) {
  const root = document.createElement('div'), dark = document.createElement('div');
  root.id = 'ferry-panel'; root.hidden = true;
  root.innerHTML = '<p role="status"></p><ul></ul><button type="button"><kbd></kbd><span></span></button>';
  dark.id = 'ferry-dark';
  document.body.append(root, dark);
  const [title, list, button] = root.children, [cap, word] = button.children;
  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  const panel = {
    /** What is on show: see offer() in ferry-ride.js. */
    offer: null,
    dark(on) { dark.classList.toggle('on', on); },
    show(o) {
      panel.offer = o?.wait ? o : null;
      root.hidden = !o;
      if (!o) return;
      const { stage, to } = o, left = clock(Math.max(0, o.left));
      const [head, lines, act] = {
        ashore: () => [t('Ferry from {stage}', { stage }), o.rows.map((r) => [t('To {stage}', { stage: r.to }), r.here ? t('go aboard, leaves in {time}', { time: clock(r.left) }) : t('comes in {time}', { time: clock(r.left) })]), t('Come at once')],
        aboard: () => [t('Aboard the ferry to {stage}', { stage: to }), [[t('Leaves in'), left]], t('Leave now')],
        crossing: () => [t('Aboard the ferry to {stage}', { stage }), [[t('Arrives in'), left]], t('Straight to the other side')],
        arrived: () => [t('{stage}: get off here', { stage }), [[t('Back to {stage} in', { stage: to }), left]], t('Back at once')],
      }[o.what]();
      set(title, head);
      while (list.children.length > lines.length) list.lastChild.remove();
      lines.forEach(([what, when], i) => {
        const li = list.children[i] ?? list.appendChild(Object.assign(document.createElement('li'), { innerHTML: '<span></span> <b></b>' }));
        set(li.children[0], what); set(li.children[1], when);
      });
      button.hidden = !o.wait;
      set(cap, ctx.pad ? 'RB' : 'C'); set(word, act);
    },
  };
  button.addEventListener('click', () => { button.blur(); onHurry(); }); // blur so that Space and Enter stay keys of the game
  addEventListener('keydown', (e) => { if (e.code === 'KeyC' && !e.repeat && isGameKey(e)) onHurry(); });
  return panel;
}
