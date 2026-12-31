// node scripts/add-baked.mjs <folder of a finished build> <folder with files that bake.mjs made in another copy of the same build>
// So that two machines can work at the same time, one for each quality (ci.yml). The build is then the same as if bake.mjs had run in it for both, one after the other.
import { readFileSync, readdirSync } from 'node:fs';
import { keepBaked } from './keep-baked.mjs';

const [dir, from] = process.argv.slice(2), kept = {};
// yards.cinematic.0340f7e0.json: the number is of the content, and keepBaked works it out again. In bake.mjs's order, which is that of the names in index.html.
const names = /<meta name="baked" content="([^"]*)"/.exec(readFileSync(`${from}/index.html`, 'utf8'))?.[1].split(' ') ?? [], files = readdirSync(`${from}/baked`);
for (const name of names) if (files.includes(`${name}.json`)) kept[name.replace(/\.[^.]*$/, '')] = readFileSync(`${from}/baked/${name}.json`, 'utf8');
if (!names.length || files.length !== names.length) throw new Error(`${from}: index.html names ${names.length} files, ${files.length} are there`);
console.log(keepBaked(dir, kept).join('\n'));
