// Turns GitHub's list of pull requests into what updates.html shows, and nothing else: no other text of a pull request leaves this file.
// Used by the page and by scripts/updates-copy.mjs. All of it is data from outside: put it on a page with textContent only.
export const REPO = 'vadi2/gothenburg-3d';
const PICTURES = `https://raw.githubusercontent.com/${REPO}/`;

/** "claude/t07-roofs" and "t27-film" are T07 and T27; the coordinator has a branch name of its own. */
export function agentOf(branch) {
  const number = /^(?:claude\/)?t(\d{2})(?!\d)/i.exec(branch)?.[1];
  return number ? `T${number}` : branch.startsWith('mdlt/quirky-galileo-') ? 'coordinator' : 'other';
}

/** Without "(T07 round 3)" at the end or "T04 round 2:" at the start. */
export function plainTitle(title) {
  const plain = title.replace(/\s*\([^()]*\bT\d{2}\b[^()]*\)/g, '').replace(/^T\d{2}\b[^:]{0,20}:\s*/, '').trim() || title;
  return plain[0].toUpperCase() + plain.slice(1);
}

/** The address if it is a picture of this repository, else null. */
export function pictureUrl(text) {
  let url;
  try { url = new URL(text).href; } catch { return null; }
  return url.startsWith(PICTURES) ? url : null; // after URL has worked out any "/../"
}

/** "Before and after: Avenyn, Cinematic, 19:15" → { place: 'Avenyn', detail: '19:15, highest quality' } */
export function caption(alt) {
  const detail = [];
  const place = alt.replace(/^Before and after:?\s*/i, '')
    .replace(/,\s*(Standard|Cinematic)\b/i, (all, level) => { if (/cinematic/i.test(level)) detail.push('highest quality'); return ''; })
    .replace(/,\s*(\d{1,2}:\d{2})\b/, (all, time) => { detail.unshift(time); return ''; }).trim();
  return { place, detail: detail.join(', ') };
}

export function picturesOf(body) {
  const found = [], seen = new Set();
  for (const [, alt, address] of (body ?? '').matchAll(/!\[([^\]]*)\]\(\s*([^\s)]+)[^)]*\)/g)) {
    const src = pictureUrl(address);
    if (src && !seen.has(src)) { seen.add(src); found.push({ src, ...caption(alt) }); }
  }
  return found;
}

const own = (pull) => pull.head?.repo?.full_name === REPO;
const brief = (pull) => ({ id: pull.number, title: plainTitle(pull.title), agent: agentOf(pull.head.ref) });

/** Finished ones. `from`: everything merged after this moment is in the list, if it was sorted by its last change. */
export function readClosed(pulls, perPage) {
  return {
    updates: pulls.filter((p) => p.merged_at && own(p)).map((p) => ({ ...brief(p), at: Date.parse(p.merged_at), pictures: picturesOf(p.body) })),
    from: pulls.length < perPage ? 0 : Math.min(...pulls.map((p) => Date.parse(p.updated_at))),
    scanned: pulls.length,
  };
}
export const readOpen = (pulls) => pulls.filter((p) => own(p) && !p.draft).map(brief);

export const closedUrl = (perPage, page = 1) => `https://api.github.com/repos/${REPO}/pulls?state=closed&base=main&sort=updated&direction=desc&per_page=${perPage}&page=${page}`;
export const openUrl = `https://api.github.com/repos/${REPO}/pulls?state=open&base=main&per_page=100`;
