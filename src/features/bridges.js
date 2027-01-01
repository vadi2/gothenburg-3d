// Bridges and quays. Runs after terrain/water and BEFORE roads: every road, path or rail segment that
// crosses water is drawn here (roads.js skips it, see ctx.bridges.owns) as a raised deck with railings.
//
// Deck height above the banks depends only on the distance to the shore, so parallel carriageways, paths and
// tram tracks of one bridge always line up. Canal bridges get a gentle hump that starts at the water's edge;
// the big river bridges climb on land first, so streets pass below them.
//
// API: ctx.heightAt(x, z)     top surface: bridge deck if there is one, else the ground
//      ctx.heightAt(x, z, y)  the surface for something currently at height y (stays under a high deck)
//      Footbridges over streets only count when y is given (Infinity for the top): everything else there is on the street.
//      ctx.groundAt(x, z)     terrain only, and beyond the city the streets of outskirts.js with their bridges; y as above
//      ctx.bridges.trackAt(cls, x, z)  a raised tram track or railway on land
//      ctx.bridges.onGround(s)  the parts of an owned segment that lie on the ground, as lines: roads.js draws those
//      ctx.bridges.lowRuns(s)   the same, and where it is so low that nothing can stand below it
//      ctx.bridges.owns(s), .deckAt(x, z, y), .inWater(x, z), .list (named bridges, for tests)
import { ASPHALT_TINT, CYCLE_PAINT, asphaltAge } from '../core/asphalt-look.js';
import { redLamps } from '../core/red-lamps.js';
import { flatToXZArray, distSqToSegment } from '../core/geo.js';
import { fromPlanes } from '../core/planes.js';
import { taperDecks } from '../bridges/tapers.js';
import { dashStarts } from '../core/dash-run.js';
import { tiltDecks, untwisted } from '../bridges/tilt.js';
import { besideRoads } from '../bridges/beside-road.js';
import { isHighway, isRamp, linesOf, MERGE_LINE, roadWidth } from '../core/road-width.js';
import { bikeLanesOn, withBikeLanes } from '../core/bike-lanes.js';
import { KERBED } from './street-index.js';
import { inflate } from '../core/unpack.js';
import { onGrid } from '../core/height-field.js';
import { bendRails, trackEnds } from '../core/rail-curve.js';
import { RAIL_COLOURS, railStrips } from '../core/rail-look.js';
import { DROP, lowWater, pileFoot } from '../core/low-water.js';
import { atSteps, drawSteps } from '../bridges/water-steps.js';
import { drawPillarQuay, drawPillars, drawPosts, FRONT, KERB, pillarQuay, POST_ITEMS, POST_RADIUS } from '../bridges/pillar-quays.js';
import { onNewEdge } from '../landmarks/flood-wall.js';
import { byParkDeck } from '../yards/ringon-park.js';
import { drawFlushEdge, PROUD } from '../bridges/flush-edge.js';
import { drawBank, drawTownWall, planMoat, TOWN_FACE } from '../bridges/moat.js';
import { SLOPE_BARS, drawOldSlope, eriksbergShore, noGrass, slopeAt } from '../bridges/eriksberg-slipway.js';
import { byStep, drawCorner, EDGE, HOLE, inCorner, lampsAbove, outside } from '../bridges/moat-steps.js';
import { buildShore } from '../bridges/shore.js';
import { FENCE_ITEMS, atFence, booms, drawBoom, drawLedge } from '../bridges/dock-booms.js';
import { drawEdges, onPierDeck, PARAPET, planEdges } from '../bridges/edges.js';
import { drawBikeDeck, widenBikeDeck } from '../bridges/bike-deck.js';
import { bandDepth, fromLift, liftTowers, nightLines, suspension, wedgePier } from '../bridges/great.js';
import { atDoor, doorBlocks, drawDoors, isIndoors } from '../bridges/indoors.js';
import { footEdge, footLegs, isFootbridge } from '../bridges/footbridge.js';
import * as own from '../bridges/own-floors.js';
import { drawTowers, planTowers } from '../bridges/hisingsbron-stairs.js';
import { overStage } from '../bridges/eriksberg-deck.js';
import { drawPiers, planPiers } from '../bridges/piers.js';
import { JETTIES, drawJettyPipes } from '../bridges/harbour-mouth.js';
import { drawByHisingsbron } from '../bridges/by-hisingsbron.js';
import { MITRE, drawFarShore, farShore, goesOn } from '../bridges/far-shores.js';
import { drawPontoons, planPontoons } from '../bridges/pontoons.js';
import { drawPlankDecks, drawPlankEdge, planksAt } from '../bridges/plank-shore.js';
import { BEAM_RING, KERB_ITEMS, bar, boulders, drawSlipway, drawStones, stonesAt } from '../bridges/slipway.js';
import { HEAPS, drawFields, drawShoreDeck, frihamnenShore, toPaths } from '../bridges/frihamnen-shore.js';
import { drawPlatforms, planPlatforms } from '../bridges/platforms.js';
import { freeParts, joinJetties, mix } from '../bridges/jetties.js';
import { noRailAt, railParts } from '../bridges/clear-rails.js';
import { loosePanels } from '../bridges/loose-rails.js';
import { CELL, overHoles } from '../bridges/holes.js';
import { addLamps, balusterGeometry, clearLamps, drawStone, isStone } from '../bridges/stone.js';
import { drawIron, isIron, railGeometries } from '../bridges/iron.js';
import { drawLattice } from '../bridges/lattice.js';
import { GREEN as BOMMEN, addBommen, drawBommen } from '../bridges/bommen.js';
import { besideBommen, isBommen, isBranch, isResidens, nearBommen } from '../bridges/bommen-place.js';
import { GREEN as RESIDENS, drawResidens } from '../bridges/residens.js';
import { isLattice } from '../bridges/lattice-place.js';
import { drawMarieholmSteel, inSteelBox, steelDecks } from '../bridges/marieholm-steel.js';
import { addKampe, drawKampe, isKampe, kampeBaluster } from '../bridges/kampe.js';
import { addVasa, drawVasa, isVasa, stoneTop, vasaGeometries } from '../bridges/vasa.js';
import { byShed } from '../landmarks/moat-boat.js';
import { byLowQuay, HOLE as STAIR_HOLE, openShore } from '../landmarks/lion-steps.js';
import { LEVEL, crossesStreet, streetsBeside } from '../bridges/streets-beside.js';
import { leans, HEADROOM, HIGH, PATHS, PIER, STEP_DOWN, feet, fits, isJetty, layWedges, openPlan, packPlan, onwards } from '../bridges/plan.js';
import { endWalls, isSolid } from '../bridges/passages.js';
import { openBends, openWedges } from '../bridges/wedges.js';

// Where every deck runs and how high is worked out while building the site (vite.config.js). The dev server does it here.
const planFile = import.meta.env?.PROD ? readPlan().catch((err) => console.warn(`bridges: ${err.message}; working them out here`)) : null;
async function readPlan() {
  const r = await fetch(`${import.meta.env.BASE_URL}data/bridges.bin`);
  if (!r.ok) throw new Error(`data/bridges.bin: ${r.status}`);
  return fromPlanes(await inflate(await r.arrayBuffer()));
}

