// The tool that merges the map layers in the middle of a git merge (pipeline/merge_layers.py) loses nothing without saying so.
// Usage: node tests/merge-layers.mjs. No browser and no build: small made-up cities in a repository of their own, a few seconds.
// run-all: 3 s
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const pipeline = process.env.PIPELINE ?? resolve('pipeline'); // run-all.mjs starts a test in a copy without that folder
const dir = mkdtempSync(join(tmpdir(), 'merge-layers-')), env = { ...process.env };
for (const k of Object.keys(env)) if (k.startsWith('GIT_')) delete env[k]; // of the repository this may run in
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: dir, env, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
const git = (...args) => run('git', '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...args);
let bad = 0;
const check = (what, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `\n     ${more}`}`); };

const house = (x, more = {}, w = 100) => ({ r: [[x, 0, x + w, 0, x + w, 100, x, 100]], h: 30, c: 'house', ...more });
const write = (layer, obj) => execFileSync('python3', ['-I', '-c', 'import json, sys; sys.path.insert(0, sys.argv[1]); import pack; pack.write_layer(sys.argv[2], json.load(sys.stdin))',
  pipeline, join(dir, `public/data/${layer}.json`)], { input: JSON.stringify(obj) });
const read = (layer) => JSON.parse(readFileSync(join(dir, `public/data/${layer}.json`), 'utf8'));
const tool = () => { const r = spawnSync('python3', ['-I', join(pipeline, 'merge_layers.py')], { cwd: dir, env, encoding: 'utf8' }); return { code: r.status, says: r.stdout + r.stderr }; };

/** Commits base, then ours and theirs beside it, merges, and runs the tool where git sees a conflict. */
function merge(layer, base, ours, theirs) {
  git('checkout', '-q', '--orphan', 'base');
  write(layer, base); git('add', '-A'); git('commit', '-q', '-m', 'base');
  git('branch', '-f', 'ours'); git('branch', '-f', 'theirs');
  for (const [name, obj] of [['theirs', theirs], ['ours', ours]]) { git('checkout', '-q', name); write(layer, obj); git('commit', '-qam', name); }
  const conflict = spawnSync('git', ['merge', '-q', '--no-commit', 'theirs'], { cwd: dir, env: { ...env, GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid' } }).status !== 0;
  const got = conflict ? tool() : { code: 0, says: '(git merged it)' };
  if (got.says.includes('Traceback')) throw new Error(got.says);
  const out = read(layer);
  git('add', '-A'); git('commit', '-qm', 'merged', '--allow-empty'); git('checkout', '-q', '--detach'); git('branch', '-qD', 'base');
  return { ...got, conflict, out };
}
const NOTHING = 'Nothing lost on either side.';
/** want: the houses that come out; note: what the tool has to say (none: that nothing is lost). */
function houses(what, base, ours, theirs, want, ...note) {
  const { code, conflict, says, out } = merge('buildings', { buildings: base }, { buildings: ours }, { buildings: theirs });
  const ok = conflict && code === (note.length ? 1 : 0) && isDeepStrictEqual(out.buildings, want) && (note.length ? note.every((n) => says.includes(n)) && !says.includes(NOTHING) : says.includes(NOTHING));
  check(what, ok, `conflict ${conflict}, exit ${code}\n${says}\n${out.buildings.map((b) => JSON.stringify(b)).join('\n')}`);
}

try {
  mkdirSync(join(dir, 'public/data'), { recursive: true });
  run('git', 'init', '-q');
  const [A, B, C, D] = [0, 200, 400, 600].map((x) => house(x)), NEW = house(50000, { h: 50 });
  const halves = (x, w = 50) => [house(x, {}, w), house(x + w, { new: 1 }, 100 - w)];
  const [B1, B2] = halves(200), [C1, C2] = halves(400), [M1, M2] = halves(400, 60);

  houses('two fields of one house', [A, B, C], [A, { ...B, h: 40 }, C], [A, { ...B, ro: 'hip' }, C], [A, { ...B, h: 40, ro: 'hip' }, C]);
  houses('one field with two values: main\'s stays', [A, B, C], [A, { ...B, h: 40 }, C], [A, { ...B, h: 50 }, C], [A, { ...B, h: 50 }, C], 'another value for h');
  houses('a house cut here, its neighbour changed on main', [A, B, C, D], [A, B1, B2, C, D], [A, B, { ...C, h: 44 }, D], [A, B1, B2, { ...C, h: 44 }, D]);
  houses('a house cut here, and changed on main', [A, B, C], [A, B1, B2, C], [A, { ...B, h: 40 }, C], [A, B1, B2, C], 'what main changed on it is gone');
  houses('both add the same house, with other fields', [A, D], [A, { ...B, h: 50, ro: 'hip' }, D], [A, { ...B, h: 99 }, D], [A, { ...B, h: 99, ro: 'hip' }, D], 'another value for h');
  houses('both add a house, each its own', [A, D], [A, NEW, D], [A, B, D], [A, { ...NEW, new: 1 }, B, D]);
  houses('taken away here, changed on main', [A, B, D], [A, D], [A, { ...B, h: 77 }, D], [A, D], 'what main changed on it is gone');
  houses('taken away here, cut on main', [A, C, D], [A, D], [A, M1, M2, D], [A, M1, M2, D], 'this piece of main\'s stays');
  houses('changed here, cut on main', [A, C, D], [A, { ...C, h: 77 }, D], [A, M1, M2, D], [A, M1, M2, D], 'changed here, but main cut it');
  houses('two neighbours cut here, one of them on main as well', [A, B, C, D], [A, B1, B2, C1, C2, D], [A, B, M1, M2, D], [A, B1, B2, M1, M2, D], '2 x cut, moved or built here');
  houses('both cut the same house, and a house far away is new here', [A, C, D], [A, C1, C2, NEW, D], [A, M1, M2, D], [A, { ...NEW, new: 1 }, M1, M2, D], '2 x cut, moved or built here');
  houses('both take a house away, and a house far away is new here', [A, B, C, D], [{ ...A, h: 5 }, B, NEW, D], [A, { ...B, h: 6 }, D], [{ ...A, h: 5 }, { ...B, h: 6 }, { ...NEW, new: 1 }, D]);
  houses('a piece marked new does not take the first one\'s place', [A, B, C], [A, B2, B1, C], [A, { ...B, h: 41 }, C], [A, B1, B2, C], 'what main changed on it is gone');

  const B0 = { ...B, new: 1 }, ring = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];
  houses('a house that was marked new keeps the mark when it is drawn again', [A, B0, C, D], [A, { ...B0, r: [ring(200, 0, 98, 100)] }, C, D], [A, B0, { ...C, h: 44 }, D], [A, { ...B0, r: [ring(200, 0, 98, 100)] }, { ...C, h: 44 }, D]);
  houses('both build the same house, a little apart', [A, D], [A, B, D], [A, { ...B, r: [ring(203, 0, 100, 100)] }, D], [A, { ...B, new: 1 }, { ...B, r: [ring(203, 0, 100, 100)] }, D], 'one too many');
  const L = (e) => ({ ...B, r: [[200, 0, 400 + e, 0, 400 + e, 60, 260, 60, 260, 300, 200, 300]] }), S = (e) => ({ ...B, r: [ring(280, 130, 60 + e, 60)] }), X = house(2000), Y = house(3000);
  houses('a house in the notch of an L, both drawn again', [A, L(0), X, S(0), Y], [A, L(5), X, S(5), Y], [{ ...A, h: 5 }, L(0), { ...X, h: 6 }, S(0), { ...Y, h: 7 }], [{ ...A, h: 5 }, L(5), { ...X, h: 6 }, S(5), { ...Y, h: 7 }]);
  const row = Array.from({ length: 30 }, (_, i) => house(i * 200)), up = (h) => row.map((b) => ({ ...b, h }));
  houses('more losses than fit on the screen', row, up(40), up(50), up(50), '30 x another value for h', 'and 20 more, all of them in');
  check('the full list of them is in a file', readFileSync(join(dir, '.git/merge-layers.txt'), 'utf8').split('\n').length === 31);
  const shop = (...rows) => ({ places: rows }), cafes = merge('places', shop([0, 0, 'cafe', 'A']), shop([0, 0, 'bar', 'A']), shop([0, 0, 'cafe', 'B']));
  check('one shop changed on both sides', cafes.code === 1 && cafes.says.includes('one too many'), cafes.says);

  const road = (z) => ({ t: 'road', c: 'residential', p: [0, z, 1000, z] }), roads = merge('roads', { segments: [road(9000)] }, { segments: [road(0), road(9000)] }, { segments: [road(3), road(500), road(9000)] });
  check('one road built on both sides, a little apart', roads.conflict && roads.code === 1 && roads.says.includes('1 x built or moved here') && roads.out.segments.length === 4, roads.says);

  const lines = [], furniture = (points) => ({ points, lines });
  const kind = merge('furniture', furniture({ bench: [1, 1], lamp: [5, 5] }), furniture({ bench: [1, 1], lamp: [5, 5, 6, 6] }), furniture({ bench: [1, 1] }));
  check('points added to a kind that main took away', kind.conflict && isDeepStrictEqual(kind.out.points, { bench: [1, 1] }) && kind.says.includes('points of the kind lamp'), kind.says);

  const lamps = (...p) => furniture({ lamp: [900, 900, ...p] }), moved = merge('furniture', lamps(5, 5), lamps(15, 5), lamps(5, 15));
  check('one lamp moved on both sides', moved.conflict && moved.code === 1 && moved.says.includes('one too many'), moved.says);

  check('outside a merge the tool refuses', ((r) => r.code !== 0 && r.says.includes('No merge is going on'))(tool()));

  // Whatever two branches do to a row of houses: every change is in the result or in the notes.
  const random = `
import json, random, sys
sys.path.insert(0, sys.argv[1])
import merge_layers as m
R = random.Random(7)
def house(x, h, w=100, **k): return {"r": [[x, 0, x + w, 0, x + w, 100, x, 100]], "h": h, "c": "house", **k}
def change(base):
    out = []
    for b in base:
        x, w, what = b["r"][0][0], 100, R.random()
        if what < .12: pass
        elif what < .3: out.append({**b, R.choice(["h", "g"]): R.randrange(99)})
        elif what < .45: w = R.randrange(20, 80); out += [house(x, R.randrange(99), w), house(x + w, R.randrange(99), 100 - w, new=1)]
        else: out.append(b)
        if R.random() < .1: out.append(house(R.randrange(10**4, 10**5) * 10, R.randrange(99)))
    return out
said = quiet = 0
for turn in range(3000):
    base = [house(i * 200, R.randrange(99)) for i in range(R.randrange(1, 7))]
    ours, theirs, notes = change(base), change(base), []
    out = {json.dumps(i["r"]): i for i in m.merge_items(base, ours, theirs, notes)}
    noted = {json.dumps(i["r"]) for _, i in notes}
    was = {json.dumps(i["r"]): i for i in base}
    for side, other in ((ours, theirs), (theirs, ours)):
        here, there = ({json.dumps(i["r"]): i for i in s} for s in (side, other))
        for k, i in here.items():
            for f in ("h", "g"):
                if i.get(f) != was.get(k, {}).get(f) and out.get(k, {}).get(f) != i.get(f):
                    assert k in noted, (turn, "lost without a word", i, base, ours, theirs)
                    said += 1
        for k in was:
            assert k in here or k in noted or k not in out or k in there and out[k] == there[k] != was[k], (turn, "came back", k)
            if k not in here and k not in there: assert k not in out, (turn, "both took it away", k)
    quiet += not notes
print(said, quiet)`;
  const r = spawnSync('python3', ['-I', '-c', random, pipeline], { encoding: 'utf8' }), [said, quiet] = r.stdout.split(' ').map(Number);
  check(`3000 made-up merges: ${said} changes that did not fit are all in the notes, ${quiet} merges without a note`, r.status === 0 && said > 100 && quiet > 100, r.stderr);
} finally { rmSync(dir, { recursive: true, force: true }); }
process.exit(bad ? 1 : 0);
