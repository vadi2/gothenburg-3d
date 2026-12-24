// Every highway carriageway has its hard shoulder on the right, its lines run on into those of the next road, and no grit lies on a lane. Needs no browser.
import { flatToXZArray } from '../src/core/geo.js';
import { roadTapers, tapered } from '../src/core/road-taper.js';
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
const pieces = tapers.flatMap(([s, ends]) => { const t = tapered(s, flatToXZArray(s.p), ends); return t.lines.map((lines, i) => ({ s, lines, half: (t.halves[i] + t.halves[i + 1]) / 2 })); });
check('nor where those lines slide to a new width', pieces.filter(({ lines, half }) => {
  const [left, right] = lines.filter((l) => !l.gap);
  return dirtyEdges(lines, half).some(([from]) => (from > 0 ? from < Math.max(right.off, right.to) : from > Math.min(left.off, left.to)));
}).map(({ s }) => at(s)), pieces.length);
if (failed) process.exit(1);
