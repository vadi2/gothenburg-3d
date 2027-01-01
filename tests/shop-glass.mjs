// The shop windows set before a house have panes: a look of `shops` without `glass` shows what its house has behind it, and only the modern fronts have glass
// down to the pavement there. Without a browser.
// Usage: node tests/shop-glass.mjs
// run-all: 2 s
import { MODERN } from '../src/buildings/styles.js';
import { LOOKS } from '../src/buildings/suburbs.js';

const fronts = Object.entries(LOOKS).flatMap(([name, look]) => (look.art ?? []).filter((a) => a.kind === 'shops').map((a) => ({ name, bare: !a.glass && look.style !== MODERN })));
const bare = [...new Set(fronts.filter((f) => f.bare).map((f) => f.name))];
const ok = fronts.length >= 10 && !bare.length;
console.log(`${ok ? 'ok  ' : 'FAIL'} ${fronts.length} rows of shop windows (at least 10), frames on a bare wall at ${bare.length} houses${bare.length ? `: give their \`shops\` \`glass: 1\`: ${bare.join(', ')}` : ''}`);
process.exit(ok ? 0 : 1);
