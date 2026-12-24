// The page updates.html: what the agents finished, newest first. Shows the copy made with the last build at once, then asks GitHub,
// and again every few minutes while the page is visible. Everything from GitHub goes in with textContent.
import { AGENTS, agentName } from './agents.js';
import { ago, createFeed, plural, today } from './feed.js';

const STEP = 10;
const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text) e.textContent = text; return e; };

let shownTo = Infinity; // later ones wait behind the "new updates" button, so that nothing moves while you read
let room = STEP, touched = false;
let only = /^\w+$/.exec(new URLSearchParams(location.search).get('agent') ?? '')?.[0] ?? '';
let wantedId = /^#u(\d+)$/.exec(location.hash)?.[1]; // the card in the game links to one update

const feed = createFeed('', { onChange({ restarted }) {
  if (restarted || (!touched && scrollY < 80)) shownTo = Infinity;
  render();
} });

// --- What it looks like

function time(at) {
  const t = el('time', '', ago(at));
  t.dateTime = new Date(at).toISOString();
  t.title = new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  return t;
}
function agentButton(id) {
  const b = el('button', 'agent', agentName(id));
  b.type = 'button';
  b.title = 'Show only the work of this agent';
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
  box.append(img, el('b', 'tag', side === 'before' ? 'Before' : 'After'));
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

function card(u) {
  const article = el('article', 'update'), title = el('h2', '', u.title), by = el('p', 'by');
  title.id = `u${u.id}`;
  article.setAttribute('aria-labelledby', title.id);
  by.append(agentButton(u.agent), time(u.at));
  article.append(title, by);
  u.pictures.forEach((p, i) => {
    const pair = el('button', 'pair'), words = el('span', 'place');
    pair.type = 'button';
    pair.setAttribute('aria-label', `Compare before and after: ${[p.place || u.title, p.detail].filter(Boolean).join(', ')}`);
    words.append(el('span', '', p.place));
    if (p.detail) words.append(el('small', '', p.detail));
    pair.append(half(p, 'before'), half(p, 'after'), words);
    pair.addEventListener('click', () => view(u, i));
    article.append(pair);
  });
  return article;
}
function small(list) {
  const box = el('section', 'small'), ul = el('ul');
  box.append(el('h2', '', 'Without pictures'), ul);
  for (const u of list) {
    const li = el('li');
    li.append(el('span', '', u.title), agentButton(u.agent), time(u.at));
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
    if (u.pictures.length) { close(); wanted.push([`card ${u.id}`, card, u]); left--; } else { group.push(u); left -= 0.1; }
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
  if (waiting) $('fresh').textContent = `Show ${plural(waiting, 'new update')}`;
  $('more').hidden = !all.length || (i >= list.length && from === 0);
  $('end').textContent = all.length && i >= list.length && from === 0 ? (list.length ? 'That is where it began.' : 'Nothing by this agent yet.')
    : all.length && !list.length ? 'Nothing by this agent lately.' : '';

  const summary = $('summary');
  if (all.length) {
    const { count, more } = today(feed);
    summary.replaceChildren(el('strong', '', `${more ? 'More than ' : ''}${plural(count, 'update')} today`), ', the latest ', time(all[0].at), '.');
  } else if (feed.checked && !feed.busy) summary.textContent = 'The updates cannot be fetched right now. This page keeps trying.';
  const testing = $('testing');
  testing.hidden = !open?.length;
  if (open?.length) {
    testing.firstElementChild.textContent = `${plural(open.length, 'change')} being tested now`;
    testing.lastElementChild.replaceChildren(...open.map((u) => { const li = el('li'); li.append(el('span', '', u.title), agentButton(u.agent)); return li; }));
  }
  const note = !feed.checked || feed.busy || feed.live || !all.length ? '' : feed.onlyCopy
    ? `GitHub, where the agents hand in their work, does not answer right now. This is the list of ${ago(copy.at)}.`
    : 'GitHub, where the agents hand in their work, does not answer right now. This page keeps trying.';
  if ($('note').textContent !== note) $('note').textContent = note;
  fillPicker(all);
  const target = wantedId && $(`u${wantedId}`);
  if (target) { wantedId = null; touched = true; target.scrollIntoView({ block: 'center' }); }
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
  select.replaceChildren(new Option('all agents', ''), ...ids.map((id) => new Option(agentName(id), id)));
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
  button.textContent = 'Fetching older ones…';
  const had = count();
  try { for (let page = 0; page < 4 && count() === had && feed.from > 0; page++) await feed.older(); render(); }
  catch { $('end').textContent = 'Older ones cannot be fetched right now. Try again in a while.'; }
  button.disabled = false;
  button.textContent = 'Show more';
});
const nodesShown = () => $('list').querySelectorAll('article, li').length;

// --- One picture, large: a line to pull between before and after

const viewer = $('viewer'), stage = viewer.querySelector('.stage'), wipe = $('wipe');
const [imgBefore, imgAfter] = stage.querySelectorAll('img');
let viewed = null, at = 0;
const pull = (to) => { wipe.value = to; stage.style.setProperty('--x', `${wipe.value}%`); wipe.setAttribute('aria-valuetext', `${100 - Math.round(wipe.value)} percent after`); };
function view(update, index) {
  viewed = update; at = index;
  const p = update.pictures[index], many = update.pictures.length > 1;
  $('viewer-place').textContent = [p.place || update.title, p.detail].filter(Boolean).join(', ');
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
setInterval(() => { for (const t of document.querySelectorAll('time')) t.textContent = ago(Date.parse(t.dateTime)); }, 30_000);
