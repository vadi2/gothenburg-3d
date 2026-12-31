// Solar panels read off the aerial photo (src/buildings/panels.js, districts/solar-west.js, grimmered-solar.js, grimmered-panels.js, grimmered-estates.js and skar-panels.js): a field lies on one slope, every line of
// the lists still finds its house, and every house in them gets its panels in the game. And how houses and their steps stand on a slope. Without a browser, in a few seconds.
// Usage: node tests/solar-panels.mjs
// run-all: 2 s
import { readFileSync } from 'node:fs';
import { FLOORS as FLOORS_ERIKSBERG } from '../src/buildings/districts/eriksberg.js';
import { FLOORS as FLOORS_HOSPITAL } from '../src/buildings/districts/south-of-the-hospital.js';
import { PANELS as BRUNNSBO } from '../src/buildings/districts/brunnsbo.js';
import FLOORS_NORTH from '../src/buildings/districts/floors-grimmered.js';
import FLOORS_TUVE from '../src/buildings/districts/floors-tuve.js';
import FLOORS_SOUTH from '../src/buildings/districts/floors-grimmered-south.js';
import FLOORS_WEST from '../src/buildings/districts/floors-grimmered-west.js';
import { FLOORS as FLOORS_HISINGEN, HEIGHTS } from '../src/buildings/districts/hisingen-floors.js';
import { FLOORS as FLOORS_HARASGATAN } from '../src/buildings/districts/harasgatan.js';
import { FLOORS as FLOORS_KUNGSHOJD } from '../src/buildings/districts/kungshojd.js';
import { FLOORS as FLOORS_SKANSTORGET } from '../src/buildings/districts/skanstorget.js';
import { FLOORS as FLOORS_OTTERHALLAN } from '../src/buildings/districts/otterhallan.js';
import { FLOORS as FLOORS_SOLVADERSBYN } from '../src/buildings/districts/svarte-mosse.js';
import { FLOORS as FLOORS_MORS_BACKE } from '../src/buildings/districts/mors-backe.js';
import { FLOORS as FLOORS_BROSTROM } from '../src/buildings/districts/brostrom.js';
import { FLOORS as FLOORS_GODHEMS_BACKE } from '../src/buildings/districts/godhems-backe.js';
import { FLOORS as FLOORS_BORGEN } from '../src/buildings/districts/borgen.js';
import { FLOORS as FLOORS_KAPTENSGATAN } from '../src/buildings/districts/amiralitetsgatan.js';
import { FLOORS as FLOORS_MAJNABBE } from '../src/buildings/districts/majnabbe.js';
import { FLOORS as FLOORS_HANGMATTAN } from '../src/buildings/districts/hangmattan-west.js';
import { FLOORS as FLOORS_MASTHUGGET } from '../src/buildings/districts/masthugget-heights.js';
import { FLOORS as FLOORS_FIXFABRIKEN } from '../src/buildings/districts/fixfabriken.js';
import { FLOORS as FLOORS_LINNEFABRIKEN } from '../src/buildings/districts/linnefabriken.js';
import { FLOORS as FLOORS_MAJORNA } from '../src/buildings/districts/majorna-roofs.js';
import { FLOORS as FLOORS_MEASURED } from '../src/buildings/districts/majorna-measured.js';
import { FLOORS as FLOORS_SPANJOLETTEN } from '../src/buildings/districts/spanjoletten.js';
import FLOORS_MOLNDAL from '../src/buildings/districts/floors-molndal.js';
import FLOORS_GULDHEDEN from '../src/buildings/districts/floors-guldheden.js';
import FLOORS_NORRA from '../src/buildings/districts/floors-norra-guldheden.js';
import { FLOORS as FLOORS_SKAR, PANELS as LONG_HOUSE } from '../src/buildings/districts/skar-floors.js';
import { boxMiddle, houseAt } from '../src/buildings/districts/settle.js';
import { gabledRoof, houseFrame } from '../src/buildings/gables.js';
import { drawSolar, solarFields } from '../src/buildings/panels.js';
import { BAY_BIAS, bayIn, DOOR_SHIFT } from '../src/buildings/styles.js';
import { terrainField } from '../src/core/terrain-mesh.js';
import { inflate } from '../src/core/unpack.js';
import { roofAt, roofPlanes } from '../src/buildings/roofs.js';
import { clearOf, inside, orient, signedArea, toSegment } from '../src/buildings/shapes.js';
import { PANELS as KROKSLATT } from '../src/buildings/districts/krokslatt-roofs.js';
import { PANELS as HOGSBO_TOPS } from '../src/buildings/districts/hogsbo-tops.js';
import { HOUSES as FLOORS_KROKSLATT } from '../src/buildings/districts/krokslatt-ground.js';
import { TileBuffer } from '../src/buildings/tile-buffer.js';
import FLOORS_SKAR_NORTH from '../src/buildings/districts/floors-skar-north.js';
import { FLOORS as FLOORS_KRISTINEDAL } from '../src/buildings/districts/kristinedal.js';
import { FLOORS as FLOORS_TORPA_EAST } from '../src/buildings/districts/torpa-floors.js';
import FLOORS_KARRALUND from '../src/buildings/districts/floors-karralund.js';
import FLOORS_KAVEROS from '../src/buildings/districts/floors-kaveros.js';
import { TORP_FLOORS } from '../src/buildings/districts/karralund.js';
import FLOORS_DELSJON from '../src/buildings/districts/floors-delsjon.js';
import { FLOORS as FLOORS_KALLTORP } from '../src/buildings/districts/kalltorp-floors.js';
import { FLOORS as FLOORS_LANSMANSGARDEN } from '../src/buildings/districts/lansmansgarden-west.js';
import { FLOORS as FLOORS_DECKS } from '../src/buildings/districts/biskopsgarden-decks.js';
import FLOORS_GARAGES from '../src/buildings/districts/floors-garages.js';
import { FLOORS as FLOORS_FREDRIKSKULLE } from '../src/buildings/districts/fredrikskulle.js';
import { FLOORS as FLOORS_LACKAREBACK } from '../src/buildings/districts/lackareback-rest.js';
import { FLOORS as FLOORS_OSTRA_BERGSJON } from '../src/buildings/districts/ostra-bergsjon.js';
import { FLOORS as FLOORS_VANORTSGATAN } from '../src/buildings/districts/vanortsgatan.js';
import { FLOORS as FLOORS_LANDALA } from '../src/buildings/districts/landala.js';
import { FLOORS as FLOORS_KROKSLATT_NORTH } from '../src/buildings/districts/krokslatt-north-homes.js';
import { FLOORS as FLOORS_HOGSBO_ROOFS } from '../src/buildings/districts/hogsbo-roofs.js';
import { STACKS } from '../src/buildings/districts/karralund-stacks.js';
import { PANELS as TYNNERED } from '../src/buildings/districts/tynnered-solar.js';
import { PANELS as WEST } from '../src/buildings/districts/solar-west.js';
import { PANELS as NORTH } from '../src/buildings/districts/grimmered-solar.js';
import { PANELS as SOUTH } from '../src/buildings/districts/grimmered-panels.js';
import { SOUTH_PANELS as SOUTHERNMOST } from '../src/buildings/districts/grimmered-south.js';
import { ESTATE_PANELS as ESTATES } from '../src/buildings/districts/grimmered-estates.js';
import { NORTH_WEST_PANELS as NORTH_WEST } from '../src/buildings/districts/grimmered-north-west.js';
import { BLACK_ROW_PANELS as BLACK_ROWS } from '../src/buildings/districts/grimmered-black-rows.js';
import { VILLA_PANELS as VILLAS } from '../src/buildings/districts/grimmered-villas.js';
import { CORNER_PANELS as CORNER } from '../src/buildings/districts/grimmered-corner.js';
import { REDRAWN_PANELS as REDRAWN } from '../src/buildings/districts/grimmered-redrawn.js';
import { PANELS as SKAR } from '../src/buildings/districts/skar-panels.js';
import { PANELS as GULMAREVAGEN } from '../src/buildings/districts/gulmarevagen.js';
import { PANELS as BRACKE } from '../src/buildings/districts/bracke-villas.js';
import { PANELS as HAGEN } from '../src/buildings/districts/hagen-west.js';
import { PANELS as HAGEN_CHURCH } from '../src/buildings/districts/hagen-church.js';
import { DECK, PANELS as BRUNNSBO_HILLS } from '../src/buildings/districts/brunnsbo-hills.js';
import { PANELS as BRUNNSBO_NORTH } from '../src/buildings/districts/brunnsbo-north.js';
import { PANELS as TUVE_WEST } from '../src/buildings/districts/tuve-west.js';
import { PANELS as HELGERED } from '../src/buildings/districts/helgered.js';
import { FLOORS as FLOORS_BACKA, PANELS as BACKA } from '../src/buildings/districts/backa.js';
import { FLOORS as FLOORS_SAGEN, PANELS as SAGEN } from '../src/buildings/districts/sagengatan.js';
import { FLOORS as FLOORS_BISKOP_DECK } from '../src/buildings/districts/biskop-deck.js';
import { FLOORS as FLOORS_BRUNNEHAGEN } from '../src/buildings/districts/brunnehagen.js';
import { VARVADER_FLOORS } from '../src/buildings/districts/varvaderstorget.js';
import { FLOORS as FLOORS_TOP } from '../src/buildings/districts/backa-top.js';
import { FLOORS as FLOORS_SELMA } from '../src/buildings/districts/selma.js';
import { FLOORS as FLOORS_EXPORT } from '../src/buildings/districts/exportgatan-north.js';
import { PANELS as NYA_VARVET } from '../src/buildings/districts/nya-varvet.js';
import { PANELS as SKALLTORP } from '../src/buildings/districts/skalltorp.js';
import { FLOORS as FLOORS_SKALLTORP_NORTH, PANELS as SKALLTORP_NORTH } from '../src/buildings/districts/skalltorp-north.js';
import { PANELS as HAGEN_EDGE } from '../src/buildings/districts/hagen-edge.js';
import { PANELS as PAVELUND } from '../src/buildings/districts/pavelund.js';
import { PANELS as UTBY_NORTH_WEST } from '../src/buildings/districts/utby-north-west.js';
import { PANELS as UTBY_EAST } from '../src/buildings/districts/utby-east.js';
import { PANELS as SEEN_FROM_ABOVE } from '../src/buildings/districts/seen-from-above.js';
import { PANELS as SLATTA_DAMM } from '../src/buildings/districts/slatta-damm-villas.js';

