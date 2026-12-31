// Rooms behind the shop windows that modelled houses draw themselves (ctx.modelPanes, from landmarks/facade.js). Their frames, bars and doors stay the model's:
// only the glass gets a room, that of the shop's door too, and a door to the flats the hall with the stairs, a centimetre before the model's own dark pane.
import { hash01 } from '../../core/geo.js';
import { Grid } from '../../core/spatial.js';
import { looksOf } from './atlas.js';
import { TYPES } from './catalog.js';
import { roomNumber } from './rooms.js';

const HAGA = ['kafe', 'second', 'inredning', 'kafe', 'galleri', 'mode', 'bok', 'leksaker', 'blommor', 'restaurang'];
const TOWN = ['mode', 'kafe', 'inredning', 'skor', 'bok', 'optiker', 'restaurang', 'galleri'];
const AVENYN = ['restaurang', 'mode', 'bar', 'kafe', 'mode', 'restaurang', 'optiker', 'snabbmat'];
const LOCAL = ['restaurang', 'frisor', 'kafe', 'livs', 'bar', 'second', 'galleri', 'blommor', 'restaurang', 'bok'];
const EAT = ['restaurang', 'kafe', 'bar'], STAY = ['hotell', 'restaurang'], WORK = ['kontor', 'restaurang', 'galleri'];
/** The modelled houses with shops on the ground floor, and which trades they may have. All others keep their windows as they are: churches, museums, schools and halls have large ones too. */
export const TRADES = {
  'Haga Nygata/Sprängkullsgatan, south corner': HAGA, 'Haga Nygata, south side by Husargatan': HAGA, 'Haga Nygata/Husargatan, north-west corner': HAGA, 'Haga Nygata, south side west of Husargatan': HAGA,
  'Haga Nygata, north side from Skolgatan to Östra Skansgatan': HAGA, 'Haga Nygata, south side from Skolgatan to Östra Skansgatan': HAGA, 'Haga Nygata 25, old free church': ['galleri', 'second'],
  'Haga, block of 1898, west side': HAGA, 'Haga, block of 1898, north-east corner': HAGA, 'Haga, block of 1898, east side': HAGA, 'Haga, block of 1898, south-east corner': HAGA, 'Haga, block of 1898, south side': HAGA,
  'Haga Nygata 15': ['kafe', 'blommor'], 'Södra Allégatan/Husargatan': HAGA, 'Sprängkullsgatan 1': HAGA, 'Sprängkullsgatan 7-13': HAGA,
  'Stora Saluhallen': ['livs', 'bageri', 'kafe', 'blommor', 'livs', 'restaurang'],
  'Centrumhuset': TOWN, 'Corner house on Magasinsgatan': TOWN, 'Stable on Magasinsgatan': ['kafe', 'mode', 'inredning'], 'Hertziahuset': WORK, 'Sveahuset': WORK, 'Hotel Eggers': STAY, 'Göta Källare': ['hotell', 'restaurang', 'bar'], 'Hotel at Kungstorget': STAY,
  'Hernhutaren': ['mode'], 'Offices at Hvitfeldtsplatsen': TOWN, 'Hästkvarnen, offices': WORK, 'Sidenvävaren': TOWN, 'Betlehemskyrkan': LOCAL, 'Kochska huset': EAT, 'Strömshuset': TOWN, 'Södra Hamngatan 45': TOWN, 'Palacehuset': TOWN, 'Merkurhuset, the new part': WORK,
  'Kungsportsavenyn 3-17': AVENYN, 'Kungsportsavenyn 4-14': AVENYN, 'Kungsportsavenyn 16': AVENYN, 'Kungsportsavenyn 21-25': AVENYN, 'Kungsportsavenyn 24-34': AVENYN, 'Kungsportsavenyn 27': AVENYN, 'Kungsportsavenyn 29-35': AVENYN,
  'Valandhuset': AVENYN, 'Västra Hamngatan, the bank of 1971': TOWN, 'Centralstationen': ['restaurang', 'kafe', 'restaurang', 'bok'], 'Järntorgsgatan 2 to 6': WORK,
  'Vasaplatsen 1': LOCAL, 'Vasaplatsen 3': LOCAL, 'Vasaplatsen 6': LOCAL, 'Tomtehuset': LOCAL,
  'Vasagatan, corner house with the dome': LOCAL, 'Vasagatan, brick corner house with dark eaves': LOCAL,
  'Haga, brick block with round towers': LOCAL, 'Haga, middle house of the first block': LOCAL, 'Haga, corner house with white dormers': LOCAL,
  'Haga, long brick house on Linnégatan': LOCAL, 'Haga, corner house with two turrets': LOCAL, 'Järntorget, brown brick corner house': EAT, 'Fjärde Långgatan, house with the spire': LOCAL, 'Första Långgatan, corner house with the round tower': LOCAL,
  'Barken, corner of Tredje Långgatan': ['restaurang'], 'Järntorget, white house of 1861': EAT, 'Järntorget 6': EAT, 'Clarion Hotel Draken': ['hotell', 'restaurang', 'bar'],
  'Old fire station, Nordhemsgatan': EAT, 'Workshop of 1898, Nordhemsgatan': EAT, 'Kaparen': LOCAL, 'Brf Sydney': ['livs'], 'Habitat, Masthuggskajen': ['kontor', 'kafe'],
  'Våghuset and Brick Studios': WORK, 'Green slab on Första Långgatan': ['restaurang', 'mode', 'kontor', 'inredning'], 'Stuveriet, the tower': ['kafe', 'kontor'], 'Stuveriet, the low house': ['restaurang'],
  'Linnégatan 5 to 7, Linneaborg': LOCAL, 'Linnégatan 23 to 33': LOCAL, 'Linnégatan 32, shops': LOCAL, 'Linnégatan 37': LOCAL, 'Linnégatan 40, corner of Djupedalsgatan': LOCAL, 'Linnégatan 42': LOCAL, 'Linnégatan 44': LOCAL,
  'Linnégatan 48': LOCAL, 'Linnégatan 50': LOCAL, 'Linnégatan 52': LOCAL, 'Linnégatan, the house of 1968': LOCAL, 'Linnégatan and Olivedalsgatan, house of 1985': LOCAL,
  'Prinsgatan 3 to 7 and Nordhemsgatan 35, 1907': LOCAL, 'Nordhemsgatan 29, 1907': LOCAL,
  'Kastellgatan, corner of Risåsgatan': LOCAL, 'Kastellgatan, the cream house and the tan one': LOCAL, 'Kastellgatan, the houses over rough stone': LOCAL,
  'Övre Husargatan, round corner of 1904': LOCAL, 'Övre Husargatan 27': LOCAL, 'Brunnsgatan, flats over the shops': LOCAL, 'Brunnsgatan, shops under the vaults': LOCAL, 'Dragonen': LOCAL, 'Dragonen, the wing by Pilgatan': LOCAL, 'Restaurant terrace at Skansberget': ['restaurang'],
  'Linnéplatsen, the curved house of 1985': LOCAL, 'Malmgården, Linnéplatsen': LOCAL, 'Kiosk in the old station, Linnéplatsen': ['kafe'], 'Western pavilion, Järntorget': ['kafe'], 'Eastern pavilion, Järntorget': ['kafe'],
  'Grönsakstorget, café square': ['kafe', 'blommor'], 'Nordstan': TOWN.filter((t) => t !== 'galleri'), 'Lilla Bommen 6': WORK, 'Pagoden': WORK, 'Block of flats, Bohusgatan': LOCAL, 'Parking house, Heden': ['cykel', 'snabbmat', 'livs'], 'Market hall, Vågmästareplatsen': ['livs', 'bageri', 'kafe', 'blommor'],
  'Shop hall, Eriksberg west': ['livs', 'mode', 'jarn', 'apotek', 'kafe'], 'Shop hall, Eriksberg east': ['mode', 'leksaker', 'livs', 'blommor'],
  'Kvillebäcken\'s tower, Gustaf Dalénsgatan': LOCAL, 'Kämpegatan 3': WORK, 'Restaurant by the pool': ['restaurang'],
  'Guldhedstorget, restaurant': ['restaurang'], 'Brunnsbotorget, hall': ['livs'], 'Hotel in the printing house': [...STAY, 'kafe'], 'Park hotel': STAY,
  'Petrol station by Kallebäcksmotet, shop': ['livs'], 'Petrol station on Vänortsgatan, shop': ['livs'],
};
const GAP = 1.5, SAME = 3, WIDEST = 9, HIGHEST = 5; // m: the most wall between two windows of one shop, the same where a name on the wall says that it is one, the widest shop, the tallest window
const PLANE = 0.6; // m: glass of one wall stands at most this far before or behind the rest
/** Houses without flats: every door leads into the same rooms as the windows, not to stairs. */
const NO_FLATS = new Set(['Centralstationen', 'Restaurant by the pool', 'Guldhedstorget, restaurant', 'Kiosk in the old station, Linnéplatsen', 'Western pavilion, Järntorget', 'Eastern pavilion, Järntorget', 'Merkurhuset, the new part', 'Kaparen', 'Hernhutaren', 'Stable on Magasinsgatan', 'Haga Nygata 25, old free church', 'Västra Hamngatan, the bank of 1971']);
const PUBLIC = (of) => TRADES[of].includes('hotell') || NO_FLATS.has(of);
const HALL = 2.4; // m: how wide the hall behind a door to the flats is
const SEEN = 2.3, ROOM = 2.8; // m: up to here a room is drawn as it is; the taller part of a window shows the rest of it, drawn out
const ARC = [0, 1, 2, 3, 4, 5].map((i) => Math.sin((i * Math.PI) / 12)); // heights in an arch at which its strips meet

