// The city's big painted walls: where they are, how large, and a motif of our own for each. The real ones belong to their artists, so only
// the place, the size and the range of colours come from photos, some of it estimated (docs/reference/wall-paintings.md), never the picture.
//
// `path`: the wall from left to right as you stand before it, in world metres (x, z). Two points with `shape`; three or more with `strip`, for a curved wall.
// `shape`: corners of the painted part, metres along the wall and above the ground at its middle; the first is the lower left.
// `strip`: instead of `shape`, lower and upper edge in metres above the ground at the third point of `path`; the painting fills the whole path.
// `size`: width and height of the drawing in metres, from the lower left. `sharp`: pixels per metre.
// `out`: metres in front of the path, if not the usual ones. `bare`: what is not drawn on stays transparent and shows the wall.
// `house`: optional, a corner of the house as in buildings.json (decimetres, y north, so z = -y / 10); if the map no longer has it, there is no painting.
// `draw(g, r)`: in metres, y upwards; r(a, b) = a random number from a to b, the same every time.

const TAU = Math.PI * 2;
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const oval = (g, x, y, a, b, turn, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, TAU); g.fill(); };
/** A smooth closed or open line through points. */
function curve(g, p, closed) {
  g.beginPath();
  const n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  g.moveTo(...p[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
}
const blob = (g, p, fill, line, w) => { curve(g, p, true); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
const stroke = (g, p, c, w) => { curve(g, p); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); };
/** Paint sprayed from far off: a soft round cloud of colour, given as 'r,g,b', only within the outline `p` if there is one. */
function spray(g, x, y, s, c, a, p) {
  g.save();
  if (p) { curve(g, p, true); g.clip(); }
  const f = g.createRadialGradient(x, y, 0, x, y, s);
  f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(0.5, `rgba(${c},${a * 0.55})`); f.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = f; g.fillRect(x - s, y - s, 2 * s, 2 * s); g.restore();
}
/** Draws around (x, y), turned and scaled; flip = -1 mirrors it left to right. */
const place = (g, x, y, turn, s, draw, flip = 1) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(s * flip, s); draw(); g.restore(); };

/** A fish one metre long, nose to the right. */
function fish(g, body, back, line) {
  poly(g, [[-0.34, 0], [-0.52, 0.15], [-0.46, 0], [-0.52, -0.15]], back);
  blob(g, [[0.5, 0], [0.25, 0.12], [-0.05, 0.13], [-0.38, 0.02], [-0.38, -0.02], [-0.05, -0.12], [0.25, -0.11]], body, line, 0.022);
  blob(g, [[0.42, 0.045], [0.2, 0.115], [-0.1, 0.11], [-0.36, 0.015], [-0.1, 0.05], [0.2, 0.05]], back);
  g.strokeStyle = line; g.lineWidth = 0.016;
  g.beginPath(); g.arc(0.2, 0, 0.1, -1.1, 1.1); g.stroke();
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0.12 - i * 0.12, -0.02); g.lineTo(0.05 - i * 0.12, -0.06); g.stroke(); }
  dot(g, 0.37, 0.025, 0.028, line);
}

