// The wild shore of the basin in Frihamnen (src/bridges/frihamnen-shore.js), without a browser.
import { readFileSync } from 'node:fs';
import { buildShore } from '../src/bridges/shore.js';
import { planEdges } from '../src/bridges/edges.js';
import { drawStones } from '../src/bridges/slipway.js';
import { BUSHES, HEAPS, WILD, drawFields, drawShoreDeck, frihamnenDeck, frihamnenShore, toPaths, toWild, wildShore } from '../src/bridges/frihamnen-shore.js';
import { distSqToSegment, pointInRing } from '../src/core/geo.js';

let bad = 0;
const ok = (name, good, note = '') => { console.log(good ? 'ok  ' : 'FAIL', name, note); if (!good) bad++; };
const data = (n) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url)));
const pen = () => { const list = []; return { list, quad: (...a) => list.push({ kind: a.pop(), p: [0, 3, 6, 9].map((i) => a.slice(i, i + 3)) }) }; };
const { water } = data('water'), wet = (x, z) => water.some((w) => w.r && pointInRing(x * 10, -z * 10, w.r[0]) && !w.r.slice(1).some((h) => pointInRing(x * 10, -z * 10, h)));
const shore = buildShore(water, data('meta').extent_m, () => 0), { edges } = shore;
planEdges(shore, []);
const PATH_Y = Number(/PATH_Y = ([\d.]+)/.exec(readFileSync(new URL('../src/features/roads.js', import.meta.url), 'utf8'))[1]);

const of = (side) => edges.filter((e) => frihamnenShore(e.mx, e.mz) === side), long = (list) => list.reduce((l, e) => l + Math.hypot(e.bx - e.ax, e.bz - e.az), 0);
const stony = of('stones'), bank = of('wild'), deck = edges.filter((e) => frihamnenDeck(e.mx, e.mz));
ok('stones on about 160 m of shore, a wild bank on 260 m, a deck on 110 m', Math.abs(long(stony) - 160) < 20 && Math.abs(long(bank) - 260) < 20 && Math.abs(long(deck) - 110) < 15, [stony, bank, deck].map((l) => long(l).toFixed(0)).join(', '));
ok('no piece of shore is two things', !deck.some((e) => frihamnenShore(e.mx, e.mz)));
const east = edges.filter((e) => e.mx > -565 && e.mx < -440 && e.mz < -700 && e.mz > -1078 && wet(e.mx - 5, e.mz) && !wet(e.mx + 5, e.mz));
ok('the eastern quay of the basin keeps its wall', long(east) > 100 && east.every((e) => !frihamnenShore(e.mx, e.mz) && !frihamnenDeck(e.mx, e.mz)), `${long(east).toFixed(0)} m`);

const ground = pen(), stones = [];
const off = toPaths(data('roads').segments), laid = pen();
drawFields(ground, stones, () => 0, off); drawShoreDeck(laid, () => 0);
ok('the deck hides the paths on it', laid.list.length > 0 && laid.list.every((q) => q.p.every((p) => p[1] > PATH_Y)) && deck.every((e) => e.edge === 'deck'));
ok('no stone lies on a path', stones.every(([x, , z, s]) => off(x, z) >= s), `${stones.length} stones`);
ground.list.push(...laid.list);
const inland = ([x, , z]) => !wet(x, z) || edges.some((e) => distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz) < 1.2 ** 2);
ok('the fields and the deck lie on land', ground.list.every((q) => q.p.flat().every(Number.isFinite) && q.p.every(inland)), `${ground.list.length} pieces, ${ground.list.filter((q) => !q.p.every(inland)).length} in the water`);
const slope = pen(), sloping = [];
for (const e of stony) drawStones(slope, sloping, [e.ax, e.az], [e.bx, e.bz], [e.nx, e.nz], [e.nx, e.nz], () => 0, -2, [false, false], [0.12, 0.5, 0.1]);
ok('no more stones than a frame can bear', stones.length + sloping.length < 5000, `${stones.length} on land, ${sloping.length} on the slope`);

const by = HEAPS.flat().map(([ax, az, bx, bz, r]) => Math.min(...[0, 0.25, 0.5, 0.75, 1].map((t) => off(ax + (bx - ax) * t, az + (bz - az) * t))) - r);
ok('the slopes of slabs leave the paths free for a bike', by.every((d) => d > 0.5), by.map((d) => d.toFixed(1)).join(' '));

const middle = (r) => [r.reduce((s, v, i) => s + (i % 2 ? 0 : v), 0) * 2 / r.length, r.reduce((s, v, i) => s + (i % 2 ? v : 0), 0) * 2 / r.length];
ok('high grass and bushes stand ashore', [...WILD, ...BUSHES].every((r) => r.every((x, i) => i % 2 || inland([x, 0, r[i + 1]]))));
ok('grass grows in its outlines, not on the stones', WILD.every((r) => { const [x, z] = middle(r); return !pointInRing(x, z, r) || toWild(x, z) === 0; }) && toWild(-500, -1000) === Infinity && stones.filter(([x, , z]) => toWild(x, z) === 0).length < stones.length * 0.03, `${stones.filter(([x, , z]) => toWild(x, z) === 0).length} stones in it`);
const { trees } = data('trees'), bushy = (x, z) => BUSHES.some((r) => pointInRing(x, z, r));
const grown = Object.values(trees).flatMap((l) => l.flatMap((v, i) => (i % 2 ? [] : [[v / 10, -l[i + 1] / 10]]))).filter(([x, z]) => bushy(x, z));
ok('trees among the bushes, all on dry land', grown.length >= 20 && grown.every(([x, z]) => !wet(x, z)), `${grown.length}`);

const { moored } = JSON.parse(readFileSync(new URL('../src/features/boats.data.json', import.meta.url))), berths = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, -moored[4 * i + 2] / 10]);
const close = berths.filter(([x, z]) => [...stony, ...bank].some((e) => Math.hypot(e.mx - x, e.mz - z) < 10));
ok('no boat is moored by the stones or the bank', close.length > 0 && close.every(([x, z]) => wildShore(x, z)), `${close.length} left out, ${close.filter(([x, z]) => !wildShore(x, z)).map(([x, z]) => `${x},${z}`).join(' ')}`);
console.log(bad ? `${bad} failed` : 'all ok');
process.exit(bad ? 1 : 0);
