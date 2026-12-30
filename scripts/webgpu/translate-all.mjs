// Translates every program of a corpus (a JSON list of { vertex, fragment, name, type }) and says what failed, grouped, and how long it took.
//   node scripts/webgpu/translate-all.mjs corpus.json [folder for the WGSL texts]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { toWGSL } from '../../src/webgpu/glsl/to-wgsl.js';

const [file, out] = process.argv.slice(2);
if (!file) { console.error('usage: node scripts/webgpu/translate-all.mjs corpus.json [folder]'); process.exit(2); }
const corpus = JSON.parse(readFileSync(file, 'utf8'));
if (out) mkdirSync(out, { recursive: true });
const label = (p, i) => `#${i} ${p.type} ${p.name}`;
const failures = new Map(), times = [];
for (let warm = 0; warm < 2; warm++) { // the second round is what counts: the engine has warmed up
  times.length = 0; failures.clear();
  for (const [i, p] of corpus.entries()) {
    const t0 = performance.now();
    try {
      const r = toWGSL(p);
      if (out && warm) writeFileSync(`${out}/${i}.wgsl`, r.code);
    } catch (e) {
      const key = e.message.replace(/line \d+/, 'line N') + (process.env.STACK ? `\n${e.stack}` : '');
      if (!failures.has(key)) failures.set(key, []);
      failures.get(key).push(label(p, i));
    }
    times.push(performance.now() - t0);
  }
}
for (const [why, who] of failures) console.log(`${who.length} x ${why}\n      e.g. ${who.slice(0, 3).join(', ')}`);
const sorted = [...times].sort((a, b) => a - b), at = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))].toFixed(1);
const failed = [...failures.values()].reduce((n, w) => n + w.length, 0);
console.log(`${corpus.length - failed} of ${corpus.length} translated; ms per program: median ${at(0.5)}, 90 % ${at(0.9)}, most ${at(1)}; all together ${times.reduce((a, b) => a + b, 0).toFixed(0)} ms`);
process.exit(failed ? 1 : 0);
