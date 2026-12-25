// Corner minimap (canvas 2D), compass ring and the current district (ctx.minimap.district, shown by src/ui/hud.js).
// Starts after the player can already ride; the map itself is drawn by a worker (src/ui/map/).
// Click it or press M for the full map (src/ui/map/full-map.js), + and - to zoom, N for north-up.
import { pointInRing, ringBounds } from '../core/geo.js';
import { t } from '../core/i18n.js';
import { isGameKey } from '../core/keys.js';
import { DISTRICTS } from '../ui/map/districts.js';
import { drawLabels } from '../ui/map/draw-labels.js';
import { createMapEngine } from '../ui/map/engine.js';
import { createFullMap, drawArrow } from '../ui/map/full-map.js';

const SIZE = 184;            // css px; shrinks on small screens, grows on very tall ones
const REDRAW_S = 1 / 20;
const RADII = [110, 190, 320, 550, 950]; // zoom steps while riding: metres from the bike to the map's edge
const BAND = 17;             // px, compass ring

export default {
  name: 'minimap',
  order: -1, // before any landmark takes its plain building out of the shared data; costs next to nothing
  init(ctx) {
    const ui = buildUi();
    const map = createMapEngine(ctx);
    let started = false;
    // The engine also draws the maps on the bike-share signs (src/bike/sign-map.js).
    const districts = DISTRICTS.map(([name, flat]) => ({ name, ring: flat, ...ringBounds(flat) }));
    let northUp = false, zoom = 1, sinceDraw = Infinity, sinceDistrict = Infinity, wasFlying = true;

    const toggle = () => { northUp = !northUp; sinceDraw = Infinity; full.setNorth(northUp); };
    addEventListener('keydown', (e) => {
      if (!isGameKey(e)) return;
      if (e.code === 'KeyN' && !e.repeat) toggle();
      else if (e.key === '+' || e.key === '=') zoomBy(-1);
      else if (e.key === '-') zoomBy(1);
    });
    const zoomBy = (d) => { if (ctx.mode === 'ride') zoom = Math.max(0, Math.min(RADII.length - 1, zoom + d)); };
    let turned = 0;
    ui.canvas.addEventListener('wheel', (e) => {
      if (ctx.mode !== 'ride') return; // while flying the wheel zooms the camera, and the map follows
      e.preventDefault();
      turned += e.deltaY * (e.deltaMode ? 30 : 1);
      if (Math.abs(turned) > 60) { zoomBy(Math.sign(turned)); turned = 0; }
    }, { passive: false });
    ui.canvas.addEventListener('click', () => full.toggle());

    /** What the map shows; also read by tests. */
    const state = (ctx.minimap = { x: 0, z: 0, heading: 0, radius: RADII[zoom], district: '', engine: map });
    const full = createFullMap(ctx, map, () => state, toggle);
    state.full = full;
    const dir = new ctx.THREE.Vector3();

    ctx.onUpdate((dt) => {
      if (!started) { started = true; map.start().catch((err) => console.error('[minimap]', err)); } // first frame after boot
      map.setNight(ctx.sky?.night > 0.5); // when the clock shows a moon
      full.update();
      sinceDraw += dt; sinceDistrict += dt;
      if (sinceDraw < REDRAW_S) return;
      sinceDraw = 0;
      const flying = ctx.mode === 'fly';
      if (flying) {
        // Centre on the point the camera looks at.
        const cam = ctx.camera.position;
        ctx.camera.getWorldDirection(dir);
        const t = dir.y < -0.05 ? cam.y / -dir.y : 0;
        state.x = cam.x + dir.x * t; state.z = cam.z + dir.z * t;
        state.heading = Math.atan2(dir.x, dir.z);
        state.radius = Math.min(2500, Math.max(400, t * 1.4));
      } else {
        const p = ctx.player;
        state.x = p.position.x; state.z = p.position.z;
        state.heading = p.heading;
        const target = RADII[zoom];
        state.radius = wasFlying || Math.abs(state.radius - target) < 1 ? target : state.radius + (target - state.radius) * 0.35;
      }
      wasFlying = flying;
      if (!full.open) draw(ui, map, state, northUp, ctx.bikeShare?.stations ?? []);
      if (sinceDistrict > 0.5) {
        sinceDistrict = 0;
        state.district = districtAt(districts, state.x, state.z);
      }
    });
  },
};

function buildUi() {
  const canvas = document.createElement('canvas');
  canvas.id = 'minimap';
  canvas.title = t('Open the map (M)');
  canvas.setAttribute('role', 'button');
  canvas.setAttribute('aria-label', t('Open the map'));
  canvas.style.cssText = `position:fixed;top:12px;right:12px;width:min(max(${SIZE}px,17vh),32vw,40vh);aspect-ratio:1;`
    + 'border-radius:50%;cursor:pointer;box-shadow:0 2px 10px #0006;user-select:none;';
  document.body.append(canvas);

  const ui = { canvas, g: canvas.getContext('2d'), size: 0 };
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ui.size = canvas.clientWidth || SIZE;
    canvas.width = canvas.height = Math.round(ui.size * dpr);
  };
  resize();
  addEventListener('resize', resize);
  return ui;
}

/** Smallest district containing the point (DISTRICTS is sorted by size), or ''. */
function districtAt(districts, x, z) {
  for (const d of districts) {
    if (x < d.minx || x > d.maxx || z < d.minz || z > d.maxz) continue;
    if (pointInRing(x, z, d.ring)) return d.name;
  }
  return '';
}

// ---------- Drawing

function draw(ui, map, s, northUp, stations) {
  const { g, canvas, size } = ui;
  const R = size / 2, k = canvas.width / size, px = R / s.radius; // css px per metre
  // Forward is (sin h, cos h) in (x, z); canvas x = east and y = south, so this turns forward to "up".
  const rot = northUp ? 0 : s.heading - Math.PI;

  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = map.land;
  g.fillRect(0, 0, size, size);
  g.translate(R, R);
  g.save();
  g.rotate(rot);
  map.draw(g, s.x, s.z, px, s.radius, s.radius, k);
  g.restore();

  const seen = R; // icons slide in from behind the ring
  g.save();
  g.beginPath(); g.arc(0, 0, R - BAND, 0, Math.PI * 2); g.clip();
  drawLabels(g, { x: s.x, z: s.z, px, rot }, map.labels(px, true, RADII.includes(s.radius)), stations, (x, y) => x * x + y * y < seen * seen, map.theme, R - BAND - 1);
  g.restore();
  drawArrow(g, 0, 0, rot + Math.PI - s.heading); // the bike, or the view direction while flying

  // Compass ring.
  const band = BAND;
  g.beginPath();
  g.arc(0, 0, R - band / 2, 0, Math.PI * 2);
  g.strokeStyle = '#16222de0'; g.lineWidth = band;
  g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 12px system-ui, sans-serif';
  for (let q = 0; q < 16; q++) {
    const a = rot + (q * Math.PI) / 8, dx = Math.sin(a), dy = -Math.cos(a), m = R - band / 2;
    if (q % 4 === 0) {
      g.fillStyle = q === 0 ? '#ff8a70' : '#f3efe6';
      g.fillText(t('NESW')[q / 4], dx * m, dy * m + 0.5); // letters stay upright
    } else {
      const h = q % 2 ? 2 : 3.5;
      g.beginPath();
      g.moveTo(dx * (m - h), dy * (m - h)); g.lineTo(dx * (m + h), dy * (m + h));
      g.strokeStyle = '#f3efe699'; g.lineWidth = 1;
      g.stroke();
    }
  }
}