const PANELS = [...WEST, ...NORTH, ...SOUTH, ...SOUTHERNMOST, ...SKAR, ...SLATTA_DAMM, ...GULMAREVAGEN];
const FLOORS = [...FLOORS_HOSPITAL, ...FLOORS_ERIKSBERG,
  ...FLOORS_NORTH, ...FLOORS_TUVE, ...FLOORS_SOUTH, ...FLOORS_WEST, ...FLOORS_HISINGEN, ...FLOORS_GULDHEDEN, ...FLOORS_NORRA, ...FLOORS_MOLNDAL, ...FLOORS_HARASGATAN];

PANELS.push(...ESTATES, ...NORTH_WEST, ...VILLAS, ...BLACK_ROWS, ...CORNER, ...REDRAWN, ...HAGEN, ...HAGEN_CHURCH, ...NYA_VARVET, ...PAVELUND, ...HAGEN_EDGE, ...SKALLTORP, ...SKALLTORP_NORTH); // west and south of Grimmered

PANELS.push(...TYNNERED); // Tynnered south of Grimmered (T70)
PANELS.push(...HOGSBO_TOPS); // Högsbohöjd and Axel Dahlströms torg (T57)
PANELS.push(...UTBY_NORTH_WEST); // Utby (T54)
PANELS.push(...UTBY_EAST); // Bergsjön (T66)
PANELS.push(...TUVE_WEST); // the west of Tuve (T60)
PANELS.push(...SEEN_FROM_ABOVE); // Kungsgatan above Rosenlund (T40)
PANELS.push(...HELGERED); // three of the linked houses (T52)

