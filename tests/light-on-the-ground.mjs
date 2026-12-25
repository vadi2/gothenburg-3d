// At night light falls on whatever is there: also on what rises above the ground, such as a step. It was a sheet over the ground, cut off in a straight line there.
// A pale board, lying higher than those sheets did, in the beam of the bike (tilted) and under a street lamp (flat), against the same board in the dark, as they end up on the screen.
// Build first (npm run build). Usage: node tests/light-on-the-ground.mjs
import { cityPage } from './lib/city-page.mjs';

const STEP = 0.6;        // m that the board lies above the ground
const BRIGHTER = 30;     // of 255, at least
let city, exit = 0;
const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };

try {
  city = await cityPage({ t: 14, draws: true });
  const { rows, off } = await city.page.evaluate((STEP) => {
    const { ctx, player } = window.__game, { THREE, scene, renderer, sky, lampHeads: heads } = ctx;
    const was = { time: sky.time, mode: ctx.mode, x: player.position.x, z: player.position.z, heading: player.heading };
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5).rotateX(-Math.PI / 2), null);
    const eye = new THREE.PerspectiveCamera(20, 1, 0.1, 3), gl = renderer.getContext(), pixels = new Uint8Array(8 * 8 * 4);
    scene.add(board);
    // Most things in Standard are the first, the streets of Cinematic the second. What counts is the darker of the two.
    const materials = [new THREE.MeshLambertMaterial({ color: '#a8a49c' }), new THREE.MeshStandardMaterial({ color: '#a8a49c', roughness: 1 })];
    // tilt: towards a rider south of it, like the slope or the step that is lit. Lying flat 0.6 m up it may be higher than the lamp, which is 0.4 m above a lawn.
    const at = (x, z, tilt = 0) => { board.rotation.x = tilt; return Math.min(...materials.map((m) => { board.material = m; return seen(x, z); })); }, TILT = Math.PI / 4;
    const seen = (x, z) => {
      board.position.set(x, ctx.heightAt(x, z) + STEP, z); board.updateMatrixWorld();
      eye.position.copy(board.position).setY(board.position.y + 1); eye.up.set(0, 0, -1); eye.lookAt(board.position); eye.updateMatrixWorld();
      renderer.render(scene, eye);
      gl.readPixels((gl.drawingBufferWidth >> 1) - 4, (gl.drawingBufferHeight >> 1) - 4, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let sum = 0; for (let i = 0; i < pixels.length; i += 4) sum += pixels[i] + pixels[i + 1] + pixels[i + 2];
      return Math.round(sum / 192);
    };
    const lampsWithin = (x, z, r) => { let n = 0; for (let i = 0; i < heads.length; i += 3) if (Math.hypot(heads[i] - x, heads[i + 2] - z) < r) n++; return n; };
    const level = (x, z) => [-4, 4].every((d) => Math.abs(ctx.heightAt(x, z + d) - ctx.heightAt(x, z)) < 0.15 && Math.abs(ctx.heightAt(x + d, z) - ctx.heightAt(x, z)) < 0.15);
    const step = (n) => { for (let i = 0; i < n; i++) ctx._update(1 / 30); };
    ctx.mode = 'ride';
    sky.setTime(2.7);
    // A lamp by itself, and a rider so far from it that it is none of the two that are lights of three.js as well.
    const rows = [];
    for (let i = 0; i < heads.length && rows.length < 3; i += 3) {
      const x = heads[i], z = heads[i + 2], away = 55;
      if (Math.hypot(x - 480, z - 760) > 1500 || lampsWithin(x, z, 20) > 1 || heads[i + 1] - ctx.heightAt(x, z) > 9) continue;
      if (!level(x, z) || !level(x, z + away) || lampsWithin(x, z + away, 22)) continue;
      if ([[1.5, 1.5], [0, away - 4], [0, away], [0, away + 4]].some(([dx, dz]) => ctx.blockedAt(x + dx, z + dz))) continue; // the bike and the board, not in a house
      if (rows.some((r) => Math.hypot(r.x - x, r.z - z) < 200)) continue;
      player.spawn(x, z + away, Math.PI); // the lamp is ahead, north
      step(20);
      const { position: p, heading: h } = player, on = (d) => [p.x + Math.sin(h) * d, p.z + Math.cos(h) * d];
      rows.push({ x: Math.round(x), z: Math.round(z), lit: at(x + 1.5, z + 1.5), dark: at(...on(-4)), beam: at(...on(4), TILT), behind: at(...on(-4), TILT) });
    }
    ctx.mode = 'fly'; player.model.visible = false; step(2);
    const off = at(player.position.x + Math.sin(player.heading) * 4, player.position.z + Math.cos(player.heading) * 4, TILT);
    scene.remove(board); board.geometry.dispose(); materials.forEach((m) => m.dispose());
    sky.setTime(was.time); player.spawn(was.x, was.z, was.heading); ctx.mode = was.mode; player.model.visible = was.mode === 'ride'; step(2);
    return { rows, off };
  }, STEP);
  check('there are three lamps to look at', rows.length === 3, rows.map((r) => `${r.x} ${r.z}`).join(', '));
  check(`a step under a street lamp is lit`, rows.every((r) => r.lit >= r.dark + BRIGHTER), rows.map((r) => `${r.lit} of 255, in the dark ${r.dark}, at ${r.x} ${r.z}`).join('; '));
  check(`a step in the beam of the bike is lit`, rows.every((r) => r.beam >= r.behind + BRIGHTER), rows.map((r) => `${r.beam} of 255, behind the bike ${r.behind}`).join('; '));
  check('from the air there is no beam where the bike was', off <= rows.at(-1).behind + 5, `${off} of 255, behind the bike ${rows.at(-1).behind}`);
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
