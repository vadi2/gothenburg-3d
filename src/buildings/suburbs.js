// The suburbs of 1930 to 1980, each in the look of its own time instead of the old town's.
import { hash01 } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { LAMELLA, MODERN } from './styles.js';
import { POSTWAR, settlePostwar } from './postwar.js';
import { DISTRICT_LOOKS, settleDistricts } from './districts/index.js';

/**
 * Looks a building can be given as `b.look`. One option to a line, in alphabetical order, so that two branches that each add one seldom meet:
 * `across`: { to, brick }, the end walls (see `ends`) are the ones that face along `to` instead, 1 for brick.
 * `arch`: the dormers have round tops that rise so many metres.
 * `art`: what single walls carry, as paintings or a stair, see districts/wall-art.js.
 * `attic`: a flat roof of sheet in two steps, see districts/attic.js; its colour is `felt`.
 * `balcony`: { cols, every, from, min, max, long, court, to, both, pairs, at, wide, round }, see lookSides(), `to`: only on walls that face this way, [east, north], `both`: with the entrances there too, `pairs`: metres from one stairwell to the next, balconies at both ends of each such part; `at`: at these parts of the wall, seen from outside left to right, with `every` 1 and `from` 0; `wide`: joined into one, `round`: with rounded corners, `screen`: colour of upright screens at both sides, from the lowest balcony to the eaves.
 * `balcony` with { into: metres }: let so far into the wall behind a front of the first of `cols`, see districts/loggias.js; `low`: from the ground floor up, where the ground is less than 0.3 m above it.
 * `balcony` with { overDoors: 1 }: they also hang over the doors of `b.doors`, instead of a stairwell there.
 * `balcony` as a list: a row for each entry; the first says where the entrances are. `outer`: only on walls that look away from the middle, see lookSides().
 * `balcony` as a list, an entry after the first with { hole: 1 }: on the walls round the yard of a block that is closed on all sides, its second outline.
 * `bands`: a level band in another colour on every floor above the first, { col, from, to, fronts, smooth, ground, side, between }, parts of a floor's height, `fronts`: not on closed ends, `smooth`: concrete on a wall of brick, `ground`: on the ground floor too, `side`: only on walls that face this way, [east, north], `between`: render in this colour between the bands. Not in the stairwells of `wells`.
 * `bands` with { blank: 1 }: no windows in the bands. `bands` with { over: 1 }: the ground floor is drawn too, in the colour of `foot` and in brick, as the bands are.
 * `bays`: flat bays under a pointed gable, see gabledBay() in roofs.js.
 * `bleached`: 1 for a flat roof of red sheet that the sun has turned pink: duller and a little paler than other red sheet.
 * `bend`: 1 for a house round a corner, whose ridge turns with its walls: a hip on the outside, no gable towards the street.
 * `blind`: all walls without windows, in the colour of `gable`; 'boards': of boards instead of render, 'sheet': of ribbed sheet.
 * `board`: height of the roof edge in metres.
 * `steep`: 1 where the `pitch` holds however low the walls (else a roof is at most 0.8 times as high as they are).
 * `boxes`: { col, every, sill, to }, two box dormers of sheet for every home of a row, or with { at, wide } instead of `every` boxes of `wide` windows at these parts of the length; its `pitch` then holds however low the walls; without `col` in the colour of the roof; `to`: only on the slope that faces this way, [east, north]. `at` runs the way the outline does, not always from west to east.
 * `boxes` with { bay }: one every so many metres, with `ends` also half a one at each end of the roof; `lid`: colour of their tops. A list has a row for each entry.
 * `brick`: laid in brick; with WOOD: dark stained boards without white trim.
 * `cap`: colour of the roof edge, on small houses too.
 * `cheeks`: the colour of the dormers, where they are clad in sheet and not in the colour of the walls (ridged roof) or of the roof (all others).
 * `casements`: the windows and doors of the shipyards' wooden houses, drawn piece by piece on bare boards, see districts/casements.js.
 * `cells`: fields of solar cells on part of a slope, each given by its four corners, see districts/solar.js; `solar` is simpler for a whole side or a flat roof.
 * `chimneys`: [{ at, off, size, up, col, brick }, …] on a ridged roof, `at` these parts of its length from west to east, `off` the ridge as a part of the slope, north is above 0, `size` half along and half across the ridge, `up` metres over the tiles, or with `roof: 'flat'` parts of the smallest rectangle round the house, `up` over its edge, which stands 0.7 m above the roof; with `stack: 0` in place of the ones by lot.
 * `clad`: another material on the sides that face the street and round their corners, { col, brick, faces }, with `gables: 1` also on closed end walls that `faces` picks.
 * `clay`: [lightness, saturation] to keep of the measured colour of a tiled roof, for one that is paler than the city's usual.
 * `cross`: 1 for two gabled roofs that cross, one from side to side and one from front to back, both as high, the narrower one as steep as `pitch`.
 * `corners`: colour of an upright board at each end of every wall.
 * `deck`: colours of a flat roof, or of a pitched one with `planted`.
 * `paved`: a flat roof of asphalt, for cars to stand on.
 * `doors`: the way the doors of a row of garages face, [east, north].
 * `dormerBay`: metres from one dormer to the next, to match the windows of a `grid`.
 * `dormers`, on a ridged roof: small ones in the colour of the walls along both sides (with `single` one in the middle of each), and two windows up in each gable; 'gables': only those windows; { col, every }: dormers of sheet in this colour, one about every so many metres.
 * `dormers`, on a roof with slopes all round: one over every bay or every other one; if that roof stands in from the walls, only on houses above 8 m or with a `skirt`; 0 for none, where a STONE house would get them by chance.
 * `dormers` above 1: so many to a side of a ridged roof, or one over every so many bays on a roof with slopes all round.
 * `dress`: what a front carries on top of its wall, see districts/dressing.js.
 * `dug`: this part of the rise of the ground along the house is dug into the slope, 0 to 1: its ground floor stands so much lower than by the uphill corner, on a lower foot; see also `street`.
 * `eaves`: how far a pitched roof hangs out, in metres.
 * `ends`: which walls are ends, as a part of the longest.
 * `felt`: any roof but one of `sheet` in this colour, instead of the map's.
 * `fields`: upright stretches in another colour on every wall over 14 m, { col, at: [[from, to], …] }, parts of its length; or `pairs`: at the bays where `balcony.pairs` puts its balconies; or with `span`: [from, to] only on walls that long, with `to`: [east, north] only on those that face this way.
 * `fold`: [[x, y, up], [x, y, up]], two slopes from a ridge between these points, m from the middle of the box round the house and above its eaves, see foldedRoof() in roofs.js.
 * `foot`: [height, colour, 1 for brick, 1 for a cellar floor with only a thin row of windows, 1 for one storey in exactly this colour on a STONE house too, 1 to keep its height on a wall with a gateway] of the floors at the bottom.
 * `footing`: doors only where the ground before them is within 0.4 m above and 1 m below their sill.
 * `fresh`: windows of after 2000, and no chimneys.
 * `front`: a front of glass across the ends that face `to`, { to, deep, seed, wall, cap }.
 * `frontons`: a raised middle of a front under a gable, with pilasters and a lantern, see districts/fronton.js.
 * `gable`: end walls without windows, in this colour.
 * `gates`: a shed or a row of garages has its doors on the wall that faces this way, [east, north], instead of on one by lot.
 * `glazed`: balconies with glass fronts.
 * `grounded`: 1 for doors on the real ground of a long wall that crosses a hollow or a slope, not only on the line between its corners, see districts/ground-doors.js. 2: also where the ground lies a storey or more above or below the ground floor, and in end walls over 12 m if it is `plain`; the wide entrances of MODERN go to the most level bay.
 * `h`: height in decimetres and how much it varies.
 * `hall`: so many rows of windows, however high the walls.
 * `hearth`: 1 for a chimney on a home under 60 m2 too.
 * `highest`: with `steep`, how many metres the ridge may rise over the eaves.
 * `higher`: with a gabled roof and `falls`, how many metres higher the eaves are on the side away from that point: the ridge moves that way.
 * `hipAt`: [east, north], the end of the ridge towards this point is hipped; with `wings`: of the main one.
 * `hips`: 1 for hips instead of gables at the ends of a roof with `turn`, [1, 0] or [0, 1] for one only at its first or its last end.
 * `hood`: a low box with a ridged roof in the middle of the ridge, [half its length, half its width, height, wall, 1 for brick, roof in another colour, colour of a row of windows round it].
 * `hues`: { cols, every }, a long front painted as several houses side by side, a new colour about every so many metres.
 * `iron`: 1 for stacks of iron balconies on a STONE house.
 * `joined`: [half the depth of the house at most, slope, and at least, or 3], a tiled roof that runs on over the houses next door, round the corners of a block. If a bay or stairwell of less than 2.2 m is in the way, it runs past that, and 3 m is deep enough. With a fourth value of 1 it also runs past a lower wing that covers only a part of a front; with 2 it does that too, and the end of the roof is as wide as the house where the next one stands up to 6 m further out or in. A plan it doesn't suit gets another roof.
 * `lights`: 1 for a row of roof windows on every slope with room for one, 0 for none, instead of by lot.
 * `loft`: metres of cellar above the ground, below the lowest windows but not at the door; two windows up in each gable, and the `pitch` holds as well.
 * `modernTiles`: 1 for tiles on the roof of a MODERN house, with `tiles`.
 * `noPlant`: 1 for no ventilation boxes on the flat roof.
 * `overlook`: windows in a wall that rises over a metre above the house against it, whose roof is its terrace; without it that wall is bare.
 * `pasted`: 1 for a pitched roof of felt: no standing seams, no tiles.
 * `penny`: the fronts of Pennygången, see districts/penny.js.
 * `piers`: { col, every, out, from }, dark uprights before a wall with balconies, one about every so many metres, from floor `from` up to the eaves.
 * `plain`: no balconies.
 * `pyramid`: a square glass roof standing on a flat one or inside a `skirt`, { at: [x, z], half, rise, way: [east, north] }; `half`: [along `way`, across] for a long one, `from`: metres above the ground where it starts.
 * `rail`: colour of the balconies.
 * `rim`: how far a flat roof lies below its edge in metres, less than usual on sheds; not with what stands on roofs (`works`, `tower`, `pyramid`).
 * `roof`: its shape where the map has none.
 * `seed`: the details the shader makes up, 255 on MODERN: dark glass from edge to edge, never a blind.
 * `set`: a top floor set back, [height, metres in from the edge, wall], or with a fourth number so many steps, edged with `cap`.
 * `sheet`: a pitched roof of metal in this colour, or one of these. With `asSeen` it is a guess, for houses whose roof could not be read off the aerial photo; the others have the colour seen there, and tiles if it is that of clay (on INDUSTRY red sheet).
 * `crossSheet`: colour of the sheet on the gables across the ridge (`b.gables`) and over `bays`, where the main roof has tiles.
 * `sheetBy`: { col, at: [[x, z], …] }, the slopes that fall towards the nearest of these points, in the yards, are sheet in this colour; with a `skirt` the flat middle is sheet as well.
 * `shop`: a front of glass with canopy and entrances on a bare wall, see districts/shopfront.js.
 * `shut`: no doors, for a part of a house that is entered through another; or [east, north]: only in walls that face this way, for a hut.
 * `skirt`: a flat roof inside a sloping edge of `sheet`, [width, rise, colour of the middle, 1 to run on level where another house stands against it] (on an outline too crooked for it: the ordinary roof).
 * `sober`: 1 for no moulding under the eaves and no windows in the roof (2, in some districts, says the same).
 * `homes`: 0 for an office house on a plot of flats, 1 for flats on another plot (style MODERN, see TIGHT in styles.js).
 * `soffit`: colour of the edge and the underside of a roof that stands out over the walls.
 * `solar`: { to }, panels on the side of a ridged roof that faces this way, [east, north], or { at }, fields on a flat roof, [x, z, x, z, width] from the middle of one end to that of the other, and a sixth number for metres above the roof; or { parts }, fields on a ridged roof where the photo has them, [east, north, from, to, high, low]: the side, parts of the ridge from its northern (or western) end, parts of the way from the ridge down to the eaves.
 * `span`: half the width in metres that one ridged roof may cover, instead of 13.
 * `stack`: one brick chimney on the flat roof, 0: none on any other.
 * `stacks`: rows of chimneys along the ridge, { every, rows, to, from, size, high, col }, see districts/stacks.js, and no windows in the roof.
 * `stairLine`: a dark line of windows up the middle, see clad.js.
 * `stairwell`: small windows above the stairwells, stone round the doors, teeth of brick under the eaves, a bay window, see districts/stairwells.js.
 * `steeper`: with a gabled roof and `falls`, how many times as steep the slope towards that point is as the other one.
 * `street`: its ground floor stands at the lowest corner, by the street, with the slope behind it, instead of on a high foot.
 * `streetFoot`: 1 for a `foot` only on the outside, not round the yard; 2: nor on the walls that are `clad`.
 * `stretch`: [{ to, from, upto, col }], another colour, smooth, on the walls over 12 m that face `to`, between parts of their length seen from the street left to right; not with `foot`.
 * `strip`: windows up the `gable`, { from, to, col, seed } or { at: [[from, to], ...], col, style }.
 * `terrace`: the fronts of row houses home by home, see districts/terrace.js, on a `blind` wall.
 * `stair`: { to, wall, frame, stone, door }, a pale stairwell with its door across the inner corner open towards [east, north], see districts/stair-corner.js; with `across` on the wall that cuts such a corner off, up to so many metres wide; or a list of them.
 * `tight`: narrow windows side by side.
 * `tiles`: one slope from the eaves to the ridge over a bent plan as well, as steep as `pitch`; 2: small jogs in the outline left out if it needs that.
 * `tiled`: 1 for a STONE house whose sloping roof is surely of tiles, not of sheet by lot; with `tiles`.
 * `tin`: the colour of the dormers in `b.gables` (gables.js), instead of the roof's.
 * `tip`: the gable above the eaves in boards of this colour.
 * `tower`: one or more slabs standing on the roof, { ring, h, wall, brick, cap, top: colour of a roof of sheet }, or beside it with `ground` (and `solid`: no one rides through it), or on another one with `from`, the height of that one's roof; `style`, `seed`, `gable`, `blind` and `noPlant` as for a house, `deck` one colour for its roof, `sedum`: 1 = plants on it; `tent`: { rise, sheet }, a pointed roof on a square one; `steeple`: 'spire' or 'stepped', one of sheet in `cap` that is drawn in at the foot.
 * `towers`: round bays or towers on corners in the colour of the walls, roofed in `cap` or each in a seventh entry of its own, see cornerTower() in roofs.js.
 * `turn`: [[east, north], [east, north], [east, north], half width], the ridge of a house round a street corner of any angle, from one end by the corner to the other, or by several corners: a hip on the outside, gables at the ends; `pitch` is its slope, 0.42 without one, see wings.js.
 * `upright`: with `joined`, the colour of the end of the roof where the house next door is lower: a gable of render instead of tiles.
 * `villa`: 1 for a rendered house with doors as on a wooden one: a front door and one to the garden, not one on every wall, also where the map calls it a `house`, which a row can be.
 * `walls`: colours to pick from.
 * `well`: the walls round a closed yard, smooth and in this colour.
 * `wells`: { col, every, brick, bare }, the stairwells of a slab in a colour of their own, in render or with `brick`, `bare`: without balconies, one about every so many metres; with `balcony.to` on the other side, or with `both` the same, else on both sides.
 * `wings`: 1 for a T, an L or a cross whose wings each have a ridge of their own, see wings.js; `pitch` is their slope, less where a side wing is wider than the main one; a plan that is no sum of rectangles gets a hipped roof instead, see hip-roof.js.
 * `works`: north-lights, plant and solar panels on a flat roof, piece by piece, in place of units put there by chance, see roof-works.js.
 * `yard`: smooth walls in this colour towards the yard of a bent house.
 */
