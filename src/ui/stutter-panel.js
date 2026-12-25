// ?stutter in the address: frames per second, the last stutters with their causes, and a button that copies all of it (core/stutter.js).
import { t } from '../core/i18n.js';
import './stutter-panel.css';

const ROWS = 6, EVERY = 500; // ms
const WORDS = { shader: t('new shader'), upload: t('to the graphics card'), draw: t('drawing'), garbage: t('clearing up memory'), outside: t('outside the game') };
const words = (cause) => WORDS[cause] ?? cause.replace('feature:', '');

export function showStutters({ report }) {
  const make = (tag, text = '') => { const e = document.createElement(tag); e.textContent = text; return e; };
  const root = make('aside'), rate = make('strong'), sum = make('p'), list = make('ol'), copy = make('button', t('Copy report'));
  root.id = 'stutter';
  root.setAttribute('aria-label', t('Stutters'));
  root.append(rate, sum, list, copy);
  document.body.append(root);
  for (const type of ['pointerdown', 'pointerup', 'click', 'wheel']) root.addEventListener(type, (e) => e.stopPropagation()); // or the click lands the bike

  setInterval(() => {
    if (document.hidden || !window.__game.ready) return;
    const { usual, count, minutes, last } = report();
    rate.textContent = `${usual ? Math.round(1000 / usual) : 0} ${t('frames per second')}`;
    sum.textContent = `${t('Stutters')}: ${count}, ${t('minutes')}: ${minutes}`;
    list.replaceChildren(...last.slice(-ROWS).reverse().map((s) => { const row = make('li'); row.append(make('b', `${Math.round(s.ms)} ms`), make('span', words(s.cause))); return row; }));
  }, EVERY);

  copy.type = 'button';
  copy.addEventListener('click', async () => {
    const text = JSON.stringify(report(), null, 1);
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = t('Copied');
      setTimeout(() => { copy.textContent = t('Copy report'); }, 2000);
    } catch { // not allowed: then by hand
      const box = root.querySelector('textarea') ?? root.appendChild(make('textarea'));
      box.value = text; box.select();
    }
    copy.blur(); // the space bar belongs to the bike
  });
}
