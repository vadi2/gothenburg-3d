// What the card (live-card.js) and the pins (change-pins.js) share: one list of changes, asked for once, and how a change looks.
import { ago, createFeed, el } from '../../public/updates/feed.js';
import { compareWords, GAP, halfWidth, view } from '../../public/updates/viewer.js';
import { t } from '../core/i18n.js';
import { openDialog } from '../core/keys.js';
import '../../public/updates/viewer.css';

const EVERY = 3 * 60_000, PATIENCE = 4000; // ms between two questions; ms to wait for a picture
export const PAGE = `${import.meta.env.BASE_URL}updates.html`;
/** When the last change in this very build was merged. updates.json may already be of a newer one. */
const BUILT = Date.parse(document.querySelector('meta[name=updates]')?.content);
export const isHere = (u) => u.at <= BUILT;

let feed = null;
const members = new Set();
/** One feed for all. A member is { onChange(), wanted() }: GitHub is asked while one of them is looked at. */
export function joinFeed(member) {
  members.add(member);
  queueMicrotask(() => member.onChange());
  return feed;
}
/** Before the first joinFeed(). Fails without the copy made with the build, and may be tried again. */
export async function loadFeed() {
  feed ??= createFeed(import.meta.env.BASE_URL, {
    onChange: tell,
    every: EVERY, tested: false, needsCopy: true, wanted: () => !document.hidden && [...members].some((m) => m.wanted()),
  });
  await feed.start();
  if (!feed.copy) throw new Error('updates.json did not come');
}
/** Waits until no large picture is open: till then what it was opened from stays, and so the keyboard finds its way back. */
export async function nothingLarge() {
  for (let dialog; (dialog = openDialog());) await new Promise((r) => { dialog.addEventListener('close', r, { once: true }); });
}
async function tell() {
  await nothingLarge();
  for (const m of members) try { m.onChange(); } catch (err) { console.warn('[live-feed]', err); } // one that fails must not silence the others
}

export const short = (at) => ago(at, true);

export function button(className, text, label, act) {
  const b = el('button', className, text);
  b.type = 'button';
  if (label) { b.title = label; b.setAttribute('aria-label', label); }
  b.addEventListener('click', act);
  return b;
}

/** After a click the keys are the game's again. */
function letGo(root) { if (root.contains(document.activeElement)) document.activeElement.blur(); }

/** Enter would also land and the wheel also zoom. */
export function keepToItself(root) {
  root.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') e.stopPropagation(); });
  root.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  root.addEventListener('click', (e) => { if (e.detail) letGo(root); });
}

/** Before and after next to each other, each w × h pixels; a click shows them large. `drawn` is done when they show, failed, or take too long: a slow picture comes in later. */
export function pair(update, picture, w, h) {
  const box = button('pair', '', compareWords(picture, update), (e) => {
    if (e.detail) letGo(box); // or the keyboard would come back to it
    dispatchEvent(new Event('blur')); // whatever is held down is let go: nobody steers behind the picture
    view(update, update.pictures.indexOf(picture));
  }), images = [['before', t('before')], ['after', t('after')]].map(([side, name]) => {
    const half = el('span', side), img = el('img');
    half.style.cssText = `width: ${w}px; height: ${h}px`;
    img.alt = '';
    img.src = picture.src;
    half.append(img, el('i', '', name));
    box.append(half);
    return img;
  });
  const ready = Promise.all(images.map((img) => img.decode())).then(() => images.forEach((img, i) => fit(img, i, w, h))).catch(() => box.classList.add('lost'));
  return { box, drawn: Promise.race([ready, new Promise((r) => { setTimeout(r, PATIENCE); })]) };
}

/** Each half fills its frame from the middle. */
function fit(img, right, W, H) {
  const w = halfWidth(img), s = Math.max(W / w, H / img.naturalHeight), from = right ? w + GAP : 0;
  Object.assign(img.style, { width: `${img.naturalWidth * s}px`, left: `${W / 2 - (from + w / 2) * s}px`, top: `${(H - img.naturalHeight * s) / 2}px` });
}