/** Bruksgatan: a shoal that turns in a ring, yellow on black, among lilac-grey waves. */
function shoal(g, r) {
  g.fillStyle = '#dcdad2'; g.fillRect(-1, -1, 20, 20);
  const cx = 6.3, cy = 4.75, R = 3.75, lilac = ['#8d88a3', '#6f6b8c', '#a6a1b3', '#7c7796'];
  for (let i = 0; i < 26; i++) { // waves round the ring, each a disc with circles inside each other
    const a = r(0, TAU), d = R + r(-0.1, 0.45), x = cx + Math.cos(a) * d * 1.25, y = cy + Math.sin(a) * d * 0.98, s = r(0.6, 1.15), c = lilac[Math.floor(r(0, 4))];
    dot(g, x, y, s, c);
    g.strokeStyle = '#2b2838'; g.lineWidth = 0.035;
    for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(x, y, (s * k) / 5, 0, TAU); g.stroke(); }
  }
  dot(g, cx, cy, R + 0.12, '#dcdad2'); dot(g, cx, cy, R, '#17161a'); for (let i = 0; i < 12; i++) { const a = r(0, TAU), d = r(0.5, 2.4); spray(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.3, '96,74,30', 0.35); }
  const yellow = ['#e2b93c', '#d9a92c', '#ecca5c', '#cf9a2a'];
  for (const [d, n, s] of [[3.25, 17, 1.12], [2.45, 13, 1.02], [1.7, 9, 0.98], [1.0, 6, 0.8]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + d * 0.9;
    place(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, a + Math.PI / 2 + r(-0.08, 0.08), s * r(0.94, 1.05), () => { fish(g, yellow[Math.floor(r(0, 4))], '#a87c22', '#17161a'); spray(g, 0.1, -0.05, 0.3, '255,240,180', 0.4, [[0.5, 0], [0.25, 0.12], [-0.05, 0.13], [-0.38, 0.02], [-0.38, -0.02], [-0.05, -0.12], [0.25, -0.11]]); });
  }
  dot(g, cx, cy, 0.42, '#ecca5c');
  for (let i = 0; i < 40; i++) { const a = r(0, TAU), d = r(0.6, 3.6); dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r(0.02, 0.05), '#d9a92c'); }
}

