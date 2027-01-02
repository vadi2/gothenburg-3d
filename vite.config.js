import { execFileSync, execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { defineConfig } from 'vite';

// GitHub Pages serves the game from /<repo>/, so the deploy job sets BASE_PATH.
// Everywhere else (dev, preview, smoke) it stays at the root.
const base = `/${(process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

// Sources by the agent who added them, one file each (credits/t48.html), so that two pull requests don't meet in one list.
function creditLines(dir) {
  const files = readdirSync(dir).filter((file) => file.endsWith('.html')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return files.map((file) => {
    const lines = readFileSync(resolve(dir, file), 'utf8').trim();
    if (!/^(<li>((?!<\/?(li|ul)\b)[^])*<\/li>\s*)+$/.test(lines)) throw new Error(`credits/${file} may only hold lines like <li>…</li>`);
    return `${lines}\n`;
  }).join('');
}

// The commit this build comes from, [hash, date], for the credits page and for what stutter.js reports. Empty when built without git.
function version() {
  try { return execSync('git log -1 --format=%H,%ct', { stdio: 'pipe' }).toString().trim().split(','); } catch { return []; }
}
function versionLine() {
  const [hash, date] = version();
  if (!hash) return '';
  const when = new Date(date * 1000).toISOString().slice(0, 16).replace('T', ' ');
  return `<p>Version <a href="https://github.com/vadi2/gothenburg-3d/commit/${hash}"><code>${hash.slice(0, 7)}</code></a>, ${when} UTC.</p>`;
}

/**
 * Shaders are text to the bundler, so their comments and indentation would be downloaded with the game: 23 KB, compressed.
 * Works on the text between the ${...} of a template, or on a whole string. A comment
 * that runs into a ${...}, or has a backslash in it, stays.
 */
const GLSL = /\b(?:vec[234]|float|uniform|varying|gl_\w+)\b/;
const bare = (text, last) => text
  .replace(/(?<=^|[\s;{},()])\/\/[^\n]*/g, (all, at) => (all.includes('\\') || (!last && at + all.length === text.length) ? all : ''))
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/[ \t]*\n\s*/g, '\n');
function bareShaders(code, ast) {
  const cuts = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node.type === 'TemplateLiteral' && node.quasis.some((q) => /\n/.test(q.value.raw)) && node.quasis.some((q) => GLSL.test(q.value.raw))) {
      node.quasis.forEach((q, i) => cuts.push([q.value.raw, bare(q.value.raw, i === node.quasis.length - 1), q.start, q.end]));
    } else if (node.type === 'Literal' && typeof node.value === 'string' && /\n/.test(node.value) && GLSL.test(node.value)) {
      cuts.push([node.raw, JSON.stringify(bare(node.value, true)), node.start, node.end]);
    }
    for (const key in node) if (key !== 'type') walk(node[key]);
  };
  walk(ast);
  let out = '', at = 0;
  for (const [raw, less, start, end] of cuts.sort((a, b) => a[2] - b[2])) {
    const from = code.indexOf(raw, start); // some parsers count the ` or the } before it as part of the text
    if (from < at || from + raw.length > end) throw new Error('bareShaders: lost its place');
    out += code.slice(at, from) + less; at = from + raw.length;
  }
  return out + code.slice(at);
}

/**
 * The browser keeps a script at one byte a character, but at two as soon as a single one lies beyond U+00FF, as the dash – does: 26 MB instead of 13 for the game's.
 * In strings, templates and patterns \u2013 says the same.
 */
const narrowScripts = {
  name: 'narrow-scripts',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== 'chunk') continue;
        file.code = file.code.replace(/(\\*)([^\0-\xff])/g, (all, before, c) => {
          if (before.length % 2) throw new Error(`${file.fileName}: a backslash before ${c}`); // would take the new one's place
          return `${before}\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`;
        });
      }
    },
  },
};

