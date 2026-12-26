// The links in the texts of "About this building": the list (public/data/history-links.json) against the texts, and which words become links
// (src/ui/history-links.js). No browser and no build. How a card shows them: histories.mjs.  Usage: node tests/history-links.mjs
import { readFileSync } from 'node:fs';
import { linkStory, MOST_LINKS } from '../src/ui/history-links.js';

let failed = 0;
const none = (name, wrong) => { console.log(`${wrong.length ? 'FAIL' : 'ok  '} ${name} ${wrong.slice(0, 8).join(', ')}`); if (wrong.length) failed++; };
const same = (name, got, want) => none(name, JSON.stringify(got) === JSON.stringify(want) ? [] : [`got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`]);

const file = readFileSync('public/data/history-links.json', 'utf8');
const { links } = JSON.parse(file), { histories } = JSON.parse(readFileSync('public/data/histories.json', 'utf8'));
const of = (l) => Object.values(l.url)[0], applies = (l, s) => (!l.only || l.only.includes(s.id)) && !l.not?.includes(s.id);
none('there are links', links.length ? [] : ['none']);
none('one link a line', file.trim().split('\n').length === links.length + 2 ? [] : ['not one item a line']);
none('an address in en, sv or both, with https', links.filter((l) => !Object.keys(l.url).length || Object.entries(l.url).some(([k, u]) => !['en', 'sv'].includes(k) || !u.startsWith('https://'))).map(of));
none('"only" and "not" name texts that are there', links.filter((l) => [...(l.only ?? []), ...(l.not ?? [])].some((id) => !histories.some((s) => s.id === id))).map(of));
// Words that no text holds any more lead nowhere: take them out of the list, or write them as the text now does. No failure: a new text by one and
// a link to its old words by another must not stop main when they meet.
const dead = links.flatMap((l) => ['en', 'sv'].flatMap((lang) => (l[lang] ?? [])
  .filter((words) => !histories.some((s) => applies(l, s) && linkStory(s[lang], [{ [lang]: [words], url: l.url }], { lang, id: s.id }).some((p) => p.url)))
  .map((words) => `${lang} "${words}"`)));
if (dead.length) console.log(`note words in no text any more: ${dead.join(', ')}`);
none('nearly all words are in a text', dead.length > links.length / 10 ? dead : []);
none('every link has words', links.filter((l) => !l.en?.length && !l.sv?.length).map(of));
const cards = histories.flatMap((s) => ['en', 'sv'].map((lang) => ({ name: `${s.id} (${lang})`, text: s[lang], pieces: linkStory(s[lang], links, { lang, id: s.id, sources: s.sources }) })));
none(`no card has more than ${MOST_LINKS} links`, cards.filter((c) => c.pieces.filter((p) => p.url).length > MOST_LINKS).map((c) => c.name));
none('nor one page twice', cards.filter(({ pieces }) => { const urls = pieces.filter((p) => p.url).map((p) => p.url); return new Set(urls).size < urls.length; }).map((c) => c.name));
none('and the text stays as it was', cards.filter((c) => c.pieces.map((p) => p.text ?? p).join('') !== c.text).map((c) => c.name));

// The choosing, on texts of its own.
const link = (words, page, more) => ({ en: [words], url: { en: `https://example.com/${page}` }, ...more });
const found = (text, list, more) => linkStory(text, list, { lang: 'en', id: 'here', ...more }).filter((p) => p.url).map((p) => p.text);
same('whole words only, also beside å, ä, ö, é and a hyphen', found('Örn Ørn Ör Örå éÖr Ör-hus Ör.', [link('Ör', 'a')]), ['Ör']);
same('a genitive with an apostrophe or a colon', found("SKF:s and Ericson's", [link('SKF', 'a'), link('Ericson', 'b')]), ['SKF', 'Ericson']);
same('the longest words win', found('William Chalmers went to Chalmers.', [link('Chalmers', 'school'), link('William Chalmers', 'man')]), ['William Chalmers', 'Chalmers']);
same('the first mention only', linkStory('Haga and Haga', [link('Haga', 'a')], { lang: 'en' }), [{ text: 'Haga', url: 'https://example.com/a' }, ' and Haga']);
same('one page once, whatever the words', found('Kristina, the Queen', [{ en: ['Queen', 'Kristina'], url: { en: 'https://example.com/a' } }]), ['Kristina']);
same('the first four as they stand', found('a b c d e', ['e', 'd', 'c', 'b', 'a'].map((w) => link(w, w))), ['a', 'b', 'c', 'd']);
same('not a page that is a source', found('Haga and Annedal', [link('Haga', 'a'), link('Annedal', 'b')], { sources: [{ url: 'https://example.com/a' }] }), ['Annedal']);
same('"only" and "not"', found('one two', [link('one', 'a', { only: ['there'] }), link('two', 'b', { not: ['here'] })]), []);
same('the other language\'s page, marked', linkStory('Se Haga', [{ sv: ['Haga'], url: { en: 'https://example.com/a' } }], { lang: 'sv' }), ['Se ', { text: 'Haga', url: 'https://example.com/a', hreflang: 'en' }]);
process.exit(failed ? 1 : 0);
