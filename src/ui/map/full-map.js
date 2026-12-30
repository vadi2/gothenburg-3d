// The big map: M or the word Map opens it. Drag, scroll or pinch to look around, click a street to go there.
import { t } from '../../core/i18n.js';
import { isGameKey } from '../../core/keys.js';
import { drawLabels } from './draw-labels.js';
import { emptiness } from './pack.js';

const MAX_PX = 3;            // CSS px per metre
const START_PX = 0.4;
const EDGE = { minx: -4000, maxx: 4000, minz: -2600, maxz: 4200 }; // m, until the map knows how far the city goes
const MARGIN = 80;           // px beyond the city's edge you can look, so nothing stays under the buttons
const CLEAR = 3, GONE = 7;   // squares of map.reach from the nearest house or street: up to there the map is as it is, from there on nothing but paper
const SNAP_PX = 26;          // how close to a street a click must be
const PAN = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [1, 0], ArrowLeft: [1, 0], KeyD: [-1, 0], ArrowRight: [-1, 0] };
const NOT_RIDEABLE = new Set(['motorway', 'trunk', 'steps']); // same rule as player.spawnOnRoad

const HTML = `
  <canvas></canvas>
  <div class="map-tip" role="status"></div>
  <div class="map-buttons">
    <button type="button" data-do="close" title="${t('Close (Esc)')}" aria-label="${t('Close map')}">✕</button>
    <button type="button" data-do="in" title="${t('Zoom in (+)')}" aria-label="${t('Zoom in')}">+</button>
    <button type="button" data-do="out" title="${t('Zoom out (−)')}" aria-label="${t('Zoom out')}">−</button>
    <button type="button" data-do="me" title="${t('Back to where I am (0)')}" aria-label="${t('Show where I am')}">➤</button>
  </div>`;

