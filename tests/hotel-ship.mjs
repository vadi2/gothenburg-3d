// The hotel ship at Gullbergskajen as it is drawn: afloat beside the quay, its landing on the quay, no small boat in its way, windows that look outwards.
// No browser or build needed: node tests/hotel-ship.mjs
import { readFileSync } from 'node:fs';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';
import { clearShips } from '../src/landmarks/afloat.js';
import { buildShip } from '../src/landmarks/ships.js';
import { openCity, readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.slice(0, 6).join('; ') : all})`); if (bad.length) failed++; };

const { buildings } = readLayer('buildings'), { water } = readLayer('water'), { segments } = readLayer('roads');
const ship = clearShips({ buildings, water, segments }).find((b) => b.n === 'Astoria');
check('The ship is there', ship ? [] : ['left out by afloat.js'], 'and no house in its place');
const flat = ship.r[0], outline = Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i] / 10, flat[2 * i + 1] / 10]);

let at = [0, 0, 0], panes = [], timber = [], skins = [];
const drawn = [], GLASS = { cabin: { g: 1 } };
const world = ([u, v, y]) => { const [e, n, a] = at, c = Math.cos(a), k = Math.sin(a); return [e + u * c - v * k, n + u * k + v * c, y]; };
const put = (...points) => drawn.push(...points.map(world));
const landing = buildShip({
  at: (...a) => { at = a; }, finish() {}, photo() {}, rope() {}, beam: (a, b) => put(a, b), poly: (p) => put(...p), grid: (rows, _, flip) => { rows.forEach((r) => put(...r)); skins.push([rows, flip]); }, railing: (ring, y) => put(...ring.map((p) => [...p, y])),
  box: (u0, u1, v0, v1, y0, y1) => { if (v0 < -9 && u1 - u0 > 9) timber.push(...[[u0, v0, y1], [u1, v1, y1], [u0 - 4.9, v0, y0], [u1 + 4.9, v1, y0]].map(world)); put([u0, v0, y0], [u1, v1, y1], [u0, v1, y0], [u1, v0, y1]); }, prism: (ring, y0, y1) => put(...ring.flatMap((p) => [[...p, y0], [...p, y1]])), loft: (levels) => levels.forEach(([ring, y]) => put(...ring.map((p) => [...p, y]))),
  quad: (a, b, c, d, k) => { put(a, b, c, d); if (k.g) panes.push([a, b, c]); },
}, ship, outline, GLASS);
check('Nothing is drawn at a broken place', drawn.filter((p) => !p.every(Number.isFinite)).map(String), `${drawn.length} points`);

const city = openCity({ buildings, segments, water }), wet = ([e, n]) => city.wetAt(e, -n);
const along = (ring) => ring.flatMap(([e, n], i) => { const [a, b] = ring[(i + 1) % ring.length], k = Math.ceil(Math.hypot(a - e, b - n)); return Array.from({ length: k }, (_, j) => [e + ((a - e) * j) / k, n + ((b - n) * j) / k]); });
const off = ([e, n], ring) => (pointInRing(e, n, ring.flat()) ? 0 : Math.sqrt(Math.min(...ring.map(([x, y], i) => distSqToSegment(e, n, x, y, ...ring[(i + 1) % ring.length])))));
const hull = drawn.filter(([, , y]) => y < 0.35); // the rows of the hull at and below the water, and nothing on the quay
check('She floats', [...hull, ...along(outline)].filter((p) => !wet(p)).map((p) => `on land at ${p.slice(0, 2).map(Math.round)}`), `${hull.length} points of the hull in the water`);
check('She lies where the map and the aerial photos have her', hull.filter((p) => off(p, outline) > 1).map((p) => `${off(p, outline).toFixed(1)} m outside the outline`), 'within a metre of her outline');
check('The landing stands on the quay', landing.flatMap((r) => r.filter((p) => off(p, outline) > 1.5 && wet(p)).map((p) => `in the water at ${p.map(Math.round)}`)), `${landing.length} outlines that stop the bike`);
check('The landing and both gangways stop the bike', [...(landing.length === 3 ? [] : [`${landing.length} outlines instead of 3`]), ...(timber.length === 4 ? [] : ['no timber deck']), ...timber.filter((p) => !landing[0] || off(p, landing[0]) > 0.05).map((p) => `not at ${p.slice(0, 2).map(Math.round)}`)], 'the outline covers the timber deck and its ramps');

const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url), 'utf8'));
const boats = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]).map((p) => [p, off(p, outline)]);
check('No small boat lies in her way', boats.filter(([, d]) => d < 10).map(([p, d]) => `${p.map(Math.round)}: ${d.toFixed(1)} m`), `the nearest ${Math.min(...boats.map(([, d]) => d)).toFixed(0)} m off, to its middle`);

// Panes in the long sides: the corners run counter-clockwise as seen from outside, or the game does not draw them.
const sides = panes.filter(([a, b]) => Math.abs(a[1]) > 5.8 && Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(a[0] - b[0]) > 0.1);
const inward = sides.filter(([a, b, c]) => -Math.sign((b[0] - a[0]) * (c[2] - b[2])) !== Math.sign(a[1]));
check('The windows are there and look outwards', [...(sides.length > 200 ? [] : [`only ${sides.length} panes`]), ...inward.map(([a]) => `at ${a[0].toFixed(1)} m along`)], `${sides.length} panes in the two sides`);
// The plates: four rows from under the water to the edge of the deck, seen from outside; two rows for the inside of the bulwark. As sculptor's grid() winds them.
const plates = skins.flatMap(([rows, flip]) => rows.slice(1).flatMap((up, r) => up.slice(1).map((c, i) => {
  const [a, b] = [rows[r][i], rows[r][i + 1]], across = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  return { u: a[0], bad: Math.abs(across) > 1e-3 && Math.sign(across) * (flip ? 1 : -1) * Math.sign(b[1] + a[1]) !== (rows.length === 4 ? 1 : -1) };
})));
check('Her plates look outwards', [...(plates.length > 100 ? [] : [`only ${plates.length}`]), ...plates.filter((p) => p.bad).map((p) => `at ${p.u.toFixed(1)} m along`)], `${plates.length} plates`);
process.exit(failed ? 1 : 0);
