// Corner minimap (canvas 2D), compass ring and the current district's name in the HUD.
// The map is drawn into cached tiles the first time they are needed, then only
// blitted + rotated, so it costs nothing at load time and little per frame.
// Click the map or press N to switch between heading-up and north-up.
import { flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { ROAD_WIDTH } from './roads.js';

const SIZE = 184;            // css px, shrinks on small screens
const TILE_PX = 512;
const MAX_TILES = 24;        // per level, ~1 MB each
const REDRAW_S = 1 / 20;
// Close-up level while riding, overview level while flying. scale = tile pixels per metre.
const LEVELS = {
  near: { scale: 1, buildings: true, paths: true, minWidth: 0 },
  far: { scale: 0.25, buildings: false, paths: false, minWidth: 1.6 },
};
const RIDE_RADIUS = 190;     // metres from the bike to the map's edge

const C = {
  land: '#e6e0d4', green: '#bdd1a0', plaza: '#efe6d2', water: '#7fb0cd', building: '#cdc4b5',
  path: '#f6f2e9', cycleway: '#8fb8a0', road: '#ffffff', main: '#f6d58a', rail: '#8a6f78',
};
const GREEN = new Set(['grass', 'park', 'garden', 'recreation_ground', 'village_green', 'meadow', 'cemetery',
  'allotments', 'pitch', 'golf_course', 'fairway', 'green', 'tee', 'playground']);
const PLAZA = new Set(['plaza', 'pedestrian']);
const MAIN = new Set(['motorway', 'trunk', 'primary', 'secondary']);
const PATHS = new Set(['footway', 'path', 'steps', 'bridleway', 'track']);

export default {
  name: 'minimap',
  order: 90,
  async init(ctx) {
    const [{ segments }, { water }, { landuse }, { buildings }] = await Promise.all(
      ['roads', 'water', 'landuse', 'buildings'].map((n) => ctx.load(n)));

    const ui = buildUi();
    const tiles = createTiles({ segments, water, landuse, buildings });
    const districts = AREAS.map(([name, flat]) => ({ name, ring: flat, ...ringBounds(flat) }));
    let northUp = false, sinceDraw = Infinity, sinceDistrict = Infinity;

    const toggle = () => { northUp = !northUp; sinceDraw = Infinity; };
    ui.canvas.addEventListener('click', toggle);
    addEventListener('keydown', (e) => { if (e.code === 'KeyN' && !e.repeat && !e.ctrlKey && !e.metaKey) toggle(); });

    /** What the map shows; also read by tests. */
    const state = (ctx.minimap = { x: 0, z: 0, heading: 0, radius: RIDE_RADIUS, district: '' });
    const dir = new ctx.THREE.Vector3();

    ctx.onUpdate((dt) => {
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
      draw(ui, tiles, state, flying, northUp);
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

/** Smallest district containing the point (AREAS is sorted by size), or ''. */
function districtAt(districts, x, z) {
  for (const d of districts) {
    if (x < d.minx || x > d.maxx || z < d.minz || z > d.maxz) continue;
    if (pointInRing(x, z, d.ring)) return d.name;
  }
  return '';
}

// ---------- Tiles

function createTiles(data) {
  const levels = {};
  for (const [name, opt] of Object.entries(LEVELS)) {
    levels[name] = { ...opt, span: TILE_PX / opt.scale, bins: null, cache: new Map() };
  }

  /** Sort every shape into the tiles its bounds touch. Runs once per level, on first use. */
  function bin(L) {
    const bins = new Map();
    const add = (kind, item, xz, pad = 0) => {
      const b = ringBounds(xz);
      for (let i = Math.floor((b.minx - pad) / L.span); i <= Math.floor((b.maxx + pad) / L.span); i++)
        for (let j = Math.floor((b.minz - pad) / L.span); j <= Math.floor((b.maxz + pad) / L.span); j++) {
          const k = `${i},${j}`;
          let t = bins.get(k);
          if (!t) bins.set(k, (t = { green: [], plaza: [], water: [], stream: [], building: [], path: [], cycleway: [], road: [], main: [], rail: [] }));
          t[kind].push(item);
        }
    };
    const poly = (kind, r) => { const rings = r.map(flatToXZArray); add(kind, rings, rings[0]); };
    for (const l of data.landuse) {
      if (GREEN.has(l.c)) poly('green', l.r); else if (PLAZA.has(l.c)) poly('plaza', l.r);
    }
    for (const w of data.water) {
      if (w.r) poly('water', w.r);
      else if (w.l?.length) { const xz = flatToXZArray(w.l); add('stream', { xz, w: 2 }, xz, 2); }
    }
    if (L.buildings) for (const b of data.buildings) poly('building', b.r);
    for (const s of data.segments) {
      if (s.tu) continue;
      let kind;
      if (s.t === 'rail') kind = 'rail';
      else if (s.t !== 'road') continue; // ferry lines
      else if (s.c === 'cycleway') kind = 'cycleway';
      else if (PATHS.has(s.c)) kind = 'path';
      else kind = MAIN.has(s.c) ? 'main' : 'road';
      if (!L.paths && (kind === 'path' || kind === 'cycleway' || s.c === 'service')) continue;
      const w = Math.max(L.minWidth / L.scale, kind === 'rail' ? 1.6 : ROAD_WIDTH[s.c] ?? 4);
      const xz = flatToXZArray(s.p);
      add(kind, { xz, w }, xz, w);
    }
    return bins;
  }

  function render(L, i, j) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = TILE_PX;
    const g = cv.getContext('2d', { alpha: false });
    g.fillStyle = C.land;
    g.fillRect(0, 0, TILE_PX, TILE_PX);
    const t = L.bins.get(`${i},${j}`);
    if (!t) return cv;
    g.setTransform(L.scale, 0, 0, L.scale, -i * TILE_PX, -j * TILE_PX);
    g.lineCap = g.lineJoin = 'round';
    const trace = (xz) => {
      g.moveTo(xz[0], xz[1]);
      for (let k = 2; k < xz.length; k += 2) g.lineTo(xz[k], xz[k + 1]);
    };
    const fill = (kind) => {
      g.fillStyle = C[kind];
      for (const rings of t[kind]) {
        g.beginPath();
        for (const r of rings) { trace(r); g.closePath(); }
        g.fill('evenodd');
      }
    };
    const stroke = (kind, color = C[kind]) => {
      const byWidth = new Map();
      for (const s of t[kind]) byWidth.get(s.w)?.push(s) ?? byWidth.set(s.w, [s]);
      g.strokeStyle = color;
      for (const [w, list] of byWidth) {
        g.lineWidth = w;
        g.beginPath();
        for (const s of list) trace(s.xz);
        g.stroke();
      }
    };
    fill('green'); fill('plaza'); fill('water'); stroke('stream', C.water); fill('building');
    stroke('path'); stroke('cycleway'); stroke('road'); stroke('main'); stroke('rail');
    return cv;
  }

  return {
    level: (name) => levels[name],
    /** Cached tile canvas; renders it if missing and allowed, else null. */
    get(L, i, j, mayRender) {
      const k = `${i},${j}`;
      let cv = L.cache.get(k);
      if (cv) { L.cache.delete(k); L.cache.set(k, cv); return cv; } // keep recently used last
      if (!mayRender) return null;
      L.bins ??= bin(L);
      cv = render(L, i, j);
      L.cache.set(k, cv);
      if (L.cache.size > MAX_TILES) L.cache.delete(L.cache.keys().next().value);
      return cv;
    },
  };
}

// ---------- Drawing

function draw(ui, tiles, s, flying, northUp) {
  const { g, canvas, size } = ui;
  const R = size / 2, k = canvas.width / size, px = R / s.radius; // css px per metre
  // Forward is (sin h, cos h) in (x, z); canvas x = east and y = south, so this turns forward to "up".
  const rot = northUp ? 0 : s.heading - Math.PI;
  const L = tiles.level(flying ? 'far' : 'near');

  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = C.land;
  g.fillRect(0, 0, size, size);
  g.translate(R, R);
  g.save();
  g.rotate(rot);
  g.scale(px, px);
  let budget = 1; // new tiles per redraw, so crossing a tile edge never causes a long stall
  const r = s.radius, sp = L.span, seam = 0.6 / px;
  // Centre tile first: it is the one that matters if the budget runs out.
  const ci = Math.floor(s.x / sp), cj = Math.floor(s.z / sp), wanted = [];
  for (let i = Math.floor((s.x - r) / sp); i <= Math.floor((s.x + r) / sp); i++)
    for (let j = Math.floor((s.z - r) / sp); j <= Math.floor((s.z + r) / sp); j++) wanted.push([i, j]);
  wanted.sort((a, b) => Math.abs(a[0] - ci) + Math.abs(a[1] - cj) - Math.abs(b[0] - ci) - Math.abs(b[1] - cj));
  for (const [i, j] of wanted) {
    const had = L.cache.has(`${i},${j}`);
    const cv = tiles.get(L, i, j, budget > 0);
    if (!had) budget--;
    if (cv) g.drawImage(cv, i * sp - s.x, j * sp - s.z, sp + seam, sp + seam);
  }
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

// ---------- Districts
// Outlines in world metres [x, z, ...], smallest first. From Overture Maps 2026-12-16.0
// divisions/division_area (OpenStreetMap, ODbL): subtypes macrohood + neighborhood, clipped to the
// play area and simplified to 8 m. Olivedal is shown by its everyday name, Linnéstaden.
const AREAS = [
  ['Björkekärr', [3900,563,3853,768,3900,892]],
  ['Otterhällan', [-368,314,-386,275,-464,265,-487,243,-598,365,-540,393,-431,393,-378,360]],
  ['Kvarnberget', [-296,-162,-333,-46,-148,-99,-136,-221,-113,-227,-128,-292,-220,-266]],
  ['Björkekärr', [3730,-36,3715,111,3900,365,3900,50]],
  ['Arendal', [-3872,1815,-4019,1390,-4100,1223,-4100,1954]],
  ['Hagen', [-4079,3151,-3813,2979,-3700,2943,-3634,2873,-4100,2785,-4100,3175]],
  ['Tuve', [-1242,-2512,-1039,-2497,-1039,-2462,-873,-2441,-815,-2700,-1410,-2700,-1316,-2481,-1242,-2475]],
  ['Landala Egnahem', [328,1974,205,1970,204,1921,112,2005,114,2061,188,2138,241,2228,317,2474,398,2550,437,2567,534,2582,611,2701,647,2807,775,2796,729,2649,705,2657,596,2424,627,2411,613,2381,564,2394,528,2312]],
  ['Svartedalen', [-4096,-2125,-4066,-2231,-3950,-2338,-3845,-2287,-3726,-2446,-3413,-2664,-3428,-2700,-4100,-2700]],
  ['Redbergslid', [2473,-1057,2843,-1117,2829,-1165,2855,-1176,2805,-1286,2718,-1305,2651,-1398,2526,-1304,2434,-1424,2550,-1509,2531,-1549,2562,-1737,2641,-1838,2505,-1797,2508,-1750,2344,-1683,2354,-1642,2259,-1068,2225,-933,2312,-1029,2391,-1065]],
  ['Annedal', [-294,1295,-253,1211,-401,1204,-516,1337,-580,1512,-824,1864,-798,1865,-820,2067,-733,2076,-686,1914,-612,1923,-475,1996,-439,1977,-364,1849,-370,1782,-309,1644,-280,1654,-202,1472,-207,1402,-265,1412,-303,1402]],
  ['Landala', [-8,1448,-202,1472,-280,1654,-238,1688,-102,1696,-108,1689,22,1664,203,1835,205,1970,328,1974,403,1906,420,1641,349,1425,244,1175,206,1235,139,1296,48,1330,-13,1338]],
  ['Norra Guldheden', [20,2105,204,1921,203,1835,22,1664,-108,1689,-102,1696,-238,1688,-309,1644,-370,1782,-364,1849,-439,1977,-375,2011,-372,2049,-341,2070,-310,2067,-291,2154,-338,2180,-312,2257,-275,2297,-193,2528]],
  ['Haga', [-401,1204,-253,1211,-223,860,-350,849,-360,806,-576,789,-563,717,-618,690,-712,586,-768,778,-850,847,-934,1093,-908,1232,-881,1203,-834,1208,-804,1254,-770,1244,-739,1298,-685,1306,-634,1292,-516,1337]],
  ['Lorensberg', [216,1108,377,1519,611,1398,714,1315,766,1333,776,1355,747,1516,799,1549,853,1616,898,1604,955,1510,958,1469,1050,1437,1129,1541,1158,1529,1140,1352,1226,1327,1212,1223,1024,1084,758,844,414,1101]],
  ['Bagaregården', [3140,-1885,2984,-1915,2641,-1838,2562,-1737,2531,-1549,2550,-1509,2434,-1424,2526,-1304,2651,-1398,2718,-1305,2805,-1286,2855,-1176,2829,-1165,2843,-1117,3114,-1209,3246,-1276,3401,-1473,3348,-1599,3243,-1707,3137,-1780,3094,-1762,3095,-1844,3126,-1845]],
  ['Högsbohöjd', [-3475,4276,-3120,4230,-2861,4241,-2705,4119,-2669,4005,-2671,3838,-2688,3775,-2729,3731,-2808,3755,-2803,3578,-3012,3443,-3038,3471,-3098,3442,-3145,3448,-3190,3481,-3360,3470,-3401,3514]],
  ['Linnéstaden', [-824,1864,-580,1512,-516,1337,-634,1292,-685,1306,-739,1298,-770,1244,-804,1254,-834,1208,-881,1203,-908,1232,-934,1093,-850,847,-768,778,-712,586,-742,571,-905,346,-1147,407,-1121,682,-1246,710,-1185,1059,-1119,1138,-1109,1185,-1105,1825,-1039,1850]],
  ['Härlanda', [2391,-1065,2312,-1029,2225,-933,2279,-780,2341,-728,2369,-761,2620,-740,2832,-665,2936,-546,3103,-702,3331,-505,3380,-430,3484,-1039,3482,-1208,3246,-1276,3114,-1209,2843,-1117,2672,-1100,2473,-1057]],
  ['Stigberget', [-2112,1865,-1916,1942,-1609,1898,-1764,1699,-1818,1491,-1936,866,-1784,840,-1808,788,-1810,747,-1771,743,-1800,559,-2250,653,-2236,873,-2169,958,-2103,1075,-2297,1225,-2266,1339,-2430,1390,-2377,1596,-2240,1771]],
  ['Slätta Damm', [-2735,-2700,-2817,-2619,-2592,-2443,-2303,-2330,-1246,-2229,-1088,-2348,-1039,-2462,-1039,-2497,-1242,-2512,-1242,-2475,-1316,-2481,-1410,-2700]],
  ['Vasastaden', [414,1101,758,844,239,376,185,426,144,555,-21,532,-87,670,-178,703,-430,764,-563,717,-576,789,-360,806,-350,849,-223,860,-253,1211,-294,1295,-303,1402,-265,1412,-207,1402,-202,1472,-8,1448,-13,1338,48,1330,139,1296,206,1235,244,1175,216,1108]],
  ['Kärrdalen', [-3413,-2664,-3726,-2446,-3690,-2409,-3663,-2439,-3626,-2459,-3598,-2459,-3506,-2407,-3503,-2060,-3374,-2064,-3360,-1800,-3252,-1839,-3213,-1767,-3125,-1853,-3007,-1871,-2993,-1668,-2961,-1516,-2854,-1289,-2775,-1312,-2785,-1454,-2854,-1663,-2900,-1957,-2808,-2351,-2657,-2345,-2630,-2373,-2869,-2576,-2735,-2700,-3428,-2700]],
  ['Johanneberg', [564,2394,613,2381,641,2432,746,2381,777,2402,810,2405,950,2383,1081,2339,1134,2300,1178,2231,1276,1910,1276,1849,1196,1588,1158,1529,1129,1541,1050,1437,958,1469,955,1510,898,1604,853,1616,799,1549,747,1516,776,1355,766,1333,714,1315,611,1398,377,1519,420,1641,403,1906,328,1974,528,2312]],
  ['Torpa', [2505,-1797,2984,-1915,3417,-1839,3861,-2008,3900,-1902,3900,-2700,3819,-2700,3746,-2672,3698,-2645,3628,-2560,3559,-2530,3439,-2505,3392,-2467,2972,-2280,2898,-2260,2554,-2232,2419,-2247,2422,-2136]],
  ['Masthugget', [-1126,1907,-1105,1825,-1109,1185,-1119,1138,-1185,1059,-1246,710,-1121,682,-1147,407,-1800,559,-1771,743,-1810,747,-1808,788,-1784,840,-1936,866,-1818,1491,-1764,1699,-1492,1603,-1485,1520,-1258,1491,-1232,1628,-1251,1744,-1281,1772,-1286,1808,-1206,1814,-1211,1888,-1194,1913,-1155,1921]],
  ['Överås', [2110,79,1842,124,1910,365,1864,366,1856,311,1811,302,1815,272,1717,264,1677,510,1717,1042,1760,1037,1744,961,1895,887,1901,972,1926,990,1923,1014,2090,947,2126,903,2177,881,2539,867,2756,816,2949,704,2913,656,2778,585,2774,401,2837,401,2830,314,2678,311,2664,358,2392,393,2370,316,2331,307,2414,-101,2406,-181,2178,-163,2170,33]],
  ['Högsbotorp', [-1599,3515,-1660,3503,-1680,3542,-1988,3403,-2184,3459,-2493,3587,-2566,3602,-2682,3605,-2803,3578,-2808,3755,-2729,3731,-2688,3775,-2671,3838,-2669,4005,-2705,4119,-2861,4241,-2667,4244,-2628,4274,-2586,4265,-2572,4300,-1721,4300]],
  ['Grimmered', [-3475,4276,-3401,3514,-3360,3470,-3190,3481,-3145,3448,-3098,3442,-3038,3471,-3012,3443,-3162,3324,-3214,3236,-3261,3105,-3361,3033,-3669,2994,-3700,2943,-3813,2979,-3944,3058,-4100,3175,-4100,4300,-3490,4300]],
  ['Kålltorp', [3484,-1039,3380,-430,3437,133,3715,111,3730,-36,3900,50,3900,-1194,3848,-1199,3900,-1250,3900,-1902,3861,-2008,3417,-1839,3140,-1885,3126,-1845,3095,-1844,3094,-1762,3137,-1780,3243,-1707,3348,-1599,3401,-1473,3246,-1276,3482,-1208]],
  ['Inom Vallgraven', [150,-380,-41,-339,-172,-645,-358,-469,-579,-156,-905,346,-742,571,-693,595,-618,690,-430,764,-178,703,-87,670,-21,532,144,555,185,426,239,376,361,361,349,230,379,153,476,78,446,-28,410,-132,279,-111]],
  ['Olskroken', [1805,-447,1818,-349,1717,264,1815,272,1811,302,1856,311,1864,366,1910,365,1842,124,1826,19,1863,-179,1902,-270,1929,-281,2093,-648,2167,-719,2279,-780,2225,-933,2259,-1068,2354,-1642,2344,-1683,2508,-1750,2422,-2136,2419,-2247,2151,-2160,2113,-2136,2067,-2074,1797,-1585,1752,-1542,1698,-1521,1234,-1561,1406,-1336,1500,-1129,1608,-1018,1704,-891,1723,-776,1687,-733,1691,-640,1776,-519]],
  ['Lunden', [2664,358,2678,311,2830,314,2838,222,3040,230,3058,175,3176,187,3239,177,3200,-145,3405,-173,3380,-430,3331,-505,3103,-702,2936,-546,2832,-665,2620,-740,2369,-761,2341,-728,2279,-780,2167,-719,2093,-648,1929,-281,1902,-270,1880,-233,1826,19,1842,124,2110,79,2170,33,2178,-163,2406,-181,2414,-101,2331,307,2370,316,2392,393]],
  ['Gamlestaden', [1525,-2250,1387,-1892,1187,-1611,1234,-1561,1698,-1521,1752,-1542,1797,-1585,2067,-2074,2113,-2136,2151,-2160,2419,-2247,2554,-2232,2898,-2260,2972,-2280,3392,-2467,3439,-2505,3559,-2530,3628,-2560,3698,-2645,3819,-2700,1667,-2700]],
  ['Majorna', [-1974,2057,-1916,1942,-2112,1865,-2240,1771,-2377,1596,-2430,1390,-2266,1339,-2297,1225,-2103,1075,-2169,958,-2236,873,-2250,653,-2372,677,-2896,949,-3441,1404,-2869,1987,-2703,2219,-2458,2245,-2306,2247,-2086,2203]],
  ['Kärralund', [3715,111,3437,133,3405,-173,3200,-145,3239,177,3176,187,3058,175,3040,230,2838,222,2837,401,2774,401,2778,585,2913,656,2949,704,2756,816,2824,960,2839,1356,3900,1300,3900,892,3853,768,3900,563,3900,365]],
  ['Sanna', [-3520,2364,-3734,2235,-3872,1815,-4100,1954,-4100,2785,-3634,2873,-3700,2943,-3669,2994,-3361,3033,-3261,3105,-3214,3236,-3162,3324,-2933,3503,-2803,3578,-2624,3609,-2493,3587,-2522,3278,-2501,3206,-2535,3193,-2503,3092,-2642,3066,-2645,2572,-2717,2562,-3057,2647,-3110,2603,-3110,2577,-3021,2474,-3175,2333,-3257,2293,-3297,2338,-3411,2244]],
  ['Jättesten', [-4100,-667,-3679,-788,-3601,-847,-3421,-1028,-3487,-1201,-3455,-1210,-3287,-1127,-2839,-1242,-2873,-1344,-2961,-1516,-2993,-1668,-3007,-1871,-3125,-1853,-3213,-1767,-3252,-1839,-3360,-1800,-3374,-2064,-3503,-2060,-3506,-2407,-3598,-2459,-3626,-2459,-3663,-2439,-3690,-2409,-3726,-2446,-3845,-2287,-3950,-2338,-4066,-2231,-4100,-2125]],
  ['Brunnsbo', [-815,-2700,-856,-2509,-476,-2548,-412,-2439,-224,-2257,88,-2147,436,-2098,723,-2094,820,-1968,837,-1982,1187,-1611,1387,-1892,1525,-2250,1667,-2700,907,-2700,894,-2657,776,-2683,779,-2700]],
  ['Guldheden', [705,2657,596,2424,627,2411,613,2381,564,2394,528,2312,328,1974,205,1970,203,1835,22,1664,-108,1689,-102,1696,-238,1688,-309,1644,-370,1782,-364,1849,-439,1977,-375,2011,-372,2049,-341,2070,-310,2067,-291,2154,-338,2180,-312,2257,-275,2297,-237,2426,-175,2563,-93,2894,112,3133,-187,3305,53,3550,172,3372,144,3368,164,3310,290,3354,933,3296,961,3276,963,3294,1032,3287,1056,3274,1068,3246,1036,3247,1051,3086,1012,2969,915,2999,784,2825,729,2649]],
  ['Kungsladugård', [-2493,3587,-2184,3459,-1988,3403,-1840,3049,-1881,2921,-1940,2850,-1954,2743,-1989,2707,-2067,2663,-2097,2596,-2075,2316,-2058,2240,-2086,2203,-2306,2247,-2458,2245,-2703,2219,-2869,1987,-3441,1404,-3872,1815,-3734,2235,-3520,2364,-3411,2244,-3297,2338,-3257,2293,-3175,2333,-3021,2474,-3110,2577,-3110,2603,-3057,2647,-2717,2562,-2645,2572,-2642,3066,-2503,3092,-2535,3193,-2501,3206,-2522,3278]],
  ['Heden', [1717,1042,1677,510,1750,74,1653,80,1568,19,1445,-26,1217,-35,446,-28,476,78,379,153,349,230,361,361,239,376,1024,1084,1212,1223,1379,1533,1504,1723,1679,1675,1677,1619,1830,1589]],
  ['Eriksberg', [-4100,805,-4100,1223,-4019,1390,-3872,1815,-3441,1404,-2896,949,-2372,677,-2390,482,-2401,103,-2346,-162,-2622,-314,-2710,-293,-2873,-280,-2884,-45,-2930,48,-3005,119,-3272,297,-3304,355,-3318,503,-3285,572,-3297,581,-3348,543,-3431,607,-3572,661,-3558,696,-3707,754,-3724,713,-3902,779]],
  ['Rambergsstaden', [-2718,-363,-2710,-293,-2622,-314,-2463,-315,-2157,-490,-1908,-526,-1761,-490,-1507,-511,-1503,-574,-1359,-631,-839,-1182,-732,-1347,-852,-1413,-971,-1317,-1052,-1360,-1076,-1395,-1325,-1404,-1377,-1459,-1462,-1482,-1738,-1491,-1859,-1447,-1959,-1358,-1947,-1410,-1953,-1502,-2115,-1421,-2839,-1242,-2821,-1160,-2940,-1079,-2944,-935,-3022,-712,-2757,-710,-2737,-623,-2700,-616,-2679,-392]],
  ['Kyrkbyn', [-2940,-1079,-2821,-1160,-2839,-1242,-3287,-1127,-3455,-1210,-3487,-1201,-3421,-1028,-3601,-847,-3679,-788,-4100,-667,-4100,805,-3902,779,-3724,713,-3707,754,-3558,696,-3572,661,-3431,607,-3348,543,-3297,581,-3285,572,-3318,503,-3314,411,-3304,355,-3272,297,-3005,119,-2930,48,-2884,-45,-2873,-280,-2710,-293,-2718,-363,-2679,-392,-2700,-616,-2737,-623,-2757,-710,-3022,-712,-2944,-935]],
  ['Kallebäck', [2397,2292,2235,2529,2365,2831,2404,3113,2471,3099,2500,3184,2532,3184,2565,3272,2771,3291,2777,3305,2976,3311,3071,3497,3171,3625,3324,3786,3363,3756,3356,3521,3513,3533,3587,3502,3713,3550,3819,3537,3818,3558,3900,3565,3900,2498,3772,2496,3822,2442,3759,2391,3783,2365,3673,2279,3606,2169,3514,1766,3301,1924,3000,1788,3049,1952,3219,2083,3231,2221,2698,2437,2440,2135]],
  ['Krokslätt', [1036,3247,1068,3246,1056,3274,1126,3253,1188,3273,1881,3217,1964,3272,1975,3365,2293,3284,2253,3210,2423,3163,2404,3113,2365,2831,1830,1589,1677,1619,1679,1675,1504,1723,1379,1533,1212,1223,1226,1327,1140,1352,1158,1529,1196,1588,1276,1849,1276,1910,1178,2231,1134,2300,1081,2339,950,2383,810,2405,777,2402,746,2381,661,2427,641,2432,627,2411,596,2424,705,2657,729,2649,784,2825,915,2999,1012,2969,1051,3086]],
  ['Stampen', [279,-111,410,-132,446,-28,1217,-35,1445,-26,1568,19,1653,80,1750,74,1818,-349,1794,-482,1691,-640,1687,-733,1723,-776,1704,-891,1608,-1018,1500,-1129,1406,-1336,1187,-1611,352,-1105,148,-912,-30,-774,-172,-645,-41,-339,150,-380]],
  ['Skår', [3772,2496,3900,2498,3900,1300,2839,1356,2824,960,2756,816,2539,867,2177,881,2126,903,2090,947,1923,1014,1926,990,1901,972,1895,887,1744,961,1760,1037,1717,1042,1719,1067,1830,1589,2235,2529,2397,2292,2440,2135,2698,2437,3231,2221,3219,2083,3049,1952,3000,1788,3301,1924,3514,1766,3606,2169,3673,2279,3783,2365,3759,2391,3822,2442]],
  ['Lindholmen', [-2157,-490,-2463,-315,-2622,-314,-2346,-162,-2401,103,-2390,482,-2372,677,-1800,559,-905,346,-579,-156,-358,-469,19,-812,-118,-989,-211,-1331,-278,-1416,-419,-1464,-650,-1465,-839,-1182,-1359,-631,-1503,-574,-1507,-511,-1761,-490,-1908,-526]],
  ['Kvillebäcken', [-2785,-1454,-2775,-1312,-2854,-1289,-2839,-1242,-2115,-1421,-1953,-1502,-1947,-1410,-1959,-1358,-1859,-1447,-1738,-1491,-1462,-1482,-1377,-1459,-1325,-1404,-1076,-1395,-1052,-1360,-971,-1317,-852,-1413,-732,-1347,-650,-1465,-419,-1464,-278,-1416,-211,-1331,-118,-989,19,-812,148,-912,352,-1105,1187,-1611,837,-1982,820,-1968,723,-2094,436,-2098,88,-2147,-224,-2257,-412,-2439,-476,-2548,-856,-2509,-873,-2441,-1039,-2462,-1088,-2348,-1246,-2229,-2303,-2330,-2592,-2443,-2817,-2619,-2869,-2576,-2630,-2373,-2657,-2345,-2808,-2351,-2900,-1957,-2854,-1663]],
  ['Änggården', [-1660,3503,-1599,3515,-1721,4300,-290,4300,159,4042,-48,3831,120,3653,49,3588,68,3561,-187,3305,112,3133,-93,2894,-175,2563,-237,2426,-275,2297,-312,2257,-338,2180,-291,2154,-310,2067,-341,2070,-372,2049,-375,2011,-439,1977,-475,1996,-612,1923,-686,1914,-733,2076,-820,2067,-798,1865,-1039,1850,-1105,1825,-1126,1907,-1155,1921,-1194,1913,-1211,1888,-1206,1814,-1286,1808,-1281,1772,-1251,1744,-1232,1628,-1258,1491,-1485,1520,-1492,1603,-1764,1699,-1609,1898,-1916,1942,-1974,2057,-2086,2203,-2058,2240,-2075,2316,-2097,2596,-2067,2663,-1989,2707,-1954,2743,-1940,2850,-1881,2921,-1840,3049,-1988,3403,-1680,3542]],
];
