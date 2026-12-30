// The hedges the city surveyed in its parks stand where they are: a path drawn wider than the real one moves a hedge a little aside, it does not take it away.
// With the real streets, without trees, lamps or houses. No browser or build needed: node tests/park-hedges.mjs
import { createRoadIndex } from '../src/core/road-index.js';
import { roadWidth } from '../src/core/road-width.js';
import { flatToXZArray } from '../src/core/geo.js';
import { place } from '../src/features/park-hedges.js';
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

const city = createRoadIndex();
for (const s of readLayer('roads').segments) if (s.t === 'road' && !s.tu) city.add({ xz: Float64Array.from(flatToXZArray(s.p)), width: roadWidth(s), bridge: !!s.br });

/** What the game makes of these lines ([x, z, ...], m) beside those roads. */
const hedges = (lines, roads) => {
  const ctx = { trees: { list: [] }, posts: [], stats: {}, blockedAt: () => false, nearestRoad: (...a) => roads.nearest(...a) };
  for (const job = place(ctx, lines); !job.next().done;);
  return ctx.hedges.filter((h) => !h.soft); // the soft ones are the labyrinth
};
const metres = (list) => list.reduce((sum, h) => sum + h.len - 0.1, 0); // each piece reaches 0.1 m into the next

const lines = readLayer('park-hedges').hedges.map(flatToXZArray), made = hedges(lines, city);
const long = lines.reduce((sum, p) => { for (let i = 0; i + 3 < p.length; i += 2) sum += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); return sum; }, 0);
check('Paths take away less than 8% of the surveyed hedges', long > 3000 && metres(made) > 0.92 * long, `${metres(made).toFixed()} of ${long.toFixed()} m stand`);
const onPath = made.filter((h) => [-0.5, 0, 0.5].some((t) => { const x = h.x + Math.sin(h.rot) * h.len * t, z = h.z + Math.cos(h.rot) * h.len * t, near = city.nearest(x, z, 8, (s) => !s.bridge); return near && near.dist < near.seg.width / 2 + 0.29; }));
check('and none of them stands on a path', !onPath.length, onPath.map((h) => `${h.x.toFixed(1)},${h.z.toFixed(1)}`).join(' ') || `${made.length} pieces`);

const one = createRoadIndex();
one.add({ xz: Float64Array.of(0, -50, 0, 50), width: 4 });
const beside = hedges([[1.5, -12, 1.5, 12]], one), across = hedges([[-12, 0, 12, 0]], one), middle = hedges([[0.4, -12, 0.4, 12]], one);
check('A hedge 1.5 m from the middle of a path 4 m wide moves to its edge, whole', Math.abs(metres(beside) - 24) < 0.1 && beside.every((h) => h.x > 2.3 && h.x < 2.5), `${metres(beside).toFixed(1)} m at ${beside[0]?.x.toFixed(2)}`);
check('one that a path crosses keeps a gap and stays in line', metres(across) > 16 && metres(across) < 20 && across.every((h) => h.z === 0), `${metres(across).toFixed(1)} of 24 m`);
check('and one in the middle of a path is left out', !middle.length, `${middle.length} pieces`);
process.exit(failed ? 1 : 0);
