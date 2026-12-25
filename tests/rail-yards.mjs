// The ground of the railway yards is stone, as on the city's aerial photo, not lawn or slabs, and the stone keeps off what the photo shows green or cannot show.
// Usage: node tests/rail-yards.mjs   (a second, no browser)
import { flatToXZArray, pointInRing } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const { landuse } = readLayer('landuse'), { segments } = readLayer('roads');
const on = (x, z, l) => l.r.reduce((n, r) => n + pointInRing(x, z, flatToXZArray(r)), 0) % 2 === 1;
const stone = landuse.filter((l) => l.yard === 8 && l.c === 'bare'), other = landuse.filter((l) => l.yard !== 8 && ['grass', 'asphalt', 'garden', 'plaza', 'court'].includes(l.c));
const at = (list) => ([x, z]) => list.some((l) => on(x, z, l));

// Between the tracks at Olskroken and up to Gamlestads torg; the yards at Sävenäs and on Hisingen, before the Central Station, and the line to Mölndal.
const YARDS = [[1960, -1440], [2000, -1420], [1820, -1360], [2110, -1640], [2262, -1880], [2215, -1960], [3695, -2063], [640, -2040], [-73, -1899], [718, -303], [1996, 2099]];
const lost = YARDS.filter((p) => !at(stone)(p) || at(other)(p));
check(!lost.length, `stone, and nothing else on it, at ${YARDS.length} places between tracks${lost.map((p) => ` ${p}`)} (if not: run pipeline/rail_yards.py again)`);
// Under a viaduct that stands alone, a wood beyond the edge of the photo, and lawns the photo shows in the yards at Sävenäs and on Hisingen.
const GREEN = [[1560, -1050], [3000, 4090], [3006, -1993], [-131, -1788]];
const covered = GREEN.filter(at(stone));
check(!covered.length, `no stone at ${GREEN.length} green places${covered.map((p) => ` ${p}`)}`);
// Without a gauge a track gets no deck: it lay on the ground under the viaduct at Olskroken.
const under = segments.filter((s) => s.t === 'rail' && s.c === 'unknown' && !s.tu && s.bs && Math.hypot(s.p[0] / 10 - 1950, s.p[1] / 10 - 1450) < 600);
check(!under.length, `the tracks on the viaduct at Olskroken have a gauge, all but ${under.length} (if not: run pipeline/planned_tracks.py again)`);
process.exit(bad ? 1 : 0);
