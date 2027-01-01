// Signs on the buildings whose history is known, and the card "About this building". Made when somebody switches it on: src/features/histories.js.
// The texts, in both languages and each with its sources: public/data/histories.json, one building a line. A building that is not in there opens nothing.
// Words in a text that lead further: public/data/history-links.json, chosen by history-links.js.
import * as THREE from 'three';
import { el } from '../../public/updates/feed.js';
import { lang, t } from '../core/i18n.js';
import { distSqToSegment, pointInRing } from '../core/geo.js';
import { button, keepToItself } from './live-feed.js';
import { linkStory } from './history-links.js';
import { clearWay, onScreen, panelBoxes, topAt } from './sight.js';
import './histories.css';

const NEAR = 160;          // m: while riding, signs on what is no further away
const LEAVE = 220;         // m: the open card goes when the bike is this far from its building
const APART = 34;          // px between two signs; of two closer ones the nearer building keeps its own
const HIGH = [3, 7], PIECE = 4; // m above the ground, and the length of a piece of wall: where a sign can hang, seen from the bike. Close to a wall, longer pieces have their middle outside the picture
const EDGE = 44;           // px: the top edge belongs to the light of the day
const STEP = 1.5;          // m between two looks along the line of a click
const FINE = 800, TALLEST = 90, INTO = 0.4; // m: how far away a click is tested against what is drawn, no such building is higher, and from the face of a wall into its house
const TAP = [8, 500];      // px and ms: a press while riding that is longer is a look around
const TOLD = 9;            // s: how long the first words stay

/** Square of the distance from a point to an outline. */
function nearestSq(x, z, ring) {
  let best = Infinity;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) best = Math.min(best, distSqToSegment(x, z, ring[j], ring[j + 1], ring[i], ring[i + 1]));
  return best;
}

/** The links in the texts. Until they are there, and without them, the cards are plain text. */
async function readLinks() {
  try {
    const answer = await fetch(`${import.meta.env.BASE_URL}data/history-links.json`);
    if (!answer.ok) throw new Error(`history-links.json: ${answer.status}`);
    return (await answer.json()).links;
  } catch (err) {
    console.warn('[histories]', err.message);
    return [];
  }
}

/** The texts, for createHistories(). The list of links may come later: `links` is a promise. */
export async function fetchHistories() {
  const links = readLinks(), answer = await fetch(`${import.meta.env.BASE_URL}data/histories.json`);
  if (!answer.ok) throw new Error(`histories.json: ${answer.status}`);
  return { histories: (await answer.json()).histories, links };
}

/** A link that opens beside the game. */
function away(words, href, attributes) {
  const a = el('a', '', words);
  Object.assign(a, { href, target: '_blank', rel: 'noopener', ...attributes });
  return a;
}