export const LOOKS = {
  ...POSTWAR, ...DISTRICT_LOOKS,
  // Chalmers: red-brown brick, a green copper edge, no balconies. Its larger houses are in districts/chalmers.js.
  campus: { style: LAMELLA, walls: ['#6f5144', '#684a3e', '#79594a', '#64473b'], brick: 1, roof: 'flat', cap: '#75897f', board: 0.8, plain: 1, h: [122, 46] },
  // Terraces of the 1970s (Pauli backe has a look of its own, `pauliBacke`): dark brown brick, white boards along a flat roof.
  brownBrick: { style: LAMELLA, walls: ['#4e3a34', '#553e36'], brick: 1, roof: 'flat', cap: '#d3d2ce', board: 0.62, stack: 1 },
  redBrick: { style: LAMELLA, walls: ['#8c5b4b', '#7d5144'], brick: 1, roof: 'flat', cap: '#4a4845', stack: 1 },
  yellowBrick: { style: LAMELLA, walls: ['#b59c74', '#a98f6c'], brick: 1, roof: 'flat', cap: '#d6d3cb', board: 0.55, stack: 1 },
  // Terraces of the 1940s and 50s: every house another pastel under one long tiled roof.
  pastel: { style: LAMELLA, walls: ['#dcb9ad', '#b9c6cb', '#e2d8bd', '#d9c79c', '#e6e4dd', '#c3ccb8'], roof: 'gabled' },
};

