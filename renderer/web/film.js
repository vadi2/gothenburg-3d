// Fetches the city, hands the files to the C++ program and shows what it says.
const $ = (id) => document.getElementById(id);
const list = await (await fetch('files.json')).json();           // { "path": bytes }
const later = (f) => f.startsWith('assets/skies/') && f !== list.first;
const size = Object.entries(list.files).reduce((s, [f, n]) => s + (later(f) ? 0 : n), 0);
// Browsers offer WebGPU on safe connections only.
if (location.protocol === 'http:' && !window.isSecureContext) location.protocol = 'https:';
$('note').textContent = navigator.gpu ? `Downloads ${Math.round(size / 1e6)} MB.`
  : 'This browser has no WebGPU, so it cannot run here. Chrome or Edge 113 and newer have it; on Linux, Chrome may need chrome://flags/#enable-unsafe-webgpu. There is also a Linux download.';
$('go').hidden = !navigator.gpu;

let program;
async function get(path, progress) {
  const r = await fetch(path); if (!r.ok) throw new Error(`${path}: ${r.status}`);
  const parts = [], reader = r.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); n += value.length; progress?.(value.length); }
  const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
  const slash = path.lastIndexOf('/'); if (slash > 0) program.FS.mkdirTree('/' + path.slice(0, slash));
  program.FS.writeFile('/' + path, all);
}
const asked = new Set();
globalThis.gbg = {
  say(what, text) {
    if (what === 'time') $('time').textContent = text;
    else if (what === 'ready') { $('start').hidden = true; $('keys').hidden = false; $('canvas').focus(); globalThis.gbg.ready = true; }
    else if (what === 'error') { $('step').textContent = text; $('bar').hidden = true; $('start').hidden = false; globalThis.gbg.error = text; }
    else if (what === 'step') $('step').textContent = text + ' …';
  },
  want(path) { if (!asked.has(path)) { asked.add(path); get(path).catch((e) => console.error(e)); } },   // a sky that is needed only now
};

function fit() { const c = $('canvas'), k = Math.min(devicePixelRatio, 2); c.width = innerWidth * k; c.height = innerHeight * k; }
addEventListener('keydown', (e) => { if (e.key === 'h') { $('keys').hidden = !$('keys').hidden; $('time').hidden = $('keys').hidden; } if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key) && $('start').hidden) e.preventDefault(); });

$('go').addEventListener('click', async () => {
  $('go').hidden = true; $('bar').hidden = false; $('step').textContent = 'Fetching the city …'; fit();
  try {
    const { default: gothenburg } = await import('./gbg-web.js');
    program = await gothenburg({ canvas: $('canvas') });
    let have = 0; const files = Object.keys(list.files).filter((f) => !later(f));
    const work = Array.from({ length: 6 }, async () => { for (let f; (f = files.shift());) await get(f, (n) => { have += n; $('bar').value = have / size; }); });
    await Promise.all(work); $('bar').removeAttribute('value');
    const query = [...new URLSearchParams(location.search)].flatMap(([k, v]) => v ? ['--' + k, v] : ['--' + k]);   // ?fly&size=1280x536
    program.callMain(['--window', `${innerWidth}x${innerHeight}`, ...query]);
  } catch (e) { globalThis.gbg.say('error', `That did not work: ${e.message}`); throw e; }
});