/** Finds the rooms; yields now and then. {  x, y, z, nx, nz, w, type, seed, look, level, stairs, windows: [{ u, w, y, h, spring, out }] }, u = metres along the wall from (x, z), y above the floor. `shops`: those that stand there already. */
export function* displaysOf(ctx, shops) {
  const walls = new Map(), rooms = [], known = new Grid(20), entries = new Grid(20), note = (s) => known.insert(s, s.x, s.z, s.x, s.z); // known: shops and rooms
  shops.forEach(note);
  for (const { x, z, nx, nz, door } of ctx.modelShops ?? []) if (door !== undefined) { const e = { x: x + nz * door, z: z - nx * door, nx, nz }; entries.insert(e, e.x, e.z, e.x, e.z); } // the shop's own door, open or to let
  yield;
  let n = 0;
  for (const p of ctx.modelPanes ?? []) {
    if (!TRADES[p.of] || p.h > HIGHEST) continue;
    if (++n % 50 === 0) yield;
    const d = p.x * p.nx + p.z * p.nz, u = p.x * p.nz - p.z * p.nx, away = (s) => Math.abs((s.x - p.x) * p.nx + (s.z - p.z) * p.nz);
    // A door counts as a whole: what its glass shows is decided from its middle, `mid`, and it is never cut in two.
    const [off, wide] = p.door ?? [0, p.w], mid = u - off, mx = p.x - p.nz * off, mz = p.z + p.nx * off, along = (s) => Math.abs((s.x - mx) * p.nz - (s.z - mz) * p.nx), faces = (s) => s.nx * p.nx + s.nz * p.nz > 0.95 && away(s) < 1.6;
    const at = known.near(mx, mz, 7).find((s) => faces(s) && along(s) < s.w / 2);
    if (at && !at.house?.model) continue; // a front of its own stands before it
    const stairs = Boolean(p.door) && !PUBLIC(p.of) && !entries.near(mx, mz, 2).some((e) => faces(e) && along(e) < 1);
    const key = `${stairs},${p.of},${Math.round(Math.atan2(p.nz, p.nx) * 60)}`;
    if (!walls.has(key)) walls.set(key, []);
    const planes = walls.get(key);
    let wall = planes.find((w) => Math.abs(w.d - d) < PLANE);
    if (!wall) planes.push(wall = { d, panes: [] });
    wall.panes.push({ ...p, u, mid, from: mid - wide / 2, to: mid + wide / 2, stairs, named: stairs ? undefined : at });
  }
  for (const { panes } of [...walls.values()].flat()) {
    yield;
    panes.sort((a, b) => a.mid - b.mid || a.u - b.u);
    let group = [];
    const close = () => { if (group.length) { const room = roomOf(ctx, group, known); rooms.push(room); if (!room.stairs) note(room); } group = []; };
    for (const p of panes) {
      const [first, last] = [group[0], group.at(-1)], sill = p.door ? undefined : group.findLast((q) => !q.door)?.y;
      if (last && (p.from - last.to > (p.stairs ? 0.1 : p.named ? SAME : GAP) || p.to - first.from > WIDEST || Math.abs(p.y - (sill ?? p.y)) > 0.5 || p.named !== last.named)) close();
      group.push(p);
    }
    close();
  }
  return rooms;
}

