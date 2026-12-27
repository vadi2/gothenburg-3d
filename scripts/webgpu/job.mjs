// Sends a job to the workbench (workbench.mjs, where jobs are explained) and prints what came of it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { resolve } from 'node:path';

const words = process.argv.slice(2), arg = {}, rest = [];
for (let i = 0; i < words.length; i++) if (words[i] === '--reload') arg.reload = true; else if (words[i].startsWith('--')) arg[words[i].slice(2)] = words[++i]; else rest.push(words[i]);
const out = resolve(arg.out ?? 'test-results/webgpu');
const place = Object.fromEntries(['x', 'z', 't', 'quality', 'renderer'].filter((k) => arg[k]).map((k) => [k, arg[k]]));
const ask = arg.reload ? { reload: true, place } : { code: readFileSync(rest[0], 'utf8'), root: resolve(arg.root ?? '.'), limit: +(arg.limit ?? 120) };
// Not with fetch(): that gives up after 5 minutes, and a job may wait longer than that for the one before it.
const answer = await new Promise((done, fail) => {
  request(`http://localhost:${arg.port ?? 7400}/`, { method: 'POST' }, async (r) => { let text = ''; for await (const part of r.setEncoding('utf8')) text += part; done(JSON.parse(text)); }).on('error', fail).end(JSON.stringify(ask));
});
mkdirSync(out, { recursive: true });
for (const [name, url] of Object.entries(answer.pictures ?? {})) { writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(`${out}/${name}.png`); }
for (const line of [...answer.logs ?? [], ...answer.said ?? []]) console.log(line);
if (answer.value !== undefined) console.log(typeof answer.value === 'string' ? answer.value : JSON.stringify(answer.value, null, 1));
if (answer.error) console.error(answer.error);
if (answer.seconds) console.log(`${answer.seconds} s`);
process.exit(answer.error ? 1 : 0);