/** Sunnerviksgatan: a pink and white lighthouse on a rock, before a mint sky that ends in a slant. The plaster around stays bare. */
function lighthouse(g, r) {
  g.clearRect(-1, -1, 20, 20);
  const mint = '#8fd3b1';
  poly(g, [[0.6, 0.1], [12.0, 0.1], [12.0, 7.2], [7.9, 8.9], [0.6, 4.6]], mint);
  g.save(); g.beginPath(); g.moveTo(0.6, 0.1); g.lineTo(12, 0.1); g.lineTo(12, 7.2); g.lineTo(7.9, 8.9); g.lineTo(0.6, 4.6); g.clip();
  for (let i = 0; i < 26; i++) spray(g, r(0, 12), r(0, 9), r(1, 2.6), i % 2 ? '196,236,214' : '74,168,150', 0.22);
  g.globalAlpha = 0.5; poly(g, [[7.7, 7.9], [-2, 5.4], [-2, 2.6]], '#c4ecd6'); g.globalAlpha = 1; // its beam
  for (const [x, y, s] of [[2.2, 4.6, 0.8], [11.2, 4.7, 0.75], [4.9, 3.5, 0.6]]) for (const [a, b, q] of [[-0.9, 0, 0.45], [-0.3, 0.25, 0.6], [0.35, 0.15, 0.55], [0.9, 0, 0.4]]) spray(g, x + a * s, y + b * s, q * s * 1.5, '240,240,226', 0.55);
  g.fillStyle = '#58b2a0'; g.fillRect(0, 0, 13, 1.9); for (let i = 0; i < 14; i++) spray(g, r(0, 12), r(0, 1.7), r(0.5, 1.4), i % 2 ? '28,98,104' : '170,226,204', 0.3);
  for (let i = 0; i < 9; i++) stroke(g, Array.from({ length: 15 }, (_, k) => [k * 0.9, 0.5 + i * 0.2 + 0.07 * Math.sin(k * 1.9 + i * 1.3)]), i % 2 ? '#2f8a86' : '#b4e4cc', r(0.05, 0.11));
  g.restore();
  blob(g, [[4.7, 0.15], [5.0, 1.1], [5.9, 1.75], [7.2, 2.0], [8.8, 1.9], [10.0, 1.4], [11.1, 0.9], [11.4, 0.15]], '#a08a86');
  const rock = [[4.7, 0.15], [5.0, 1.1], [5.9, 1.75], [7.2, 2.0], [8.8, 1.9], [10.0, 1.4], [11.1, 0.9], [11.4, 0.15]];
  for (let i = 0; i < 16; i++) spray(g, r(4.8, 11.3), r(0.1, 1.9), r(0.4, 1.1), i % 2 ? '84,62,74' : '226,196,184', 0.45, rock);
  for (const c of [[[5.5, 1.5], [6.1, 0.9], [6.0, 0.3]], [[7.4, 1.9], [7.1, 1.2], [7.7, 0.5]], [[9.3, 1.6], [9.0, 0.9], [9.6, 0.2]]]) stroke(g, c, '#57434f', 0.05);
  for (let i = 0; i < 22; i++) dot(g, r(4.5, 11.6), r(0.1, 0.42), r(0.08, 0.2), '#eef3ec'); // foam
  const half = (y) => 1.25 - (y - 1.8) * 0.085, bands = 7, h = (7.0 - 1.8) / bands, x = 8.0;
  for (let i = 0; i < bands; i++) { const a = 1.8 + i * h, b = a + h; poly(g, [[x - half(a), a], [x + half(a), a], [x + half(b), b], [x - half(b), b]], i % 2 ? '#f0e9e4' : '#d9739c'); }
  for (let i = 0; i < 12; i++) { const k = i / 12; g.globalAlpha = 0.05; poly(g, [[x - 0.1 + k * half(1.8), 1.8], [x + half(1.8), 1.8], [x + half(7), 7], [x - 0.1 + k * half(7), 7]], '#4b2440'); poly(g, [[x - half(1.8), 1.8], [x - half(1.8) * (0.55 + k * 0.4), 1.8], [x - half(7) * (0.55 + k * 0.4), 7], [x - half(7), 7]], '#fff2e6'); } g.globalAlpha = 1;
  for (const y of [2.6, 4.1, 5.6]) { poly(g, [[x - 0.45, y], [x - 0.13, y], [x - 0.13, y + 0.5], [x - 0.45, y + 0.5]], '#4c3b4e'); dot(g, x - 0.29, y + 0.5, 0.16, '#4c3b4e'); }
  poly(g, [[x - 1.15, 7], [x + 1.15, 7], [x + 1.15, 7.2], [x - 1.15, 7.2]], '#4c3b4e');
  poly(g, [[x - 0.6, 7.2], [x + 0.6, 7.2], [x + 0.6, 8.3], [x - 0.6, 8.3]], '#f6d873');
  g.strokeStyle = '#4c3b4e'; g.lineWidth = 0.07;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 0.3, 7.2); g.lineTo(x + i * 0.3, 8.3); g.stroke(); g.beginPath(); g.moveTo(x + i * 0.56, 7.2); g.lineTo(x + i * 0.56, 7.75); g.stroke(); }
  g.beginPath(); g.moveTo(x - 1.13, 7.75); g.lineTo(x + 1.13, 7.75); g.stroke();
  blob(g, [[x - 0.8, 8.3], [x - 0.5, 8.85], [x, 9.1], [x + 0.5, 8.85], [x + 0.8, 8.3]], '#d9739c'); dot(g, x, 9.2, 0.13, '#4c3b4e');
  for (const [a, b, s] of [[2.6, 3.6, 1], [4.4, 5.2, 0.75], [10.6, 5.7, 0.8], [3.6, 2.7, 0.55]]) { // gulls
    stroke(g, [[a - s, b + 0.2 * s], [a - 0.5 * s, b + 0.42 * s], [a, b], [a + 0.5 * s, b + 0.42 * s], [a + s, b + 0.2 * s]], '#f4f1ec', 0.13 * s);
  }
  spray(g, x, 7.75, 1.3, '255,236,160', 0.7);
}