/** One shop behind neighbouring windows. */
function roomOf(ctx, group, known) {
  const [first] = group, { nx, nz, of, named, stairs } = first, from = first.from, to = Math.max(...group.map((p) => p.to)), mid = (from + to) / 2;
  const x = first.x + nz * (mid - first.u), z = first.z - nx * (mid - first.u), seed = Math.round(x * 10) + ',' + Math.round(z * 10);
  const ground = ctx.heightAt(x + nx * 0.6, z + nz * 0.6), y = Math.max(ground, Math.min(...group.map((p) => p.y - (p.door ? 1 : 0.75)))); // the floor
  const room = { x, y, z, nx, nz, seed, stairs, level: (u, d) => ctx.heightAt(x + nz * u + nx * d, z - nx * u + nz * d) - y,
    windows: group.map((p) => ({ u: p.u - mid, w: p.w, y: p.y - y, h: p.h, spring: p.spring, out: (p.x - x) * nx + (p.z - z) * nz + 0.012 })) };
  if (stairs) return { ...room, w: Math.max(to - from, HALL), type: 'hotell', look: looksOf(TYPES.hotell.front)[0] }; // lit all night, as a hotel is; its picture is not used
  const near = known.near(x, z, 16).filter((o) => Math.hypot(o.x - x, o.z - z) < 16), mix = TRADES[of], start = Math.floor(hash01('d' + seed) * mix.length);
  const pick = (list, taken) => list.find((v) => !near.some((o) => taken(o) === v)) ?? list[0]; // not what a neighbour has already
  const type = named?.type ?? pick([...mix.slice(start), ...mix.slice(0, start)], (o) => o.type), looks = looksOf(TYPES[type].front), k = Math.floor(hash01('l' + seed) * looks.length);
  return { ...room, w: Math.max(to - from, group.every((p) => p.door) ? 3 : 0), type, look: named?.look ?? pick([...looks.slice(k), ...looks.slice(0, k)], (o) => o.look) };
}

