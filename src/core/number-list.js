// Numbers for shapes that are built while riding: a list that grows without leaving anything behind. A plain array moves into a larger one again and again, and such large
// pieces are only cleared away by the browser's long collection, which makes every frame of about a second slow. Two thirds of what a landing left behind were such pieces.

const FIRST = 4096, KEPT = 4e6; // numbers in the smallest piece, and in all pieces that wait for the next list: 16 MB at most
const spare = [];               // memory of finished lists, the smallest first
let waiting = 0;                // numbers in it
const EMPTY = new Float32Array(0); // what a list has before its first number

function take(size) {
  const i = spare.findIndex((a) => a.length >= size);
  if (i < 0) return new Float32Array(Math.max(FIRST, 2 ** Math.ceil(Math.log2(size))));
  waiting -= spare[i].length;
  return spare.splice(i, 1)[0];
}
function giveBack(a) {
  if (a === EMPTY || waiting + a.length > KEPT) return;
  waiting += a.length;
  const i = spare.findIndex((b) => b.length >= a.length);
  spare.splice(i < 0 ? spare.length : i, 0, a);
}

export class NumberList {
  #room = EMPTY;
  length = 0;
  push(...numbers) {
    const end = this.length + numbers.length;
    if (end > this.#room.length) this.#grow(end);
    for (let i = 0; i < numbers.length; i++) this.#room[this.length + i] = numbers[i];
    this.length = end;
  }
  #grow(size) {
    const old = this.#room;
    this.#room = take(size);
    this.#room.set(old);
    giveBack(old);
  }
  /** Its numbers, as a Float32Array of their own. The list is empty after that. */
  done() {
    const all = this.#room.slice(0, this.length);
    this.drop();
    return all;
  }
  /** Empties a list whose numbers are not wanted after all. */
  drop() {
    giveBack(this.#room);
    this.#room = EMPTY;
    this.length = 0;
  }
}
