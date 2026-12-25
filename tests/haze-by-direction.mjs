// What the haze has swallowed looks like the sky behind it, in every direction: at dusk the horizon is orange on one side and blue on the other.
// A board far beyond the reach of the haze, against the horizon next to it, both as they end up on the screen.
// Build first (npm run build). Usage: node tests/haze-by-direction.mjs
import { cityPage } from './lib/city-page.mjs';

const LIMIT = 4;    // of 255, in any colour
const AT_SUN = 25;  // the sky has a halo round the sun: land in front of it may be this much darker, but not brighter
let city, exit = 0;
const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };

try {
  city = await cityPage({ draws: true, t: 14 });
  const seen = await city.page.evaluate(() => {
    const { ctx } = window.__game, { THREE, scene, renderer, sky, camera } = ctx, was = { time: sky.time, position: camera.position.clone() };
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: '#00ff00', side: THREE.DoubleSide }));
    const eye = new THREE.PerspectiveCamera(2, 1, 1, 30000), gl = renderer.getContext(), pixels = new Uint8Array(4 * 4 * 4);
    scene.add(board);
    const dome = scene.getObjectByName('sky');
    const draw = (what) => {
      board.visible = what === board; dome.visible = what === dome;
      renderer.render(scene, eye);
      gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 4, 4, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return [0, 1, 2].map((c) => { let sum = 0; for (let i = c; i < pixels.length; i += 4) sum += pixels[i]; return Math.round(sum / 16); });
    };
    const rows = [];
    camera.position.set(930, 10, 640); // low over Heden, below the height at which hills are darker than the sky
    for (const hour of [13, 19.25, 21.2]) {
      sky.setTime(hour);
      ctx._update(0);
      const others = scene.children.filter((o) => o !== board && o !== dome && !o.isLight && o.visible); // now: lamps come on at dusk
      for (const o of others) o.visible = false;
      for (let yaw = 0; yaw < 360; yaw += 45) {
        const a = yaw * Math.PI / 180, x = Math.sin(a), z = -Math.cos(a);
        eye.position.copy(camera.position); eye.lookAt(eye.position.x + x, eye.position.y, eye.position.z + z); eye.updateMatrixWorld();
        board.position.copy(eye.position).add({ x: x * 20000, y: 0, z: z * 20000 }); board.lookAt(eye.position);
        rows.push({ hour, yaw, atSun: (x * sky.sunDir.x + z * sky.sunDir.z) / Math.hypot(sky.sunDir.x, sky.sunDir.z) > 0.6, haze: draw(board), sky: draw(dome) });
      }
      for (const o of others) o.visible = true;
      dome.visible = true;
    }
    scene.remove(board); board.geometry.dispose(); board.material.dispose();
    camera.position.copy(was.position); sky.setTime(was.time);
    ctx._update(0);
    return rows;
  });
  const off = (r) => Math.max(...r.haze.map((v, c) => Math.abs(v - r.sky[c]))), say = (r) => `${r.haze} and ${r.sky} looking ${r.yaw} degrees`;
  for (const hour of new Set(seen.map((r) => r.hour))) {
    const rows = seen.filter((r) => r.hour === hour), worst = rows.filter((r) => !r.atSun).sort((a, b) => off(b) - off(a))[0], sunny = rows.filter((r) => r.atSun);
    check(`at ${hour} land in the haze has the colour of the sky behind it`, off(worst) <= LIMIT, `at most ${off(worst)} of 255 apart, limit ${LIMIT}: ${say(worst)}`);
    check(`at ${hour} towards the sun it is hardly darker, and not brighter`, sunny.length > 0 && sunny.every((r) => r.haze.every((v, c) => v <= r.sky[c] + LIMIT && v >= r.sky[c] - AT_SUN)), sunny.map(say).join('; '));
  }
  const reds = seen.filter((r) => r.hour === 21.2).map((r) => r.sky[0]);
  check('at dusk the horizon does glow on one side only', Math.max(...reds) - Math.min(...reds) > 40, `red from ${Math.min(...reds)} to ${Math.max(...reds)}`);
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
