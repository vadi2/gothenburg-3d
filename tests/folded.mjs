// src/core/folded.js and one-copy.js: numbers that wait folded come back as they were. Without a browser.
import { fold } from '../src/core/folded.js';
import { oneCopy } from '../src/core/one-copy.js';
import { joinWhenRead } from '../src/core/tile-split.js';

let failed = false;
const say = (ok, what) => { failed ||= !ok; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const same = (a, b) => a.constructor === b.constructor && a.length === b.length && a.every((v, i) => v === b[i]);
const corners = (n, [x, y, z], [w, h, d]) => Float32Array.from({ length: n * 3 }, (_, i) => [x, y, z][i % 3] + rnd() * [w, h, d][i % 3]);

// Places
for (const [what, at, size, most] of [
  ['a square 3 km from the middle', [3000, 5, -2700], [250, 60, 250], 0], ['one across the middle', [-120, -9, -130], [250, 90, 250], 6.2e-5],
  ['a large one', [-1700, 0, 1200], [1000, 80, 900], 2.5e-4], ['a flat one', [400, 7, 400], [90, 0, 90], 6.2e-5],
]) {
  const from = corners(9000, at, size), folded = fold('position', from, 3), back = folded();
  let off = 0, up = 0;
  for (let i = 0; i < from.length; i++) {
    const d = Math.abs(back[i] - from[i]);
    if (i % 3 === 1) up = Math.max(up, d); else off = Math.max(off, d);
  }
  say(back.length === from.length && off <= most && up <= 3.1e-5, `${what}: at most ${(off * 1000).toFixed(3)} mm aside and ${(up * 1000).toFixed(3)} mm up or down`);
  say(same(fold('position', back, 3)(), back), '     and not a bit more when folded again');
}
{
  const edge = corners(300, [10, 2, 10], [100, 9, 0]), a = new Float32Array([...edge, -130, 0, 10]), b = new Float32Array([...edge, 60, 0, 230]); // the same 300 corners in two squares
  say(same(fold('position', a, 3)().slice(0, 900), fold('position', b, 3)().slice(0, 900)), 'corners that two squares share stay in one place');
  say(!fold('position', corners(99, [0, 0, 0], [9000, 1, 1]), 3) && !fold('position', new Float32Array([0, NaN, 0, 1, 1, 1]), 3), 'left alone: a shape 9 km wide, and one with a number that is none');
}
// Lists of corners, and four numbers a corner
for (const Type of [Uint16Array, Uint32Array]) {
  const quads = Type.from({ length: 6000 }, (_, i) => Math.floor(i / 6) * 4 + [0, 1, 2, 0, 2, 3][i % 6]), jumps = Type.from(quads, (v, i) => (i % 97 ? v : Math.floor(rnd() * 60000)));
  jumps.set([0, 127, 255, 127, 0, 128, 0, 60000, 59872, 59873]); // to and beyond what a byte holds
  say(same(fold('index', quads)(), quads) && same(fold('index', jumps)(), jumps), `${Type.name}: lists of corners come back as they were`);
  say(!fold('index', Type.from({ length: 999 }, () => Math.floor(rnd() * 60000))), '     one without order is left alone');
}
{
  const normals = Int16Array.from({ length: 4000 }, (_, i) => (i % 4 === 3 ? 32767 : Math.floor(rnd() * 65535) - 32767)), wall = Int16Array.from({ length: 4000 }, (_, i) => i);
  say(same(fold('normal', normals, 4)(), normals) && !fold('aWall', wall, 4), 'normals come back as they were; four numbers that all count are left alone');
  say(!fold('normal', normals.subarray(0, 400), 4), 'a part of a larger array is left alone');
}

// In one-copy.js: who asks gets the numbers, and only what waits is folded
{
  const gl = { deleteBuffer() {}, getParameter: () => ({}), isContextLost: () => false, STATIC_DRAW: 35044 }, once = oneCopy(gl);
  const attribute = (array, itemSize) => ({ array, itemSize, version: 0, usage: 35044, onUpload(fn) { this.onUploadCallback = fn; } });
  const from = corners(9000, [3000, 5, 3000], [200, 0, 200]), kept = from.slice(), list = Uint32Array.from({ length: 30000 }, (_, i) => i), moving = attribute(kept.slice(), 3);
  const geometry = { attributes: { position: attribute(from, 3) }, index: attribute(list.slice(), 1) }, other = { attributes: { position: moving }, index: null };
  once.keep(geometry); once.keep(other);
  moving.version = 1; // a feature has changed it
  const own = moving.array;
  let n = 0;
  while (once.foldNext() && n < 99) n++;
  const folded = (a) => !!Object.getOwnPropertyDescriptor(a, 'array').get;
  say(n === 3 && folded(geometry.attributes.position) && folded(geometry.index) && !folded(moving) && moving.array === own, 'what waits is folded, what changes is not');
  say(same(geometry.attributes.position.array, kept) && same(geometry.index.array, list) && !folded(geometry.index), 'who asks gets the numbers');
  while (once.foldNext());
  const twice = folded(geometry.index);
  void geometry.index.array;
  say(twice && !once.foldNext() && !folded(geometry.index), 'and then they are folded once more, not for ever');
  // The list of a mesh that was cut into squares is only put together when somebody asks (tile-split.js)
  const whole = { attributes: {}, index: attribute(list.slice(), 1) };
  once.keep(whole);
  joinWhenRead(whole.index, [{ array: list.slice(0, 15000) }, { array: list.slice(15000) }]);
  const { get } = Object.getOwnPropertyDescriptor(whole.index, 'array');
  while (once.foldNext());
  say(get && Object.getOwnPropertyDescriptor(whole.index, 'array').get === get, 'a list that takes no memory is not asked for');
  // What comes into reach is unfolded before it is drawn; a list that is only put together when somebody asks is left alone here too
  const near = { attributes: { position: attribute(kept.slice(), 3) }, index: attribute(list.slice(), 1) };
  const first = { attributes: {}, index: attribute(list.slice(), 1) };
  once.keep(first);
  while (once.foldNext());
  once.unfold(first);
  say(!folded(first.index) && !once.foldNext() && !folded(first.index), 'what stands round the start stays unfolded, also while the rest is still being folded');
  once.keep(near);
  while (once.foldNext());
  const waited = folded(near.attributes.position) && folded(near.index);
  once.again(); // the whole city stands
  once.unfold(near); once.unfold(whole);
  say(waited && !folded(near.attributes.position) && !folded(near.index) && same(near.index.array, list) && folded(whole.index), 'what will be drawn soon is unfolded, and nothing else');
  const late = { attributes: {}, index: attribute(list.slice(), 1) };
  once.keep(late);
  say(!once.foldNext() && !folded(late.index), 'what comes after that is not folded');
}
{
  // A start in which a download was given up: nobody says again(), and all the same nothing is folded or kept waiting
  const gl = { deleteBuffer() {}, STATIC_DRAW: 35044 }, once = oneCopy(gl), list = Uint32Array.from({ length: 30000 }, (_, i) => i);
  const make = () => ({ attributes: {}, index: { array: list.slice(), itemSize: 1, version: 0, usage: 35044, onUpload() {} } }), early = make(), late = make();
  once.keep(early);
  once.enough();
  once.keep(late);
  say(!once.foldNext() && [early, late].every((g) => g.index.array.length === 30000 && !Object.getOwnPropertyDescriptor(g.index, 'array').get), 'once the start is over nothing waits to be folded');
}
{
  // A house left behind (near-pieces.js): the card is emptied at once, but not of what somebody may still ask for
  let gone = 0;
  const gl = { deleteBuffer() { gone++; }, getParameter: () => ({}), isContextLost: () => false, STATIC_DRAW: 35044 }, once = oneCopy(gl);
  const drawn = () => { const index = { array: new Uint32Array(30000), itemSize: 1, version: 0, usage: 35044, onUpload(fn) { this.onUploadCallback = fn; } }, g = { attributes: {}, index }, buffer = {}; gl.getParameter = () => buffer; once.keep(g); index.onUploadCallback(); return [g, buffer]; };
  const [, still] = drawn(), [left, buffer] = drawn();
  gl.deleteBuffer(still);
  say(gone === 0, 'the only copy of a shape outlives its dispose()');
  once.forget(left); gl.deleteBuffer(buffer);
  say(gone === 1, 'but not once it is forgotten');
  // Arrays that nobody else has: their memory goes at once, and who asks gets the numbers from the card
  const numbers = Uint32Array.from({ length: 30000 }, (_, i) => i), array = numbers.slice(), index = { array, itemSize: 1, version: 0, usage: 35044, onUpload(fn) { this.onUploadCallback = fn; } };
  gl.bindBuffer = () => {}; gl.getBufferSubData = (_, __, to) => to.set(numbers); gl.getParameter = () => ({});
  once.keep({ attributes: {}, index }, true, true); index.onUploadCallback();
  say(array.length === 0 && same(index.array, numbers), 'an array that is only the card\'s from now on gives its memory back at once');
}
process.exit(failed ? 1 : 0);
