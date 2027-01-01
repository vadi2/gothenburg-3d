import * as THREE from 'three';
import { onCardOnly } from '../../core/let-go.js';

// What is written on lorries, vans and taxis. One small picture, drawn here once, holds all of it; the vehicle shader lays a part of it
// on the faces marked P.SIGNED, another one per vehicle (from its random number `looks`). All firms are invented.
// Where a cell is clear, the paint of the vehicle shows. Lorries also get the grime and the reflecting tape of real ones here.

export const SIDE = 0, BACK = 1, VAN = 2, DOOR = 3, ROOF = 4; // third value of a look: [colour, P.SIGNED, SIDE]
const SIZE = 1024, HIGH = 1152, LORRY = [512, 160], SMALL = [256, 128], LORRIES = 7, VANS = 12, TAXIS = 3, VAN_TOP = 4 * LORRY[1];
const FONT = 'Arial, "Liberation Sans", Helvetica, sans-serif', SERIF = 'Georgia, "Liberation Serif", serif';

/** [name, line below, ground, letters, shape and its colour, font] */
const FIRMS = [
  ['Tre Måkar', 'åkeri & budfrakt', null, '#1d3f73', 'waves', '#3f7fb5', `italic bold 62px ${FONT}`],
  ['KLYVARBOM', 'flytt · magasin', '#1f5a46', '#f1eee2', 'stripe', '#d9b23c', `bold 58px ${FONT}`],
  ['Rotfruktarna', 'grönt till storkök', null, '#2f6b34', 'leaves', '#7fae3e', `bold 60px ${SERIF}`],
  ['FROSTKLÖVER', 'kyl och frys', '#e9eef1', '#1c5f94', 'slant', '#1c5f94', `bold 52px ${FONT}`],
  ['Brädgårdarn', 'virke & byggvaror', '#b7352b', '#f4efe6', 'stripe', '#7c1f1a', `bold 60px ${FONT}`],
  ['Knallens Möbler', 'vi bär hela vägen', null, '#26282b', 'slant', '#d98a1f', `bold 50px ${SERIF}`],
  null, // plain white, as many are that are rented
];
const TRADES = [
  ['Proppskåpet', 'EL', '#1c4f8c'], ['Vattulåset', 'RÖR & VÄRME', '#0f6a86'], ['Penseldraget', 'MÅLERI', '#b0402c'], ['Takfotarna', 'PLÅT & TAK', '#33373b'],
  ['Kakelkråkan', 'PLATTSÄTTNING', '#7a3b6b'], ['Dyrkfri', 'LÅS & LARM', '#a3231f'], ['Hyvelspån', 'SNICKERI', '#7b5325'], ['Blankputs', 'FÖNSTERPUTS', '#2478a8'],
  ['Grönfingret', 'TRÄDGÅRD', '#2f7236'], ['Hisskorgen', 'HISSERVICE', '#c2701a'], ['Surdegsbudet', 'BRÖD VARJE DAG', '#6b4a22'], ['Kabelvindan', 'FIBER & NÄT', '#20675c'],
];
/** [first line, second line, colour, font] */
const CABS = [['Skymnings', 'TAXI', '#8a5a12', `italic bold 40px ${SERIF}`], ['TAXI', 'Kajutan', '#17457a', `bold 46px ${FONT}`], ['Paraply', 'taxi', '#8c1f3a', `bold 48px ${FONT}`]];

