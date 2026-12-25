// Low between houses there is less light from the sky than at the eaves or on an open field: first the map of it (src/core/open-sky.js) on a street
// made up for this, then what a grey board gets in the city, in the shaders of features/sky-open.js.
// Build first (npm run build). Usage: node tests/sky-between.mjs
import { cityPage } from './lib/city-page.mjs';
import { CELL, GROUND_BASE, GROUND_STEP, TOP_STEP, gridOf, openSky } from '../src/core/open-sky.js';

let city, exit = 0;
const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };

// A street 15 m wide from west to east between two rows of houses, 12 m high to the north and 24 m to the south, on ground 30 m above the sea.
const box = (x0, z0, x1, z1, height) => ({ rings: [[x0, z0, x1, z0, x1, z1, x0, z1]], height });
const grid = gridOf([0, 0, 200, 55]), map = openSky(grid, [box(0, 0, 200, 20, 12), box(0, 35, 200, 55, 24)], new Float32Array(grid.gw * grid.gh).fill(30));
const at = (x, z) => {
  const k = Math.floor((x - grid.x0) / CELL), j = Math.floor((z - grid.z0) / CELL), i = (j * grid.w + k) * 4, o = ((grid.h + (j >> 1)) * grid.w + (k >> 1)) * 4;
  return { hidden: map[i] / 255, east: map[i + 1] - 128, south: map[i + 2] - 128, roof: map[o] * TOP_STEP, ground: map[o + 1] * GROUND_STEP + GROUND_BASE };
};
const street = at(100, 27), north = at(100, -8), field = at(100, -45);
check('the street sees less of the sky than the field', street.hidden > 0.4 && field.hidden < 0.05, `hidden ${street.hidden.toFixed(2)} and ${field.hidden.toFixed(2)}`);
check('it is hidden more on the side of the higher houses', street.south > 5 && Math.abs(street.east) < 5, `${street.south} south, ${street.east} east`);
check('outside, on the side of the houses', north.south > 20 && north.hidden < 0.5, `${north.south} south, hidden ${north.hidden.toFixed(2)}`);
check('the height of roofs and ground', street.roof > 12 && street.roof <= 24 && Math.abs(street.ground - 30) < GROUND_STEP, `${street.roof} m and ${street.ground.toFixed(1)} m`);

try {
  city = await cityPage({ draws: true, t: 14 });
  const light = await city.page.evaluate(() => {
    const { ctx } = window.__game, { THREE, scene, renderer, sky, camera } = ctx, was = { time: sky.time, running: sky.running, rain: sky.rain, position: camera.position.clone() };
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#888888', fog: false }));
    const eye = new THREE.PerspectiveCamera(40, 1, 0.1, 10), target = new THREE.WebGLRenderTarget(8, 8), pixels = new Uint8Array(8 * 8 * 4), old = renderer.getRenderTarget();
    scene.add(board);
    const others = scene.children.filter((o) => o !== board && !o.isLight && o.visible);
    const look = (x, z, up, yaw, hour) => {
      sky.setTime(hour); sky.setRain(true); // no sun: only the light from the sky
      camera.position.set(x, ctx.heightAt(x, z) + 2, z);
      ctx._update(0);
      const y = ctx.heightAt(x, z) + up;
      board.position.set(x, y, z); board.rotation.y = yaw;
      eye.position.set(x + Math.sin(yaw), y, z + Math.cos(yaw)); eye.lookAt(x, y, z); eye.updateMatrixWorld();
      for (const o of others) o.visible = false;
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye);
      renderer.readRenderTargetPixels(target, 0, 0, 8, 8, pixels);
      for (const o of others) o.visible = true;
      return pixels[4 * 36 + 1];
    };
    // From the air, beside Älvsborgsbron and above its deck: the shade and the haze go by the ground below, or both would jump there.
    const air = (x, z) => {
      camera.position.set(x, 90, z); sky.setTime(14); sky.setRain(false); ctx._update(0);
      return { deck: ctx.heightAt(x, z) - ctx.groundAt(x, z), shade: THREE.ShaderLib.lambert.uniforms.openSkyAmount.value[0], haze: scene.fog.far };
    };
    const ride = ctx.mode; ctx.mode = 'fly';
    let over = null;
    for (let z = 2400; z >= -2400 && !over; z -= 8) for (let x = -4400; x <= -3000; x += 8) if (ctx.heightAt(x, z) - ctx.groundAt(x, z) > 25) { over = [x, z]; break; }
    const deck = over && air(...over), beside = over && air(over[0] - 80, over[1]);
    ctx.mode = ride;
    // Haga Nygata, across the street; Heden, an open field.
    const seen = { deck, beside, foot: look(-395, 989, 1, 0, 14), eaves: look(-395, 989, 40, 0, 14), field: look(930, 640, 1, 0, 14), nightFoot: look(-395, 989, 1, 0, 0), nightEaves: look(-395, 989, 40, 0, 0) };
    renderer.setRenderTarget(old);
    scene.remove(board); board.geometry.dispose(); board.material.dispose(); target.dispose();
    camera.position.copy(was.position); sky.setRain(!!was.rain); sky.setTime(was.time); sky.run(was.running);
    ctx._update(0);
    return seen;
  });
  check('the foot of a wall in a narrow street gets less light than its top', light.foot < 0.85 * light.eaves, `${light.foot} and ${light.eaves} of 255`);
  check('but is not black', light.foot > 0.5 * light.eaves, `${light.foot} of ${light.eaves}`);
  check('on a field hardly any is missing', light.field > 0.95 * light.eaves, `${light.field} and ${light.eaves}`);
  check('nothing changes at night', Math.abs(light.nightFoot - light.nightEaves) <= 1, `${light.nightFoot} and ${light.nightEaves}`);
  const { deck, beside } = light, say = (a) => `${a.shade.toFixed(2)} and ${Math.round(a.haze)} m`;
  check('neither shade nor haze jumps over a high bridge', deck && Math.abs(deck.shade - beside.shade) < 0.1 && Math.abs(deck.haze - beside.haze) < 40, deck ? `${say(deck)} over a deck ${Math.round(deck.deck)} m up, ${say(beside)} beside it` : 'no high bridge found');
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