export default {
  name: 'bridges',
  order: 18,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ water }, { segments }, meta, { points, lines: outlines }, { buildings }, { landuse }, baked, beyond] = await Promise.all([ctx.load('water'), ctx.load('roads'), ctx.load('meta'), ctx.load('furniture'), ctx.load('buildings'), ctx.load('landuse'), planFile, ctx.load('beyond-rails').catch(() => ({ tracks: [] }))]);
    ctx.progress('Building the bridges');
    const ground = ctx.heightAt, t0 = performance.now();
    const shore = buildShore(water, meta.extent_m, ground);
    const { inWater } = shore;
    // The file is for the whole city on its hills: not for ?only=... without them. The build must see the same streets and water.
    const use = ctx.stats.bridgesBaked = !!(ctx.terrain && baked && fits(baked, segments, shore));
    const { decks, owned, deckAt, coveredAt, heightOn, trackAt, holes } = openPlan(use ? baked : packPlan({ segments, shore, ground, tracks: beyond.tracks }), segments);
    const overHole = overHoles(holes), holeAt = (x, z, y) => overHole(x, z, y) ?? slopeAt(ground, x, z);
    const holeBeside = (x, z, y) => { const h = overHole(x, z, y); return h !== null && h < y - STEP_DOWN ? null : holeAt(x, z, y); }; // one that goes on from an edge at height y, not one far below it
    joinJetties(decks);
    tiltDecks(decks, ground, leans);
    layWedges(decks, deckAt, ground);
    const poolStreets = new Set(segments.filter(own.poolStreet)); // the harbour pool has floors of its own
    for (const s of poolStreets) owned.add(s);
    for (const s of segments) if (isIndoors(s)) owned.add(s);
    const towers = planTowers(deckAt, ground), { inPool } = own, floorAt = (x, z, y) => own.floorAt(x, z, y) ?? towers.floorAt(x, z, y);
    const majors = decks.filter((d) => d.major), piers = planPiers(outlines, shore, deckAt, ground), platforms = planPlatforms(buildings, shore, deckAt, ground, piers);

    ctx.stats.bridgeLampsMoved = lampsOutOfWater(points.street_lamp, decks.filter((d) => !d.land), shore, deckAt);
    ctx.stats.bridgeLampsAside = lampsOffDecks(points.street_lamp, deckAt);
    lampsAbove(points.street_lamp);

    // ---------- Hook into the world.
    ctx.groundAt = ground;
    const deckUnder = (x, z, y) => { const on = deckAt(x, z, y); return on && !(on.past && !inWater(x, z)) ? on : null; }; // not the level floor past its end, where there is ground
    ctx.heightAt = (x, z, y) => {
      const on = deckUnder(x, z, y);
      if (on?.piece.overTram) return on.y + riseOver(on.piece.d, x, z, on.y, deckAt);
      if (on) return on.piece.d.land || on.cap ? Math.max(on.y, ground(x, z)) : on.y; // a ramp along a slope, or past the end of a bridge: the hill can be higher
      const pool = inPool(x, z), floor = pool ? floorAt(x, z, y) : towers.floorAt(x, z, y), g = floor ?? platforms.at(x, z) ?? holeAt(x, z, y) ?? ground(x, z, y);
      return pool && floor === null && g > y ? y : g; // beside the low boards lies water, not a bank for a wheel to climb
    };
    const elsewhere = (y) => ctx.mode === 'ride' && ctx.player && Math.abs(ctx.player.position.y - y) > HEADROOM;
    ctx.addPassRule((x, z, c) => {
      if (c.kind === 'railing') {
        if (c.data !== null && elsewhere(c.data)) return true; // null: at any height, as on the stair up Kvarnberget
        // Where decks meet, the railing of one doesn't stand across the other.
        const y = ctx.player?.position.y, d = ctx.mode === 'ride' && deckAt(x, z, y);
        return !!d && y - d.y < HEADROOM;
      }
      if (c.kind === 'building') { // houses below a high deck, and the bridge's own towers
        const p = ctx.mode === 'ride' && ctx.player?.position, d = p && deckAt(x, z, p.y);
        return !!d && (d.piece.d.major ? d.piece.a.h > 3 : !!d.piece.d.land && d.piece.a.h > 0.6);
      }
      if (c.kind !== 'water') return false;
      if (!(c.data?.has ?? inWater)(x, z)) return true; // islands: colliders only know the outer ring. Waters beyond the city bring their own (outskirts.js)
      const p = ctx.player?.position;
      // Standing on the quay below a high bridge doesn't let you ride out over the water.
      const y = p && ctx.mode === 'ride' && Math.hypot(p.x - x, p.z - z) < 10 ? p.y : Infinity;
      return !!deckAt(x, z, y) || floorAt(x, z, y) !== null || platforms.at(x, z) !== null || holeAt(x, z, y) !== null;
    });

    // Nobody rides off a raised footbridge, whichever way decks and stairs meet: a step down of more than a metre is shut.
    // Water by kind, because it stops the bike but not the camera's view.
    const SHUT = { kind: 'water' }, solidAt = ctx.blockedAt;
    ctx.blockedAt = (x, z) => {
      const hit = solidAt(x, z);
      if (hit?.kind === 'sunk') return SHUT; // Kungstorget's low corner by the moat
      const p = !hit && ctx.mode === 'ride' && ctx.player?.position;
      if (!p || Math.abs(p.x - x) > 3 || Math.abs(p.z - z) > 3) return hit;
      if (inPool(x, z)) return own.shutAt(x, z, p.y) ? SHUT : null;
      if (towers.shutAt(x, z, p.y, ctx.heightAt)) return SHUT;
      if (p.y - ground(p.x, p.z) < 1) return hit;
      const on = deckAt(p.x, p.z, p.y)?.piece.d;
      return (on?.land || on?.raised) && p.y - (deckAt(x, z, p.y)?.y ?? ground(x, z)) > STEP_DOWN ? SHUT : null;
    };

    // ---------- Meshes.
    const surface = new Soup(THREE), structure = new Soup(THREE), bars = new Soup(THREE), lines = new Soup(THREE);
    const posts = [], whitePosts = [], columns = [], tall = [], piles = [], moorings = [], list = groupMajors(majors);
    let lit = null;
    for (const g of list) { g.lift = /Hisingsbron/.test(g.name); for (const d of g.decks) d.group = g; }
    const inStreet = streetsBeside(segments, owned, decks);
    const sides = [], ironSides = [], vasaSides = [], kampeSides = [], latticeSides = [], bommenSides = [], residensSides = []; // the outer edges of Kungsportsbron, Tyska bron, Vasabron, Kämpebron, the lattice bridge by Liseberg, Stora Bommens bro and Residensbron
    for (const d of decks) if (isStone(d)) d.sides = sides; else if (isIron(d)) d.sides = ironSides; else if (isVasa(d)) d.sides = vasaSides; else if (isKampe(d)) d.sides = kampeSides; else if (isLattice(d)) d.sides = latticeSides; else if (isBommen(d)) d.sides = bommenSides; else if (isResidens(d)) d.sides = residensSides;
    taperDecks(segments, decks);
    for (const g of list) if (g.lift) for (const d of g.decks) widenBikeDeck(d);
    const cuts = besideRoads(decks.filter((d) => d.land && !d.rail && !PATHS.has(d.s.c) && d.s.c !== 'cycleway'), inStreet);
    const ends = trackEnds(segments);
    for (const d of decks) if (d.rail && d.s.c === 'tram') d.rails = onTop(bendRails(d.pts, d.s, ends), d, deckAt);
    markCrossings(decks, deckAt);
    const rails = [], kerbs = []; // drawn when all of them are known
    for (const d of decks) drawDeck(d, surface, structure, bars, d.major ? whitePosts : posts, ctx, deckAt, platforms, ground, piles, moorings, inStreet, inWater, cuts, holeBeside, coveredAt, rails, kerbs, towers.mouth);
    for (const panels of [kerbs, rails]) { const loose = loosePanels(panels, deckAt); for (const p of panels) p.draw?.(loose.has(p)); }
    for (const { i, j, y, land } of holes) {
      const x = i * CELL, z = j * CELL;
      surface.quad(x, y[0], z, x, y[2], z + CELL, x + CELL, y[3], z + CELL, x + CELL, y[1], z, land === 2 ? 'paving' : 'asphalt');
    }
    for (const { tip, deck, street, y, side } of openWedges(decks, segments)) { // just below both, so that nothing flickers where they lie on it
      const [a, b] = side > 0 ? [deck, street] : [street, deck], at = ([x, z], down = 0.02) => [x, y - down, z];
      surface.quad(...at(tip), ...at(b), ...at(a), ...at(tip), 'asphalt');
      if ([a, b].some((q) => inWater(...q))) structure.quad(...at(a, 0.4), ...at(b, 0.4), ...at(b), ...at(a), 'granite');
    }
    for (const bend of openBends(decks, deckAt, (x, z, y) => holeBeside(x, z, y) !== null || noRailAt(coveredAt, x, z, y, null))) drawBend(bend, surface, structure, bars);
    const starts = dashStarts(segments);
    for (const d of decks) drawLines(d, lines, deckAt, starts.get(d.s));
    for (const d of decks) if (d.land && !d.rail) closeEnds(d, structure, bars, deckAt, coveredAt);
    const old = drawStone(sides, structure);
    clearLamps(points.street_lamp, old.lamps);
    const iron = drawIron(ironSides, structure);
    for (let i = 0; i < iron.lamps.length; i += 2) iron.lamps[i + 1] *= -1; // furniture.js draws them: like the map's, in dm and north
    if (iron.lamps.length && points.street_lamp) {
      clearLamps(points.street_lamp, ironSides.flatMap((e) => e.pts));
      points.street_lamp.push(...iron.lamps.map((v) => Math.round(v * 10)));
    }
    drawLattice(latticeSides, structure, bars);
    const bommen = drawBommen(bommenSides, structure, inWater), residensWalls = drawResidens(residensSides, structure, bars, inWater);
    for (const { ring, kind, y } of drawMarieholmSteel(structure, steelDecks(decks), ground)) ctx.addCollider(Float64Array.from(ring), kind, y);
    const kampe = drawKampe(kampeSides, structure);
    const vasa = drawVasa(vasaSides, structure), masts = vasa.places.filter((p) => p.mast);
    for (const ring of vasa.walls) ctx.addCollider(ring, 'landmark');
    points.catenary_mast?.push(...masts.flatMap((p) => [Math.round(p.x * 10), Math.round(-p.z * 10)])); // catenary.js hangs the tram wires from them
    drawDoors(structure, deckAt);
    for (const ring of doorBlocks()) ctx.addCollider(ring, 'door');
    drawPlatforms(platforms, structure, posts, (x, z) => inWater(x, z) && !deckAt(x, z));
    drawPiers(piers, structure, piles, inWater, (x, z, self) => platforms.at(x, z, self) ?? deckAt(x, z)?.y ?? null);
    drawByHisingsbron(structure, ground);
    drawTowers(towers, structure, (ring) => THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), []).map((t) => t.map((i) => ring[i])), (ring, y) => ctx.addCollider(Float64Array.from(ring), 'railing', y));
    const legs = [];
    for (const j of JETTIES) {
      const [x, z] = j.at, y = platforms.at(x, z);
      if (y !== null) { legs.push(...drawJettyPipes(j, structure, y, pileFoot(ground(x, z)))); for (const h of j.huts) ctx.addCollider(h.flat(), 'building'); }
    }
    const pontoons = planPontoons(outlines, shore, ground);
    drawPontoons(pontoons, structure, piles, ground);
    for (const g of list) {
      if (g.high) {
        const at = hideTowerBlocks(ctx, g);
        g.towers = [at.length ? Math.min(...at) : g.u0, at.length > 1 ? Math.max(...at) : g.u1];
        lit = suspension(g, structure);
      } else if (g.lift) {
        liftTowers(g, structure);
        const street = (d) => (x, z, y) => { const o = deckAt(x, z, y + 1, d); return !!o && Math.abs(o.y - y) < 0.5 && !PATHS.has(o.piece.d.s.c); };
        for (const d of g.decks) if (d.s.c === 'cycleway') drawBikeDeck(d, surface, lines, structure, street(d));
      }
      else if (g.decks.some(isFootbridge)) { footLegs(g, structure); continue; }
      supports(g, structure, g.high ? tall : columns, ground, segments, owned);
    }
    landSupports(decks.filter((d) => d.land), structure, columns, inWater);
    const rocks = new Soup(THREE), stones = [], bollards = [], granitePosts = [], tubePosts = [], chains = new Soup(THREE);
    openShore(shore); planEdges(shore, segments); planMoat(shore, landuse);
    for (const e of shore.edges) {
      e.side = stonesAt(e.mx, e.mz) ? 'stones' : eriksbergShore(e.mx, e.mz) ?? frihamnenShore(e.mx, e.mz) ?? e.side;
      if (e.side === 'slope') e.edge = null;
    }
    for (const e of [...shore.edges, ...shore.beyond]) {
      const kind = farShore(e.mx, e.mz);
      if (kind) { e.edge = kind === 'quay' ? 'quay' : null; e.side = kind === 'quay' ? undefined : kind; e.far = true; }
      else e.off = !!ctx.terrain && !onGrid(ctx.terrain, e.mx, e.mz);
    }
    const stony = [...shore.edges, ...shore.beyond].filter((e) => e.side && e.side !== 'wild');
    ctx.materials.near('rubble', (x, z) => stony.some((e) => Math.abs(e.mx - x) < 100 && Math.abs(e.mz - z) < 100));
    const quaysFrom = structure.n; // from this quad on it is quays, no bridges
    bommen.stand(); residensWalls();
    drawQuays(shore, structure, bollards, ground, deckAt, moorings, granitePosts, stones, platforms, rocks);
    for (let i = stones.length - 1; i >= 0; i--) { const [x, y, z, size] = stones[i], deck = platforms.at(x, z); if (deck !== null && y + 0.8 * size > deck) stones.splice(i, 1); } // none comes up through a pier
    drawShoreDeck(structure, ground); drawFields(structure, stones, ground, toPaths(segments));
    ctx.posts.push({ kind: 'shore-stones', items: HEAPS.map((pieces) => ({ x: pieces[0][0], z: pieces[0][1], rot: 0, pieces })), shade: [], parts: ({ x, z, pieces }) => pieces.map(([ax, az, bx, bz, r]) => [ax - x, az - z, bx - x, bz - z, r]) });
    drawPillars(structure, (x, z) => lowWater(ground(x, z)));
    drawPosts(structure, ground);
    drawPlankDecks(structure, ground);
    const dock = lowWater(ground(-2101, 380));
    drawLedge(structure, ground, dock, dock - 0.45);
    const boom = new Soup(THREE);
    drawBoom(boom);
    const river = lowWater(ground(-1935, 440));
    drawSlipway(structure, ground, river, river - 0.45);
    drawOldSlope(structure, bar, ground);
    ctx.addCollider(Float64Array.from(BEAM_RING), 'sunk'); // low: the camera sees over it
    for (const [items, r] of [[KERB_ITEMS, 0.18], [FENCE_ITEMS, 0.03], [POST_ITEMS, POST_RADIUS], ...SLOPE_BARS, [legs.map((p) => ({ ...p, half: [0, 0] })), 0.2]]) ctx.posts.push({ kind: 'fence', items, shade: [], parts: ({ half: [x, z] }) => [[-x, -z, x, z, r]] });
    drawEdges(shore, structure, chains, granitePosts, tubePosts, COPING, (x, z) => (!!deckAt(x, z) && !besideBommen(x, z)) || platforms.at(x, z) !== null || holeAt(x, z) !== null || byShed(x, z) || inCorner(x, z));
    const low = lowWater(ground(EDGE[0], EDGE[1] - 1));
    drawCorner(structure, ground, low, low - 0.45);
    ctx.addCollider(Float64Array.from(EDGE), 'sunk'); // to everyone else it is SHUT, see above
    // terrain-grass.js looks from above where grass may grow, and takes a hole for green: a sheet only it can see, in the blue of water, keeps it off.
    const spots = [];
    for (const hole of [HOLE, STAIR_HOLE]) {
      const corner = (i) => [hole[2 * i], ground(hole[2 * i], hole[2 * i + 1]) + 1, hole[2 * i + 1]];
      for (let i = 2; i < hole.length / 2; i++) spots.push(...corner(0), ...corner(i - 1), ...corner(i));
    }
    spots.push(...noGrass(ground));
    drawShoreDeck({ quad: (...q) => spots.push(...q.slice(0, 9), ...q.slice(0, 3), ...q.slice(6, 12)) }, ground); // nor does it grow through concrete
    const sheet = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 9), side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
    sheet.geometry.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    sheet.name = 'stone-over-holes'; sheet.layers.set(2); sheet.renderOrder = 2.7; sheet.frustumCulled = false; sheet.userData.noTile = true;
    ctx.scene.add(sheet);

    // The loop already renders behind the loading screen; don't make every later feature pay for drawing this.
    const group = new THREE.Group();
    group.name = 'bridges'; group.visible = false;
    ctx.onUpdate(() => { group.visible = true; });
    ctx.scene.add(group);
    const stone = stoneMaterial(ctx);
    for (const [name, soup] of [['bridge-surface', surface], ['bridge-structure', structure], ['bridge-bars', bars], ['bridge-lines', lines], ['quay-chains', chains]]) {
      if (!soup.n) continue;
      const m = new THREE.Mesh(soup.geometry(), soup === bars || soup === chains ? barsMaterial(ctx) : stone);
      m.name = name; m.receiveShadow = true; m.castShadow = soup === structure;
      if (soup !== surface && soup !== structure) m.userData.maxDist = soup === chains ? 120 : 350; // m; a faint veil beyond that
      group.add(m);
    }
    const post = new THREE.BoxGeometry(0.07, 1.05, 0.07).translate(0, 0.52, 0);
    instances(ctx, group, 'bridge-posts', post, C.iron, posts);
    instances(ctx, group, 'bridge-posts-white', post, C.white, whitePosts);
    instances(ctx, group, 'bridge-columns', new THREE.CylinderGeometry(0.5, 0.5, 1, 10).translate(0, 0.5, 0), C.concrete, columns, stone);
    instances(ctx, group, 'bridge-columns-tall', new THREE.CylinderGeometry(0.95, 0.95, 1, 16).translate(0, 0.5, 0), C.pylon, tall, stone);
    instances(ctx, group, 'jetty-piles', new THREE.CylinderGeometry(0.16, 0.16, 1, 8, 1, true).translate(0, 0.5, 0), C.pile, piles, stone);
    instances(ctx, group, 'mooring-piles', new THREE.CylinderGeometry(0.28, 0.28, 1, 12).translate(0, 0.5, 0), C.mooring, moorings, stone);
    instances(ctx, group, 'bridge-balusters', balusterGeometry(THREE), '#8a7265', old.balusters);
    addLamps(ctx, group, old.lamps);
    const cast = railGeometries(THREE, iron.turn);
    instances(ctx, group, 'iron-posts', cast.post, C.iron, iron.posts);
    instances(ctx, group, 'iron-bars', cast.bar, C.iron, iron.bars);
    instances(ctx, group, 'iron-rings', cast.ring, C.iron, iron.rings);
    const middle = kampe.places.find((p) => p.what === 'warrior');
    if (middle) instances(ctx, group, 'kampe-balusters', kampeBaluster(THREE, Math.atan2(middle.n.x, middle.n.z)), '#ffffff', kampe.balusters);
    addKampe(ctx, group, kampe.places);
    addBommen(ctx, group, bommen);
    if (vasa.places.length) {
      const small = vasaGeometries(THREE, vasa.turn);
      for (const k of Object.keys(small)) if (k !== 'rivets' || ctx.quality === 'cinematic') instances(ctx, group, `vasa-${k}`, small[k], k === 'rivets' ? '#717b72' : '#ffffff', vasa[k]);
      instances(ctx, group, 'vasa-tops', stoneTop(THREE), C.post, vasa.tops, stone);
      addVasa(ctx, group, vasa.places);
    }
    if (lit) group.add(nightLines(ctx, lit.lit), redLamps(ctx, lit.red, 'Tower lamps'));
    const rock = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, name: 'shore-rock' }), 'rock', { relief: 1.3 }), rocky = new THREE.Mesh(rocks.geometry(), rock);
    rocky.name = 'shore-rock'; rocky.receiveShadow = true;
    group.add(rocky);
    ctx.sky?.onChange?.((sky) => rock.color.setScalar(sky.rain ? 0.7 : 1)); // as the crags
    const bare = shore.beyond.filter((e) => e.side === 'rock');
    ctx.materials.near('rock', (x, z) => bare.some((e) => Math.abs(e.mx - x) < 130 && Math.abs(e.mz - z) < 130));
    group.add(booms(THREE, boom.geometry(), stone, ground));
    group.add(...boulders(THREE, stones, stone, (COLUMN * 25) / 255));
    instances(ctx, group, 'quay-posts', new THREE.LatheGeometry([[0.17, 0], [0.155, 0.5], [0.15, 0.58], [0.11, 0.64], [0, 0.665]].map(([x, y]) => new THREE.Vector2(x, y)), 10), C.post, granitePosts, stone);
    instances(ctx, group, 'quay-tubes', new THREE.CylinderGeometry(0.03, 0.03, 0.76, 6).translate(0, 0.38, 0), C.iron, tubePosts);
    instances(ctx, group, 'quay-bollards', new THREE.CylinderGeometry(0.2, 0.15, 0.5, 8).translate(0, 0.25, 0), '#2b2d30', bollards);

    const deckOf = new Map(decks.map((d) => [d.s, d]));
    ctx.bridges = {
      quaysFrom,
      owns: (s) => owned.has(s), onGround: (s) => groundRuns(deckOf.get(s)), lowRuns: (s) => groundRuns(deckOf.get(s), 4), deckAt, deckUnder, stairTowers: towers.list, noRailAt: (x, z, y, skip) => noRailAt(coveredAt, x, z, y, skip), heightOn: (s, x, z, within) => (poolStreets.has(s) ? floorAt(x, z, s.br ? Infinity : undefined) ?? undefined : heightOn(s, x, z, within)), trackAt, inWater, poolAt: floorAt, pierAt: (x, z) => platforms.at(x, z),
      /** What the shore next to a place in the moat is: 'bank', 'wall' or nothing; elsewhere also 'stones' or 'wild'. */
      moatSide: (x, z) => { const near = shore.edgesNear(x, z, 8); return near.length ? near.reduce((a, b) => (Math.hypot(a.mx - x, a.mz - z) < Math.hypot(b.mx - x, b.mz - z) ? a : b)).side : undefined; },
      berths: pontoons.berths,
      ownMast: (x, z) => masts.some((p) => Math.hypot(p.x - x, p.z - z) < 1), // drawn with the bridge
      humped: (x, z) => !!deckAt(x, z)?.piece.d.sides || byStep(x, z) || byLowQuay(x, z), // a flat pool of lamplight would cut into this deck and lie on the air beside it: sky-lamps.js
      overWater: decks.filter((d) => d.wet && !d.major && !d.land && d.profile !== PIER && !isBranch(d)).map((d) => d.pts), // also the trams' own, that the map doesn't call bridges; no jetties: the river's waves mirror none
      list: decks.filter((d) => d.s.br || d.land).map((d) => ({ name: d.s.n || null, cls: d.s.c, wet: d.wet, major: !!d.major, land: !!d.land, layer: d.layer, pts: d.pts, rails: d.rails })),
      trams: decks.filter((d) => d.rails && !d.land).map(({ layer, pts, rails }) => ({ layer, pts, rails })), // above water: track-beds.js lays the rails that one sees from near by, and ballast
      railways: decks.filter((d) => d.s.t === 'rail' && d.s.c !== 'tram').map((d) => d.pts), // track-beds.js lays their ballast
    };
    ctx.stats.bridgeBuildMs = Math.round(performance.now() - t0); // without waiting for the data layers
    ctx.stats.bridgeDecks = decks.length;
    ctx.stats.housesOnPiles = platforms.list.length - piers.length; ctx.stats.piers = piers.length; ctx.stats.pontoons = pontoons.list.length;
    ctx.stats.bridgeTriangles = (surface.n + structure.n + bars.n) * 2;
  },
};

/**
 * The stretches of a deck's line without a deck, as lines (x, z, x, z, ...). One canal makes a whole railway a "bridge",
 * kilometres of it on land, with no more points there than the map has: too few to follow the hills without draping.
 * `low`: also where the deck is less than this many metres up, on a bank: nothing fits below.
 */
function groundRuns(deck, low = 0) {
  if (!deck) return [];
  const { pts } = deck;
  const runs = [];
  let run = null;
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i].piece && !(Math.max(pts[i].h, pts[i + 1].h) < low)) { run = null; continue; }
    if (!run) runs.push((run = [pts[i].x, pts[i].z]));
    run.push(pts[i + 1].x, pts[i + 1].z);
  }
  return runs.map((r) => Float64Array.from(r));
}

/** Lamps stand on the ground, so none may poke up through a viaduct: those move out to the side of it, or go if that is under another one. */
function lampsOffDecks(lamps, deckAt) {
  const raised = (x, z) => { const d = deckAt(x, z, Infinity); return d?.piece.d.land && d.piece.a.h > 0.6 ? d.piece : null; };
  let moved = 0, out = 0;
  for (let i = 0; i < (lamps?.length ?? 0); i += 2) {
    let x = lamps[i] / 10, z = -lamps[i + 1] / 10;
    const q = raised(x, z);
    if (q) {
      const { a, d } = q, off = (x - a.x) * a.nx + (z - a.z) * a.nz, side = off < 0 ? -1 : 1, by = side * (d.hw + 1.4) - off;
      x += a.nx * by; z += a.nz * by; moved++;
      if (raised(x, z)) continue;
    }
    lamps[out++] = Math.round(x * 10); lamps[out++] = Math.round(-z * 10);
  }
  if (lamps) lamps.length = out;
  return moved;
}

/**
 * No lamp stands in the water: those mapped just outside a drawn deck move to its edge, those just off a quay move
 * ashore, and the rest (rows left over from demolished bridges) are dropped. Edits the shared data, before
 * furniture and night lights are built from it.
 */
function lampsOutOfWater(lamps, decks, shore, deckAt) {
  const REACH = 9, ASHORE = 8;
  const placed = [];
  let moved = 0, out = 0;
  for (let i = 0; i < (lamps?.length ?? 0); i += 2) {
    const x = lamps[i] / 10, z = -lamps[i + 1] / 10;
    if (!shore.maybeWater(x, z) || !shore.inWater(x, z) || deckAt(x, z)) { lamps[out++] = lamps[i]; lamps[out++] = lamps[i + 1]; continue; }
    let best = REACH, bx = 0, bz = 0;
    for (const d of decks) {
      if (d.rail || x < d.box[0] - 15 || x > d.box[2] + 15 || z < d.box[1] - 15 || z > d.box[3] + 15) continue;
      for (const { piece: q } of d.pts) {
        if (!q) continue;
        const { a, b } = q, dx = b.x - a.x, dz = b.z - a.z;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        const cx = a.x + t * dx, cz = a.z + t * dz, l = Math.hypot(x - cx, z - cz), off = (x - cx) * a.nx + (z - cz) * a.nz;
        const w = (off > 0 ? q.l : q.r) - 0.35; // just inside the railing
        if (l - w < best) { best = l - w; bx = cx + a.nx * Math.sign(off) * w; bz = cz + a.nz * Math.sign(off) * w; }
      }
    }
    if (best === REACH) {
      best = ASHORE * ASHORE;
      for (const e of shore.edgesNear(x, z, ASHORE)) {
        const d2 = distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz);
        if (d2 >= best) continue;
        const dx = e.bx - e.ax, dz = e.bz - e.az, t = Math.max(0, Math.min(1, ((x - e.ax) * dx + (z - e.az) * dz) / (dx * dx + dz * dz || 1)));
        best = d2; bx = e.ax + t * dx + e.nx * 0.9; bz = e.az + t * dz + e.nz * 0.9;
      }
      if (best === ASHORE * ASHORE) continue;
    }
    if (placed.some((q) => Math.hypot(q[0] - bx, q[1] - bz) < 5)) continue; // two rows squeezed onto one edge
    placed.push([bx, bz]);
    lamps[out++] = Math.round(bx * 10); lamps[out++] = Math.round(-bz * 10); moved++;
  }
  if (lamps) lamps.length = out;
  return moved;
}

