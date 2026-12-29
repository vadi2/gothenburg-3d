// Takes the place of three.js' renderer in the game (`ctx.renderer`), so that the features need not know who draws. It is three's own class on a context that
// does nothing (glsl/fake-gl.js), so all its settings and lists are there; what would draw or send something goes to the WebGPU renderer.
import { createRenderer, openDevice } from './index.js';
import { createAssembler } from './glsl/assemble.js';
import { createTextures } from './scene/textures.js';
import { createPace, createWatch, levelFor } from './pace.js';
import { createMoving } from './light/vehicles.js';
import { fromAddress, weatherOf } from './weather/state.js';
import { readQuality, remember } from '../core/quality.js';
import { t } from '../core/i18n.js';

/** game(): the features' ctx, for the hour, the weather and the street lamps. Resolves with the renderer, or null if this browser cannot do it: then three.js draws, and the visitor is told once. */
export async function createStandIn(THREE, canvas, game) {
  // How often the card has given up while this tab was open: each time the city comes back drawn more simply.
  const LOST = 'gothenburg3d.lost', WHY = 'gothenburg3d.why', GIVEN_UP = 2, lost = Number(attempt(() => sessionStorage.getItem(LOST))), asked = new URLSearchParams(location.search), level = levelFor(readQuality(), lost, asked.get('level'));
  if (!level) {
    const why = attempt(() => sessionStorage.getItem(WHY));
    tell(`${why ? `${t('The new way of drawing did not start.')} ` : ''}${t('The city is drawn in the usual way.')}${why ? ` (${why})` : ''}`);
    return null;
  }
  let opened;
  try { opened = await openDevice(); } catch (err) { tell(`${err.message} ${t('The city is drawn in the usual way.')}`); return null; }
  const failed = (err) => { console.error('[webgpu]', err); tell(`${t('The new way of drawing did not start.')} ${t('The city is drawn in the usual way.')} (${err.message})`); opened.device.destroy(); return null; };
  const { device } = opened, measure = asked.has('bench');
  const number = (name) => (measure && Math.max(0, Math.round(+asked.get(name)))) || undefined; // of the speed test
  let ours, assembler, textures, format;
  try {
    assembler = createAssembler(THREE, canvas); textures = createTextures(device, opened.features); format = navigator.gpu.getPreferredCanvasFormat();
    ours = await createRenderer(opened, { THREE, assembler, textures, format, level, timed: measure, steps: number('steps'), room: number('room'), counted: measure && asked.has('count') });
  } catch (err) { return failed(err); }
  const { renderer } = assembler, pace = createPace(level), context = canvas.getContext('webgpu'); // now, and not before: a canvas that has given one kind of context gives no other
  if (!context) return failed(new Error('the canvas gives no context'));
  let over = false, leaving = false;
  /** Loads the page again, where it was; times: how often the card counts as lost from now on. False without storage, as nobody would know it then. */
  const again = (times, why = '') => {
    over = true;
    leaving = !!attempt(() => { sessionStorage.setItem(WHY, why); sessionStorage.setItem(LOST, times); return true; });
    if (leaving) { attempt(() => remember(game(), window.__game.ready)); location.reload(); }
    return leaving;
  };
  const giveUp = (why) => {
    if (over) return;
    console.error('[webgpu] the graphics card was lost:', why);
    if (!again(lost + 1)) tell(t('The graphics card stopped answering. Load the page again to go on.'));
  };
  /** The city did not come about with this renderer: three.js tries it next. The canvas is spent, so the page has to load again; without storage at an address that no longer asks for this renderer. */
  const usualWay = (err) => {
    console.error('[webgpu]', err);
    if (leaving || again(GIVEN_UP, String(err?.message ?? err).split('\n')[0].slice(0, 200))) return;
    const url = new URL(location.href);
    url.searchParams.delete('renderer');
    location.replace(url);
  };
  try { context.configure({ device, format, alphaMode: 'opaque' }); } catch (err) { usualWay(err); await new Promise(() => {}); }
  device.lost.then((why) => { if (why.reason !== 'destroyed') giveUp(why.message); });
  const told = new Set();
  device.onuncapturederror = ({ error }) => { const text = error.message.split('\n')[0]; if (!told.has(text) && told.size < 20) { told.add(text); console.error('[webgpu]', error.message); } };

  /** The pictures of a material go to the card while the city is still being built, not all at once in the first picture. */
  const sent = new Set();
  function send(m) {
    const once = (t) => { if (t?.isTexture && !sent.has(t.id)) { sent.add(t.id); textures.upload(t); } };
    for (const own of [m, assembler.uniforms(m)]) for (const k in own) { const v = own[k]?.isTexture ? own[k] : own[k]?.value; if (Array.isArray(v)) v.forEach(once); else once(v); }
  }

  // Pictures that the card has not finished: at most three (docs/webgpu/STATE.md: without a limit the page waits up to 0.4 s in between, with two it is slower). A turn of the page that
  // comes too early is left out, and made up for as soon as one is finished, not at the next turn. &bench&flying=2 tries another number, 99 none.
  const MOST = (measure && +asked.get('flying')) || 3; let flying = 0, finished = 0, turn = null, owed = false, early = false, making = false;
  const landed = () => {
    flying--; finished++;
    if (!owed || !turn) return;
    owed = false; making = true;
    try { turn(); } finally { making = false; early = true; }
  };
  // A card can also stop without a word: `lost` never comes, and the last picture stays (seen on the Tuxedo, 28 December). While the city is loading, programs that are being made may hold it up for long.
  let filling = 0; const frozen = createWatch(10), stuck = createWatch(120); // filling: settled() waits for the card
  setInterval(() => {
    const waits = flying + filling > 0 && !document.hidden, ready = !!window.__game?.ready, riding = frozen(finished, waits && ready), loading = stuck(finished, waits && !ready);
    if (riding || loading) giveUp(`it has finished nothing for ${riding ? 'ten seconds' : 'two minutes'}`);
  }, 1000);
  const loop = renderer.setAnimationLoop;

  let target = null, last = performance.now(); const size = new THREE.Vector2();
  const list = (m) => (Array.isArray(m) ? m : [m]);
  const setRatio = renderer.setPixelRatio;
  Object.assign(renderer, {
    ours, opened, pace, usualWay,
    /** This renderer shows fog and snow: the time panel offers them (features/sky-controls.js). */
    weathers: true,
    /** The card has enough to do: this turn of the page is better left out as a whole (main.js). */
    behind() {
      if (making) return false;
      const shown = early; early = false; // the one made in between reaches the screen in this turn: another would be drawn over it, unseen
      if (!shown && flying < MOST) { owed = false; return false; }
      owed = flying > 0;
      return true;
    },
    setAnimationLoop(fn) { turn = fn; loop(fn); },
    /** The canvas has the screen's pixels, never more: smooth edges come from the film. How many of them are traced is pace.js'. */
    setPixelRatio: () => setRatio(Math.min(devicePixelRatio, 2)),
    /** Resolves when all that a picture from here needs is there: programs, and the city that the rays see. After `most` ms, anyway. For when nobody is looking: behind the loading screen, before a jump. */
    async settled(most = 60000) {
      const { scene, camera } = game(), { casters, rays } = ours; let again = true;
      casters.again();
      for (const till = performance.now() + most; performance.now() < till;) {
        scene.updateMatrixWorld(); camera.updateMatrixWorld();
        scene.onBeforeRender(renderer, scene, camera, null); casters.update(scene, camera, 0, 25); scene.onAfterRender(renderer, scene, camera);
        rays.update(2 ** 25);
        // Gone through once more when all is there: only then do coarse pieces, made for this place from afar, give way to the full ones.
        if (!casters.busy && !ours.busy()) { if (!again) break; again = false; casters.again(); }
        await new Promise((next) => { setTimeout(next, casters.busy ? 0 : 10); });
      }
      filling++;
      try { await device.queue.onSubmittedWorkDone(); } finally { filling--; finished++; }
    },
    /** Only what nobody else can make for us is drawn into a texture: the ground from above (terrain-grass.js). Mirrors, painted light and trial draws are not needed here. */
    render(scene, camera) {
      if (target) { if (camera.isOrthographicCamera && target.depthTexture) ours.drawInto(target, scene, camera, renderer.autoClear); return; }
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (scene.matrixWorldAutoUpdate) scene.updateMatrixWorld();
      if (!camera.parent && camera.matrixWorldAutoUpdate) camera.updateMatrixWorld();
      scene.onBeforeRender(renderer, scene, camera, null);
      renderer.getDrawingBufferSize(size);
      Object.assign(renderer.info.render, ours.draw(scene, camera, { width: size.x, height: size.y, share: pace.share, dt, hour: hourOf(game()), to: context.getCurrentTexture().createView() }).counts);
      flying++; device.queue.onSubmittedWorkDone().then(landed, landed);
      renderer.pictures = (renderer.pictures ?? 0) + 1;
      scene.onAfterRender(renderer, scene, camera);
      renderer.took = performance.now() - now;
      renderer.worked?.(making); // bench.js
    },
    compile(what, camera, scene = game().scene) {
      fromAddress(game()); // early, so that the city is built in its weather
      const materials = new Set(), coming = [], shadow = target && !target.depthTexture; // core/warm-programs.js asks for shadow maps, too: here nobody draws them
      what.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine) && o.material) for (const m of list(o.material)) { if (shadow) assembler.program(o, m); else coming.push(ours.warm(o, m, scene)); if (!materials.has(m)) { materials.add(m); send(m); } } });
      materials.coming = coming.filter(Boolean);
      return materials;
    },
    /** What is shown after this is there at once: its programs are ready. */
    compileAsync(what, camera, scene) { return Promise.all(renderer.compile(what, camera, scene).coming).then(() => what); },
    initTexture: textures.upload,
    copyTextureToTexture(from, to, box, at) { textures.copy(from, to, at); },
    setRenderTarget(to) { target = to; }, getRenderTarget: () => target,
    readRenderTargetPixels() {}, clear() {},
  });
  renderer.capabilities.getMaxAnisotropy = () => 16;
  if (measure) import('./bench.js').then((m) => m.bench(renderer)).catch((err) => console.error('[bench]', err));
  return renderer;
}

