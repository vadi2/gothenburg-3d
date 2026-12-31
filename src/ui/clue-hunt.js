// The clue hunt as the rider sees it: a card with a clue, more hints on request, and the moment one stands before the right building. Made when the
// game is on (src/features/clue-hunt.js). What it remembers and which clue comes next: clue-hunt-state.js; the album: clue-hunt-album.js; the
// clues, in both languages: public/data/clues.json. The story of a found building is the card of histories.js, and so is what a wrong one is called.
import { el } from '../../public/updates/feed.js';
import { lang, t } from '../core/i18n.js';
import { button, keepToItself } from './live-feed.js';
import { createAlbumPage, howItWorks, metres, nameOf, stampOf, standing } from './clue-hunt-album.js';
import { GRADES, METAL } from './clue-hunt-stamps.js';
import { choose, closer, FAR, HINTS, north, progress, stops, towards } from './clue-hunt-state.js';
import './clue-hunt.css';

const STILL = 0.5, MOVING = 1.5;   // m/s: standing, and riding: on a phone the card folds
const LOOK = [0, -6, 6, -12, 12, -18, 18], LINE = 2; // degrees beside where one looks, and m between two looks along a line
const BEFORE = 60, SEEN = 200;     // m: at a building, and too far off, but looking at it
const PAST = 3;                    // s after one rode by that "This is it" still means that building
const TOLD = 9;                    // s that an answer stands in the place of the last line
const LINGER = [2, 35, 3];         // s of standing still, m from the building, and how many of LOOK: that is a find without a key
const RODE = 30;                   // m from where the clue was given, for the same
const SAME = 20;                   // m: neither warmer nor colder
const NOTE = 7;                    // s: the note after "Just explore"
const AWAY = 60;                   // m after a find: the next clue
const CIRCLE = 90, ASIDE = 45;     // m: the circle on the map, and how far its middle may be from the building
const TELLS = 100;                 // m: a name on the horizon this near to the building tells which it is
const KEPT = 2500;                 // m: a clue somebody was at, or chose, and is farther away now makes way for another
const RIVER = 2500;                // m that a clue over the river counts as farther
const WIDE = 1000;                 // px: on a screen this wide the story opens by itself

const said = {
  north: () => t('to the north'), 'north-east': () => t('to the north-east'), east: () => t('to the east'), 'south-east': () => t('to the south-east'),
  south: () => t('to the south'), 'south-west': () => t('to the south-west'), west: () => t('to the west'), 'north-west': () => t('to the north-west'),
};

/**
 * `clues`: clues.json; `tales`: what createHistories() returns; `album`: createAlbum(); `leave()`: "Just explore" was pressed; `welcome`: say first what this is,
 * and `begun()`: somebody asked for the first clue.
 * Returns { page, clue, update(dt), show(on, note), told(id), hint(), guess() }.
 */