// ------------------------------------------------------------------ drawing

const C = {
  ...RAIL_COLOURS, asphalt: '#4b4e53', paving: '#a8a194', cycle: CYCLE_PAINT, red: '#6f4540', plaza: '#968b81', setts: '#968b81', steel: '#3a3530', gap: '#0d0d0d', wood: '#7d7568', plank: '#c1ad8e',
  concrete: '#b4b3ac', pier: '#8b8a83', granite: '#928c84', iron: '#39443f', white: '#e4e6e3', green: '#8fa39a', cast: '#cfd0ca', girder: '#5d6a6c', sage: '#717b72', bommen: BOMMEN, residens: RESIDENS, moss: '#5b7353', line: '#d9d9d2', earth: '#566a35',
  redstone: '#8d7467', 'red-pale': '#9a8172', 'red-dark': '#7c6457', 'red-joint': '#40322b', // Kungsportsbron (../bridges/stone.js)
  cream: '#d9d8cc', 'pale-teal': '#8fb9ae', // ../bridges/marieholm-steel.js
  pylon: '#a39b91', truss: '#88bbb6', cable: '#d3e4ea', hull: '#efe9da', // the two great bridges (../bridges/great.js)
  post: '#a29a90', pile: '#6f675b', mooring: '#8f978e', dressed: '#c9bfb2', slab: '#8f948a', slip: '#84827e', worn: '#8d8a84', 'old-rust': '#7a4f3f', shade: '#1b231e', pane: '#3d484f', chain: '#26282a', alu: '#a3a5a3', buoy: '#d06e4c', faded: '#d8a48c', rubble: '#6b6258', riprap: '#736e66', shingle: '#7a7772', gravel: '#857e75', turf: '#6d7f43', gneiss: '#888680', 'damp-gneiss': '#74736c', 'wet-gneiss': '#55564d', sand: '#c0b193', 'pipe-blue': '#6d9bb8', 'pale-green': '#9cc79d', rusty: '#9d8068', fresh: '#d3d0c7', 'lift-glass': '#64808b', // along the water (../bridges/edges.js)
};

// Colours with a pattern; the number travels to stone() in the fourth byte of the vertex colour.
const ROAD = 1, PATH = 2, GRANITE = 3, CONCRETE = 4, WOOD = 5, COLUMN = 6, PAINT = 7, STEEL = 8, EARTH = 9, TOWER = 10;
const MADE_OF = { redstone: GRANITE, 'red-pale': GRANITE, 'red-dark': GRANITE, 'red-joint': GRANITE, asphalt: ROAD, cycle: ROAD, red: ROAD, gap: ROAD, paving: PATH, plaza: PATH, setts: PATH, granite: GRANITE, concrete: CONCRETE, fresh: TOWER, pier: CONCRETE, wood: WOOD, plank: WOOD, cast: COLUMN, iron: PAINT, white: PAINT, green: PAINT, girder: PAINT, sage: PAINT, bommen: PAINT, residens: PAINT, moss: PAINT, steel: STEEL, rail: STEEL, earth: EARTH, turf: EARTH, sand: EARTH, gravel: EARTH, gneiss: COLUMN, 'damp-gneiss': COLUMN, 'wet-gneiss': COLUMN, 'pipe-blue': PAINT, 'pale-green': PAINT, rusty: PAINT, pylon: TOWER, truss: PAINT, cream: PAINT, 'pale-teal': PAINT, cable: PAINT, hull: PAINT, post: COLUMN, dressed: GRANITE, rubble: GRANITE, riprap: GRANITE, shingle: GRANITE, slab: CONCRETE, slip: CONCRETE, worn: CONCRETE, 'old-rust': PAINT, chain: PAINT, alu: PAINT };

// Photographed walls, coping stones, concrete, what the streets are paved with, and the banks (core/materials.js); "sort" in the shader is the place in this list.
const PHOTOS = ['granite-blocks', 'granite-slabs', 'concrete', 'asphalt-worn', 'asphalt-new', 'setts', 'lawn', 'soil', 'rubble'];