const attempt = (fn) => { try { return fn(); } catch { return null; } }; // storage can be switched off in the browser

/** What the light needs to know of this moment. */
let street = null, mapped = null, under = null;
/** The lamps of the streets, and those under the ceilings of the gateways, which shine to all sides. */
function lampsOf(ctx) {
  const heads = ctx.lampHeads, inside = ctx.ceilingLamps ?? [], n = heads.length / 3, round = new Set(ctx.lampsRound), all = new Float32Array(heads.length + inside.length);
  all.set(heads); all.set(inside, heads.length);
  for (let i = 0; i < inside.length / 3; i++) round.add(n + i);
  return { heads: all, inside: n, round, above: (x, y, z) => y - ctx.heightAt(x, z) };
}
const moving = createMoving();
export function hourOf(ctx, camera = ctx.camera) {
  const { sunDir, night, rain, fog, lamps } = ctx.sky, weather = weatherOf(ctx);
  if (ctx.lampHeads && (mapped !== ctx.lampHeads || under !== ctx.ceilingLamps)) { mapped = ctx.lampHeads; under = ctx.ceilingLamps; street = lampsOf(ctx); }
  return { sunDir, night, rain, fog, lamps, street, weather, moving: lamps > 0 ? moving(ctx.scene, camera) : null };
}

function tell(words) {
  console.warn('[webgpu]', words);
  const box = document.createElement('p');
  box.textContent = words;
  box.style.cssText = 'position:fixed;left:50%;bottom:4rem;transform:translateX(-50%);max-width:30rem;margin:0;padding:.7rem 1rem;border-radius:.5rem;background:#1c2733e6;color:#fff;font:15px/1.4 system-ui;z-index:50';
  box.setAttribute('role', 'status');
  document.body.append(box);
  setTimeout(() => box.remove(), 12000);
}