globalThis.location ??= { search: '', href: 'http://localhost/' };
const THREE = await import('three'), { settleHeights, isMeasured } = await import('../src/buildings/classify.js'), { LOOKS } = await import('../src/buildings/suburbs.js'), { extruder } = await import('../src/buildings/extrude.js'), { floorOf, flushFloor } = await import('../src/features/shops/house.js');

PANELS.push(...BRUNNSBO_HILLS, ...BRUNNSBO_NORTH, ...BACKA, ...SAGEN); FLOORS.push(DECK, ...FLOORS_BACKA, ...FLOORS_SAGEN, ...FLOORS_TOP, ...FLOORS_SELMA, ...FLOORS_EXPORT); // north of Brunnsbo, and Backa (T72)
FLOORS.push(...FLOORS_SKALLTORP_NORTH); // Skälltorp north (T72)
PANELS.push(...LONG_HOUSE); FLOORS.push(...FLOORS_SKAR); // Skår (T55)
const EAVES = 0.6; // m
let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const near = (a, b) => Math.abs(a - b) < 0.01;
FLOORS.push(...FLOORS_LACKAREBACK, ...FLOORS_KROKSLATT); PANELS.push(...KROKSLATT);

const HOUSE = [0, 0, 10, 0, 10, 8, 0, 8], box = houseFrame(HOUSE); // its long side runs east, so R is east and U north
const areas = (text, roof) => solarFields(HOUSE, text, roof).map((f) => signedArea(f.ring));
const gabled = { box, planes: roofPlanes('gabled', box, 3) };
check(near(areas('-3:3,-3:-1', gabled)[0], 12), 'a field on one slope of a plain ridge stays whole');
const [cut] = solarFields(HOUSE, '-3:3,-3:1', gabled), corners = cut?.ring.flatMap((x, i, r) => (i % 2 ? [] : [[x, r[i + 1]]]));
check(corners?.every(([, y]) => y < 4), 'one that runs over the ridge ends below it');
check(corners?.every(([x, y]) => near(roofAt([cut.plane], x, y), roofAt(gabled.planes, x, y))), 'and lies on the roof');
check(near(areas('3:9,-3:-1', gabled)[0], 4), 'nothing hangs out past the wall');
const turned = gabledRoof(HOUSE, 'V', 0.6, 'gabled', 5);
check(near(areas('-4:-1,-3:3', turned)[0], 18), 'a field left of a turned ridge stays whole');
const both = solarFields(HOUSE, '-3:3,-3:-1 1:4,1:3', gabled), east = both[1]?.ring.filter((_, i) => i % 2 === 0) ?? [];
check(both.length === 2 && both[0].plane !== both[1].plane && near(Math.min(...east), 6) && near(Math.max(...east), 9), 'two fields, each on its own slope, the second towards the east');
const other = solarFields([10, 8, 0, 8, 0, 0, 10, 0], '-3:3,-3:-1 1:4,1:3', gabled);
check(other.every((f, i) => f.plane === both[i].plane && near(f.ring[0], both[i].ring[0])), 'the same with the outline drawn from another corner');
const gable = gabledRoof(HOUSE, 'D@0:5', 0.6, 'gabled', 5), [across] = solarFields(HOUSE, '0.3:2,-3.5:-2', gable);
check(gable.wings[1].planes.includes(across?.plane), 'one on a gable across lies on that, not on the main roof under it');
check(solarFields(HOUSE, '-2:2,1:3.5', gable)[0]?.plane === gable.wings[0].planes.find(([, c]) => c < 0), 'one behind that gable lies on the main roof');
const t = new TileBuffer(64);
drawSolar(t, [cut], 5, 0, new THREE.Color());
const { position: p, normal: n } = t.arrays();
check(t.nv === 4 && t.ni === 6 && corners.every(([x, y], i) => near(p[i * 3], x) && near(p[i * 3 + 1], 5 + roofAt(gabled.planes, x, y) + 0.1) && near(p[i * 3 + 2], -y)), 'drawn 0.1 m above the tiles');
check(n[1] > 0 && n[2] > 0 && n[0] === 0, 'and turned up and to the south, as its slope is');
const [level] = solarFields(HOUSE, '-3:3,-3:-1', { kind: 'flat' }), l = new TileBuffer(64);
drawSolar(l, [level], 5, 0, new THREE.Color());
const { position: lp, normal: ln } = l.arrays();
check(level.ring.join() === '2,1,8,1,8,3,2,3' && l.nv === 4 && lp.every((v, i) => i % 3 !== 1 || near(v, 5.1)) && ln[1] > 0 && ln[0] === 0 && ln[2] === 0, 'a field on a flat roof lies level, 0.1 m above it');