let outDir, root;
export default defineConfig({
  base,
  worker: { plugins: () => [narrowScripts] },
  plugins: [{
    // The loading screen is painted long before the game's script arrives. So index.html brings what decides the language, and its own words in Swedish.
    name: 'first-words',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const at = /<!-- language:.*?-->/, folder = resolve(import.meta.dirname, 'public/language');
        if (!at.test(html)) throw new Error('index.html lost its <!-- language: --> marker');
        const { default: sv } = await import(pathToFileURL(resolve(folder, 'sv.js')).href), plain = html.replaceAll('&amp;', '&');
        const words = Object.entries(sv).filter(([english]) => [`>${english}<`, `"${english}"`, `'${english}'`].some((text) => plain.includes(text)));
        const pick = readFileSync(resolve(folder, 'pick.js'), 'utf8').replace(/^\s*\/[/*].*\n/gm, '');
        return html.replace(at, () => `<script>\n${pick}window.__words = ${JSON.stringify(Object.fromEntries(words))};\n  </script>\n  <meta name="version" content="${version()[0]?.slice(0, 9) ?? ''}" />`);
      },
    },
  }, {
    // The small binary files the game loads instead of the JSON layers. They are not in git: made here, when a layer has changed.
    // Not in buildStart: the dev server has listed the files in public/ by then, and would not find the new ones.
    name: 'packed-layers',
    apply: (config, { isPreview }) => !isPreview,
    configResolved(config) {
      root = config.root;
      if (existsSync(resolve(root, 'pipeline/pack.py'))) execFileSync('python3', ['-I', 'pipeline/pack.py', 'public/data', '--bins'], { cwd: root, stdio: 'inherit' });
    },
  }, {
    name: 'bare-shaders',
    apply: 'build',
    transform(code, id) {
      if (!/\/src\/.*\.js$|\/three\/build\/.*\.js$/.test(id) || !GLSL.test(code)) return null;
      return { code: bareShaders(code, this.parse(code)), map: null };
    },
  }, {
    // Vite rewrites asset URLs in index.html but leaves <a href="/..."> alone.
    name: 'base-path-links',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/(<a\b[^>]*?\shref=")\/(?!\/)([^"]*)/g,
        (all, head, path) => (`/${path}`.startsWith(base) && base !== '/' ? all : head + base + path)),
    },
  }, {
    // credits.html is a plain file in public/, so Vite copies it as is; add the lines of credits/ and the version afterwards.
    name: 'credits',
    apply: 'build',
    configResolved: (config) => { outDir = resolve(config.root, config.build.outDir); },
    closeBundle(error) {
      if (error) return; // also called after a failed build: do not hide what went wrong
      const file = resolve(outDir, 'credits.html'), html = readFileSync(file, 'utf8');
      if (!html.includes('<!-- version -->')) throw new Error('public/credits.html lost its <!-- version --> marker');
      writeFileSync(file, html.replace(/(?=<\/ul>)/, () => creditLines(resolve(root, 'credits'))).replace('<!-- version -->', versionLine()));
    },
  }, {
    // Finding the streets that run through buildings and the course of every bridge is slow, so the build does it from the data it ships.
    name: 'passages-and-bridges',
    apply: 'build',
    async closeBundle(error) {
      if (error) return;
      const load = (file) => import(pathToFileURL(resolve(root, 'src', file)).href); // `vite preview` may run without src/
      const read = (name) => JSON.parse(readFileSync(resolve(outDir, `data/${name}.json`), 'utf8'));
      const write = (name, bytes) => writeFileSync(resolve(outDir, `data/${name}.bin`), gzipSync(bytes, { level: 9, memLevel: 6 })); // smaller blocks suit these better
      for (const name of ['buildings', 'roads', 'water', 'landuse', 'furniture', 'trees', 'roofs']) { // in the order in which the game numbers them, as in the .bin: see pipeline/pack.py
        const layer = read(name), keys = Object.keys(layer).filter((key) => Array.isArray(layer[key]) && layer[key].some((i) => i.new));
        for (const key of keys) layer[key] = [...layer[key].filter((i) => !i.new), ...layer[key].filter((i) => i.new).map(({ new: _, ...i }) => i)];
        if (keys.length) writeFileSync(resolve(outDir, `data/${name}.json`), JSON.stringify(layer));
      }
      const { segments } = read('roads'), { buildings } = read('buildings'), { water } = read('water');
      write('passages', (await load('core/passage-search.js')).packPassages(buildings, segments));
      (await load('landmarks/afloat.js')).clearShips({ buildings, water, segments }); // as landmarks-river.js does before
      const { heightAt } = (await load('core/terrain-mesh.js')).terrainField(read('terrain'), ...['terrain', 'terrain-fine'].map((name) => Uint8Array.from(gunzipSync(readFileSync(resolve(outDir, `data/${name}.bin`)))).buffer));
      const shore = (await load('bridges/shore.js')).buildShore(water, read('meta').extent_m, heightAt);
      write('bridges', (await load('core/planes.js')).toPlanes((await load('bridges/plan.js')).packPlan({ segments, shore, ground: heightAt, tracks: read('beyond-rails').tracks })));
    },
  }, narrowScripts],
});
