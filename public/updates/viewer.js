// One picture, large: a line to pull between before and after. The page updates.html opens it, and in the game the card and the pins (src/ui/live-feed.js).
// Its look: viewer.css. Nothing of it is on the page before the first picture is asked for.
import { t } from '../language/i18n.js';
import { el } from './feed.js';

/** One jpg holds both, 8 pixels between them (scripts/pr-photos.mjs). */
export const GAP = 8, halfWidth = (img) => (img.naturalWidth - GAP) / 2;
/** What stands under a picture: the place, as its agent wrote it, and the time and quality. */
export const detailOf = (p) => p.detail.replace('highest quality', t('highest quality')); // caption() in parse.js
export const captionOf = (p, u) => [p.place || u.title, detailOf(p)].filter(Boolean).join(', ');
export const compareWords = (p, u) => t('Compare before and after: {place}', { place: captionOf(p, u) });

let show;
/** Opens the picture of this number, or goes on to it. */
export function view(update, index) { (show ??= createViewer())(update, index); }

function createViewer() {
  const viewer = el('dialog'), place = el('h2'), stage = el('div', 'stage'), wipe = el('input');
  const images = ['is-before', 'is-after'].map((side) => Object.assign(el('img', side), { alt: '' })), [, after] = images;
  const button = (text, act, label) => {
    const b = el('button', '', text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', act);
    return b;
  };
  const steps = [[-1, t('Previous')], [1, t('Next')]].map(([step, text]) => ({ step, b: button(text, () => open(viewed, at + step)) }));
  viewer.id = 'viewer';
  place.id = 'viewer-place';
  viewer.setAttribute('aria-labelledby', place.id);
  wipe.id = 'wipe';
  wipe.type = 'range';
  wipe.setAttribute('aria-label', t('Slide between before and after'));
  stage.append(...images, el('i', 'line'), el('b', 'tag tag-before', t('Before')), el('b', 'tag tag-after', t('After')), el('p', 'lost-words', t('This picture did not load.')));
  const head = el('div', 'viewer-head'), foot = el('div', 'viewer-foot');
  head.append(place, button('✕', shut, t('Close')));
  foot.append(steps[0].b, wipe, steps[1].b);
  viewer.append(head, stage, foot);
  document.body.append(viewer);

  let viewed = null, at = 0, leaving = false; // leaving: history.back() was called, and has not got there yet. On a slow computer the next picture may be open by then
  const pull = (to) => { wipe.value = to; stage.style.setProperty('--x', `${wipe.value}%`); wipe.setAttribute('aria-valuetext', t('{percent} percent after', { percent: 100 - Math.round(wipe.value) })); };
  function open(update, index) {
    viewed = update; at = index;
    const { pictures } = update, p = pictures[index];
    place.textContent = captionOf(p, update);
    stage.style.setProperty('--shape', 16 / 9);
    stage.classList.remove('ready', 'lost');
    for (const img of images) img.src = p.src;
    for (const { step, b } of steps) {
      b.hidden = pictures.length < 2;
      b.disabled = !pictures[index + step];
    }
    pull(50);
    if (!viewer.open) { viewer.showModal(); wipe.focus(); if (!history.state?.viewer) enter(); }
  }
  /** Up to Chrome 153 at least, what is hidden keeps the keyboard until the next frame, and the event comes later too: keys typed until then would be lost. */
  function letGo() { if (viewer.contains(document.activeElement)) document.activeElement.blur(); }
  function shut() { viewer.close(); letGo(); }
  // On a phone the back button is how you close a picture.
  const enter = () => history.pushState({ viewer: true }, '');
  addEventListener('popstate', () => {
    if (leaving) { leaving = false; if (viewer.open) enter(); } else if (viewer.open) shut();
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return; // opened again before this event came
    letGo(); // Escape: the browser closes it by itself
    if (history.state?.viewer && !leaving) { leaving = true; history.back(); }
  });
  after.addEventListener('load', () => {
    const w = halfWidth(after), shape = w / after.naturalHeight;
    stage.style.setProperty('--shape', shape);
    viewer.style.setProperty('--viewer-shape', shape);
    stage.style.setProperty('--full', after.naturalWidth / w);
    stage.style.setProperty('--gap', (w + GAP) / w);
    stage.classList.add('ready');
  });
  after.addEventListener('error', () => stage.classList.add('lost'));
  wipe.addEventListener('input', () => pull(wipe.value));
  const pullTo = (e) => { const r = stage.getBoundingClientRect(); pull((e.clientX - r.left) / r.width * 100); };
  stage.addEventListener('pointerdown', (e) => { if (e.button) return; stage.setPointerCapture(e.pointerId); pullTo(e); });
  stage.addEventListener('pointermove', (e) => { if (stage.hasPointerCapture(e.pointerId)) pullTo(e); });
  viewer.addEventListener('click', (e) => { if (e.target === viewer && e.detail < 2) shut(); }); // beside it, but not with the second half of a double click that opened it
  return open;
}
if (history.state?.viewer) history.replaceState(null, ''); // loaded again with a picture open