// Whole neighbourhoods seen in photos (docs/reference/suburbs.md): [west, south, east, north] in metres, the kinds of building, the look.
const PLACES = [
  { area: [400, -2360, 880, -1610], kinds: ['university'], look: 'campus', under: 200 },
  { area: [2380, -387, 2702, -230], kinds: ['garages'], look: 'atriumGarages' },
  { area: [1945, 205, 2065, 340], kinds: ['semidetached_house', null], look: 'pauliBacke', most: 290 },
];

// Where the three-storey houses really are landshövdingehus outside the centre, roughly. Elsewhere such a house is a plain post-war block.
const LANDSHOVDING_TOWNS = [
  [-3750, -2800, -1700, -850],  // Majorna, Kungsladugård, Masthugget
  [-2200, 750, -750, 1750],     // Lundby, Brämaregården
  [1700, 250, 3100, 1750],      // Lunden, Olskroken, Redbergslid, Bagaregården
  [3100, 200, 4100, 1250],      // Kålltorp
  [2050, 1750, 3200, 2700],     // Gamlestaden
  [1300, -2700, 1900, -1700],   // Mölndalsvägen in Krokslätt
];
const within = ([x0, y0, x1, y1], x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

export function landshovdingTown(x, y) { return LANDSHOVDING_TOWNS.some((a) => within(a, x, y)); }

const ROW = new Set(['terrace', 'semidetached_house', 'house']);
const NEXT = 130; // dm between the same corners: closer than this, houses stand in a row
const CENTRE = 17000; // dm

/** Gives buildings their `look`: known places first, then row houses, one look for each group standing together. */
export function settleSuburbs(buildings, chance) {
  const rows = [], grid = new Grid(NEXT);
  let named = settlePostwar(buildings) + settleDistricts(buildings, chance);
  for (const b of buildings) {
    if (b.mh || b.look) continue;
    const [x, y] = b.r[0], place = PLACES.find((p) => within(p.area, x / 10, y / 10) && p.kinds.includes(b.c ?? null) && (!p.most || big(b.r[0]) < p.most) && !(b.h > p.under) && (b.c || big(b.r[0]) > 40));
    if (place) {
      b.look = place.look; named++;
      const { h, felt } = LOOKS[b.look];
      if (felt) b.rc = felt;
      if (h && b.g && !b.e) b.h = Math.round(h[0] + h[1] * chance(b));
    } else if (ROW.has(b.c) && !b.fc && Math.hypot(x, y) > CENTRE) { rows.push(b); grid.insert(b, x, y, x, y); }
  }
  const seen = new Set();
  let period = 0;
  for (const first of rows) {
    if (seen.has(first)) continue;
    const group = [first];
    seen.add(first);
    for (const b of group) for (const o of grid.near(b.r[0][0], b.r[0][1], NEXT)) {
      if (!seen.has(o) && Math.hypot(o.r[0][0] - b.r[0][0], o.r[0][1] - b.r[0][1]) < NEXT) { seen.add(o); group.push(o); }
    }
    if (group.length < 5) continue; // on its own it is a house like any other
    const pitched = group.filter((b) => b.rs && b.rs !== 'flat').length / group.length;
    const [x, y] = group[0].r[0], r = hash01(Math.abs(x * 7 + y * 13) % 1000003);
    // Nothing on the map gives the year: a group with no pitched roof tagged may be of the 1970s, the others are older.
    const look = pitched < 0.1 ? (r < 0.3 ? null : r < 0.5 ? 'pastel' : r < 0.68 ? 'brownBrick' : r < 0.86 ? 'redBrick' : 'yellowBrick') : r < 0.45 ? 'pastel' : null;
    if (look) for (const b of group) if (!(b.rs && LOOKS[look].roof === 'flat')) { b.look = look; period++; }
  }
  return { named, period };
}

/** Square metres of the box around a ring. */
function big(r) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
  return (x1 - x0) * (y1 - y0) / 100;
}
