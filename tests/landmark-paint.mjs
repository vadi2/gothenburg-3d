// A landmark's colour keeps its own pattern. The pattern of a wall hangs on its colour, and all landmarks share one list: until 29 December the last file to register '#a9a69e' decided for all,
// so 195 colours drew one house's concrete as another's granite, or stone as plain paint. paint() in src/core/landmark-kit.js now gives a taken colour a hair more or less blue.
// If this fails: paint() must return a colour that nobody else has with another pattern, and houses must draw with what it returns.
// Usage: node tests/landmark-paint.mjs
// run-all: 1 s
import { C, createKit, KIND, kindOf, paint } from '../src/core/landmark-kit.js';

let bad = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) bad++; };
const blue = (hex) => parseInt(hex.slice(5), 16);

const like = ['granite', 'concrete', 'brick', 0, 'wood', 'copper'];
for (const hex of ['#a9a69e', '#123400', '#fefeff']) {
  const got = like.map((k) => paint(hex, k));
  check(got[0] === hex, `${hex}: the first keeps the colour as it is`);
  check(new Set(got).size === like.length, `${hex}: ${like.length} patterns, ${like.length} colours: ${got.join(' ')}`);
  check(got.every((g, i) => kindOf(g) === (like[i] && KIND[like[i]])), `${hex}: each has the pattern it was registered with`);
  check(got.every((g) => /^#[0-9a-f]{6}$/.test(g) && g.slice(0, 5) === hex.slice(0, 5) && Math.abs(blue(g) - blue(hex)) < 8), `${hex}: nobody sees the difference, less than 8 of 255 in the blue`);
  check(like.every((k, i) => paint(hex, k) === got[i]), `${hex}: registered again it comes back the same`);
}
check(paint(C.granite, 'ochre') !== C.granite && kindOf(C.granite) === KIND.granite, 'the palette of the kit keeps its patterns');
// Until 31 December a prism without a colour for its top drew it as the glass of a lit hall: 20 roofs mirrored the sky and glowed at night.
const brick = paint('#8a5a44', 'brick'), p = createKit().parts();
p.prism([[0, 0], [4, 0], [4, 4], [0, 4]], 0, 3, brick);
check(p.merge().attributes.aKind.array.every((k) => k === KIND.brick), 'a prism without a colour for its top is brick all over');
check(kindOf(undefined) === 0, 'no colour has no pattern');
process.exit(bad ? 1 : 0);
