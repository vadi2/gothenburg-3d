// Names on the minimap, checked at the start of every named stretch of street. No browser or build needed: node tests/map-labels.mjs
import { readFileSync } from 'node:fs';
import { packCity } from '../src/ui/map/pack.js';
import { createLabeller } from '../src/ui/map/labels.js';
import { drawLabels } from '../src/ui/map/draw-labels.js';

const json = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const roads = json('roads');
const city = await packCity({ ...roads, water: [], landuse: [], buildings: [] });
const layout = createLabeller(city, (text) => text.length * 6.2); // about right for the 11 px street font

// A stand-in canvas that notes where names and icons go.
let names, icons, origin, turn;
const g = new Proxy({}, {
  set: (t, k, v) => { t[k] = v; return true; },
  get: (t, k) => ({
    translate: (x, y) => { origin = [x, y]; }, rotate: (a) => { turn = a; },
    fillText: (text) => names.push({ text, x: origin[0], y: origin[1], a: turn, w: text.length * 6.2 }),
    arc: (x, y, r) => icons.push([x, y, r]),
  })[k] ?? t[k] ?? (() => {}),
});

let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };
const spots = []; // all of them: a sample of a few hundred gives 20 to 30% without a name, depending on where it starts
for (let s = 0; s < city.kind.length; s++) if (city.nameOf[s]) {
  const p = city.ringAt[city.shapeAt[s]], [x, z, x1, z1] = city.xz.subarray(p, p + 4);
  spots.push({ x, z, rot: Math.atan2(x1 - x, z1 - z) - Math.PI });
}
const stations = spots.filter((_, i) => i % 23 === 0);
for (const [size, metres, most] of [[184, 190, 0.15], [184, 550, 0.25], [125, 190, 1]]) { // most: share of views allowed to have no name
  const px = size / 2 / metres, round = size / 2 - 18, labels = layout(px, true);
  let bare = 0, covered = 0, cut = 0, hidden = 0;
  for (const s of spots) {
    names = []; icons = [];
    // Hundreds of street corners double as stations, far more than the city has.
    drawLabels(g, { ...s, px }, labels, stations, (x, y) => x * x + y * y < (size / 2) ** 2, 'day', round);
    if (!names.length) bare++;
    for (const n of names) {
      const ux = Math.cos(n.a), uy = Math.sin(n.a);
      if (icons.some(([x, y, r]) => Math.abs((x - n.x) * ux + (y - n.y) * uy) < n.w / 2 + r - 1 && Math.abs((y - n.y) * ux - (x - n.x) * uy) < 4 + r)) covered++;
      if (Math.abs(n.x * ux + n.y * uy) < n.w / 2 + 6 && Math.abs(n.y * ux - n.x * uy) < 13) hidden++;
      if ([-1, 1].some((e) => Math.hypot(n.x + (ux * n.w * e) / 2, n.y + (uy * n.w * e) / 2) > round + 1)) cut++;
    }
  }
  const at = `${size} px, ${metres} m`;
  check('no icon touches a street name', !covered, `${at}: ${covered}`);
  // Zoomed out, a name with no room to move may stay partly under it.
  if (metres < 300) check('no name lies under the arrow', !hidden, `${at}: ${hidden}`);
  check('every name fits inside the ring', !cut, `${at}: ${cut}`);
  if (most < 1) check('most views name a street', bare / spots.length <= most, `${at}: ${Math.round((100 * bare) / spots.length)}% have none`);
}
check('enough spots', spots.length > 5000, `${spots.length}`);
process.exit(failed ? 1 : 0);
