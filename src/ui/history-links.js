// Which words of a story become links (public/data/history-links.json). No three.js and no page here: tests/history-links.mjs reads it in plain Node.

export const MOST_LINKS = 4;

const escape = (words) => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Not \b: it takes å, ä, ö and é for the end of a word.
const wholeWords = (words) => new RegExp(`(?<![\\p{L}\\p{M}\\p{N}-])${escape(words)}(?![\\p{L}\\p{M}\\p{N}-])`, 'gu');
const samePage = (url) => decodeURI(url).toLowerCase();

// The text of one story in pieces: plain strings, and { text, url, hreflang } for links. Joined, the texts are the story again.
// hreflang is only set when the page is in another language than the card.
export function linkStory(text, links, { lang, id, sources = [] }) {
  const own = new Set(sources.map((s) => samePage(s.url))), found = [];
  for (const link of links) {
    if (link.only && !link.only.includes(id)) continue;
    if (link.not?.includes(id)) continue;
    for (const words of link[lang] ?? []) {
      for (const m of text.matchAll(wholeWords(words))) found.push({ start: m.index, end: m.index + words.length, link });
    }
  }
  // Longer words win where two overlap.
  found.sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const taken = [];
  for (const f of found) if (!taken.some((t) => f.start < t.end && t.start < f.end)) taken.push(f);
  const pieces = [], used = new Set();
  let at = 0;
  for (const { start, end, link } of taken.sort((a, b) => a.start - b.start)) {
    const page = link.url[lang] ? lang : Object.keys(link.url)[0], url = link.url[page];
    // Once a card, and not the page the card already lists as a source.
    if (used.size >= MOST_LINKS || used.has(samePage(url)) || Object.values(link.url).some((u) => own.has(samePage(u)))) continue;
    used.add(samePage(url));
    if (start > at) pieces.push(text.slice(at, start));
    pieces.push({ text: text.slice(start, end), url, ...(page !== lang && { hreflang: page }) });
    at = end;
  }
  if (at < text.length) pieces.push(text.slice(at));
  return pieces;
}