export function createClueHunt(ctx, { clues, tales, album, leave, welcome, begun }) {
  const { player } = ctx, known = clues.map((clue) => ({ ...clue, place: tales.place(clue.id) })).filter((clue) => clue.place);
  const away = (c) => tales.wallsAway(c.place); // m from the bike
  const across = ({ place: { parts: [{ x, z }] } }) => north(x, z) !== north(player.position.x, player.position.z);
  const effort = (c) => away(c) + (across(c) ? RIVER : 0); // over the river is a journey of its own: offered, not given
  const pick = () => choose(known, album, effort, aside);
  const root = el('section'), head = el('header'), title = el('b'), count = button('count', '', t('Open the album (J)'), () => page.open()), texts = el('div', 'texts'), say = el('p', 'say'), acts = el('div', 'acts'), more = el('div', 'more');
  root.id = 'clue-hunt';
  root.hidden = true;
  root.setAttribute('aria-label', t('Clue hunt'));
  say.setAttribute('role', 'status');
  const aloud = el('p'); // for a screen reader, which reads out what is new in it: a new clue, a hint, a find. There before its first words, or they are missed
  aloud.id = 'clue-hunt-aloud';
  aloud.setAttribute('role', 'status');
  const fold = button('fold', '', '', () => { unfolded = root.classList.contains('folded'); shut = !unfolded; }); // on a phone only: see update()
  fold.append(title);
  head.append(fold, count);
  root.append(head, texts, acts, say, more);
  document.body.append(root, aloud);
  keepToItself(root);
  root.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault(); }); // held down, it does not press the next button, too

  let on = false, clue = null, won = null, offer = null; // the clue one is at; the one just found { clue, x, z }; one that is far away
  let from = null, last = NaN, stood = 0, wait = 0, passed = Infinity, answered = 0, unfolded = false, shut = false, pad = null, note = 0;
  let toStory = null; // the button to the story of what was found: not there while that story is open
  let greeting = welcome && !known.some(({ id }) => album.has(id));
  const aside = new Set();
  const page = createAlbumPage({ clues: known, album, far: away, effort, open: (c) => { tales.tell(c.place); }, take: (c) => { album.now = c.id; consider(c); } });

  // ---------- What the card says
  const key = (letter, onPad) => el('kbd', '', ctx.pad ? onPad : letter);
  /** A button with its key. */
  const act = (text, letter, onPad, run, main = false) => {
    const b = button(main ? 'main' : '', '', '', run);
    b.append(el('span', '', text));
    if (letter) b.append(key(letter, onPad));
    return b;
  };
  /** What is still below the edge. A stamp that comes down counts at its own size. */
  const over = () => (won ? Math.max(...[...texts.children].map((e) => e.offsetHeight)) : texts.scrollHeight - texts.scrollTop) - texts.clientHeight > 2;
  /** Whether all of the clue can be read. On a phone `deep` lets the card down over the buttons above the thumb, which hide meanwhile; what must still be scrolled fades out at its end. */
  function room() {
    root.classList.remove('deep', 'on-below');
    if (over()) root.classList.add('deep');
    root.classList.toggle('on-below', over());
  }
  texts.addEventListener('scroll', () => root.classList.toggle('on-below', over()));
  addEventListener('resize', room);
  new ResizeObserver(() => requestAnimationFrame(room)).observe(texts); // shown again after a story lay over it, or an answer of three lines
  const link = (text, run) => button('link', text, '', run);
  const words = (b) => b.firstChild.textContent; // without its key, which is another on a gamepad
  let heard = []; // the lines read out before
  function read() {
    const lines = [...texts.querySelectorAll('p:not(.where), strong')].map((e) => e.textContent), fresh = lines.filter((line) => !heard.includes(line));
    if (fresh.length) aloud.textContent = fresh.join(' ');
    heard = lines;
  }
  function draw() {
    const keys = root.querySelector(':focus-visible'); // somebody who uses the keyboard: the button they pressed is about to go
    pad = !!ctx.pad;
    const [found, all] = progress(known, album);
    count.textContent = t('{found} of {all}', { found, all });
    count.ariaLabel = `${count.textContent}. ${t('Open the album (J)')}`;
    count.hidden = greeting;
    root.classList.toggle('found', !!won);
    if (greeting) {
      title.textContent = t('Clues');
      texts.replaceChildren(...howItWorks());
      acts.replaceChildren(act(t('Give me a clue'), 'I', 'RS', begin, true));
      more.replaceChildren(link(t('Just explore'), leave));
    } else if (won) drawFind();
    else if (clue) drawClue();
    else if (offer) {
      title.textContent = t('Clue');
      texts.replaceChildren(el('p', 'far'));
      acts.replaceChildren(act(t('Take me closer'), 'I', 'RS', jump, true), act(t('I’ll ride there'), '', '', () => give(offer)));
      more.replaceChildren(...others(), link(t('Just explore'), leave));
      where();
    } else {
      title.textContent = t('All found');
      texts.replaceChildren(el('p', '', t('You have found all {all} buildings. Your album is full.', { all })));
      acts.replaceChildren(act(t('Look at the album'), 'J', '☰', () => page.open(), true));
      more.replaceChildren(link(t('Just explore'), leave));
    }
    if (keys && !keys.isConnected) ([...root.querySelectorAll('.acts button, .more button')].find((b) => words(b) === words(keys)) ?? acts.querySelector('button')).focus();
    read();
    room();
  }
  const left = () => known.filter(({ id }) => !album.has(id)).length;
  const others = () => (left() > 1 ? [link(t('Another clue'), swap)] : []); // of the last one there is no other
  function drawClue() {
    const n = album.hints(clue.id);
    title.textContent = t('Clue');
    texts.replaceChildren(...clue[lang].slice(0, n).map((words, i) => el('p', i ? 'hint' : '', words)));
    if (n > 1) texts.append(el('p', 'where'));
    acts.replaceChildren(act(t('This is it'), 'X', 'LB', guess, true));
    if (n < HINTS) acts.append(act(t('Hint'), 'I', 'RS', hint));
    more.replaceChildren(...others(), link(t('Just explore'), leave));
    where();
  }
  function drawFind() {
    const { hints } = album.find(won.clue.id), picture = el('div', 'stamp'), lines = standing(won.clue, known, album), complete = lines.find(({ mark }) => mark);
    picture.innerHTML = stampOf(won.clue, album.find(won.clue.id));
    if (complete) {
      picture.append(el('div', 'mark'));
      picture.lastChild.innerHTML = complete.mark;
    }
    title.textContent = t('Found');
    const name = el('strong', '', nameOf(won.clue)), words = el('div');
    name.lang = 'sv';
    words.append(name, el('p', '', [t('Not one hint: a gold stamp.'), t('Just one hint: a silver stamp.'), t('With all the hints: a bronze stamp.')][hints - 1]), ...lines.map(({ text, mark }) => el('p', mark ? 'district full' : 'district', text)));
    texts.replaceChildren(picture, words);
    toStory = act(t('Its story'), '', '', (e) => tales.tell(won.clue.place, !e.detail));
    toStory.hidden = tales.tells(won.clue.place);
    acts.replaceChildren(left() ? act(t('Next clue'), 'I', 'RS', next, true) : act(t('Look at the album'), 'J', '☰', () => { next(); page.open(); }, true), toStory);
    more.replaceChildren();
  }
  const direction = ({ place: { parts: [{ x, z }] } }) => said[towards(x - player.position.x, z - player.position.z)]();
  /** The way over the river: the nearest ferry on this side. */
  function overTheRiver() {
    const { x, z } = player.position, off = (b) => Math.hypot(b.x - x, b.z - z);
    const [ferry] = (ctx.boats?.berths ?? []).filter((b) => north(b.x, b.z) === north(x, z)).sort((a, b) => off(a) - off(b));
    return ferry ? t('That is across the river: a ferry goes from {stage}.', { stage: ferry.stage }) : t('That is across the river.');
  }
  /** How far it is from here: of a clue once somebody has asked for a hint, and of one that is far away. */
  function where() {
    const line = texts.querySelector('.where, .far'), it = clue ?? offer;
    if (!line) return;
    const about = { far: metres(away(it)), direction: direction(it) }, text = clue ? t('From here: about {far} {direction}.', about)
      : t('The next clue is {far} away, {direction}.', about) + (across(it) ? ` ${overTheRiver()}` : '');
    if (line.textContent !== text) line.textContent = text;
  }
  /** An answer stands where the last line was, so that the clue stays as it is. */
  function tell(text) {
    say.textContent = text;
    answered = text ? TOLD : 0;
    root.classList.toggle('answered', !!text);
  }

  // ---------- Clues
  const met = () => { if (greeting) { greeting = false; begun(); } };
  function begin() {
    met();
    next();
  }
  function give(next) {
    met(); // taken from the album
    clue = next;
    won = offer = null;
    last = NaN;
    stood = 0;
    passed = Infinity;
    shut = false;
    from = player.position.clone();
    album.now = clue.id;
    tell('');
    draw();
  }
  /** The clue if it is near, or first how far it is and whether to go there by itself. */
  function consider(next) {
    if (ctx.mode === 'ride' && effort(next) <= FAR) { give(next); return; } // in the air nobody knows yet where one lands
    met();
    from ??= player.position.clone();
    won = clue = null;
    offer = next;
    tell('');
    draw();
  }
  /** To a street not far from the clue on offer, and there it is. */
  function jump() {
    if (!riding()) return; // while another place is being prepared nobody can be put down
    const it = offer, spot = closer(it.place.parts[0], player.position, (x, z, r) => ctx.nearestRoad(x, z, r, stops) ?? ctx.minimap?.engine.nearestFar(x, z, r)); // the land round the city has its streets in the map
    if (!spot) { tell(t('The way there isn’t ready yet. Try again in a moment.')); return; }
    aside.clear(); // what was far off when it was put aside may be near there
    ctx.land(spot.x, spot.z, true, spot.along); // the bike is there at once, what stands around it a moment later
    give(it);
  }
  /** The next clue: what the album says one was at, if it is not far, or the nearest. */
  function next() {
    const kept = known.find(({ id }) => id === album.now && !album.has(id));
    if (won) tales.close(); // its story
    won = clue = offer = null;
    const mine = kept && !aside.has(kept.id) && away(kept) <= KEPT, it = mine ? kept : pick()?.clue;
    if (!mine && album.now) album.now = null; // else it would come back once something near is found
    if (it) consider(it);
    else { tell(''); draw(); }
  }
  function swap() {
    const old = clue ?? offer;
    if (!old) return;
    aside.add(old.id);
    const open = known.filter(({ id }) => !album.has(id)), here = open.filter((c) => effort(c) <= FAR), all = (list) => list.every(({ id }) => aside.has(id));
    if (all(open) || (here.length > 1 && all(here))) { aside.clear(); aside.add(old.id); } // once round: they come again
    album.now = null;
    next();
  }
  function hint() {
    if (greeting) { begin(); return; }
    if (won) { next(); return; }
    if (offer) { jump(); return; }
    if (!clue || album.hints(clue.id) >= HINTS) return;
    album.see(clue.id, album.hints(clue.id) + 1);
    tell(album.hints(clue.id) === HINTS ? t('There’s a circle on the map now, too.') : '');
    draw();
    texts.scrollTop = texts.scrollHeight;
  }

  // ---------- Looking at a building
  /** What stands in front, from where one looks: { place, far } of the clue's building if any line meets it, else of the house straight ahead. `lines`: how many of LOOK. */
  function ahead(reach, lines = LOOK.length) {
    const { x, z } = player.position, view = ctx.camera.matrixWorld.elements, facing = Math.atan2(-view[8], -view[10]);
    let other = null;
    for (const degrees of LOOK.slice(0, lines)) {
      const a = facing + degrees * Math.PI / 180, dx = Math.sin(a), dz = Math.cos(a);
      for (let d = 0; d <= reach; d += LINE) {
        const px = x + dx * d, pz = z + dz * d, hit = ctx.blockedAt(px, pz);
        if (!hit) continue;
        const place = tales.owner(px, pz);
        if (place === clue.place) return { place, far: d };
        if (hit.kind !== 'building') continue; // a wall, a kiosk, a fountain: one looks over it
        other ??= { place, far: d };
        break;
      }
    }
    return other;
  }
  /** "This is it": right at any speed, wherever one looks, if the building is near or was a moment ago. */
  function guess() {
    if (!clue) return;
    const far = away(clue);
    if (far <= BEFORE || (passed <= PAST && far <= 2 * BEFORE)) { // not after a flight or a jump on the map
      found();
      return;
    }
    const seen = ahead(SEEN), place = seen?.far <= BEFORE ? seen.place : null;
    if (seen?.place === clue.place) tell(t('You may well be right, but it’s still {far} away.', { far: metres(far) }));
    else tell(`${place ? t('That’s {name}. Not the one.', { name: nameOf({ place }).split(',')[0] }) : t('It isn’t here.')} ${warmer(far)}`);
    last = far;
  }
  function warmer(far) {
    if (Number.isNaN(last)) return t('It’s about {far} from here.', { far: metres(far) });
    if (Math.abs(far - last) < SAME) return t('No warmer, no colder.');
    return far < last ? t('But you’re getting warmer.') : t('And you’re getting colder.');
  }
  function found() {
    const { x, z } = player.position;
    album.add(clue.id, new Date().toLocaleDateString('sv')); // 2026-12-29
    won = { clue, x, z };
    clue = null;
    unfolded = true;
    shut = false;
    tell('');
    if (innerWidth >= WIDE) tales.tell(won.clue.place);
    draw();
    ctx.audio?.stamp(!!root.querySelector('.mark'));
  }

  /** Whether a name on the horizon (skyline.js) would tell the answer. */
  ctx.unnamed = (x, z) => on && !!clue && clue.place.parts.some((p) => Math.hypot(p.x - x, p.z - z) < TELLS);

  // ---------- On the big map: a small stamp where one found something, and a circle once all hints are asked for
  (ctx.mapMarks ??= []).push((g, view) => {
    if (!on) return;
    g.strokeStyle = '#fff'; g.lineWidth = 2;
    for (const { id, place: { parts: [{ x, z }] } } of known) {
      const find = album.find(id);
      if (!find) continue;
      const left = (x - view.x) * view.px - 5, top = (z - view.z) * view.px - 22; // above the sign of a landmark
      g.strokeRect(left, top, 10, 13);
      g.fillStyle = METAL[GRADES[find.hints - 1]];
      g.fillRect(left, top, 10, 13);
    }
    if (!clue || album.hints(clue.id) < HINTS) return;
    const [{ x, z }] = clue.place.parts, turn = [...clue.id].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) % 360; // beside the building, always the same way
    g.beginPath();
    g.arc((x + Math.sin(turn) * ASIDE - view.x) * view.px, (z + Math.cos(turn) * ASIDE - view.z) * view.px, Math.max(CIRCLE * view.px, 14), 0, Math.PI * 2);
    g.fillStyle = '#ffd23e40'; g.fill();
    g.strokeStyle = '#0e1c28'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = '#ffd23e'; g.lineWidth = 3; g.stroke();
  });

  const riding = () => on && ctx.mode === 'ride' && !ctx.covered && !ctx.loading.active;
  return {
    page,
    get clue() { return clue?.id ?? null; },
    /** `note`: say for a moment how to get it back. After that nothing of the game is left on the screen. */
    show(now, saying = false) {
      on = now;
      clearTimeout(note);
      root.hidden = !saying;
      root.className = ''; // draw() and update() put back what holds
      tell('');
      fold.ariaExpanded = 'true';
      head.hidden = acts.hidden = more.hidden = saying;
      if (saying) {
        texts.replaceChildren(el('p', '', t('The clues are off. “Clues” in the menu brings them back.')));
        note = setTimeout(() => { root.hidden = true; }, NOTE * 1000);
      }
      aloud.textContent = '';
      heard = [];
      if (saying) read();
      if (on && from) draw();
      if (!on) page.close();
    },
    /** Somebody opened the card of a building by its sign: that gives the clue away. */
    told(id) {
      if (!on || clue?.id !== id || album.hints(id) >= HINTS) return;
      album.see(id, HINTS);
      tell(t('Well, that sign gives it away: this is the one.'));
      draw();
    },
    hint() { if (riding()) hint(); },
    guess() { if (riding()) guess(); },
    /** Called in every frame while the game is on. */
    update(dt) {
      const hidden = !riding();
      if (root.hidden !== hidden) { root.hidden = hidden; room(); }
      if (hidden) { stood = 0; return; }
      fold.disabled = !document.documentElement.classList.contains('touch'); // there it is only a title
      if (greeting && !from) { from = player.position.clone(); draw(); }
      if (answered > 0 && (answered -= dt) <= 0) { tell(''); room(); }
      if (!greeting && !clue && !won && !offer && (!from || !known.every(({ id }) => album.has(id)))) { from = player.position.clone(); next(); }
      const speed = Math.abs(player.speed);
      stood = speed < STILL ? stood + dt : 0;
      if (speed < STILL && stood > 1) unfolded = false; // folded again at the next ride
      const folded = document.documentElement.classList.contains('touch') && (shut || (speed > MOVING && !unfolded));
      if (root.classList.contains('folded') !== folded) { root.classList.toggle('folded', folded); fold.ariaExpanded = String(!folded); room(); }
      passed += dt;
      if ((wait -= dt) > 0) return;
      wait = 0.25;
      if (pad !== !!ctx.pad) draw();
      if (greeting) return;
      if (won) {
        toStory.hidden = tales.tells(won.clue.place);
        if (Math.hypot(player.position.x - won.x, player.position.z - won.z) > AWAY) { unfolded = false; next(); }
        return;
      }
      where();
      if (offer) {
        if (effort(offer) <= FAR) give(offer);
        else if (offer.id !== album.now && pick().far <= FAR) next(); // one that somebody chose stays
      }
      if (!clue) return;
      if (away(clue) <= BEFORE) passed = 0;
      if (stood > LINGER[0] && player.position.distanceTo(from) > RODE && away(clue) < LINGER[1] && ahead(BEFORE, LINGER[2])?.place === clue.place) found();
    },
  };
}
