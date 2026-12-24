// What several scripts of the pipeline have to agree on: the painted ball court is a pitch with a fence and without parked cars, and the hills that
// are a wood (OVERGROWN in pipeline/crowns.py) are not bare rock as well. Fails when one of them was run again and the next one was not.
// And what the graves of three cemeteries look like, against photos.
// No browser or build needed: node tests/park-data.mjs
import { readLayer } from './lib/sense.mjs';

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const inside = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
const on = (x, y, { r }) => inside(x, y, r[0]) && !r.slice(1).some((h) => inside(x, y, h));

const [X, Y] = [26400, -25600]; // dm, the middle of the court
const court = readLayer('landuse').landuse.find((l) => l.c === 'pitch' && on(X, Y, l));
check('The painted court is a pitch', !!court, 'landuse.json');
const parked = readLayer('bays').rows.filter(([a, b, c, d]) => court && Array.from({ length: 51 }, (_, k) => k / 50).some((k) => on(a + (c - a) * k, b + (d - b) * k, court)));
check('No parking bays on it', !parked.length, `${parked.length} rows`);
const fences = readLayer('park-fences').fences.filter(({ p }) => p.some((_, i) => i % 2 === 0 && Math.hypot(p[i] - X, p[i + 1] - Y) < 300));
check('It has its fence', fences.some((f) => f.h === 30), `${fences.length} pieces`);

const { groves } = readLayer('trees'), { rocks } = readLayer('rocks');
for (const [name, x0, y0, x1, y1] of [['Guldheden', -800, -31900, 3200, -28400], ['1400, 2300', 13690, -23330, 14300, -22640], ['2630, 1640', 25770, -17840, 26870, -14980]]) {
  let wood = 0, both = 0;
  for (let x = x0; x < x1; x += 20) for (let y = y0; y < y1; y += 20) if (groves.some((g) => on(x, y, g))) { wood++; if (rocks.some((r) => on(x, y, r))) both++; }
  check(`The hill at ${name} is a wood, and no bare rock under it`, wood * 4 > 1500 && both <= wood * 0.02, `${wood * 4} m2 of wood, ${both * 4} m2 of it rock`);
}

// Seen on photos: which cemeteries have framed graves on gravel ("g"), frames in a lawn ("f") or stones in a lawn ("s").
const { cell, yards } = readLayer('cemetery-quarters'), LETTERS = { g: 'frames on gravel', f: 'frames in a lawn', s: 'stones in a lawn' };
for (const [name, x, z, kind, least] of [['Örgryte gamla kyrkogård', 1820, 958, 'g', 0.7], ['Östra kyrkogården', 2665, -809, 'g', 0.7], ['Stampens kyrkogård', 1324, -229, 's', 0.9]]) {
  const all = yards.filter((yard) => { const c = Math.floor((x - yard.x) / cell), r = Math.floor((z + yard.y) / cell); return (yard.rows[r]?.[c] ?? '.') !== '.'; }).flatMap(({ rows }) => rows.join('').replaceAll('.', '').split(''));
  const share = all.filter((k) => k === kind).length / all.length;
  check(`${name}: ${LETTERS[kind]}`, share >= least, `${Math.round(share * 100)}% of it`);
}
process.exit(failed ? 1 : 0);
