// The texts of "About this building" (public/data/histories.json) in the finished city: each has its sources and both languages, stands on one building of the game and no other
// text on the same, and a click on that building from the air, also on a hand-built one, opens its card. How the switch and the card work: histories.mjs.
// Build first (npm run build). Usage: node tests/histories-city.mjs
// run-all: 145 s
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
    const { ctx, land, player } = window.__game, { fly, camera, THREE } = ctx, before = { mode: ctx.mode, dist: fly.dist, pitch: fly.pitch, yaw: fly.yaw, target: fly.target.clone() };
    const lost = [], shared = [], wrong = [], caught = [], unseen = [], owner = new Map(), toggle = document.getElementById('histories-toggle'), canvas = ctx.renderer.domElement;
    const heading = () => document.querySelector('#histories .card:not([hidden]) h2')?.textContent;
    // This page is 320 x 180: panels and signs would have no room. And a click that no card takes would land: it goes no further than here, for others use the page after this test.
    const size = ['innerWidth', 'innerHeight'].map((k) => [k, Object.getOwnPropertyDescriptor(window, k)]), stop = (e) => e.stopImmediatePropagation();
    // The links in the lower right corner are still where 320 x 180 puts them, which would be in the upper left of 1280 x 720, on signs that are free for a player.
    const links = ['credits-link', 'updates-link', 'contact-link'].map((id) => document.getElementById(id));
    for (const a of links) a.style.display = 'none';
    Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 720, configurable: true });
    toggle.click();
    try {
      for (let i = 0; i < 200 && !document.getElementById('histories'); i++) await new Promise((r) => { setTimeout(r, 50); });
      canvas.addEventListener('click', stop, true);
      ctx.mode = 'fly';
      const look = (x, z, pitch, dist = 220) => {
        Object.assign(fly, { dist, pitch, yaw: 0, still: true });
        fly.target.set(x, ctx.heightAt(x, z), z);
        fly.place();
        ctx._update(0.01); // what is far away or near is shown
        ctx.scene.updateMatrixWorld();
      };
      /** What a click on a place of the world opens. */
      const click = (x, y, z) => {
        const p = new THREE.Vector3(x, y, z).project(camera);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        canvas.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: (p.x + 1) / 2 * innerWidth, clientY: (1 - p.y) / 2 * innerHeight }));
        return heading();
      };
      const down = new THREE.Raycaster();
      for (const s of stories) {
        for (const [x, z] of s.at) {
          const c = ctx.blockedAt(x, z);
          if (!c || !['building', 'landmark', 'outskirts'].includes(c.kind)) { lost.push(`${s.id} (${x}, ${z})`); continue; }
          if (owner.has(c)) shared.push(`${s.id} and ${owner.get(c)}`);
          owner.set(c, s.id);
          look(x, z, 0.95); // as one flies
          // The roof that is drawn there, whatever height the survey gives.
          down.set(new THREE.Vector3(x, ctx.heightAt(x, z) + 300, z), new THREE.Vector3(0, -1, 0));
          const near = [];
          ctx.scene.traverseVisible((o) => { if (o.isMesh && o.geometry.attributes.position) near.push(o); });
          const roof = down.intersectObjects(near, false)[0]?.point.y ?? -Infinity;
          if (roof < ctx.heightAt(x, z) + 1) { lost.push(`${s.id} (${x}, ${z}) has no roof`); continue; }
          if (roof > camera.position.y - 50) look(x, z, 0.95, 600); // Karlatornet, 246 m
          const opened = click(x, roof - 1, z);
          if (opened !== s.name) wrong.push(`${s.id} (${x}, ${z}), roof ${Math.round(roof - ctx.heightAt(x, z))} m, opens ${opened ?? 'nothing'}`);
          // The street behind it, wherever that can be seen: nothing of the house may be in the way of a landing there.
          const road = ctx.nearestRoad(x, z - 60, 60);
          if (road && !ctx.blockedAt(road.x, road.z)) {
            const at = new THREE.Vector3(road.x, ctx.heightAt(road.x, road.z), road.z), dir = at.clone().sub(camera.position), far = dir.length();
            down.set(camera.position, dir.normalize());
            if (!(down.intersectObjects(near, false)[0]?.distance < far - 2) && click(at.x, at.y, at.z)) caught.push(`${s.id}: the street at ${Math.round(at.x)}, ${Math.round(at.z)}`);
          }
        }
      }
      // From the street at a house 54 m away: Masthuggskyrkan lies in the same line, 1.3 km behind it.
      const eye = [-381, 1209], turn = 183 * Math.PI / 180;
      camera.position.set(eye[0], ctx.heightAt(...eye) + 3, eye[1]);
      camera.lookAt(eye[0] + 100 * Math.cos(turn), camera.position.y + 5.2, eye[1] + 100 * Math.sin(turn));
      camera.updateMatrixWorld();
      const behind = click(eye[0] + 50 * Math.cos(turn), camera.position.y + 2.6, eye[1] + 50 * Math.sin(turn));
      if (behind) caught.push(`a house in Haga: ${behind}`);
      canvas.removeEventListener('click', stop, true);
      for (const s of stories) { // from the nearest street, looking at the building
        const [[x, z]] = s.at;
        land(x, z);
        // Toleredskyrkan: the nearest street is 150 m away behind two houses, so from the open ground on this side of them.
        // Nordhemsskolan: the nearest path runs right at the foot of its terrace, 7 m high, over which nobody sees the school: from Nordhemsgatan beside it.
        const { x: px, z: pz } = { toleredskyrkan: { x: -2832, z: -2644 }, nordhemsskolan: { x: -961, z: 1432 } }[s.id] ?? player.position;
        player.spawn(px, pz, Math.atan2(x - px, z - pz));
        // At any moment within 6 s: a car or tram behind the bike sends the camera up close over the rider, and the sign is gone until it has passed. From the third step on: by then no sign of the place before is left.
        let seen = false;
        for (let i = 0; i < 60 && !seen; i++) {
          ctx._update(0.1);
          seen = i > 1 && [...document.querySelectorAll('#histories .sign:not([hidden])')].some((e) => e.dataset.name === s.name);
        }
        if (!seen) unseen.push(s.id);
      }
    } finally {
      canvas.removeEventListener('click', stop, true);
      toggle.click();
      for (const [k, was] of size) Object.defineProperty(window, k, was);
      for (const a of links) a.style.display = '';
      ctx.mode = before.mode;
      Object.assign(fly, { dist: before.dist, pitch: before.pitch, yaw: before.yaw, still: false });
      fly.target.copy(before.target);
      ctx._update(0.01);
    }
    return { lost, shared, wrong, caught, unseen };
  }, histories);
  none('each place lies on a building of the game', got.lost);
  none('and no two on the same', got.shared);
  none('a click on its roof opens its own card', got.wrong);
  none('a click on the street behind it, or on another house in front of it, opens none', got.caught);
  none('from the nearest street its sign can be seen', got.unseen);
  none('no errors', await city.errors());
} finally { await city.close(); }
process.exit(failed ? 1 : 0);