/** where(): { x, z, heading } to mark as "you". */
export function createFullMap(ctx, map, where) {
  const root = Object.assign(document.createElement('div'), { id: 'map-view', hidden: true, innerHTML: HTML });
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', t('Map of Göteborg'));
  document.body.append(root);
  const canvas = root.querySelector('canvas'), tip = root.querySelector('.map-tip'), g = canvas.getContext('2d');
  const view = { x: 0, z: 0, px: START_PX };
  const fingers = new Map();
  let edge = EDGE, fade = null;
  let W = 1, H = 1, density = 1, open = false, dirty = true, moved = 0, hover = null, mouse = null, speed = 0, notice = 0;

  function resize() {
    W = innerWidth; H = innerHeight; density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * density); canvas.height = Math.round(H * density);
    clamp();
  }
  /** Keep the screen filled with city, give or take a margin; centre the city when all of it fits. */
  function within(v, min, max, half) {
    if (max - min <= 2 * half + 1e-6) return (min + max) / 2;
    const slack = half - MARGIN / view.px;
    return Math.min(max - slack, Math.max(min + slack, v));
  }
  function clamp() {
    const min = Math.min(W / (edge.maxx - edge.minx), H / (edge.maxz - edge.minz));
    view.px = Math.min(MAX_PX, Math.max(min, view.px));
    view.x = within(view.x, edge.minx, edge.maxx, W / 2 / view.px);
    view.z = within(view.z, edge.minz, edge.maxz, H / 2 / view.px);
    dirty = true;
  }
  const toWorld = (sx, sy) => [view.x + (sx - W / 2) / view.px, view.z + (sy - H / 2) / view.px];
  /** Zoom by f, keeping the spot under (sx, sy) in place. */
  function zoom(f, sx = W / 2, sy = H / 2) {
    const [x, z] = toWorld(sx, sy);
    view.px *= f; clamp();
    const [nx, nz] = toWorld(sx, sy);
    view.x += x - nx; view.z += z - nz; clamp();
  }
  function pan(dx, dy) { view.x -= dx / view.px; view.z -= dy / view.px; clamp(); }
  function centreOnMe() { const me = where(); view.x = me.x; view.z = me.z; clamp(); }

  const streetAt = (sx, sy) => {
    const [x, z] = toWorld(sx, sy), r = Math.min(400, SNAP_PX / view.px), ok = (s) => !NOT_RIDEABLE.has(s.cls) && s.level === 0;
    // People aim at streets with names, not at the unnamed path beside them.
    const near = ctx.nearestRoad(x, z, r * 0.5, (s) => !!s.name && ok(s)) ?? ctx.nearestRoad(x, z, r, ok);
    if (near) return near;
    const far = map.nearestFar(x, z, r);
    return far && map.reach && emptiness(map.reach, far.x, far.z) >= GONE ? null : far; // none where the map is plain paper
  };

  function go(sx, sy) {
    const r = streetAt(sx, sy);
    if (!r) { tip.textContent = ctx.player.walking ? t('No street there to walk to') : t('No street there to ride on'); notice = performance.now() + 2000; return; }
    const flying = ctx.mode === 'fly';
    speed = 0; // arrive standing still
    show(false);
    ctx.land(r.x, r.z, !flying, r.along); // from the air: swoop down; from the street: just be there
  }

  function show(on) {
    if (on === open || (on && ctx.mode === 'landing')) return;
    open = on; root.hidden = !on; ctx.covered = on;
    if (on) {
      speed = ctx.player.speed;
      dispatchEvent(new Event('blur')); // let go of any key or finger that is driving
      view.px = Math.max(view.px, START_PX);
      resize(); centreOnMe();
      hover = mouse = null; notice = 0; tip.textContent = '';
    } else {
      fingers.clear(); map.tidy();
      if (ctx.mode === 'ride') ctx.player.speed = speed;
    }
  }

  // ---------- Input. Nothing below may reach the bike or the fly camera.
  addEventListener('keydown', (e) => {
    if (!isGameKey(e)) return;
    const toggles = /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() === 'm' : e.code === 'KeyM' && e.key !== ','; // by the letter: a French keyboard has its M elsewhere
    if (!toggles && (!open || e.code === 'KeyV' || e.code === 'Tab')) return;
    e.stopPropagation();
    // core/keys.js will not see this key, so keep it from the browser here (Firefox would open its find bar).
    if (e.key.length === 1 && !(e.code === 'Space' && e.target?.closest?.('button'))) e.preventDefault();
    if (toggles) { if (!e.repeat) show(!open); return; }
    if (e.code === 'Escape') show(false);
    else if (PAN[e.code]) { pan(PAN[e.code][0] * 90, PAN[e.code][1] * 90); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') zoom(1.4);
    else if (e.key === '-') zoom(1 / 1.4);
    else if (e.key === '0') centreOnMe();
  }, true);
  root.addEventListener('wheel', (e) => {
    e.preventDefault(); e.stopPropagation();
    zoom(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * 0.0025), e.clientX, e.clientY);
  }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    if (!fingers.size) moved = 0; else moved = Infinity; // a second finger is never a tap
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId);
    if (!f) { mouse = [e.clientX, e.clientY]; dirty = true; return; }
    const before = [...fingers.values()].map((p) => [...p]);
    const dx = e.clientX - f[0], dy = e.clientY - f[1];
    f[0] = e.clientX; f[1] = e.clientY; moved += Math.hypot(dx, dy);
    if (fingers.size === 1) { if (moved > 6) { pan(dx, dy); mouse = null; } return; }
    const after = [...fingers.values()], gap = ([a, b]) => Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]));
    pan(dx / 2, dy / 2);
    zoom(gap(after) / gap(before), (after[0][0] + after[1][0]) / 2, (after[0][1] + after[1][1]) / 2);
  });
  canvas.addEventListener('pointerup', (e) => { if (fingers.delete(e.pointerId) && moved <= 6) go(e.clientX, e.clientY); });
  canvas.addEventListener('pointercancel', (e) => fingers.delete(e.pointerId));
  canvas.addEventListener('pointerleave', () => { mouse = null; dirty = true; });
  root.addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do;
    if (what === 'close') show(false);
    else if (what === 'in') zoom(1.6);
    else if (what === 'out') zoom(1 / 1.6);
    else if (what === 'me') centreOnMe();
    e.target.closest('button')?.blur();
  });
  addEventListener('resize', () => { if (open) resize(); });
  map.onTile(() => {
    dirty = true;
    if (edge !== EDGE || !map.reach) return;
    const { x0, z0, cell, cols, rows } = map.reach, rim = (GONE - 2) * cell; // the squares round the last houses are paper: two of them stay in view
    edge = { minx: x0 + rim, maxx: x0 + cols * cell - rim, minz: z0 + rim, maxz: z0 + rows * cell - rim };
  });

  // ---------- Drawing
  /** The map ends where the houses end: from there on it fades into plain paper. */
  function drawEdge() {
    const night = map.theme === 'night', paper = night ? '#18222b' : '#c9c5bc', { reach } = map;
    root.classList.toggle('night', night);
    if (!reach) return;
    if (fade?.paper !== paper) fade = { paper, image: fadeOf(reach, paper) };
    const { x0, z0, cell, cols, rows } = reach, x = (x0 - view.x) * view.px, y = (z0 - view.z) * view.px, w = cols * cell * view.px, h = rows * cell * view.px;
    g.imageSmoothingQuality = 'high';
    g.drawImage(fade.image, x, y, w, h);
    g.beginPath(); g.rect(-W, -H, 2 * W, 2 * H); g.rect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle = paper; g.fill('evenodd');
  }

  const going = (street) => {
    if (ctx.player.walking) return street ? t('Walk to {street}', { street }) : t('Walk here');
    return street ? t('Ride to {street}', { street }) : t('Ride here');
  };

  function draw() {
    g.setTransform(density, 0, 0, density, 0, 0);
    g.fillStyle = map.land; g.fillRect(0, 0, W, H);
    g.translate(W / 2, H / 2);
    map.draw(g, view.x, view.z, view.px, W / 2 / view.px, H / 2 / view.px, density, true);
    drawEdge();
    hover = mouse && streetAt(...mouse);
    if (hover) {
      const p = hover.seg.xz;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo((p[i] - view.x) * view.px, (p[i + 1] - view.z) * view.px);
      g.lineCap = g.lineJoin = 'round';
      g.lineWidth = Math.max(5, hover.seg.width * view.px + 2); g.strokeStyle = '#d8432e99'; g.stroke();
    }
    for (const mark of ctx.mapMarks ?? []) mark(g, view); // of other features: clue-hunt.js. Under the names
    drawLabels(g, view, map.labels(view.px), ctx.bikeShare?.stations ?? [], (x, y) => Math.abs(x) < W / 2 + 80 && Math.abs(y) < H / 2 + 20, map.theme);
    if (hover) {
      g.beginPath(); g.arc((hover.x - view.x) * view.px, (hover.z - view.z) * view.px, 6, 0, Math.PI * 2);
      g.fillStyle = '#d8432e'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
    }
    const me = where();
    drawArrow(g, (me.x - view.x) * view.px, (me.z - view.z) * view.px, Math.PI - me.heading);
    if (performance.now() > notice) {
      const text = hover ? going(hover.seg.name?.normalize('NFC')) : '';
      if (tip.textContent !== text) tip.textContent = text;
    }
    canvas.style.cursor = fingers.size ? 'grabbing' : hover ? 'pointer' : 'grab';
  }

  return {
    toggle: () => show(!open),
    get open() { return open; },
    view,
    /** Call every frame. */
    update() {
      if (!open) return;
      if (ctx.mode === 'ride') ctx.player.speed = 0; // the bike waits while you read the map
      if (dirty || (notice && performance.now() > notice)) { dirty = false; if (performance.now() > notice) notice = 0; draw(); }
    },
  };
}

/** A pixel for every square of the map: paper, the thicker the farther the last house or street. */
function fadeOf({ cols, rows, far }, paper) {
  const image = Object.assign(document.createElement('canvas'), { width: cols, height: rows }), g = image.getContext('2d'), [r, green, b] = paper.match(/\w\w/g).map((v) => parseInt(v, 16));
  const pixels = g.createImageData(cols, rows);
  far.forEach((d, i) => {
    const t = Math.min(1, Math.max(0, (d - CLEAR) / (GONE - CLEAR)));
    pixels.data.set([r, green, b, 255 * t * t * (3 - 2 * t)], i * 4);
  });
  g.putImageData(pixels, 0, 0);
  return image;
}

/** The red "you are here" arrow. */
function drawArrow(g, x, y, angle) {
  g.save();
  g.translate(x, y); g.rotate(angle); g.scale(1.3, 1.3);
  g.beginPath();
  g.moveTo(0, -9); g.lineTo(6.5, 7); g.lineTo(0, 3.5); g.lineTo(-6.5, 7); g.closePath();
  g.fillStyle = '#d8432e'; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.lineJoin = 'round';
  g.stroke(); g.fill();
  g.restore();
}
