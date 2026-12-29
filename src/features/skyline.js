// The names of what you see on the skyline, each on a line down to its place, with how far away it is. While riding only what no house hides.
import * as THREE from 'three';
import { lang } from '../core/i18n.js';
import { clearWay, onScreen, panelBoxes, topAt } from '../ui/sight.js';
import { PLACES } from '../ui/map/places.js';
import './skyline.css';

const NEAR = 70, FAR = 4200;     // m
const MOST = { fly: 9, ride: 6 };
const TOP = 34;                  // px from the top edge
const ROW = 46;                  // px between two names over each other
const RAISE = { fly: 74, ride: 60 }; // px of line under a name, at least

export default {
  name: 'skyline',
  order: 92,
  init(ctx) {
    const root = Object.assign(document.createElement('div'), { id: 'skyline' });
    root.setAttribute('aria-hidden', 'true'); // the map lists the same places
    document.body.append(root);
    const places = PLACES.map(([name, x, z]) => ({ name, x, z, top: null, seen: false, row: 0, node: null, shown: false, sx: 0, sy: 0, d: 0 }));
    const dir = new THREE.Vector3(), spot = {};
    let next = 0, wait = 0, mode = null;

    function look(p) {
      p.top = topAt(ctx, p.x, p.z) + 4; // again each time: houses further out arrive later
      const c = ctx.camera.position;
      dir.set(p.x - c.x, p.top - c.y, p.z - c.z);
      const d = dir.length();
      p.seen = clearWay(ctx, c, dir.divideScalar(d), d - 60); // its own walls do not hide it
    }
    function place(p) {
      if (p.top === null) return false;
      const { x, y, on } = onScreen(ctx.camera, p.x, p.top, p.z, spot);
      p.sx = x; p.sy = y;
      return on && x > 14 && x < innerWidth - 14 && y > 40 && y < innerHeight * 0.86;
    }
    /** Which names, and which row each stands in, so that none lies on another or on the clock. */
    function arrange(flying) {
      const from = flying ? ctx.fly.target : ctx.player.position;
      for (const p of places) p.d = Math.hypot(p.x - from.x, p.z - from.z);
      const wanted = places
        .filter((p) => place(p) && p.d > NEAR && p.d < FAR && (flying || p.seen) && !ctx.unnamed?.(p.x, p.z))
        .sort((a, b) => a.d - b.d)
        .slice(0, MOST[mode]);
      const boxes = [...(ctx.pinWords ?? []), ...panelBoxes()];
      for (const p of wanted) {
        p.node ??= make(p);
        const width = p.node.offsetWidth + 14, base = p.sy - RAISE[mode];
        const turned = p.sx + width > innerWidth - 12, left = turned ? p.sx - width : p.sx; // at the right edge the words stand left of their line
        const free = (up) => !boxes.some(([l, t, r, b]) => left < r && left + width > l && base - up < b && base - up + ROW > t);
        let up = Math.min(0, base - TOP); // never above the edge
        while (base - up >= TOP && !free(up)) up += 10;
        if (base - up < TOP) for (up = Math.min(0, base - TOP); base - up < p.sy - 20 && !free(up);) up -= 10; // no room above: a shorter line
        if (left < 12 || !free(up)) { p.full = true; continue; }
        p.full = false;
        p.row = up;
        boxes.push([left, base - p.row, left + width, base - p.row + ROW]);
        p.node.classList.toggle('turned', turned);
        p.node.lastChild.textContent = distance(p.d);
      }
      for (const p of places) {
        const on = wanted.includes(p) && !p.full;
        if (on === p.shown) continue;
        p.shown = on;
        p.node?.classList.toggle('on', on);
      }
    }
    function make(p) {
      const node = document.createElement('div');
      node.append(document.createElement('i'), Object.assign(document.createElement('b'), { textContent: p.name, lang: 'sv' }), document.createElement('span'));
      root.append(node);
      return node;
    }

    ctx.onUpdate((dt) => {
      if (ctx.loading.active) return; // the picture stands still while a jump is prepared
      const flying = ctx.mode === 'fly';
      if (!flying) look(places[next = (next + 1) % places.length]); // one in each frame
      else for (const p of places) p.top ??= topAt(ctx, p.x, p.z) + 4;
      if (ctx.mode !== mode) { mode = ctx.mode; wait = 0; root.hidden = mode === 'landing'; }
      if (mode === 'landing') return;
      if ((wait -= dt) <= 0) { wait = 0.3; arrange(flying); }
      for (const p of places) {
        if (!p.shown) continue;
        place(p);
        p.at = p.from === mode ? p.at + (p.row - p.at) * Math.min(1, dt * 8) : p.row; // glides to another row, but not when the mode changes
        p.from = mode;
        const y = p.sy - RAISE[mode] - p.at;
        p.node.style.transform = `translate(${p.sx.toFixed(1)}px, ${y.toFixed(1)}px)`;
        p.node.firstChild.style.transform = `scaleY(${Math.max(1, p.sy - y).toFixed(1)})`;
      }
    });
  },
};

const distance = (d) => (d < 995 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace('.', lang === 'sv' ? ',' : '.')} km`);
