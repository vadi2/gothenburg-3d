// Makes the photographed materials of src/core/material-table.js: downloads each from Poly Haven or ambientCG (both CC0), scales it down
// and packs it as WebP into public/materials (Standard) and public/cinematic/materials (Cinematic).
// Materials marked `own` come from photos of Gothenburg by the owner of this game, and are CC BY 4.0. The photos stay with them; what is made
// from the ground in them goes into data-raw/materials/own/<name>-Diffuse.png, -nor_gl.png and -arm.png before this runs.
// Writes where everything came from to public/materials/SOURCES.md and to the list in public/credits.html.
//
//   npm i --no-save sharp
//   node scripts/fetch-materials.mjs [name ...]     (no names: all of them)
//
// The downloads are kept in data-raw/materials (git-ignored) and checked against the md5 Poly Haven gives; ambientCG gives none.
// Its files come as a zip: needs `unzip`.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { LEVELS, MATERIALS, MEAN, OPEN, pageOf } from '../src/core/material-table.js';

const { default: sharp } = await import('sharp').catch(() => { console.error('First: npm i --no-save sharp'); process.exit(1); });
const HEADERS = { 'user-agent': 'texture-fetch/1.0' }, RAW = 'data-raw/materials', LIST = 'public/materials/SOURCES.md', OWN = 'Photo of the ground in Gothenburg';
const only = process.argv.slice(2), unknown = only.filter((n) => !MATERIALS[n]);
if (unknown.length) { console.error(`Not in material-table.js: ${unknown}`); process.exit(1); }

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
async function get(url) {
  for (let again = false; ; again = true) {
    const res = await fetch(url, { headers: HEADERS });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status !== 429 || again) throw new Error(`${url}: ${res.status}`);
    await wait(Number(res.headers.get('retry-after')) || 30);
  }
}
const json = async (url) => JSON.parse(await get(url));

/** One map of a material at 2k, from the disk or the site. */
async function map(id, files, kind) {
  const { url, md5 } = files[kind]['2k'].jpg, path = `${RAW}/${id}-${kind}.jpg`;
  if (!existsSync(path)) { writeFileSync(path, await get(url)); await wait(0.5); }
  const data = readFileSync(path), sum = createHash('md5').update(data).digest('hex');
  if (sum !== md5) throw new Error(`${path}: md5 ${sum} instead of ${md5}. The site has a new version: delete the file to get it.`);
  return { data, url, md5 };
}

const summed = (data) => ({ data, md5: createHash('md5').update(data).digest('hex') });
const mine = (name, kind) => summed(readFileSync(`${RAW}/own/${name}-${kind}.png`));

/** The same maps from ambientCG, whose zip has the occlusion and the roughness each in a picture of its own. */
async function zipped(id) {
  const zip = `${RAW}/${id}_2K-JPG.zip`;
  if (!existsSync(zip)) writeFileSync(zip, await get(`https://ambientcg.com/get?file=${id}_2K-JPG.zip`));
  const file = (kind) => execFileSync('unzip', ['-p', zip, `${id}_2K-JPG_${kind}.jpg`], { maxBuffer: 1e9 });
  const [occlusion, roughness] = await Promise.all(['AmbientOcclusion', 'Roughness'].map((kind) => sharp(file(kind)).extractChannel(0).toBuffer()));
  const arm = await sharp(occlusion).joinChannel([roughness, roughness]).png().toBuffer();
  return { Diffuse: summed(file('Color')), nor_gl: summed(file('NormalGL')), arm: summed(arm) };
}

const pixels = (data, px) => sharp(data).resize(px, px, { fit: 'fill' }).removeAlpha().raw().toBuffer();
const toLinear = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const toSrgb = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** The colour divided by its mean, without the slow changes that would show as a grid when the picture repeats. */
function evenColour(rgb, n, flat, cells = 8) {
  const k = n / cells, out = Buffer.alloc(rgb.length);
  for (let c = 0; c < 3; c++) {
    const slow = new Float64Array(cells * cells);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) slow[Math.floor(y / k) * cells + Math.floor(x / k)] += toLinear[rgb[3 * (y * n + x) + c]] / (k * k);
    const v = new Float32Array(n * n);
    let mean = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / k - 0.5 + cells, w = (y + 0.5) / k - 0.5 + cells, i = Math.floor(u), j = Math.floor(w);
      const at = (a, b) => slow[(b % cells) * cells + (a % cells)], fx = (u - i) ** 2 * (3 - 2 * (u - i)), fy = (w - j) ** 2 * (3 - 2 * (w - j));
      const around = (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy;
      mean += v[y * n + x] = toLinear[rgb[3 * (y * n + x) + c]] / around ** flat;
    }
    mean /= n * n;
    for (let i = 0; i < n * n; i++) out[3 * i + c] = Math.round(toSrgb(Math.min(1, (v[i] / mean) * MEAN)));
  }
  return out;
}

