// Where a cycle path crosses a street on red asphalt, the asphalt is red. For five days it was beige: the shader took its colour for the size of a repair.
// Looks straight down on three crossings in the city, at noon, and counts what is redder than any grey.
// Build first (npm run build). Usage: node tests/red-crossings.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';

const AT = [[583.3, -160.9], [812.4, -187.1], [805.7, 473]]; // in points.red_crossing of furniture.json
const RED = 0.1;    // of the picture at least, 7 m wide: the zebra beside it, white squares and somebody who crosses are in it too
const LOOKS = 30;
let city, exit = 0;
const check = (name, ok, detail) => { if (!ok) exit = 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };

try {
  city = await cityPage({ t: 13, draws: true });
  const seen = [];
  for (const [x, z] of AT) {
    seen.push(await city.page.evaluate(async ([x, z, RED, LOOKS]) => {
      const { ctx, land } = window.__game, { THREE, scene, renderer } = ctx;
      land(x + 12, z + 12);
      // The street around is laid one tile after the other, as time allows. Then the photos fade in.
      const laid = () => { const at = scene.getObjectByName('street-details').userData.laid; return !!at && Math.hypot(at.x - x, at.z - z) < 50; };
      for (let i = 0; i < 3000 && !laid(); i++) { ctx._update(0.02); if (i % 20 === 19) await new Promise((done) => { setTimeout(done, 0); }); }
      if (!laid()) return null;
      for (let i = 0; i < 60; i++) ctx._update(1 / 30);
      const eye = new THREE.PerspectiveCamera(20, 1, 1, 40), gl = renderer.getContext(), y = ctx.heightAt(x, z);
      eye.position.set(x, y + 20, z); eye.up.set(0, 0, -1); eye.lookAt(x, y, z); eye.updateMatrixWorld();
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
      let share = 0;
      for (let look = 0; look < LOOKS; look++) { // a bus may stand on the crossing just now: then again 5 s later
        renderer.render(scene, eye);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        let red = 0;
        for (let i = 0; i < px.length; i += 4) if (px[i] > 60 && px[i + 1] < 0.88 * px[i] && px[i + 2] < 0.92 * px[i]) red++;
        share = red / (w * h);
        if (share >= RED) return { share };
        for (let i = 0; i < 100; i++) ctx._update(0.05);
      }
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), flat = canvas.getContext('2d'), image = flat.createImageData(w, h);
      for (let r = 0; r < h; r++) image.data.set(px.subarray((h - 1 - r) * w * 4, (h - r) * w * 4), r * w * 4); // the graphics card counts from below
      flat.putImageData(image, 0, 0);
      return { share, picture: canvas.toDataURL().split(',')[1] };
    }, [x, z, RED, LOOKS]));
  }
  seen.forEach((view, i) => {
    check(`the crossing at ${AT[i].join(' ')} is red`, view?.share >= RED, view ? `${(100 * view.share).toFixed(1)}% of what is seen from above` : 'its street was never laid');
    if (!view?.picture) return;
    mkdirSync('test-results/red-crossings', { recursive: true });
    writeFileSync(`test-results/red-crossings/${i + 1}.png`, Buffer.from(view.picture, 'base64')); // what stands there instead
  });
  const errors = await city.errors();
  check('no page errors', !errors.length, errors.join(' | '));
} catch (e) { exit = 1; console.error(e); } finally { await city?.close(); }
process.exit(exit);