/** Kålltorpsgatan 3, by the football pitch: two dancing cranes in cream and salmon under a low moon, on near-black green. */
function cranes(g, r) {
  g.fillStyle = '#1f3432'; g.fillRect(-1, -1, 20, 20); for (let i = 0; i < 20; i++) spray(g, r(0, 9.7), r(0, 7), r(0.8, 2.4), i % 2 ? '66,112,102' : '10,22,24', 0.35);
  g.globalAlpha = 0.35; dot(g, 4.9, 4.5, 2.35, '#3f6660'); g.globalAlpha = 1; dot(g, 4.9, 4.5, 1.75, '#e9b48e'); dot(g, 5.3, 4.75, 1.45, '#efc7a4'); for (let i = 0; i < 9; i++) { const a = r(0, TAU); spray(g, 4.9 + Math.cos(a) * 1.0, 4.5 + Math.sin(a) * 1.0, r(0.3, 0.7), i % 2 ? '206,130,92' : '255,232,200', 0.4); }
  for (let i = 0; i < 46; i++) { const x = r(0, 9.8), h = r(0.5, 1.9), l = r(-0.35, 0.35); stroke(g, [[x, 0], [x + l * 0.3, h * 0.6], [x + l, h]], i % 3 ? '#38605a' : '#5c8a7c', 0.05); }
  const crane = () => {
    const cream = '#efe3cc', shade = '#d8b493', salmon = '#d9805f', ink = '#26201f';
    stroke(g, [[-0.15, 1.9], [-0.2, 1.0], [-0.12, 0.02]], salmon, 0.075); stroke(g, [[0.12, 1.9], [0.62, 1.25], [0.3, 0.72]], salmon, 0.075);
    for (let i = 0; i < 6; i++) blob(g, [[-0.5, 2.25], [-1.05 - i * 0.05, 2.2 - i * 0.14], [-1.5 + i * 0.09, 1.75 - i * 0.13], [-0.95, 1.95 - i * 0.05]], i % 2 ? shade : ink); // tail plumes
    blob(g, [[-0.75, 2.25], [-0.2, 2.62], [0.45, 2.6], [0.68, 2.3], [0.35, 1.9], [-0.35, 1.8]], cream); spray(g, 0, 1.85, 0.6, '176,96,64', 0.6, [[-0.75, 2.25], [-0.2, 2.62], [0.45, 2.6], [0.68, 2.3], [0.35, 1.9], [-0.35, 1.8]]);
    for (let i = 0; i < 9; i++) blob(g, [[-0.05 - i * 0.05, 2.45], [-0.45 - i * 0.13, 3.35 - i * 0.05], [-0.95 - i * 0.12, 4.0 - i * 0.2], [-0.7 - i * 0.08, 3.1 - i * 0.12]], i % 2 ? cream : shade, ink, 0.02); // the raised wing
    blob(g, [[0.3, 2.62], [0.95, 3.0], [0.85, 3.55], [0.72, 3.95], [0.95, 4.2], [1.12, 4.02], [1.0, 3.85], [1.16, 3.4], [1.12, 2.8], [0.6, 2.25]], cream);
    stroke(g, [[0.98, 3.8], [1.13, 3.35], [1.05, 2.85]], ink, 0.09);
    poly(g, [[1.08, 4.16], [1.8, 4.05], [1.07, 4.0]], salmon); dot(g, 0.95, 4.2, 0.09, salmon); dot(g, 1.03, 4.08, 0.03, ink);
  };
  place(g, 2.75, 0.25, 0.05, 1.12, crane); place(g, 7.15, 0.25, -0.05, 1.05, crane, -1);
}

