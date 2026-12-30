// The latest updates, kept complete: the copy made with the build, joined with what GitHub says now. For updates.html and the card in the game.
import { t } from '../language/i18n.js';
import { closedUrl, openUrl, pictureUrl, readClosed, readOpen } from './parse.js';

const EVERY = 5 * 60_000, LIVE = 30, OLDER = 50;
// GitHub answers 60 questions an hour for one address. All pages of the game in this browser together stay below that.
const HOUR = 3600_000, MOST = 50, ASKED = 'updates-asked';
let asked = [];
function mayAsk() {
  try { asked = JSON.parse(localStorage.getItem(ASKED)) ?? []; } catch { /* no storage: this page counts for itself */ }
  asked = asked.filter((t) => t > Date.now() - HOUR);
  if (asked.length >= MOST) return false;
  asked.push(Date.now());
  try { localStorage.setItem(ASKED, JSON.stringify(asked)); } catch { /* as above */ }
  return true;
}

/** Not fetch(): the game counts those, and would hold a landing until GitHub has answered (src/core/loading.js). */
function get(url, timeout, fresh) {
  return new Promise((resolve, reject) => {
    const r = new XMLHttpRequest();
    r.open('GET', url);
    r.responseType = 'json';
    r.timeout = timeout;
    if (fresh) r.setRequestHeader('Cache-Control', 'no-cache'); // only for our own server: GitHub would first be asked whether it is allowed
    r.onload = () => resolve(r);
    r.onerror = r.ontimeout = () => reject(new Error(`no answer from ${new URL(url, location).host}`));
    r.send();
  });
}

/**
 * `base`: address of the folder that holds updates.json. `tested`: also ask what is being tested now. `needsCopy`: stay silent if the
 * build has none. `wanted()`: whether anyone is looking; nothing is asked otherwise.
 */
