// t('Click a street to ride there') gives that text in the visitor's language. English stands in the code, Swedish in sv.js under the English text.
// With something in it: t('Ride to {street}', { street: 'Avenyn' }). Write the English out inside t('...'), so that tests/language.mjs finds it
// and can say when its Swedish is missing. Which language it is: pick.js.
import sv from './sv.js';

/** 'sv' or 'en'. It never changes while the page is open. English in a worker and in Node, which have no page. */
export const lang = globalThis.document?.documentElement.lang === 'sv' ? 'sv' : 'en';

const told = new Set();
export function t(english, values) {
  let text = english;
  if (lang === 'sv') {
    if (Object.hasOwn(sv, english)) text = sv[english];
    else if (!told.has(english)) { told.add(english); console.warn(`[language] no Swedish for: ${english}`); }
  }
  return values ? text.replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all) : text;
}