/** Östra Hamngatan: a full-rigged ship with copper sails, from ahead, on a turquoise sea that runs out in drips. */
function ship(g, r) {
  g.fillStyle = '#c3c5bc'; g.fillRect(-1, -1, 20, 20);
  const x = 4.4, ink = '#1c1b1f', copper = ['#b4713a', '#c98a4c', '#9a5a2e'], sea = '#3a9f9b';
  dot(g, x, 9.7, 2.3, '#e5c9a4');
  for (let i = 0; i < 34; i++) { const u = x - 2.95 + (i / 33) * 5.9, l = r(0.5, 2.6) * (1 - 0.6 * Math.abs(u - x) / 3); g.strokeStyle = i % 3 ? sea : ink; g.lineWidth = r(0.03, 0.08); g.beginPath(); g.moveTo(u, 3.6); g.lineTo(u, 3.4 - l); g.stroke(); dot(g, u, 3.4 - l, g.lineWidth * 0.75, g.strokeStyle); }
  g.save(); g.beginPath(); g.ellipse(x, 4.6, 3.05, 1.65, 0, 0, TAU); g.clip();
  g.fillStyle = sea; g.fillRect(0, 2, 9, 5);
  for (let i = 0; i < 9; i++) stroke(g, Array.from({ length: 16 }, (_, k) => [1 + k * 0.45, 3.1 + i * 0.36 + 0.11 * (k % 2 ? 1 : -1)]), i % 3 === 0 ? ink : i % 3 === 1 ? '#7fc9c0' : '#237572', 0.1);
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 0.05;
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x, 12.1 - i * 1.1); g.lineTo(x + s * (1.05 - i * 0.05), 5.6); g.stroke(); }
  g.lineWidth = 0.16; g.beginPath(); g.moveTo(x, 5.5); g.lineTo(x, 12.4); g.stroke();
  [[6.75, 2.35, 1.55], [8.45, 2.0, 1.4], [9.95, 1.55, 1.1], [11.15, 1.05, 0.75]].forEach(([y, w, h], i) => { // sails, one above the other, each in five cloths
    blob(g, [[x - w * 0.86, y + h], [x, y + h * 1.04], [x + w * 0.86, y + h], [x + w * 1.06, y + h * 0.45], [x + w, y], [x, y + h * 0.17], [x - w, y], [x - w * 1.06, y + h * 0.45]], copper[i % 3], ink, 0.07);
    const cloth = [[x - w * 0.86, y + h], [x, y + h * 1.04], [x + w * 0.86, y + h], [x + w * 1.06, y + h * 0.45], [x + w, y], [x, y + h * 0.17], [x - w, y], [x - w * 1.06, y + h * 0.45]];
    for (const s of [-0.75, -0.36, 0, 0.36, 0.75]) { spray(g, x + w * s, y + h * 0.6, h * 0.5, '250,214,160', 0.5, cloth); spray(g, x + w * (s + 0.18), y + h * 0.15, h * 0.4, '70,34,22', 0.4, cloth); }
    for (const s of [-0.55, -0.18, 0.18, 0.55]) stroke(g, [[x + w * s * 0.9, y + h * 0.98], [x + w * s * 1.08, y + h * 0.5], [x + w * s, y + h * 0.13]], ink, 0.03);
    g.strokeStyle = ink; g.lineWidth = 0.1; g.beginPath(); g.moveTo(x - w, y + h + 0.03); g.lineTo(x + w, y + h + 0.03); g.stroke();
  });
  blob(g, [[x - 1.15, 6.3], [x - 1.0, 5.1], [x - 0.45, 4.1], [x, 3.7], [x + 0.45, 4.1], [x + 1.0, 5.1], [x + 1.15, 6.3], [x, 6.05]], ink);
  blob(g, [[x - 1.02, 5.95], [x - 0.9, 5.3], [x, 5.0], [x + 0.9, 5.3], [x + 1.02, 5.95], [x, 5.65]], '#c98a4c');
  for (const s of [-0.62, -0.22, 0.22, 0.62]) dot(g, x + s, 5.45 - 0.12 * (1 - Math.abs(s)), 0.09, ink);
  poly(g, [[x - 0.05, 4.0], [x + 0.05, 4.0], [x + 0.05, 5.0], [x - 0.05, 5.0]], '#e5c9a4');
  poly(g, [[x, 12.4], [x + 0.75, 12.25], [x, 12.05]], sea);
}