/** Takes the stains out of an evened colour (`clean` in the table) and leaves the grain: patches from a hand's width up go, and what is still much darker than the rest is lifted by the same share. */
function withoutStains(rgb, n, clean) {
  const FLOOR = 0.93, even = evenColour(rgb, n, clean, 32);
  for (let i = 0; i < n * n; i++) {
    const own = (toLinear[even[3 * i]] + toLinear[even[3 * i + 1]] + toLinear[even[3 * i + 2]]) / (3 * MEAN);
    if (own < FLOOR) for (let c = 0; c < 3; c++) even[3 * i + c] = Math.round(toSrgb(((FLOOR - (FLOOR - own) * (1 - clean)) / own) * toLinear[even[3 * i + c]]));
  }
  return evenColour(even, n, 0); // back to the mean
}

/** Brings what is much darker than the rest nearer to it (`lift` in the table), and leaves its grain. */
function lifted(rgb, n, lift) {
  const DARK = 0.6;
  for (let i = 0; i < n * n; i++) {
    const own = (toLinear[rgb[3 * i]] + toLinear[rgb[3 * i + 1]] + toLinear[rgb[3 * i + 2]]) / (3 * MEAN);
    if (own < DARK) for (let c = 0; c < 3; c++) rgb[3 * i + c] = Math.round(toSrgb(((DARK - (DARK - own) * (1 - lift)) / Math.max(0.02, own)) * toLinear[rgb[3 * i + c]]));
  }
  return evenColour(rgb, n, 0); // back to the mean
}

/** Fills raked joints (`flush` in the table) in the colour, the normals and the occlusion. Mortar is told from brick by its colour, more blue for its red, and by its depth. */
function fillJoints(rgb, normal, arm, n, lighter) {
  const FILLED = 0.75, blue = new Float32Array(n * n), step = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  let open = 0;
  for (let i = 0; i < n * n; i++) { blue[i] = toLinear[rgb[3 * i + 2]] / Math.max(0.01, toLinear[rgb[3 * i]]); open += arm[3 * i] / (n * n); }
  const usual = Float32Array.from(blue).sort()[(n * n) >> 1];
  const joint = blue.map((v, i) => Math.max(step(1.1, 1.35, v / usual), step(0.75, 0.5, arm[3 * i] / open)));
  const reach = Math.round(n / 512); // the edges of the bricks lean into the joint
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    let edge = 0;
    for (let v = -reach; v <= reach; v++) for (let u = -reach; u <= reach; u++) edge = Math.max(edge, joint[((y + v + n) % n) * n + ((x + u + n) % n)]);
    for (let c = 0; c < 3; c++) rgb[3 * i + c] = Math.round(toSrgb(Math.min(1, toLinear[rgb[3 * i + c]] * (1 + (lighter[c] - 1) * joint[i]))));
    for (let c = 0; c < 2; c++) normal[3 * i + c] += Math.round((127.5 - normal[3 * i + c]) * FILLED * edge);
    arm[3 * i] += Math.round(Math.max(0, open - arm[3 * i]) * FILLED * edge);
  }
}

