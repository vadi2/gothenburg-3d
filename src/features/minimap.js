// The map of the city: its engine (a worker, src/ui/map/), the word "Map" at the bottom right and key M, which open it (src/ui/map/full-map.js), and
// the district one is in (ctx.minimap.district, shown by src/ui/hud.js). The engine also draws the maps on the bike-share signs (src/bike/sign-map.js).
import { pointInRing, ringBounds } from '../core/geo.js';
import { t } from '../core/i18n.js';
import { DISTRICTS } from '../ui/map/districts.js';
import { createMapEngine } from '../ui/map/engine.js';
import { createFullMap } from '../ui/map/full-map.js';

const DISTRICT_S = 0.5;

export default {
  name: 'minimap',
  order: -1, // before any landmark takes its plain building out of the shared data; costs next to nothing
  init(ctx) {
    const map = createMapEngine(ctx);
    let started = false, sinceDistrict = Infinity;
    const outlines = (list) => list.map(([name, flat]) => ({ name, ring: flat, ...ringBounds(flat) }));
    const districts = outlines(DISTRICTS);
    let far = null; // those of the land round the city, fetched when somebody is there
    const farDistricts = () => {
      if (!far) {
        far = [];
        ctx.background('far-districts', import('../ui/map/far-districts.js').then((m) => { far = outlines(m.FAR_OUTLINES); }, (err) => console.warn('[map] without the far districts:', err.message)));
      }
      return far;
    };

    /** Where one is, or looks at from the air; also read by tests. */
    const state = (ctx.minimap = { x: 0, z: 0, heading: 0, district: '', engine: map });
    const full = state.full = createFullMap(ctx, map, () => state);
    const open = Object.assign(document.createElement('button'), { type: 'button', id: 'map-open', title: t('Open the map (M)'), textContent: t('Map') });
    open.addEventListener('click', () => { open.blur(); full.toggle(); }); // blur so Space/Enter stay game keys
    document.getElementById('hud-menu').append(open);
    const dir = new ctx.THREE.Vector3();

    ctx.onUpdate((dt) => {
      if (!started) { started = true; map.start().catch((err) => console.error('[minimap]', err)); } // first frame after boot
      map.setNight(ctx.sky?.night > 0.5); // when the clock shows a moon
      full.update();
      if (ctx.mode === 'fly') {
        // The point the camera looks at.
        const cam = ctx.camera.position;
        ctx.camera.getWorldDirection(dir);
        const t = dir.y < -0.05 ? cam.y / -dir.y : 0;
        state.x = cam.x + dir.x * t; state.z = cam.z + dir.z * t;
        state.heading = Math.atan2(dir.x, dir.z);
      } else {
        const p = ctx.player;
        state.x = p.position.x; state.z = p.position.z;
        state.heading = p.heading;
      }
      if ((sinceDistrict += dt) > DISTRICT_S) { sinceDistrict = 0; state.district = districtAt(districts, state.x, state.z) || districtAt(farDistricts(), state.x, state.z); }
    });
  },
};

/** Smallest district containing the point (both lists are sorted by size, the municipalities last), or ''. */
function districtAt(districts, x, z) {
  for (const d of districts) {
    if (x < d.minx || x > d.maxx || z < d.minz || z > d.maxz) continue;
    if (pointInRing(x, z, d.ring)) return d.name;
  }
  return '';
}