/** Valhalla: one small picture after the other along the wall, as if by many hands. Each fills some 3.4 by 2.2 m. */
function comic(g, r) {
  const ink = '#1d1b1c', W = 3.4, H = 2.25, red = '#cf4433', teal = '#3fa8a4', sand = '#e0cda6', pink = '#e08f9d', ochre = '#dfa53a', white = '#f1ece0', blue = '#3b6ea5';
  const line = (p, w = 0.06) => stroke(g, p, ink, w), eye = (x, y, s = 0.13) => { dot(g, x, y, s, white); g.strokeStyle = ink; g.lineWidth = 0.04; g.beginPath(); g.arc(x, y, s, 0, TAU); g.stroke(); dot(g, x + s * 0.3, y, s * 0.45, ink); };
  const star = (x, y, s, c) => { const p = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU + Math.PI / 2, q = i % 2 ? s * 0.45 : s; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }); poly(g, p, c); g.strokeStyle = ink; g.lineWidth = 0.05; g.stroke(); };
  const flower = (x, y, s, c) => { line([[x, 0], [x + 0.08, y * 0.5], [x, y]], 0.08); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; oval(g, x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.62, s * 0.4, a, c); g.strokeStyle = ink; g.lineWidth = 0.04; g.stroke(); } dot(g, x, y, s * 0.5, ochre); oval(g, x + 0.24, y * 0.4, 0.26, 0.1, 0.6, teal); };
  const motifs = [
    () => { blob(g, [[0.5, 0.3], [0.4, 1.2], [1.0, 1.85], [1.9, 1.8], [2.7, 1.3], [2.8, 0.3]], teal, ink, 0.07); for (const x of [0.8, 1.4, 2.0, 2.5]) poly(g, [[x, 0.05], [x + 0.22, 0.05], [x + 0.2, 0.4], [x, 0.4]], ink); eye(1.0, 1.3, 0.2); eye(1.55, 1.35, 0.2); line([[0.9, 0.85], [1.4, 0.7], [1.95, 0.9]]); for (const x of [2.1, 2.35, 2.55]) dot(g, x, 1.1, 0.07, sand); },
    () => { for (const [x, y, s, c] of [[0.6, 1.5, 0.45, ochre], [1.6, 0.8, 0.6, red], [2.6, 1.55, 0.5, white], [2.75, 0.55, 0.3, teal], [0.65, 0.5, 0.28, pink]]) star(x, y, s, c); },
    () => { flower(0.7, 1.4, 0.36, red); flower(1.7, 1.65, 0.33, white); flower(2.6, 1.3, 0.38, pink); },
    () => { blob(g, [[0.4, 1.1], [1.0, 1.75], [2.0, 1.7], [2.6, 1.15], [3.1, 1.6], [3.05, 0.6], [2.6, 0.95], [1.9, 0.5], [0.9, 0.5]], red, ink, 0.07); eye(0.95, 1.25, 0.16); for (const x of [1.4, 1.75, 2.1]) line([[x, 1.5], [x + 0.14, 1.1], [x, 0.7]], 0.05); },
    () => { blob(g, [[0.8, 0.1], [0.65, 1.1], [0.55, 1.95], [1.15, 1.6], [1.85, 1.6], [2.5, 1.95], [2.35, 1.1], [2.3, 0.1]], ink); eye(1.15, 1.2, 0.18); eye(1.85, 1.2, 0.18); poly(g, [[1.4, 0.95], [1.6, 0.95], [1.5, 0.82]], pink); for (const s of [-1, 1]) for (const y of [0.75, 0.9]) stroke(g, [[1.5 + s * 0.3, y], [1.5 + s * 1.25, y + (y - 0.8)]], white, 0.03); },
    () => { for (let i = 5; i > 0; i--) { g.fillStyle = [red, ochre, white, teal, ink][i - 1]; g.beginPath(); g.arc(1.7, 0.1, i * 0.36, 0, Math.PI); g.fill(); } for (const x of [0.35, 3.05]) dot(g, x, 1.85, 0.15, white); },
    () => { blob(g, [[0.7, 0.9], [0.8, 1.7], [1.7, 2.0], [2.6, 1.7], [2.7, 0.9]], pink, ink, 0.07); for (let i = 0; i < 6; i++) line([[0.85 + i * 0.34, 0.9], [0.75 + i * 0.36, 0.5], [0.95 + i * 0.32, 0.1]], 0.1); eye(1.35, 1.3, 0.17); eye(2.0, 1.3, 0.17); },
    () => { poly(g, [[0.3, 0.1], [0.3, 1.3], [0.9, 1.3], [0.9, 0.9], [1.4, 1.75], [1.9, 0.9], [1.9, 1.5], [2.5, 1.5], [2.5, 0.9], [3.1, 0.9], [3.1, 0.1]], blue); for (let i = 0; i < 12; i++) poly(g, [[0.45 + (i % 6) * 0.45, 0.3 + Math.floor(i / 6) * 0.4], [0.65 + (i % 6) * 0.45, 0.3 + Math.floor(i / 6) * 0.4], [0.65 + (i % 6) * 0.45, 0.5 + Math.floor(i / 6) * 0.4], [0.45 + (i % 6) * 0.45, 0.5 + Math.floor(i / 6) * 0.4]], ochre); dot(g, 2.8, 1.85, 0.2, white); },
    () => { line([[0.2, 0.5], [0.8, 1.6], [1.5, 0.6], [2.2, 1.6], [3.1, 0.8]], 0.42); stroke(g, [[0.2, 0.5], [0.8, 1.6], [1.5, 0.6], [2.2, 1.6], [3.1, 0.8]], ochre, 0.3); eye(3.05, 0.95, 0.12); for (let i = 0; i < 9; i++) dot(g, 0.4 + i * 0.3, 1.2 + 0.4 * Math.sin(i * 1.35), 0.05, red); },
    () => { for (let i = 0; i < 5; i++) { const x = 0.5 + i * 0.6, h = 0.7 + 0.5 * (i % 2); poly(g, [[x - 0.06, 0], [x + 0.06, 0], [x + 0.06, h], [x - 0.06, h]], white); blob(g, [[x - 0.32, h], [x - 0.2, h + 0.38], [x + 0.2, h + 0.38], [x + 0.32, h]], [red, teal, pink][i % 3], ink, 0.05); dot(g, x - 0.08, h + 0.22, 0.06, white); dot(g, x + 0.12, h + 0.12, 0.05, white); } },
  ];
  const grounds = [sand, '#2b2a2d', teal, white, ochre, blue, sand, red, white, '#2b2a2d', pink], order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 3, 2, 1, 0, 6, 8, 5, 4, 9, 7];
  let x = 0;
  order.forEach((m, i) => {
    const w = (66.5 / order.length) * [1.1, 0.9, 1.2, 0.95, 0.85][i % 5]; // 66.5 m of wall in all
    g.save(); g.translate(x, 0); x += w; g.beginPath(); g.rect(0, 0, w + 0.02, H); g.clip();
    const c = grounds[(i * 3 + 1) % grounds.length];
    g.fillStyle = c === teal && m === 0 ? sand : c === '#2b2a2d' && m === 4 ? ochre : c === red && m === 3 ? white : c; g.fillRect(0, 0, w + 0.02, H); for (let k = 0; k < 5; k++) spray(g, r(0, w), r(0, H), r(0.5, 1.2), k % 2 ? '250,240,220' : '20,18,24', 0.22);
    for (let k = 0; k < 7; k++) { g.globalAlpha = 0.2; dot(g, r(0, W), r(0, H), r(0.06, 0.4), k % 2 ? white : ink); } g.globalAlpha = 1;
    const s = Math.min(1, w / W) * r(0.92, 1), flip = i % 3 === 1; g.translate((w + (flip ? W : -W) * s) / 2, r(0, 0.12)); g.scale(flip ? -s : s, s);
    motifs[m](); g.restore();
  });
}

