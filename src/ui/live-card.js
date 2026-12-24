// "Being built right now": the newest changes to this game, each with a small picture before and after. Shrinks to a badge while riding and on small
// screens. Everything from GitHub goes in with textContent (public/updates/parse.js reads it).
import { agentName } from '../../public/updates/agents.js';
import { ago, createFeed, plural, today } from '../../public/updates/feed.js';
import './live-card.css';

const ROWS = 3, EVERY = 3 * 60_000, NOW = 2 * 3600_000; // the last change is no older than NOW: "right now"
const PAGE = `${import.meta.env.BASE_URL}updates.html`;
const el = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text) e.textContent = text; return e; };
const short = (at) => ago(at).replace(/minutes?/, 'min');
const button = (className, text, label, act) => {
  const b = el('button', className, text);
  b.type = 'button';
  if (label) { b.title = label; b.setAttribute('aria-label', label); }
  b.addEventListener('click', act);
  return b;
};

export function createLiveCard() {
  const roomy = matchMedia('(min-width: 860px) and (min-height: 600px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = el('aside');
  root.id = 'live-card';
  root.setAttribute('aria-label', 'What is being built');
  root.hidden = true;
  const badge = button('badge', '', '', (e) => { show(true); if (!e.detail) shrink.focus(); });
  const badgeText = el('span');
  badge.append(el('i', 'dot'), badgeText);
  badge.setAttribute('aria-expanded', 'false');
  const card = el('div', 'card'), head = el('header'), name = el('strong'), count = el('p', 'count'), list = el('ul'), all = el('a', 'all', 'See every change, before and after');
  const shrink = button('', '–', 'Make this small', (e) => { show(false); if (!e.detail) badge.focus(); });
  head.append(el('i', 'dot'), name, shrink, button('', '×', 'Close for good', close));
  all.href = PAGE;
  all.target = '_blank';
  card.append(head, count, list, all);
  root.append(badge, card);
  document.body.append(root);
  // Enter would also land, and the wheel also zoom.
  root.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') e.stopPropagation(); });
  root.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  root.addEventListener('click', (e) => { if (e.detail) document.activeElement?.blur(); }); // after a click the keys are the game's again

  let open = false, mode = null, closed = false, busy = false;
  const rows = new Map(); // id -> li, as they stand in the list
  const feed = createFeed(import.meta.env.BASE_URL, { onChange: render, every: EVERY, tested: false, needsCopy: true, wanted: () => open && !document.hidden });
  feed.start();
  const ticking = setInterval(() => { if (open) words(); }, 30_000);

  function show(on) {
    open = on;
    root.classList.toggle('open', on);
    if (on) { feed.again(); render(); }
  }
  /** Called in every frame. */
  function follow(now) {
    if (now === mode) return;
    mode = now;
    show(mode === 'fly' && roomy.matches && !document.documentElement.classList.contains('touch'));
  }
  function close() {
    closed = true;
    try { localStorage.setItem('gothenburg3d.closedLive', '1'); } catch { /* then until the next visit */ }
    feed.stop();
    clearInterval(ticking);
    root.remove();
    document.documentElement.classList.remove('live-card');
  }

  function words() {
    const now = feed.list(), { count: n, agents, more } = today(feed), right = now.length && Date.now() - now[0].at < NOW;
    name.textContent = right ? 'Being built right now' : 'Still being built';
    root.classList.toggle('now', !!right);
    count.textContent = n ? `${more ? 'More than ' : ''}${plural(n, 'change')} today by ${more ? 'at least ' : ''}${plural(agents, 'agent')}` : now.length ? `Last change ${ago(now[0].at)}` : '';
    badgeText.textContent = n ? `${plural(n, 'change')} today` : 'How it\'s built';
    for (const li of rows.values()) li.lastElementChild.querySelector('time').textContent = short(li.at);
  }

  async function render() {
    const now = feed.list();
    if (closed || !now.length) return;
    root.hidden = false;
    document.documentElement.classList.add('live-card'); // the plain link gives way
    words();
    if (busy || !open) return; // pictures are fetched only for who sees them
    busy = true;
    // One after the other, oldest first, so that each new one is seen to come in.
    try {
      const wanted = () => feed.list().filter((u) => u.pictures.length).slice(0, ROWS), first = !rows.size;
      for (let u; open && !closed && (u = wanted().reverse().find((w) => !rows.has(w.id)));) {
        const li = await row(u);
        if (closed) return;
        rows.set(u.id, li);
        const after = [...list.children].find((other) => other.at < u.at) ?? null;
        list.insertBefore(li, after);
        const old = [...list.children].slice(ROWS);
        for (const o of old) rows.delete(Number(o.dataset.id));
        if (!first && !still.matches) await slide(li, old);
        for (const o of old) o.remove();
      }
    } finally { busy = false; }
    if (!closed) words();
  }

  async function row(u) {
    const li = el('li'), a = el('a'), pair = el('span', 'pair'), text = el('span', 'text'), by = el('small'), time = el('time', '', short(u.at));
    li.dataset.id = u.id;
    li.at = u.at;
    a.href = `${PAGE}#u${u.id}`;
    a.target = '_blank';
    time.dateTime = new Date(u.at).toISOString();
    by.append(el('span', '', agentName(u.agent)), time);
    text.append(el('b', '', u.title), by);
    if (feed.published(u) === false) {
      const next = el('em', '', 'in the next version');
      next.title = 'Finished, but not yet in the game you see here';
      text.append(next);
    }
    a.append(pair, text);
    li.append(a);
    const images = ['before', 'after'].map((side) => {
      const half = el('span', side), img = el('img');
      img.alt = '';
      img.src = u.pictures[0].src;
      half.append(img, el('i', '', side));
      pair.append(half);
      return img;
    });
    try { await Promise.all(images.map((img) => img.decode())); fit(images[0], false); fit(images[1], true); } catch { pair.classList.add('lost'); }
    return li;
  }
  return { follow };
}

/** One jpg holds both, 8 pixels between them (scripts/pr-photos.mjs): each half fills its frame from the middle. */
function fit(img, right) {
  const W = 68, H = 46, w = (img.naturalWidth - 8) / 2, s = Math.max(W / w, H / img.naturalHeight), from = right ? w + 8 : 0;
  Object.assign(img.style, { width: `${img.naturalWidth * s}px`, left: `${W / 2 - (from + w / 2) * s}px`, top: `${(H - img.naturalHeight * s) / 2}px` });
}

function slide(li, old) {
  const timing = { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' };
  const all = [li.animate([{ height: 0, opacity: 0, transform: 'translateX(40px)' }, { height: `${li.offsetHeight}px`, opacity: 1, transform: 'none' }], timing)];
  for (const o of old) all.push(o.animate([{ height: `${o.offsetHeight}px`, opacity: 1 }, { height: 0, opacity: 0 }], timing));
  return Promise.allSettled(all.map((a) => a.finished));
}
