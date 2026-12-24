// The sky lies behind everything, whichever way you look. It is drawn at the far plane, over all that is left open there: a corner of its
// shape exactly beside the eye once put it in front of the houses, but only at 45 degrees, so hardly any picture showed it.
// Build first (npm run build). Usage: node tests/sky-behind.mjs
import { cityPage } from './lib/city-page.mjs';

const NEXT = 0.25;  // degrees between a view and the one beside it
const JUMP = 6;     // of 255: how much the two may differ on average

let city, exit = 0;
try {
  city = await cityPage({ t: 14 });
  const views = await city.page.evaluate((next) => {
    const { THREE, scene, renderer } = window.__game.ctx, sky = scene.getObjectByName('sky');
    const W = 64, H = 36, target = new THREE.WebGLRenderTarget(W, H), pixels = new Uint8Array(W * H * 4);
    const dome = new THREE.Mesh(sky.geometry, sky.material), wall = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: '#ff00ff', fog: false, toneMapped: false }));
    dome.frustumCulled = false;
    dome.renderOrder = 1;
    const alone = new THREE.Scene().add(dome, wall), camera = new THREE.PerspectiveCamera(60, W / H, 0.3, 5000), was = renderer.getRenderTarget();
    camera.position.y = 20;
    camera.rotation.order = 'YXZ';
    const look = (yaw, pitch, walled) => {
      camera.rotation.set(THREE.MathUtils.degToRad(pitch), THREE.MathUtils.degToRad(-yaw), 0);
      camera.updateMatrixWorld();
      wall.visible = walled;
      wall.quaternion.copy(camera.quaternion);
      camera.getWorldDirection(wall.position).multiplyScalar(1000).add(camera.position);
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(alone, camera);
      renderer.readRenderTargetPixels(target, 0, 0, W, H, pixels);
      return pixels.slice();
    };
    const list = [];
    for (const pitch of [0, -45, 35.264]) for (let yaw = 0; yaw < 360; yaw += 45) {
      const wallSeen = look(yaw, pitch, true), here = look(yaw, pitch, false), beside = look(yaw + next, pitch, false);
      let over = 0, off = 0;
      for (let i = 0; i < wallSeen.length; i += 4) {
        if (wallSeen[i] < 250 || wallSeen[i + 1] > 5) over++;
        off += Math.abs(here[i] - beside[i]) + Math.abs(here[i + 1] - beside[i + 1]) + Math.abs(here[i + 2] - beside[i + 2]);
      }
      list.push({ yaw, pitch, over: over / (W * H), off: off / (3 * W * H) });
    }
    renderer.setRenderTarget(was);
    target.dispose(); wall.geometry.dispose(); wall.material.dispose();
    return list;
  }, NEXT);
  const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };
  const say = (list, f) => (list.length ? list.map((v) => `${v.yaw}°/${v.pitch}° ${f(v)}`).join(', ') : `none of ${views.length} views`);
  check('the sky covers nothing that stands in front', views.every((v) => !v.over), say(views.filter((v) => v.over), (v) => `${Math.round(v.over * 100)}%`));
  check('no view differs from the one beside it', views.every((v) => v.off <= JUMP), `${say(views.filter((v) => v.off > JUMP), (v) => v.off.toFixed(1))}; most ${Math.max(...views.map((v) => v.off)).toFixed(1)}`);
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