export const PAINTINGS = [
  { name: 'Bruksgatan', house: [-34711, -22398], path: [[-3481, 2231.5], [-3471.1, 2239.8]], shape: [[0.12, 0.9], [12.8, 0.9], [12.8, 8.55], [0.12, 8.55]], size: [12.68, 7.65], sharp: 76, draw: (g, r) => { g.translate(0, -0.85); shoal(g, r); } },
  { name: 'Sunnerviksgatan', house: [-36611, 14485], path: [[-3661.1, -1448.5], [-3669.2, -1439.5]], shape: [[0, 0.35], [12.1, 0.35], [12.1, 9.9], [0, 9.9]], size: [12.1, 9.55], sharp: 76, bare: true, draw: lighthouse },
  { name: 'Kålltorp', house: [29963, 10285], path: [[2987.2, -1025], [2996.3, -1028.5]], shape: [[0.05, 0.3], [9.7, 0.3], [9.7, 4.35], [4.87, 7.7], [0.05, 4.35]], size: [9.7, 7.45], sharp: 90, draw: cranes },
  // On the long side towards Kungsportsplatsen, at its west corner: the photo looks up Östra Hamngatan past the wall's left edge, so it is not the end wall.
  { name: 'Östra Hamngatan', house: [1552, -2861], path: [[155.2, 286.1], [222.3, 266.5]], shape: [[0.02, 4.6], [7.72, 4.6], [7.72, 16.25], [0.02, 16.25]], size: [7.7, 11.65], sharp: 76, draw: (g, r) => { g.translate(-0.15, -0.25); g.scale(0.91, 0.91); ship(g, r); } },
  // On the white wall of src/features/landmarks/valhalla-ip.js: its line EAST from the other end, 5 cm clear of its face (half its thickness is 0.12 m). Move them together.
  { name: 'Valhalla', path: [[1440.4, 686], [1441.8, 665.4], [1441.6, 652.8], [1440.7, 641.5], [1437.3, 619.9]], strip: [0.45, 2.7], out: 0.17, size: [66.5, 2.25], sharp: 60, draw: comic },
];

