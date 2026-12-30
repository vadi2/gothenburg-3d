// The album of the clue hunt: a page over the game with a place for every stamp, by district or by theme. A found stamp opens the story of its
// building; an empty place gives its clue. A <dialog>: Escape closes it, and the game hears no key meanwhile (src/core/keys.js).
import { el } from '../../public/updates/feed.js';
import { lang, t } from '../core/i18n.js';
import { button } from './live-feed.js';
import { progress, roughly } from './clue-hunt-state.js';
import { GRADES, postmark, stamp } from './clue-hunt-stamps.js';

/** In the order of the album. The names of districts are Swedish for everybody. */
const GROUPS = {
  area: [['nord', () => 'Nordstaden'], ['inom', () => 'Inom Vallgraven'], ['avenyn', () => t('Around Avenyn')], ['haga', () => 'Haga'], ['linne', () => 'Linnéstaden'], ['masthugget', () => t('Masthugget and Majorna')], ['vast', () => t('West and southwest')], ['syd', () => t('South of the centre')], ['ost', () => t('East of the centre')], ['hisingen', () => 'Hisingen']],
  theme: [['church', () => t('Houses of prayer')], ['trade', () => t('Trade and markets')], ['crown', () => t('Crown and defence')], ['stage', () => t('Stage and sport')], ['sea', () => t('Ships and the sea')], ['daily', () => t('Everyday life')], ['learn', () => t('Museums and learning')]],
};

/** How far one is with the district of a clue, and that its theme is complete: [{ text, mark }], and the postmark of what is complete. */
export function standing(clue, clues, album) {
  const line = (by) => {
    const of = clues.filter((c) => c[by] === clue[by]), [found, all] = progress(of, album), district = GROUPS[by].find(([id]) => id === clue[by])[1](), full = found === all;
    return { mark: full && markOf(of, district, album), text: full ? t('{district}: all {all} found', { district, all }) : t('{district}: {found} of {all}', { district, found, all }) };
  };
  const area = line('area'), theme = line('theme');
  return theme.mark ? [area, theme] : [area];
}

/** What the game is, in a few words: before the first clue, and in the album. */
export const howItWorks = () => [el('strong', 'ask', t('How well do you know Gothenburg?')),
  el('p', '', t('The houses here have stories to tell. We give you a piece of one, and you go and find the house. Think you’re there? Press “This is it”.')),
  el('p', '', t('Get it right and it goes in your album!'))];

/** The stamp of a found clue, as SVG. */
export const stampOf = (clue, { hints }) => stamp(clue, clue.place.story.years.en ?? clue.place.story.years, GRADES[hints - 1]);

/** Without what its story says in brackets; Slottsskogsobservatoriet is wider than its stamp and may break, the numbers of Haga Nygata 11–15 may not. */
export const nameOf = ({ place }) => place.story.name.replace(/ \(.*\)$/, '').replace(/(skogs(?=o)|bergs(?=teatern))/, '$1\u00ad').replace('–', '\u2060–\u2060');

