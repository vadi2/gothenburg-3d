// The WebGPU renderer's watch on the card (src/webgpu/pace.js): a card that stops without a word is noticed, a slow one, a page that waits for nothing and a computer that has slept are left alone.
import { createWatch } from '../src/webgpu/pace.js';

let failed = 0;
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); failed += !ok; };
/** After how many questions it says that the card has stopped; 0: never. pictures(i), waits(i): what is so at question i. */
const after = (pictures, waits = () => true, most = 100) => { const watch = createWatch(10); for (let i = 1; i <= most; i++) if (watch(pictures(i), waits(i))) return i; return 0; };

check(after((i) => 60 * i) === 0, 'a card that draws');
check(after((i) => Math.floor(i / 9)) === 0, 'one that takes nine seconds for a picture');
check(after((i) => Math.min(i, 20)) === 30, 'one that stops after the 20th: noticed ten seconds later');
check(after(() => 0) === 11, 'one that has never finished a picture');
check(after(() => 7, () => false) === 0, 'nobody waits for a picture: hidden, loading or standing still');
check(after(() => 7, (i) => i % 10 !== 0) === 0, 'the page is hidden in between: it begins again');
process.exit(failed ? 1 : 0);
