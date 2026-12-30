// What the clue hunt knows and decides, without a page around it: the album, whether the game is on, which clue comes next, and where that is.
// Remembered in this browser only, under the names below. Where storage is switched off everything works the same, for this visit.
const SWITCH = 'g3d-hunt', MET = 'g3d-hunt-met', ALBUM = 'g3d-hunt-album';
export const HINTS = 3;           // texts of a clue. The first is the clue itself
export const FAR = 1000;          // m, some minutes: a clue farther away, or over the river, is offered, not given
const NEARBY = 300, OUTSKIRTS = 400; // m: as near "Take me closer" goes, and where no street is there
const AROUND = 8, STREET = 60;    // ways round a building to look for a place there, and m from each to a street
const CLOSE = 60, APART = 250;    // m: a clue is no nearer than that, the first one and the later ones
const LANDING = 1000;             // m: an easy one this near is the first of all
const BACK = 600;                 // m: farther than this it does not send anybody while a clue closer than APART is left
const RIVER = [[-5000, 2010], [-3950, 1800], [-3250, 1300], [-2900, 880], [-2200, 630], [-1500, 470], [-1150, 340], [-800, 160], [-450, -340], [-100, -740], [250, -1040], [950, -1470], [1300, -1750], [1650, -2130], [1700, -6000]]; // x, z of its middle
const TOWARDS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

/** localStorage, or nothing: a browser may refuse even the question. */
export const browserStore = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* for this visit only */ } },
};

/** Whether a visit begins with the game. The address wins and is not remembered; a browser steered by a test plays only if asked. */
export function startsOn(search, automatic, store) {
  const asked = new URLSearchParams(search);
  if (asked.has('hunt')) return true;
  if (asked.has('explore') || automatic) return false;
  return store.get(SWITCH) !== 'off';
}
export const rememberSwitch = (on, store) => store.set(SWITCH, on ? 'on' : 'off');
/** Whether somebody has asked for a first clue already, and that they have. */
export const hasMet = (store) => store.get(MET) !== null;
export const rememberMet = (store) => store.set(MET, 'yes');

/** The better of two finds of one place: the one with fewer hints, else the earlier. */
const better = (a, b) => (!a || b[0] < a[0] || (b[0] === a[0] && b[1] < a[1]) ? b : a);
const hintsIn = (n) => Number.isInteger(n) && n >= 1 && n <= HINTS;

/** What is in the storage, without whatever makes no sense. */
function read(store) {
  const album = { found: new Map(), hints: new Map(), now: null };
  let saved;
  try { saved = JSON.parse(store.get(ALBUM)); } catch { /* not ours, or broken: an empty album */ }
  for (const [id, find] of Object.entries(saved?.found ?? {})) if (Array.isArray(find) && hintsIn(find[0])) album.found.set(id, [find[0], String(find[1] ?? '')]);
  for (const [id, n] of Object.entries(saved?.hints ?? {})) if (hintsIn(n)) album.hints.set(id, n);
  if (typeof saved?.now === 'string') album.now = saved.now;
  return album;
}

/** The album: found places with the hints each needed (1 to 3) and the day, the hints seen of the others, and the clue one is at. */
export function createAlbum(store) {
  const album = read(store);
  function save() {
    // Another tab may have found something meanwhile, or asked for a hint.
    const other = read(store);
    for (const [id, find] of other.found) album.found.set(id, better(album.found.get(id), find));
    for (const [id, n] of other.hints) album.hints.set(id, Math.max(n, album.hints.get(id) ?? 1));
    for (const id of album.found.keys()) album.hints.delete(id);
    store.set(ALBUM, JSON.stringify({ found: Object.fromEntries(album.found), hints: Object.fromEntries(album.hints), now: album.now }));
  }
  return {
    get now() { return album.now; },
    set now(id) { album.now = id; save(); },
    has: (id) => album.found.has(id),
    /** { hints, day } of a found place, or null. */
    find(id) { const f = album.found.get(id); return f ? { hints: f[0], day: f[1] } : null; },
    hints: (id) => album.hints.get(id) ?? 1,
    see(id, n) { album.hints.set(id, Math.min(HINTS, Math.max(n, this.hints(id)))); save(); },
    add(id, day) {
      album.found.set(id, better(album.found.get(id), [this.hints(id), day]));
      if (album.now === id) album.now = null;
      save();
    },
  };
}

/** Whether a spot is on the northern bank of the river, that of Hisingen. */
export function north(x, z) {
  let i = 1;
  while (i < RIVER.length - 1 && RIVER[i][0] < x) i++;
  const [[ax, az], [bx, bz]] = [RIVER[i - 1], RIVER[i]];
  return z < az + (bz - az) * (x - ax) / (bx - ax);
}

/**
 * The clue to look for next: the nearest that is not found, neither at the very spot nor one that was just put aside; the first of all an easy one if there is one near the landing. Null if all are found.
 * One right here comes before one so far off that somebody would have to come back for it.
 */
export function choose(clues, album, far, aside = new Set()) {
  const left = clues.filter(({ id }) => !album.has(id)).map((clue) => ({ clue, far: far(clue) })).sort((a, b) => a.far - b.far);
  const first = !clues.some(({ id }) => album.has(id)), fresh = left.filter(({ clue }) => !aside.has(clue.id));
  const nearest = (list) => list.find((c) => c.far >= APART && c.far <= BACK) ?? list[0];
  return (first && fresh.find((c) => c.clue.easy && c.far >= CLOSE && c.far <= LANDING)) || nearest(fresh) || nearest(left) || null;
}

/** Whether one can be put down on a street. */
export const stops = ({ level, cls }) => level === 0 && !['motorway', 'trunk', 'steps', 'layby'].includes(cls);
/** Where "Take me closer" ends: a street NEARBY the building at x, z, or in the OUTSKIRTS of it, on its side of the river and rather on the side one comes from. `street(x, z, r)`: the nearest within r, or null. */
export function closer({ x, z }, from, street) {
  const facing = Math.atan2(from.x - x, from.z - z);
  for (const far of [NEARBY, OUTSKIRTS]) for (let i = 0; i < AROUND; i++) {
    const a = facing + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2 * Math.PI / AROUND, spot = street(x + Math.sin(a) * far, z + Math.cos(a) * far, STREET);
    if (spot && north(spot.x, spot.z) === north(x, z)) return spot;
  }
  return null;
}

/** [found, all] of some clues. */
export const progress = (clues, album) => [clues.filter(({ id }) => album.has(id)).length, clues.length];

/** A round number of metres. */
export const roughly = (m) => (m < 100 ? Math.max(10, Math.round(m / 10) * 10) : m < 1000 ? Math.round(m / 50) * 50 : Math.round(m / 100) * 100);
/** One of the eight directions, for a step of dx to the east and dz to the south. */
export const towards = (dx, dz) => TOWARDS[Math.round(Math.atan2(dx, -dz) / (Math.PI / 4) + 8) % 8];
