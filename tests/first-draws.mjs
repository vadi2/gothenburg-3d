// first-draws.js draws one of each kind of thing, a few at a time, and leaves nothing behind. With a renderer that only writes down
// what it is asked for: that it happens in the game as well is checked by later.mjs.
// run-all: 1 s
import * as THREE from 'three';
import { firstDraws } from '../src/core/first-draws.js';

let failed = 0;
const check = (what, ok, more = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what} ${more}`); if (!ok) failed++; };

function setup() {
  const scene = new THREE.Scene(), drawn = [], reports = [], sun = new THREE.DirectionalLight();
  sun.castShadow = true; sun.shadow.needsUpdate = false;
  for (let i = 0; i < 20; i++) { const m = new THREE.MeshBasicMaterial(); for (let k = 0; k < 2; k++) scene.add(new THREE.Mesh(new THREE.BufferGeometry(), m)); }
  const shade = Array.from({ length: 12 }, () => new THREE.MeshDepthMaterial());
  const own = (camera, s, geometry, material) => { drawn.push(material); };
  const renderer = {
    renderBufferDirect: own, target: null, broken: false,
    setRenderTarget(t) { this.target = t; },
    render(s, c) {
      if (this.broken) throw new Error('on purpose');
      if (sun.shadow.needsUpdate) for (const o of s.children) if (o.isMesh) this.renderBufferDirect(c, null, o.geometry, shade[o.material.id % 12], o, null); // twelve kinds of shadows, first: more than fit in one picture
      sun.shadow.needsUpdate = false;
      for (const o of s.children) if (o.isMesh) this.renderBufferDirect(c, s, o.geometry, o.material, o, null);
    },
  };
  const ctx = { renderer, scene, camera: new THREE.PerspectiveCamera(), stats: {}, ends: 0, _drawn() { this.ends++; }, _report(name, err) { reports.push(`${name}: ${err.message}`); } };
  scene.add(sun);
  return { ctx, renderer, drawn, reports, sun, first: firstDraws(ctx), clean: () => renderer.renderBufferDirect === own && renderer.target === null };
}
{
  const { ctx, drawn, first, sun, clean } = setup(), counts = [];
  do counts.push(first.some()); while (counts.at(-1) && counts.length < 50);
  check('a few new kinds each time, until none is left', counts.join() === '8,8,8,8,0', counts.join());
  check('one of each kind', drawn.length === 32 && new Set(drawn).size === 32, drawn.length);
  check('and all is as before', clean() && ctx.ends === counts.length);
  first.done();
  check('the shadows are due again, as only a few things were drawn into them', sun.shadow.needsUpdate);
}
{
  const { ctx, renderer, reports, first, clean } = setup();
  await new Promise((r) => { setTimeout(r, 750); }); // it begins a little after the start
  renderer.broken = true;
  first.meanwhile();
  renderer.broken = false;
  check('something that cannot be drawn yet is reported and does not stop the start', reports.join() === 'first draws: on purpose', reports.join());
  check('and all is as before', clean() && ctx.ends === 1);
}
process.exit(failed ? 1 : 0);
