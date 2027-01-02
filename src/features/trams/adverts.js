// The adverts on the sides of the older trams (not a feature of its own): one picture with eight of them.
// All invented: no real firm, event or place name.
import { onCardOnly } from '../../core/let-go.js';
export const ADVERTS = 8;
const W = 512, H = 178, ACROSS = 2; // one advert, and how many lie side by side

const SANS = '"Helvetica Neue", Arial, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';

/** Each draws one advert in a field of W x H. `say(words, x, y, size, colour, weight, font, align)` */
const DRAW = [
  // An afternoon among the islands.
  (g, { say, sky, shape }) => {
    sky('#f7c987', '#f3e6c9');
    g.fillStyle = '#fff3d4'; g.beginPath(); g.arc(402, 62, 26, 0, 7); g.fill();
    shape('#7d95a8', [[250, 104], [292, 84], [330, 90], [368, 78], [420, 92], [470, 82], [512, 94], [512, 112], [250, 112]]);
    shape('#a8806b', [[330, 112], [352, 96], [392, 90], [424, 100], [452, 94], [512, 112]]);
    g.fillStyle = '#2f6c8c'; g.fillRect(0, 108, W, 70);
    g.fillStyle = 'rgba(255,240,205,0.55)';
    for (let i = 0; i < 14; i++) g.fillRect(402 - 26 + (i * 37) % 40 - i, 112 + i * 4.6, 22 + (i * 13) % 26, 2);
    shape('#ffffff', [[268, 122], [350, 122], [342, 136], [276, 136]]); g.fillRect(284, 112, 46, 11); g.fillRect(296, 104, 18, 9);
    g.fillStyle = '#c0392b'; g.fillRect(268, 126, 80, 3);
    say('Ut till öarna', 24, 62, 44, '#1d3d52', 700); say('Hela vägen på en biljett', 26, 94, 19, '#1d3d52', 400);
  },
  // A bakery.
  (g, { say, sky }) => {
    sky('#7a3d1f', '#54270f');
    for (const [x, y, r, turn] of [[404, 116, 66, -0.25], [326, 132, 50, 0.3], [478, 144, 52, 0.5]]) {
      g.save(); g.translate(x, y); g.rotate(turn);
      const crust = g.createRadialGradient(-r * 0.3, -r * 0.35, 4, 0, 0, r * 1.1);
      crust.addColorStop(0, '#f0bd74'); crust.addColorStop(0.6, '#c57d35'); crust.addColorStop(1, '#7b4115');
      g.fillStyle = crust; g.beginPath(); g.ellipse(0, 0, r, r * 0.62, 0, 0, 7); g.fill();
      g.strokeStyle = '#f7dfb2'; g.lineWidth = r * 0.08; g.lineCap = 'round';
      for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(i * r * 0.42 - r * 0.12, -r * 0.34); g.quadraticCurveTo(i * r * 0.42 + r * 0.14, 0, i * r * 0.42 - r * 0.02, r * 0.3); g.stroke(); }
      g.restore();
    }
    say('Nybakat', 24, 70, 50, '#fbe9c8', 700, SERIF); say('varje morgon från sex', 26, 104, 21, '#f0c98c', 400, SERIF);
  },
  // Music in the park.
  (g, { say, sky }) => {
    sky('#12233f', '#2c3f73');
    ['#e8543f', '#f0a530', '#f4e2b8', '#3fa39a'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 15; g.beginPath(); g.arc(420, 178, 138 - i * 28, Math.PI, 0); g.stroke(); });
    say('Musik i parken', 24, 66, 40, '#f4e2b8', 700); say('Varje torsdag kl. 18', 26, 98, 21, '#f0a530', 600); say('Fri entré', 26, 150, 19, '#ffffff', 400);
  },
  // The library.
  (g, { say, sky }) => {
    sky('#f3efe4', '#e8e1cf');
    const backs = ['#c0392b', '#2d6a6a', '#e2a72e', '#29405f', '#8d3b55', '#5f7f3f', '#d46a34', '#3a7ca5', '#b9a27a'];
    let x = 296;
    backs.forEach((c, i) => {
      const w = 17 + (i * 7) % 12, h = 104 + (i * 29) % 42;
      g.fillStyle = c; g.fillRect(x, 164 - h, w, h);
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 3, 176 - h, w - 6, 3); g.fillRect(x + 3, 146, w - 6, 2);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + w - 3, 164 - h, 3, h);
      x += w + 1;
    });
    g.fillStyle = '#6d5136'; g.fillRect(284, 164, 228, 14);
    say('Läs mer.', 24, 78, 56, '#29405f', 700, SERIF); say('Ditt bibliotek är öppet', 26, 114, 20, '#29405f', 400); say('alla dagar', 26, 138, 20, '#29405f', 400);
  },
  // An evening course.
  (g, { say, sky }) => {
    sky('#e9512f', '#d9431f');
    g.fillStyle = '#fffaf0'; g.fillRect(318, 0, 194, H);
    for (let i = 0; i < 7; i++) { g.fillStyle = '#c9c2b4'; g.fillRect(318 + i * 28, 0, 1.5, H); if (i % 7 !== 0 && i !== 3) { g.fillStyle = '#1c1a1a'; g.fillRect(309 + i * 28, 0, 18, 108); g.fillStyle = '#4b4646'; g.fillRect(312 + i * 28, 0, 3, 100); } }
    say('Spela piano?', 24, 72, 42, '#ffffff', 700); say('Kvällskurser för nybörjare', 26, 104, 20, '#ffe2d2', 400); say('Kursstart i september', 26, 150, 18, '#ffffff', 700);
  },
  // Work.
  (g, { say, sky, shape }) => {
    sky('#0f6b5c', '#0b5548');
    shape('#15806e', [[330, 0], [512, 0], [512, 178], [250, 178]]);
    [['#f2c9a0', '#e9b93b', 330], ['#8a5a3c', '#f4efe2', 398], ['#d9a27c', '#e8674a', 466]].forEach(([skin, coat, x], i) => {
      g.fillStyle = coat; g.beginPath(); g.moveTo(x - 38, 178); g.quadraticCurveTo(x - 36, 116, x, 114); g.quadraticCurveTo(x + 36, 116, x + 38, 178); g.fill();
      g.fillStyle = skin; g.fillRect(x - 8, 98, 16, 22); g.beginPath(); g.ellipse(x, 82, 19, 24, 0, 0, 7); g.fill();
      g.fillStyle = ['#3a2417', '#17120f', '#a8622c'][i]; g.beginPath(); g.ellipse(x, 71, 21, 17, 0, Math.PI, 0); g.fill();
      if (i !== 1) g.fillRect(x - 21, 68, 7, i ? 44 : 22), g.fillRect(x + 14, 68, 7, i ? 44 : 22);
    });
    say('Bli en av oss', 24, 70, 40, '#ffffff', 700); say('Vi söker dig som gillar', 26, 104, 20, '#bfe5db', 400); say('människor', 26, 128, 20, '#bfe5db', 400);
  },
  // Coffee.
  (g, { say, sky }) => {
    sky('#efc53d', '#e5b01f');
    g.fillStyle = '#8f2437'; g.beginPath(); g.arc(404, 96, 78, 0, 7); g.fill();
    g.fillStyle = '#f7f1e4'; g.beginPath(); g.ellipse(404, 142, 64, 12, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(364, 84); g.lineTo(444, 84); g.quadraticCurveTo(442, 138, 404, 140); g.quadraticCurveTo(366, 138, 364, 84); g.fill();
    g.strokeStyle = '#f7f1e4'; g.lineWidth = 8; g.beginPath(); g.arc(446, 104, 14, -1.6, 1.9); g.stroke();
    g.fillStyle = '#4a2614'; g.beginPath(); g.ellipse(404, 85, 37, 7, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(247,241,228,0.75)'; g.lineWidth = 4; g.lineCap = 'round';
    for (const x of [390, 406, 422]) { g.beginPath(); g.moveTo(x, 70); g.bezierCurveTo(x - 9, 60, x + 9, 50, x, 38); g.stroke(); }
    say('Fika först.', 24, 76, 50, '#8f2437', 700, SERIF); say('Resten hinner du sen', 26, 110, 21, '#5c2a1d', 400);
  },
  // A dance evening at a theatre.
  (g, { say, sky }) => {
    sky('#d8dfe2', '#b9c6cc');
    const figure = (x, y, s, c, way) => {
      g.save(); g.translate(x, y); g.scale(s * way, s); g.strokeStyle = g.fillStyle = c; g.lineCap = g.lineJoin = 'round';
      g.beginPath(); g.arc(4, -62, 8, 0, 7); g.fill();
      const limb = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); };
      limb(15, [2, -46], [-3, -20]); limb(6, [4, -48], [28, -62], [46, -82]); limb(6, [0, -46], [-22, -40], [-40, -54]);
      limb(9, [-3, -18], [16, 2], [10, 34]); limb(9, [-4, -18], [-30, -12], [-56, -26]);
      g.restore();
    };
    figure(340, 128, 1.15, '#e2543c', 1); figure(446, 132, 1.2, '#22303a', -1);
    say('RÖRELSE', 24, 72, 48, '#22303a', 800); say('Ett dansverk i tre delar', 26, 104, 20, '#22303a', 400); say('Premiär i höst', 26, 150, 19, '#c23f28', 700);
  },
];

/** The picture with all adverts: advert i lies in column i % 2, row i >> 1 from the top. */
export function advertTexture(THREE) {
  const rows = ADVERTS / ACROSS, canvas = document.createElement('canvas');
  canvas.width = W * ACROSS; canvas.height = H * rows;
  const g = canvas.getContext('2d');
  const say = (words, x, y, size, colour, weight = 400, font = SANS) => { g.font = `${weight} ${size}px ${font}`; g.fillStyle = colour; g.fillText(words, x, y, 270); };
  const sky = (top, bottom) => { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, top); s.addColorStop(1, bottom); g.fillStyle = s; g.fillRect(0, 0, W, H); };
  const shape = (colour, points) => { g.fillStyle = colour; g.beginPath(); for (const p of points) g.lineTo(...p); g.closePath(); g.fill(); };
  DRAW.forEach((draw, i) => {
    g.save();
    g.translate(W * (i % ACROSS), H * Math.floor(i / ACROSS));
    g.beginPath(); g.rect(0, 0, W, H); g.clip();
    draw(g, { say, sky, shape });
    g.restore();
  });
  const map = onCardOnly(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return map;
}
