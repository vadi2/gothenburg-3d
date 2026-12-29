// In dry weather one sees across the river: houses on the far shore beyond the reach of the fog, by day pale, at night with lit windows. In rain not.
// And the ground, streets and tracks beyond the city's own height grid are set to take shadows, as those in the city do.
// Build first (npm run build). Usage: node tests/far-shore.mjs
import { cityPage } from './lib/city-page.mjs';

const SEEN = 900, NOTICED = 6; // pixels of 1280 x 720 that the far houses change by more than NOTICED of 255, looking down the river from Hisingsbron
const LAMPS = 25, WARM = 25;   // pixels at night that are redder than the haze by more than WARM
const MOST = 250_000;          // triangles
let city, exit = 0;
const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };

try {
  city = await cityPage({ draws: true, t: 13 });
  const seen = await city.page.evaluate(([NOTICED, WARM]) => {
    const { ctx, player } = window.__game, { THREE, scene, renderer, sky, camera } = ctx, far = scene.getObjectByName('sky-far-city'), was = sky.time;
    if (!far) return null;
    const W = 1280, H = 720, eye = new THREE.PerspectiveCamera(60, W / H, 0.3, 30000), target = new THREE.WebGLRenderTarget(W, H), shot = () => {
      const p = new Uint8Array(4 * W * H);
      renderer.setRenderTarget(target); renderer.render(scene, eye);
      renderer.readRenderTargetPixels(target, 0, 0, W, H, p); renderer.setRenderTarget(null);
      return p;
    };
    const look = (hour, rain) => {
      sky.setTime(hour);
      sky.setRain(rain);
      const a = 235 * Math.PI / 180;
      player.spawn(24, -822, Math.PI - a); // on the river, by the bridge
      for (let i = 0; i < 40; i++) ctx._update(0.05);
      eye.position.copy(camera.position); eye.lookAt(eye.position.x + Math.sin(a), eye.position.y, eye.position.z - Math.cos(a)); eye.updateMatrixWorld();
      shot(); // the first picture also draws the shadows
      const on = shot(), triangles = renderer.info.render.triangles;
      far.visible = false;
      const off = shot(), without = renderer.info.render.triangles;
      far.visible = true;
      let changed = 0, warm = 0;
      for (let i = 0; i < on.length; i += 4) {
        if (Math.max(Math.abs(on[i] - off[i]), Math.abs(on[i + 1] - off[i + 1]), Math.abs(on[i + 2] - off[i + 2])) > NOTICED) changed++;
        if (on[i] - off[i] > WARM && on[i] - off[i] > on[i + 2] - off[i + 2]) warm++;
      }
      return { changed, warm, triangles: triangles - without };
    };
    const result = { day: look(13, false), night: look(23, false), rain: look(13, true) };
    sky.setRain(false); sky.setTime(was); ctx._update(0);
    target.dispose();
    return result;
  }, [NOTICED, WARM]);
  check('there are houses beyond the reach of the fog', !!seen, seen ? JSON.stringify(seen) : 'none');
  if (seen) {
    check('by day the far shore is seen across the river', seen.day.changed >= SEEN, `${seen.day.changed} pixels, at least ${SEEN}`);
    check('at night there is light in some of its windows', seen.night.warm >= LAMPS, `${seen.night.warm} pixels, at least ${LAMPS}`);
    check('in rain it is lost', seen.rain.changed === 0 && seen.rain.triangles === 0, `${seen.rain.changed} pixels, ${seen.rain.triangles} triangles`);
    check('it is cheap', seen.day.triangles > 0 && seen.day.triangles <= MOST, `${seen.day.triangles} triangles, at most ${MOST}`);
  }
  const outer = await city.page.evaluate(() => ['outskirts', 'beyond-rails'].flatMap((name) => {
    const list = []; // trees and boxes of houses are instanced; what lies on the ground is not
    window.__game.ctx.scene.getObjectByName(name)?.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) list.push([o.name || name, o.receiveShadow]); });
    return list;
  }));
  const names = new Set(outer.map(([name]) => name)), bare = new Set(outer.filter(([, shaded]) => !shaded).map(([name]) => name));
  const missing = ['outskirts', 'outskirts-streets', 'beyond-rails-beds'].filter((name) => !names.has(name));
  check('shadows fall on the ground, the streets and the tracks out there', !bare.size && !missing.length, `${outer.length} meshes${bare.size ? `, not on ${[...bare]}` : ''}${missing.length ? `, missing: ${missing}` : ''}`);
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
