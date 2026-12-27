// The page updates.html: what the agents finished, newest first. Shows the copy made with the last build at once, then asks GitHub,
// and again every few minutes while the page is visible. Everything from GitHub goes in with textContent.
import { lang, t } from '../language/i18n.js';
import sv from '../language/sv.js';
import { agentName } from './agents.js';
import { ago, createFeed, el, plural, titleOf, today } from './feed.js';

window.__inSwedish(sv);

const STEP = 10;
const $ = (id) => document.getElementById(id);

let shownTo = Infinity; // later ones wait behind the "new improvements" button, so that nothing moves while you read
let room = STEP, touched = false;
let only = /^\w+$/.exec(new URLSearchParams(location.search).get('agent') ?? '')?.[0] ?? '';
const wantedId = Number(/^#u(\d+)$/.exec(location.hash)?.[1]); // the game links to one entry; NaN without one
const isWanted = (u) => u.id === wantedId;
let seeking = false;

const feed = createFeed('', { onChange({ restarted }) {
  if (restarted || (!touched && scrollY < 80)) shownTo = Infinity;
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
const GAP = 8, halfWidth = (img) => (img.naturalWidth - GAP) / 2;
/** The frame is 16:9 from the start, so that nothing jumps. A picture of nearly that shape fills it, any other stands in it whole. */
function fit(img, box) {
  const w = halfWidth(img), h = img.naturalHeight, shape = w / h, frame = 16 / 9;
  const fill = shape > 1.45 && shape < 2.1, wide = (shape > frame) !== fill ? 1 : shape / frame; // width of the half, in frames
  box.style.setProperty('--w', wide);
  box.style.setProperty('--full', img.naturalWidth / w);
  box.style.setProperty('--gap', (w + GAP) / w);
  box.style.setProperty('--shape', shape);
}

/** What stands under a picture: the place, as its agent wrote it, and the time and quality. */
const detailOf = (p) => p.detail.replace('highest quality', t('highest quality')); // caption() in parse.js
const captionOf = (p, u) => [p.place || u.title, detailOf(p)].filter(Boolean).join(', ');

function card(u) {
  const article = el('article', 'update'), title = titleOf('h2', u), by = el('p', 'by');
  title.id = `u${u.id}`;
  article.setAttribute('aria-labelledby', title.id);
  by.append(agentButton(u.agent), time(u.at));
  article.append(title, by);
  u.pictures.forEach((p, i) => {
    const pair = el('button', 'pair'), words = el('span', 'place');
    pair.type = 'button';
    pair.setAttribute('aria-label', t('Compare before and after: {place}', { place: captionOf(p, u) }));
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
  const a = el('a', 'visit', t('Ride there'));
  a.href = `./?ride&x=${p.at.x}&z=${p.at.z}`;
  a.setAttribute('aria-label', `${t('Ride there')}: ${captionOf(p, u)}`);
  a.addEventListener('click', () => history.replaceState(null, '', `#u${u.id}`)); // the way back leads to this entry
  return a;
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
  const note = !feed.checked || feed.busy || feed.live || !all.length ? '' : feed.onlyCopy
    ? t('GitHub, where the agents hand in their work, cannot be asked right now. This is the list of {ago}.', { ago: ago(copy.at) })
    : t('GitHub, where the agents hand in their work, cannot be asked right now. This page keeps trying.');
  if ($('note').textContent !== note) $('note').textContent = note;
  fillPicker(all);
  goToWanted(list);
}

/** From the game to one entry: as many are shown as it takes, or fetched if it is older than those here. */
async function goToWanted(list) {
  if (!wantedId || touched) return;
  const target = $(`u${wantedId}`);
  if (target) { target.scrollIntoView({ block: 'start' }); return; } // again when others come in above it, until the visitor takes over
  if (list.some(isWanted)) { room += STEP; render(); return; }
  if (seeking || !feed.checked || feed.busy || feed.from === 0) return;
  seeking = true;
  try { await fetchOlder(() => feed.list().some(isWanted)); } catch { /* the newest are there */ }
}
/** Asks for older ones until there are enough, at most four times. */
async function fetchOlder(enough) {
  for (let page = 0; page < 4 && feed.from > 0 && !enough(); page++) await feed.older();
  render();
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
  try { await fetchOlder(() => count() !== had); }
  catch { $('end').textContent = t('Older ones cannot be fetched right now. Try again in a while.'); }
  button.disabled = false;
  button.textContent = t('Show more');
});
const nodesShown = () => $('list').querySelectorAll('article, li').length;

// --- One picture, large: a line to pull between before and after

const viewer = $('viewer'), stage = viewer.querySelector('.stage'), wipe = $('wipe');
const [imgBefore, imgAfter] = stage.querySelectorAll('img');
let viewed = null, at = 0;
const pull = (to) => { wipe.value = to; stage.style.setProperty('--x', `${wipe.value}%`); wipe.setAttribute('aria-valuetext', t('{percent} percent after', { percent: 100 - Math.round(wipe.value) })); };
function view(update, index) {
  viewed = update; at = index;
  const p = update.pictures[index], many = update.pictures.length > 1;
  $('viewer-place').textContent = captionOf(p, update);
  stage.style.setProperty('--shape', 16 / 9);
  stage.classList.remove('ready');
  imgBefore.src = imgAfter.src = p.src;
  for (const [name, step] of [['previous', -1], ['next', 1]]) {
    const b = viewer.querySelector(`[data-do=${name}]`);
    b.hidden = !many;
    b.disabled = !update.pictures[index + step];
  }
  pull(50);
  if (!viewer.open) { viewer.showModal(); wipe.focus(); history.pushState({ viewer: true }, ''); }
}
// On a phone the back button is how you close a picture.
addEventListener('popstate', () => { if (viewer.open) viewer.close(); });
viewer.addEventListener('close', () => { if (history.state?.viewer) history.back(); });
if (history.state?.viewer) history.replaceState(null, ''); // loaded again with a picture open
imgAfter.addEventListener('load', () => {
  const w = halfWidth(imgAfter);
  stage.style.setProperty('--shape', w / imgAfter.naturalHeight);
  viewer.style.setProperty('--viewer-shape', w / imgAfter.naturalHeight);
  stage.style.setProperty('--full', imgAfter.naturalWidth / w);
  stage.style.setProperty('--gap', (w + GAP) / w);
  stage.classList.add('ready');
});
wipe.addEventListener('input', () => pull(wipe.value));
const pullTo = (e) => { const r = stage.getBoundingClientRect(); pull((e.clientX - r.left) / r.width * 100); };
stage.addEventListener('pointerdown', (e) => { if (e.button) return; stage.setPointerCapture(e.pointerId); pullTo(e); });
stage.addEventListener('pointermove', (e) => { if (stage.hasPointerCapture(e.pointerId)) pullTo(e); });
viewer.addEventListener('click', (e) => {
  const what = e.target.dataset?.do;
  if (what === 'close' || e.target === viewer) viewer.close();
  else if (what) view(viewed, at + (what === 'next' ? 1 : -1));
});

// --- Start

for (const type of ['pointerdown', 'keydown', 'wheel']) addEventListener(type, () => { touched = true; }, { once: true, passive: true });
feed.start();
setInterval(() => { for (const when of document.querySelectorAll('time')) when.textContent = ago(Date.parse(when.dateTime)); }, 30_000);