export function createFeed(base, { onChange, every = EVERY, tested = true, needsCopy = false, wanted = () => !document.hidden }) {
  const known = new Map(); // id -> update
  let scanned = 0; // how far down GitHub's list `from` is
  let busy = false, notBefore = 0;
  let doneAt = 0; // when the list was last complete at its new end: the last answer, or the copy
  const feed = {
    from: Infinity, // everything merged after this moment is known
    copy: null, open: null, checked: 0, live: false,
    get busy() { return busy; },
    /** Whether the list is still the one of the copy. */
    get onlyCopy() { return doneAt === feed.copy?.at; },
    /** Whether it is in the game that is published beside this list (scripts/updates-copy.mjs). */
    isLive: (u) => u.at <= feed.copy?.built,
    /** Newest first, with none missing between them. */
    list: () => [...known.values()].filter((u) => u.at >= feed.from).sort((a, b) => b.at - a.at || b.id - a.id),
    older, start, again,
  };

  function learn(part) {
    for (const u of part.updates) known.set(u.id, u);
    if (part.from < feed.from) { feed.from = part.from; scanned = Math.max(scanned, part.scanned); }
    // The copy joins on once the answers reach back to when it was made.
    const { copy } = feed;
    if (copy && feed.from <= copy.at && copy.from < feed.from) { feed.from = copy.from; scanned = Math.max(scanned, copy.scanned); }
  }

  async function ask(url) {
    if (Date.now() < notBefore || !mayAsk()) throw new Error('GitHub has been asked often enough for now');
    const answer = await get(url, 20_000);
    if (answer.status === 403 || answer.status === 429) {
      const reset = Number(answer.getResponseHeader('x-ratelimit-reset')) * 1000, wait = Number(answer.getResponseHeader('retry-after')) * 1000;
      notBefore = Math.max(Date.now() + (wait || 60_000), answer.getResponseHeader('x-ratelimit-remaining') === '0' ? reset : 0);
    }
    if (answer.status !== 200 || !Array.isArray(answer.response)) throw new Error(`GitHub answered ${answer.status}`);
    return answer.response;
  }

  async function look() {
    if (busy) return;
    busy = true;
    feed.checked = Date.now();
    let restarted = false;
    try {
      const [closed, testing] = await Promise.allSettled([ask(closedUrl(LIVE)), tested ? ask(openUrl) : null]);
      if (testing.value) feed.open = readOpen(testing.value);
      feed.live = closed.status === 'fulfilled';
      if (feed.live) {
        const parts = [readClosed(closed.value, LIVE)], gap = () => feed.from !== Infinity && parts.at(-1).from > doneAt;
        await saved; // so that it is known how far back to ask
        // More was merged since the last time than fits in one answer: ask further back until the two meet, before anything on the page changes.
        try { for (let page = 1; gap() && page <= 3; page++) parts.push(await page50(page)); } catch { /* with what there is */ }
        if (gap()) { feed.from = Infinity; scanned = 0; restarted = true; } // away for too long: start again from the top
        parts.forEach(learn);
        doneAt = feed.checked;
      }
    } finally { busy = false; }
    onChange({ restarted });
  }

  const page50 = async (page) => ({ ...readClosed(await ask(closedUrl(OLDER, page)), OLDER), scanned: page * OLDER });
  /** Asks for the next ones further back. */
  async function older() {
    const part = await page50(Math.floor(scanned / OLDER) + 1);
    scanned = Math.max(scanned, part.scanned);
    learn(part);
  }

  let saved = null;
  async function readCopy() {
    const { status, response: copy } = await get(`${base}updates.json`, 8000, true);
    if (status !== 200 || !Array.isArray(copy?.updates)) return; // built without one
    for (const u of copy.updates) {
      u.pictures = u.pictures.filter((p) => pictureUrl(p.src));
      if (!known.has(u.id)) known.set(u.id, u);
    }
    feed.copy = copy;
    feed.open ??= copy.open;
    if (feed.from === Infinity) { feed.from = copy.from; scanned = copy.scanned; doneAt = copy.at; }
    onChange({ copy: true });
  }

  let timer = 0;
  /** Done when the copy has been read, or did not come: then it may be called again. */
  function start() {
    saved = readCopy().catch(() => {});
    if (needsCopy) saved.then(again); else look();
    if (!timer) {
      timer = setInterval(again, 30_000);
      document.addEventListener('visibilitychange', again);
    }
    return saved;
  }
  /** Asks if it is time to. */
  function again() {
    if ((!needsCopy || feed.copy) && wanted() && Date.now() - feed.checked >= every) look();
  }
  return feed;
}

// --- What both use

export function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}
/** The title of a change: written by an agent, and always in English. */
export const titleOf = (tag, u) => Object.assign(el(tag, '', u.title), { lang: 'en' });
/** plural(3, 'improvement', 'improvements'): "3 improvements", or what sv.js has for that word. */
export const plural = (n, one, more) => `${n} ${n === 1 ? t(one) : t(more)}`;
/** "5 minutes ago"; short: "5 min ago". */
export function ago(at, short = false) {
  const minutes = Math.max(0, Math.round((Date.now() - at) / 60_000));
  if (minutes < 1) return t('just now');
  if (minutes < 60) return t('{time} ago', { time: short ? `${minutes} min` : plural(minutes, 'minute', 'minutes') });
  if (minutes < 60 * 24) return t('{time} ago', { time: plural(Math.round(minutes / 60), 'hour', 'hours') });
  return t('{time} ago', { time: plural(Math.round(minutes / 60 / 24), 'day', 'days') });
}
/** The changes since midnight, and whether there may be more than are known. */
export function today(feed) {
  const midnight = new Date().setHours(0, 0, 0, 0), list = feed.list().filter((u) => u.at >= midnight);
  return { count: list.length, agents: new Set(list.map((u) => u.agent).filter((a) => a !== 'other')).size, more: feed.from > midnight };
}
