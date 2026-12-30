// "Being built right now": the newest changes to this game, each with a small picture before and after. Shrinks to a badge while riding and on small
// screens. Everything from GitHub goes in with textContent (public/updates/parse.js reads it).
import { agentName } from '../../public/updates/agents.js';
import { ago, el, plural, titleOf, today } from '../../public/updates/feed.js';
import { t } from '../core/i18n.js';
import { button, isHere, joinFeed, keepToItself, nothingLarge, PAGE, pair, short } from './live-feed.js';
import './live-card.css';

const ROWS = 3, NOW = 2 * 3600_000; // the last change is no older than NOW: "right now"

export function createLiveCard(ctx) {
  const roomy = matchMedia('(min-width: 860px) and (min-height: 600px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = el('aside');
  root.id = 'live-card';
  root.setAttribute('aria-label', t('What is being built'));
  root.hidden = true;
  const badge = button('badge', '', '', (e) => { small = false; show(true); if (!e.detail) shrink.focus(); });
  const badgeText = el('span');
  badge.append(el('i', 'dot'), badgeText);
  badge.setAttribute('aria-expanded', 'false');
  const card = el('div', 'card'), head = el('header'), name = el('strong'), count = el('p', 'count'), list = el('ul'), all = el('a', 'all', t('See every improvement, before and after'));
  const shrink = button('', '×', t('Make this small'), (e) => { small = true; show(false); if (!e.detail) badge.focus(); });
  head.append(el('i', 'dot'), name, shrink);
  all.href = PAGE;
  all.target = '_blank';
  all.rel = 'opener'; // so that it finds its way back here: ride-there.js
  card.append(head, count, list, all);
  root.append(badge, card);
  document.body.append(root);
  keepToItself(root);

  let on = false, open = false, mode = null, busy = false, small = false; // on: the news are; small: someone made it so, and it stays so until they open it
  const rows = new Map(); // id -> li, as they stand in the list
  const feed = joinFeed({ onChange: render, wanted: () => open });
  setInterval(() => { if (open) words(); }, 30_000);

  function show(now) {
    open = now;
    root.classList.toggle('open', now);
    if (now) { feed.again(); render(); }
  }
  /** The news are switched on or off. */
  function turn(now) {
    on = now;
    mode = null; // follow() finds out anew
    small = false;
    if (on) render(); else { show(false); root.hidden = true; }
  }
  /** Called in every frame. */
  function follow() {
    if (ctx.mode === mode) return;
    ({ mode } = ctx);
    show(!small && mode === 'fly' && roomy.matches && !document.documentElement.classList.contains('touch'));
  }

  function words() {
    const now = feed.list(), { count: n, agents, more } = today(feed), right = now.length && Date.now() - now[0].at < NOW;
    name.textContent = right ? t('Being built right now') : t('Still being built');
    root.classList.toggle('now', !!right);
    const numbers = { improvements: plural(n, 'improvement', 'improvements'), agents: plural(agents, 'agent', 'agents') };
    if (n) count.textContent = more ? t('More than {improvements} today by at least {agents}', numbers) : t('{improvements} today by {agents}', numbers);
    else count.textContent = now.length ? t('Last improvement {ago}', { ago: ago(now[0].at) }) : '';
    badgeText.textContent = n ? t('{improvements} today', numbers) : t('How it\'s built');
    for (const li of rows.values()) li.querySelector('time').textContent = short(li.at);
  }

  async function render() {
    const now = feed.list();
    if (!on || !now.length) return;
    root.hidden = false;
    words();
    if (busy || !open) return; // pictures are fetched only for who sees them
    busy = true;
    // One after the other, oldest first, so that each new one is seen to come in and an old one to go.
    try {
      for (const first = !rows.size; open;) {
        const wanted = feed.list().filter((u) => u.pictures.length).slice(0, ROWS), u = wanted.findLast((w) => !rows.has(w.id));
        const li = u && await row(u);
        await nothingLarge();
        const over = [...rows].filter(([id]) => !wanted.some((w) => w.id === id)).map(([, li]) => li).sort((a, b) => a.at - b.at);
        const old = u ? over.slice(0, Math.max(0, rows.size + 1 - ROWS)) : over;
        if (u) {
          const newer = wanted.slice(0, wanted.indexOf(u)).findLast((w) => rows.has(w.id));
          if (newer) rows.get(newer.id).after(li); else list.prepend(li);
          rows.set(u.id, li);
        }
        for (const o of old) {
          rows.delete(Number(o.dataset.id));
          if (o.contains(document.activeElement)) shrink.focus(); // else the next Enter would land. Now, not after the slide: Chromium sometimes takes the focus from a row that shrinks
          o.inert = true; // nobody goes there any more
        }
        if (u && !first && !still.matches) await slide(li, old);
        for (const o of old) o.remove();
        if (!u) break;
      }
    } finally { busy = false; }
    words();
  }

  async function row(u) {
    const li = el('li'), a = el('a', 'text'), { box, drawn } = pair(u, u.pictures[0], 68, 46), by = el('small'), time = el('time', '', short(u.at));
    li.dataset.id = u.id;
    li.at = u.at;
    a.href = `${PAGE}#u${u.id}`;
    a.target = '_blank';
    a.rel = 'opener';
    time.dateTime = new Date(u.at).toISOString();
    by.append(el('span', '', agentName(u.agent)), time);
    a.append(titleOf('b', u), by);
    if (!isHere(u)) {
      const next = el('em', '', t('in the next version'));
      next.title = t('Finished, but not yet in the game you see here');
      a.append(next);
    }
    li.append(box, a);
    await drawn;
    return li;
  }
  return { follow, turn };
}

function slide(li, old) {
  const timing = { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' };
  const all = [li.animate([{ height: 0, opacity: 0, transform: 'translateX(40px)' }, { height: `${li.offsetHeight}px`, opacity: 1, transform: 'none' }], timing)];
  for (const o of old) all.push(o.animate([{ height: `${o.offsetHeight}px`, opacity: 1 }, { height: 0, opacity: 0 }], timing));
  return Promise.allSettled(all.map((a) => a.finished));
}
