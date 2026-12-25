// pipeline/missing_houses.py runs on the city as it is: a second run changes nothing, a house that is taken out comes back, and one that was drawn anew or cut in two since stays as it is.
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
const size = (r) => Math.abs(r.reduce((sum, v, k) => sum + (k % 2 ? -v * r[(k + 1) % r.length] : v * r[(k + 3) % r.length]), 0)) / 2; // dm2
try {
  copyFileSync('public/data/buildings.json', file);
  const first = run(), once = read();
  check('it runs to its end, and every house of the list is there', first.ok && /^0 houses added/m.test(first.says), first.says);
  const second = run();
  check('a second run adds no house and changes nothing', second.ok && /^0 houses added/m.test(second.says) && read() === once, second.says);

  const { houses } = JSON.parse(readFileSync(join(pipeline, 'missing_houses.json'), 'utf8')), city = JSON.parse(once);
  const { r } = houses.find((h) => !h.for && h.r.length === 8 && size(h.r) > 5000 && at(city, h.r) >= 0), i = at(city, r), house = city.buildings[i];
  city.buildings.splice(i, 1);
  writeFileSync(file, JSON.stringify(city));
  const back = run();
  check('a house that is missing is added', back.ok && at(JSON.parse(read()), r) >= 0, back.says);

  /** The city with these outlines in place of the house, after a run. */
  const instead = (rings) => {
    writeFileSync(file, JSON.stringify({ ...city, buildings: [...city.buildings.slice(0, i), ...rings.map((ring) => ({ ...house, r: [ring] })), ...city.buildings.slice(i)] }));
    const { ok, says } = run(), after = JSON.parse(read());
    return { ok, says, same: at(after, r) < 0 && after.buildings.length === city.buildings.length + rings.length };
  };
  const between = (a, b) => [0, 1].map((k) => Math.round((r[2 * a + k] + r[2 * b + k]) / 2)), [m, n] = [between(0, 1), between(2, 3)]; // it has four corners
  const anew = instead([r.map((v, k) => v + (k === 0 ? 5 : 0))]); // one corner half a metre further on
  check('one that was drawn anew counts as done, and the run goes on', anew.ok && anew.same && anew.says.includes('is there already'), anew.says);
  const cut = instead([[...m, r[2], r[3], r[4], r[5], ...n], [...m, ...n, r[6], r[7], r[0], r[1]]]);
  check('so does one that was cut in two', cut.ok && cut.same && cut.says.includes('is there already'), cut.says);
  const [x, y] = [0, 1].map((k) => Math.round((r[k] + r[k + 2] + r[k + 4] + r[k + 6]) / 4)), d = Math.round(Math.sqrt(size(r) * 0.3) / 2);
  const corner = instead([[x - d, y - d, x + d, y - d, x + d, y + d, x - d, y + d]]);
  check('with something small in the middle of it, the run stops and says so', !corner.ok && corner.same && corner.says.includes('look again'), corner.says);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