PANELS.push(...BRUNNSBO, ...BRACKE);
FLOORS.push(...FLOORS_KARRALUND, ...TORP_FLOORS);
FLOORS.push(...FLOORS_MORS_BACKE); // Mors Backe (T39)
FLOORS.push(...FLOORS_SOLVADERSBYN); // Solvädersbyn (T59)
FLOORS.push(...FLOORS_BORGEN); // Borgen (T39)
FLOORS.push(...FLOORS_KAPTENSGATAN); // the row on Kaptensgatan (T39)
FLOORS.push(...FLOORS_MAJNABBE); // Majnabbe's terminal, Paradisgatan (T39)
FLOORS.push(...FLOORS_HANGMATTAN); // Hoppet, Ankaret and Sågängen (T39)
FLOORS.push(...FLOORS_MASTHUGGET, ...FLOORS_FIXFABRIKEN, ...FLOORS_LINNEFABRIKEN, ...FLOORS_MAJORNA, ...FLOORS_MEASURED, ...FLOORS_SPANJOLETTEN); // houses too high or too low, by the survey (T39)
FLOORS.push(...FLOORS_BROSTROM); // Broströmska stiftelsen (T39)
FLOORS.push(...FLOORS_GODHEMS_BACKE); // Godhems Backe (T39)
FLOORS.push(...FLOORS_SKAR_NORTH, ...FLOORS_KRISTINEDAL); // Skår north of z 1700, Kristinedal (T64)
FLOORS.push(...FLOORS_DELSJON); // from Skatås to Delsjön (T54)
FLOORS.push(...FLOORS_KALLTORP); // (T68)
FLOORS.push(...FLOORS_KAVEROS);
FLOORS.push(...FLOORS_FREDRIKSKULLE); // Fredrikskulle in Mölndal (T63)
FLOORS.push(...FLOORS_LANSMANSGARDEN, ...FLOORS_DECKS); // Länsmansgården's western half, four parking decks of Biskopsgården (T52)
FLOORS.push(...FLOORS_GARAGES);
FLOORS.push(...FLOORS_VANORTSGATAN, ...FLOORS_LANDALA); // Vänortsgatan in Mölndal (T59)
FLOORS.push(...FLOORS_TORPA_EAST); // round Björkekärr (T67)
FLOORS.push(...FLOORS_OSTRA_BERGSJON); // two schools in eastern Bergsjön (T56)
FLOORS.push(...FLOORS_KROKSLATT_NORTH); // a garage in a slope in Krokslätt (T65)
FLOORS.push(...FLOORS_BISKOP_DECK); // the parking deck in Biskopsgården beyond the old edge (T62)
FLOORS.push(...FLOORS_BRUNNEHAGEN); // the parking deck at Gubbe-Lars Väg (T73)
FLOORS.push(...VARVADER_FLOORS); // the shops round Vårväderstorget (T66)
FLOORS.push(...FLOORS_HOGSBO_ROOFS); // two works in Högsbo (T61)
FLOORS.push(...FLOORS_KUNGSHOJD, ...FLOORS_OTTERHALLAN); // Kungshöjd and Otterhällan (T40)
FLOORS.push(...FLOORS_SKANSTORGET); // the brick house by Nilssonsberg (T47)
const { buildings } = JSON.parse(readFileSync('public/data/buildings.json', 'utf8'));
buildings.push(...JSON.parse(readFileSync('public/data/far-houses.json', 'utf8')).buildings.filter((b) => b.r[0][1] > 34000 || houseAt(TYNNERED, b.r[0]))); // Backa's lie, and most of Tynnered's beyond the height grid
settleHeights({ stats: {} }, buildings); // with all that the districts set
const found = buildings.filter((b) => b.solar), at = (b) => boxMiddle(b.r[0]).map(Math.round).join();
const lost = PANELS.filter(([x, z]) => !found.some((b) => at(b) === `${x},${z}`));
check(!lost.length && found.length === PANELS.length, `${found.length} houses for ${PANELS.length} lines${lost.length ? `, none at ${lost.map(([x, z]) => `${x},${z}`).join(' ')}` : ''}`);
const twice = found.filter((b) => LOOKS[b.look]?.solar || LOOKS[b.look]?.cells);
check(!twice.length, `and none has panels from its look as well ${twice.map(at).join(' ')}`);
const off = PANELS.flatMap(([x, z, text]) => {
  const b = found.find((o) => at(o) === `${x},${z}`), frame = b && houseFrame(orient(b.r[0], true));
  return !frame || text.split(' ').every((f) => { const [u0, u1, v0, v1] = f.split(/[:,]/).map(Number); return u0 < u1 && v0 < v1 && Math.max(-u0, u1) < frame.hl + 0.1 && Math.max(-v0, v1) < frame.hw + 0.1; }) ? [] : [`${x},${z}`];
});
check(!off.length, `every field lies within its house ${off.join(' ')}`);
// The box round a house with a corner cut out is larger than the house: there a field could hang in the air.
const hanging = found.filter((b) => {
  const r = orient(b.r[0], true), frame = houseFrame(r);
  return b.solar.split(' ').some((f) => { const [u0, u1, v0, v1] = f.split(/[:,]/).map(Number); return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].some(([u, v]) => { const [x, y] = frame.at(u, v); return !inside(r, x, y) && !r.some((_, i) => i % 2 === 0 && toSegment(x, y, r[i], r[i + 1], r[(i + 2) % r.length], r[(i + 3) % r.length]) < EAVES); }); });
});
check(!hanging.length, `and over its walls and eaves, not beside them ${hanging.map(at).join(' ')}`);
// As the game builds them: alone, with its panels and without. Every field adds a piece with four corners or more.
const corner = (b) => extruder.build({ THREE, heightAt: () => 0, stats: {} }, [b], new Map(), []).tiles.reduce((sum, o) => sum + o.position.length / 3, 0);
const bare = found.filter((b) => corner(b) - corner({ ...b, solar: undefined }) < 4 * b.solar.split(' ').length);
check(!bare.length, `every field is drawn ${bare.map(at).join(' ')}`);
// And lies where it can be seen: not under a gable across, not cut off at a ridge or a hip, not in the air over a flat roof behind a parapet. Measured in the mesh, every 0.5 m of each field.
const faces = (b) => extruder.build({ THREE, heightAt: () => 0, stats: {} }, [b], new Map(), []).tiles.flatMap(({ position: P, index: I }) => Array.from({ length: I.length / 3 }, (_, i) => [0, 1, 2].map((k) => [...P.subarray(I[i * 3 + k] * 3, I[i * 3 + k] * 3 + 3)])));
const highest = (list, x, z) => list.reduce((top, [[ax, ay, az], [bx, by, bz], [cx, cy, cz]]) => {
  const d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az), v = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / d, w = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / d;
  return Math.abs(d) > 1e-6 && v >= 0 && w >= 0 && v + w <= 1 ? Math.max(top, ay + (by - ay) * v + (cy - ay) * w) : top;
}, -Infinity);
const seen = (b) => {
  const roof = faces({ ...b, solar: undefined }), all = faces(b), frame = houseFrame(orient(b.r[0], true));
  const over = b.solar.split(' ').flatMap((f) => {
    const [u0, u1, v0, v1] = f.split(/[:,]/).map(Number), n = Math.ceil((u1 - u0) / 0.5), m = Math.ceil((v1 - v0) / 0.5);
    return Array.from({ length: n * m }, (_, i) => { const [x, y] = frame.at(u0 + ((i % n + 0.5) / n) * (u1 - u0), v0 + ((Math.floor(i / n) + 0.5) / m) * (v1 - v0)); return highest(all, x, -y) - highest(roof, x, -y); });
  });
  return over.filter((d) => d > 0.05 && d < 0.2).length / over.length;
};
const shares = found.filter((b) => houseAt(TYNNERED, b.r[0])).map((b) => [at(b), seen(b)]), hidden = shares.filter(([, s]) => s < 0.8);
if (process.env.ALL) console.log(found.map((b) => [at(b), seen(b).toFixed(2)]).filter((s) => s[1] < 0.9).join(' | '));
check(shares.length === TYNNERED.length && !hidden.length, `at least 80% of the panels of Tynnered lie open on their roof ${hidden.map(([p, s]) => `${p}: ${Math.round(s * 100)}%`).join(', ')}`);
// The same for the chimneys, boxes, dormers and roof windows of Kärralund, placed piece by piece, see slope-works.js.
const roofed = buildings.filter((b) => b.tops && houseAt(STACKS, b.r[0]));
const astray = roofed.flatMap((b) => b.tops.flatMap(({ at: p }) => p.flatMap((x, i) => (i % 2 ? [] : [[x, p[i + 1]]]))).filter(([x, z]) => !clearOf([orient(b.r[0], true)], x, -z, 0)));
check(roofed.length === STACKS.length, `${roofed.length} houses for ${STACKS.length} lines of chimneys`);
check(!astray.length, `all of them stand on their house ${astray.join(' ')}`);
const said = [], { warn } = console;
console.warn = (...a) => said.push(a.join(' '));
const bald = roofed.filter((b) => { const empty = corner({ ...b, tops: [] }); return b.tops.some((o) => corner({ ...b, tops: [o] }) - empty < (o.kind === 'pane' ? 2 * o.at.length : 20)); }); // each alone: one face for each roof window, five or more for what stands up
console.warn = warn;
check(!said.length && !bald.length, `and each is drawn on its roof ${[...said, ...bald.map(at)].join(' ')}`);
// A slope has hollows: the steps at a door follow the ground under it, not a line between the corners of the wall, at every house but those that build their own doors (`blind`) or have them where they were surveyed, cut down to the ground (`doors`).
const inHollow = (b) => {
  const heightAt = (x, z) => (b.r[0].some((v, i, r) => i % 2 === 0 && Math.hypot(v / 10 - x, -r[i + 1] / 10 - z) < 0.5) ? 0 : -0.4); // deeper down the entrance is sunk instead: tests/doors.mjs
  return extruder.build({ THREE, heightAt, stats: {} }, [b], new Map(), []);
};
const villas = found.filter((b) => b.c === 'detached' && b.floor === undefined && !b.doors && !LOOKS[b.look]?.blind), onGround = villas.filter((b) => !b.cellar), stuck = onGround.filter((b) => !inHollow(b).doorsteps.length);
check(onGround.length >= 50 && !stuck.length, `a door over a hollow between two corners gets steps, at ${onGround.length - stuck.length} of ${onGround.length} villas ${stuck.map(at).join(' ')}`);
// A villa on a raised cellar (`cellar`) has its door down at the ground: no steps, and the sill of every door in that hollow, read back from the wall as in tests/doors.mjs.
const sills = (b) => inHollow(b).tiles.flatMap(({ position: P, aWall: W, aFac: F }) => Array.from({ length: P.length / 3 - 3 }, (_, i) => i).flatMap((i) => {
  const u = (k) => W[(i + k) * 4] / 50, v = (k) => W[(i + k) * 4 + 1] / 50, door = (F[i * 4 + 3] >> DOOR_SHIFT) - 1;
  if (door < 0 || u(3) !== u(0) || u(2) !== u(1) || v(0) > 0.5 || v(2) < 2) return [];
  const L = Math.abs(W[i * 4 + 2]) / 50, middle = ((door + 0.5) * L) / Math.floor(L / bayIn(F[i * 4] & 15, 0, F[i * 4 + 2]) + BAY_BIAS);
  return middle > Math.min(u(0), u(1)) && middle < Math.max(u(0), u(1)) ? [P[i * 3 + 1] - v(0)] : [];
}));
const cellared = villas.filter((b) => b.cellar), wrong = cellared.filter((b) => { const y = sills(b); return !y.length || y.some((o) => Math.abs(o + 0.4) > 0.05) || inHollow(b).doorsteps.length; });
check(cellared.length && !wrong.length, `and stands on the ground there without any at the ${cellared.length} villas on a raised cellar ${wrong.map(at).join(' ')}`);
// A house on a hillside: `floor`, from the survey, lifts it out of a hollow of the game's ground and never lowers it.
const eaves = (floor) => {
  const b = { r: [[0, 0, 120, 0, 120, 80, 0, 80]], h: 40, c: 'detached', e: 1, rs: 'flat', floor };
  return Math.max(...extruder.build({ THREE, heightAt: (x) => x / 2, stats: {} }, [b], new Map(), []).tiles.flatMap((o) => [...o.position].filter((v, i) => i % 3 === 1)));
};
check(Math.abs(eaves(5) - eaves() - 1.4) < 0.05 && eaves(1) === eaves(), 'a surveyed floor lifts a house');
const unset = FLOORS.filter(([x, z, floor]) => buildings.filter((b) => b.floor === floor && Math.hypot(boxMiddle(b.r[0])[0] - x, boxMiddle(b.r[0])[1] - z) < 1).length !== 1);
check(!unset.length && buildings.filter((b) => b.floor !== undefined).length === FLOORS.length, `${FLOORS.length} surveyed floors each on a house of their own ${unset.join(' ')}`);
// Against the ground of the game: a wrong figure, or ground that changed since, leaves a house in the air or under the earth.
const packed = (name) => { const b = readFileSync(`public/data/${name}`); return inflate(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const land = terrainField(JSON.parse(readFileSync('public/data/terrain.json', 'utf8')), await packed('terrain.bin'), await packed('terrain-fine.bin'));
const adrift = FLOORS_HISINGEN.filter(([x, z, floor]) => {
  const r = buildings.find((b) => houseAt([[x, z]], b.r[0])).r[0], ground = r.flatMap((v, i) => (i % 2 ? [] : [land.heightAt(v / 10, -r[i + 1] / 10)]));
  return floor < Math.min(...ground) || floor > Math.max(...ground) + 0.8;
});
check(!adrift.length, `the floors on Hisingen lie between the lowest corner of the house and a step above the highest ${adrift.join(' ')}`);
const low = HEIGHTS.filter(([x, z, h]) => { const b = buildings.find((o) => houseAt([[x, z]], o.r[0])); return b?.h !== h || !isMeasured(b); });
check(!low.length, `${HEIGHTS.length} corrected heights drawn as measured, the roof on top ${low.join(' ')}`);
check(floorOf({}, 1, 2) === 2 && floorOf({}, 1, 11) === 6 && floorOf({ floor: 7 }, 1, 11) === 7 && flushFloor({ heightAt: () => 1 }, { r: [HOUSE.map((v) => 30000 + v * 20)], h: 150, c: 'apartments', floor: 7 }) === 7, 'and shops begin at the same floor');
process.exit(bad ? 1 : 0);
