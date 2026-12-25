// Names on the maps of the bike-share signs and on the full map, checked at the start of every named stretch of street. No browser or build needed: node tests/map-labels.mjs
import { readFileSync } from 'node:fs';
import { packCity } from '../src/ui/map/pack.js';
import { createLabeller, FONT } from '../src/ui/map/labels.js';
import { drawLabels } from '../src/ui/map/draw-labels.js';

const json = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const roads = json('roads');
const city = await packCity({ ...roads, water: [], landuse: [], buildings: [] });
const layout = createLabeller(city, (text) => text.length * 6.2); // about right for the 11 px street font

// A stand-in canvas that notes where street names and icons go.
let names, icons, origin, turn;
const g = new Proxy({}, {
  set: (t, k, v) => { t[k] = v; return true; },
  get: (t, k) => ({
    translate: (x, y) => { origin = [x, y]; }, rotate: (a) => { turn = a; },
    fillText: (text) => t.font === FONT.street && names.push({ text, x: origin[0], y: origin[1], a: turn, w: text.length * 6.2 }),
    arc: (x, y, r) => icons.push([x, y, r]),
  })[k] ?? t[k] ?? (() => {}),
});

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const spots = []; // all of them: a sample of a few hundred gives quite another share without a name, depending on where it starts
for (let s = 0; s < city.kind.length; s++) if (city.nameOf[s]) {
  const p = city.ringAt[city.shapeAt[s]];
  spots.push({ x: city.xz[p], z: city.xz[p + 1] });
}
const stations = spots.filter((_, i) => i % 23 === 0);
for (const [view, w, h, px, most] of [['sign', 192, 292, 2 ** -0.5, 0.1], ['full map', 1280, 720, 0.5, 0.05]]) { // most: share of views allowed to have no name
  const labels = layout(px);
  let bare = 0, covered = 0;
  for (const s of spots) {
    names = []; icons = [];
    // Hundreds of street corners double as stations, far more than the city has.
    drawLabels(g, { ...s, px }, labels, stations, (x, y) => Math.abs(x) < w / 2 && Math.abs(y) < h / 2, 'day');
    if (!names.length) bare++;
    for (const n of names) {
      const ux = Math.cos(n.a), uy = Math.sin(n.a);
      if (icons.some(([x, y, r]) => Math.abs((x - n.x) * ux + (y - n.y) * uy) < n.w / 2 + r - 1 && Math.abs((y - n.y) * ux - (x - n.x) * uy) < 4 + r)) covered++;
    }
  }
  check('no icon touches a street name', !covered, `${view}: ${covered}`);
  check('most views name a street', bare / spots.length <= most, `${view}: ${Math.round((100 * bare) / spots.length)}% have none`);
}
check('enough spots', spots.length > 5000, `${spots.length}`);
process.exit(failed ? 1 : 0);