/** The day of a find, "29 Dec 2026"; nothing if the storage has something else there. */
const dayOf = ({ day }) => (/^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) ? new Date(`${day}T12:00`).toLocaleDateString(lang === 'sv' ? 'sv' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/** The postmark of a complete district or theme, with the day of its last find. */
const markOf = (clues, name, album) => postmark(name, t('All {all}', { all: clues.length }), clues.map(({ id }) => album.find(id)).sort((a, b) => (a.day < b.day ? -1 : 1)).map(dayOf).filter(Boolean).at(-1) ?? '');

/** A distance in words. */
export function metres(m) {
  const round = roughly(m);
  return round < 1000 ? `${round} m` : `${(round / 1000).toLocaleString(lang)} km`;
}

/** `far(clue)`: metres from the bike; `effort(clue)`: more if the river is between. `open(clue)`: show the story. `take(clue)`: that is the clue now. */
export function createAlbumPage({ clues, album, far, effort, open, take }) {
  let dialog = null, by = 'area';
  const tabs = [['area', () => t('By district')], ['theme', () => t('By theme')]];

  function build() {
    dialog = el('dialog');
    dialog.id = 'clue-album';
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // beside the page
    dialog.addEventListener('close', () => { if (document.activeElement !== document.body) document.activeElement.blur(); }); // the keys are the game's again
    document.body.append(dialog);
  }
  function draw() {
    const [found, all] = progress(clues, album), head = el('header'), name = el('h2', '', t('Your album')), bar = el('div', 'bar'), choice = el('div', 'tabs'), shut = button('shut', '×', t('Close (Esc)'), () => dialog.close());
    name.id = 'clue-album-name';
    name.tabIndex = -1;
    name.autofocus = true; // not the first button: it would look chosen
    dialog.setAttribute('aria-labelledby', name.id);
    bar.append(el('i'));
    bar.firstChild.style.width = `${100 * found / all}%`;
    choice.append(...tabs.map(([id, words]) => {
      const b = button('', words(), '', () => { by = id; draw(); dialog.scrollTop = 0; dialog.querySelector('.tabs [aria-pressed=true]').focus(); });
      b.setAttribute('aria-pressed', String(by === id));
      return b;
    }));
    head.append(name, el('span', 'sum', t('{found} of {all}', { found, all })), shut, bar, choice);
    const body = el('div', 'groups');
    const how = el('details'), legend = el('p', 'legend', t('No hints gives a gold stamp, one a silver one, and all of them bronze.'));
    how.append(el('summary', '', t('How does this work?')), ...howItWorks());
    body.append(legend, how);
    const groups = GROUPS[by].map(([id, words]) => ({ words, of: clues.filter((clue) => clue[by] === id) })).filter(({ of }) => of.length), left = ({ of }) => of.filter(({ id }) => !album.has(id)), nearest = (g) => Math.min(...left(g).map(effort));
    if (by === 'area') groups.sort((a, b) => nearest(a) - nearest(b)); // the district with the nearest place to find comes first
    groups.sort((a, b) => !left(a).length - !left(b).length); // the full ones last
    body.append(...groups.map(({ of, words }) => group(of, words())));
    dialog.replaceChildren(head, body);
  }
  function group(of, name) {
    const [found, all] = progress(of, album), rank = (c) => (album.has(c.id) ? -1 : far(c)), box = el('section', found === all ? 'full' : ''), title = el('h3', '', name), list = el('ul');
    title.append(el('span', '', found === all ? t('complete') : t('{found} of {all}', { found, all })));
    list.append(...of.toSorted((a, b) => rank(a) - rank(b)).map((clue) => { const li = el('li'); li.append(album.has(clue.id) ? pressed(clue) : empty(clue)); return li; }));
    if (found === all) {
      const mark = el('li', 'mark');
      mark.ariaHidden = 'true'; // the title says it
      mark.innerHTML = markOf(of, name, album);
      list.append(mark);
    }
    box.append(title, list);
    return box;
  }
  function pressed(clue) {
    const b = button('stamp', '', '', () => { dialog.close(); open(clue); }), name = el('span', '', nameOf(clue));
    const find = album.find(clue.id);
    b.innerHTML = stampOf(clue, find);
    name.lang = 'sv';
    b.append(name, el('small', '', dayOf(find)));
    b.title = t('Read its story');
    return b;
  }
  function empty(clue) {
    const now = album.now === clue.id, b = button('empty', '', '', () => { dialog.close(); take(clue); });
    b.append(el('b', '', '?'), el('span', '', now ? t('Your clue now') : t('{far} away', { far: metres(far(clue)) })));
    b.title = now ? t('Back to this clue') : t('Take this clue');
    return b;
  }

  return {
    open() {
      if (!dialog) build();
      if (dialog.open) return;
      dispatchEvent(new Event('blur')); // whatever is held down is let go
      draw();
      dialog.showModal();
      dialog.scrollTop = 0;
    },
    close() { dialog?.close(); },
  };
}
