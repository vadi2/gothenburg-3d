// Makes the geometry of all buildings. Runs in a worker (core/worker-buildings.js): plain arrays in, plain arrays out.
import { cladding, fieldsOf, onBand, onField, stairLine } from './clad.js';
import { wallOpenings, passageHeight } from '../features/passages.js';
import {
  TILE, STONE, LAMELLA, INDUSTRY, WOOD, LANDSHOVDING, ROOF_FLAT, CHURCH, MODERN, FRESH, ROOF_METAL, ROOF_TILE, PLAIN, SMOOTH, FLOOR, BAY, baysOf, F_BRICK,
  TIGHT, tightBay, SOBER, WALL, F_RAISED, GARAGE_DOORS, SHED_DOOR, DOOR_SHIFT, ENTRANCES, ROOF_GLASS, DORMER, DORMER_FRONT,
  wornSeed,
} from './styles.js';
import {
  orient, clearOf, insetRing, insetFree, wholeWalls, longerWalls, insetPastBays, insetPlain, withoutJogs, signedArea, perimeter, inside, toSegment, NO_RINGS, NO_GATES, NO_CUTS, outsideCorner, clipToPlane,
  isConvex, orientedBox, longest, mainWay,
} from './shapes.js';
import { insetBeside } from './shapes.js';
import { PATH_NEAR, doorsOnWall, pathEndsAt, bayWarp, EVEN, sunkBays, drawDoorway, yields } from './mapped-doors.js';
import {
  SEAT, footAt, SOFFIT, SEEN, AVENYN, AVENYN_WIDTH, BRICK, HUT_WALLS, SHED_WALLS, AVENYN_WALLS, QUARTERS, wordedWall, HAGA_NYGATA, HAGA_WALLS, PALETTE, READ_WALLS, FELT,
  TILE_ROOF, METAL_ROOF, clay, depthOf, verdigris, STEP, BALCONY, GLASS, PLANT,
} from './colours.js';
import { LOOKS } from './suburbs.js';
import { groundParts } from './ground-parts.js';
import { outOfShade } from './roof-colours.js';
import { hipBelow, hipRoof, ridgesOf } from './hip-roof.js';
import { nested, chance, classify, isLow, isMeasured, storeys, HAGA, ARENAS, ROWS, DWELLINGS } from './classify.js';
import { TileBuffer } from './tile-buffer.js';
import { atticWindows, crossCuts, drawAttic, eaveCuts, gabledRoof, noSlivers, upperWindows, wingPlans } from './gables.js';
import { raisedGables, risesFrom } from './cross-gables.js';
import { wingsOf, turnedWings, wingsAt, coversAt, wingCuts, wingRing, sticksOut, innerGables } from './wings.js';
import {
  STACK, STEEPLES, EAVES, edgeCuts, roofAt, COPING, PARAPET, parapet, fascia, PLANT_AREA, ARCADES, chimney, drum, lid, skylight, pyramid, archedOpenings, tent,
  sideOf, rowOfLights, dormer, stackTop, cornerTower, pointedRoof, gabledBay,
  roofPlanes, hipEnd, foldedRoof,
} from './roofs.js';
import { fireWall, roofWorks } from './roof-works.js';
import { dress } from './districts/dressing.js';
import { fronton } from './districts/fronton.js';
import { wallArt } from './districts/wall-art.js';
import { dressPairs } from './districts/pairs.js';
import { dressSlab, SLAB } from './districts/slabs.js';
import { solarCells, fromWalls } from './districts/solar.js';
import { slopeWorks } from './slope-works.js';
import { drawSolar, solarFields } from './panels.js';
import { before, noDoorAt, perched } from './read-off.js';
import { dressStairwells, STAIRS_FROM } from './districts/stairwells.js';
import { dressRow, pairedWall, CLOSED } from './districts/rows.js';
import { dressLoggia, loggiaBays } from './districts/loggias.js';
import { dressTerrace } from './districts/terrace.js';
import { addStackRows } from './districts/stacks.js';
import { dressShop } from './districts/shopfront.js';
import { dressAttic } from './districts/attic.js';
import { dressCasements } from './districts/casements.js';
import { sideScreens } from './districts/balcony-stacks.js';
import { dressRoof } from './districts/dressed-roof.js';
import { ramp } from './districts/ramps.js';
import { overhangs } from './overhangs.js';
import { dressStair } from './districts/stair-corner.js';
import { coverTop, groundDoors, levelBay, lowDoor, moulded, roomFor, wellDoors } from './districts/ground-doors.js';
import { dressPenny, yardWalls, END, entrancesOf, headOf } from './districts/penny.js';
import { lowerStand, LOWER_TIER, balconySides, lookSides, piers, stretchOf, wellBays, hueBays, pairBays, floorBands, stands } from './attached.js';
import { partyWalls, wallsAhead, STEPS_OUT, FIRE_SHEET, FIRE_PAINT, SHOWS } from './party.js';
import { EARTH, LEVEL, houseDoors, groundBends, farBelow, atStreet, stairsDown, DEEPEST, facing, shedDoors, blankBays, doorBay, freeBay, openStairs, gateSurround, gateBacks } from './openings.js';

const LOW_ROW = 1.05; // m, a storey of cellar windows
const ROUND = 116; // the seed that rounds windows in facade-shader.js (districts/farjenas.js); a landshövdingehus that draws it by lot gets the next one
const KNOWN = 2000; // m round Gustaf Adolfs torg, as far as Haga, Linnéstaden and Avenyn reach: only works are worn there
const WORN_WORKS = 0.15; // share of the works that are worn besides those that drew it
const SMALLEST_VILLA = 45, LARGEST_VILLA = 300; // m² of a house that gets windows in its gables though nobody has looked at it
const ROUGH = 0.5; // m that the ground may stray from a straight line before the wall follows it
const WIDEST = 13, HIGHEST = 5, HIGHEST_TOP = 2.6; // m from a wall to its ridge; of a roof, and of its upper part on a stone house

/** The number of the tile that a house is in. */
export const tileOf = ({ r: [o] }) => Math.floor(o[0] / 10 / TILE) * 4096 + Math.floor(-o[1] / 10 / TILE);

