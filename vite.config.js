import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { defineConfig } from 'vite';

// GitHub Pages serves the game from /<repo>/, so the deploy job sets BASE_PATH.
// Everywhere else (dev, preview, smoke) it stays at the root.
const base = `/${(process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

// The commit this build comes from, for the credits page. Empty when built without git.
function versionLine() {
  let hash, date;
  try { [hash, date] = execSync('git log -1 --format=%H,%ct', { stdio: 'pipe' }).toString().trim().split(','); } catch { return ''; }
  const when = new Date(date * 1000).toISOString().slice(0, 16).replace('T', ' ');
  return `<p>Version <a href="https://github.com/vadi2/gothenburg-3d/commit/${hash}"><code>${hash.slice(0, 7)}</code></a>, ${when} UTC.</p>`;
}

let outDir, root;
export default defineConfig({
  base,
  plugins: [{
    // Vite rewrites asset URLs in index.html but leaves <a href="/..."> alone.
    name: 'base-path-links',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/(<a\b[^>]*?\shref=")\/(?!\/)([^"]*)/g,
        (all, head, path) => (`/${path}`.startsWith(base) && base !== '/' ? all : head + base + path)),
    },
  }, {
    // credits.html is a plain file in public/, so Vite copies it as is; fill in the version afterwards.
    name: 'credits-version',
    apply: 'build',
    configResolved: (config) => { root = config.root; outDir = resolve(config.root, config.build.outDir); },
    closeBundle() {
      const file = resolve(outDir, 'credits.html'), html = readFileSync(file, 'utf8');
      if (!html.includes('<!-- version -->')) throw new Error('public/credits.html lost its <!-- version --> marker');
      writeFileSync(file, html.replace('<!-- version -->', versionLine()));
    },
  }, {
    // Finding the streets that run through buildings and the course of every bridge is slow, so the build does it from the data it ships.
    name: 'passages-and-bridges',
    apply: 'build',
    async closeBundle() {
      const load = (file) => import(pathToFileURL(resolve(root, 'src', file)).href); // `vite preview` may run without src/
      const read = (name) => JSON.parse(readFileSync(resolve(outDir, `data/${name}.json`), 'utf8'));
      const write = (name, bytes) => writeFileSync(resolve(outDir, `data/${name}.bin`), gzipSync(bytes, { level: 9 }));
      const { segments } = read('roads');
      const { buildings } = read('buildings'), { water } = read('water');
      write('passages', (await load('core/passage-search.js')).packPassages(buildings, segments));
      (await load('landmarks/afloat.js')).clearShips({ buildings, water, segments }); // as landmarks-river.js does before
      const { heightAt } = (await load('core/terrain-mesh.js')).terrainField(read('terrain'), Uint8Array.from(gunzipSync(readFileSync(resolve(outDir, 'data/terrain.bin')))).buffer);
      const shore = (await load('bridges/shore.js')).buildShore(water, read('meta').extent_m, heightAt);
      write('bridges', (await load('core/planes.js')).toPlanes((await load('bridges/plan.js')).packPlan({ segments, shore, ground: heightAt })));
    },
  }],
});
