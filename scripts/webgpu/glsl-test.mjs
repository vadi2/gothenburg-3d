// Are the translated shaders right? Sends jobs to the running workbench (workbench.mjs): each small program of glsl-cases.js is drawn with WebGL2 and, through
// to-wgsl.js, with WebGPU, and the pixels are compared. With --city, the city's own programs, each on a real mesh of the scene (glsl-city.js). To find where
// two pictures part, --patch 'old=>new' changes the fragment shader of both, e.g. to write a value in between into a picture.
//   node scripts/webgpu/glsl-test.mjs [--only words] [--city] [--from n] [--to n] [--port 7400] [--out folder]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(import.meta.url), '../../..');
const words = process.argv.slice(2), arg = {};
for (let i = 0; i < words.length; i++) if (words[i] === '--city') arg.city = true; else arg[words[i].slice(2)] = words[++i];
const out = resolve(arg.out ?? 'test-results/webgpu');
mkdirSync(out, { recursive: true });

async function job(code) {
  const answer = await (await fetch(`http://localhost:${arg.port ?? 7400}/`, { method: 'POST', body: JSON.stringify({ code, root, limit: 90 }) })).json();
  for (const [name, url] of Object.entries(answer.pictures ?? {})) writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
  if (answer.error) throw new Error(`${answer.error}\n${(answer.said ?? []).slice(-10).join('\n')}`);
  for (const line of answer.logs ?? []) console.log(line);
  return answer.value;
}

let from = +(arg.from ?? 0), ran = 0, total = 0;
const to = +(arg.to ?? 1e9), failures = [], rows = [];
while (from !== null) {
  const call = arg.city
    ? `const m = await load('../../scripts/webgpu/glsl-city.js'); return m.runCity(game, ${from}, ${to}, ${JSON.stringify(arg.only ?? '')}, picture, ${JSON.stringify(arg.patch ?? '')});`
    : `const m = await load('../../scripts/webgpu/glsl-run.js'); return m.runCases(${from}, ${to}, ${JSON.stringify(arg.only ?? '')}, 40000);`;
  const r = await job(call);
  ran += r.ran; total = r.total; failures.push(...r.failures); rows.push(...r.rows ?? []);
  from = r.next;
}
for (const row of rows) console.log(row);
for (const [i, f] of failures.entries()) {
  console.log(`FAIL ${f.name}: ${f.why}`);
  if (f.code) writeFileSync(`${out}/fail-${i}.wgsl`, f.code);
}
console.log(`${ran - failures.length} of ${ran} the same (${total} ${arg.city ? 'programs' : 'cases'} in all)`);
process.exit(failures.length ? 1 : 0);