async function make(name) {
  const { source: id, own, flat, clean, flush, lift, busy, standard = true } = MATERIALS[name];
  const cg = id?.startsWith('ambientcg.com/') && id.split('/')[1], haven = !own && !cg;
  const files = cg ? await zipped(cg) : haven && await json(`https://api.polyhaven.com/files/${id}`);
  const info = cg ? { name: cg.replace(/(?<=[a-z])(?=\d)/, ' '), authors: { ambientCG: '' } } : haven && await json(`https://api.polyhaven.com/info/${id}`);
  const one = own ? (kind) => mine(name, kind) : cg ? (kind) => files[kind] : (kind) => map(id, files, kind);
  const [colour, normal, arm] = [await one('Diffuse'), await one('nor_gl'), await one('arm')];
  const sizes = {};
  for (const [level, { px, dir, planes, quality }] of Object.entries(LEVELS)) {
    if (level === 'standard' && !standard) continue;
    const [rgb, n, a] = await Promise.all([colour, normal, arm].map((m) => pixels(m.data, px)));
    if (flush) fillJoints(rgb, n, a, px, flush);
    const from = { x: [n, 0], y: [n, 1], occlusion: [a, 0], roughness: [a, 1] }, relief = Buffer.alloc(px * px * planes.length);
    planes.forEach((p, k) => {
      const [data, c] = from[p];
      let mean = 0;
      for (let i = 0; i < px * px; i++) mean += data[3 * i + c] / (px * px);
      // On average a photo neither leans nor darkens, so a surface keeps its light in the distance.
      const even = p === 'x' || p === 'y' ? (v) => v - mean + 127.5 : p === 'occlusion' ? (v) => (v / mean) * OPEN * 255 : (v) => v;
      for (let i = 0; i < px * px; i++) relief[k * px * px + i] = Math.max(0, Math.min(255, Math.round(even(data[3 * i + c]))));
    });
    mkdirSync(`public/${dir}`, { recursive: true });
    const path = (what) => `public/${dir}/${name}-${what}.webp`;
    let even = evenColour(rgb, px, flat);
    if (clean) even = withoutStains(even, px, clean);
    if (lift) even = lifted(even, px, lift);
    // Soft pictures such as plaster lose what little they have at the usual quality, and are small at a high one.
    const save = async (picture, q, file) => { await picture(q).toFile(file); if (statSync(file).size < px * px / 8) await picture(92).toFile(file); };
    await save((q) => sharp(even, { raw: { width: px, height: px, channels: 3 } }).webp({ quality: q, effort: 6, smartSubsample: true }), quality.colour, path('colour'));
    const packed = (q) => sharp(relief, { raw: { width: px, height: px * planes.length, channels: 1 } }).webp({ quality: q, effort: 6 });
    await save(packed, quality.relief, path('relief'));
    // Gravel, leaves and bark are so busy that a lower quality does not show, and Standard may fetch 8 MB in all.
    if (level === 'standard' && (busy || statSync(path('relief')).size > px * px * 0.8)) await packed(quality.relief - 22).toFile(path('relief'));
    sizes[level] = ['colour', 'relief'].map((w) => Math.round(statSync(path(w)).size / 1024));
  }
  console.log(name, own ?? id, JSON.stringify(sizes));
  if (own) return `| ${name} | ${OWN}${own === 'Gothenburg' ? '' : `, ${own}`} | the owner of this game | CC BY 4.0 | ${colour.md5} | ${normal.md5} | ${arm.md5} |`;
  return `| ${name} | [${info.name}](${pageOf(id)}) | ${Object.keys(info.authors).join(', ')} | CC0 1.0 | ${colour.md5} | ${normal.md5} | ${arm.md5} |`;
}

mkdirSync(RAW, { recursive: true });
mkdirSync('public/materials', { recursive: true });
const rows = new Map();
if (existsSync(LIST)) for (const line of readFileSync(LIST, 'utf8').split('\n')) { const name = line.split(' ')[1]; if (MATERIALS[name]) rows.set(name, line); }
const todo = only.length ? only : Object.keys(MATERIALS).filter((n) => !MATERIALS[n].own || existsSync(`${RAW}/own/${n}-arm.png`));
await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const name = todo.shift(); rows.set(name, await make(name)); } }));

const names = Object.keys(MATERIALS).filter((n) => rows.has(n));
writeFileSync(LIST, `# Photographed materials

Made by \`node scripts/fetch-materials.mjs\` from textures of [Poly Haven](https://polyhaven.com)
([licence page](https://polyhaven.com/license)) and [ambientCG](https://ambientcg.com) ([licence page](https://docs.ambientcg.com/license/)), all
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), and from photos taken
in Gothenburg by the owner of this game. Do not edit by hand.
The last columns are the md5 sums of the files used (2k JPG): colour, normal (GL), and occlusion/roughness/metalness
(for ambientCG the picture the script puts together from its separate files).

| material | texture | author | licence | colour | normal | arm |
|---|---|---|---|---|---|---|
${names.map((n) => rows.get(n)).join('\n')}
`);
const links = names.filter((n) => !MATERIALS[n].own).map((n) => { const [, , texture, author] = rows.get(n).split('|'), [, title, url] = texture.match(/\[(.*)\]\((.*)\)/); return `<a href="${url}">${title}</a> by ${author.trim()}`; });
const page = readFileSync('public/credits.html', 'utf8'), marks = /<!-- materials -->[\s\S]*?<!-- \/materials -->/;
if (!marks.test(page)) throw new Error('public/credits.html lost its <!-- materials --> markers');
writeFileSync('public/credits.html', page.replace(marks, `<!-- materials -->\n<li>Photographed materials from <a href="https://polyhaven.com">Poly Haven</a> and <a href="https://ambientcg.com">ambientCG</a> (CC0): ${links.join(',\n')}.</li>\n<li>${names.filter((n) => MATERIALS[n].own).map((n) => `<code>${n}</code> (${MATERIALS[n].own})`).join(', ')}: made from photos of the ground in Gothenburg, taken by the owner of this game, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li>\n<!-- /materials -->`));