/** `opened(id)` is called whenever a card opens. */
export function createHistories(ctx, texts, opened) {
  let links = [];
  texts.links.then((list) => { links = list; });
  const places = texts.histories.map((story) => ({ story, parts: story.at.map(([x, z]) => part(x, z)), node: null, wall: null, shown: false, far: 0, left: 0, top: 0, on: false }));

  /** One outline of the building, with the height of its roof. */
  function part(x, z) {
    const { ring = null, minx, maxx, minz, maxz } = ctx.blockedAt(x, z) ?? {};
    return { x, z, ring, minx, maxx, minz, maxz, top: topAt(ctx, x, z) };
  }
  const inside = (p, x, z) => p.ring && x >= p.minx && x <= p.maxx && z >= p.minz && z <= p.maxz && pointInRing(x, z, p.ring);

  const root = el('div'), note = el('p', 'note'), card = el('section', 'card');
  root.id = 'histories';
  root.hidden = card.hidden = note.hidden = true;
  note.setAttribute('role', 'status');
  card.setAttribute('aria-label', t('About this building'));
  root.append(note, card);
  document.body.append(root);
  keepToItself(card);

  let panels = []; // boxes of the words and panels a sign would lie under
  let on = false, wait = 0, told = 0, shown = null, press = null; // shown: the open card { place, keyboard, leave }
  const spot = {}, wall = new THREE.Vector3(), to = new THREE.Vector3();

  const owner = (x, z) => places.find(({ parts }) => parts.some((part) => inside(part, x, z)));
  const free = (x, y) => y > EDGE && !panels.some(([l, t, r, b]) => x > l && x < r && y > t && y < b);
  /** Metres from the bike to its nearest wall. */
  function wallsAway({ parts }) {
    const { x, z } = ctx.player.position;
    return Math.min(...parts.map((p) => (p.ring ? (inside(p, x, z) ? 0 : Math.sqrt(nearestSq(x, z, p.ring))) : Math.hypot(p.x - x, p.z - z))));
  }
  /** From the bike: a piece of its wall that is in the picture with nothing before it, the nearest to the middle. The last one stays while it can be seen. */
  function findWall(place) {
    let best = Infinity;
    const seen = (at) => {
      const { x, y, on: there } = onScreen(ctx.camera, at.x, at.y, at.z, spot, 0.9), off = Math.hypot(x - innerWidth / 2, y - innerHeight / 2);
      if (!there || off >= best || !free(x, y)) return Infinity;
      const d = to.copy(at).sub(ctx.camera.position).length();
      return clearWay(ctx, ctx.camera.position, to.divideScalar(d), d - 3) ? off : Infinity;
    };
    if (place.wall && seen(place.wall) < Infinity) return;
    place.wall = null;
    for (const { ring } of place.parts) {
      if (!ring) continue;
      for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
        const dx = ring[i] - ring[j], dz = ring[i + 1] - ring[j + 1], n = Math.ceil(Math.hypot(dx, dz) / PIECE);
        for (let k = 0; k < n; k++) {
          const x = ring[j] + dx * (k + 0.5) / n, z = ring[j + 1] + dz * (k + 0.5) / n, ground = ctx.heightAt(x, z);
          for (const high of HIGH) {
            wall.set(x, ground + high, z);
            const off = seen(wall);
            if (off < best) { best = off; place.wall = wall.clone(); }
          }
        }
      }
    }
  }
  /** Where its sign is on the screen: from the air on the roof, from the bike on that wall. */
  function locate(place, flying) {
    const [{ x, z, top }] = place.parts, at = flying ? wall.set(x, top + 3, z) : place.wall;
    if (at) ({ x: place.left, y: place.top, on: place.on } = onScreen(ctx.camera, at.x, at.y, at.z, spot)); else place.on = false;
  }

  /** Which signs are up, a few times a second. One that is up stays, if nothing nearer needs its place. */
  function arrange(flying) {
    const wanted = [];
    panels = panelBoxes();
    for (const place of places) {
      const [{ x, z, top }] = place.parts;
      place.far = flying ? ctx.camera.position.distanceTo(wall.set(x, top, z)) : wallsAway(place);
      if (!flying && place.far < NEAR) findWall(place); else place.wall = null;
      locate(place, flying);
      if (place.on && free(place.left, place.top)) wanted.push(place);
    }
    wanted.sort((a, b) => (b === shown?.place) - (a === shown?.place) || a.far - b.far);
    const up = [];
    for (const place of wanted) if (!up.some((o) => Math.hypot(o.left - place.left, o.top - place.top) < APART)) up.push(place);
    for (const place of places) {
      place.shown = up.includes(place);
      if (place.shown) place.node ??= sign(place);
      if (place.node && place.node.hidden === place.shown) {
        if (!place.shown && place.node === document.activeElement) place.node.blur();
        place.node.hidden = !place.shown;
      }
    }
  }
  function sign(place) {
    const { name } = place.story, node = button('sign', 'i', t('About {name}', { name }), (e) => open(place, !e.detail));
    node.dataset.name = name;
    keepToItself(node);
    root.insertBefore(node, note);
    return node;
  }

  function open(place, keyboard = false) {
    close();
    shown = { place, keyboard, leave: Math.max(LEAVE, wallsAway(place) + 60) }; // one opened from far away (tell) goes when the bike rides off
    root.hidden = false;
    note.hidden = true;
    ctx.fly.still = true;
    const { story } = place, { name, years } = story, head = el('header'), title = el('h2', '', name), from = el('ul');
    title.lang = 'sv';
    const shut = button('', '×', t('Close'), () => close());
    head.append(el('span', '', t('About this building')), shut);
    from.append(...story.sources.map(({ title: words, url }) => {
      const li = el('li');
      li.append(away(words, url, { lang: 'sv' }));
      return li;
    }));
    const text = el('p', 'story');
    text.append(...linkStory(story[lang], links, { lang, id: story.id, sources: story.sources })
      .map((p) => (typeof p === 'string' ? p : away(p.text, p.url, p.hreflang && { hreflang: p.hreflang }))));
    card.replaceChildren(head, title, el('p', 'years', years[lang] ?? years), text, el('p', 'from', t('Sources:')), from);
    if (ctx.mode === 'fly') {
      const go = (words, walking) => button('ride', words, '', () => { const [{ x, z }] = place.parts; close(); ctx.player.walk(walking); ctx.land(x, z); });
      card.append(go(t('Ride there'), false), go(t('Walk there'), true));
    }
    card.hidden = false;
    card.classList.toggle('right', place.on && place.left < innerWidth / 2); // beside the building, not over it
    card.scrollTop = 0;
    place.node?.classList.add('open');
    if (keyboard) shut.focus();
    opened?.(story.id);
  }
  function close() {
    if (!shown) return;
    const { place, keyboard } = shown;
    shown = null;
    card.hidden = true;
    place.node?.classList.remove('open');
    if (keyboard && place.shown) place.node.focus();
    if (!on) root.hidden = true;
  }
  // Before main.js, where Escape takes off: with a card open it only closes that.
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && shown) { e.stopPropagation(); close(); } }, true);

  /** The building with a history that is seen at a point of the screen, or null: another house is, or the ground. The survey has one height for a whole church, so what is drawn decides. */
  function under(x, y) {
    const ray = new THREE.Raycaster(), p = new THREE.Vector3();
    ctx.camera.updateMatrixWorld();
    ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), ctx.camera);
    const { direction } = ray.ray;
    // Most lines pass over none of them, and need no closer look.
    let over = false;
    for (let d = 0; d < FINE && !over; d += STEP) { ray.ray.at(d, p); over = p.y < ctx.heightAt(p.x, p.z) + TALLEST && !!owner(p.x, p.z); }
    if (over) {
      const drawn = [];
      ctx.scene.traverseVisible((o) => { if (o.isMesh && o.geometry?.attributes.position && !o.userData.onCard) drawn.push(o); }); // onCard: the ground and streets far out, which would come back from the graphics card; the heights below know them
      for (const { point } of ray.intersectObjects(drawn, false)) {
        const { x, z } = p.copy(point).addScaledVector(direction, INTO), ground = ctx.heightAt(x, z), place = owner(x, z);
        if (place && point.y > ground + 0.3) return place;
        if (point.y < ground + 0.3 || topAt(ctx, x, z) > ground) return null;
        // Else a tree, a lamp or somebody in the street: the building behind it is meant.
      }
      return null;
    }
    for (let d = 0; d < 5000; d += STEP) { // there may be one so far away that perf.js shows a coarse version, which no line meets: there the outline does
      ray.ray.at(d, p);
      const place = owner(p.x, p.z);
      if (place?.parts.some((part) => p.y <= part.top && inside(part, p.x, p.z))) return place;
      if (p.y <= topAt(ctx, p.x, p.z)) return null;
    }
    return null;
  }
  const canvas = ctx.renderer.domElement;
  canvas.addEventListener('pointerdown', (e) => { press = { x: e.clientX, y: e.clientY, at: e.timeStamp }; });
  // Before the click of main.js, which lands. map-gestures.js has already taken away the end of a drag.
  canvas.addEventListener('click', (e) => {
    if (!on || (ctx.mode !== 'fly' && ctx.mode !== 'ride')) return;
    if (ctx.mode === 'ride' && press && (Math.hypot(e.clientX - press.x, e.clientY - press.y) > TAP[0] || e.timeStamp - press.at > TAP[1])) return;
    const place = under(e.clientX, e.clientY);
    if (!place) return;
    e.stopImmediatePropagation();
    open(place);
  }, true);

  /** What to do now, or where to go if there is nothing here. */
  function tell(flying) {
    if (places.some((p) => p.shown)) { note.textContent = t('Click a sign or its building to read its history.'); return; }
    const from = flying ? ctx.fly.target : ctx.player.position, far = ({ parts: [p] }) => Math.hypot(p.x - from.x, p.z - from.z);
    const next = places.reduce((a, b) => (far(b) < far(a) ? b : a));
    note.textContent = t('No building with a history in sight. The nearest: {name}, {metres} m away.', { name: next.story.name, metres: Math.round(far(next) / 10) * 10 });
  }

  return {
    show(now) {
      on = now;
      wait = 0;
      told = on ? TOLD : 0;
      if (on) return;
      close();
      root.hidden = true;
      for (const place of places) { place.shown = place.on = false; if (place.node) place.node.hidden = true; } // a card can still open: tell()
    },
    // For other features, whether the signs are on or not. A place: { story, parts }.
    place: (id) => places.find(({ story }) => story.id === id),
    /** The place with a history that stands on a point, if any. */
    owner,
    wallsAway,
    /** Opens the card of a place, on the left: the card of the clue hunt is on the right. */
    tell(place, keyboard = false) { open(place, keyboard); card.classList.remove('right'); },
    /** Whether the card shows this very building. */
    tells: (place) => shown?.place === place,
    close,
    /** Called in every frame. */
    follow(dt) {
      if ((!on && !shown) || ctx.loading.active) return;
      const flying = ctx.mode === 'fly', hidden = ctx.covered || ctx.mode === 'landing';
      if (hidden) close();
      if (root.hidden !== hidden) root.hidden = hidden;
      if (hidden) return;
      if (!on) { // only a card, opened by tell()
        if (!flying && wallsAway(shown.place) > shown.leave) close();
        return;
      }
      ctx.camera.updateMatrixWorld();
      if ((wait -= dt) <= 0) {
        wait = 0.25;
        arrange(flying);
        if (told > 0) tell(flying);
        if (shown && !flying && shown.place.far > shown.leave) close();
      }
      if (told > 0) told -= dt;
      const quiet = told <= 0 || !!shown;
      if (note.hidden !== quiet) note.hidden = quiet;
      for (const place of places) {
        if (!place.shown) continue;
        locate(place, flying);
        place.node.style.transform = `translate(${place.left.toFixed(1)}px, ${place.top.toFixed(1)}px)`;
      }
    },
  };
}