/** The drawing on a canvas of its own, with what a few years do to paint on a wall. The seed is fixed, so a painting looks the same on every visit. */
export function paintWall(p) {
  const canvas = document.createElement('canvas'), [w, h] = p.size, k = p.sharp;
  canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
  const g = canvas.getContext('2d');
  let seed = 4711;
  const r = (a, b) => { seed = (seed * 16807) % 2147483647; return a + ((b - a) * seed) / 2147483647; };
  g.lineCap = g.lineJoin = 'round';
  g.save(); g.setTransform(k, 0, 0, -k, 0, canvas.height); p.draw(g, r); g.restore();
  // Weather only where there is paint: chalky and dark patches, streaks of dirt from above, dirt splashed up from below, small specks.
  g.globalCompositeOperation = 'source-atop';
  g.setTransform(k, 0, 0, k, 0, 0);
  const cloud = (x, y, s, c, a) => { const f = g.createRadialGradient(x, y, 0, x, y, s); f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - s, y - s, 2 * s, 2 * s); };
  for (let i = 0; i < w * h * 0.5; i++) cloud(r(0, w), r(0, h), r(0.4, 1.8), i % 3 ? '232,228,215' : '40,36,32', i % 3 ? 0.06 : 0.05);
  for (let i = 0; i < w * 1.6; i++) { const x = r(0, w), l = r(0.2, 0.55) * h, f = g.createLinearGradient(0, 0, 0, l); f.addColorStop(0, `rgba(45,40,34,${r(0.04, 0.16)})`); f.addColorStop(1, 'rgba(45,40,34,0)'); g.fillStyle = f; g.fillRect(x, 0, r(0.03, 0.22), l); }
  const foot = g.createLinearGradient(0, h, 0, h - 0.6); foot.addColorStop(0, 'rgba(70,62,50,0.28)'); foot.addColorStop(1, 'rgba(70,62,50,0)'); g.fillStyle = foot; g.fillRect(0, h - 0.6, w, 0.6);
  for (let i = 0; i < w * h * 9; i++) { g.fillStyle = i % 2 ? 'rgba(240,236,226,0.16)' : 'rgba(30,27,24,0.13)'; const s = r(0.015, 0.05); g.fillRect(r(0, w), r(0, h), s, s * r(0.6, 1.6)); }
  return canvas;
}
