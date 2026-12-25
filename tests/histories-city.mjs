// The texts of "About this building" (public/data/histories.json) in the finished city: each has its sources and both languages, stands on one building of the game and no other
// text on the same, and a click on that building from the air, also on a hand-built one, opens its card. How the switch and the card work: histories.mjs.
// Build first (npm run build). Usage: node tests/histories-city.mjs
// run-all: 20 s
import { readFileSync } from 'node:fs';
import { cityPage } from './lib/city-page.mjs';

let failed = 0;
const none = (name, list) => { console.log(`${list.length ? 'FAIL' : 'ok  '} ${name}${list.length ? `: ${list.join('; ')}` : ''}`); if (list.length) failed++; };

const { histories } = JSON.parse(readFileSync('public/data/histories.json', 'utf8'));
const bad = (wrong) => histories.filter(wrong).map((s) => s.id ?? JSON.stringify(s).slice(0, 60));
none('there are texts', histories.length ? [] : ['none']);
none('one line for each building', readFileSync('public/data/histories.json', 'utf8').trim().split('\n').length === histories.length + 2 ? [] : ['not one item a line']);
none('ids are not used twice', bad((s, i) => !s.id || histories.findIndex((o) => o.id === s.id) !== i));
none('all have a name, a time and a place', bad((s) => !s.name || ![s.years.en ?? s.years, s.years.sv ?? s.years].every((y) => /\d{4}/.test(y)) || !s.at?.length));
none('all have a source with a title and a link', bad((s) => !s.sources?.length || !s.sources.every((o) => o.title && /^https?:\/\/[^/]+\/./.test(o.url))));
none('short, in both languages', bad((s) => [s.en, s.sv].some((words) => !(words?.length >= 120 && words.length <= 560))));
none('no HTML', bad((s) => /[<>]/.test(s.en + s.sv + s.name)));

const city = await cityPage();
try {
  const got = await city.page.evaluate(async (stories) => {
    const { ctx } = window.__game, { fly, camera } = ctx, V = ctx.THREE.Vector3, before = { mode: ctx.mode, dist: fly.dist, pitch: fly.pitch, yaw: fly.yaw, target: fly.target.clone() };
    const lost = [], shared = [], wrong = [], unseen = [], owner = new Map(), toggle = document.getElementById('histories-toggle');
    toggle.click();
    for (let i = 0; i < 200 && !document.getElementById('histories'); i++) await new Promise((r) => { setTimeout(r, 50); });
    const heading = () => document.querySelector('#histories .card:not([hidden]) h2')?.textContent, canvas = ctx.renderer.domElement;
    // A click that no card takes would land: this page is shared, so it goes no further than here.
    const stop = (e) => e.stopImmediatePropagation();
    canvas.addEventListener('click', stop, true);
    ctx.mode = 'fly';
    for (const s of stories) {
      for (const [x, z] of s.at) {
        const c = ctx.blockedAt(x, z);
        if (!c || !['building', 'landmark', 'outskirts'].includes(c.kind)) { lost.push(`${s.id} (${x}, ${z})`); continue; }
        if (owner.has(c)) shared.push(`${s.id} and ${owner.get(c)}`);
        owner.set(c, s.id);
        Object.assign(fly, { dist: 220, pitch: 1.35, yaw: 0, still: true });
        fly.target.set(x, ctx.heightAt(x, z), z);
        fly.place();
        camera.updateMatrixWorld();
        const p = new V(x, ctx.heightAt(x, z) + 2, z).project(camera);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        canvas.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: (p.x + 1) / 2 * innerWidth, clientY: (1 - p.y) / 2 * innerHeight }));
        if (heading() !== s.name) wrong.push(`${s.id} (${x}, ${z}) opens ${heading() ?? 'nothing'}`);
      }
    }
    canvas.removeEventListener('click', stop, true);
    for (const s of stories) { // from the nearest street, looking at the building
      const [[x, z]] = s.at, { land, player } = window.__game;
      land(x, z);
      const { x: px, z: pz } = player.position;
      player.spawn(px, pz, Math.atan2(x - px, z - pz));
      for (let i = 0; i < 14; i++) ctx._update(0.1);
      if (![...document.querySelectorAll('#histories .sign:not([hidden])')].some((e) => e.dataset.name === s.name)) unseen.push(s.id);
    }
    toggle.click();
    ctx._update(0.01);
    ctx.mode = before.mode;
    Object.assign(fly, { dist: before.dist, pitch: before.pitch, yaw: before.yaw, still: false });
    fly.target.copy(before.target);
    return { lost, shared, wrong, unseen };
  }, histories);
  none('each place lies on a building of the game', got.lost);
  none('and no two on the same', got.shared);
  none('a click there opens its own card', got.wrong);
  none('from the nearest street its sign can be seen', got.unseen);
  none('no errors', await city.errors());
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