// Share of a pixel (w wide, at x) covered by stripes of width b, one every p. Exact, so nothing flickers far away.
const STRIPES = `float stripes(float x, float p, float b, float w) {
  w = max(w, 0.001);
  vec2 e = vec2(x - 0.5 * w, x + 0.5 * w), f = floor(e / p) * b + min(mod(e, p), vec2(b));
  return clamp((f.y - f.x) / w, 0.0, 1.0);
}`;
const IN_WORLD = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 way;\nvarying vec3 vAt, vUp, vWay;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 at = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        at = instanceMatrix * at;
      #endif
      vAt = (modelMatrix * at).xyz; vUp = normal; vWay = way;
      #ifdef USE_INSTANCING
        if (way.y < -0.5) vWay.z = dot(instanceMatrix[3].xz, vec2(0.37, 0.73)); // a pillar, see instances(): a number of its own
      #endif`)
    // Shadows are looked up a little off the surface, along its normal. Half of these two-sided faces have theirs pointing
    // inwards, where the offset would draw fine stripes on sunlit walls: turn it to the side that is seen.
    .replace('#include <shadowmap_vertex>', 'if (dot(transformedNormal, mvPosition.xyz) > 0.0) transformedNormal = -transformedNormal;\n#include <shadowmap_vertex>');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt, vUp, vWay;\n${STRIPES}`);
};

/** Granite blocks, cast concrete, planks, and the same asphalt and paving as the streets (street-surfaces.js). */
export function stoneMaterial(ctx, dry = false) { // dry: tall walls below the ground, away from the water (tunnel-mouths.js)
  const { THREE } = ctx;
  const real = ctx.quality === 'cinematic';
  const mat = new THREE[real ? 'MeshStandardMaterial' : 'MeshLambertMaterial']({ vertexColors: true, side: THREE.DoubleSide, name: 'bridge-stone' });
  const horizon = ctx.sky?.uniforms?.horizon ?? { value: new THREE.Vector3(0.7, 0.8, 0.9) };
  // The streets' textures (street-surfaces.js) are made after the bridges, and shaders are compiled feature by feature: hand them over later.
  // pattern = grit, -, setts, -; blotches = four soft random patterns.
  const flat = (...v) => { const t = new THREE.DataTexture(new Uint8Array(v), 1, 1); t.needsUpdate = true; return { value: t }; };
  const pattern = flat(128, 0, 160, 0), blotches = flat(128, 128, 128, 128);
  const photo = ctx.materials.use(PHOTOS);
  let waiting = true;
  ctx.onUpdate(() => {
    if (!waiting) return;
    waiting = false;
    const maps = ctx.scene.getObjectByName('roads')?.material.userData.maps;
    if (maps) { pattern.value = maps[0]; blotches.value = maps[2]; }
  });
  mat.onBeforeCompile = (sh) => {
    IN_WORLD(sh);
    sh.uniforms.pattern = pattern; sh.uniforms.blotches = blotches; sh.uniforms.horizon = horizon;
    Object.assign(sh.uniforms, photo.uniforms);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D pattern, blotches;
      uniform vec3 horizon;
      #define SETTS(red) (red > 0.44 || red < 0.35) // setts, not paving
      ${photo.glsl}
      float dice(vec2 p) { p = fract(p * vec2(0.1234, 0.3457)); p += dot(p, p + 34.345); return fract(p.x * p.y); }`)
      .replace('void main() {', `${WORN}\nvoid main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float rough = 0.9, metal = 0.0, upward = 0.0;
      bool beneath = false;
      Photo hewn = PHOTO_NONE;
      vec3 hewnRight = vec3(0.0), hewnUp = vec3(0.0);
      vec2 laidX = vec2(0.0), laidY = vec2(0.0);
      {
        int kind = int(vColor.a * 10.2 + 0.5);
        diffuseColor.a = 1.0;
        vec3 n = normalize(vUp);
        bool level = abs(n.y) > (kind == ${EARTH} ? 0.6 : 0.9); // a bank is seen from above
        beneath = level && gl_FrontFacing != (n.y > 0.0); // a strip's normal points up, also where it is seen from below
        if (beneath && (kind == ${ROAD} || kind == ${PATH}) && vColor.r > 0.02) { kind = ${CONCRETE}; diffuseColor.rgb = vec3(${new THREE.Color(C.concrete).toArray().map((v) => v.toFixed(3))}); } // the slab that carries it; 'gap' stays dark
        vec2 along = level ? n.xz : vec2(-n.z, n.x);
        along = dot(along, along) > 0.001 ? normalize(along) : vec2(1.0, 0.0);
        float u = kind == ${COLUMN} ? 0.0 : dot(vAt.xz, along), v = level ? dot(vAt.xz, vec2(-along.y, along.x)) : vAt.y;
        float wu = fwidth(u), wv = fwidth(v);
        vec2 spot = level ? vAt.xz : vec2(kind == ${COLUMN} ? vAt.x + vAt.z : u, v);
        bool deck = kind == ${ROAD} || kind == ${PATH};
        vec3 detail = vec3(0.5, 0.0, 0.65); // the mean of the drawn grain, which makes way for the photo on a deck
        if (!deck || photoOn < 1.0) detail = mix(texture2D(pattern, spot * 0.4167).rgb, detail, deck ? photoOn : 0.0);
        // The photographed stone: metres on this face, and how they change per pixel.
        vec3 ax = dFdx(vAt), ay = dFdy(vAt);
        bool pillar = kind == ${COLUMN} && vWay.y < -0.5; // see instances()
        vec2 right = kind == ${COLUMN} && !pillar ? vec2(1.0) : along, up = vec2(-along.y, along.x);
        vec2 face = vec2(dot(vAt.xz, right), v), fx = vec2(dot(ax.xz, right), level ? dot(ax.xz, up) : ax.y), fy = vec2(dot(ay.xz, right), level ? dot(ay.xz, up) : ay.y);
        if (pillar && !level) face.x = atan(n.z, n.x) * vWay.x + vWay.z; // round it, and no two in a row alike
        int sort = -1;
        float tone = textureLod(blotches, spot * 0.0031, 0.0).x, damp = textureLod(blotches, vec2(spot.x * 0.016, 0.3), 0.0).y;
        // Rain has left its runs on about a tenth of the concrete and paint, in places some 80 m long, and with this offset hardly any
        // in the inner city; the rest is well kept (owner, 30 December).
        float stained = smoothstep(0.76, 0.84, textureLod(blotches, vAt.xz * 0.0004 + vec2(0.16, 0.08), 0.0).w);
        if (kind == ${ROAD}) { // as asphalt() in street-surfaces.js
          float far = textureLod(blotches, spot * 0.0016, 0.0).x;
          vec4 close = textureLod(blotches, spot * 0.0081, 0.0);
          vec2 one = spot * 0.4167, two = mat2(0.8, 0.6, -0.6, 0.8) * spot * 0.25 + 0.2 * close.zw;
          float mottle = mix(1.0, 0.9 + 0.2 * texture2D(blotches, two * 0.7).y, 1.0 - smoothstep(0.03, 0.12, fwidth(one.x) + fwidth(one.y)));
          diffuseColor.rgb *= ${ASPHALT_TINT} * (0.45 + 1.1 * detail.r) * ${asphaltAge('far', 'close.x')} * mottle * (abs(vWay.z) > 1.5 ? worn(tone) : 1.0);
          diffuseColor.rgb += vec3(0.2, 0.185, 0.165) * smoothstep(0.66, 0.78, detail.r) * (0.3 + 0.7 * far); // pale stones
        }
        else if (kind == ${PATH}) diffuseColor.rgb *= (SETTS(vColor.r) ? 0.45 + 0.75 * detail.b : 0.7 + 0.6 * detail.r) * (0.8 + 0.4 * tone);
        else if (kind == ${GRANITE}) {
          // Courses of blocks, each row shifted; on top, one row of long slabs. The palest is cut smooth, in long stones without courses (vasa.js, kampe.js). The red is built stone by stone (stone.js).
          bool red = vColor.r > 1.7 * vColor.b, dressed = !red && vColor.r > 0.5, fitted = !red && vColor.r < 0.2, plain = level || dressed || red;
          if (dressed) diffuseColor.rgb *= 0.62;
          float row = plain ? 0.0 : floor(v / 0.44), size = plain ? 1.7 : 1.25;
          float x = u + row * 0.47 + 0.3 * dice(vec2(row, 7.0));
          float joint = fitted || red ? 0.0 : max(stripes(x, size, dressed ? 0.008 : 0.018, wu), plain ? 0.0 : stripes(v, 0.44, 0.016, wv));
          float drawn = plain ? 1.0 : 1.0 - photoOn; // the photo of a wall has its own blocks and joints
          float own = red ? vColor.g : dice(vec2(floor(x / size), row));
          if (!fitted) diffuseColor.rgb *= mix(1.0, 0.8 + 0.42 * own, drawn) * mix(0.72 + 0.56 * detail.r, 1.0, photoOn) * (0.85 + 0.3 * tone);
          diffuseColor.rgb *= 1.0 - 0.6 * joint * drawn;
          if (fitted) {
            // Boulders fitted by hand (bridges/moat.js), on a wall or up a slope: until their photo is there, only patches. Moss in the slope.
            sort = 8;
            float up = level ? 1.0 : 1.0 / sqrt(max(1.0 - n.y * n.y, 0.04));
            face.y *= up; fx.y *= up; fy.y *= up;
            vec4 grown = textureLod(blotches, vec2(u * 0.09, face.y * 0.13), 0.0);
            diffuseColor.rgb *= (0.7 + 0.6 * grown.x) * (0.85 + 0.3 * tone);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.085, 0.03), 0.55 * smoothstep(0.5, 0.75, grown.y) * (n.y * n.y > 0.1 ? 1.0 : 0.45));
          } else if (plain) {
            // A long slab has no joints of its own: stay within the one slab of the photo, 0.6 by 0.9 m, that lies lengthwise here.
            sort = 1;
            face = 0.03 + mod(vec2(v, u) + own * 7.0, vec2(0.54, 0.84)); fx = fx.yx; fy = fy.yx;
            hewnUp.xz = along;
            if (level) hewnRight.xz = up; else hewnRight.y = 1.0;
          } else {
            sort = 0;
            ${dry ? '' : `// Quay walls (docs/reference/water-and-quays.md): brown stone, no two courses alike, with lime that ran out of the joints.
            // What stands above the ground, a parapet, stays pale.
            float under = 1.0 - smoothstep(0.2, 0.45, vAt.y);
            float batch = smoothstep(0.3, 0.7, textureLod(blotches, vec2(u * 0.021 + row * 0.37, row * 0.173), 0.0).w);
            diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.58, 0.525, 0.47), vec3(0.87, 0.81, 0.75), batch), under);
            float lime = smoothstep(0.6, 0.78, textureLod(blotches, vec2(u * 0.11, v * 0.012), 0.0).z * 0.7 + textureLod(blotches, vec2(u * 0.013, 0.7), 0.0).x * 0.3);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.39, 0.34), 0.45 * lime * under * (0.5 + detail.r));`}
          }
          rough = (plain ? 0.5 : 0.7) + 0.3 * detail.r + 0.2 * joint; // on top, polished by feet and ropes
        } else if (kind == ${WOOD}) {
          float x = level ? u : v;
          diffuseColor.rgb *= (0.75 + 0.45 * dice(vec2(floor(x / 0.16), 3.0))) * (0.85 + 0.3 * detail.r) * (1.0 - 0.7 * stripes(x, 0.16, 0.012, level ? wu : wv));
          rough = 0.75;
        } else if (kind == ${PAINT}) {
          // Welded plates, chalky where the weather gets at them, with dirt running down from the seams.
          float seam = stripes(level ? u : v, 3.0, 0.02, level ? wu : wv);
          float run = level ? 0.0 : stained * smoothstep(0.5, 0.85, textureLod(blotches, vec2(spot.x * 0.029, v * 0.002), 0.0).z);
          diffuseColor.rgb *= (0.86 + 0.28 * tone) * (1.0 - 0.3 * seam) * mix(vec3(1.0), vec3(0.8, 0.74, 0.66), run);
          rough = 0.3 + 0.35 * tone + 0.2 * run;
        } else if (kind == ${EARTH}) {
          // A natural bank: grass at the top, bare wet soil where the water comes, with a ragged edge between them.
          float soft = texture2D(blotches, vAt.xz * 0.043).x + 0.5 * texture2D(blotches, vAt.xz * 0.17).y, grit = texture2D(pattern, vAt.xz * 0.9).r;
          float bare = smoothstep(0.42, 0.58, vWay.x + 0.45 * (soft - 0.75) + 0.5 * (grit - 0.5));
          diffuseColor.rgb = mix(diffuseColor.rgb * (0.8 + 0.4 * soft), vec3(0.115, 0.092, 0.064), bare) * mix(0.6 + 0.8 * grit, 1.0, 0.6 * photoOn);
          diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.62, 0.8, vWay.x);
          sort = bare > 0.5 ? 7 : 6;
          if (vColor.r > 0.35) { diffuseColor.rgb = vColor.rgb * (0.7 + 0.25 * soft + 0.2 * grit) * (1.0 - 0.45 * smoothstep(0.3, 0.6, vWay.x)); sort = -1; } // a beach, darker where it is wet
          if (level) upward = 0.65; // the brink is rounded: no hard line where the lawn begins to fall
          rough = mix(0.95, 0.75, smoothstep(0.6, 0.8, vWay.x));
        } else if (kind == ${STEEL}) {
          rough = 0.62; metal = 0.6; // worn by the wheels, with dirt in the groove
        } else if (kind >= ${CONCRETE}) {
          // Joints of the formwork, and dark runs below the edges where rain comes down.
          float joint = kind == ${COLUMN} ? stripes(v, 1.5, 0.015, wv) : kind == ${TOWER} ? stripes(v, 3.0, 0.05, wv) : stripes(u, 4.0, 0.02, wu);
          float run = 0.0;
          if (vWay.y > 0.5 && !level) {
            // A wall whose upper edge is known (Soup.below): a ragged dark hem under the coping, and thin runs that start there and fade on their way down.
            float down = vWay.x, n = floor(u / 0.45), lot = dice(vec2(n, 61.0)), size = fract(lot * 57.0), panel = dice(vec2(floor(u / 4.0), 73.0));
            float hem = textureLod(blotches, vec2(u * 0.23, 0.6), 0.0).z;
            float off = abs(u - (n + 0.25 + 0.5 * fract(lot * 13.0)) * 0.45 - 0.01 * sin(down * 5.0 + lot * 20.0));
            float thin = step(lot, 0.3 + 0.6 * panel) * (1.0 - smoothstep(0.01, 0.03 + 0.08 * size + wu, off)) * (1.0 - smoothstep(0.1, 0.3, wu));
            run = max(0.7 * (1.0 - smoothstep(0.0, 0.12 + 1.1 * hem * hem, down)), thin * (0.75 + 0.45 * fract(lot * 31.0)) * (1.0 - smoothstep(0.0, 0.7 + 3.6 * size * size, down)));
            diffuseColor.rgb *= 0.92 + 0.14 * fract(panel * 17.0); // cast 4 m at a time
          } else if (!level) {
            // Broad damp patches with narrow streaks in them; below a deck, stains spread from the joints.
            vec2 narrow = vec2(0.16, ${dry ? '0.03' : '0.004'});
            float broad = textureLod(blotches, vec2(spot.x * 0.006, v * 0.0025), 0.0).y, fine = textureGrad(blotches, spot * narrow, fx * narrow, fy * narrow).z;
            run = smoothstep(0.38, 0.66, broad * 0.55 + fine * 0.45)${dry ? ' * 0.45' : ''};
          }
          float seep = level ? smoothstep(0.35, 0.95, texture2D(blotches, spot * 0.014).w * 0.6 + texture2D(blotches, spot * 0.05).x * 0.4) * (0.6 + 0.4 * cos(u * 1.5708)) : 0.0;
          if (kind == ${TOWER}) { // cast 3 m at a time, no two batches quite alike, with pale patches where it was mended
            run *= 0.3;
            diffuseColor.rgb *= (0.94 + 0.12 * dice(vec2(floor(v / 3.0), 5.0))) * (1.0 - 0.35 * joint * photoOn);
            diffuseColor.rgb *= 1.0 + 0.09 * smoothstep(0.66, 0.76, texture2D(blotches, spot * vec2(0.09, 0.05)).x);
          }
          sort = 2;
          diffuseColor.rgb *= (0.74 + 0.5 * tone) * mix((0.88 + 0.24 * detail.r) * (1.0 - 0.5 * joint), 1.0, photoOn);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.58, 0.55, 0.5), max(run * 0.75, seep * 0.7) * stained);
        }
        if (deck) {
          // Laid out as in the streets, so that the surface runs on over the bridge; setts follow the way.
          bool setts = kind == ${PATH} && SETTS(vColor.r);
          vec2 laid = setts && vWay.z != 0.0 ? vWay.yx : spot;
          laidX = dFdx(laid); laidY = dFdy(laid);
          if (photoOn > 0.0) {
            if (kind == ${ROAD}) hewn = photoPick(4, laid, laidX, laidY);
            else hewn = photoFixed(setts ? 5 : 4, laid, laidX, laidY); // narrow: the repeat hardly shows, and it costs half
            diffuseColor.rgb *= mix(vec3(1.0), hewn.tint, photoOn);
          }
        }
        if (sort >= 0 && photoOn > 0.0 && max(wu, wv) < 0.5) {
          hewn = photoPick(sort, face, fx, fy);
          if (sort == 8) { float there = photoReady(8); hewn = Photo(mix(vec3(1.0), hewn.tint, there), hewn.tilt * there * 1.4, mix(1.0, hewn.occlusion, there), hewn.roughness); }
          if (hewnRight == vec3(0.0)) { hewnRight.xz = right; if (level) hewnUp.xz = up; else hewnUp.y = 1.0; }
          diffuseColor.rgb *= mix(vec3(1.0), hewn.tint, photoOn);
          rough *= mix(1.0, hewn.roughness * 1.18, photoOn);
        }
        // Weed and wet stone at the waterline, which is DROP below the ground of the harbour.
        if (kind >= ${GRANITE} && (kind < ${PAINT} || kind == ${TOWER}) && !level && ${!dry} && vAt.y < ${(1.1 - DROP).toFixed(2)}) {
          float above = vAt.y + ${DROP.toFixed(2)};
          // Its upper edge is ragged: the stone drinks here more, there less.
          float rag = damp + 0.6 * (textureLod(blotches, vec2(spot.x * 0.09, v * 0.05), 0.0).x - 0.5) + 0.25 * (detail.r - 0.5);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.5, 0.49, 0.45), 1.0 - smoothstep(0.4 + 0.35 * rag, 0.62 + 0.45 * rag, above));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.042, 0.017), 0.85 * (1.0 - smoothstep(0.1 + 0.15 * rag, 0.24 + 0.4 * rag, above)));
          rough = mix(rough, ${real ? 'sort == 8 ? 0.5 : 0.16' : '0.52'}, 1.0 - smoothstep(0.3, 0.5 + 0.4 * damp, above)); // still wet from the last wave; Standard's sketch of a gloss turns white at a slant
        }
      }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(mix(normal, mat3(viewMatrix) * vec3(0.0, 1.0, 0.0), upward));
        if (hewnRight != vec3(0.0)) normal = photoBend(normal, mat3(viewMatrix) * hewnRight, mat3(viewMatrix) * hewnUp, hewn.tilt * photoOn);
        else if (dot(hewn.tilt, hewn.tilt) > 1e-4) normal = photoBend(normal, -vViewPosition, laidX, laidY, hewn.tilt * photoOn);`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= mix(1.0, hewn.occlusion, photoOn);
        #ifndef G_LIT // src/webgpu follows the light itself
        #if NUM_HEMI_LIGHTS > 0 // none with ?only= and no sky
          // Under a deck lies grey asphalt: the light it throws up is not as brown as that of the ground elsewhere (sky-model.js).
          if (beneath) { vec3 brown = hemisphereLights[0].groundColor; reflectedLight.indirectDiffuse *= mix(vec3(1.0), dot(brown, vec3(0.21, 0.72, 0.07)) / max(brown, vec3(0.001)), 0.75); }
        #endif
        #endif`);
    sh.fragmentShader = real ? sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rough, 0.1, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.55, 0.53), metal);')
      // Standard: a sketch of the same, the low sky caught at a slant by paint, rails and wet stone.
      : sh.fragmentShader.replace('#include <opaque_fragment>', `if (rough < 0.7) {
          float slant = 1.0 - abs(dot(normalize(vViewPosition), normal));
          outgoingLight += horizon * horizon * (0.7 - rough) * (0.05 + 0.75 * slant * slant * slant * slant);
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (dry ? 'dry-stone' : 'bridge-stone');
  return mat;
}

// What years of traffic leave on a deck, like street-wear.js on the streets: how much darker or lighter it makes the asphalt.
// vWay: metres along the deck, metres from its middle, half its width (negative where another deck joins on).
const WORN = /* glsl */`float worn(float tone) {
  float s = vWay.x, x = vWay.y, hw = abs(vWay.z), f = 1.0;
  bool two = hw > 2.9;
  float lane = two ? abs(x) - hw * 0.5 : x, off = abs(lane) / min(2.5, hw * 0.86);
  f += 0.05 * (1.0 - smoothstep(0.03, 0.12, abs(off - 0.3))) - 0.04 * (1.0 - smoothstep(0.0, 0.13, off)) * (0.6 + 0.8 * tone); // soft wheel tracks
  return f;
}`;

/** Upright bars between the rails, drawn on one quad per section. */
function barsMaterial(ctx) {
  const { THREE } = ctx;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, name: 'bridge-bars' });
  mat.onBeforeCompile = (sh) => {
    IN_WORLD(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{
        float u = dot(vAt.xz, normalize(vec2(-vUp.z, vUp.x)));
        // Round bars look equally thick from every side, so at a slant they close up.
        float slant = max(abs(dot(normalize(vViewPosition), normalize(vNormal))), 0.05);
        diffuseColor.a = stripes(u, 0.12, min(0.12, 0.018 / slant), fwidth(u));
        if (vWay.z > 0.5) { // a chain: links seen from the side and from the edge by turns; the other ribbon has them the other way round
          float c = abs(fract(vWay.x / 0.22 + 0.5 * step(1.5, vWay.z)) * 2.0 - 1.0), t = abs(vWay.y), r = length(vec2(c / 0.72, t));
          float link = max(smoothstep(0.5, 0.6, r) * (1.0 - smoothstep(0.92, 1.0, r)), step(0.45, c) * (1.0 - smoothstep(0.22, 0.32, t)));
          diffuseColor.a = mix(link, 0.45, smoothstep(0.02, 0.07, fwidth(vWay.x)));
        }
      }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'bridge-bars';
  return mat;
}

/** Flat-shaded quads in compact, growing buffers: float positions, byte normals and colours, shared corners. */
export class Soup {
  constructor(THREE) {
    this.THREE = THREE; this.n = 0; this.rgb = {}; this.kind = {};
    this.pos = new Float32Array(12 * 4096); this.nor = new Int8Array(16 * 4096); this.col = new Uint8Array(16 * 4096);
    for (const k in C) { const c = new THREE.Color(C[k]); this.rgb[k] = [c.r, c.g, c.b].map((v) => Math.round(v * 255)); this.kind[k] = (MADE_OF[k] ?? 0) * 25; }
  }
  quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, colour) {
    let i = this.n * 12, j = this.n * 16;
    if (i === this.pos.length) for (const k of ['pos', 'nor', 'col']) { const o = this[k]; (this[k] = new o.constructor(o.length * 2)).set(o); }
    const p = this.pos;
    p[i++] = ax; p[i++] = ay; p[i++] = az; p[i++] = bx; p[i++] = by; p[i++] = bz;
    p[i++] = cx; p[i++] = cy; p[i++] = cz; p[i++] = dx; p[i++] = dy; p[i] = dz;
    // Normal from the diagonals.
    const ux = cx - ax, uy = cy - ay, uz = cz - az, vx = dx - bx, vy = dy - by, vz = dz - bz;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const s = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1), [r, g, b] = this.rgb[colour], kind = this.kind[colour];
    nx *= s; ny *= s; nz *= s;
    if (kind >= GRANITE * 25 && kind < PAINT * 25 && Math.abs(ny) > 115) { // level faces lean 5 degrees along a-b, which tells the shader where joints go
      const ex = bx - ax, ez = bz - az, k = 12 / (Math.hypot(ex, ez) || 1);
      nx = ex * k; nz = ez * k;
    }
    for (let k = 0; k < 4; k++, j += 4) {
      this.nor[j] = nx; this.nor[j + 1] = ny; this.nor[j + 2] = nz;
      this.col[j] = r; this.col[j + 1] = g; this.col[j + 2] = b; this.col[j + 3] = kind;
    }
    this.n++;
  }
  /** Turns the pattern of the last quad, a level one: joints lie across (dx, dz) instead of across its first edge. */
  across(dx, dz) {
    const k = 12 / Math.hypot(dx, dz);
    for (let j = (this.n - 1) * 16; j < this.n * 16; j += 4) { this.nor[j] = dx * k; this.nor[j + 2] = dz * k; }
  }
  /** Tells the shader how far down the bank the first two and the last two corners of the last quad lie. */
  slope(low, high) {
    const i = (this.n - 1) * 12, w = this.along ??= new Float32Array(this.pos.length);
    if (i + 12 > w.length) (this.along = new Float32Array(this.pos.length)).set(w);
    this.along.set([low, 0, 0, low, 0, 0, high, 0, 0, high, 0, 0], i);
  }
  /** Tells the shader how high the last quad is, an upright one from its lower to its upper edge: dirt runs down from there. */
  below(ha, hb) {
    const i = (this.n - 1) * 12, w = this.along ??= new Float32Array(this.pos.length);
    if (i + 12 > w.length) (this.along = new Float32Array(this.pos.length)).set(w);
    this.along.set([ha, 1, 0, hb, 1, 0, 0, 1, 0, 0, 1, 0], i);
  }
  /** Tells the shader that the last quad is a stretch of chain, from s to e metres along it. */
  links(s, e, turned) {
    const i = (this.n - 1) * 12, w = this.along ??= new Float32Array(this.pos.length), k = 1 + turned;
    if (i + 12 > w.length) (this.along = new Float32Array(this.pos.length)).set(w);
    this.along.set([s, -1, k, e, -1, k, e, 1, k, s, 1, k], i);
  }
  /** Tells the shader where on its deck the last quad lies, which must be a strip from l to r: see WORN. */
  way(a, b, l, r, hw) {
    const i = (this.n - 1) * 12, w = this.along ??= new Float32Array(this.pos.length);
    if (i + 12 > w.length) (this.along = new Float32Array(this.pos.length)).set(w);
    this.along.set([a.s, l, hw, b.s, l, hw, b.s, r, hw, a.s, r, hw], i);
  }
  /** Upward-facing strip piece between deck samples a and b, from lateral offset l (left) to r. */
  strip(a, b, l, r, y, colour) {
    const s = a.tilt || 0, t = b.tilt || 0; // leaning to the side: bridges/tilt.js
    if (s !== t && Math.abs((s - t) * (l - r)) > 0.051) { for (const [p, e] of untwisted(a, b, l - r)) this.strip(p, e, l, r, y, colour); return; }
    this.quad(a.x + a.nx * l, a.y + y + l * s, a.z + a.nz * l, b.x + b.nx * l, b.y + y + l * t, b.z + b.nz * l,
      b.x + b.nx * r, b.y + y + r * t, b.z + b.nz * r, a.x + a.nx * r, a.y + y + r * s, a.z + a.nz * r, colour);
  }
  /** The same from l0 to r0 at a and from l1 to r1 at b. */
  slant(a, b, l0, r0, l1, r1, y, colour) {
    const s = a.tilt || 0, t = b.tilt || 0;
    this.quad(a.x + a.nx * l0, a.y + y + l0 * s, a.z + a.nz * l0, b.x + b.nx * l1, b.y + y + l1 * t, b.z + b.nz * l1,
      b.x + b.nx * r1, b.y + y + r1 * t, b.z + b.nz * r1, a.x + a.nx * r0, a.y + y + r0 * s, a.z + a.nz * r0, colour);
  }
  /** Upright from o0 at a to o1 at b, y0 to y1 above the deck. */
  slantWall(a, b, o0, o1, y0, y1, colour) {
    const p = a.y + o0 * (a.tilt || 0), q = b.y + o1 * (b.tilt || 0), ax = a.x + a.nx * o0, az = a.z + a.nz * o0, bx = b.x + b.nx * o1, bz = b.z + b.nz * o1;
    this.quad(ax, p + y0, az, bx, q + y0, bz, bx, q + y1, bz, ax, p + y1, az, colour);
  }
  /** Vertical strip at lateral offset o, y0..y1 relative to the deck. */
  wall(a, b, o, y0, y1, colour) {
    const ax = a.x + a.nx * o, az = a.z + a.nz * o, bx = b.x + b.nx * o, bz = b.z + b.nz * o;
    const p = a.y + o * (a.tilt || 0), q = b.y + o * (b.tilt || 0);
    this.quad(ax, p + y0, az, bx, q + y0, bz, bx, q + y1, bz, ax, p + y1, az, colour);
    if (colour === 'concrete') this.below(y1 - y0, y1 - y0);
  }
  /** Tapered box beam from p to q ([x,y,z]) with half-thickness w0 / w1. */
  beam(p, q, w0, w1, colour) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1;
    const vert = Math.abs(d[1]) / l > 0.95;
    let u = vert ? [1, 0, 0] : [-d[2], 0, d[0]];
    const ul = Math.hypot(...u); u = u.map((v) => v / ul);
    const v = [(d[1] * u[2] - d[2] * u[1]) / l, (d[2] * u[0] - d[0] * u[2]) / l, (d[0] * u[1] - d[1] * u[0]) / l];
    const c = (o, w, i) => { const [s, t] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][i % 4]; return [0, 1, 2].map((k) => o[k] + (u[k] * s + v[k] * t) * w); };
    for (let i = 0; i < 4; i++) this.quad(...c(p, w0, i), ...c(p, w0, i + 1), ...c(q, w1, i + 1), ...c(q, w1, i), colour);
    this.quad(...c(q, w1, 0), ...c(q, w1, 1), ...c(q, w1, 2), ...c(q, w1, 3), colour);
  }
  geometry() {
    const { THREE, n } = this, g = new THREE.BufferGeometry(), index = new Uint32Array(n * 6);
    for (let q = 0, i = 0, v = 0; q < n; q++, v += 4) {
      index[i++] = v; index[i++] = v + 1; index[i++] = v + 2; index[i++] = v; index[i++] = v + 2; index[i++] = v + 3;
    }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.subarray(0, n * 12), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.subarray(0, n * 16), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.subarray(0, n * 16), 4, true));
    if (this.along) {
      const way = new Float32Array(n * 12); // quads after the last call have none
      way.set(this.along.subarray(0, n * 12));
      g.setAttribute('way', new THREE.BufferAttribute(way, 3));
    }
    g.setIndex(new THREE.BufferAttribute(index, 1));
    return g;
  }
}

/** Railing across the end of a footbridge that stops high up, at a corner or at the head of stairs. Tracks go on, beyond the edge of the map too (beyond-rails.js). */
function closeEnds(d, structure, bars, deckAt, coveredAt) {
  for (const [p, q] of [[d.pts[0], d.pts[1]], [d.pts[d.pts.length - 1], d.pts[d.pts.length - 2]]]) {
    if (p.h < 0.6 || atDoor(p.x, p.z)) continue;
    const l = Math.hypot(p.x - q.x, p.z - q.z) || 1, ux = (p.x - q.x) / l, uz = (p.z - q.z) / l, w = d.hw + 0.4;
    const x = p.x + ux * w, z = p.z + uz * w;
    if (deckAt(x, z, p.y + 1, d) || deckAt(x - ux * w * 0.6, z - uz * w * 0.6, p.y + 1, d) || noRailAt(coveredAt, p.x, p.z, p.y, d)) continue;
    const c = [p.x + uz * w, p.z - ux * w, p.x - uz * w, p.z + ux * w], at = (y0, y1, o, k) => o.quad(c[0], p.y + y0, c[1], c[2], p.y + y0, c[3], c[2], p.y + y1, c[3], c[0], p.y + y1, c[1], k);
    at(0.24, 1, bars, 'iron'); at(0.19, 0.24, structure, 'iron'); at(1, 1.05, structure, 'iron'); at(-0.45, 0.12, structure, 'concrete');
  }
}

/** Asphalt or paving in the triangle that stays open on the outer side of a bend between two decks; where nothing goes on beyond it, its edge and the railing as well (openBends in wedges.js). */
function drawBend({ tip, a, b, colour, open }, surface, structure, bars) {
  const at = ([x, y, z], up) => [x, y + up, z], across = (y0, y1, o, k) => o.quad(...at(a, y0), ...at(b, y0), ...at(b, y1), ...at(a, y1), k);
  surface.quad(...at(tip, -0.03), ...at(b, -0.03), ...at(a, -0.03), ...at(tip, -0.03), colour);
  if (!open) return;
  across(-0.45, 0.12, structure, 'concrete'); across(0.24, 1, bars, 'iron');
  across(0.19, 0.24, structure, 'iron'); across(1, 1.05, structure, 'iron');
}

/** How far below the deck a solid part of it reaches there, o m from its middle, m: into the ground below that edge too, which on the side of a bank lies lower than below the middle. */
const footBelow = (p, o, ground) => Math.max(p.h, p.y + o * (p.tilt || 0) - ground(p.x + p.nx * o, p.z + p.nz * o)) + 0.6;

/** Wall across a deck on land, down to the ground, where a solid part of it ends (endWalls in passages.js). */
function endWall(structure, p, l, r, thick, body, ground) {
  const y = p.y - thick, foot = p.y - Math.max(footBelow(p, l, ground), footBelow(p, -r, ground));
  if (y > foot) structure.quad(p.x + p.nx * l, foot, p.z + p.nz * l, p.x - p.nx * r, foot, p.z - p.nz * r, p.x - p.nx * r, y, p.z - p.nz * r, p.x + p.nx * l, y, p.z + p.nz * l, body);
}

/** Is there really roadway? The rim of a ramp, and its round end, also touch the edges of the ramp that goes on from it. */
const covers = (n) => Math.sqrt(n.off) < n.piece.d.hw + (n.cap ? -0.2 : 0.1);

/** True where the edge of a deck runs onto another one, so that no wall or railing belongs there. */
function joined(a, b, o, d, deckAt) {
  for (const t of [0.15, 0.5, 0.85]) {
    const y = a.y + (b.y - a.y) * t, n = deckAt(a.x + (b.x - a.x) * t + a.nx * o, a.z + (b.z - a.z) * t + a.nz * o, y + 1, d);
    if (n && covers(n) && Math.abs(n.y - y) < 0.6 && !onwards(n, a, b)) return true;
  }
  return false;
}

/** Does the edge of a deck that is down on the ground here point into the end of another one, not in line with its edge? The street or track goes on there: no kerb. */
function meetsEnd(a, b, o, d, deckAt) {
  if (Math.min(a.h, b.h) > 0.12) return false;
  return [0.15, 0.5, 0.85].filter((t) => {
    const x = a.x + (b.x - a.x) * t + a.nx * o, z = a.z + (b.z - a.z) * t + a.nz * o, y = a.y + (b.y - a.y) * t, n = deckAt(x, z, y + 1, d);
    if (!n || !covers(n) || Math.abs(n.y - y) >= 0.6) return false;
    const { a: p, b: q, d: other } = n.piece, l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
    return Math.abs((x - p.x) * (q.z - p.z) - (z - p.z) * (q.x - p.x)) / l < other.hw - 0.5;
  }).length > 1;
}

const EDGE_IN = 0.4; // m that an edge line runs into the roadway of another ramp
const APRON = 1.6; // m of asphalt under the joint between a ramp and a street
const FOOT = 12;   // m: so far from its foot a ramp still lies in the crossing that it comes down to

/** Painted lines, as on the streets (street-index.js), those of bike lanes too. None on the planks of a jetty. */
function drawLines(d, lines, deckAt, start = 0) { // start: how far into the pattern of dashes the deck begins
  const UP = 0.025, { pts } = d, own = linesOf(d.s), highway = isHighway(d.s);
  if (d.rail || isJetty(d)) return;
  const street = KERBED.has(d.s.c) && !isRamp(d.s);
  const linesAt = (i) => {
    if (d.painted?.[i]) return d.painted[i]; // see bridges/tapers.js
    const a = pts[i], b = pts[i + 1], len = b.s - a.s, bikes = street && len > 0.01 && bikeLanesOn({ ax: a.x, az: a.z, ux: (b.x - a.x) / len, uz: (b.z - a.z) / len, len });
    return bikes ? withBikeLanes(own, bikes, d.hw, !!d.s.ow) : own;
  };
  const cut = new Set(); // dashes that run onto another deck, all of each: no slivers stay
  for (const draw of [false, true]) for (let i = 0; i < pts.length - 1; i++) for (const [j, { off, to: end = off, w, dash, gap }] of linesAt(i).entries()) {
    const a = pts[i], b = pts[i + 1], l = b.s - a.s, shared = a.piece?.shared;
    if (!a.piece || l < 0.1 || !(draw || (gap && shared))) continue;
    // The place t along the line itself.
    const at = (t) => {
      const nx = a.nx + (b.nx - a.nx) * t, nz = a.nz + (b.nz - a.nz) * t, o = off + (end - off) * t, tilt = a.tilt + (b.tilt - a.tilt) * t;
      return { x: a.x + (b.x - a.x) * t + nx * o, z: a.z + (b.z - a.z) * t + nz * o, y: a.y + (b.y - a.y) * t + o * tilt, nx, nz, tilt };
    };
    const under = (t) => { const c = at(t), o = deckAt(c.x, c.z, c.y, d); return o && Math.abs(o.y - c.y) < 0.6 ? o : null; };
    if (gap) {
      const s0 = a.s + start, s1 = b.s + start;
      for (let k = Math.floor(s0 / (dash + gap)); k * (dash + gap) < s1; k++) {
        const from = (Math.max(s0, k * (dash + gap)) - s0) / l, to = (Math.min(s1, k * (dash + gap) + dash) - s0) / l, id = j + k * 8;
        if (to <= from) continue;
        // Lanes run together.
        if (!draw) { if ([from, (from + to) / 2, to].some((t) => { const o = under(t); return o && covers(o) && !onwards(o, a, b); })) cut.add(id); }
        else if (!cut.has(id) && (to - from) * l > 0.05) lines.strip(at(from), at(to), w / 2, -w / 2, UP, 'line');
      }
      continue;
    }
    // Where two ramps become one, their edge lines do too, and stay; where they cross, they end. Looked at metre by metre.
    // The outermost lines stay whole. Where a ramp joins or leaves a highway, that one's edge line is broken, and wider.
    const n = shared ? Math.ceil(l) : 1, kind = (t) => {
      const o = shared && under(t);
      if (!o || onwards(o, a, b) || Math.sqrt(o.off) >= inside(o.piece, at(t))) return 1;
      const { a: p, b: q } = o.piece, c = (q.x - p.x) * (b.x - a.x) + (q.z - p.z) * (b.z - a.z);
      if (!highway || !isRamp(o.piece.d.s) || c < 0.8 * l * Math.hypot(q.x - p.x, q.z - p.z)) return 0;
      return Math.floor((a.s + l * t) / dash) % 2 ? 0 : 2;
    };
    for (let k = 0, from = 0, now = kind(0.5 / n); k < n; k++) {
      const next = k + 1 < n ? kind((k + 1.5) / n) : -1;
      if (next === now) continue;
      const half = (now === 2 ? Math.max(w, MERGE_LINE) : w) / 2;
      if (now) lines.strip(at(from / n), at((k + 1) / n), half, -half, UP, 'line');
      from = k + 1; now = next;
    }
  }
}
/** How far from the drawn line of a deck its edge line on the side of x, z is; without one, how far in the lines of others end. */
function inside({ a, b, d }, { x, z }) {
  const right = (z - a.z) * (b.x - a.x) - (x - a.x) * (b.z - a.z) > 0, edges = linesOf(d.s).filter((l) => !l.gap);
  return Math.abs(edges.at(right ? -1 : 0)?.off ?? d.hw - EDGE_IN) - 0.1;
}

/**
 * Where the decks of two tracks overlap, the rails lie on the higher one, right up to its edge: up2 is how many metres the right and the left rail are above their own deck.
 * On a bridge over water also where a track lies in a street, whose deck is higher: there both rails rise alike, and gently.
 */
function onTop(rails, d, deckAt) {
  const holds = d.land ? (n) => n.land && n.s.c === 'tram' : (n) => !n.land && !PATHS.has(n.s.c) && n.s.c !== 'cycleway';
  const more = rails.map((p) => {
    const up2 = [-0.72, 0.72].map((o) => {
      const n = deckAt(p.x + p.nx * o, p.z + p.nz * o, p.y, d), up = n && holds(n.piece.d) && !d.next?.includes(n.piece.d) ? n.y - p.y - o * (p.tilt || 0) : 0;
      return up > 0 && up < 0.5 ? up : 0; // higher up it is another ramp, and the rails would jump; tram-decks.js leaves none in between on the map as it is
    });
    return d.land ? up2 : up2.fill(Math.max(0, ...up2.map((up) => up - IN_STREET)));
  });
  // A sample just past the edge, at either end, is lifted as much as the one next to it: the rails would go down through the edge otherwise.
  const lifts = more.map((up2, i) => up2.map((up, k) => up || Math.max(more[i - 1]?.[k] ?? 0, more[i + 1]?.[k] ?? 0)));
  if (!d.land) for (const step of [1, -1]) { // there and back: up before a higher deck begins, and down after it
    for (let i = step > 0 ? 1 : rails.length - 2; rails[i - step] && rails[i]; i += step) {
      lifts[i].fill(Math.max(lifts[i][0], lifts[i - step][0] - RISE * Math.abs(rails[i].s - rails[i - step].s)));
    }
  }
  return rails.map((p, i) => (lifts[i][0] || lifts[i][1] ? { ...p, up2: lifts[i] } : p));
}
const IN_STREET = 0.04; // m that rails stand less high above a street's deck than above their own, as in the streets on the ground
const RISE = 0.03; // m per metre

const edgeOf = (p, o) => ({ x: p.x + p.nx * o, y: p.y + o * p.tilt, z: p.z + p.nz * o });
const SAME_FLOOR = 0.5; // m between a footway and the roadway beside it: how far their edges go down

/** Does a footway lie across the gap on this side (1: left) of a ramp for cars? */
function footwayAt(d, a, b, side, gap, w, deckAt) {
  if (gap === null || gap > WIDER || !d.land || d.rail || PATHS.has(d.s.c) || d.s.c === 'cycleway') return false;
  const o = side * (w + 0.3), n = deckAt((a.x + b.x) / 2 + a.nx * o, (a.z + b.z) / 2 + a.nz * o, (a.y + b.y) / 2, d);
  return !!n && n.piece.d.land && !n.piece.d.rail && (PATHS.has(n.piece.d.s.c) || n.piece.d.s.c === 'cycleway') && Math.abs(n.y - (a.y + b.y) / 2) < SAME_FLOOR;
}

const APART = 1; // m between a ramp and a footway beside it: further, and nothing joins them (gapL and gapR in bridges/plan.js)
/** A footway along a ramp for cars that lies a step lower or higher than it: how much, at a and at b, and its surface. Otherwise null. */
function stepTo(d, a, b, side, gap, w, deckAt) {
  if (gap === null || gap > WIDER + 0.5 || !d.land || d.rail || PATHS.has(d.s.c) || d.s.c === 'cycleway') return null; // 0.5: each measures the gap from its own side
  const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  const at = (p) => {
    const o = side * (w + 0.3), n = deckAt(p.x + p.nx * o, p.z + p.nz * o, p.y, d), to = n?.piece.d;
    if (!to) return null;
    const { a: c, b: e } = n.piece, along = Math.abs((e.x - c.x) * (b.x - a.x) + (e.z - c.z) * (b.z - a.z)) / (l * (Math.hypot(e.x - c.x, e.z - c.z) || 1));
    return along > 0.8 && to.land && !to.rail && to.s.c !== 'steps' && (PATHS.has(to.s.c) || to.s.c === 'cycleway') && Math.abs(n.y - p.y) < APART ? { y: n.y - p.y, of: to.s.c === 'cycleway' ? 'cycle' : 'paving' } : null;
  };
  const m = at({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2, nx: a.nx, nz: a.nz });
  return !m || Math.abs(m.y) < SAME_FLOOR ? null : [(at(a) ?? m).y, (at(b) ?? m).y, m.of];
}

const WIDER = 2.5; // m that the paving of a footway may reach out to a roadway: further, and it would be a square
/** How far the paving of a footway goes to the left and right of its middle. more: m on top, as gaps are measured in steps. */
const reach = (q, hw, more) => [[q.gapL, q.l], [q.gapR, q.r]].map(([gap, w]) => (gap === null ? w : gap <= WIDER ? w + more : hw));
/** A free part of a footway, no further out than that, from right to left at both ends. */
const within = ([r0, l0, r1, l1, up], left, right) => [...[r0, l0, r1, l1].map((o) => Math.max(-right, Math.min(left, o))), up];
/** Is it only what two roadways leave open between them? */
const between = ([r0, l0, r1, l1], wide) => Math.min(r0, r1) > 0.01 - wide && Math.max(l0, l1) < wide - 0.01 && l0 - r0 + l1 - r1 < 3;

/** Is the edge of a footway on this side (1: left) clear of roadways for the most part? cut: from bridges/beside-road.js. */
const edgeFree = (cut, side, w) => cut.filter(({ free }) => free.some((f) => f[side > 0 ? 1 : 0] * side > w - 0.01)).length * 2 > cut.length;

const FLUSH = 0.6; // m of height between a path and the tram's deck of a bridge within which the path crosses it on the level
/** The tram's deck of a bridge over water; on a ramp on land track-beds.js lays the asphalt between the rails, above any path. */
const isTramBridge = (d) => d.s.c === 'tram' && !d.land;
const AROUND = [0.5, 1, 1.5].flatMap((r) => Array.from({ length: 8 }, (_, i) => [r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4), 1 - r / 2]));
/** How far a path at height y has to rise to lie on a tram's deck at x, z. Beside the deck it comes down within 2 m, for a wheel. */
function riseOver(d, x, z, y, deckAt) {
  const on = (px, pz) => {
    const n = deckAt(px, pz, y + FLUSH, d), up = n && isTramBridge(n.piece.d) ? n.y + 0.02 - y : 0; // with the asphalt that joins two tracks
    return up > 0 && up < 1 ? Math.min(up, FLUSH) : 0; // a little higher still: as far as the path goes up
  };
  return on(x, z) || AROUND.reduce((most, [dx, dz, part]) => Math.max(most, part * on(x + dx, z + dz)), 0);
}
/** Does a tram's deck come through a path between a and b, or nearly? */
const crossesTram = (d, a, b, deckAt) => [0, 0.5, 1].some((t) => { const m = mix(a, b, t); return [-1, -0.5, 0, 0.5, 1].some((o) => riseOver(d, m.x + m.nx * o * d.hw, m.z + m.nz * o * d.hw, m.y, deckAt)); });
/** Marks the pieces of paths on land that cross a tram's deck so: they are drawn on it, and carry a wheel at that height. */
function markCrossings(decks, deckAt) {
  const pieces = (d) => d.pts.flatMap(({ piece }) => piece ?? []), trams = decks.filter(isTramBridge).flatMap(pieces);
  const apart = (a, b, c, e) => Math.max(Math.min(a, b) - Math.max(c, e), Math.min(c, e) - Math.max(a, b));
  for (const d of decks) if (d.land && !d.rail && (PATHS.has(d.s.c) || d.s.c === 'cycleway')) for (const q of pieces(d)) {
    const { a, b } = q, r = d.hw + 5; // half a tram's deck, the asphalt beside it and AROUND
    if (trams.some(({ a: c, b: e }) => apart(a.x, b.x, c.x, e.x) < r && apart(a.z, b.z, c.z, e.z) < r)) q.overTram = crossesTram(d, a, b, deckAt);
  }
}
/** That piece of the path, in squares of half a metre that rest on the tram's deck, which came through in patches. A side closes the edge where it is raised. */
function overTram(surface, structure, d, a, b, colour, deckAt) {
  const along = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5)), across = Math.ceil(2 * d.hw / 0.5);
  const row = (k) => {
    const m = mix(a, b, k / along), tilt = (a.tilt || 0) + ((b.tilt || 0) - (a.tilt || 0)) * k / along;
    return Array.from({ length: across + 1 }, (_, j) => {
      const o = d.hw - (2 * d.hw * j) / across, x = m.x + m.nx * o, z = m.z + m.nz * o, y = m.y + o * tilt, up = riseOver(d, x, z, y, deckAt);
      return { top: [x, y + up, z], foot: [x, y - 0.15, z], up };
    });
  };
  for (let k = 0, p = row(0); k < along; k++) {
    const q = row(k + 1);
    for (let j = 0; j < across; j++) surface.quad(...p[j].top, ...q[j].top, ...q[j + 1].top, ...p[j + 1].top, colour);
    for (const j of [0, across]) if (p[j].up + q[j].up > 0.02) structure.quad(...p[j].foot, ...q[j].foot, ...q[j].top, ...p[j].top, 'concrete');
    p = q;
  }
}

function drawDeck(d, surface, structure, bars, posts, ctx, deckAt, platforms, ground, piles, moorings, inStreet, inWater, cuts, holeBeside, coveredAt, rails, kerbs, mouth) {
  const { hw, s, major, rail } = d, pts = d.drawn ?? d.pts; // drawn: see bridges/tapers.js
  const pier = isJetty(d);
  const wood = jettyStuff(d);
  const colour = pier ? wood : s.c === 'cycleway' ? (d.group?.lift ? 'asphalt' : 'cycle') : s.c === 'pedestrian' ? 'plaza' : PATHS.has(s.c) ? 'paving' : 'asphalt';
  // A ramp ends square, the street it runs into rarely does: a little more asphalt under the joint fills the wedge between them.
  if (d.land && !rail && !PATHS.has(s.c)) for (const [p, q, last] of [[pts[0], pts[1], false], [pts[pts.length - 1], pts[pts.length - 2], true]]) {
    const l = Math.hypot(p.x - q.x, p.z - q.z), t = APRON / (l || 1), e = { ...p, x: p.x + (p.x - q.x) * t, z: p.z + (p.z - q.z) * t };
    if (p.h < LEVEL && l > 0.1 && inStreet(e.x, e.z)) structure.strip(last ? p : e, last ? e : p, hw, -hw, -0.06, colour);
  }
  // Where the next deck goes on at a slight angle, the filler beside the road reaches a little under it: no wedge stays open.
  if (d.land && !rail && colour === 'asphalt') for (const [p, q, last] of [[pts[0], pts[1], false], [pts[pts.length - 1], pts[pts.length - 2], true]]) {
    const piece = last ? q.piece : p.piece, l = Math.hypot(p.x - q.x, p.z - q.z) || 1, e = { ...p, x: p.x + (p.x - q.x) / l, z: p.z + (p.z - q.z) / l };
    if (!piece || (piece.gapL === null && piece.gapR === null) || p.h < LEVEL || !deckAt(e.x, e.z, p.y + 1, d)) continue;
    const [a, b] = [piece.a, piece.b], foot = (side) => [footwayAt, stepTo].some((f) => f(d, a, b, side, side > 0 ? piece.gapL : piece.gapR, side > 0 ? piece.l : piece.r, deckAt));
    structure.strip(last ? p : e, last ? e : p, piece.gapL === null || foot(1) ? hw : piece.l, piece.gapR === null || foot(-1) ? -hw : -piece.r, -0.08, colour);
  }
  // Pavements that meet at an angle: the same stone below the joint.
  if (colour === 'paving' && !d.land && !pier && !major) for (const [p, q, last] of [[pts[0], pts[1], false], [pts[pts.length - 1], pts[pts.length - 2], true]]) {
    const l = Math.hypot(p.x - q.x, p.z - q.z) || 1, e = { ...p, x: p.x + (p.x - q.x) / l, z: p.z + (p.z - q.z) / l }, on = deckAt(e.x, e.z, p.y + 1, d);
    if (on && PATHS.has(on.piece.d.s.c) && Math.abs(on.y - p.y) < 0.4) structure.strip(last ? p : e, last ? e : p, hw, -hw, -0.05, colour);
  }
  // The same where a footway beside a ramp goes on as another one.
  if (d.land && !rail && (PATHS.has(s.c) || s.c === 'cycleway')) for (const [p, q, last] of [[pts[0], pts[1], false], [pts[pts.length - 1], pts[pts.length - 2], true]]) {
    const piece = last ? q.piece : p.piece, l = Math.hypot(p.x - q.x, p.z - q.z) || 1, e = { ...p, x: p.x + (p.x - q.x) / l, z: p.z + (p.z - q.z) / l };
    if (!piece || (piece.gapL === null && piece.gapR === null) || !deckAt(e.x, e.z, p.y + 1, d)) continue;
    const [left, right] = reach(piece, hw, 1);
    for (const { a, b, free } of cuts(last ? p : e, last ? e : p, Math.max(left, right), hw) ?? []) for (const f of free) {
      const [r0, l0, r1, l1] = within(f, left, right);
      if (l0 > r0 || l1 > r1) structure.slant(a, b, l0, r0, l1, r1, -0.03, colour);
    }
  }
  const slim = isFootbridge(d), thick = slim ? 0.6 : major ? 1.3 : pier ? 0.3 : 0.45, cars = colour === 'asphalt' && !rail && s.c !== 'cycleway';
  const hangs = (a, b) => !isSolid(a, b);
  if (pier) for (const p of [pts[0], pts[pts.length - 1]]) if (p.wet && !p.open) { // the end of a jetty: a beam across
    const w = hw + 0.4;
    structure.quad(p.x + p.nx * w, p.y - 0.3, p.z + p.nz * w, p.x - p.nx * w, p.y - 0.3, p.z - p.nz * w, p.x - p.nx * w, p.y, p.z - p.nz * w, p.x + p.nx * w, p.y, p.z + p.nz * w, wood);
  }
  // The rails of a tram, seen from afar; near the camera track-beds.js lays better ones on them.
  for (let i = 0, r = d.rails ?? []; i < r.length - 1; i++) if (r[i].piece) for (const [k, o] of [-0.72, 0.72].entries()) {
    const at = (p) => (p.up2?.[k] ? { ...p, y: p.y + p.up2[k] } : p);
    surface.strip(at(r[i]), at(r[i + 1]), o + 0.045, o - 0.045, 0.13, 'steel');
  }
  const body = pier ? wood : major || d.land ? 'concrete' : 'granite';
  /** Where two roadways part, the asphalt between them stops short, at p, coming from q: a railing across it, up there. w: how far it reaches from the middle. */
  const closeEnd = (p, q, side, w) => {
    if (p.h < 0.6) return;
    const l = Math.hypot(p.x - q.x, p.z - q.z) || 1, nx = (p.x - q.x) / l, nz = (p.z - q.z) / l, n = Math.ceil((w - hw) / 0.5);
    const at = (k) => { const o = side * (hw + (w - hw) * k / n); return { x: p.x + p.nx * o, y: p.y + o * p.tilt, z: p.z + p.nz * o, nx, nz }; };
    const open = (k) => { const m = at(k + 0.5), x = m.x + nx * 0.8, z = m.z + nz * 0.8; return !deckAt(x, z, p.y + 1) && holeBeside(x, z, p.y) === null && !noRailAt(coveredAt, m.x, m.z, m.y, d); };
    for (let k = 0, from = 0; k <= n; k++) if (k === n || !open(k)) {
      if (k - from > 1) {
        const a = at(from), b = at(k);
        structure.wall(a, b, 0, -thick, 0.12, body);
        structure.strip(a, b, 0, -0.3, 0.12, body);
        for (const y of [0.24, 1.05]) structure.wall(a, b, -0.15, y - 0.05, y, 'iron');
        bars.wall(a, b, -0.15, 0.24, 1, 'iron');
        structure.strip(a, b, -0.1, -0.2, 1.05, 'iron');
        for (const m of [a, b]) posts.push(m.x - nx * 0.15, m.y, m.z - nz * 0.15, 1);
        const [from3, to3] = [a, b].map((m) => [m.x, m.y, m.z]);
        for (const list of [rails, kerbs]) list.push({ a: from3, b: to3, fixed: true });
      }
      from = k + 1;
    }
  };
  if (d.land && !d.sides && !slim) for (const { i, l, r } of endWalls(d, deckAt)) endWall(structure, pts[i], l, r, thick, body, ground);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], q = a.piece;
    if (!q) continue; // on the ground: roads.js
    // A footway on a ramp for cars ends where the roadway begins, and reaches up to it where there is a gap: see beside-road.js.
    const path = d.land && !rail && (PATHS.has(s.c) || s.c === 'cycleway'), [reachL, reachR] = reach(q, hw, 1);
    const cut = path ? cuts(a, b, Math.max(reachL, reachR), hw) : null;
    if (d.rails) { /* below */ } else if (rail) railStrips((o, half, up, c) => surface.strip(a, b, o + half, o - half, 0.13 + up, c), s.c === 'unknown');
    else if (cut) for (const { a: p, b: e, free } of cut) for (const f of free) {
      const [r0, l0, r1, l1, up] = within(f, reachL, reachR);
      if (l0 <= r0 && l1 <= r1) continue;
      if (between(f, Math.max(reachL, reachR))) { surface.slant(p, e, l0, r0, l1, r1, 0, 'asphalt'); continue; }
      surface.slant(p, e, l0, r0, l1, r1, up, colour);
      for (const [o0, o1, side] of [[l0, l1, 1], [r0, r1, -1]]) if (Math.abs(o0 - side * hw) > 0.01 || Math.abs(o1 - side * hw) > 0.01) { // a kerbstone
        const m = o0 - side * 0.15, n = o1 - side * 0.15;
        surface.slant(p, e, Math.max(o0, m), Math.min(o0, m), Math.max(o1, n), Math.min(o1, n), up + 0.012, 'granite');
        structure.slantWall(p, e, o0, o1, -SAME_FLOOR, up + 0.012, 'granite');
      }
    } else if (q.overTram) overTram(surface, structure, d, a, b, colour, deckAt);
    else {
      for (const [p, e] of untwisted(a, b, 2 * hw)) {
        for (const [m, n] of colour === 'paving' ? offLift(p, e, d, deckAt) : [[p, e]]) surface.strip(m, n, hw, -hw, 0, colour);
        if (cars || colour === 'plaza') surface.way(p, e, hw, -hw, !q.shared ? hw : -hw);
      }
    }
    // A steel joint across the street where the ramp ends and the bridge begins, or comes down to the bank.
    if (cars && i && (major || (d.land && !(s.ramp && q.shared))) && hangs(a, pts[i + 1]) !== hangs(pts[i - 1], a)) {
      const l = b.s - a.s || 1, at = (m) => ({ x: a.x + (b.x - a.x) * m / l, z: a.z + (b.z - a.z) * m / l, y: a.y + (b.y - a.y) * m / l, nx: a.nx, nz: a.nz, tilt: a.tilt });
      surface.strip(at(0), at(0.08), hw, -hw, 0.03, 'steel'); surface.strip(at(0.08), at(0.14), hw, -hw, 0.03, 'gap'); surface.strip(at(0.14), at(0.22), hw, -hw, 0.03, 'steel');
    }
    // Just below every surface, so neighbouring decks never z-fight with the filler between them.
    const top = -0.03 - d.lift * 0.5 - Math.max(a.kerb, b.kerb);
    // Between a pavement and the carriageway beside it lies asphalt, up to a kerb.
    const kerbAt = (side, gap, w) => {
      if (gap === null || d.land || major || pier || colour !== 'paving') return false;
      const o = side * (w + 0.3), n = deckAt((a.x + b.x) / 2 + a.nx * o, (a.z + b.z) / 2 + a.nz * o, (a.y + b.y) / 2, d)?.piece;
      return !!n && !n.d.land && (!n.d.rail || (n.d.s.c === 'tram' && gap <= 1.5)) && !PATHS.has(n.d.s.c); // close to a tram as well: it mostly runs in the carriageway
    };
    const kerbL = kerbAt(1, q.gapL, q.l), kerbR = kerbAt(-1, q.gapR, q.r);
    // The street beside it that has not reached its own bridge yet (layWedges in bridges/plan.js): asphalt at its height, up to the same kerb.
    for (const [y, side, w] of [[q.wedgeL, 1, q.l], [q.wedgeR, -1, q.r]]) if (y) {
      const [p, t] = [a, b].map((c, j) => ({ ...c, y: y[j], tilt: 0 }));
      structure.wall(a, b, side * hw, -LEVEL - 0.3, 0, 'granite');
      structure.strip(p, t, Math.max(side * hw, side * w), Math.min(side * hw, side * w), 0, 'asphalt');
    }
    for (const [k, side] of [[kerbL && !q.wedgeL, 1], [kerbR && !q.wedgeR, -1]]) if (k) {
      structure.wall(a, b, side * hw, -0.5, 0, 'granite');
      const w = side > 0 ? q.l : -q.r; // a wedge stays open where the two run apart: this lies below it
      structure.strip(a, b, Math.max(w, side * hw), Math.min(w, side * hw), -0.3, 'asphalt');
    }
    // Beside a footway the asphalt ends at its own edge.
    const footL = footwayAt(d, a, b, 1, q.gapL, q.l, deckAt), footR = footwayAt(d, a, b, -1, q.gapR, q.r, deckAt);
    for (const [k, side] of [[footL, 1], [footR, -1]]) if (k) structure.wall(a, b, side * hw, -SAME_FLOOR, 0, colour);
    // Where that lies a step lower or higher, a low wall stands there, and the gap is paved like the footway, at its height.
    // Not for one piece alone: that would be a square of paving in the asphalt.
    const beside = (k, side) => { const n = pts[k]?.piece, of = n && [d, n.a, n.b, side, side > 0 ? n.gapL : n.gapR, side > 0 ? n.l : n.r, deckAt]; return !!n && (footwayAt(...of) || !!stepTo(...of)); };
    const [stepL, stepR] = [[1, q.gapL, q.l], [-1, q.gapR, q.r]].map(([side, gap, w]) => { const k = stepTo(d, a, b, side, gap, w, deckAt); return k && (beside(i - 1, side) || beside(i + 1, side)) ? k : null; });
    for (const [k, side, w] of [[stepL, 1, q.l], [stepR, -1, q.r]]) if (k) {
      const o = side * hw, e = side * w, rim = k[0] + k[1] < 0 ? 0.12 : 0, [p, t] = [a, b].map((c, j) => ({ ...c, y: c.y + k[j] - 0.06, tilt: 0 }));
      const [m, n] = [a, b].map((c) => c.y + o * (c.tilt || 0) + rim), at = (c) => [c.x + c.nx * o, c.z + c.nz * o], [ax, az] = at(a), [bx, bz] = at(b);
      structure.quad(ax, p.y, az, bx, t.y, bz, bx, n, bz, ax, m, az, 'concrete');
      if (rim) { structure.strip(a, b, o, o - side * 0.3, rim, 'concrete'); structure.wall(a, b, o - side * 0.3, -0.05, rim, 'concrete'); }
      structure.strip(p, t, Math.max(o, e), Math.min(o, e), 0, k[2]);
    }
    // The pale concrete under a deck of a river bridge ends where a lower one beside it begins: it would lie on that one's asphalt.
    const upTo = (p, side, gap, w) => { // m from the middle, on this side
      if (gap === null) return w;
      const over = (o) => { const y = p.y + side * o * (p.tilt || 0), n = deckAt(p.x + p.nx * side * o, p.z + p.nz * side * o, y, d); return !!n && covers(n) && y - n.y < 1 && n.y < y + top; };
      for (let o = hw, last = hw; ; last = o, o = Math.min(w, o + 0.2)) {
        if (over(o)) { for (let k = 0, to = o; k < 4; k++) { const m = (last + to) / 2; if (over(m)) to = m; else last = m; } return last; }
        if (o >= w) return w;
      }
    };
    if (cut) for (const { a: p, b: e, free } of cut) for (const f of free) { // below it, out to whatever lies there
      const [r0, l0, r1, l1] = within(f, ...reach(q, hw, 0));
      if (l0 > r0 || l1 > r1) structure.slant(p, e, l0, r0, l1, r1, top, colour);
    } else {
      const l = kerbL || q.wedgeL || footL || stepL ? hw : q.l, r = kerbR || q.wedgeR || footR || stepR ? hw : q.r, c = rail ? (d.land ? 'concrete' : 'asphalt') : major || pier ? body : colour;
      if (!major || (q.gapL === null && q.gapR === null)) for (const [m, n] of c === 'paving' ? offLift(a, b, d, deckAt) : [[a, b]]) structure.strip(m, n, l, -r, top, c);
      else {
        structure.strip(a, b, hw, -hw, top, c);
        const at = (t) => (t === 0 ? a : t === 1 ? b : { ...mix(a, b, t), tilt: a.tilt + (b.tilt - a.tilt) * t });
        for (const [side, gap, w] of [[1, q.gapL, l], [-1, q.gapR, r]]) if (w > hw) {
          const ends = (step) => { const n = Math.max(1, Math.ceil((b.s - a.s) / step)); return Array.from({ length: n + 1 }, (_, k) => upTo(at(k / n), side, gap, w)); };
          let to = ends(2); // most sides are clear of other decks
          if (to.some((o) => o < w)) to = ends(0.5);
          for (let k = 1, from = 0, n = to.length - 1; k <= n; k++) if (k === n || to[k] !== to[from] || to[k + 1] !== to[from]) {
            const p = at(from / n), e = at(k / n), u = side * to[from], v = side * to[k], edge = side * hw;
            if (to[from] > hw || to[k] > hw) structure.slant(p, e, Math.max(u, edge), Math.min(u, edge), Math.max(v, edge), Math.min(v, edge), top, c);
            from = k;
          }
        }
      }
    }
    if (cars && d.land) for (const [side, gap, w] of [[1, q.gapL, q.l], [-1, q.gapR, q.r]]) if (gap !== null) {
      closeEnd(b, a, side, w); closeEnd(a, b, side, w);
    }
    // Seen from below. Not below the filler beside another ramp: where that one is lower, it would lie on its asphalt.
    const under = (gap, w) => (d.land && gap !== null ? hw : w);
    if (d.land ? hangs(a, b) : a.h > 1 || b.h > 1) structure.strip(a, b, under(q.gapL, q.l), -under(q.gapR, q.r), -thick, body);
    // Where a hole beside it is closed (holes.js), one goes straight on there.
    const outer = [[1, q.gapL, q.l], [-1, q.gapR, q.r]].flatMap((e) => (d.sides ? [[a, b]] : besideHoles(a, b, e[0] * (hw + 0.25), (x, z) => holeBeside(x, z, a.y), inWater, (x, z) => !!deckAt(x, z, a.y + 1, d))).map((part) => [...e, ...part]));
    for (const [side, gap, w, a, b, dry] of outer) {
      if (gap !== null || (cut && !edgeFree(cut, side, w))) continue;
      const o = side * w, h = Math.min(a.h, b.h);
      if (d.sides) { // stone.js, iron.js or vasa.js draws this side in one go
        let e = d.sides.find((k) => k.d === d && k.side === side);
        if (!e) d.sides.push((e = { d, side, pts: [edgeOf(a, o)] }));
        e.pts.push(edgeOf(b, o));
        continue;
      }
      if (pier && a.wet + b.wet) { jettyEdge(a, b, o, side, i, d, structure, posts, deckAt, platforms, ground, piles, moorings); continue; }
      if (q.shared && joined(a, b, o, d, deckAt)) continue;
      // Hardly raised yet and beside it lies the asphalt of a street on the ground: one runs into the other, without a kerb or railing.
      // In a crossing on a slope it can be further above the ground under its middle, but not above the street at its edge.
      const foot = Math.min(pts[0].h < LEVEL ? a.s - pts[0].s : Infinity, pts.at(-1).h < LEVEL ? pts.at(-1).s - b.s : Infinity) < FOOT;
      const sx = (a.x + b.x) / 2 + a.nx * (o + side * 0.3), sz = (a.z + b.z) / 2 + a.nz * (o + side * 0.3); // just outside
      if (crossesStreet(d, a, b, o, inStreet, ground) || (cars && d.land && inStreet(sx, sz) && (Math.max(a.h, b.h) < LEVEL || (foot && (a.y + b.y + o * (a.tilt + b.tilt)) / 2 - ground(sx, sz) < LEVEL)))
        || (colour === 'asphalt' && meetsEnd(a, b, o, d, deckAt))) { structure.wall(a, b, o, -Math.max(LEVEL, a.h, b.h) - 0.3, top, colour); continue; }
      // Low ramps are solid down to the ground; high decks show their edge beam only.
      const solid = !q.open && !hangs(a, b);
      const r = o - side * 0.15, open = !!d.group?.lift && [0, 0.25, 0.5, 0.75, 1].some((t) => { const m = mix(a, b, t); return mouth(m.x + m.nx * o, m.z + m.nz * o); });
      const covered = open ? (x, z, ...more) => mouth(x, z) || coveredAt(x, z, ...more) : coveredAt, parts = (q.shared || open) && !slim && !pier ? railParts(q, a, b, r, covered) : [[a, b, true]];
      if (slim) footEdge(structure, a, b, o, side);
      else if (d.group?.lift && !solid) for (const [p, e, clear] of parts) edgeBand(d.group, structure, p, e, o, side, clear || !open);
      else {
        const low = solid ? -Math.max(footBelow(a, o, ground), footBelow(b, o, ground)) : -thick;
        for (const [p, e, clear] of parts) {
          const draw = (kerb) => { // none where it runs into a deck
            structure.wall(p, e, o, low, kerb ? 0.12 : top, body);
            if (kerb) structure.strip(p, e, o, o - side * 0.3, 0.12, body);
          };
          if (clear && !pier) kerbs.push({ a: onDeck(p, r), b: onDeck(e, r), draw: (loose) => draw(!loose) }); else draw(clear);
        }
      }
      if (dry || !(a.wet || b.wet || h > 0.6)) continue;
      // Nor between the path of a river bridge and the street beside it that is still on the ground, about as high.
      if (major && inStreet(sx, sz) && Math.abs(ground(sx, sz) - (a.y + b.y) / 2) < 0.6) continue;
      // No railing at the corner of a quay either, on the side where one steps off onto the street.
      if (!major && !pier && !d.land && !rail && h < 0.6 && [0.3, 1].every((g) => !inWater((a.x + b.x) / 2 + a.nx * (o + side * g), (a.z + b.z) / 2 + a.nz * (o + side * g)))) continue;
      if (pier && platforms.at((a.x + b.x) / 2 + a.nx * (o + side * 0.5), (a.z + b.z) / 2 + a.nz * (o + side * 0.5)) !== null) continue; // straight on to the platform
      if (!slim) for (const [p, e, clear] of parts) {
        if (!clear || (rail && inSteelBox(p.x, p.z))) continue;
        const iron = major ? 'white' : pier ? 'wood' : 'iron', last = e !== pts[i + 1] || !e.piece;
        const draw = () => {
          for (const y of pier ? [1] : [0.24, 1.05]) structure.wall(p, e, r, y - 0.05, y, iron);
          if (!pier) bars.wall(p, e, r, 0.24, 1, iron);
          structure.strip(p, e, r + 0.05, r - 0.05, pier ? 1 : 1.05, iron);
          for (const m of last ? [p, e] : [p]) posts.push(...onDeck(m, r), 1);
        };
        if (pier) draw(); else rails.push({ a: onDeck(p, r), b: onDeck(e, r), draw: (loose) => { if (!loose) draw(); } });
      }
      const near = deckAt((a.x + b.x) / 2 + a.nx * (o + side), (a.z + b.z) / 2 + a.nz * (o + side), a.y + 2, d);
      if (major && !(near && Math.abs(near.y - a.y) < HEADROOM)) {
        // Keeps riders on the ramp; whoever is on a deck above or below passes (see the pass rule).
        const e = o + side * 1.2;
        for (const [p, q, clear] of open ? parts : [[a, b, true]]) if (clear) ctx.addCollider(Float64Array.of(p.x + p.nx * o, p.z + p.nz * o, q.x + q.nx * o, q.z + q.nz * o, q.x + q.nx * e, q.z + q.nz * e, p.x + p.nx * e, p.z + p.nz * e),
          'railing', Math.min(a.y, b.y));
      }
    }
  }
}

/** What there is of a footway from a to b outside the asphalt of Hisingsbron: in the map stairs and paths run on to the middle of its cycle path. */
function offLift(a, b, d, deckAt) {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25)), at = (k) => (k === 0 ? a : k === n ? b : { ...mix(a, b, k / n), tilt: a.tilt + (b.tilt - a.tilt) * k / n }), parts = [];
  if (d.group?.lift) return [[a, b]];
  for (let k = 0, from = 0; k <= n; k++) {
    const m = mix(a, b, (k + 0.5) / n), on = k < n && deckAt(m.x, m.z, m.y + 0.3, d), over = !!on && !!on.piece.d.group?.lift && covers(on) && Math.abs(on.y - m.y) < 0.3;
    if (k < n && !over) continue;
    if (k > from) parts.push([at(from), at(k)]);
    from = k + 1;
  }
  return parts;
}

/** The place o to the side of the middle of a deck at p: [x, y, z]. */
const onDeck = (p, o) => [p.x + p.nx * o, p.y + o * (p.tilt || 0), p.z + p.nz * o];

/** The parts of the edge from a to b, o to the side of the middle, that lie beside no hole which is closed: [from, to, dry: next to one, with the quay beyond]. */
function besideHoles(a, b, o, holeAt, inWater, onDeck) {
  const N = 6, shut = Array.from({ length: N }, (_, k) => { const p = mix(a, b, (k + 0.5) / N); return holeAt(p.x + p.nx * o, p.z + p.nz * o) !== null; });
  if (!shut.includes(true)) return [[a, b, false]];
  const parts = [], at = (k) => (k === 0 ? a : k === N ? b : { ...mix(a, b, k / N), h: a.h + (b.h - a.h) * k / N, tilt: a.tilt + (b.tilt - a.tilt) * k / N, wet: a.wet || b.wet });
  for (let k = 0, from = 0; k <= N; k++) if (k === N || shut[k]) {
    const m = mix(a, b, (from + k) / 2 / N), beyond = o + 0.6 * Math.sign(o), x = m.x + m.nx * beyond, z = m.z + m.nz * beyond;
    if (k > from && holeAt(x, z) === null && !onDeck(x, z)) parts.push([at(from), at(k), !inWater(x, z)]);
    from = k + 1;
  }
  return parts;
}

/** What a jetty is made of. */
const jettyStuff = ({ pts }) => ([pts[0], pts[pts.length - 1]].some((p) => overStage(p.x, p.z)) ? 'concrete' : 'wood');

/** One side of a jetty between two samples: edge beam, handrail, and what it stands on. Left out where another piece joins. */
function jettyEdge(a, b, o, side, i, d, structure, posts, deckAt, platforms, ground, piles, moorings) {
  const wood = jettyStuff(d), { free, dry } = d.places, every = Math.max(1, Math.round(4 / Math.max(0.5, b.s - a.s)));
  for (const [from, to] of freeParts(a, b, o, d, deckAt, 0.37)) {
    const p = mix(a, b, from), q = mix(a, b, to);
    structure.wall(p, q, o, -0.3, 0.12, wood);
    structure.strip(p, q, o, o - side * 0.3, 0.12, wood);
    if (from > 0 || !a.wet || i % every) continue;
    // A pile every 4 m.
    const px = a.x + a.nx * (o - side * 0.3), pz = a.z + a.nz * (o - side * 0.3), foot = pileFoot(ground(px, pz));
    if (dry(px, pz)) piles.push(px, foot, pz, a.y - 0.1 - foot);
    // Ferries lie against tall steel piles.
    const mx = a.x + a.nx * (o + side * 0.32), mz = a.z + a.nz * (o + side * 0.32);
    if (side < 0 && (i / every) % 2 && onPierDeck(px, pz) && !deckAt(mx + a.nx * side, mz + a.nz * side)) moorings.push(mx, foot, mz, a.y + 2 - foot);
  }
  // The handrail stands a little further in: two of them meet in the corner, at one post.
  const r = o - side * 0.15;
  const post = (p) => { const x = p.x + p.nx * r, z = p.z + p.nz * r; if (free(x, z)) posts.push(x, p.y, z, 1); };
  for (const [from, to] of freeParts(a, b, r, d, deckAt, 0.22)) {
    const p = mix(a, b, from), q = mix(a, b, to), m = mix(p, q, 0.5);
    if (platforms.at(m.x + m.nx * (o + side * 0.5), m.z + m.nz * (o + side * 0.5)) !== null) continue; // straight on to the platform
    structure.wall(p, q, r, 0.95, 1, wood);
    structure.strip(p, q, r + 0.05, r - 0.05, 1, wood);
    post(p);
    if (to < 1 || !d.pts[i + 1].piece) post(q);
  }
}

/** Hisingsbron's deck ends in a smooth white band with a sloping underside, deepest at the towers. */
function edgeBand(g, structure, a, b, o, side, kerb) {
  const i = o - side * 4.5, da = bandDepth(g, a), db = bandDepth(g, b);
  const at = (p, off, y) => [p.x + p.nx * off, p.y + y, p.z + p.nz * off];
  structure.wall(a, b, o, -0.95, kerb ? 0.12 : 0, 'hull');
  structure.strip(a, b, o, o - side * 0.3, kerb ? 0.12 : 0.005, 'hull');
  structure.quad(...at(a, o, -0.95), ...at(b, o, -0.95), ...at(b, i, -db), ...at(a, i, -da), 'hull');
  structure.quad(...at(a, i, -da), ...at(b, i, -db), ...at(b, i, -1.3), ...at(a, i, -1.3), 'hull');
}

/** Cluster parallel river decks into bridges with a common axis. */
function groupMajors(majors) {
  const groups = [];
  for (const d of [...majors].sort((a, b) => b.wet - a.wet)) {
    if (!d.wet) { groups.find((g) => g.high)?.decks.push(d); continue; } // the way up to a high bridge, all on land: part of it
    const wet = d.pts.filter((p) => p.wet), a = wet[0], b = wet[wet.length - 1];
    const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2;
    let g = groups.find((g) => Math.hypot(g.cx - cx, g.cz - cz) < 45);
    if (!g) {
      const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      groups.push((g = { cx, cz, ux: (b.x - a.x) / l, uz: (b.z - a.z) / l, decks: [], name: '', high: d.profile === HIGH }));
    }
    g.decks.push(d);
    if (d.s.n) g.name += `${d.s.n};`;
  }
  for (const g of groups) {
    // Along-axis u and across-axis v of the over-water part, and the deck height as a function of u.
    g.uv = (p) => [(p.x - g.cx) * g.ux + (p.z - g.cz) * g.uz, -(p.x - g.cx) * g.uz + (p.z - g.cz) * g.ux];
    g.at = (u, v) => [g.cx + g.ux * u - g.uz * v, g.cz + g.uz * u + g.ux * v];
    g.v0 = g.v1 = g.u0 = g.u1 = 0;
    for (const d of g.decks) for (const p of d.pts) if (p.wet) {
      const [u, v] = g.uv(p);
      g.u0 = Math.min(g.u0, u); g.u1 = Math.max(g.u1, u); g.v0 = Math.min(g.v0, v - d.hw); g.v1 = Math.max(g.v1, v + d.hw);
    }
    g.deckY = (u) => {
      let best = null, bd = Infinity;
      for (const d of g.decks) if (d === g.decks[0] || !d.wet) for (const p of d.pts) { const e = Math.abs(g.uv(p)[0] - u); if (e < bd) { bd = e; best = p; } }
      return best.y;
    };
  }
  return groups;
}

function supports(g, structure, columns, ground, segments, owned) {
  const SPACING = 36, found = [];
  if (g.high) { // pairs of tall columns under the whole width, on both sides of the towers; the cables carry what is between them
    const mid = (g.v0 + g.v1) / 2, w = (g.v1 - g.v0) / 2;
    for (const [i, dir] of [-1, 1].entries()) for (let k = 1; k < 9; k++) {
      const u = g.towers[i] + dir * k * 32, y = g.deckY(u), [x, z] = g.at(u, mid), b = { x, y, z, nx: -g.uz, nz: g.ux };
      if (g.decks.every((d) => Math.abs(g.uv(d.pts[0])[0]) < Math.abs(u) && Math.abs(g.uv(d.pts[d.pts.length - 1])[0]) < Math.abs(u))) break;
      if (y - ground(x, z) < 4) break;
      for (const o of [-0.55, 0.55]) found.push({ x: x + b.nx * w * o, z: z + b.nz * w * o, y, b, reach: w * Math.sign(o) * 0.92 });
    }
  } else for (const d of g.decks) for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i];
    if (b.h < 3) continue;
    const ua = g.uv(a)[0], ub = g.uv(b)[0];
    if (Math.floor(ua / SPACING) === Math.floor(ub / SPACING)) continue;
    if (g.lift && PATHS.has(d.s.c)) continue; // carried by the piers of the carriageway beside it
    if (g.lift && fromLift(g, ub) < 0) continue; // ships pass here
    for (const o of d.hw > 2.5 && !g.lift ? [-0.6, 0.6] : [0]) found.push({ x: b.x + b.nx * d.hw * o, z: b.z + b.nz * d.hw * o, y: b.y, wet: b.wet, b, hw: d.hw, reach: o && d.hw * Math.sign(o) * 0.85 });
  }
  // Not in the middle of a street that passes below.
  const land = found.filter((c) => !c.wet);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const c of land) { x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); z0 = Math.min(z0, c.z); z1 = Math.max(z1, c.z); }
  const M = 20; // more than half of any street
  x0 -= M; x1 += M; z0 -= M; z1 += M;
  if (land.length) for (const s of segments) {
    const p = s.p;
    if ((p[0] / 10 - g.cx) ** 2 + (p[1] / 10 + g.cz) ** 2 > 900 * 900 || s.t !== 'road' || s.tu || owned.has(s)) continue;
    let ax = Infinity, bx = -Infinity, az = Infinity, bz = -Infinity;
    for (let i = 0; i < p.length; i += 2) { ax = Math.min(ax, p[i] / 10); bx = Math.max(bx, p[i] / 10); az = Math.min(az, -p[i + 1] / 10); bz = Math.max(bz, -p[i + 1] / 10); }
    if (ax > x1 || az > z1 || bx < x0 || bz < z0) continue;
    const r = roadWidth(s) / 2 + 0.8;
    for (let i = 0; i < p.length - 2; i += 2) for (const c of land)
      if (!c.off && distSqToSegment(c.x, c.z, p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10) < r * r) c.off = true;
  }
  for (const c of found) {
    if (c.off || inSteelBox(c.x, c.z, 6)) continue;
    const y0 = c.wet ? -DROP - 1 : ground(c.x, c.z) - 1;
    if (g.lift) { wedgePier(structure, c.b, y0, c.hw * 0.8); continue; }
    columns.push(c.x, y0, c.z, c.y - 1.2 - y0);
    // Half of the crosshead that carries the deck, from the middle out over this column.
    const { b, reach } = c;
    if (reach) structure.beam([b.x, b.y - 1.85, b.z], [b.x + b.nx * reach, b.y - 1.75, b.z + b.nz * reach], 0.65, 0.5, 'concrete');
  }
}

/** Columns with a crosshead under bridges on land, where plan.js found room for them: one under a path, a pair under a road. */
function landSupports(decks, structure, columns, inWater) {
  for (const d of decks) {
    const wide = d.hw > 2.5, w = d.hw * 0.85;
    for (const { x, z, y, base, nx, nz, foot } of d.pts) {
      if (!foot) continue;
      for (const f of feet(d)) {
        const cx = x + nx * d.hw * f, cz = z + nz * d.hw * f, low = (inWater(cx, cz) ? Math.min(base, lowWater(base)) : base) - 0.8; // the river lies lower than the ground of the map there
        columns.push(cx, low, cz, y - low - 1.07); // up to the crosshead
      }
      for (const e of [-w, w]) structure.beam([x, y - 0.75, z], [x + nx * e, y - 0.62, z + nz * e], wide ? 0.5 : 0.32, wide ? 0.35 : 0.18, 'concrete');
    }
  }
}

/** The data has the towers as solid 107 m blocks across the roadway: flatten those, we draw real ones. */
function hideTowerBlocks(ctx, g) {
  const boxes = [], at = [];
  for (const b of ctx.buildings?.data ?? []) {
    if (b.h < 800) continue;
    const r = flatToXZArray(b.r[0]);
    const [u, v] = g.uv({ x: r[0], z: r[1] });
    if (Math.abs(v) > 40 || u < g.u0 - 150 || u > g.u1 + 150) continue;
    const xs = r.filter((_, i) => i % 2 === 0), zs = r.filter((_, i) => i % 2);
    at.push(u);
    boxes.push([Math.min(...xs) - 0.2, Math.max(...xs) + 0.2, Math.min(...zs) - 0.2, Math.max(...zs) + 0.2]);
  }
  if (!boxes.length) return at;
  /** Presses down what of these corners belongs to them. Says whether there was any. */
  ctx.buildings.press = (a) => {
    let any = false;
    for (const [x0, x1, z0, z1] of boxes) for (let i = 0; i < a.length; i += 3) if (a[i] > x0 && a[i] < x1 && a[i + 2] > z0 && a[i + 2] < z1) { a[i + 1] = -5; any = true; }
    return any;
  };
  // The buildings are still being made in a worker, or they come from files and are pressed down already.
  if (!ctx.buildings.near) ctx.background('bridge-towers', ctx.buildings.ready.then(() => ctx.buildings.group.traverse((m) => {
    const p = m.geometry?.attributes.position;
    if (!p || p.isInterleavedBufferAttribute || p.itemSize !== 3 || m.isInstancedMesh) return;
    if (ctx.buildings.press(p.array)) p.needsUpdate = true;
  })));
  return at;
}

/** Granite coping along the harbour, the moat and the canal, with mooring bollards in the harbour. */
const COPING = 0.35; // m, top of a quay wall above the street

function drawQuays(shore, structure, bollards, ground, deckAt, moorings, posts, stones, platforms, rocks) {
  const IN = FRONT, OUT = 0.5, BANK = 1.9; // BANK: m a natural bank reaches out into the water
  // Where two walls meet they share a mitre, or a slit would gape at the corner: per metre off the wall, x and z.
  const key = (x, z) => `${Math.round(x * 20)},${Math.round(z * 20)}`, starts = new Map(), ends = new Map();
  const all = [...shore.edges, ...shore.beyond], near = shore.edges.length;
  for (const e of all) if (e.p.low) { starts.set(key(e.ax, e.az), e); ends.set(key(e.bx, e.bz), e); }
  const mitre = (e, o) => {
    const k = o ? 1 + e.nx * o.nx + e.nz * o.nz : 0;
    return k > MITRE ? [(e.nx + o.nx) / k, (e.nz + o.nz) / k] : [e.nx, e.nz];
  };
  const walled = (e) => !['slope', 'bank', 'stones', 'wild', 'rock', 'sand', 'shingle'].includes(e.side) && (e.edge === 'parapet' || e.edge === 'quay' || (e.p.quay && e.g <= 4));
  const piecesOf = (e) => Math.max(1, Math.round(Math.hypot(e.bx - e.ax, e.bz - e.az) / (nearBommen(e.ax, e.az) || nearBommen(e.bx, e.bz) ? 0.6 : e.edge === 'deck' ? 4.5 : e.far && e.edge === 'quay' ? 2 : 8)));
  /** Does the quay's edge lie flush with the ground here: at Packhuskajen, and under the deck of the park on Ringön? */
  const lowEdge = (x, z) => onNewEdge(x, z) || byParkDeck(x, z);
  /** Does a pier begin at piece k of this edge, -1: the last one? The quay has no raised edge there. */
  const rootAt = (e, k) => {
    if (!e?.far || e.edge !== 'quay') return false;
    const n = piecesOf(e), at = (k + n) % n;
    return [0, 0.25, 0.5, 0.75, 1].some((t) => { const s = (at + t) / n; return platforms.at(e.ax + (e.bx - e.ax) * s - e.nx * 0.25, e.az + (e.bz - e.az) * s - e.nz * 0.25) !== null; });
  };
  /** How high rock may stand at a place: below a deck, also one it only reaches. */
  const roof = (x, z) => Math.min(...[[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].map(([a, b]) => (platforms.at(x + a, z + b) ?? Infinity) - 0.12));
  let run = 0;
  for (const [i, e] of all.entries()) {
    if (!e.p.low || e.off) continue; // off the height grid: farBanks() in outskirts.js
    const first = mitre(e, ends.get(key(e.ax, e.az))), last = mitre(e, starts.get(key(e.bx, e.bz)));
    const l = Math.hypot(e.bx - e.ax, e.bz - e.az), n = piecesOf(e);
    const dx = (e.bx - e.ax) / n, dz = (e.bz - e.az) / n, edgeTop = e.g + (e.edge === 'parapet' ? PARAPET : COPING), foot = lowWater(e.g) - 0.45, stone = walled(e) && (i < near || e.far), face = e.far ? 'pier' : 'granite';
    const wall = (o) => !!o && walled(o), beside = [wall(ends.get(key(e.ax, e.az))), wall(starts.get(key(e.bx, e.bz)))]; // does a wall go on at a, at b?
    if (e.side === 'slope') continue;
    if (e.side === 'bank') {
      drawBank(structure, [e.ax, e.az], [e.bx, e.bz], first, last, foot, ground, beside);
      continue;
    }
    if (e.side === 'stones') {
      drawStones(structure, stones, [e.ax, e.az], [e.bx, e.bz], first, last, ground, foot, beside, [IN, OUT, edgeTop]);
      continue;
    }
    if (['rock', 'sand', 'shingle'].includes(e.side)) {
      const end = (o) => (!o ? null : goesOn(e, o) ? 'same' : wall(o) ? 'wall' : null);
      drawFarShore(structure, rocks, e.side, [e.ax, e.az], [e.bx, e.bz], first, last, ground, foot, [end(ends.get(key(e.ax, e.az))), end(starts.get(key(e.bx, e.bz)))], [IN, OUT, edgeTop], roof);
      continue;
    }
    for (let k = 0; k < n; k++) {
      const ax = e.ax + dx * k, az = e.az + dz * k, bx = ax + dx, bz = az + dz;
      const under = [[ax, az], [bx, bz], [(ax + bx) / 2, (az + bz) / 2]].some(([x, z]) => deckAt(x, z)) && !besideBommen((ax + bx) / 2, (az + bz) / 2);
      const [pa, qa] = k ? [e.nx, e.nz] : first, [pb, qb] = k < n - 1 ? [e.nx, e.nz] : last;
      // i = towards the water, o = towards land, at both ends.
      const aix = ax - pa * IN, aiz = az - qa * IN, bix = bx - pb * IN, biz = bz - qb * IN;
      const aox = ax + pa * OUT, aoz = az + qa * OUT, box = bx + pb * OUT, boz = bz + qb * OUT;
      if (!stone) { // grass and earth down to the water, from the edge of the lawn
        const top = 0.02, ya = ground(ax, az), yb = ground(bx, bz);
        structure.quad(ax - pa * BANK, foot + 0.2, az - qa * BANK, bx - pb * BANK, foot + 0.2, bz - qb * BANK, bx + pb * top, yb + 0.02, bz + qb * top, ax + pa * top, ya + 0.02, az + qa * top, 'earth');
        structure.slope(1, 0);
        // Where a wall takes over, the bank shows its end.
        for (const [o, x, z, p, q, h] of [[!k && ends.get(key(ax, az)), ax, az, pa, qa, ya], [k === n - 1 && starts.get(key(bx, bz)), bx, bz, pb, qb, yb]]) if (o && walled(o)) {
          structure.quad(x + p * top, h + 0.02, z + q * top, x - p * BANK, foot + 0.2, z - q * BANK, x, foot, z, x, foot, z, 'earth');
          structure.slope(0.5, 1);
        }
        continue;
      }
      const pillared = e.edge === 'deck' && pillarQuay(e.mx, e.mz);
      if (pillared) {
        const beyond = [!k && ends.get(key(ax, az)), k === n - 1 && starts.get(key(bx, bz))].map((o) => (o && !pillarQuay(o.mx, o.mz) && o.side !== 'slope' ? o : null));
        drawPillarQuay(structure, pillared, [[ax, az], [bx, bz]], [[pa, qa], [pb, qb]], e.g, lowWater(e.g), beyond.some((o) => o?.side) ? e.g + KERB : edgeTop, beyond, [FRONT, OUT]); // beside loose stones there is no higher kerb
        run += l / n;
        if (run > 20) { run = 0; bollards.push(ax + e.nx * 0.3, e.g + KERB, az + e.nz * 0.3, 1); }
        continue;
      }
      if (e.edge === 'deck') {
        // A concrete slab with a low kerb; under it pillars, black water and the dark.
        const top = e.g + (under ? 0 : 0.12), low = e.g - 1, sea = lowWater(e.g), DEEP = 4;
        const cx = ax + pa * DEEP, cz = az + qa * DEEP, fx = bx + pb * DEEP, fz = bz + qb * DEEP;
        structure.quad(aix, top, aiz, bix, top, biz, box, top, boz, aox, top, aoz, 'slab');
        structure.quad(aix, low, aiz, bix, low, biz, bix, top, biz, aix, top, aiz, 'slab');
        structure.quad(aox, e.g - 0.1, aoz, box, e.g - 0.1, boz, box, top, boz, aox, top, aoz, 'slab');
        structure.quad(cx, low, cz, fx, low, fz, bix, low, biz, aix, low, aiz, 'shade');
        structure.quad(cx, sea, cz, fx, sea, fz, bix, sea, biz, aix, sea, aiz, 'shade');
        structure.quad(cx, sea, cz, fx, sea, fz, fx, low, fz, cx, low, cz, 'shade');
        const px = (ax + bx) / 2 + e.nx * 0.6, pz = (az + bz) / 2 + e.nz * 0.6;
        moorings.push(px, foot, pz, low - foot);
        run += l / n;
        if (run > 20 && !under) { run = 0; bollards.push(ax + e.nx * 0.3, top, az + e.nz * 0.3, 1); }
        continue;
      }
      if (e.side === 'wall' && !under) {
        const part = outside([ax, az], [bx, bz], [pa, qa], [pb, qb]);
        if (part) drawTownWall(structure, ...part, foot, e.g);
        continue;
      }
      if (under) { // below a bridge: the bare wall
        const face = e.side === 'wall' ? TOWN_FACE : IN, y = e.g - 0.05; // flush with the wall it carries on
        const [sx, sz, tx, tz] = [ax - pa * face, az - qa * face, bx - pb * face, bz - qb * face];
        structure.quad(sx, foot, sz, tx, foot, tz, tx, y, tz, sx, y, sz, 'granite');
        structure.quad(sx, y, sz, tx, y, tz, box, y, boz, aox, y, aoz, 'granite');
        continue;
      }
      const planks = planksAt((ax + bx) / 2, (az + bz) / 2);
      if (planks !== null) { drawPlankEdge(structure, [ax, az], [bx, bz], [pa, qa], [pb, qb], ground, foot, planks, [IN, OUT, edgeTop]); continue; }
      const steps = atSteps((ax + bx) / 2, (az + bz) / 2), deck = byParkDeck((ax + bx) / 2, (az + bz) / 2), flush = lowEdge((ax + bx) / 2, (az + bz) / 2);
      const root = rootAt(e, k);
      if (root) for (const [next, ix, iz, ox, oz] of [[k ? rootAt(e, k - 1) : rootAt(ends.get(key(ax, az)), -1), aix, aiz, aox, aoz], [k < n - 1 ? rootAt(e, k + 1) : rootAt(starts.get(key(bx, bz)), 0), bix, biz, box, boz]]) {
        if (!next) structure.quad(ix, e.g, iz, ox, e.g, oz, ox, edgeTop, oz, ix, edgeTop, iz, face); // the end of the raised edge beside it
      }
      const y = steps || root ? e.g + 0.03 : flush ? e.g + PROUD : edgeTop; // no raised stone at the head of steps
      if (steps) drawSteps(structure, [ax, az], [bx, bz], [e.nx, e.nz], { g: e.g, top: edgeTop, out: IN, foot }, posts);
      structure.quad(aix, foot, aiz, bix, foot, biz, bix, y, biz, aix, y, aiz, face);
      if (flush) {
        const beyond = [!k && ends.get(key(ax, az)), k === n - 1 && starts.get(key(bx, bz))];
        drawFlushEdge(structure, { ai: [aix, aiz], bi: [bix, biz], ao: [aox, aoz], bo: [box, boz], street: e.g, kerb: edgeTop, raised: beyond.map((o) => o && !lowEdge(o.mx, o.mz)) }, ground);
      } else {
        const ga = Math.min(e.g, ground(aox, aoz)) - 0.1, gb = Math.min(e.g, ground(box, boz)) - 0.1;
        structure.quad(aix, y, aiz, bix, y, biz, box, y, boz, aox, y, aoz, face);
        structure.quad(aox, ga, aoz, box, gb, boz, box, y, boz, aox, y, aoz, face);
      }
      run += l / n;
      if (e.p.harbour && run > 20 && !root && !deck && !atFence(ax, az)) { run = 0; bollards.push(ax + e.nx * 0.2, flush ? y - 0.02 : y, az + e.nz * 0.2, 1); }
    }
  }
}

/** data: flat [x, y, z, heightScale, ...] */
const SEEN = { 'kampe-balusters': 300, 'vasa-rivets': 35, 'vasa-brackets': 200, 'vasa-plaques': 250, 'vasa-rounds': 250, 'iron-bars': 90, 'iron-rings': 70, 'bridge-balusters': 250 }; // m: thinner than a pixel beyond that
function instances(ctx, group, name, geo, colour, data, stone = null) {
  const { THREE } = ctx, n = data.length / 4;
  if (!n) return;
  if (stone) {
    const { r, g, b } = new THREE.Color(colour), col = new Float32Array(geo.attributes.position.count * 4);
    for (let i = 0; i < col.length; i += 4) col.set([r, g, b, (COLUMN * 25) / 255], i);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
    // Tells the shader that this is round, and how far each corner is from the middle: the photo goes round it.
    const { position } = geo.attributes, way = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) way.set([Math.hypot(position.getX(i), position.getZ(i)), -1, 0], i * 3);
    geo.setAttribute('way', new THREE.BufferAttribute(way, 3));
  }
  const im = new THREE.InstancedMesh(geo, stone ?? (ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ color: colour, vertexColors: !!geo.attributes.color, roughness: 0.45, name }) : new THREE.MeshLambertMaterial({ color: colour, vertexColors: !!geo.attributes.color, name })), n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    m.makeScale(1, data[4 * i + 3], 1).setPosition(data[4 * i], data[4 * i + 1], data[4 * i + 2]);
    im.setMatrixAt(i, m);
  }
  if (SEEN[name]) im.userData.maxDist = SEEN[name];
  im.name = name; im.receiveShadow = name === 'bridge-balusters'; im.castShadow = name === 'bridge-columns'; // thin posts are not worth a shadow pass
  group.add(im);
}