let sheet;
export function liveries() {
  if (sheet) return sheet;
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  canvas.width = SIZE; canvas.height = HIGH;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cell = (x, y, [w, h], draw) => { g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); draw(w, h); g.restore(); };
  const word = (text, x, y, room, font, colour) => { g.font = font; g.fillStyle = colour; g.save(); g.translate(x, y); g.scale(Math.min(1, room / g.measureText(text).width), 1); g.fillText(text, 0, 0); g.restore(); };
  /** What the road throws up: a veil that thickens downwards, and streaks where rain ran down from the edge of the roof. */
  const grime = (w, h, much) => {
    const veil = g.createLinearGradient(0, h, 0, h * 0.35);
    veil.addColorStop(0, `rgba(92,86,76,${0.5 * much})`); veil.addColorStop(0.35, `rgba(100,95,86,${0.2 * much})`); veil.addColorStop(1, 'rgba(100,95,86,0)');
    g.fillStyle = veil; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 7; i++) {
      const x = rnd() * w, long = h * (0.15 + 0.6 * rnd()), run = g.createLinearGradient(0, 0, 0, long);
      run.addColorStop(0, `rgba(80,78,72,${0.16 * much * rnd()})`); run.addColorStop(1, 'rgba(80,78,72,0)');
      g.fillStyle = run; g.fillRect(x, 0, 1 + 2 * rnd(), long);
    }
  };
  const SHAPES = {
    waves(w, h, c) { g.strokeStyle = c; g.lineWidth = 7; for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, h - 38 + k * 12 + 5 * Math.sin(x / 26 + k)); g.stroke(); } },
    stripe(w, h, c) { g.fillStyle = c; g.fillRect(0, h - 42, w, 16); },
    slant(w, h, c) { g.fillStyle = c; for (const [a, b] of [[0, 62], [74, 88]]) { g.beginPath(); g.moveTo(w - a, 0); g.lineTo(w - b, 0); g.lineTo(w - b - 48, h); g.lineTo(w - a - 48, h); g.fill(); } g.fillRect(w - 48, 0, 48, h); },
    leaves(w, h, c) { // a turnip's three leaves, and the turnip
      g.fillStyle = c;
      for (const [a, l] of [[-0.55, 62], [0, 74], [0.55, 62]]) { g.save(); g.translate(w - 66, 92); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-24, -l * 0.7, 0, -l); g.quadraticCurveTo(24, -l * 0.7, 0, 0); g.fill(); g.restore(); }
      g.fillStyle = '#8d3f6d'; g.beginPath(); g.moveTo(w - 66, 144); g.bezierCurveTo(w - 78, 128, w - 104, 122, w - 98, 100); g.bezierCurveTo(w - 92, 84, w - 40, 84, w - 34, 100); g.bezierCurveTo(w - 28, 122, w - 54, 128, w - 66, 144); g.fill();
    },
  };
  g.textBaseline = 'alphabetic';
  FIRMS.forEach((firm, i) => cell((i % 2) * LORRY[0], Math.floor(i / 2) * LORRY[1], LORRY, (w, h) => {
    if (firm) {
      const [name, below, ground, ink, shape, colour, font] = firm;
      if (ground) { g.fillStyle = ground; g.fillRect(0, 0, w, h); }
      SHAPES[shape](w, h, colour);
      word(name, 34, 82, 340, font, ink); word(below, 36, 110, 300, `22px ${FONT}`, ink);
    }
    grime(w, h, 0.7 + 0.5 * rnd());
    g.fillStyle = '#d8b53a'; for (let x = 0; x < w; x += 32) g.fillRect(x + 1, h - 9, 30, 3); // reflecting tape
  }));
  cell(LORRY[0], 3 * LORRY[1], LORRY, (w, h) => { // the back of a lorry: dirtier than its sides, as the air whirls there
    grime(w, h, 1.5); g.strokeStyle = '#a3201c'; g.lineWidth = 4; g.strokeRect(6, 5, w - 12, h - 10);
  });
  TRADES.forEach(([name, trade, ink], i) => cell((i % 4) * SMALL[0], VAN_TOP + Math.floor(i / 4) * SMALL[1], SMALL, (w, h) => {
    word(name, 14, 62, w - 28, `bold 44px ${i % 3 ? FONT : SERIF}`, ink);
    g.fillStyle = ink; g.fillRect(14, 74, w - 28, 4);
    word(trade, 14, 104, w - 28, `bold 22px ${FONT}`, ink);
  }));
  CABS.forEach(([one, two, ink, font], i) => cell(i * SMALL[0], SIZE, SMALL, (w, h) => {
    word(one, 14, 56, w - 28, font, ink); word(two, 14, 106, w - 28, `bold 50px ${FONT}`, ink);
  }));
  cell(TAXIS * SMALL[0], SIZE, SMALL, (w, h) => { // the sign on the roof, twice as wide as it looks here
    g.fillStyle = '#f7f3e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9b91c'; g.fillRect(0, h - 20, w, 20);
    g.save(); g.scale(0.62, 1); g.textAlign = 'center'; word('TAXI', w / 2 / 0.62, 92, 999, `bold 100px ${FONT}`, '#15171a'); g.restore();
  });
  sheet = onCardOnly(new THREE.CanvasTexture(canvas));
  sheet.colorSpace = THREE.SRGBColorSpace; sheet.premultiplyAlpha = true; sheet.anisotropy = 4;
  return sheet;
}

// On a face P.SIGNED `hub` says: x, y = where on it, 0..1; z = which kind. In the varying of the number plates: x + 40, y, and the number
// of the cell. Two of three vans carry a name; the others are the owner's own.
// A taxi has its firm on the front doors, and a sign on the roof that shines in the dark while the car is free.
export const LIVERY_VERTEX = `
  if (P == P_SIGNED) {
    float pick = fract(looks * 61.7), kind = floor(hub.z + 0.5);
    vPlate = vec3(hub.x + 40.0, hub.y, kind == ${SIDE}.0 ? floor(pick * ${LORRIES}.0) : kind == ${BACK}.0 ? ${LORRIES}.0 : 
      kind == ${DOOR}.0 ? ${8 + VANS}.0 + floor(pick * ${TAXIS}.0) : kind == ${ROOF}.0 ? ${8 + VANS + TAXIS}.0 : pick < 0.667 ? 8.0 + floor(pick * ${VANS}.0 * 1.4999) : 99.0);
    if (kind == ${ROOF}.0) vLamp = vec3(1.0, 0.86, 0.55) * uNight * step(fract(looks * 29.3), 0.6) * step(-0.5, motion.x);
  }`;
export const LIVERY_PARS = 'uniform sampler2D uLiveries;';
export const LIVERY_COLOUR = `
  { vec2 at = vec2(vPlate.x - 40.0, vPlate.y); float n = floor(vPlate.z + 0.5);
    bool van = n > 7.5; vec2 size = van ? vec2(${SMALL.join('.0, ')}.0) : vec2(${LORRY.join('.0, ')}.0);
    vec2 corner = van ? vec2(mod(n - 8.0, 4.0), floor((n - 8.0) / 4.0)) * size + vec2(0.0, ${VAN_TOP}.0) : vec2(mod(n, 2.0), floor(n / 2.0)) * size;
    vec2 across = vec2(size.x, -size.y) / vec2(${SIZE}.0, ${HIGH}.0), dx = dFdx(vPlate.xy) * across, dy = dFdy(vPlate.xy) * across;
    if (vPlate.x > 30.0 && n < ${8 + VANS + TAXIS + 0.5}) {
      vec2 from = corner + clamp(vec2(at.x, 1.0 - at.y) * size, vec2(1.5), size - 1.5);
      vec4 ink = textureGrad(uLiveries, vec2(from.x / ${SIZE}.0, 1.0 - from.y / ${HIGH}.0), dx, dy);
      if (van && dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) < 0.18) ink.rgb = vec3(0.75 * ink.a); // white letters on dark paint
      diffuseColor.rgb = diffuseColor.rgb * (1.0 - ink.a) + ink.rgb;
    } }`;
