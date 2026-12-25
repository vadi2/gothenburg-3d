// pipeline/missing_houses.py runs on the city as it is: a second run changes nothing, a house that is taken out comes back, and one that was drawn anew since stays as it is.
// Needs no browser: node tests/missing-houses.mjs. If the first line fails, the script says which house of pipeline/missing_houses.json is in the way.
// run-all: 10 s
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

let bad = 0;
const check = (what, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : ` ${more}`}`); };
const pipeline = resolve(process.env.PIPELINE ?? 'pipeline'), dir = mkdtempSync(join(tmpdir(), 'missing-houses-')), file = join(dir, 'buildings.json');
const run = () => { const r = spawnSync('python3', ['-I', join(pipeline, 'missing_houses.py'), dir], { encoding: 'utf8' }); return { ok: r.status === 0, says: `${r.stdout}${r.stderr}`.trim() }; };
const read = () => readFileSync(file, 'utf8'), at = (city, r) => city.buildings.findIndex((b) => String(b.r[0]) === String(r));
try {
  copyFileSync('public/data/buildings.json', file);
  const first = run(), once = read();
  check('it runs to its end', first.ok, first.says);
  const second = run();
  check('a second run adds no house and changes nothing', second.ok && /^0 houses added/m.test(second.says) && read() === once, second.says);

  const { houses } = JSON.parse(readFileSync(join(pipeline, 'missing_houses.json'), 'utf8')), city = JSON.parse(once);
  const { r } = houses.find((h) => !h.for && at(city, h.r) >= 0), i = at(city, r), house = city.buildings[i];
  city.buildings.splice(i, 1);
  writeFileSync(file, JSON.stringify(city));
  const back = run();
  check('a house that is missing is added', back.ok && at(JSON.parse(read()), r) >= 0, back.says);

  city.buildings.splice(i, 0, { ...house, r: [r.map((v, k) => v + (k === 0 ? 5 : 0))] }); // one corner half a metre further on
  writeFileSync(file, JSON.stringify(city));
  const anew = run(), after = JSON.parse(read());
  check('one that was drawn anew counts as done, and the run goes on', anew.ok && anew.says.includes('is there already') && at(after, r) < 0 && after.buildings.length === city.buildings.length, anew.says);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