/** Draws the glass of one room into `t`. `cell`: its picture in the atlas; the pane's shader takes `room` apart, see shops.js. */
export function addDisplay(t, s, cell, { late, night, light }, group) {
  const top = Math.max(ROOM, ...s.windows.map((p) => p.y + p.h)), flip = hash01('m' + s.seed) < 0.5;
  const drawn = (y) => (y <= SEEN ? Math.max(0, y) : SEEN + (y - SEEN) * (ROOM - 0.02 - SEEN) / (top - SEEN));
  const uv = (u, y) => { const a = u / s.w + 0.5; return [cell[0] + (cell[2] - cell[0]) * (flip ? 1 - a : a), cell[1] + (cell[3] - cell[1]) * drawn(y) / ROOM]; };
  t.frame(s); t.door = [s.w, s.w]; // the door is the model's: things may stand anywhere
  for (const p of s.windows) {
    const head = p.y + p.h, spring = p.y + (p.spring ?? p.h), arc = head - spring;
    const half = (y) => (y > spring ? Math.sqrt(Math.max(0, 1 - ((y - spring) / arc) ** 2)) : 1) * p.w / 2; // an arch, round or flattened, over the straight part
    // Level strips, one for each bend in drawn(): below the floor, up to SEEN, and over it. And those of the arch.
    const cuts = [...new Set([p.y, ...[0, SEEN, ...(p.spring === undefined ? [] : ARC.map((a) => spring + arc * a))].filter((y) => y > p.y && y < head).sort((a, b) => a - b), head])];
    for (let i = 1; i < cuts.length; i++) {
      const y0 = cuts[i - 1], y1 = cuts[i], w0 = half(y0), w1 = half(y1), l0 = p.u - w0, r0 = p.u + w0, l1 = p.u - w1, r1 = p.u + w1;
      t.quad([[l0, y0, p.out], [r0, y0, p.out], [r1, y1, p.out], [l1, y1, p.out]], light, [...uv(l0, y0), ...uv(r0, y0), ...uv(r1, y1), ...uv(l1, y1)], night || 0.8 * late, roomNumber(s, flip, group));
    }
  }
}
