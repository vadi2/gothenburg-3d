// After sunset the sky is blue, and the walls that only the sky lights are darker than it, so lamps and lit windows stand out.
// A pale board over Heden, higher than the lamps, against the sky opposite the sunset, both as they end up on the screen.
// Build first (npm run build). Usage: node tests/blue-hour.mjs
import { cityPage } from './lib/city-page.mjs';

let city, exit = 0;
const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };

try {
  city = await cityPage({ draws: true, t: 14 });
  const seen = await city.page.evaluate(async () => {
    const { ctx } = window.__game, { THREE, scene, renderer, sky, camera } = ctx, was = { time: sky.time, position: camera.position.clone() };
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#d8d4cc', fog: false }));
    const eye = new THREE.PerspectiveCamera(30, 1, 0.1, 10), gl = renderer.getContext(), pixels = new Uint8Array(8 * 8 * 4);
    scene.add(board);
    const dome = scene.getObjectByName('sky');
    const x = 930, z = 640, y = ctx.heightAt(x, z) + 40;
    const draw = (what) => {
      board.visible = what === board; dome.visible = what === dome;
      renderer.render(scene, eye); // to the screen: only there do the materials get their final colours
      gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      const sum = [0, 0, 0];
      for (let i = 0; i < pixels.length; i += 4) for (let c = 0; c < 3; c++) sum[c] += pixels[i + c] / 64;
      return sum.map(Math.round);
    };
    const rows = [];
    for (const hour of [21.2, 21.5, 21.8]) {
      sky.setTime(hour);
      camera.position.set(x, y, z);
      for (let i = 0; i < 300 && ctx.stats.photoSky !== 'dusk'; i++) { ctx._update(0.1); await new Promise((r) => setTimeout(r, 100)); } // its picture of the sky arrives
      for (let i = 0; i < 20; i++) ctx._update(0.1); // and fades in
      const away = -Math.sign(sky.sunDir.x); // 1 east, -1 west: the board looks away from the sunset
      const others = scene.children.filter((o) => o !== board && o !== dome && !o.isLight && o.visible); // now: lamps come on at dusk
      for (const o of others) o.visible = false;
      board.position.set(x, y, z); board.rotation.y = away * Math.PI / 2;
      eye.position.set(x + away, y, z); eye.lookAt(x, y, z); eye.updateMatrixWorld();
      const wall = draw(board);
      eye.lookAt(eye.position.x + away, y + 0.6, z); eye.updateMatrixWorld();
      rows.push({ hour, picture: ctx.stats.photoSky, wall, above: draw(dome) });
      for (const o of others) o.visible = true;
      dome.visible = true;
    }
    scene.remove(board); board.geometry.dispose(); board.material.dispose();
    camera.position.copy(was.position); sky.setTime(was.time);
    ctx._update(0);
    return rows;
  });
  const bright = ([r, g, b]) => Math.round(0.21 * r + 0.72 * g + 0.07 * b);
  for (const { hour, picture, wall, above } of seen) {
    const lit = bright(wall), air = bright(above);
    check(`at ${hour} the photographed sky of dusk is there`, picture === 'dusk', picture);
    check(`at ${hour} a pale wall is darker than the sky that lights it`, lit > 0.4 * air && lit < 1.05 * air, `${lit} and ${air} of 255`);
    check(`at ${hour} the sky is blue, not violet`, above[2] > 1.25 * above[1] && above[1] > 1.15 * above[0], above.join(', '));
  }
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
