// A yacht harbour as it is drawn: boats in the water, clear of each other, of the piers one can ride on and of the booms, each within reach of a pier or the quay.
// Used by bommen-marina.mjs and lindholmen-yachts.mjs. No browser or build needed.
import { readFileSync } from 'node:fs';
import { planPiers } from '../../src/bridges/piers.js';
import { distSqToSegment, pointInRing } from '../../src/core/geo.js';
import { openCity, readLayer } from './sense.mjs';

/** model: as in landmarks-river.js; table: its booms [x, z, x, z]; within(x, z): the area the map's own boats leave; names: what those are called in the features; least: how many ropes at least; count: how many piers; others: outlines that must keep 2 m off; quay: some lie along the shore instead of a pier; loose: how many, the last ones, need no rope. Returns how many checks failed. */
export function checkMarina({ model, table, within, names, least, count, others = [], quay = false, loose = 0 }) {
  let failed = 0;
  const check = (name, bad, all) => { console.log(`${bad.length ? 'FAIL' : 'ok  '} ${name} (${bad.length ? bad.join('; ') : all})`); if (bad.length) failed++; };
  const along = (ring) => ring.flatMap(([x, y], i) => { const [a, b] = ring[(i + 1) % ring.length], k = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) * 4)); return Array.from({ length: k }, (_, j) => [x + ((a - x) * j) / k, y + ((b - y) * j) / k]); });
  const away = ([e, n], ring) => (pointInRing(e, n, ring.flat()) ? 0 : Math.sqrt(Math.min(...ring.map(([x, y], i) => distSqToSegment(e, n, x, y, ...ring[(i + 1) % ring.length])))));
  const gap = (a, b) => Math.min(...along(a).map((p) => away(p, b)), ...along(b).map((p) => away(p, a)));
  const m2 = (d) => `${d.toFixed(2)} m`;

  let at = [0, 0, 0];
  const ropes = [], beams = [], panes = [], fast = []; // fast: where any rope ends, in the world
  const drawing = { windows: (ring, low, high) => { panes.push(high - low); return []; }, at: (...a) => { at = a; }, rope: (a, b) => { fast.push([a, b].map(([u, v]) => [at[0] + u * Math.cos(at[2]) - v * Math.sin(at[2]), at[1] + u * Math.sin(at[2]) + v * Math.cos(at[2])])); if (!at.some(Boolean)) ropes.push([a, b]); }, beam: (a, b) => { if (!at.some(Boolean)) beams.push([a, b]); } }; // in the world, not in a boat's own frame
  const all = model.build(new Proxy(drawing, { get: (d, k) => d[k] ?? (() => []) })), { wetAt } = openCity({ buildings: [], segments: [], water: readLayer('water').water });
  const mid = (r) => r[0].map((_, k) => r.reduce((t, p) => t + p[k], 0) / r.length), name = (i) => `${i + 1} at ${mid(all[i]).map((v) => v.toFixed(0))}`;
  check('Everything lies in the water', all.flatMap((r, i) => { const n = along(r).filter(([e, m]) => !wetAt(e, -m)).length; return n ? [`${name(i)}: ${n} places on land`] : []; }), `${all.length} boats and floating houses`);
  const pairs = all.flatMap((a, i) => all.slice(i + 1).map((b, j) => [`${name(i)} and ${name(i + 1 + j)}`, gap(a, b)]));
  check('None touches another', pairs.filter(([, d]) => d < 0.3).map(([n, d]) => `${n}: ${m2(d)}`), `at least ${m2(Math.min(...pairs.map(([, d]) => d)))} apart`);
  const shore = { inWater: (x, z) => !!wetAt(x, z) }, near = planPiers(readLayer('furniture').lines, shore, () => null, () => 0).filter(({ edge }) => within(edge[0], edge[1]));
  const piers = near.map(({ edge }) => Array.from({ length: edge.length / 2 }, (_, i) => [edge[2 * i], -edge[2 * i + 1]]));
  const jetty = all.map((r) => Math.min(...piers.map((p) => gap(r, p)))), toLand = (r) => { let d = 0; while (d < 6 && along(r).every(([e, n]) => [0, 1, 2, 3, 4, 5, 6, 7].every((k) => wetAt(e + d * Math.cos((k * Math.PI) / 4), -(n + d * Math.sin((k * Math.PI) / 4)))))) d += 0.25; return d; };
  const reach = all.map((r, i) => (quay && jetty[i] > 3 ? Math.min(jetty[i], toLand(r)) : jetty[i]));
  check('None lies in a pier', jetty.flatMap((d, i) => (d < 0.1 ? [`${name(i)}: ${m2(d)}`] : [])), `${piers.length} piers, the nearest ${m2(Math.min(...jetty))} off`);
  check(`Each is within reach of one${quay ? ', or of the quay' : ''}`, reach.flatMap((d, i) => (d > 3 ? [`${name(i)}: ${m2(d)}`] : [])), `at most ${m2(Math.max(...reach))}`);
  check('Only its own piers lie in it', piers.length === count ? [] : [`${piers.length} instead of ${count}`], `${count}`);
  check('The piers are of concrete', near.filter((p) => p.colour !== 'pier').map((p) => `at ${p.edge.slice(0, 2)}`), `${near.length}`);
  const booms = table.map(([a, b, c, d]) => [[a, -b], [c, -d]]), hit = booms.flatMap((b, i) => all.map((r, j) => [`boom ${i + 1} at ${b[0]} and ${name(j)}`, gap(b, r)]));
  check('No boom runs into a boat', hit.filter(([, d]) => d < 0.15).map(([n, d]) => `${n}: ${m2(d)}`), `${booms.length} booms, at least ${m2(Math.min(...hit.map(([, d]) => d)))}`);
  const ends = booms.map(([a, b]) => [Math.min(...piers.map((p) => away(a, p))), Math.min(...piers.map((p) => away(b, p)))]);
  check('Booms start at a pier and end in open water', ends.flatMap(([a, b], i) => (a > 1.6 || b < 1 ? [`boom ${i + 1} at ${booms[i][0]}: ${m2(a)}, ${m2(b)}`] : [])), `${booms.length}`);
  const onPier = ([e, n]) => piers.some((p) => pointInRing(e, n, p.flat())), upright = ([a, b]) => a[0] === b[0] && a[1] === b[1], legs = beams.filter((b) => upright(b) && b[0][2] < 0), poles = beams.filter((b) => !upright(b) && b[0][2] > 0.2);
  check('Every boom hangs on two legs at its pier', legs.length === 2 * booms.length ? legs.filter(([a]) => !onPier(a)).map(([a]) => `leg at ${a.slice(0, 2).map((v) => v.toFixed(1))}`) : [`${legs.length} legs`], `${legs.length} legs`);
  check('Its parts are where the table has it', booms.flatMap((b, i) => { const own = poles.slice(3 * i, 3 * i + 3), knee = own[2]?.[0]; return own.length === 3 && gap(b, [knee, own[2][1]]) < 0.01 && Math.hypot(knee[0] - b[0][0], knee[1] - b[0][1]) < 2 && own.slice(0, 2).every(([, q]) => q[0] === knee[0] && q[1] === knee[1]) ? [] : [`boom ${i + 1}`]; }), `${poles.length} beams`);
  const posts = /* the deck is 1.78 m over the water */ beams.filter((b) => upright(b) && b[0][2] > 0).map(([a]) => a), kerb = (p) => (onPier(p) ? Math.min(...piers.flatMap((q) => (pointInRing(p[0], p[1], q.flat()) ? q.map(([x, y], i) => Math.sqrt(distSqToSegment(p[0], p[1], x, y, ...q[(i + 1) % q.length]))) : []))) : 9);
  check('Mooring posts stand on their pier, by its edge', posts.length ? posts.filter((p) => kerb(p) > 0.7 || p[2] > 1.78).map((p) => `${p.slice(0, 2).map((v) => v.toFixed(1))}: ${m2(kerb(p))} in`) : ['none'], `${posts.length}`);
  check('Windows have a height', panes.filter((h) => h < 0.1).map(m2), `${panes.length}, the lowest ${m2(Math.min(...panes))}`);
  check('Mooring ropes end on a pier', ropes.length >= least ? ropes.filter(([, b]) => !onPier(b)).map(([, b]) => `${b.map((v) => v.toFixed(1))}`) : [`only ${ropes.length} ropes`], `${ropes.length} ropes`);
  const ashore = ([e, n]) => onPier([e, n]) || !wetAt(e, -n), held = all.map((r) => fast.filter(([a, b]) => away(a, r) < 0.8 && ashore(b)).length);
  check('Every boat is made fast', held.slice(0, all.length - loose).flatMap((n, i) => (n ? [] : [name(i)])), `${held.reduce((a, b) => a + b, 0)} ropes ashore`);
  const text = (f) => readFileSync(new URL(`../../src/features/${f}.js`, import.meta.url), 'utf8').replace(/^import .*$/gm, '');
  check('The game draws it and leaves the small boats out', [...(text('landmarks-river').includes(names[0]) ? [] : ['landmarks-river.js']), ...(text('boats').includes(`!${names[1]}(`) ? [] : ['boats.js'])], 'landmarks-river.js and boats.js');
  if (others.length) {
    const ships = Math.min(...others.flatMap((p) => all.map((r) => gap(p, r))));
    check('The passenger boats keep their room', ships < 2 ? [m2(ships)] : [], m2(ships));
  }
  const { loop, ferries, moored } = JSON.parse(readFileSync('src/features/boats.data.json', 'utf8'));
  const course = Math.min(...[loop, ...ferries].flatMap(({ p }) => all.flatMap((r) => r.map(([e, n]) => { let d = Infinity; for (let i = 2; i < p.length; i += 2) d = Math.min(d, distSqToSegment(e, n, p[i - 2] / 10, p[i - 1] / 10, p[i] / 10, p[i + 1] / 10)); return Math.sqrt(d); }))));
  check('Tours and ferries pass well clear', course < 8 ? [m2(course)] : [], m2(course));
  const small = Array.from({ length: moored.length / 4 }, (_, i) => [moored[4 * i + 1] / 10, moored[4 * i + 2] / 10]).filter(([e, n]) => !within(e, -n)).map((p) => Math.min(...all.map((r) => away(p, r))));
  check('No small boat of the map is left in their way', small.filter((d) => d < 4).map(m2), `the nearest ${m2(Math.min(...small))} off`);
  return failed;
}
