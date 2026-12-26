// Every highway carriageway has its hard shoulder on the right, its lines run on into those of the next road, and no grit lies on a lane. Needs no browser.
// run-all: 1 s
import { flatToXZArray } from '../src/core/geo.js';
import { roadTapers, tapered, widthChanges } from '../src/core/road-taper.js';
import { dirtyEdges, isHighway, linesOf, roadWidth } from '../src/core/road-width.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, bad, of) => { const ok = of > 20 && !bad.length; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${bad.length} of ${of} wrong)`, ...bad.slice(0, 5)); if (!ok) failed++; };
const edges = (s) => linesOf(s).filter((l) => !l.gap).map((l) => l.off), near = (a, b) => Math.abs(a - b) < 0.01, at = (s) => `${s.c} ${s.p[0] / 10},${-s.p[1] / 10}`;
const { segments } = readLayer('roads'), highways = segments.filter((s) => s.t === 'road' && isHighway(s));

check('half a metre of asphalt left of the lanes, and at least as much on the right', highways.filter((s) => {
  const [left, right] = edges(s), half = roadWidth(s) / 2;
  return !near(left + half, 0.5) || half - right < 0.49;
}).map(at), highways.length);
check('a shoulder of 1.5 m where the road is wide enough', highways.filter((s) => roadWidth(s) === 9 && !near(roadWidth(s) / 2 - edges(s)[1], 1.5)).map(at), highways.filter((s) => roadWidth(s) === 9).length);
check('grit only outside the edge lines', highways.filter((s) => {
  const [left, right] = edges(s), half = roadWidth(s) / 2;
  return dirtyEdges(linesOf(s), half).some(([from, to]) => (to > 0 ? from < right : from > left) || !near(Math.abs(to), half));
}).map(at), highways.length);
const tapers = [...roadTapers(segments)];
check('edge lines meet those of the next road where the width changes', tapers.filter(([s, ends]) => {
  const { lines } = tapered(s, flatToXZArray(s.p), ends), solid = (l) => l.filter((q) => !q.gap);
  return ends.some((o, end) => o && !edges(o).every((e, i) => near(e, end ? solid(lines.at(-1))[i].to : solid(lines[0])[i].off)));
}).map(([s]) => at(s)), tapers.length);
// Where one highway ends and exactly one other begins, a ramp beside it or not. Between two tunnels nobody sees it.
const from = Map.groupBy(highways, (s) => `${s.p.slice(0, 2)}`), into = Map.groupBy(highways, (s) => `${s.p.slice(-2)}`), sloped = new Map(tapers);
const goesOn = [...into].filter(([k, a]) => a.length === 1 && from.get(k)?.length === 1).map(([k, [a]]) => [a, from.get(k)[0]]).filter(([a, b]) => Math.abs(roadWidth(a) - roadWidth(b)) >= 0.3 && !(a.tu && b.tu));
check('no square step where a highway goes on in another width', goesOn.filter(([a, b]) => sloped.get(a)?.[1] !== b && sloped.get(b)?.[0] !== a).map(([, b]) => at(b)), goesOn.length);
const pieces = tapers.flatMap(([s, ends]) => { const t = tapered(s, flatToXZArray(s.p), ends); return t.lines.map((lines, i) => ({ s, lines, half: (t.halves[i] + t.halves[i + 1]) / 2 })); });
check('nor where those lines slide to a new width', pieces.filter(({ lines, half }) => {
  const [left, right] = lines.filter((l) => !l.gap);
  return dirtyEdges(lines, half).some(([from]) => (from > 0 ? from < Math.max(right.off, right.to) : from > Math.min(left.off, left.to)));
}).map(({ s }) => at(s)), pieces.length);
// From the roundabout at Herkulesgatan three lanes come up, then two go on and one turns off.
const forks = widthChanges(segments).filter(({ branch }) => branch && !branch.s.tu).map(({ wide, slim, branch }) => [branch, branch === slim ? wide : slim]);
check('where a ramp forks, the lanes that go on begin at its full width', forks.filter(([{ s, end }, stem]) => {
  const ends = sloped.get(s);
  return ends?.[end] !== stem.s || !near(tapered(s, flatToXZArray(s.p), ends).halves.at(end ? -1 : 0), roadWidth(stem.s) / 2);
}).map(([{ s }]) => at(s)), forks.length);
const ramps = segments.filter((s) => s.t === 'road' && s.sc === 'link' && s.ln > 1);
check('a ramp of several lanes has a line between them, and room for each', ramps.length < 80 ? [`only ${ramps.length}`] : ramps.filter((s) => linesOf(s).filter((l) => l.gap).length !== s.ln - 1 || roadWidth(s) / s.ln < 3.3).map(at), ramps.length);
if (failed) process.exit(1);