export const extruder = {
  /** The geometry of all buildings as plain arrays, `tiles` in the order in which their first houses come. `ctx` is { THREE, heightAt }: this also runs in a worker. */
  build(ctx, buildings, gateways, landmarks = []) {
    const { THREE } = ctx, SRGB = THREE.SRGBColorSpace;
    // Tile by first vertex, then build tile by tile so that one scratch buffer serves them all.
    const tiles = new Map();
    for (let bi = 0; bi < buildings.length; bi++) {
      const key = tileOf(buildings[bi]);
      const list = tiles.get(key);
      if (list) list.push(bi); else tiles.set(key, [bi]);
    }
    // Pitch-side outlines of the stadiums that have separately mapped lower stands inside them.
    const bowls = buildings.filter((b) => b.c === 'stadium' && b.r.length > 1).map((b) => {
      const hole = orient(b.r[1], true);
      const tiers = buildings.filter((o) => o.c === 'stadium' && o.r.length === 1 && clearOf([hole], o.r[0].reduce((q, x, i) => q + (i & 1 ? 0 : x), 0) / o.r[0].length / 5, o.r[0].reduce((q, y, i) => q + (i & 1 ? y : 0), 0) / o.r[0].length / 5, 0));
      return { b, hole, tiers, seat: SEAT[Math.floor(chance(b) * SEAT.length)] };
    }).filter((o) => o.tiers.length);
    const within = nested(buildings), beside = partyWalls(buildings), ahead = wallsAhead([...buildings, ...landmarks, ...buildings.flatMap(groundParts)]);
    const t = new TileBuffer();
    const IRON = new THREE.Color('#1d1f20'), soffitCol = new THREE.Color(SOFFIT), cornice = new THREE.Color(), cap = new THREE.Color();
    const col = new THREE.Color(), roofCol = new THREE.Color(), hsl = {};
    let guessed = 0, pitched = 0, balconies = 0, parapets = 0, bare = 0, plant = 0, hipped = 0, runOn = 0, winged = 0, decks = 0, chimneys = 0, fires = 0;
    const stacks = [], glazed = [], irons = [], doorsteps = [], canopies = []; // see addNearby
    const ramps = []; // outlines of those with a handrail, and of garages built against a house (terrace.js)
    const entrances = []; // x, z of the middle of every door at ground level
    const hung = []; // what the looks hang before their walls at the height of a shop's name, see overhangs.js
    const gateTops = new Map(); // how high the gateways of a house may reach, by its index
    const edges = []; // the edge of the roof round Haga Nygata, for its strings of lights: x, y, z, x, y, z, house, how far it stands out from the wall
    const walls = new Float32Array(buildings.length * WALL); // what the shader is told of each house: base, eaves, style, seed, floors; 0 where none is built

    const meshes = [];
    for (const list of tiles.values()) {
      t.reset();
      for (const bi of list) if (!buildings[bi].open && !buildings[bi].modelled && !within.get(bi)) addBuilding(bi); // open roofs: canopies.js, modelled: landmark-kit.js
      meshes.push(t.arrays());
    }
    return {
      tiles: meshes, stacks: new Float32Array(stacks), glazed: new Float32Array(glazed), irons: new Float32Array(irons), doorsteps: new Float32Array(doorsteps), canopies: new Float32Array(canopies), entrances: new Float32Array(entrances), edges: new Float32Array(edges), hung: new Float32Array(hung), ramps, gateTops, walls,
      stats: {
        buildingsGuessedHeight: guessed, buildingsPitchedRoof: pitched, balconies, ironBalconies: irons.reduce((a, n, i) => a + (i % STACK === 7 ? n : 0), 0), doorsteps: doorsteps.length / STACK,
        entrances: canopies.length / STACK, chimneys, fireWalls: fires, parapets, flatRoofsWithoutParapet: bare, roofPlant: plant, hippedRoofs: hipped, joinedRoofs: runOn, wingedRoofs: winged, roofsWithDeck: decks, nested: within.size,
      },
    };

    /** The ring moved inwards by `d`; edges against another house (`party`), if any, stay. */
    function shrunk(r, d, party) { return party ? insetBeside(r, d, party) : insetRing(r, d); }

    function addBuilding(bi) {
      const b = buildings[bi];
      const steeple = STEEPLES[b.n], mh = (b.mh || 0) / 10;
      if (b.g) guessed++;
      const j = chance(b), j2 = (j * 977) % 1, j3 = (j * 7919) % 1;

      // Rings in metres, x east / y north. Outer counter-clockwise, courtyards clockwise, so that the
      // solid is always on the left of an edge and (dy, -dx) points out of the wall.
      const rings = b.r.map((r, i) => orient(r, i === 0));
      if (within.has(bi)) rings[0] = insetRing(rings[0], -0.08) ?? rings[0];
      const outer = rings[0];
      let area = 0, perim = 0;
      for (const r of rings) { area += signedArea(r); perim += perimeter(r); }
      const x0 = outer[0], y0n = outer[1];
      const seen = SEEN.find(({ at: [x, y] }) => Math.abs(x - x0) < 120 && Math.abs(y - y0n) < 120 && inside(outer, x, y));
      const h = steeple ? steeple.eaves : seen?.steps ? seen.steps[0][0] : b.h / 10 - (LOOKS[b.look]?.set?.[0] ?? 0);
      const avenyn = !seen && h > 9 && toSegment(x0, y0n, ...AVENYN) < AVENYN_WIDTH;
      let style = seen ? seen.style : classify(b, h, area, Math.hypot(x0, y0n));
      if (avenyn && style === STONE && !b.fc && !LOOKS[b.look] && (j * 131) % 1 < 0.3) style = LAMELLA; // a third of the avenue was rebuilt after the war
      const low = isLow(b, style), garage = low && (b.c === 'garage' || b.c === 'garages'), hut = !!b.hut || (low && b.c === 'service');

      const look = seen ? null : LOOKS[b.look], end = look?.gable ? longest(outer) * (look.ends ?? (look.strip ? 0.5 : 0.35)) : 0; // walls shorter than this are windowless ends

      const quarter = style === STONE && !seen && !look && !steeple ? QUARTERS.find((q) => inside(q.ring, x0, y0n)) : null;
      const worded = wordedWall(b.fc, style, h);
      let brick = false;
      if (steeple?.wall) { col.set(steeple.wall); brick = !!steeple.brick; }
      else if (seen) { col.set(seen.wall); brick = !!seen.brick; }
      else if (look) { col.set(look.walls[Math.floor(j * look.walls.length)]); brick = !!look.brick; }
      else if (b.fc === '#FF9E6B') { col.set('#a8967a').offsetHSL((j3 - 0.5) * 0.015, 0, (j - 0.5) * 0.08); brick = style !== WOOD; } // pink on the map, yellow-brown brick in photos
      else if (worded) { col.set(worded.walls[Math.floor(j * worded.walls.length)]); brick = !!worded.brick; }
      else if (b.fc) {
        // OSM colours are often pure primaries; pull them towards something a painter would mix.
        col.set(b.fc).getHSL(hsl, SRGB);
        const lemon = hsl.h > 0.12 && hsl.h < 0.2; // pure yellow -> ochre
        // "blue" on the map is a dusty blue-grey on a wall; toned down in place it would turn violet.
        if (hsl.h > 0.5 && hsl.h < 0.78 && hsl.s > 0.25) { hsl.h = 0.57; hsl.s = 0.2; hsl.l = Math.min(0.75, Math.max(0.52, hsl.l)); }
        col.setHSL(lemon ? 0.115 : hsl.h, Math.min(hsl.s, 0.42), Math.min(0.82, Math.max(0.3, hsl.l * (hsl.s > 0.8 && hsl.l < 0.55 ? 0.75 : 1) + (lemon ? 0.2 : 0))), SRGB);
      } else if (b.wall) {
        const shades = READ_WALLS[b.wall];
        col.set(shades[Math.floor(j * shades.length)]);
      } else {
        const own = (style === STONE || style === LAMELLA) && QUARTERS.find((q) => inside(q.ring, x0, y0n));
        const p = own ? own.bricks : avenyn ? 0.14 : style === STONE ? 0.3 : style === LAMELLA ? 0.55 : style === INDUSTRY ? 0.3 : 0;
        brick = j2 < p;
        const pal = own ? (brick ? own.brick : own.plaster) : brick ? BRICK : hut ? HUT_WALLS : low && !garage ? SHED_WALLS : avenyn && (style === STONE || style === LAMELLA) ? AVENYN_WALLS
          : (style === WOOD || style === LANDSHOVDING) && (inside(HAGA, x0, y0n) || toSegment(x0, y0n, ...HAGA_NYGATA) < 70) ? HAGA_WALLS : PALETTE[style];
        col.set(pal[Math.floor(j * pal.length)]);
      }

      const joins = look?.joined && rings.length === 1; // a whole block with its yard has no house next door
      const party = joins || look?.skirt?.[3] ? beside(bi, outer) : null; // the walls against the next house of the block: the roof runs on over them
      const roof = steeple ? { kind: 'flat', eaves: h } : (party && joins && joinedRoof(outer, party, look.joined, h)) || planRoof(b, style, outer, rings, h - mh, area, perim, j3, low && b.c !== 'garages' && j2 < (hut ? 0.2 : 0.7), look?.skirt?.[3] ? party : null);
      const works = b.works ?? look?.works; // `b.works`: on a house without a look
      if (roof.kind !== 'flat') pitched++;
      const planted = look?.planted ? 2 : look?.paved ? 3 : 0; // see the roofs in facade-shader.js. Round a top floor that is set back lies a terrace
      const photo = look?.asSeen && b.rc; // `sheet` is only a guess there, for houses whose roof nobody could read off the photo
      const roofStyle = (roof.kind === 'flat' || planted || look?.pasted) && !steeple ? ROOF_FLAT
        : (roof.kind === 'inset' && !look?.tiles && !(roof.hip && (seen ? seen.tiles : clay(b.rc ?? TILE_ROOF[0]))))
          || (look?.sheet && !(photo && clay(b.rc)))
          || style === CHURCH
          || (style === MODERN && !look?.modernTiles)
          || style === INDUSTRY
          || hut
          || (seen && !seen.tiles)
          || (!seen && !look?.tiled && style === STONE && ((j * 313) % 1 < 0.55 || (b.rc && !clay(b.rc))))
          ? ROOF_METAL : ROOF_TILE;
      if (steeple || (seen?.roof && roof.kind !== 'flat')) roofCol.set((steeple ?? seen).roof);
      else if (look?.sheet && !photo && roof.kind !== 'flat') roofCol.set(typeof look.sheet === 'string' ? look.sheet : look.sheet[Math.floor(j2 * look.sheet.length)]);
      else if (b.rc) {
        // Read off a sunlit aerial photo (pipeline/roof_colours.py); our own sun brightens it once more.
        roofCol.set(low && b.rc === b.read ? outOfShade(b.rc) : b.rc).getHSL(hsl, SRGB);
        const copper = verdigris(hsl);
        if (hsl.h > 0.9) hsl.h = 0.4 * (hsl.h - 1) + 1.01; // the sky's blue in the photo turns red paint to crimson
        const flat = roofStyle === ROOF_FLAT, pale = hsl.l > 0.7 && depthOf(hsl) < 0.1, blue = !copper && hsl.h > 0.5 && hsl.h < 0.75;
        const faint = !copper && hsl.h > 0.24 && hsl.h < 0.505; // a breath of green or cyan on grey sheet or felt comes from the photo. With more than 0.02 the paint could take it for copper
        const violet = hsl.h > 0.65 && hsl.h <= 0.9; // nor is a roof lilac: that is the sky on grey tiles or sheet
        const grey = hsl.s < 0.13 || faint || blue || pale; // sheet, not clay
        const kept = b.clay ?? look?.clay; // how much of the photo's lightness and colour tiles keep: `clay` in suburbs.js, or set by a district for a house
        const ochre = hsl.h > 0.09 && hsl.h < 0.2; // nobody paints a roof yellow: weathered felt or sheet
        roofCol.setHSL(copper ? hsl.h * 0.45 + 0.13 + j3 * 0.04 : hsl.h, Math.min(hsl.s, copper ? 0.1 : violet ? 0.02 : faint ? 0.02 : blue || pale ? 0.08 : ochre ? 0.16 : flat ? look?.bleached ? 0.18 : 0.3 : kept ? hsl.s * kept[1] : 0.42),
          copper ? Math.min(0.68, Math.max(0.5, hsl.l * 0.88)) : flat ? Math.min(hsl.l * 0.78, grey ? 0.6 : look?.bleached ? 0.44 : 0.4) : grey ? Math.min(0.58, hsl.l * 0.75) : kept ? hsl.l * kept[0] : Math.min(0.43, hsl.l * 0.4 + 0.16), SRGB);
      }
      else if (roofStyle === ROOF_FLAT) roofCol.set((look?.deck ?? FELT)[Math.floor(j3 * (look?.deck ?? FELT).length)]).offsetHSL(0, 0, (j - 0.5) * 0.06);
      else { const pal = (!seen && !look && style === STONE && QUARTERS.find((q) => inside(q.ring, x0, y0n))?.roofs) || (roofStyle === ROOF_TILE ? TILE_ROOF : METAL_ROOF); roofCol.set(pal[Math.floor(j2 * pal.length)]); }

      // The street door sits near the uphill side so no floor is buried; the walls run down to the lowest
      // corner as a stone basement. On steep sites the lift is limited, so roofs don't tower over the hill.
      let lo = Infinity, hi = -Infinity;
      const ground = rings.map((r) => {
        const g = new Array(r.length / 2);
        for (let i = 0; i < g.length; i++) g[i] = ctx.heightAt(r[2 * i], -r[2 * i + 1]);
        return g;
      });
      for (const y of ground[0]) { if (y < lo) lo = y; if (y > hi) hi = y; }
      if (!isFinite(lo) || !isFinite(hi)) lo = hi = 0;
      const drop = hi - lo;
      const up = drop < 2 ? drop : Math.min(Math.max(2, drop * 0.6), 5); // with the eaves under 3 m above the lowest corner a house starts there: as lift() in pipeline/measure_heights.py, which `h` comes from; huts have a rule of their own there, up to 60 m2
      let base = lo + (look?.street ? 0 : low && !(area >= 60 && isMeasured(b)) ? drop * 0.6 : h + up < 2.95 ? 0 : up * (1 - (look?.dug ?? 0))) + mh; // 5 cm for rounding
      if (b.floor !== undefined) base = b.exact ? b.floor : Math.max(base, b.floor); // as surveyed, where the game's ground has a hollow that is not there: pipeline/house_floors.py
      const deeper = b.under ? Math.min(base - lo - mh, b.under === true ? Infinity : b.under) : 0; // a floor more on the lower side in place of that stone, with the door down there and the eaves where they were; a number: that floor is at most so high, m, and stands on stone
      const cellar = b.cellar ?? 0; // metres that the ground floor stands higher, on a cellar, with the eaves and the roof where they were; the doors stay where they would be without it, down at the ground
      base += cellar - deeper;
      // Between its corners a long wall can cross a hollow, and a yard can lie lower than the street: the walls go down to the ground there too.
      let foot = lo;
      if (!mh) for (const r of rings) for (let i = 0; i < r.length; i += 2) {
        const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], n = Math.ceil(Math.hypot(dx, dy) / 2);
        for (let j = 0; j < n; j++) foot = Math.min(foot, (ctx.footAt ?? ctx.heightAt)(r[i] + (dx * j) / n, -r[i + 1] - (dy * j) / n)); // footAt: the ground as it is drawn, where that is another
      }
      const bottom = mh ? base : foot - (b.deep ?? 0.5); // `deep`: further down, for a house across the edge of the height grid, where the ground beyond comes later
      const eaves = roof.eaves + deeper - cellar, yE = base + eaves;
      b.top = yE; // m, what one stands on up there, lower behind a parapet: for the cars on the roof of a parking house (far-yards.js)
      // Churches get a single row of tall windows (two in towers).
      const floors = (look?.hall ? look.hall : style === CHURCH ? (eaves > 18 ? 2 : 1) : (ARENAS.has(b.c) && !seen) || style === PLAIN ? 1 : storeys(b, roof.eaves, style, seen || look, look?.set?.[0])) + Math.round(deeper / FLOOR);
      const seeds = look?.seeds ?? quarter?.seeds;
      let seed = seen?.seed ?? look?.seed ?? seeds?.[Math.floor(j3 * seeds.length)];
      if (seed === undefined) {
        const but = style === LANDSHOVDING ? ROUND : -1;
        seed = Math.floor(j3 * 255);
        if (seed === but) seed++;
        // Works look worn more often than houses, and in the streets people know no house does. An open parking deck is no works.
        const isWorks = style === INDUSTRY && !look?.paved;
        if (isWorks && (j * 7877) % 1 < WORN_WORKS) seed = wornSeed(seed, true);
        else if (!isWorks && Math.hypot(x0, y0n) < KNOWN) seed = wornSeed(seed, false, but);
      }

      const ov = roof.kind !== 'flat' && area > 40 && !look?.trim && (look?.eaves ?? EAVES[style]) || 0;
      const over = ov ? rings.map((r) => (roof.joined ? insetFree(r, -ov, roof.joined) : shrunk(r, -ov, r === outer && roof.party))) : NO_RINGS;
      // Height of the roof above the eaves at a point on a wall or `d` metres out from it, and where along a wall it bends.
      // A flat roof has 0 at the wall and drops a little at its edge.
      const upAt = roof.planes ? (x, y) => roofAt(roof.planes, x, y) : roof.wings ? (x, y, d) => wingsAt(roof.wings, x, y, d) : (x, y, d) => (d ? -eaveDrop : 0);
      const crossed = b.gables?.split(' ').includes('X');
      const bends = roof.planes ? (x, y, dx, dy) => edgeCuts(roof.planes, x, y, dx, dy) : roof.wings ? (x, y, dx, dy) => { const cuts = wingCuts(roof.wings, x, y, dx, dy); return b.gables ? noSlivers(crossed ? crossCuts(cuts, roof.wings, x, y, dx, dy) : cuts, Math.hypot(dx, dy)) : cuts; } : () => NO_CUTS;
      const eaveDrop = roof.kind === 'inset' ? Math.min(0.2, (ov * roof.rise) / roof.inset) : 0;

      const lower = bowls.find((o) => o.tiers.includes(b));
      if (lower) { col.set('#a5a39c'); lowerStand(t, outer, lower.hole, bottom, base + 1, base + LOWER_TIER, col, lower.seat, seed, triangulate([outer])); return; }

      // ---- walls
      const runs = gateways.get(bi);
      const walled = roof.kind === 'flat' && !steeple && ((area > 300 && h > 5) || look?.cap); // a parapet round the roof
      const gateTop = (walled ? yE - PARAPET : yE) - 0.15; // no gateway reaches the roof, also where the ground rises under the house
      if (runs) gateTops.set(bi, gateTop);
      t.setColor(col);
      // Row houses keep a door on every wall: their longest ones are shared, so those doors are never seen.
      const wallBefore = (r, i, at, bays, room = 0, out = 0) => { // out: looking from this many metres before the wall
        const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy), m = (at + 0.5) / bays;
        return ahead(r[i] + dx * m + (dy / L) * out, r[i + 1] + dy * m - (dx / L) * out, dy / L, -dx / L, room);
      };
      let room = b.room ?? 0; // metres that a house wants free in front of its doors; one that has them nowhere makes do with less. It gets a front and a garden door, whatever its walls are made of
      const soilIn = (r) => (i, bays) => (b) => { // the ground at the wall in the middle of a bay, from the ground floor
        const k = (i + 2) % r.length, m = (b + 0.5) / bays;
        return ctx.heightAt(r[i] + (r[k] - r[i]) * m, -r[i + 1] - (r[k + 1] - r[i + 1]) * m) - base;
      };
      const fromStreet = (soil) => (b) => soil(b) + cellar; // as for a house without its cellar
      // `footing`: a door only where the ground right before it is near its sill
      const footing = (r, i, at, bays) => { const soil = look?.footing ? soilIn(r)(i, bays)(at) : 0; return soil < 0.4 && soil > -1; };
      const clearIn = (r) => (i, at, bays) => !wallBefore(r, i, at, bays, room) && footing(r, i, at, bays) && !noDoorAt(b, r, i, at, bays) && !(sunk && ctx.heightAt(...before(r, i, at, bays)) > base + sunk);
      let sunk = b.under ? 0.7 : 0; // metres that the ground before a door may lie above its sill on a steep slope, unless the house then has none
      const pick = () => houseDoors(outer, (i, bays) => fromStreet(soilIn(outer)(i, bays)), BAY[style], j, clearIn(outer));
      let small = (room || look?.villa || (style === WOOD && !ROWS.has(b.c))) && area < 400 ? pick() : null;
      if (room && small && !small.length) { room = 0; small = pick(); }
      if (sunk && small && !small.length) { sunk = 0; small = pick(); }
      const doors = !low ? null : b.gates ? b.gates.map((to) => facing(outer, to)) : look?.gates ? [facing(outer, look.gates)] : look?.doors ? lookSides(outer, { to: look.doors }).sides : shedDoors(outer, { garage, row: b.c === 'garages', area, rnd: j2, lane: b.lane, clear: (i) => !wallBefore(outer, i, 0, 1) && !(garage && wallBefore(outer, i, 0, 1, 0, 2)), soil: garage ? undefined : (i) => soilIn(outer)(i, 1)(0) });
      const flags = (brick ? F_BRICK : 0) | (mh ? F_RAISED : 0), office = style === MODERN && !mh && (area > 150 || !!b.doors);
      const lived = style === MODERN && !mh && (look?.homes ?? (DWELLINGS.has(b.c) && floors > 2));
      // Offices: bays as the shader draws them, and an entrance as wide as `span` bays on the front and the back.
      const narrow = seed / 255 < 0.45, wide = !narrow && seed / 255 < 0.75, span = wide ? 1 : 3, side = office ? (span - 1) / 2 : 0; // side: bays on both sides of its door that belong to an entrance
      const bay = mh ? 0 : office ? (narrow ? 1.6 : wide ? 2.7 : 1.35) : look?.tight ? tightBay(seed) : BAY[style];
      const kind = // for the shader
        look?.fresh && style === LAMELLA ? FRESH
        : look?.penny || look?.pairs ? LAMELLA | (15 << 4)
        : look?.casements ? style | (15 << 4)
        : look?.slab ? SLAB
        : look?.row ? CLOSED
        : style;
      walls.set([base, eaves, kind, seed, floors + (look?.tight ? TIGHT : 0)], bi * WALL);
      const sunny = look?.balcony ? lookSides(outer, [look.balcony].flat()[0]) : balconySides(style === LAMELLA && !mh && floors >= 3 && floors <= 12 && j2 < 0.72 && !look?.plain ? outer : null);
      // Town houses of a quarter that has them: the ground floor in a stone of its own, stacks of iron balconies over it. Its height is the shader's.
      const street = floors > 2 ? Math.min(4, (eaves / floors) * 1.25) : 0, ownFoot = street && style === STONE && !look && !steeple ? footAt(x0, y0n) : null, footed = ownFoot ? [street, ownFoot[Math.floor(j2 * 7919) % ownFoot.length], 0] : null;
      const iron = street && !mh && (j * 631) % 1 < (seen?.iron ?? look?.iron ?? quarter?.iron ?? 0);
      const next = party ?? (!mh && !low && (style === STONE || style === LAMELLA || style === LANDSHOVDING || style === MODERN) ? beside(bi, outer) : null); // the houses along each wall
      const isEnd = (r, i, L) => { // a wall of `gable`: a short one, or one that faces along `across`
        const k = (i + 2) % r.length, to = look?.across?.to;
        return to ? Math.abs((r[k + 1] - r[i + 1]) * to[0] - (r[k] - r[i]) * to[1]) > 0.7 * L : L < end;
      };
      if (look?.across) sunny.sides = sunny.sides.filter((i) => { const k = (i + 2) % outer.length; return !isEnd(outer, i, Math.hypot(outer[k] - outer[i], outer[k + 1] - outer[i + 1])); });
      if (next && sunny.sides.length) sunny.sides = sunny.sides.filter((i) => !next[i]);
      const fronts = office ? houseDoors(outer, soilIn(outer), bay, j, clearIn(outer)) : small;
      for (let ri = 0; ri < rings.length; ri++) {
        const r = rings[ri], g = ground[ri], n = r.length;
        if (ri && b.c === 'stadium') {
          // The pitch side is open: rows of seats climb away under the roof.
          const back = [16, 11, 7, 4].map((d) => insetRing(r, d)).find(Boolean);
          // Where the ring is narrow the seats stop short of the outer wall.
          for (let pass = 0; back && pass < 12; pass++) {
            const pull = new Set();
            for (let v = 0; v < n; v += 2) {
              const w = (v + 2) % n;
              for (const m of [0, 0.25, 0.5, 0.75]) {
                if (!clearOf([outer], back[v] + (back[w] - back[v]) * m, back[v + 1] + (back[w + 1] - back[v + 1]) * m, 1.5)) { pull.add(v); if (m) pull.add(w); }
              }
            }
            if (!pull.size) break;
            for (const v of pull) { back[v] += (r[v] - back[v]) * 0.15; back[v + 1] += (r[v + 1] - back[v + 1]) * 0.15; }
          }
          if (back) { stands(t, r, back, base + (bowls.some((o) => o.b === b) ? LOWER_TIER + 0.6 : 1.2), base, yE - 2.2, yE, col, soffitCol, SEAT[Math.floor(j * SEAT.length)], seed); t.setColor(col); continue; }
        }
        let hue = 0; // how many of `look.hues` the walls before this one used
        const court = look?.yard && !ri ? lookSides(outer, { min: 3, court: 1 }).sides : null;
        const backs = look?.penny && !ri ? yardWalls(r, look.penny.steps) : null;
        for (let i = 0; i < n; i += 2) {
          const k = (i + 2) % n;
          const ax = r[i], ay = r[i + 1], dx = r[k] - ax, dy = r[k + 1] - ay;
          const L = Math.hypot(dx, dy);
          if (L < 0.01) continue;
          const drawn = t.ni;
          t.setNormal(dy / L, 0, dx / L);
          const bays = bay ? baysOf(L, bay) : 0;
          // Gateways: the wall starts above the opening where a street goes through (see passages.js).
          let gates = runs?.length ? wallOpenings(runs, ax, -ay, ax + dx, -ay - dy) : NO_GATES;
          for (const o of gates) o.push(Math.max(bottom, Math.min(gateTop, Math.min(...[o[0], o[1]].map((s) => ctx.heightAt(ax + dx * s, -ay - dy * s))) + passageHeight(o[2], h) - 0.15)));
          let blanks = gates.length && bays ? blankBays(gates, bays, L, base, eaves, floors, style) : NO_GATES;
          const joins = !ri && next?.[i] > 0; // against the house next door
          const over = joins && !!look?.overlook && h - next[i] > 1; // windows onto the roof of the lower part, in front of it
          const fire = joins && !over && !look?.blind && !(look?.penny && L > END) && L >= end; // against the house next door
          const yard = !!backs?.includes(i), roll = (j * 131 + L * 0.37) % 1;
          const able = bays && !fire && !over && !yard && !(fronts && (ri || !fronts.includes(i))) && !(office && bays < span + 2)
            && !(!ri && sunny.backs && sunny.sides.includes(i))   // the entrances are on the other side
            && !look?.slab && !look?.terrace                      // dressSlab() and dressTerrace() set their own, on the ground
            && !look?.wells && !(look?.stairwell && L <= STAIRS_FROM)
            && (!look?.shut || (look.shut.length && dy * look.shut[0] - dx * look.shut[1] > 0.7 * L)); // `shut: [x, z]`: the only door is on that side
          let given = b.doors ?? (b.pathDoors && pathEndsAt(b.pathDoors, ax, ay, dx, dy, L, gates, 1 / bays, !able) ? b.pathDoors : null); // see districts/path-doors.js
          const wanted = able && !given;
          const soil = soilIn(r)(i, bays), line = (b) => g[i / 2] + ((g[k / 2] - g[i / 2]) * (b + 0.5)) / bays - base; // the ground as it is, and as a straight line between the corners
          // The real ground along this wall, where the look asks for it, and the doors down there.
          const footTop = (foot) => (look && !foot[5] && gates.length && Math.abs(gates[0][3] - base - foot[0]) < 1.2 ? gates[0][3] - base : foot[0]); // m over the floor: level with the top of a gateway
          const under = look?.grounded && !given && !ri && !mh && bays ? (s) => base - ctx.heightAt(ax + dx * s, -ay - dy * s) : null;
          const near = fromStreet(under ? line : soil); // groundDoors() starts from the bay that the straight line gives
          // Stairwells where the look says they are; each has its own door, drawn with its own stretch of wall below.
          const wells = look?.wells && !given && !ri && !fire && L > 14 && L >= end && (!look.balcony || sunny.backs !== sunny.sides.includes(i)) ? wellBays(L, bays, look.wells.every) : null;
          let door = wanted ? doorBay(bays, near, roll) + 1 : 0;
          const clear = (at) => clearIn(r)(i, at, bays);
          if (door && (blanks.length || !clear(door - 1))) door = freeBay(door - 1, blanks, bays, side, near, clear) + 1; // no door onto the wall of the house opposite
          if (door && !ri && !office && style === LAMELLA && L > 14 && floors > 2 && !look?.tight && !blanks.length) door = openStairs(door - 1, bays, near, clear) + 1;
          // No bay can take a door at street level: then the entrance goes down to the ground, in a strip of wall of its own.
          const plainWall = !under && !mh && !low && !given && !gates.length && !look?.penny && !look?.row && !look?.pairs && !look?.stairwell && !look?.loft;
          if (!door && wanted && plainWall && (fronts || doorBay(bays, line, roll) >= 0)) door = freeBay(Math.floor(roll * bays), [], bays, side, soil, clear, farBelow) + 1;
          const sink = door && plainWall && farBelow(soil(door - 1)) ? -soil(door - 1) : 0;
          const isBack = (q) => sunny.backs && sunny.sides.includes(q); // the entrances are on the other side
          const inBlank = (b) => blanks.some((o) => (b + 1) / bays > o[0] + 1e-9 && b / bays < o[1] - 1e-9);
          const steep = look?.grounded === 2;
          let lowDoors = [];
          const atEnd = under && L <= 14 && r.some((x, q) => q % 2 === 0 && !isBack(q) && Math.hypot(r[(q + 2) % n] - x, r[(q + 3) % n] - r[q + 1]) > 14); // the end of a slab
          if (atEnd && !office && !(steep && look.plain)) door = 0; // the way in is not there
          if (under && look.wells) { if (wells) lowDoors = wellDoors(wells, (b) => under((b + 0.5) / bays)); }
          else if (under && !fire && !over && !fronts && !office && !look.shut && !yard && !isEnd(r, i, L) && !isBack(i) && (door || L > (steep && (look.plain || !atEnd) ? 12 : 14))) {
            ({ door, low: lowDoors } = groundDoors(door ? door - 1 : Math.floor(((j * 131 + L * 0.37) % 1) * bays), bays, L > 14 && floors > 2, (b) => under((b + 0.5) / bays),
              (b) => clear(b) && !inBlank(b) && under((b + 0.5) / bays) > Math.min(-0.13, 2.8 - eaves), steep, roomFor(style, floors, eaves / floors, look.foot && [footTop(look.foot), ...look.foot.slice(1)]))); // not in a gateway, nor up through the eaves of a low house
          }
          if (door && office && steep && under && bays > 2) door = levelBay(door, bays, (b) => under((b + 0.5) / bays), (b) => clear(b) && ![b - 1, b, b + 1].some(inBlank));
          if (!given && !door && !lowDoors.length && !wells && !under && b.pathDoors && pathEndsAt(b.pathDoors, ax, ay, dx, dy, L, gates, 1 / bays, true)) given = b.pathDoors; // no bay can take a door of the game's own
          const blind = !ri && (look?.blind || isEnd(r, i, L)); // the windowless end of a slab
          // In the earth, on the uphill side: it comes up to the ground, with the block's other entrances, as the doors of a map do.
          // Not in a windowless wall, which has no door, in an office, whose entrance is several bays wide, or under eaves too low for it; nor where the front is dressed around the door, or another entrance lies further down.
          if (door && plainWall && !blind && !office && !look?.dress && !blanks.length && soil(door - 1) > EARTH) {
            const every = style === LAMELLA && L > 14 && floors > 2 && !look?.tight ? ENTRANCES : bays;
            const all = Array.from({ length: bays }, (_, b) => b).filter((b) => b % every === (door - 1) % every && clear(b));
            const up = all.filter((b) => Math.abs(soil(b)) <= LEVEL).flatMap((b) => [ax + (dx * (b + 0.5)) / bays, -ay - (dy * (b + 0.5)) / bays]);
            if (!all.some((b) => farBelow(soil(b))) && doorsOnWall(up, { ax, ay, dx, dy, L, bays, reach: 0, base, eaves, floors, heightAt: ctx.heightAt, clear, near: PATH_NEAR }).length) { given = up; door = 0; }
          }
          if (door && office) {
            door = Math.min(Math.max(door, 2), bays - 1, 62);
            const m = (door - 0.5) / bays, w = (L / bays) * span * 0.5, ch = Math.min(2.72, (eaves / floors) * 0.92 + 0.09);
            if (!blind) canopies.push(ax + dx * m, base + ch - sink, -ay - dy * m, dx / L, dy / L, w + 0.25, 0, 1, 0.055, 0.06, 0.065);
          }
          if ((door || lowDoors.length) && !ri && !wells) sunny.doors[i] = door || lowDoors[0] + 1;
          if (door && ri === 1) (sunny.within ??= {})[i] = door; // round a yard
          const mute = look?.blind === 'boards' ? WOOD : look?.blind === 'sheet' ? INDUSTRY : LAMELLA; // what it is made of; 'sheet': corrugated
          const plain = blind && given; // a door in it stands in a wall of one floor, so that no window comes over it
          const wall = { ax, ay, dx, dy, L, bays: plain ? baysOf(L, BAY[LAMELLA]) : bays, reach: office && !blind ? (span - 1) / 2 : 0, base, eaves, fh: eaves / floors, floors: plain ? 1 : floors, near: b.doors ? undefined : PATH_NEAR, heightAt: ctx.heightAt, clear: (at) => clearIn(r)(i, at, plain ? baysOf(L, BAY[LAMELLA]) : bays),
            exact: !!(b.doors || b.exactDoors) && !gates.length && yields(style, look) };
          const mapped = given && wall.bays && !fire ? doorsOnWall(given, wall).filter((o) => !gates.some((q) => o.s1 > q[0] && o.s0 < q[1])) : NO_GATES;
          const { place, bay: inBays } = mapped.length ? bayWarp(mapped) : EVEN;
          if (given && bays && !fire && !blind && !gates.length) blanks = sunkBays(wall, place);
          if (mapped.length && !ri) sunny.mapped[i] = { doors: mapped, place };
          if (mapped.length && ri === 1) (sunny.withinMapped ??= {})[i] = { doors: mapped, place };
          for (const o of mapped) {
            entrances.push(ax + dx * o.m, -ay - dy * o.m);
            if (!office && style !== INDUSTRY && !look?.dress && !look?.casements && !look?.stairwell && !look?.pairs && base + o.rise - ctx.heightAt(ax + dx * o.m, -ay - dy * o.m) > 0.12) doorsteps.push(ax + dx * o.m, base + o.rise + 0.02, -ay - dy * o.m, dx / L, dy / L, 0.85, 0, 1, STEP.r, STEP.g, STEP.b); // the ground falls away along the wall
            if (office && !blind) canopies.push(ax + dx * o.m, base + o.rise + Math.min(2.72, o.storey * 0.92 + 0.09), -ay - dy * o.m, dx / L, dy / L, (L / bays) * span * 0.5 + 0.25, 0, 1, 0.055, 0.06, 0.065);
          }
          const levelDoor = (m, rise) => !!look?.level && !ri && !mh && ramp(t, ctx, ax + dx * m, -ay - dy * m, base + 0.02, rise, dx / L, -dy / L, m * L, (1 - m) * L, ramps);
          if (door && style !== INDUSTRY) {
            const m = (door - 0.5) / bays, rise = -soil(door - 1) - sink;
            if (!blind && !levelDoor(m, rise) && rise > 0.12 && !look?.casements?.canopy) doorsteps.push(ax + dx * m, base + 0.02, -ay - dy * m, dx / L, dy / L, office ? (L / bays) * span * 0.5 : 0.85, 0, 1, STEP.r, STEP.g, STEP.b);
          }
          const gable = (style === LAMELLA || fire || blind) && !mh && [0.25, 0.5, 0.75].some((m) => upAt(ax + dx * m, ay + dy * m, 0) > 0.3); // goes on above the eaves: a moulding there would run right across it
          const storeysHere = doors ? (ri || !doors.includes(i) ? 1 : garage ? GARAGE_DOORS : SHED_DOOR) : Math.min(floors, SOBER - 1) + (look?.tight || lived ? TIGHT : 0) + (style !== PLAIN && (gable || look?.pairs || look?.sober || look?.terrace || look?.tip) ? SOBER : 0), inward = ri ? !!look?.well : court?.includes(i),
            allBits = (
              look?.pairs
              || look?.casements
              || look?.penny
              || look?.row
              ? flags : flags | (door << DOOR_SHIFT)
            ) & (inward ? ~F_BRICK : ~0);
          let count = storeysHere, bits = allBits; // of the stretch being drawn
          const own = fire || inward ? col.clone() : null;
          const bare = look?.across?.brick ? flags | F_BRICK : flags; // of a blind wall
          if (blind) { door = 0; col.set(look.gable); t.setColor(col); t.setFac(mute | (15 << 4), seed, count, bare); }
          else if (fire) {
            // Bare up to the roof, and where it shows above a lower house often clad in sheet or painted dark.
            const w = (j * 409 + i * 0.31) % 1, clad = h - next[i] > SHOWS && style !== MODERN && !look, sheet = clad && w < 0.45, paint = clad && !sheet && w < 0.55;
            if (sheet) col.set(FIRE_SHEET[Math.floor(w * 7) % FIRE_SHEET.length]); else if (paint) col.set(FIRE_PAINT);
            t.setColor(col); t.setFac((sheet ? INDUSTRY : LAMELLA) | (15 << 4), seed, count, sheet || paint ? flags & ~F_BRICK : flags);
          } else { if (inward) t.setColor(col.set(ri ? look.well : look.yard)); t.setFac(kind, seed, count, bits); }
          const ways = look?.penny && door && !gates.length ? entrancesOf(door, bays, L) : NO_GATES; // deep entrances: openings like gateways
          if (ways.length) gates = ways.map((o) => [...o, headOf(base)]);
          let cuts = bends(ax, ay, dx, dy).map(inBays); // in the bays of the shader; place() says where on the wall
          if (gates.length || blanks.length || mapped.length) cuts = [...new Set([...cuts, ...gates.flatMap((o) => [o[0], o[1]]), ...blanks.flatMap((o) => [o[0], o[1]]), ...mapped.flatMap((o) => [o.s0, o.s1])])].sort((p, q) => p - q);
          let d0 = base - g[i / 2], d1 = base - g[k / 2];
          if (d0 > 2.4 || d1 > 2.4 || d0 < -0.3 || d1 < -0.3) {
            // Where the ground bulges above the straight line between the corners, windows would drown in it.
            let up = 0;
            for (const m of [0.25, 0.5, 0.75]) up = Math.max(up, d0 + (d1 - d0) * m - base + ctx.heightAt(ax + dx * m, -ay - dy * m));
            d0 -= up; d1 -= up;
          }
          const fall = under ?? ((s) => d0 + (d1 - d0) * place(s)); // from the ground floor down to the ground
          if (under) cuts = [...new Set([...cuts, ...Array.from({ length: bays - 1 }, (_, b) => (b + 1) / bays)])].sort((p, q) => p - q);
          // Where the ground is not the straight line between the corners, the wall is cut into pieces that follow it, and each entrance has a stretch of its own.
          let rough = !!sink && !blind;
          if (plainWall && !given && !blind && !fire) for (let b = 0; b < bays && !rough; b++) rough = Math.abs(soil(b) - line(b)) > ROUGH;
          if (plainWall && !given && !blind && wells?.some((b) => stairsDown(-soil(b)))) rough = true;
          const entries = new Map(door ? [[door - 1, sink]] : []); // bay: how far below the ground floor its door is
          // The other entrances of a long block, the same ones as in the shader.
          const more = [];
          if (door && style === LAMELLA && L > 14 && floors > 2 && !mh && !look?.tight) {
            for (let b = (door - 1) % ENTRANCES || ENTRANCES; b < bays - 1; b += ENTRANCES) {
              const m = (b + 0.5) / bays, up = -soil(b), down = rough && farBelow(-up) ? up : 0, rise = up - down, drawn = rough ? up : fall(m);
              if (b === door - 1 || drawn < -0.13 || drawn > (rough ? DEEPEST - 0.01 : 0.66)) continue;
              const wall = wallBefore(r, i, b, bays);
              if (wall === STEPS_OUT[0] || (wall && rough)) continue; // inside the house next door, where nobody sees it; a wall in pieces can do without a door that opens onto another
              more.push(m); entries.set(b, down);
              if (!levelDoor(m, rise) && rise > 0.12) doorsteps.push(ax + dx * m, base + 0.02, -ay - dy * m, dx / L, dy / L, 0.85, 0, 1, STEP.r, STEP.g, STEP.b);
            }
          }
          if (door && !mh) for (const m of ways.length ? ways.map((o) => (o[0] + o[1]) / 2) : [(door - 0.5) / bays, ...more]) entrances.push(ax + dx * m, -ay - dy * m);
          for (const b of wells ?? []) {
            const m = (b + 0.5) / bays, up = -soil(b), down = rough && stairsDown(up) ? up : 0, rise = up - down;
            if (down) entries.set(b, down);
            if (rise > 0.12 && atStreet(rise)) doorsteps.push(ax + dx * m, base + 0.02, -ay - dy * m, dx / L, dy / L, 0.85, 0, 1, STEP.r, STEP.g, STEP.b);
            if (atStreet(rise)) entrances.push(ax + dx * m, -ay - dy * m);
          }
          // Stretches in another colour: a strip of windows up a closed end wall, or pale parts at the bends of a long front (`style`: the strip is a wall of that style, not of the house's).
          let parts = !ri && !fire && (
            blind && !look.clad?.gables ? (L > 1.2 && L < look.stairs?.under ? look.stairs : look.strip)
            : look?.clad ? cladding(look.clad, outer, ax, ay, dx, dy, L)
            : look?.stairLine ? stairLine(look.stairLine, L)
            : look?.fields && onField(look.fields, dx, dy, L) ? fieldsOf(look.fields, L, bays)
            : look?.stretch ? stretchOf(look.stretch, dx, dy, L)
            : null
          );
          if (parts && mapped.length && (blind || look.clad || look.stairLine) && !parts.at) parts = { ...parts, from: inBays(parts.from), to: inBays(parts.to) }; // those are measured on the wall itself
          const plainYard = look?.streetFoot === 2 && !!look.clad && !!parts; // no `foot` under what its walls towards the yard are clad in
          if (parts) cuts = [...new Set([...cuts, ...(parts.at?.flat() ?? [parts.from, parts.to])])].sort((p, q) => p - q);
          if (wells) cuts = [...new Set([...cuts, ...wells.flatMap((b) => [b / bays, (b + 1) / bays])])].sort((p, q) => p - q);
          // A house on a high cellar: the door is down at the ground, in a stretch of wall of its own.
          const lift = look?.loft && !ri && !fire ? look.loft : 0;
          if (lift && door) cuts = [...new Set([...cuts, (door - 1) / bays, door / bays])].sort((p, q) => p - q);
          if (rough) {
            const own = [...entries.keys()].flatMap((b) => [(b - side) / bays, (b + side + 1) / bays]);
            cuts = [...new Set([...cuts, ...own, ...groundBends(bays, (b) => soil(b - 0.5), ROUGH / 2)])].sort((p, q) => p - q);
          }
          const bands = look?.bands && !(blind && look.bands.fronts) && !ri && !fire && onBand(look.bands, dx, dy, L) ? floorBands(look.bands, eaves, floors) : null;
          // A long front painted as several houses: the colour changes between two bays, so no window is cut in half.
          const hues = look?.hues && bays && !ri && !fire && !blind && L > 6 ? hueBays(L, bays, look.hues.every) : null, before = hues ? col.clone() : null;
          if (hues) cuts = [...new Set([...cuts, ...hues.map((b) => b / bays)])].sort((p, q) => p - q);
          const loggias = look?.balcony?.into && bays && !ri && !fire && !gates.length && sunny.sides.includes(i) ? loggiaBays(bays, look.balcony, door) : null; // balconies let into the wall
          if (loggias) cuts = [...new Set([...cuts, ...loggias.flatMap((b) => [b / bays, (b + 1) / bays])])].sort((p, q) => p - q);
          const deep = (s) => t.setDepth(mh ? 0 : rough ? base - t.sink - ctx.heightAt(ax + dx * s, -ay - dy * s) : fall(s) - t.sink);
          const gateAt = (s0, s1) => gates.find((o) => s0 >= o[0] - 1e-9 && s1 <= o[1] + 1e-9);
          t.setCorners(outsideCorner(r, i), outsideCorner(r, k));
          if (low && !ri && doors?.includes(i)) { const half = garage ? 0.4 : Math.min(0.4, 0.5 / L); t.setSink(Math.max(0, Math.min(5, ...[-half, 0, half].map((s) => -soilIn(r)(i, 1)(s))))); } // in at the ground, not at the floor of the house uphill
          const carved = look?.row && !ri && pairedWall(L); // dressRow() draws this wall, with balconies let into it
          for (let q = 0; q < cuts.length - 1 && !carved; q++) {
            const s0 = cuts[q], s1 = cuts[q + 1];
            const hollow = loggias?.find((b) => s0 >= b / bays - 1e-9 && s1 <= (b + 1) / bays + 1e-9 && !mapped.some((o) => o.s0 < (b + 1) / bays && o.s1 > b / bays));
            if (hollow !== undefined) { // once for all pieces of the bay
              const from = hollow / bays, p0 = place(from), p1 = place((hollow + 1) / bays), m = (p0 + p1) / 2; // p0, p1: where the bay really is, beside mapped doors
              t.setSink(0);
              if (s0 < from + 1e-9) dressLoggia(t, { ...look.balcony, brick: bits & F_BRICK }, { ax, ay, ux: dx / L, uy: dy / L, L, s0: p0, s1: p1, base, bottom, eaves, floors, seed, col, cap, foot: look.foot, deep, soil: ctx.heightAt(ax + dx * m, -ay - dy * m) - base });
              t.setFac(kind, seed, count, bits);
              continue;
            }
            const w0 = place(s0), w1 = place(s1), px = ax + dx * w0, py = ay + dy * w0, qx = ax + dx * w1, qy = ay + dy * w1;
            if (rough) {
              const here = Math.floor(((s0 + s1) / 2) * bays), entry = [...entries.keys()].find((b) => Math.abs(b - here) <= side) ?? -1, down = entries.get(entry) ?? 0;
              t.setSink(down); count = storeysHere + Math.round((down * floors) / eaves); bits = (allBits & ((1 << DOOR_SHIFT) - 1)) | ((entry + 1) << DOOR_SHIFT);
              t.setFac(kind, seed, count, bits);
            }
            const e0 = upAt(px, py, 0), e1 = upAt(qx, qy, 0);
            const gate = gateAt(s0, s1), y0 = gate ? gate[3] : bottom, v0 = y0 - base;
            if (hues) t.setColor(col.set(look.hues.cols[(hue + hues.findLastIndex((b) => b / bays <= s0 + 1e-9)) % look.hues.cols.length]));
            const way = !look?.pairs && !look?.casements && mapped.find((o) => s0 >= o.s0 - 1e-9 && s1 <= o.s1 + 1e-9);
            if (way) {
              const foot = ri || plainYard ? null : look?.foot ?? footed, low = bottom - base, pale = look?.wells?.col;
              const pieces = bands ? bands.map(([from, to, on]) => from === null && look.bands.over ? [low, to, look.foot[1], look.foot[2]] : [from ?? low, to, on ? look.bands.col : pale, on && look.bands.smooth ? 0 : on && look.bands.over ? look.foot[2] : undefined])
                : foot && foot[0] > low ? [[low, foot[0], foot[1], foot[2] ? 1 : 0], [foot[0], undefined, pale]] : [plainYard ? [low, undefined, look.clad.col, look.clad.brick ? 1 : 0] : [low, undefined, pale]];
              const wide = { ...wall, place, count: plain ? 1 + (look?.sober ? SOBER : 0) : count, kind: plain ? LAMELLA : kind, seed, bits: plain ? bare : bits, pieces, up0: e0, up1: e1, col, cap };
              if (look?.evenRows) { // the storeys over the door keep the height they have beside it
                drawDoorway(t, { ...way, s0, s1 }, { ...wide, pieces: [[low, eaves / floors, pale]] });
                drawDoorway(t, { ...way, s0, s1, rise: 0, floors }, { ...wide, pieces: [[eaves / floors, undefined, pale]] });
              } else drawDoorway(t, { ...way, s0, s1 }, wide);
              t.setColor(col); if (blind) t.setFac(mute | (15 << 4), seed, count, bare); else t.setFac(kind, seed, count, bits);
              continue;
            }
            const on = parts && (parts.at ?? [[parts.from, parts.to]]).some(([from, to]) => s0 >= from - 1e-9 && s1 <= to + 1e-9);
            if (parts) {
              t.setColor(on ? cap.set(parts.col) : col);
              if (blind) { if (on && !look.clad?.gables) t.setFac(parts.seed ? MODERN : parts.style ?? kind, parts.seed ?? seed, count, flags); else t.setFac(mute | (15 << 4), seed, count, flags); }
              else if (on && parts.seed) t.setFac(MODERN, parts.seed, count, flags);
              else t.setFac(kind, seed, count, on ? (parts.brick ? bits | F_BRICK : bits & ~F_BRICK) : bits);
            }
            if (blanks.length && !fire && !blind) t.setFac(kind | ((blanks.find((o) => s0 >= o[0] - 1e-9 && s1 <= o[1] + 1e-9)?.[2] ?? 0) << 4), seed, count, bits);
            const well = wells ? wells.find((b) => s0 >= b / bays - 1e-9 && s1 <= (b + 1) / bays + 1e-9) ?? -1 : -1, rise = well < 0 ? 0 : -soil(well) - (entries.get(well) ?? 0);
            const own = well < 0 ? bits : (look.wells.brick ? bits : bits & ~F_BRICK) | (atStreet(rise) ? (well + 1) << DOOR_SHIFT : 0);
            if (wells) t.setFac(kind, seed, count, own);
            if (bands && (!gate || ways.length)) {
              const between = well < 0 && look.bands.between;
              for (const [low, high, inBand] of bands) {
                const on = inBand && well < 0; // a stairwell stays plain
                t.setColor(on ? cap.set(yard ? look.penny.panel : look.bands.col) : well >= 0 ? cap.set(look.wells.col) : between ? cap.set(between) : col);
                if (look.bands.over && well < 0) { // on a wall of render, the ground floor and the bands in the brick of `foot`
                  if (low === null) t.setColor(cap.set(look.foot[1]));
                  t.setFac(kind, seed, count, on || low === null ? own | F_BRICK : own);
                }
                if (look.bands.smooth || between) t.setFac(kind, seed, count, (on ? look.bands.smooth : between) ? own & ~F_BRICK : own);
                if (look.bands.blank) t.setFac(on ? mute | (15 << 4) : kind, seed, count, own); // covers the lower part of the windows, and of a door that is not a mapped one
                const b = low ?? y0 - base, top = high ?? eaves;
                deep(s0); t.vert(px, base + b, -py, L * s0, b, L, eaves);
                deep(s1); t.vert(qx, base + b, -qy, L * s1, b, L, eaves); t.vert(qx, base + top + (high ? 0 : e1), -qy, L * s1, top + (high ? 0 : e1), L, eaves);
                deep(s0); t.vert(px, base + top + (high ? 0 : e0), -py, L * s0, top + (high ? 0 : e0), L, eaves); t.quad();
              }
              t.setColor(col); continue;
            }
            if (lift && well < 0 && !(door && s0 >= (door - 1) / bays - 1e-9 && s1 <= door / bays + 1e-9)) {
              const sunk = (s) => t.setDepth(fall(s) + lift), H = eaves - lift;
              t.setFac(kind, seed, count, on && !parts.brick ? flags & ~F_BRICK : flags);
              if (wells) t.setColor(col);
              sunk(s0); t.vert(px, y0, -py, L * s0, v0 - lift, L, H); sunk(s1); t.vert(qx, y0, -qy, L * s1, v0 - lift, L, H);
              t.vert(qx, yE + e1, -qy, L * s1, H + e1, L, H); sunk(s0); t.vert(px, yE + e0, -py, L * s0, H + e0, L, H); t.quad();
              t.setFac(kind, seed, count, bits);
              continue;
            }
            const foot =
              look?.streetFoot && (ri || inward || plainYard) ? null
              : look?.foot
              ?? (ri || fire ? null : footed);
            if (foot && !blind) {
              const shut = kind | (blanks.length ? (blanks.find((o) => s0 >= o[0] - 1e-9 && s1 <= o[1] + 1e-9)?.[2] ?? 0) << 4 : 0);
              // The lowest floors in another material, [metres, colour, 1 for brick]: the same wall, cut in two.
              const f = footTop(foot), low = base + f;
              if (y0 < low && foot[3] && well < 0) {
                // A cellar floor: only a thin row of windows under its ceiling, drawn as the upper one of two very low floors.
                const row = Math.max(y0, low - LOW_ROW);
                t.setColor(cap.set(foot[1]));
                for (const [y1, y2, up, fac, n, H] of [[y0, row, 0, mute | (15 << 4), count, eaves], [row, low, LOW_ROW * 2 - f, kind, 2, LOW_ROW * 2]]) {
                  if (y2 - y1 < 0.01) continue;
                  const a = y1 - base + up, z = y2 - base + up, dip = (s) => (up ? t.setDepth(0) : deep(s));
                  t.setFac(fac, seed, n, bits & ~F_BRICK);
                  dip(s0); t.vert(px, y1, -py, L * s0, a, L, H); dip(s1); t.vert(qx, y1, -qy, L * s1, a, L, H);
                  t.vert(qx, y2, -qy, L * s1, z, L, H); dip(s0); t.vert(px, y2, -py, L * s0, z, L, H); t.quad();
                }
              } else if (y0 < low) {
                const H = foot[4] ? f : eaves; // `foot[4]`: a house of one storey to the shader, which gives the lowest of several a stone of its own
                t.setColor(cap.set(foot[1])); t.setFac(shut, seed, foot[4] ? 1 : count, foot[2] ? own | F_BRICK : own & ~F_BRICK);
                deep(s0); t.vert(px, y0, -py, L * s0, v0, L, H); deep(s1); t.vert(qx, y0, -qy, L * s1, v0, L, H);
                t.vert(qx, low, -qy, L * s1, f, L, H); deep(s0); t.vert(px, low, -py, L * s0, f, L, H); t.quad();
              }
              const y = Math.max(low, y0);
              t.setColor(on ? cap.set(parts.col) : well < 0 ? col : cap.set(look.wells.col)); t.setFac(shut, seed, count, on ? (parts.brick ? own | F_BRICK : own & ~F_BRICK) : own);
              deep(s0); t.vert(px, y, -py, L * s0, y - base, L, eaves); deep(s1); t.vert(qx, y, -qy, L * s1, y - base, L, eaves);
              t.vert(qx, yE + e1, -qy, L * s1, eaves + e1, L, eaves); deep(s0); t.vert(px, yE + e0, -py, L * s0, eaves + e0, L, eaves); t.quad();
              continue;
            }
            if (well >= 0) t.setColor(cap.set(look.wells.col)); else if (wells) t.setColor(col);
            if (look?.tip && !ri && e0 + e1 > 0.3) {
              // The gable above the eaves in boards.
              t.setColor(cap.set(look.tip)); t.setFac(WOOD | (15 << 4), seed, count, F_BRICK); t.setDepth(0); // stained, not painted
              t.vert(px, yE, -py, L * s0, eaves, L, eaves + 9); t.vert(qx, yE, -qy, L * s1, eaves, L, eaves + 9);
              t.vert(qx, yE + e1, -qy, L * s1, eaves + e1, L, eaves + 9); t.vert(px, yE + e0, -py, L * s0, eaves + e0, L, eaves + 9); t.quad();
              t.setColor(col); t.setFac(blind ? mute | (15 << 4) : kind, seed, count, blind ? flags : own);
              deep(s0); t.vert(px, y0, -py, L * s0, v0, L, eaves); deep(s1); t.vert(qx, y0, -qy, L * s1, v0, L, eaves);
              t.vert(qx, yE, -qy, L * s1, eaves, L, eaves); deep(s0); t.vert(px, yE, -py, L * s0, eaves, L, eaves); t.quad();
              continue;
            }
            if (look?.stairwell && !gates.length && !fire && !blind) {
              // Brick right up to the tiles, without the painted moulding that the shader draws along the eaves.
              const low = yE - 0.3, H = eaves + 9;
              deep(s0); t.vert(px, y0, -py, L * s0, v0, L, eaves); deep(s1); t.vert(qx, y0, -qy, L * s1, v0, L, eaves);
              t.vert(qx, low, -qy, L * s1, eaves - 0.3, L, eaves); deep(s0); t.vert(px, low, -py, L * s0, eaves - 0.3, L, eaves); t.quad();
              t.setFac(LAMELLA | (15 << 4), seed, count, own); t.setDepth(0);
              t.vert(px, low, -py, L * s0, eaves - 0.3, L, H); t.vert(qx, low, -qy, L * s1, eaves - 0.3, L, H);
              t.vert(qx, yE + e1, -qy, L * s1, eaves + e1, L, H); t.vert(px, yE + e0, -py, L * s0, eaves + e0, L, H); t.quad();
              t.setFac(kind, seed, count, bits);
              continue;
            }
            deep(s0); t.vert(px, y0, -py, L * s0, v0, L, eaves);
            deep(s1); t.vert(qx, y0, -qy, L * s1, v0, L, eaves);
            t.vert(qx, yE + e1, -qy, L * s1, eaves + e1, L, eaves);
            deep(s0); t.vert(px, yE + e0, -py, L * s0, eaves + e0, L, eaves);
            if (gate || !gates.length) { t.quad(); continue; }
            // A corner where the top of the opening beside it ends, or a hairline of sky shows along the joint.
            const at = t.nv - 4, left = q ? gateAt(cuts[q - 1], s0) : null, right = q < cuts.length - 2 ? gateAt(s1, cuts[q + 2]) : null;
            const l = left ? t.nv : at; if (left) t.vert(px, left[3], -py, L * s0, left[3] - base, L, eaves);
            const m = right ? t.nv : at + 1; if (right) deep(s1), t.vert(qx, right[3], -qy, L * s1, right[3] - base, L, eaves);
            if (right) t.tri(at, at + 1, m);
            if (left) t.tri(at, m, l);
            t.tri(l, m, at + 2); t.tri(l, at + 2, at + 3);
          }
          t.setCorners(false, false); t.setSink(0);
          let foot = null; // what this wall is made of at the ground
          if (lowDoors.length && plainYard) foot = [0, look.clad.col, look.clad.brick];
          else if (lowDoors.length && look.foot && !(look.streetFoot && inward)) foot = [footTop(look.foot), ...look.foot.slice(1)];
          for (const b of lowDoors) {
            const m = (b + 0.5) / bays, y = Math.max(...[-0.8, 0, 0.8].map((d) => -under(m + d / L))) + 0.1;
            t.setColor(foot ? cap.set(foot[1]) : wells ? cap.set(look.wells.col) : col); lowDoor(t, { ax, ay, ux: dx / L, uy: dy / L, base, cover: coverTop(kind, floors, eaves / floors, foot), seed, brick: foot ? foot[2] : wells ? look.wells.brick : bits & F_BRICK, fresh: look.fresh, squeeze: moulded(kind, floors, foot) }, m * L, y);
            doorsteps.push(ax + dx * m, base + y + 0.02, -ay - dy * m, dx / L, dy / L, 0.85, 0, 1, STEP.r, STEP.g, STEP.b); entrances.push(ax + dx * m, -ay - dy * m);
          }
          if (parts || wells || lowDoors.length) t.setColor(col);
          if (hues) { hue += hues.length; t.setColor(col.copy(before)); }
          if (look?.penny && !fire) dressPenny(t, look.penny, { ax, ay, ux: dx / L, uy: dy / L, L, base, bottom, eaves, floors, bays, door, seed, col, cap, ways, yard, ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base });
          if (look?.pairs && !ri) {
            const up = (x, y) => (roof.planes ? roofAt(roof.planes, x, y) : 0);
            dressPairs(t, look.pairs, { ax, ay, ux: dx / L, uy: dy / L, L, base, eaves, floors, bays, door, mapped, seed, col, cap, up0: up(ax, ay), up1: up(r[k], r[k + 1]), ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base });
          }
          if (look?.casements && !ri && !fire && !blind && !gates.length) {
            const up = (s) => upAt(ax + dx * s, ay + dy * s, 0);
            dressCasements(t, look.casements, { ax, ay, ux: dx / L, uy: dy / L, L, base, eaves, floors, bays, door, mapped, seed, col, cap, up0: up(0), up1: up(1), upm: up(0.5), ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base, deep: b.porch, solid: ramps });
          }
          if (look?.row && !ri) dressRow(t, look.row, { gates, bays, door, ax, ay, ux: dx / L, uy: dy / L, L, base, bottom, eaves, floors, seed, col, cap, ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base });
          if (look?.slab && !ri) {
            const at = { ax, ay, ux: dx / L, uy: dy / L, L, base, bottom, eaves, floors, seed, col, cap, gates, yard: lookSides(outer, { min: 6, court: 1 }).sides.includes(i), ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base };
            for (const u of dressSlab(t, look.slab, at)) entrances.push(ax + at.ux * u, -ay - at.uy * u);
          }
          if (look?.stairwell && !ri && !blind && !fire) {
            const level = !roof.planes || roofAt(roof.planes, ax + dx / 2, ay + dy / 2) < 0.2;
            dressStairwells(t, look.stairwell, { ax, ay, ux: dx / L, uy: dy / L, L, base, eaves, floors, doors: door ? [(door - 0.5) / bays, ...more] : [], ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base, level, seed, col, cap });
          }
          if (look?.corners && !ri && L > 3) piers(t, { col: look.corners, every: Infinity, out: 0.05, feet: look.casements?.boards && [[ax, ay], [ax + dx, ay + dy]].map(([x, y]) => ctx.heightAt(x, -y) - base + look.casements.boards[0]) }, { ax, ay, ux: dx / L, uy: dy / L, L, base, eaves: eaves - (look.steep ? 0.05 : 0), floors, seed, col, cap }); // under a steep roof 5 cm lower, or its top comes through the tiles
          if (look?.piers && !ri && !fire && sunny.sides.includes(i)) piers(t, look.piers, { ax, ay, ux: dx / L, uy: dy / L, L, base, eaves, floors, seed, col, cap });
          if (look?.terrace && !ri && !fire) {
            const at = { ax, ay, ux: dx / L, uy: dy / L, L, base, bottom, col, cap, shut: (s) => { const gap = ahead(ax + dx * s, ay + dy * s, dy / L, -dx / L); return gap > 0 && gap <= 1; }, ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base };
            for (const u of dressTerrace(t, look.terrace, at, ramps)) entrances.push(ax + at.ux * u, -ay - at.uy * u);
          }
          if (look?.stair && !ri) for (const one of [look.stair].flat()) {
            const at = dressStair(t, one, { r, k, ux: dx / L, uy: dy / L, base, eaves, floors, seed, col, cap, heightAt: ctx.heightAt });
            if (at) entrances.push(...at);
          }
          if (look?.dress && (!ri || look.dress.ribbon) && !blind && !(fire && look.dress.ribbon)) dress(t, look.dress, { mapped, gates, solid: ramps, entrances, ax, ay, ux: dx / L, uy: dy / L, L, base, eaves, floors, bays, door, doors: door ? [(door - 0.5) / bays, ...more] : [], lowDoors: lowDoors.map((b) => (b + 0.5) / bays), seed, col, cap, ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base, closed: () => { t.setColor(col); t.setFac(kind | (15 << 4), seed, count, bits); } });
          if (look?.art && !ri && !fire) wallArt(t, look.art, { mapped, piece: !!b.gates, ax, ay, ux: dx / L, uy: dy / L, L, base, foot: bottom - base, eaves, floors, bays, door, doors: door ? [(door - 0.5) / bays, ...more] : [], lowDoors: lowDoors.map((b) => (b + 0.5) / bays), gates, col, cap, seed, deep, sober: look.sober ? SOBER : 0, turns: [outsideCorner(r, i), outsideCorner(r, k)], ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base, before: (s, out) => ctx.heightAt(ax + dx * s + (dy / L) * out, -ay - dy * s + (dx / L) * out) - base, sunk: (s) => entries.get(Math.floor(s * bays)) ?? 0 });
          if (look && !ri && !look.dress?.domes) overhangs(t, drawn, { house: bi, ax, ay, ux: dx / L, uy: dy / L, heightAt: ctx.heightAt }, hung);
          if (look?.shop && !ri && !fire) dressShop(t, look.shop, { ax, ay, ux: dx / L, uy: dy / L, L, base, eaves, seed, col, cap, ground: (s) => ctx.heightAt(ax + dx * s, -ay - dy * s) - base });
          if (blind) { col.set(look.walls[Math.floor(j * look.walls.length)]); t.setColor(col); }
          if (own) { col.copy(own); t.setColor(col); }
          if (iron && !ri && !fire && bays > 4) {
            const u0 = Math.max(1, Math.round(bays * 0.25 - 0.5)), fh = (eaves - street) / (floors - 1);
            for (const b of bays > 6 ? [u0, bays - 1 - u0] : [Math.floor(bays / 2)]) {
              const m = place((b + 0.5) / bays), x = ax + dx * m, z = -ay - dy * m;
              if (!clear(b) || gates.some((o) => m > o[0] - 1.5 / L && m < o[1] + 1.5 / L && o[3] > base + street) || ctx.heightAt(x, z) > base + street - 2.6
                || seen?.bays?.some((o) => Math.hypot(o[0] - x, o[1] + z) < o[2] / 2 + 1.1)) continue;
              irons.push(x, base + street, z, dx / L, dy / L, 1.08, fh, floors - 2, IRON.r, IRON.g, IRON.b);
            }
          }
          if (gates.length && !ways.length && !mh) { t.setColor(col); gateBacks(t, seed, gates, ax, ay, dx / L, dy / L, L, bottom, yE); t.setNormal(dy / L, 0, dx / L); }
          if (gates.length && !ways.length && !mh && (style >= LANDSHOVDING && style <= WOOD || style === CHURCH)) {
            cap.setRGB(0.82, 0.8, 0.74).lerp(col, 0.4); // the shader's colour for window surrounds
            t.setColor(cap);
            for (const o of gates) gateSurround(t, ctx, seed, style === WOOD || !!look?.fresh, ax, ay, dx / L, dy / L, L, o);
            t.setColor(col); t.setNormal(dy / L, 0, dx / L);
          }
        }
      }

      // ---- gables above a lower wing, while `col` is still the colour of the walls
      if (roof.wings) for (const { x, y, dx, dy, nx, ny, L, parts } of innerGables(roof.wings, outer)) {
        t.setNormal(nx, 0, -ny); t.setColor(look?.tip ? cap.set(look.tip) : col); t.setFac((look?.tip || style === WOOD ? WOOD : LAMELLA) | (15 << 4), seed, 1, look?.tip ? F_BRICK : flags & F_BRICK); t.setDepth(0);
        for (const [u0, h0, u1, h1] of parts) {
          for (const [u, h] of [[u0, 0], [u1, 0], [u1, h1], [u0, h0]]) t.vert(x + dx * u, yE + h, -y - dy * u, u, eaves + h, L, eaves + 9);
          t.quad();
        }
      }

      // ---- balconies: stacks of them along the sunny long side of post-war blocks (`balconiesOf` in shops/house.js keeps shops from under them: change both)
      for (const [nth, own] of [look?.balcony].flat().entries()) if (!own?.into) { // without a look once, with `own` undefined; the first entry is `sunny`
        const round = nth && own.hole ? rings[1] : null, r = round ?? outer, n = r.length, fh = eaves / floors, sides = round ? lookSides(round, own).sides : nth ? lookSides(outer, own).sides.filter((i) => !next?.[i]) : sunny.sides, every = own?.every ?? (j < 0.5 ? 3 : 4);
        if (sides.length) col.set(look?.rail ?? BALCONY[Math.floor(j3 * BALCONY.length)]); // else it stays the colour of the wall, which the eaves and the attic need
        for (const i of sides) {
          const k = (i + 2) % n, L = Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]), door = round ? sunny.within?.[i] : sunny.doors[i], known = round ? sunny.withinMapped?.[i] : sunny.mapped[i];
          const dx = (r[k] - r[i]) / L, dy = (r[k + 1] - r[i + 1]) / L, bays = baysOf(L, BAY[LAMELLA]), bw = L / bays, only = own?.at?.map((p) => Math.floor(p * bays)) ?? (own?.pairs ? pairBays(L, bays, own.pairs) : null);
          const stairs = look?.wells?.bare ? wellBays(L, bays, look.wells.every) : null;
          for (let b = own?.from ?? 1; b < (own ? Math.max(2, own.from === 0 ? bays : bays - 1) : bays - 1); b += every) {
            if (door && (b - door + 1) % ENTRANCES === 0) continue; // a stairwell
            if (!own?.overDoors && known?.doors.some((o) => o.bay === b)) continue;
            if (only && !only.includes(b)) continue;
            if (stairs?.includes(b)) continue;
            const m = (b + 0.5) / bays, u = (known?.place(m) ?? m) * L, x = r[i] + dx * u, z = -r[i + 1] - dy * u;
            // Uphill the street would run through the lowest ones.
            const first = Math.max(1, Math.ceil((ctx.heightAt(x, z) - base + 1.6) / fh)), count = floors - first;
            if (count < 1) continue;
            const push = (from, n) => (look?.glazed ? glazed : stacks).push(x, base + fh * from, z, dx, dy, (own?.wide ? bw * 0.5 : Math.min(1.45, bw * 0.46)) * (own?.round ? -1 : 1), fh, n, col.r, col.g, col.b);
            if (!own || own.cols.length < 2) { if (own) col.set(own.cols[0]); push(first, count); }
            else for (let f = first; f < floors; f++) { col.set(own.cols[Math.floor(((b * 0.618 + f * 0.377 + i * 0.29 + j) % 1) * own.cols.length)]); push(f, 1); } // mixed floor by floor
            if (own?.screen) { t.setColor(cap.set(own.screen)); sideScreens(t, x, z, dx, dy, Math.min(1.45, bw * 0.46) + 0.05, base + fh * first - 0.2, base + eaves - 0.2, seed); }
            balconies += count;
          }
        }
      }

      // ---- underside of the eaves: from a little below the wall top out to the edge of the roof
      const beneath = look?.soffit ? new THREE.Color(look.soffit) : style === WOOD && brick ? col.clone().multiplyScalar(0.8) : soffitCol;
      const underside = () => { t.setColor(beneath); t.setFac(PLAIN, seed, 1, F_RAISED); };
      if (ov) underside();
      const lined = ov && toSegment(x0, y0n, ...HAGA_NYGATA) < 70;
      for (let ri = 0; ri < over.length; ri++) {
        const r = rings[ri], o = over[ri];
        if (!o) continue;
        const n = r.length;
        for (let i = 0; i < n; i += 2) {
          const k = (i + 2) % n;
          const ax = r[i], ay = r[i + 1], dx = r[k] - ax, dy = r[k + 1] - ay;
          const L = Math.hypot(dx, dy);
          if (L < 0.01) continue;
          const nx = (dy / L) * ov, ny = (-dx / L) * ov;
          // Tilted outwards more than it really is, so that it catches the light bounced off the street.
          t.setNormal((dy / L) * 0.95, -0.3, (dx / L) * 0.95);
          const bent = bends(ax, ay, dx, dy), tall = b.raised ? risesFrom(b.raised, ax, ay, dx, dy) : [], own = b.gables ? eaveCuts(bent, L) : bent;
          const cuts = tall.length ? [...new Set([...own, ...tall.flat()])].sort((p, q) => p - q) : own, last = cuts.length - 1;
          for (let q = 0; q < last; q++) {
            const s0 = cuts[q], s1 = cuts[q + 1];
            if (tall.some(([from, to]) => s0 >= from && s1 <= to)) continue;
            const px = ax + dx * s0, py = ay + dy * s0, qx = ax + dx * s1, qy = ay + dy * s1;
            const ox = q === 0 ? o[i] : px + nx, oy = q === 0 ? o[i + 1] : py + ny;
            const wx = q === last - 1 ? o[k] : qx + nx, wy = q === last - 1 ? o[k + 1] : qy + ny;
            if (roof.wings && !coversAt(roof.wings, (px + qx) / 2 + nx, (py + qy) / 2 + ny, ov)) continue;
            t.vert(px, yE - 0.18 + upAt(px, py, 0), -py, L * s0, 4, L, 5);
            t.vert(qx, yE - 0.18 + upAt(qx, qy, 0), -qy, L * s1, 4, L, 5);
            t.vert(wx, yE + upAt(wx, wy, ov), -wy, L * s1, 4.5, L, 5);
            t.vert(ox, yE + upAt(ox, oy, ov), -oy, L * s0, 4.5, L, 5);
            t.quad();
            if (lined) edges.push(ox, yE + upAt(ox, oy, ov), -oy, wx, yE + upAt(wx, wy, ov), -wy, bi, ov);
          }
        }
      }

      // ---- roof
      // Roof windows on the share `lights` of the slopes, dormers along the steep ones of the stone town.
      const rounded = seen ? seen.round : quarter?.round; // a close row of dormers with round tops
      const roofFrom = t.ni;
      const chance2 = (i) => (j * 53 + i * 0.618034) % 1, homes = style === STONE || style === LANDSHOVDING;
      const lights = look?.lights ??
        (steeple
        || mh
        || low
        || area < 70
        || look?.boxes
        || look?.row
        || look?.sober
        || look?.stacks
        || look?.terrace
        ? 0 : homes ? 0.55 : style === LAMELLA ? 0.2 : style === WOOD ? 0.3 : 0);
      const stepped = look?.attic && roof.kind === 'flat' && dressAttic(t, { ring: outer, next, y: yE, seed, sheet: roofCol, soffit: soffitCol, triangulate });
      let felt = stepped ? stepped.y : yE; // where a flat roof lies, for the solar panels: behind a parapet it is lower than the top of the wall
      if (!stepped) { t.setColor(roofCol); t.setFac(seen?.tiles && roof.kind === 'inset' ? ROOF_TILE : roofStyle, seed, look?.set && !look.set[3] ? 0 : planted, 0); }
      /** The colour of the slope round x, y that falls towards nx, ny. */
      const yardSide = look?.sheetBy;
      const paintSlope = (x, y, nx, ny) => {
        const [px, pz] = yardSide.at.reduce((a, b) => (Math.hypot(b[0] - x, b[1] + y) < Math.hypot(a[0] - x, a[1] + y) ? b : a));
        const sheet = nx * (px - x) - ny * (pz + y) > 0;
        t.setColor(sheet ? col.set(yardSide.col) : roofCol); t.setFac(sheet ? ROOF_METAL : roofStyle, seed, 0, 0);
      };
      const middle = (flat, k) => { let sum = 0; for (let v = k; v < flat.length; v += 2) sum += flat[v]; return sum / (flat.length / 2); };
      let way = null;
      /** Corners of a flat roof: felt and sheet lie square to the walls, whichever way the house stands. */
      const layFlat = (r, y) => {
        const [lx, ly] = way ??= mainWay(outer);
        for (let v = 0; v < r.length; v += 2) {
          const rx = r[v] - x0, ry = r[v + 1] - y0n;
          t.vert(r[v], y, -r[v + 1], rx * lx + ry * ly, ry * lx - rx * ly, 0, 0);
        }
      };
      /** One slope: a flat outline, its texture coordinates and the height of its corners; `share` as in rowOfLights, 0 for no windows; `side` where it faces, for houses whose windows were seen in a photo: b.panes, such as 'SW'. */
      const slopeFace = (i, flat, uv, yAt, share, side) => {
        const start = t.nv, row = share && (b.panes?.includes(side) ?? chance2(i) < lights) ? rowOfLights(uv, share) : null, u0 = row ? row[0] : 0;
        for (let v = 0; v < flat.length; v += 2) t.vert(flat[v], yAt(v), -flat[v + 1], uv[v] - u0, uv[v + 1], row ? row[1] : 0, row ? row[2] : 0);
        const tris = triangulate([flat]);
        t.faces(start, tris);
        return tris;
      };
      const plans = roof.wings && (b.gables || look?.turn || !look?.cross && roof.wings.some((w) => sticksOut(w, outer)) ? wingPlans(roof.wings, over[0] || outer, ov) : roof.wings.map((w) => wingRing(w, ov, look?.cross ? 0 : ov))); // of two that cross, neither has eaves in front of the other's gable
      const slopes = roof.planes ? [[over[0] || outer, roof.planes]] : roof.wings?.map((w, i) => [plans[i], w.planes, w.whole]);
      if ((roof.wings || roof.planes) && (!isConvex(outer) || b.dressed?.bent)) winged++;
      if (roof.wings && !roof.wings[0].whole) { // the lid under them, seen on bays that stand out from the roof
        t.setNormal(0, 1, 0);
        const start = t.nv;
        layFlat(outer, yE);
        t.faces(start, triangulate([outer]));
      }
      if (slopes) {
        for (const [n, [plan, planes, whole]] of slopes.entries()) for (let i = 0; i < planes.length; i++) {
          const poly = clipToPlane(plan, planes, i);
          if (poly.length < 6) continue;
          const [a, c, d] = planes[i];
          const g = Math.hypot(a, c), nl = Math.hypot(g, 1);
          t.setNormal(-a / nl, 1 / nl, c / nl);
          if (yardSide) paintSlope(middle(poly, 0), middle(poly, 1), -a, -c);
          if (n && look?.crossSheet) { t.setColor(col.set(look.crossSheet)); t.setFac(ROOF_METAL, seed, 0, 0); }
          const ux = g > 1e-6 ? c / g : 1, uy = g > 1e-6 ? -a / g : 0; // u runs the same way as on the walls: the shader relies on it
          const up = g > 1e-6 ? nl / g : 0;
          const uv = [];
          for (let v = 0; v < poly.length; v += 2) {
            const x = poly[v], y = poly[v + 1], rx = x - x0, ry = y - y0n;
            uv.push(rx * ux + ry * uy, up ? (a * x + c * y + d) * up : rx * uy - ry * ux);
          }
          const tris = slopeFace(i, poly, uv, (v) => yE + a * poly[v] + c * poly[v + 1] + d, up && g < 1.3 ? (style === WOOD ? 0.45 : 0.9) : 0, sideOf(-a, c));
          if (roof.wings && !whole) { // the underside, seen where the wall steps back under the roof
            if (g > 1e-6) t.setNormal((-a / g) * 0.95, -0.3, (c / g) * 0.95); else t.setNormal(0, -1, 0); // tilted outwards, as under the eaves
            underside();
            const below = t.nv;
            for (let v = 0; v < poly.length; v += 2) t.vert(poly[v], yE + a * poly[v] + c * poly[v + 1] + d - 0.02, -poly[v + 1], uv[v], uv[v + 1], 0, 0);
            t.faces(below, tris, true);
            t.setColor(roofCol); t.setFac(roofStyle, seed, planted, 0);
          }
        }
      } else if (stepped) {
        addStacks(stepped.top, stepped.y, area);
      } else {
        let top = rings, yT = yE;
        if (roof.kind === 'inset') {
          top = roof.top; yT = yE + roof.rise;
          for (let q = 0; q < rings.length; q++) {
            const r = over[q] || rings[q], drop = over[q] ? eaveDrop : 0;
            const run = roof.inset + (over[q] ? ov : 0), rise = roof.rise + drop, sl = Math.hypot(run, rise), y0 = yE - drop;
            const s = top[q], n = r.length;
            for (let i = 0; i < n; i += 2) {
              const k = (i + 2) % n;
              const dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy) || 1;
              if (roof.bays) { // each wall as far from the ridge as it is
                const real = Math.max(0, fromRidge(r, s, i, k)), way = Math.hypot(real, rise);
                t.setNormal((dy / L) * rise / way, real / way, (dx / L) * rise / way);
              } else t.setNormal((dy / L) * rise / sl, run / sl, (dx / L) * rise / sl);
              if (yardSide) paintSlope((r[i] + r[k]) / 2, (r[i + 1] + r[k + 1]) / 2, dy, -dx);
              const gable = look?.upright && roof.joined && [i, (i + n - 2) % n, k].some((j) => roof.joined[j] && inLine(rings[q], i, j)); // also what stands out beside the neighbour, in one line with the joined wall
              if (gable) { t.setNormal(dy / L, 0, dx / L); t.setColor(col.set(look.upright)); t.setFac(LAMELLA | (15 << 4), seed, 1, F_RAISED); } // a wall of smooth render
              const up = gable ? rise : sl;
              const along = (x, y) => ((x - x0) * dx + (y - y0n) * dy) / L; // from the same point as in slopeFace, so that tiles run on over the joint
              const u = [along(r[i], r[i + 1]), along(r[k], r[k + 1]), along(s[k], s[k + 1]), along(s[i], s[i + 1])];
              const [u0, wide, high] = (b.panes?.includes(sideOf(dy, dx)) && rowOfLights([u[0], 0, u[1], 0, u[2], sl, u[3], sl], 0.9)) || [0, 0, 0];
              t.vert(r[i], y0, -r[i + 1], u[0] - u0, 0, wide, high);
              t.vert(r[k], y0, -r[k + 1], u[1] - u0, 0, wide, high);
              t.vert(s[k], yT, -s[k + 1], u[2] - u0, up, wide, high);
              t.vert(s[i], yT, -s[i + 1], u[3] - u0, up, wide, high);
              t.quad();
              if (gable) { t.setColor(roofCol); t.setFac(roofStyle, seed, planted, 0); }
            }
          }
          if (
            !mh
            && (
              h > 8
                ? look?.dormers ?? (
                  rounded
                  || (style === STONE && (j * 389) % 1 < 0.65)
                )
                : look?.dormers && look.skirt
            )
          ) {
            addDormers(
              outer,
              yE,
              roof.bays ? (i, k) => (fromRidge(outer, roof.top[0], i, k) > 2 ? roof.rise / fromRidge(outer, roof.top[0], i, k) : 0) : () => roof.rise / roof.inset,
              seed,
              look?.arch ?? (rounded ? Math.max(0, Math.min(0.45, roof.rise - 2.03)) : 0),
              look?.dormers,
              look?.frontons,
            );
          }
          let stacked = [];
          if (!b.tops && !look?.fresh && (homes || style === LAMELLA) && look?.stack !== 0) {
            if (roof.hip) {
              const { hip } = roof, crest = yT + hip.slope * hip.depth, ridges = ridgesOf(hip).map(([x, y, u, v, d, e]) => [x, y, u, v, crest - d, crest - e]);
              const against = style === LANDSHOVDING ? fireWalls(ridges, (z) => (z - yE) / hip.slope, (x, y) => { const d = hipBelow(hip, x, y); return d === null ? d : crest - d; }) : [];
              // A deep house with a short ridge has more than one chimney too.
              if (!look?.stacks) stacked = ridgeStacks(ridges, homes ? 9 : 16, against, Math.min(3, Math.round(area / 300)));
            } else stacked = addStacks(top, yT, area);
          }
          if (area > PLANT_AREA && !roof.hip && style !== LANDSHOVDING && !look?.noPlant && !b.bare) plant += addPlant(top, yT, area * 0.6, seed, j, null, false, stacked);
          t.setColor(look?.skirt ? roofCol.set(look.skirt[2]) : roofCol); t.setFac(look?.skirt && (yardSide || look.tiled) ? ROOF_METAL : roofStyle, seed, look?.set && !look.set[3] ? 0 : planted, 0);
        }
        if (walled) {
          // Footprints with very short edges only take a thin coping; the odd one takes none.
          const lined = [COPING, 0.12].map((w) => rings.map((r) => insetRing(r, w))).find((l) => l.every(Boolean));
          if (lined) {
            top = lined; yT = b.top = yE - (look?.rim ?? PARAPET); felt = yT;
            parapet(t, rings, lined, yE, yT, look?.cap ? col.set(look.cap) : col.copy(roofCol).lerp(soffitCol, 0.35), seed);
            parapets++;
            if (look?.cap) fascia(t, rings, yE - (look.board ?? 0.38), yE, col, seed);
            if (look?.stack) addStacks(top, yT, area);
          } else bare++;
          if (
            area > PLANT_AREA
            && b.c !== 'stadium'
            && !seen?.steps
            && !look?.noPlant
            && !b.bare
            && !look?.set
            && !works
          ) plant += addPlant(top, yT, area, seed, j, ARCADES[b.n], style === INDUSTRY || style === MODERN);
          t.setColor(roofCol); t.setFac(roofStyle, seed, look?.set && !look.set[3] ? 0 : planted, 0);
        }
        if (roof.hip) {
          hipped++;
          const { faces, u: walls, slope } = roof.hip, nl = Math.hypot(slope, 1), foot = Math.hypot(roof.inset + (over[0] ? ov : 0), roof.rise + (over[0] ? eaveDrop : 0));
          faces.forEach((f, i) => {
            const [dx, dy] = walls[i], uv = [], flat = [];
            for (let v = 0; v < f.length; v += 3) { flat.push(f[v], f[v + 1]); uv.push((f[v] - x0) * dx + (f[v + 1] - y0n) * dy, foot + f[v + 2] * nl); }
            t.setNormal(dy * slope / nl, 1 / nl, dx * slope / nl);
            if (yardSide) paintSlope(middle(flat, 0), middle(flat, 1), dy, -dx);
            slopeFace(i, flat, uv, (v) => yT + f[v / 2 * 3 + 2] * slope, 0.9);
          });
        } else {
          if (roof.joined && !isConvex(outer) && 2 * signedArea(top[0]) / perimeter(top[0]) < 3.5) runOn++; // round a corner, up to a ridge and not a deck
          if (roof.kind === 'inset' && !roof.joined && !look?.set && !look?.planted && !look?.skirt) decks++;
          t.setNormal(0, 1, 0);
          const start = t.nv;
          for (const r of top) layFlat(r, yT);
          t.faces(start, roof.tris || triangulate(top));
        }
      }

      if (b.tops) slopeWorks(t, roofFrom, b.tops, cap, seed);
      if (seen?.steps) setBack(seen.steps, seen.wall);
      if (works) roofWorks(t, col, works, yE - PARAPET, seed);
      if (look?.pyramid) { const o = look.pyramid; t.setColor(col.set(GLASS)); t.setFac(ROOF_GLASS, seed, 0, 0); pyramid(t, o.at[0], -o.at[1], ...o.way, o.half, o.from ? base + o.from : yE + (look.skirt?.[1] ?? -PARAPET), o.rise); }
      if (look?.cells && (roof.planes || roof.wings || roof.hip)) solarCells(t, look.cells, roof.hip ? fromWalls(outer, roof.hip.slope) : upAt, yE, seed, cap);
      if (look?.set) { const [up, back, wall, n = 1] = look.set; setBack(Array.from({ length: n + 1 }, (_, q) => [h + up * q / n, back * q / n]), wall); }
      for (const o of look?.tower ? [look.tower].flat() : []) {
        const edge = cap.set(o.cap).clone(), ring = orient(o.ring.map((v) => v * 10), true); // orient() takes decimetres
        block(ring, o.ground ? bottom : o.from ? base + o.from - PARAPET : yE - PARAPET, base + o.h, o.style ?? LAMELLA, o.brick ? F_BRICK : 0, col.set(o.wall).clone(), edge, true, o);
        fascia(t, [ring], base + o.h - 0.8, base + o.h, edge, seed);
        if (o.steeple) { t.setColor(edge); t.setFac(ROOF_METAL, seed, 0, 0); pointedRoof(t, ring, base + o.h, o.steeple); }
        if (o.tent) tent(t, ring, base + o.h, o.tent, seed, cap);
        if (o.arches) archedOpenings(t, ring, base, o.arches, seed, cap);
      }
      // A front of glass balconies across the ends that face one way.
      if (look?.front) for (let i = 0; i < outer.length; i += 2) {
        const o = look.front, k = (i + 2) % outer.length, dx = outer[k] - outer[i], dy = outer[k + 1] - outer[i + 1], L = Math.hypot(dx, dy);
        if (L < 7 || (dy * o.to[0] - dx * o.to[1]) / L < 0.85) continue;
        const nx = dy / L, ny = -dx / L, at = (u, d) => [outer[i] + dx * u + nx * d, outer[i + 1] + dy * u + ny * d], edge = cap.set(o.cap).clone();
        const ring = [...at(0, -0.3), ...at(0, o.deep), ...at(1, o.deep), ...at(1, -0.3)];
        block(ring, bottom, yE, MODERN, 0, col.set(o.wall).clone(), edge, false, o);
        fascia(t, [ring], yE - 0.5, yE, edge, seed);
      }
      const towers = seen?.towers ?? look?.towers;
      if (towers) {
        const face = seen?.wall ?? look.walls[0], sheet = cap.set(seen ? seen.cap ?? seen.roof : look.cap).clone(), trim = cap.set(face).lerp(soffitCol, 0.5).clone(), wall = col.set(face).clone();
        for (const o of towers) cornerTower(t, o, base, yE, floors, style, brick ? F_BRICK : 0, seed, wall, o[7] ? cap.clone().set(o[7]) : trim, o[6] ? cap.set(o[6]) : sheet);
      }

      const gables = seen?.bays ?? look?.bays;
      if (gables) {
        const face = seen?.wall ?? look.walls[0], sheet = look?.crossSheet ? cap.set(look.crossSheet).clone() : roofCol.clone(), trim = cap.set(face).lerp(soffitCol, 0.6).clone(), wall = col.set(face).clone();
        for (const o of gables) gabledBay(t, o, outer, base, yE, floors, style, brick ? F_BRICK : 0, seed, o[7] ? cap.clone().set(o[7]) : wall, trim, o[8] ? cap.clone().set(o[8]) : sheet, look?.crossSheet ? ROOF_METAL : roofStyle);
      }

      if (look?.frontons) {
        const wall = col.set(look.walls[Math.floor(j * look.walls.length)]).clone(), trim = cap.copy(wall).lerp(soffitCol, 0.6).clone();
        for (const o of look.frontons) for (const ring of o.yard ? rings.slice(1) : [outer]) fronton(t, o, { ring, base, eaves, floors, style, flags: brick ? F_BRICK : 0, seed, wall, trim, paint: (c) => cap.set(c) });
      }

      // ---- boxes of sheet on both sides of a roof: two with a window for every home of a row, or wider ones at the places `at`, or one every `bay` metres; a list has a row for each entry
      const main = roof.planes ?? roof.wings?.[0].planes; // a roof read in words (gables.js): of its main part
      if (look?.boxes && roof.box) for (const { col: sheet, lid, sill, every, at: places, bay, ends, wide = 1, to } of [look.boxes].flat()) {
        const { cx, cy, ax, ay, hl, hw } = roof.box, homesIn = Math.max(1, Math.round((hl * 2) / (bay ?? every))), step = (hl * 2) / homesIn, zinc = (sheet ? cap.set(sheet) : roofCol).clone(), top = lid ? cap.set(lid).clone() : zinc;
        const half = Math.ceil(wide / 2), edge = hl - 0.3 - DORMER[0] * half / 2; // where a box of half the width stands at the end of the roof
        const row = places ? places.map((p) => [(p * 2 - 1) * hl, wide])
          : ends ? Array.from({ length: homesIn + 1 }, (_, q) => (q % homesIn ? [q * step - hl, wide] : [q ? edge : -edge, half]))
            : bay ? Array.from({ length: homesIn }, (_, q) => [(q + 0.5) * step - hl, wide])
              : Array.from({ length: homesIn * 2 }, (_, q) => [((q >> 1) + 0.5) * step - hl + (q % 2 ? 1.05 : -1.05), wide]);
        for (const e of [-1, 1]) for (const [u, windows] of row) {
          if (to && (ay * to[0] - ax * to[1]) * e < 0) continue;
          const at = (v) => [cx + ax * u + ay * v * e, cy + ay * u - ax * v * e];
          const slope = roofAt(main, ...at(hw - 0.5)) / 0.5, [x, y] = at(hw - sill / slope);
          dormer(t, x, y, yE + sill, ax * e, ay * e, slope, zinc, top, seed, 0, windows);
        }
      }

      // ---- dormers that were seen on an aerial photo, and windows up in the gables, see gables.js
      if (roof.dormers?.length) {
        const tins = [b.tin ?? look?.tin].flat(), sheets = tins.map((tin) => (tin ? new THREE.Color(tin) : roofCol.clone().multiplyScalar(0.8)));
        for (const [x, y, dx, dy, slope, sill, letter, lid] of roof.dormers) { const sheet = sheets[letter % sheets.length]; dormer(t, x, y, yE + sill, dx, dy, slope, sheet, sheet, seed, 0, 1, lid); }
      }

      perched(b, outer, roof, upAt, (x, y, dx, dy, slope, sill, wide, colour) => dormer(t, x, y, yE + sill, dx, dy, slope, cap.set(colour), cap, seed, 0, wide));
      if (b.raised && roof.box) raisedGables(t, b.raised, roof.box, {
        yE, eaves, seed, col,
        wall: () => { t.setColor(col); t.setFac(style | (15 << 4), seed, floors, brick ? F_BRICK : 0); },
        tiles: () => { t.setColor(roofCol); t.setFac(roofStyle, seed, 0, 0); },
        boards: () => { t.setColor(soffitCol); t.setFac(PLAIN, seed, 1, F_RAISED); },
      });
      const villa = !look && !seen && !hut && !steeple && (b.c === 'detached' || b.c === 'house') && area > SMALLEST_VILLA && area < LARGEST_VILLA && (j3 * 613) % 1 < 0.88; // nearly all have a room up there
      if ((b.attic ?? villa) && (roof.box || roof.wings)) drawAttic(t, b.attic === 'row' ? upperWindows(outer, upAt) : atticWindows(outer, roof.wings ?? [roof.box], upAt), yE, col, seed);

      if (b.dressed && roof.box && roof.planes) dressRoof(t, b.dressed, { roof, yE, base, wall: col.set(look.walls[Math.floor(j * look.walls.length)]).clone(), tiles: roofCol, style: roofStyle, seed, cap, ramps, ground: (x, y) => ctx.heightAt(x, -y) });

      // ---- dormers along both sides of a ridged roof
      if (look?.dormers && roof.box && roof.box.hl > 2) {
        const { cx, cy, ax, ay, hl, hw } = roof.box, wall = col.set(look.cheeks ?? look.walls[Math.floor(j * look.walls.length)]).clone(), { col: sheet, every = 4.6 } = look.dormers, sill = 0.4, count = look.dormers === 'gables' ? 0 : look.single ? 1 : look.dormers > 1 ? look.dormers : Math.max(1, Math.round(2 * hl / every));
        const front = sheet ? col.set(sheet).clone() : wall, lead = (sheet ? front : roofCol).clone().multiplyScalar(0.8);
        for (const e of [-1, 1]) for (let q = 0; q < count; q++) {
          const u = ((q + 0.5) / count * 2 - 1) * hl * 0.8, at = (v) => [cx + ax * u + ay * v * e, cy + ay * u - ax * v * e];
          const slope = roofAt(main, ...at(hw - 0.5)) / 0.5, [x, y] = at(hw - sill / slope);
          dormer(t, x, y, yE + sill, ax * e, ay * e, slope, front, lead, seed, look.arch ?? 0);
        }
      }
      // Two windows side by side up in each gable.
      if ((look?.dormers || look?.loft) && roof.box && roof.box.hl > 2) {
        const { cx, cy, ax, ay, hl } = roof.box, [W, H] = DORMER, foot = yE + 0.2;
        t.setColor(col.set(look.walls[Math.floor(j * look.walls.length)])); t.setFac(DORMER_FRONT, seed, 0, 0);
        for (const e of [-1, 1]) for (const v of [-0.7, 0.7]) {
          const at = (w) => [cx + ax * (hl + 0.05) * e - ay * (v + w) * e, cy + ay * (hl + 0.05) * e + ax * (v + w) * e], [px, py] = at(-W / 2), [qx, qy] = at(W / 2);
          if (Math.min(roofAt(main, px, py), roofAt(main, qx, qy)) < 0.2 + H) continue; // a hipped end, or a low one
          if (look.loft && ![[px, py], [qx, qy]].every(([x, y]) => inside(outer, x - ax * e * 0.3, y - ay * e * 0.3))) continue; // the outline steps back here
          t.setNormal(ax * e, 0, -ay * e);
          const id = Math.abs(Math.round((px * 7 + py * 13) * 10)) % 97 + 1;
          t.vert(px, foot, -py, 0, 0, 0, id); t.vert(qx, foot, -qy, W, 0, 0, id); t.vert(qx, foot + H, -qy, W, H, 0, id); t.vert(px, foot + H, -py, 0, H, 0, id);
          t.quad();
        }
      }

      // ---- solar panels: fields lying on a flat roof, or on one side of a ridged one in fields of about 14 m
      if (look?.solar?.at) {
        t.setColor(col.set('#263243')); t.setFac(ROOF_METAL, seed, 0, 0); t.setNormal(0, 1, 0);
        for (const [x0, z0, x1, z1, wide, up = 0] of look.solar.at) {
          const y = yE - PARAPET + 0.35 + up, long = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / long, uz = (z1 - z0) / long, half = wide / 2, rows = Math.max(1, Math.round(long / 2.1));
          const put = (u, v) => t.vert(x0 + ux * u - uz * v, y, z0 + uz * u + ux * v, v + half, u, 0, 0);
          for (let q = 0; q < rows; q++) { // with the roof showing between them
            const a = ((q + 0.07) / rows) * long, b = ((q + 0.93) / rows) * long;
            put(a, -half); put(a, half); put(b, half); put(b, -half); t.quad();
          }
        }
      } else if (look?.solar?.parts && roof.box) {
        const { cx, cy, ax, ay, hl, hw } = roof.box, north = Math.abs(ay) > Math.abs(ax) ? Math.sign(ay) : -Math.sign(ax);
        t.setColor(col.set('#263243')); t.setFac(ROOF_METAL, seed, 0, 0);
        for (const [east, up, from, to, high, low] of look.solar.parts) {
          const e = Math.sign(ay * east - ax * up), us = [from, to].map((p) => north * hl * (1 - 2 * p)).sort((p, q) => (q - p) * e);
          t.setNormal(ay * e, 1, ax * e);
          for (const [u, v] of [[us[1], low], [us[0], low], [us[0], high], [us[1], high]]) {
            const x = cx + ax * u + ay * v * hw * e, y = cy + ay * u - ax * v * hw * e;
            t.vert(x, yE + roofAt(roof.planes ?? roof.box.planes, x, y) + 0.1, -y, u, v * hw, 0, 0);
          }
          t.quad();
        }
      } else if (look?.solar && roof.box) {
        const { cx, cy, ax, ay, hl, hw } = roof.box, e = Math.sign(ay * look.solar.to[0] - ax * look.solar.to[1]), [upper, lower] = look.solar.over ?? [0.14, 0.88], fields = Math.max(1, Math.round(hl / 7)), long = (2 * hl - 1.2) / fields;
        t.setColor(col.set('#263243')); t.setFac(ROOF_METAL, seed, 0, 0); t.setNormal(ay * e, 1, ax * e);
        const put = (u, v) => { const x = cx + ax * u + ay * v * e, y = cy + ay * u - ax * v * e; t.vert(x, yE + roofAt(main, x, y) + 0.1, -y, u, v, 0, 0); };
        for (let q = 0; q < fields; q++) {
          const u0 = 0.6 - hl + q * long + 0.25, u1 = u0 + long - 0.5, a = e > 0 ? u1 : u0, b = e > 0 ? u0 : u1;
          put(b, hw * lower); put(a, hw * lower); put(a, hw * upper); put(b, hw * upper); t.quad();
        }
      }

      if (b.solar) drawSolar(t, solarFields(outer, b.solar, roof), felt, seed, col);

      // ---- the low box with a roof of its own on top of the ridge
      if (look?.hood && (roof.box || roof.wings)) {
        const { cx, cy, ax, ay } = roof.box ?? roof.wings[0], [hu, hv, high, wall, laid, tiles, panes] = look.hood, y = yE + upAt(cx, cy, 0);
        t.setColor(col.set(wall)); t.setFac(PLAIN, seed, 1, (laid ? F_BRICK : 0) | F_RAISED);
        chimney(t, cx, cy, ax, ay, hu, hv, y - hv - 0.6, y + high);
        if (panes) { t.setColor(col.set(panes)); chimney(t, cx, cy, ax, ay, hu + 0.03, hv + 0.03, y + high - 1.25, y + high - 0.2); }
        t.setColor(tiles ? col.set(tiles) : roofCol); t.setFac(roofStyle, seed, 0, 0);
        skylight(t, cx, cy, ax, ay, hu + 0.25, hv + 0.25, y + high, hv * 0.45);
      }

      if (steeple) raise(steeple, base, bottom, yE, col, roofCol, brick, seed);

      // ---- chimneys where the aerial photo shows them
      const flues = look?.chimneys && (roof.box ?? (look.roof === 'flat' ? orientedBox(outer) : null));
      if (flues) {
        const { cx, cy, ax, ay, hl, hw } = flues, north = ax > 0 ? 1 : -1;
        for (const { at, off = 0, size: [hu, hv], up, col: hex, brick } of look.chimneys) for (const p of at) {
          const u = (p * 2 - 1) * hl * north, v = off * hw * north, px = cx + ax * u - ay * v, py = cy + ay * u + ax * v, y = yE + upAt(px, py, 0);
          t.setColor(col.set(hex)); t.setFac(PLAIN, seed, 1, (brick ? F_BRICK : 0) | F_RAISED);
          chimney(t, px, py, ax, ay, hu, hv, y - 1.2, y + up);
        }
      }

      // ---- chimneys along the ridges
      if (look?.stacks && roof.kind !== 'flat' && !roof.wings) addStackRows(t, look.stacks, { ring: outer, roof, eaves: yE, up: upAt, cap, seed });
      else if (
        (roof.box || roof.wings)
        && !mh
        && !look?.fresh
        && !look?.pairs
        && !look?.row
        && !look?.wells
        && look?.stack !== 0
        && !b.tops
        && (area > 60 || look?.hearth)
        && (homes || style === WOOD || style === LAMELLA)
      ) {
        const lines = (roof.wings ?? [roof.box]).map(({ cx, cy, ax, ay, hl, hw }) => { const z = yE + upAt(cx, cy, 0); return [cx - ax * hl, cy - ay * hl, cx + ax * hl, cy + ay * hl, z, z, hw]; });
        const against = style === LANDSHOVDING ? fireWalls(lines, (z, line) => line[6], (x, y) => yE + upAt(x, y, 0)) : [];
        for (const line of lines) line.length = 4; // chimneys stand on the ends of a hipped roof too, where it is lower
        if (style === WOOD) ridgeStacks(lines.slice(0, 1), Infinity); else ridgeStacks(lines, homes ? 9 : 16, against);
      }

      /** Blocks on top of each other, each a little smaller than the one below. */
      function setBack(steps, colour) {
        const wall = col.set(colour).clone(), edge = (look?.set?.[3] ? col.set(look.cap) : col.copy(roofCol).lerp(soffitCol, 0.35)).clone(), plan = withoutJogs(outer, 3); // small jogs turn inside out when moved in
        for (let q = 1; q < steps.length; q++) {
          const r = insetRing(plan, steps[q][1]);
          if (!r || !block(r, base + steps[q - 1][0] - PARAPET, base + steps[q][0], kind, 0, wall, edge, q === steps.length - 1)) return;
        }
      }

      /** Walls and a flat roof on top of the house below. */
      function block(r, y0, y1, style, bits, wall, edge, last, { gable, blind, noPlant, deck, sedum, seed: look = seed, top } = {}) {
        const lined = insetRing(r, COPING), H = y1 - y0;
        if (!lined) return false;
        t.setColor(wall);
        const count = Math.round(H / FLOOR), ends = gable ? longest(r) * (blind ? 2 : 0.6) : 0;
        for (let i = 0; i < r.length; i += 2) {
          const k = (i + 2) % r.length, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
          if (L < 0.01) continue;
          t.setNormal(dy / L, 0, dx / L);
          t.setColor(L < ends ? cap.set(gable) : wall); t.setFac(L < ends ? LAMELLA | (15 << 4) : style, look, count, F_RAISED | bits);
          t.vert(r[i], y0, -r[i + 1], 0, 0, L, H); t.vert(r[k], y0, -r[k + 1], L, 0, L, H);
          t.vert(r[k], y1, -r[k + 1], L, H, L, H); t.vert(r[i], y1, -r[i + 1], 0, H, L, H);
          t.quad();
        }
        parapet(t, [r], [lined], y1, y1 - PARAPET, edge, seed);
        if (last && !noPlant) plant += addPlant([lined], y1 - PARAPET, signedArea(lined), seed, j, undefined, true);
        t.setColor(top || deck ? cap.set(top ?? deck) : roofCol); t.setFac(top ? ROOF_METAL : roofStyle, seed, top ? 0 : sedum ? 2 : planted, 0); t.setNormal(0, 1, 0);
        const start = t.nv;
        layFlat(lined, y1 - PARAPET);
        t.faces(start, triangulate([lined]));
        return true;
      }

      /** Bricks, or sheet: in the colour of a sheet roof, black on a tiled one. */
      function stackLook() {
        const clad = homes && j2 > 0.6;
        if (clad) col.copy(roofStyle === ROOF_TILE ? cap.set('#3d3b39') : roofCol); else col.set(BRICK[Math.floor(j3 * 3)]);
        t.setColor(col); t.setFac(PLAIN, seed, 1, (clad ? 0 : F_BRICK) | F_RAISED);
      }

      /**
       * A long landshövdingehus is a row of houses, 16 m or so each: where one ends a wall against fire stands up through the roof, from the eaves on one side to those on the other.
       * `ridges`: [x, y, x, y, height of each end], `runOf(height, ridge)`: metres from there to the eaves, `heightIn(x, y)`: height of the roof, null if not known. Returns where they stand.
       */
      function fireWalls(ridges, runOf, heightIn) {
        const put = [];
        t.setColor(col.copy(roofCol).lerp(cap.set('#2f2e2d'), 0.8)); t.setFac(PLAIN, seed, 1, F_RAISED);
        for (const ridge of ridges) {
          const [x, y, u, v, z0, z1] = ridge, L = Math.hypot(u - x, v - y), n = Math.round(L / 16), ax = (u - x) / L, ay = (v - y) / L;
          for (let q = 1; q < n; q++) {
            const px = x + (u - x) * q / n, py = y + (v - y) * q / n, z = z0 + (z1 - z0) * q / n, run = runOf(z, ridge);
            // Only where both slopes run down to the eaves without a valley, and the house is as deep as that.
            const free = [-0.95, -0.7, -0.4, 0, 0.4, 0.7, 0.95].every((s) => {
              const sx = px - ay * run * s, sy = py + ax * run * s, there = heightIn(sx, sy);
              return rings.every((r, i) => inside(r, sx, sy) === !i) && (there === null || Math.abs(there - z + (z - yE) * Math.abs(s)) < 0.2);
            });
            if (!free) continue;
            fireWall(t, px, py, ax, ay, run, z, z - yE);
            put.push([px, py]);
          }
        }
        fires += put.length;
        return put;
      }

      /**
       * Chimneys on `ridges` [x, y, x, y, height of each end if the roof does not know it], one to every `apart` metres of all of them together and at least `least`: a long block has as many as it has
       * stairwells. None stands in one of `walls`, the walls against fire.
       */
      function ridgeStacks(ridges, apart, walls = [], least = 1) {
        const long = ridges.map(([x, y, u, v]) => Math.hypot(u - x, v - y)), total = long.reduce((p, q) => p + q, 0), n = Math.max(1, least, Math.round(total / apart)), put = [];
        stackLook();
        for (let q = 0; q < n; q++) {
          let at = total * (n === 1 ? 0.25 + 0.5 * j2 : (q + 0.5 + (chance2(q) - 0.5) * 0.4) / n), k = 0;
          while (k < ridges.length - 1 && at > long[k]) at -= long[k++];
          const [x, y, u, v, z0, z1] = ridges[k], L = long[k] || 1, ax = (u - x) / L, ay = (v - y) / L, hu = n === 1 ? 0.55 : 0.45 + 0.4 * chance2(q + 9);
          // Not in a wall against fire but beside it, not past the end of the roof on a crooked house, and not where two wings meet; else in the middle of the ridge, if it fits there.
          const room = hu + 0.3, to = (px, py) => Math.hypot(px - x - ax * at, py - y - ay * at), wall = walls.find(([a, c]) => to(a, c) < room);
          if (wall) {
            const w = (wall[0] - x) * ax + (wall[1] - y) * ay, side = at < w ? -room : room;
            at = w + side > room && w + side < L - room ? w + side : w - side;
          }
          at = L > 2 * room ? Math.min(L - room, Math.max(room, at)) : L / 2;
          const fits = () => [-hu, 0, hu].every((d) => inside(outer, x + ax * (at + d), y + ay * (at + d))) && walls.every(([a, c]) => to(a, c) > hu + 0.17) && put.every(([a, c]) => to(a, c) >= 4);
          if (!fits()) { at = L / 2; if (!fits()) continue; }
          const px = x + ax * at, py = y + ay * at, foot = z0 === undefined ? yE + upAt(px, py, 0) : z0 + (z1 - z0) * at / L;
          put.push([px, py]);
          chimney(t, px, py, ax, ay, hu, 0.4, foot - 0.8, foot + 0.9);
          if (style === STONE) stackTop(t, px, py, ax, ay, hu, 0.4, foot + 0.9);
        }
        chimneys += put.length;
        return put;
      }

      /** Chimneys a little way in from the edges of `rs`, the flat middle of a roof; on a joined roof, which has next to no flat middle, on the ridge itself. */
      function addStacks(rs, y, area) {
        if (look?.fresh || look?.stacks) return []; // flats of after 2000 have no chimneys, and those with `stacks` get theirs from addStackRows()
        const ridge = roof.joined, off = ridge ? 0 : 1.1, spots = [];
        for (const [i0, r] of rs.entries()) for (let i = 0; i < r.length; i += 2) {
          const k = (i + 2) % r.length, L = Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]), ax = (r[k] - r[i]) / L, ay = (r[k + 1] - r[i + 1]) / L;
          for (let u = 3 + 4 * chance2(i + i0); u < L - 2; u += 9 + 4 * chance2(i + u)) {
            const px = r[i] + ax * u - ay * off, py = r[i + 1] + ay * u + ax * off;
            if ((ridge || clearOf(rs, px, py, 0.7)) && !spots.some(([x, z]) => Math.hypot(x - px, z - py) < 6)) spots.push([px, py, ax, ay]);
          }
        }
        // Spread over the whole roof, not one after the other from its first corner.
        const n = Math.min(spots.length, Math.ceil(area / (homes ? 100 : 240))), put = [];
        stackLook();
        for (let q = 0; q < n; q++) {
          const [px, py, ax, ay] = spots[Math.floor((q + 0.5) * spots.length / n)], hu = 0.4 + 0.5 * chance2(q * 3), up = 1.1 + 0.6 * chance2(q);
          put.push([px, py]);
          chimney(t, px, py, ax, ay, hu, 0.36, y - (ridge ? 0.6 : 0.1), y + up);
          if (style === STONE) stackTop(t, px, py, ax, ay, hu, 0.36, y + up);
        }
        chimneys += put.length;
        return put;
      }

      /** Dormers above the windows of the top floor, every bay or every other one. `arch`: how high their round tops are, if they have them. */
      function addDormers(r, y, slopeOf, seed, arch, spread, fronts) {
        const n = r.length, sill = 0.45, own = look?.dormerBay, every = spread > 1 ? spread : own || rounded || (j * 71) % 1 < 0.4 ? 1 : 2;
        cap.copy(roofCol).multiplyScalar(0.8); if (look?.cheeks) col.set(look.cheeks); else col.copy(roofCol);
        for (let i = 0; i < n; i += 2) {
          const k = (i + 2) % n, L = Math.hypot(r[k] - r[i], r[k + 1] - r[i + 1]), dx = (r[k] - r[i]) / L, dy = (r[k + 1] - r[i + 1]) / L;
          const bays = own ? Math.round(L / own) : baysOf(L, BAY[STONE]);
          if (bays < 3 || next?.[i]) continue; // none against the wall of the house next door
          const slope = slopeOf(i, k);
          if (!(slope > 0)) continue;
          for (let b = 1; b < bays - 1; b += every) {
            const u = (b + 0.5) * L / bays, x = r[i] + dx * u, y0 = r[i + 1] + dy * u;
            if (fronts?.some(({ at: [fx, fy], bays: wide }) => Math.abs((x - fx) * dy - (y0 - fy) * dx) < 1 && Math.hypot(x - fx, y0 - fy) < wide * BAY[style] / 2 + 2)) continue; // behind a raised front
            dormer(t, r[i] + dx * u - dy * sill / slope, r[i + 1] + dy * u + dx * sill / slope, y + sill, dx, dy, slope, col, cap, seed, arch);
          }
        }
      }
    }

    /** Ridged roofs, tower and spire of a church. */
    function raise(s, base, bottom, yE, wall, slate, brick, seed) {
      const flags = (brick ? F_BRICK : 0) | F_RAISED;
      for (const [cx, cy, deg, hl, hw] of s.naves) {
        const ax = Math.cos(deg * Math.PI / 180), ay = Math.sin(deg * Math.PI / 180), rise = hw * 1.15, sl = Math.hypot(hw, rise);
        const at = (u, v) => [cx + ax * u - ay * v, cy + ay * u + ax * v];
        for (const e of [-1, 1]) {
          const [px, py] = at(-hl * e, -hw * e), [qx, qy] = at(hl * e, -hw * e), [r0x, r0y] = at(-hl * e, 0), [r1x, r1y] = at(hl * e, 0);
          t.setColor(slate); t.setFac(ROOF_METAL, seed, 0, 0);
          t.setNormal(ay * e * rise / sl, hw / sl, ax * e * rise / sl);
          t.vert(px, yE, -py, 0, 0, 0, 0); t.vert(qx, yE, -qy, 2 * hl, 0, 0, 0);
          t.vert(r1x, yE + rise, -r1y, 2 * hl, sl, 0, 0); t.vert(r0x, yE + rise, -r0y, 0, sl, 0, 0);
          t.quad();
          // The gable at this end.
          const [gx, gy] = at(hl * e, hw * e), n = t.nv;
          t.setColor(wall); t.setFac(CHURCH, seed, 1, flags);
          t.setNormal(ax * e, 0, -ay * e);
          t.vert(qx, yE, -qy, 0, 0, 0.5, 40); t.vert(gx, yE, -gy, 2 * hw, 0, 0.5, 40); t.vert(r1x, yE + rise, -r1y, hw, rise, 0.5, 40);
          t.faces(n, [[0, 1, 2]]);
        }
      }
      const [cx, cy, hw, wallTop, top] = s.tower, turn = s.naves[0][2] * Math.PI / 180, y0 = base + wallTop, y1 = base + top;
      const R = hw * Math.SQRT2;
      t.setColor(wall); t.setFac(CHURCH, seed, Math.round(wallTop / 11), flags);
      drum(t, cx, cy, 4, turn, R, bottom, R, y0, base);
      cornice.copy(wall).lerp(soffitCol, 0.5);
      t.setColor(cornice); t.setFac(SMOOTH, seed, 1, F_RAISED);
      drum(t, cx, cy, 4, turn, R + 0.5, y0 - 0.6, R + 0.5, y0 + 0.3, base);
      lid(t, cx, cy, 4, turn, R + 0.5, y0 + 0.3);
      cap.set(s.cap); t.setColor(cap); t.setFac(ROOF_METAL, seed, 0, 0);
      const o = hw / Math.cos(Math.PI / 8); // an octagon as wide as the tower
      if (s.top === 'lantern') {
        const H = y1 - y0;
        drum(t, cx, cy, 4, turn, R, y0 + 0.3, hw * 0.75, y0 + H * 0.3);
        t.setColor(cornice); t.setFac(CHURCH, seed, 1, F_RAISED);
        drum(t, cx, cy, 8, turn, o * 0.55, y0 + H * 0.28, o * 0.55, y0 + H * 0.55, y0 + H * 0.28);
        t.setColor(cap); t.setFac(ROOF_METAL, seed, 0, 0);
        drum(t, cx, cy, 8, turn, o * 0.66, y0 + H * 0.55, o * 0.45, y0 + H * 0.68);
        drum(t, cx, cy, 8, turn, o * 0.45, y0 + H * 0.68, o * 0.1, y0 + H * 0.78);
        drum(t, cx, cy, 8, turn, o * 0.1, y0 + H * 0.78, 0.04, y1);
      } else {
        drum(t, cx, cy, 8, turn, o * 0.94, y0 + 0.3, 0.05, y1);
        for (let i = 0; s.turrets && i < 4; i++) {
          const a = turn + (i + 0.5) * Math.PI / 2, d = R - 0.75;
          drum(t, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4, turn, 1, y0 + 0.3, 1, y0 + s.turrets * 0.35, y0);
          drum(t, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4, turn, 1.15, y0 + s.turrets * 0.35, 0.04, y0 + s.turrets);
        }
      }
    }

    /**
     * Fan rooms and air handlers on a big flat roof, lined up with its longest wall, around the glass roofs of
     * arcades, the chimneys `stacked` and, on halls, rows of skylights. Returns how many units fitted.
     */
    function addPlant(rs, y, area, seed, rnd, arcades, hall, stacked = []) {
      const r = rs[0], n = r.length;
      let best = 0, ax = 1, ay = 0, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i += 2) {
        const k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
        if (L > best) { best = L; ax = dx / L; ay = dy / L; }
        x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]);
      }
      const want = Math.min(40, Math.ceil(area / 450)), put = [], glass = [];
      const glaze = (gx, gy, ux, uy, hl, hw, rise) => {
        col.set(GLASS); t.setColor(col); t.setFac(ROOF_GLASS, seed, 0, 0);
        skylight(t, gx, gy, ux, uy, hl, hw, y, rise);
        glass.push([gx - ux * hl, gy - uy * hl, gx + ux * hl, gy + uy * hl, hw]);
      };
      if (arcades) {
        for (const [ax0, ay0, ax1, ay1] of arcades) {
          const L = Math.hypot(ax1 - ax0, ay1 - ay0);
          glaze((ax0 + ax1) / 2, (ay0 + ay1) / 2, (ax1 - ax0) / L, (ay1 - ay0) / L, L / 2, 5, 3.2);
        }
      } else if (hall && area > 2500 && rnd < 0.6) {
        // Rows across the middle of the hall, wherever a whole one fits.
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hl = 7 + rnd * 8, rows = Math.min(8, Math.floor(best / 14));
        for (let q = 0; q < rows; q++) {
          const s = (q - (rows - 1) / 2) * 9, gx = mx + ax * s, gy = my + ay * s;
          if ([-1, -0.5, 0, 0.5, 1].every((e) => clearOf(rs, gx - ay * hl * e, gy + ax * hl * e, 3))) glaze(gx, gy, -ay, ax, hl, 1.5, 0.9);
        }
      }
      for (let q = 0; q < want * 4 && put.length < want; q++) {
        const a = (rnd * 31 + q * 0.754878) % 1, b = (rnd * 57 + q * 0.56984) % 1, c = (rnd * 211 + q * 0.381966) % 1;
        const px = x0 + (x1 - x0) * a, py = y0 + (y1 - y0) * b;
        const big = put.length === 0 && area > 900; // the lift and fan room
        const hu = big ? 3 + 2.5 * c : 1 + 1.4 * c, hv = big ? 2.2 : 0.8 + 0.5 * a, reach = Math.hypot(hu, hv) + 1.2;
        if (put.some((o) => Math.hypot(o[0] - px, o[1] - py) < o[2] + reach) || !clearOf(rs, px, py, reach)) continue;
        if (stacked.some((o) => Math.hypot(o[0] - px, o[1] - py) < reach + 0.5)) continue;
        if (glass.some((g) => toSegment(px, py, g[0], g[1], g[2], g[3]) < g[4] + reach)) continue;
        put.push([px, py, reach]);
        col.set(PLANT[Math.floor(c * PLANT.length)]);
        t.setColor(col); t.setFac(PLAIN, seed, 1, F_RAISED);
        chimney(t, px, py, ax, ay, hu, hv, y, y + (big ? 2.9 : 1.1 + 0.9 * b));
      }
      return put.length;
    }

    function triangulate(rs) {
      if (rs.length === 1 && isConvex(rs[0])) {
        const out = [];
        for (let i = 2; i < rs[0].length / 2; i++) out.push([0, i - 1, i]);
        return out;
      }
      const v2 = rs.map((r) => {
        const o = [];
        for (let i = 0; i < r.length; i += 2) o.push(new THREE.Vector2(r[i], r[i + 1]));
        return o;
      });
      return THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1));
    }

    /** Do the walls from corners i and j of the ring lie in one line? */
    function inLine(r, i, j) {
      const [ax, ay, bx, by] = [i, j].flatMap((p) => { const q = (p + 2) % r.length; return [r[q] - r[p], r[q + 1] - r[p + 1]]; });
      return ax * bx + ay * by > 0.995 * Math.hypot(ax, ay) * Math.hypot(bx, by);
    }
    /** How far the wall from corner i to k of `r` is from the ridge `top` over it. */
    function fromRidge(r, top, i, k) {
      const dx = r[k] - r[i], dy = r[k + 1] - r[i + 1];
      return ((r[i] + r[k] - top[i] - top[k]) * dy - (r[i + 1] + r[k + 1] - top[i + 1] - top[k + 1]) * dx) / Math.hypot(dx, dy) / 2;
    }

    /** `joined`: the roof of one house in a block round a yard, as deep as [deepest, slope, least] says: slopes from the free walls up to a ridge that goes on over the next house. */
    function joinedRoof(outer, walls, [deepest, slope, least = 3, past], h) {
      const party = past === 2 ? wholeWalls(outer, longerWalls(outer, walls, 6)) : past ? wholeWalls(outer, walls) : walls;
      for (const bays of [0, 2.2]) for (let d = deepest; d > (bays ? Math.min(least, 3) : least); d -= 0.1) { // 2.2: past a bay or a stairwell in the wall, if it does not work with them; then 3 m is deep enough
        const top = bays ? insetPastBays(outer, d, party, bays) : insetFree(outer, d, party, past === 2);
        if (!top || signedArea(top) <= 0) continue;
        // Two ridges that cross leave a ring that crosses itself; its triangles would lie over the yard.
        const tris = triangulate([top]), covered = tris.reduce((a, [p, q, r]) => a + Math.abs(signedArea([p, q, r].flatMap((i) => [top[i * 2], top[i * 2 + 1]]))), 0);
        if (bays && 2 * signedArea(top) / perimeter(top) > 2.5) continue; // a deck and no ridge
        if (covered < signedArea(top) * 1.02 + 0.01) return { kind: 'inset', eaves: h, rise: d * slope, top: [top], tris, inset: d, joined: party, bays };
      }
      return null;
    }

    /** Decide the roof: 'flat', 'planes' (height = min of planes above the eaves) or 'inset' (a sloping foot, with a hipped roof on it: `hip`, or a flat deck where that fails). */
    function planRoof(b, style, outer, rings, h, area, perim, r, hut, party) {
      const flat = { kind: 'flat', eaves: h };
      // `ro`: flat or pitched, read off an aerial photo by a program (pipeline/set_roofs.py). What a person tagged or set by hand goes first.
      const look = LOOKS[b.look], known = b.rs ?? look?.roof, skirt = look?.skirt;
      const sloped = look && (
        look.dormers
        || look.pitch
        || look.ridge
        || look.tiles
      );
      const rs = known ?? (b.ro === 'flat' && !sloped ? 'flat' : undefined), pitched = !known && b.ro === 'pitched';
      if (skirt) {
        const top = rings.map((q) => shrunk(q, skirt[0], q === outer && party));
        if (top.every(Boolean)) return { kind: 'inset', eaves: h, rise: skirt[1], top, tris: triangulate(top), inset: skirt[0], party };
      }
      if (rs === 'flat' || h < 2) return flat;
      if (look?.fold) return { kind: 'planes', planes: foldedRoof(outer, look.fold), eaves: h, box: orientedBox(outer) };
      const homely = style === LANDSHOVDING || style === STONE || style === LAMELLA || style === WOOD || style === CHURCH || hut;
      if (!rs && !pitched && (!homely || h > 27 || area > 6000)) return flat;
      // A tagged total height includes the roof; heights derived from floor counts stop at the eaves.
      const fromFloors = b.g || Math.abs(((b.h - 10) / 31) % 1) < 0.02;
      const least = isLow(b, style) ? Math.min(h, 2.1) : h * 0.5; // room for the door of an outbuilding, though its roof then stands higher than the total says
      const eavesFor = (rise) => (isMeasured(b) ? h : Math.max(fromFloors ? h - Math.min(rise * 0.3, 0.9) : h - rise, least));

      const own = LOOKS[b.look]?.pitch; // a low roof over a stepped plan too
      const square = look?.cross && rings.length === 1 && orientedBox(outer);
      if (square) {
        const { ax, ay, hl, hw } = square, rise = Math.min(hl, hw) * (own ?? 0.6);
        const wings = [square, { ...square, ax: -ay, ay: ax, hl: hw, hw: hl }].map((w) => ({ ...w, rise, planes: roofPlanes('gabled', w, rise) }));
        return { kind: 'wings', wings, eaves: eavesFor(rise) };
      }
      if (look?.turn) {
        const wings = turnedWings(look.turn, own ?? 0.42, look.hips);
        return { kind: 'wings', wings, box: wings[0], eaves: eavesFor(wings[0].rise) };
      }
      if (look?.wings && rings.length === 1) {
        const wings = wingsOf(outer, own ?? 0.6, rs || 'gabled');
        if (wings && look.hipAt) {
          // As steep as the flattest wing, or the slope beside the hip would show through the side wing's; and just under that one, or the two flicker.
          const hip = hipEnd(wings[0], wings[0].hw * Math.min(...wings.map((w) => w.rise / w.hw)), look.hipAt);
          hip[2] -= 0.02;
          wings[0].planes.push(hip);
        }
        if (wings) return { kind: 'wings', wings, eaves: eavesFor(wings[0].rise) };
      }
      if (b.gables && rings.length === 1) {
        const read = gabledRoof(outer, b.gables, own ?? (style === LAMELLA ? 0.42 : 0.72), rs || 'gabled', LOOKS[b.look]?.steep ? LOOKS[b.look].highest ?? Infinity : Math.min(5, h * 0.8), b.raised);
        if (read) return { kind: 'wings', ...read, eaves: eavesFor(read.box.rise) };
      }
      const box = rings.length === 1 && outer.length <= 48 && !look?.bend ? orientedBox(outer) : null; // `bend`: the ridge follows the walls round the corner
      if (box && area / (4 * box.hl * box.hw) > (own && !look?.wings ? 0.5 : rs || pitched && style === WOOD ? 0.72 : 0.84) && box.hw < (look?.span ?? (style === INDUSTRY ? 22 : 13))) {
        const way = b.way ?? LOOKS[b.look]?.ridge; // the direction its ridge runs in, for a row of houses under one roof
        // `rx`: houses in a row have their ridge along the street, though they are deeper than they are wide (pipeline/set_roofs.py).
        if (way ? Math.abs(box.ax * way[0] + box.ay * way[1]) < 0.7 : b.rx) { [box.ax, box.ay, box.hl, box.hw] = [-box.ay, box.ax, box.hw, box.hl]; }
        const falls = LOOKS[b.look]?.falls; // the point that roofs with one slope fall towards
        if (falls && box.ay * (falls[0] - box.cx) - box.ax * (falls[1] - box.cy) < 0) { box.ax = -box.ax; box.ay = -box.ay; }
        const shape = b.rx && (!rs || rs === 'hipped') ? 'gabled' : rs || (style === WOOD || style === CHURCH || hut || r < 0.7 ? 'gabled' : 'hipped');
        const pitch = own ?? (style === CHURCH ? 1.1 : style === LAMELLA ? 0.42 : style === WOOD ? 0.72 : hut ? 0.5 : style === INDUSTRY ? 0.22 : 0.62);
        const rise = LOOKS[b.look]?.boxes || LOOKS[b.look]?.steep ? Math.min(box.hw * own, LOOKS[b.look].highest ?? Infinity) : LOOKS[b.look]?.loft ? Math.min(box.hw * own, 5) : Math.min(box.hw * pitch, style === CHURCH ? 9 : 5, h * 0.8);
        const planes = roofPlanes(shape, box, rise), hip = b.hipAt ?? LOOKS[b.look]?.hipAt; // the end of a row towards this point is hipped
        if (hip) planes.push(hipEnd(box, rise, hip));
        if (falls && shape === 'gabled') {
          planes[0][2] += LOOKS[b.look].higher ?? 0; // the slope away from that point
          planes[1] = planes[1].map((v) => v * (LOOKS[b.look].steeper ?? 1)); // the slope towards it
        }
        return { kind: 'planes', planes, eaves: eavesFor(rise), box };
      }
      if (hut || style === INDUSTRY) return flat;
      const width = (2 * area) / perim;
      const inset = Math.min(style === STONE ? 1.7 : 2.6, width * 0.33);
      if (inset < 0.8) return flat;
      const slope = (LOOKS[b.look]?.tiles || look?.bend) && own ? own : style === STONE ? 1.5 : style === LAMELLA ? 0.45 : 0.8;
      // The slopes run on to their ridges, less steep if they would get too high. Stone houses have a steep foot and a low upper roof ("brutet tak").
      const ridged = (rise, { top, tris, inset: run }, steep) => {
        const hip = look?.set || look?.planted || run >= WIDEST ? null : hipRoof(top, WIDEST - run);
        if (!hip) return { kind: 'inset', eaves: eavesFor(rise), rise, top, tris, inset: run };
        hip.slope = style === STONE ? Math.min(steep, HIGHEST_TOP / hip.depth) : Math.min(steep, Math.min(HIGHEST, h * 0.8) / (run + hip.depth));
        if (style !== STONE) rise = hip.slope * run;
        return { kind: 'inset', eaves: eavesFor(fromFloors ? rise : rise + hip.slope * hip.depth), rise, top, tris, inset: run, hip };
      };
      const whole = (d, move) => {
        const top = rings.map(move);
        if (top.some((q) => !q)) return null;
        // If the skirt folded over itself the triangles no longer add up to the ring area.
        const tris = triangulate(top), all = top.flat();
        let want = 0, got = 0;
        for (const q of top) want += signedArea(q);
        for (const [i, k, l] of tris) {
          got += Math.abs((all[2 * k] - all[2 * i]) * (all[2 * l + 1] - all[2 * i + 1]) - (all[2 * l] - all[2 * i]) * (all[2 * k + 1] - all[2 * i + 1])) / 2;
        }
        return want > 0 && Math.abs(got - want) <= want * 0.02 ? { top, tris, inset: d } : null;
      };
      // `tiles`: one slope from the eaves to the ridge, as far as the outline allows it.
      if (LOOKS[b.look]?.tiles) for (const part of [0.47, 0.42, 0.37]) {
        const d = width * part, steep = whole(d, (q) => insetRing(q, d)) ?? (LOOKS[b.look].tiles === 2 ? whole(d, (q) => insetPlain(q, d, 2) ?? insetRing(q, d)) : null); // 2: without its small jogs if need be
        if (steep) return ridged(d * slope, steep, slope);
      }
      let found = whole(inset, (q) => insetRing(q, inset) ?? (style === STONE ? insetPlain(q, inset, 1) ?? insetPlain(q, inset, 2) ?? insetPlain(q, inset, 3.5) : null));
      // Outlines with bays, notches and short corners: leave the small ones out, then try a narrower and steeper roof, before giving up.
      if (!found && ((rs && rs !== 'skillion' && rs !== 'round') || pitched || sloped || style === STONE || style === LANDSHOVDING)) {
        for (const part of [1, 0.7, 0.45]) for (const jog of [0, 1, 2, 3.5, 6]) {
          const d = inset * part;
          if (!found && d >= 0.7) found = whole(d, (q) => (jog ? insetPlain(q, d, jog) : null) ?? insetRing(q, d));
        }
      }
      if (!found) return flat;
      const rise = Math.min(inset * slope, found.inset * (style === STONE ? 2.2 : 1.3));
      return ridged(rise, found, style === STONE ? 0.42 : slope);
    }
  },
};
