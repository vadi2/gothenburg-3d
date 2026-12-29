// The start of the WebGPU renderer (?renderer=webgpu) in browsers that do less than they should: whatever goes wrong, a city comes, with three.js if need be,
// and the page says why if it can. Build first (npm run build).
// Usage: node tests/webgpu-start.mjs
// run-all: 60 s, 2 GB
import { spawn, execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000);
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-vulkan-surface', '--use-vulkan=swiftshader', '--enable-unsafe-webgpu', '--enable-features=Vulkan'] });
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };

/** Opens the game with a fault in the browser; resolves with how it ended. says: what the renderer told the visitor. loads: how often the page was loaded. */
async function start(fault, before) {
  const page = await (await browser.newContext({ viewport: { width: 256, height: 144 } })).newPage(), says = [];
  let loads = 0;
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) loads++; });
  page.on('console', (m) => { if (m.type() === 'warning' && m.text().startsWith('[webgpu]')) says.push(m.text()); });
  if (fault) await page.addInitScript(fault);
  await before?.(page);
  await page.goto(`http://localhost:${PORT}/?t=13&only=environment,sky-controls&renderer=webgpu`, { waitUntil: 'commit' });
  const end = await (await page.waitForFunction(() => {
    if (!document.getElementById('trouble').hidden) return { trouble: document.getElementById('trouble').innerText };
    return window.__game?.ready && { own: !!window.__game.ctx.renderer.ours, errors: window.__game.errors };
  }, null, { timeout: 240_000 })).jsonValue();
  await page.context().close();
  return { ...end, loads, says: says.join('\n') };
}
const shown = (r) => JSON.stringify(r).slice(0, 400);
const usual = (r) => r.own === false && !r.errors.length;

let r = await start();
check('nothing wrong: the new renderer draws', r.own && !r.errors.length && r.loads === 1 && !r.says, shown(r));

r = await start(() => {
  GPUQueue.prototype.copyExternalImageToTexture = () => { throw new DOMException('extracting fails', 'OperationError'); };
});
check('a browser that hands no picture to the card: through memory', r.own && !r.errors.length && r.loads === 1 && /through memory: extracting fails/.test(r.says), shown(r));

r = await start(() => { GPU.prototype.requestAdapter = async () => null; });
check('no card for WebGPU: three.js', usual(r) && r.loads === 1 && /no graphics card for WebGPU/.test(r.says), shown(r));

r = await start(() => { GPUDevice.prototype.createSampler = () => { throw new TypeError('no sampler'); }; });
check('a part that cannot be made: three.js, and why', usual(r) && r.loads === 1 && /did not start.*\(no sampler\)/.test(r.says), shown(r));

r = await start(() => { GPUCanvasContext.prototype.configure = () => { throw new TypeError('no such format'); }; });
check('a canvas that is spent: loaded again, three.js, and why', usual(r) && r.loads === 2 && /did not start.*\(no such format\)/.test(r.says), shown(r));

r = await start(() => { GPUCanvasContext.prototype.getCurrentTexture = () => { throw new DOMException('no picture', 'OperationError'); }; });
check('the first picture fails: loaded again, three.js, and why', usual(r) && r.loads === 2 && /did not start.*\(no picture\)/.test(r.says), shown(r));

r = await start(() => {
  GPUCanvasContext.prototype.getCurrentTexture = () => { throw new DOMException('no picture', 'OperationError'); };
  Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('switched off', 'SecurityError'); } });
});
check('the same without storage: three.js, and it does not load for ever', usual(r) && r.loads === 2, shown(r));

r = await start(null, (page) => page.route(/stand-in-[^/]*\.js/, (route) => route.fulfill({ status: 404, body: '' })));
check('its file is gone since a new version was published: try again', /Try again/.test(r.trouble) && r.loads === 1, shown(r));

// The way through memory gives the same pixels, by the module itself (src/webgpu/scene/textures.js) on a real device.
const read = (file) => readFileSync(new URL(`../src/webgpu/scene/${file}`, import.meta.url), 'utf8');
const code = read('textures.js').replace(/^import MIPS.*$/m, () => `const MIPS = ${JSON.stringify(read('mips.wgsl'))};`);
const page = await browser.newPage();
await page.goto(`http://localhost:${PORT}/credits.html`);
const worst = await page.evaluate(async (text) => {
  const { createTextures } = await import(URL.createObjectURL(new Blob([text], { type: 'text/javascript' })));
  const device = await (await navigator.gpu.requestAdapter()).requestDevice(), W = 64, H = 16;
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = canvas.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { g.fillStyle = `rgba(${x * 4}, ${y * 16}, ${255 - x * 2}, ${y < 8 ? 1 : 0.5})`; g.fillRect(x, y, 1, 1); }
  const image = new Image(); image.src = canvas.toDataURL(); await image.decode();
  const bitmap = await createImageBitmap(canvas), straight = GPUQueue.prototype.copyExternalImageToTexture;
  const pixels = async (source, more) => {
    const t = { isTexture: true, image: source, source: {}, format: 1023, type: 1009, minFilter: 1006, version: 1, addEventListener() {}, ...more };
    const { texture } = createTextures(device, device.features).upload(t), to = device.createBuffer({ size: 256 * H, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), work = device.createCommandEncoder();
    work.copyTextureToBuffer({ texture }, { buffer: to, bytesPerRow: 256 }, [W, H]);
    device.queue.submit([work.finish()]);
    await to.mapAsync(GPUMapMode.READ);
    return new Uint8Array(to.getMappedRange()).slice();
  };
  const all = {}; let refused = 0;
  for (const [name, source] of Object.entries({ canvas, image, bitmap })) for (const flipY of [false, true]) for (const premultiplyAlpha of [false, true]) for (const colorSpace of ['', 'srgb']) {
    const more = { flipY, premultiplyAlpha, colorSpace }, a = await pixels(source, more);
    GPUQueue.prototype.copyExternalImageToTexture = () => { refused++; throw new Error('no'); };
    const b = await pixels(source, more);
    GPUQueue.prototype.copyExternalImageToTexture = straight;
    all[`${name} ${Object.values(more)}`] = !a.some(Boolean) ? 'empty' : a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0);
  }
  return refused === 24 ? all : { 'not through memory': refused };
}, code);
check('through memory the pixels are the same, to 2 of 255', Object.values(worst).every((d) => d <= 2), JSON.stringify(worst));

await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
