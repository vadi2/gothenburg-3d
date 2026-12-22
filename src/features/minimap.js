// Corner minimap (canvas 2D), compass ring and the current district's name in the HUD.
// Starts after the player can already ride; the map itself is drawn by a worker (src/ui/map/).
// Click the map or press N to switch between heading-up and north-up.
import { pointInRing, ringBounds } from '../core/geo.js';
import { DISTRICTS } from '../ui/map/districts.js';
import { createMapEngine } from '../ui/map/engine.js';

const SIZE = 184;            // css px, shrinks on small screens
const REDRAW_S = 1 / 20;
const RIDE_RADIUS = 190;     // metres from the bike to the map's edge

export default {
  name: 'minimap',
  order: -1, // before any landmark takes its plain building out of the shared data; costs next to nothing
  init(ctx) {
    const ui = buildUi();
    const map = createMapEngine(ctx);
    let started = false;
    const districts = DISTRICTS.map(([name, flat]) => ({ name, ring: flat, ...ringBounds(flat) }));
    let northUp = false, sinceDraw = Infinity, sinceDistrict = Infinity;

    const toggle = () => { northUp = !northUp; sinceDraw = Infinity; };
    ui.canvas.addEventListener('click', toggle);
    addEventListener('keydown', (e) => { if (e.code === 'KeyN' && !e.repeat && !e.ctrlKey && !e.metaKey) toggle(); });

    /** What the map shows; also read by tests. */
    const state = (ctx.minimap = { x: 0, z: 0, heading: 0, radius: RIDE_RADIUS, district: '' });
    const dir = new ctx.THREE.Vector3();

    ctx.onUpdate((dt) => {
      if (!started) { started = true; map.start().catch((err) => console.error('[minimap]', err)); } // first frame after boot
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
        state.radius = RIDE_RADIUS;
      }
      draw(ui, map, state, northUp);
      if (sinceDistrict > 0.5) {
        sinceDistrict = 0;
        state.district = districtAt(districts, state.x, state.z);
        if (ui.label.textContent !== state.district) ui.label.textContent = state.district;
      }
    });
  },
};

function buildUi() {
  const canvas = document.createElement('canvas');
  canvas.id = 'minimap';
  canvas.title = 'Click or press N: north up / heading up';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Minimap');
  canvas.style.cssText = `position:fixed;top:14px;right:14px;width:min(${SIZE}px,32vw);aspect-ratio:1;`
    + 'border-radius:50%;cursor:pointer;box-shadow:0 2px 10px #0006;user-select:none;';
  document.body.append(canvas);

  const label = document.createElement('div');
  label.id = 'hud-district';
  label.style.cssText = 'font-size:15px;opacity:.9;';
  document.getElementById('hud-street').after(label);

  const ui = { canvas, label, g: canvas.getContext('2d'), size: 0 };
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

function draw(ui, map, s, northUp) {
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

  // Player arrow (or view direction while flying).
  g.save();
  g.rotate(rot + Math.PI - s.heading);
  g.beginPath();
  g.moveTo(0, -9); g.lineTo(6.5, 7); g.lineTo(0, 3.5); g.lineTo(-6.5, 7); g.closePath();
  g.fillStyle = '#d8432e'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineJoin = 'round';
  g.stroke(); g.fill();
  g.restore();

  // Compass ring.
  const band = 17;
  g.beginPath();
  g.arc(0, 0, R - band / 2, 0, Math.PI * 2);
  g.strokeStyle = '#1d2b38d9'; g.lineWidth = band;
  g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 12px system-ui, sans-serif';
  for (let q = 0; q < 16; q++) {
    const a = rot + (q * Math.PI) / 8, dx = Math.sin(a), dy = -Math.cos(a), m = R - band / 2;
    if (q % 4 === 0) {
      g.fillStyle = q === 0 ? '#ff8a70' : '#f3efe6';
      g.fillText('NESW'[q / 4], dx * m, dy * m + 0.5); // letters stay upright
    } else {
      const h = q % 2 ? 2 : 3.5;
      g.beginPath();
      g.moveTo(dx * (m - h), dy * (m - h)); g.lineTo(dx * (m + h), dy * (m + h));
      g.strokeStyle = '#f3efe699'; g.lineWidth = 1;
      g.stroke();
    }
  }
}
