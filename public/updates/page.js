// The page updates.html: what the agents finished, newest first. Shows the copy made with the last build at once, then asks GitHub,
// and again every few minutes while the page is visible. Everything from GitHub goes in with textContent.
import { lang, t } from '../language/i18n.js';
import sv from '../language/sv.js';
import { agentName } from './agents.js';
import { ago, createFeed, el, plural, titleOf, today } from './feed.js';
import { captionOf, compareWords, detailOf, GAP, halfWidth, view } from './viewer.js';

window.__inSwedish(sv);

// Opened from the game, this tab got a copy of its storage, with the mark of a running game (index.html): the next game in this tab would take it for one that crashed.
try { sessionStorage.removeItem('gothenburg3d.running'); } catch { /* no storage, no mark */ }

const STEP = 10;
const $ = (id) => document.getElementById(id);

let shownTo = Infinity; // later ones wait behind the "new improvements" button, so that nothing moves while you read
let room = STEP, touched = false;
let only = /^\w+$/.exec(new URLSearchParams(location.search).get('agent') ?? '')?.[0] ?? '';
const wantedId = Number(/^#u(\d+)$/.exec(location.hash)?.[1]); // the game links to one entry; NaN without one
const isWanted = (u) => u.id === wantedId;
let seeking = false, jumped = false, missing = false; // missing: GitHub was asked, and the wanted one is in no list

const feed = createFeed('', { onChange({ restarted }) {
  if (restarted || (!touched && !jumped && scrollY < 80)) shownTo = Infinity;
  render();
} });

// --- What it looks like

function time(at) {
  const when = el('time', '', ago(at));
  when.dateTime = new Date(at).toISOString();
  when.title = new Date(at).toLocaleString(lang === 'sv' ? 'sv-SE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  return when;
}
function agentButton(id) {
  const b = el('button', 'agent', agentName(id));
  b.type = 'button';
  b.title = t('Show only the work of this agent');
  b.addEventListener('click', () => choose(id, true));
  return b;
}

/** One half of a picture: before on the left, after on the right, 8 pixels between them (scripts/pr-photos.mjs). */
function half(picture, side) {
  const box = el('span', `half ${side}`), img = el('img');
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('load', () => fit(img, box));
  img.addEventListener('error', () => { const pair = box.closest('.pair'); pair.classList.add('lost'); pair.disabled = true; });
  img.src = picture.src;
  box.append(img, el('b', 'tag', side === 'before' ? t('Before') : t('After')));
  return box;
}
/** The frame is 16:9 from the start, so that nothing jumps. A picture of nearly that shape fills it, any other stands in it whole. */
function fit(img, box) {
  const w = halfWidth(img), h = img.naturalHeight, shape = w / h, frame = 16 / 9;
  const fill = shape > 1.45 && shape < 2.1, wide = (shape > frame) !== fill ? 1 : shape / frame; // width of the half, in frames
  box.style.setProperty('--w', wide);
  box.style.setProperty('--full', img.naturalWidth / w);
  box.style.setProperty('--gap', (w + GAP) / w);
  box.style.setProperty('--shape', shape);
}

function card(u) {
  const article = el('article', 'update'), title = titleOf('h2', u), by = el('p', 'by');
  title.id = `u${u.id}`;
  article.setAttribute('aria-labelledby', title.id);
  by.append(agentButton(u.agent), time(u.at));
  article.append(title, by);
  u.pictures.forEach((p, i) => {
    const pair = el('button', 'pair'), words = el('span', 'place');
    pair.type = 'button';
    pair.setAttribute('aria-label', compareWords(p, u));
    words.append(Object.assign(el('span', '', p.place), { lang: 'en' }));
    if (p.detail) words.append(el('small', '', detailOf(p)));
    pair.append(half(p, 'before'), half(p, 'after'), words);
    pair.addEventListener('click', () => view(u, i));
    article.append(pair);
    if (p.at && feed.copy?.built) article.append(visit(u, p));
  });
  return article;
}
/** Into the game, to the street nearest to where the picture was taken. */
function visit(u, p) {
  if (!feed.isLive(u)) return el('p', 'visit', t('Finished, and in the next version of the game'));
  const a = el('a', 'visit', t('Ride there')), away = a.href = `./?ride&x=${p.at.x}&z=${p.at.z}&face`;
  a.setAttribute('aria-label', `${t('Ride there')}: ${captionOf(p, u)}`);
  a.addEventListener('click', () => {
    history.replaceState(null, '', `#u${u.id}`); // the way back leads to this entry
    const game = openGame(u);
    a.href = game ? `${game.location.href.replace(/#.*/, '')}#ride=${p.at.x},${p.at.z}` : away; // no more than the end of its address changes, so it loads nothing: src/features/ride-there.js
    a.target = game?.name ?? '';
  });
  return a;
}
/** The tab of the game this page was opened from, if the city is ready there and has this change. */
function openGame(u) {
  try {
    const game = window.opener;
    if (!game || game.closed || !game.__game?.ready || !(u.at <= Date.parse(game.document.querySelector('meta[name=updates]').content))) return null;
    game.name ||= `gothenburg-3d-${Math.random().toString(36).slice(2)}`; // of its own: a link to a name that two tabs have may lead to the wrong one
    return game;
  } catch { return null; } // it has gone to another site
}
function small(list) {
  const box = el('section', 'small'), ul = el('ul');
  box.append(el('h2', '', t('Without pictures')), ul);
  for (const u of list) {
    const li = el('li');
    li.id = `u${u.id}`;
    li.append(titleOf('span', u), agentButton(u.agent), time(u.at));
    ul.append(li);
  }
  return box;
}

const nodes = new Map(); // so that a picture on the page is never loaded or drawn again
function render() {
  const all = feed.list(), { from, copy, open } = feed;
  if (shownTo === Infinity && all.length) shownTo = all[0].at;
  const mine = all.filter((u) => !only || u.agent === only), list = mine.filter((u) => u.at <= shownTo);

  // Updates without pictures that follow each other share one box, and take little of the room.
  const wanted = [];
  let left = room, group = [];
  const close = () => { if (group.length) wanted.push([`small ${group.map((u) => u.id)}`, small, group]); group = []; };
  let i = 0;
  for (; i < list.length && left > 0.01; i++) {
    const u = list[i];
    if (u.pictures.length) { close(); wanted.push([`card ${u.id} ${feed.copy?.built && feed.isLive(u)}`, card, u]); left--; } else { group.push(u); left -= 0.1; }
  }
  close();
  const box = $('list'), keep = new Set(wanted.map(([key]) => key));
  for (const [key, node] of nodes) if (!keep.has(key)) node.remove();
  let next = box.firstChild;
  for (const [key, make, what] of wanted) {
    let node = nodes.get(key);
    if (!node) nodes.set(key, node = make(what));
    if (node === next) next = next.nextSibling; else box.insertBefore(node, next);
  }

  const waiting = mine.length - list.length;
  $('fresh').hidden = !waiting;
  if (waiting) $('fresh').textContent = t('Show {improvements}', { improvements: plural(waiting, 'new improvement', 'new improvements') });
  $('more').hidden = !all.length || (i >= list.length && from === 0);
  $('end').textContent = all.length && i >= list.length && from === 0 ? (list.length ? t('That is where it began.') : t('Nothing by this agent yet.'))
    : all.length && !list.length ? t('Nothing by this agent lately.') : '';

  const summary = $('summary');
  if (all.length) {
    const { count, more } = today(feed), improvements = plural(count, 'improvement', 'improvements');
    summary.replaceChildren(el('strong', '', more ? t('More than {improvements} today', { improvements }) : t('{improvements} today', { improvements })), t(', the latest '), time(all[0].at), '.');
  } else if (feed.checked && !feed.busy) summary.textContent = t('The improvements cannot be fetched right now. This page keeps trying.');
  const testing = $('testing');
  testing.hidden = !open?.length;
  if (open?.length) {
    testing.firstElementChild.textContent = t('{improvements} being tested now', { improvements: plural(open.length, 'improvement', 'improvements') });
    testing.lastElementChild.replaceChildren(...open.map((u) => { const li = el('li'); li.append(titleOf('span', u), agentButton(u.agent)); return li; }));
  }
  const note = missing ? t('The improvement you were looking for is too old for this list.') : !feed.checked || feed.busy || feed.live || !all.length ? '' : feed.onlyCopy
    ? t('GitHub, where the agents hand in their work, cannot be asked right now. This is the list of {ago}.', { ago: ago(copy.at) })
    : t('GitHub, where the agents hand in their work, cannot be asked right now. This page keeps trying.');
  if ($('note').textContent !== note) $('note').textContent = note;
  fillPicker(all);
  goToWanted(list);
}

/** From the game to one entry: as many are shown as it takes, or fetched if it is older than those here. */
async function goToWanted(list) {
  if (!wantedId || touched) return;
  const at = list.findIndex(isWanted);
  if (at >= STEP && !jumped) { shownTo = list[at].at; jumped = true; render(); return; } // the list begins with it, instead of hundreds above it; the button shows those
  const target = $(`u${wantedId}`);
  if (target) { target.scrollIntoView({ block: 'start' }); return; } // again when others come in above it, until the visitor takes over
  if (at >= 0) { room += STEP; render(); return; }
  if (seeking || !feed.checked || feed.busy) return;
  seeking = true;
  const known = () => feed.list().some(isWanted);
  try { await fetchOlder(known); } catch { seeking = false; return; } // the newest are there; it tries again after the next answer
  missing = feed.live && !known();
  render();
}
/** Asks for older ones until there are enough, at most four times. */
async function fetchOlder(enough) {
  try { for (let page = 0; page < 4 && feed.from > 0 && !enough(); page++) await feed.older(); } finally { render(); } // also with what came before one failed
}

function fillPicker(all) {
  const count = new Map();
  for (const u of all) count.set(u.agent, (count.get(u.agent) ?? 0) + 1);
  if (only && !count.has(only)) count.set(only, 0);
  const select = $('agent'), ids = [...count.keys()].sort((a, b) => /^T/.test(b) - /^T/.test(a) || a.localeCompare(b));
  const now = ids.map((id) => `${id} ${count.get(id)}`).join();
  $('pick').hidden = !all.length;
  if (select.dataset.now === now) return;
  select.dataset.now = now;
  select.replaceChildren(new Option(t('all agents'), ''), ...ids.map((id) => new Option(agentName(id), id)));
  select.value = only;
}

function choose(id, jump) {
  only = id;
  room = STEP;
  $('agent').value = id;
  const url = new URL(location.href);
  if (id) url.searchParams.set('agent', id); else url.searchParams.delete('agent');
  history.replaceState(null, '', url);
  render();
  if (jump) { $('agent').focus({ preventScroll: true }); $('pick').scrollIntoView({ block: 'start' }); }
}
$('agent').addEventListener('change', (e) => choose(e.target.value));
$('fresh').addEventListener('click', () => { shownTo = Infinity; render(); $('list').focus({ preventScroll: true }); $('pick').scrollIntoView({ block: 'start' }); });

$('more').addEventListener('click', async () => {
  const button = $('more'), count = () => feed.list().filter((u) => u.at <= shownTo && (!only || u.agent === only)).length, before = nodesShown();
  room += STEP;
  render();
  if (nodesShown() > before || feed.from === 0) return;
  button.disabled = true;
  button.textContent = t('Fetching older ones…');
  const had = count();
  try { await fetchOlder(() => count() >= had + 5); }
  catch { $('end').textContent = t('Older ones cannot be fetched right now. Try again in a while.'); }
  button.disabled = false;
  button.textContent = t('Show more');
});
const nodesShown = () => $('list').querySelectorAll('article, li').length;

// --- Start

for (const type of ['pointerdown', 'keydown', 'wheel']) addEventListener(type, () => { touched = true; }, { once: true, passive: true });
feed.start();
setInterval(() => { for (const when of document.querySelectorAll('time')) when.textContent = ago(Date.parse(when.dateTime)); }, 30_000);
