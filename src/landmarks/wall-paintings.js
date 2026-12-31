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
/** An upright rectangle from its lower left to its upper right corner. */
const box = (g, x0, y0, x1, y1, c) => poly(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c);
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

const FISH = [[0.5, 0], [0.25, 0.12], [-0.05, 0.13], [-0.38, 0.02], [-0.38, -0.02], [-0.05, -0.12], [0.25, -0.11]]; // its body
/** A fish one metre long, nose to the right. */
function fish(g, body, back, line) {
  poly(g, [[-0.34, 0], [-0.52, 0.15], [-0.46, 0], [-0.52, -0.15]], back);
  blob(g, FISH, body, line, 0.022);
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
    place(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, a + Math.PI / 2 + r(-0.08, 0.08), s * r(0.94, 1.05), () => { fish(g, yellow[Math.floor(r(0, 4))], '#a87c22', '#17161a'); spray(g, 0.1, -0.05, 0.3, '255,240,180', 0.4, FISH); });
  }
  dot(g, cx, cy, 0.42, '#ecca5c');
  for (let i = 0; i < 40; i++) { const a = r(0, TAU), d = r(0.6, 3.6); dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, r(0.02, 0.05), '#d9a92c'); }
}

/** Sunnerviksgatan: a pink and white lighthouse on a rock, before a mint sky that ends in a slant. The plaster around stays bare. */
function lighthouse(g, r) {
  g.clearRect(-1, -1, 20, 20);
  const mint = '#8fd3b1';
  poly(g, [[0.6, 0.1], [12.0, 0.1], [12.0, 7.2], [7.9, 8.9], [0.6, 4.6]], mint);
  g.save(); g.clip(); // to the sky just drawn: its outline is still the current path
  for (let i = 0; i < 26; i++) spray(g, r(0, 12), r(0, 9), r(1, 2.6), i % 2 ? '196,236,214' : '74,168,150', 0.22);
  g.globalAlpha = 0.5; poly(g, [[7.7, 7.9], [-2, 5.4], [-2, 2.6]], '#c4ecd6'); g.globalAlpha = 1; // its beam
  for (const [x, y, s] of [[2.2, 4.6, 0.8], [11.2, 4.7, 0.75], [4.9, 3.5, 0.6]]) for (const [a, b, q] of [[-0.9, 0, 0.45], [-0.3, 0.25, 0.6], [0.35, 0.15, 0.55], [0.9, 0, 0.4]]) spray(g, x + a * s, y + b * s, q * s * 1.5, '240,240,226', 0.55);
  g.fillStyle = '#58b2a0'; g.fillRect(0, 0, 13, 1.9); for (let i = 0; i < 14; i++) spray(g, r(0, 12), r(0, 1.7), r(0.5, 1.4), i % 2 ? '28,98,104' : '170,226,204', 0.3);
  for (let i = 0; i < 9; i++) stroke(g, Array.from({ length: 15 }, (_, k) => [k * 0.9, 0.5 + i * 0.2 + 0.07 * Math.sin(k * 1.9 + i * 1.3)]), i % 2 ? '#2f8a86' : '#b4e4cc', r(0.05, 0.11));
  g.restore();
  const rock = [[4.7, 0.15], [5.0, 1.1], [5.9, 1.75], [7.2, 2.0], [8.8, 1.9], [10.0, 1.4], [11.1, 0.9], [11.4, 0.15]];
  blob(g, rock, '#a08a86');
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

/** Kålltorpsgatan 4C, by the football pitch: two dancing cranes in cream and salmon under a low moon, on near-black green. */
function cranes(g, r) {
  g.fillStyle = '#1f3432'; g.fillRect(-1, -1, 20, 20); for (let i = 0; i < 20; i++) spray(g, r(0, 9.7), r(0, 7), r(0.8, 2.4), i % 2 ? '66,112,102' : '10,22,24', 0.35);
  g.globalAlpha = 0.35; dot(g, 4.9, 4.5, 2.35, '#3f6660'); g.globalAlpha = 1; dot(g, 4.9, 4.5, 1.75, '#e9b48e'); dot(g, 5.3, 4.75, 1.45, '#efc7a4'); for (let i = 0; i < 9; i++) { const a = r(0, TAU); spray(g, 4.9 + Math.cos(a) * 1.0, 4.5 + Math.sin(a) * 1.0, r(0.3, 0.7), i % 2 ? '206,130,92' : '255,232,200', 0.4); }
  for (let i = 0; i < 46; i++) { const x = r(0, 9.8), h = r(0.5, 1.9), l = r(-0.35, 0.35); stroke(g, [[x, 0], [x + l * 0.3, h * 0.6], [x + l, h]], i % 3 ? '#38605a' : '#5c8a7c', 0.05); }
  const crane = () => {
    const cream = '#efe3cc', shade = '#d8b493', salmon = '#d9805f', ink = '#26201f';
    stroke(g, [[-0.15, 1.9], [-0.2, 1.0], [-0.12, 0.02]], salmon, 0.075); stroke(g, [[0.12, 1.9], [0.62, 1.25], [0.3, 0.72]], salmon, 0.075);
    for (let i = 0; i < 6; i++) blob(g, [[-0.5, 2.25], [-1.05 - i * 0.05, 2.2 - i * 0.14], [-1.5 + i * 0.09, 1.75 - i * 0.13], [-0.95, 1.95 - i * 0.05]], i % 2 ? shade : ink); // tail plumes
    const body = [[-0.75, 2.25], [-0.2, 2.62], [0.45, 2.6], [0.68, 2.3], [0.35, 1.9], [-0.35, 1.8]]; blob(g, body, cream); spray(g, 0, 1.85, 0.6, '176,96,64', 0.6, body);
    for (let i = 0; i < 9; i++) blob(g, [[-0.05 - i * 0.05, 2.45], [-0.45 - i * 0.13, 3.35 - i * 0.05], [-0.95 - i * 0.12, 4.0 - i * 0.2], [-0.7 - i * 0.08, 3.1 - i * 0.12]], i % 2 ? cream : shade, ink, 0.02); // the raised wing
    blob(g, [[0.3, 2.62], [0.95, 3.0], [0.85, 3.55], [0.72, 3.95], [0.95, 4.2], [1.12, 4.02], [1.0, 3.85], [1.16, 3.4], [1.12, 2.8], [0.6, 2.25]], cream);
    stroke(g, [[0.98, 3.8], [1.13, 3.35], [1.05, 2.85]], ink, 0.09);
    poly(g, [[1.08, 4.16], [1.8, 4.05], [1.07, 4.0]], salmon); dot(g, 0.95, 4.2, 0.09, salmon); dot(g, 1.03, 4.08, 0.03, ink);
  };
  place(g, 2.75, 0.25, 0.05, 1.12, crane); place(g, 7.15, 0.25, -0.05, 1.05, crane, -1);
}

/** Kålltorpsgatan 2, the culture house: a garden on the sea bed, kelp and corals in a light that goes from turquoise to yellow. */
function seabed(g, r) {
  const W = 13.56, H = 7.2, ground = (x) => 0.2 - 0.037 * x, light = g.createLinearGradient(0, 0, W, 0);
  [[0, '#12918f'], [0.3, '#63b98a'], [0.52, '#eed977'], [0.75, '#6fc08e'], [1, '#139a9c']].forEach(([k, c]) => light.addColorStop(k, c));
  g.fillStyle = light; g.fillRect(-1, -1, 20, 20);
  spray(g, W / 2, H, 4.2, '255,244,176', 0.7); for (let i = 0; i < 16; i++) spray(g, r(0, W), r(0, 3), r(0.8, 2), i % 2 ? '16,92,88' : '30,130,96', 0.35);
  g.globalAlpha = 0.16; for (let i = 0; i < 7; i++) { const x = r(4, 9.5), w = r(0.15, 0.5), d = (x - W / 2) * 1.3; poly(g, [[x, H], [x + w, H], [x + w * 3 + d, 0], [x + d - w, 0]], '#fff6c4'); } g.globalAlpha = 1; // shafts of light
  const kelp = (x, top, w, stem, leaf, edge) => { // a stalk that sways, with long leaves on both sides
    const sway = r(0.18, 0.45) * (r(0, 1) < 0.5 ? -1 : 1), at = (y) => x + Math.sin(y * 1.05 + x) * sway;
    stroke(g, Array.from({ length: 10 }, (_, i) => { const y = (top * i) / 9; return [at(y), y]; }), stem, w);
    for (let y = 0.9, s = 1; y < top; y += 0.36, s = -s) {
      const l = (0.75 + 0.75 * Math.sin((Math.PI * y) / top)) * r(0.85, 1.15), a = at(y), p = [[a, y - 0.08], [a + s * l * 0.5, y + 0.02 + l * 0.12], [a + s * l, y + l * 0.5], [a + s * l * 0.42, y + 0.2 + l * 0.2]];
      blob(g, p, leaf, edge, 0.025); stroke(g, [[a, y], [a + s * l * 0.45, y + 0.1 + l * 0.16], [a + s * l * 0.9, y + l * 0.45]], edge, 0.022);
    }
    blob(g, [[at(top) - 0.1, top - 0.1], [at(top), top + 0.75], [at(top) + 0.12, top - 0.1]], leaf, edge, 0.025);
  };
  for (const [x, t] of [[2.5, 4.6], [4.7, 3.9], [9.2, 4.2], [11.3, 4.8]]) kelp(x, t, 0.07, '#2f8a6d', '#4fa883', '#3b9474');
  for (const [x, t, c] of [[0.8, 6.0, '#0f6f63'], [3.5, 5.7, '#17805a'], [10.3, 5.9, '#1b8558'], [12.8, 6.2, '#0d6a66']]) kelp(x, t, 0.13, '#5b3b22', c, '#0c4a43');
  const coral = (x, y, a, l, w, c) => { // branches that fork until they are twigs
    const u = x + Math.sin(a) * l, v = y + Math.cos(a) * l; stroke(g, [[x, y], [x + Math.sin(a - 0.15) * l * 0.5, y + Math.cos(a - 0.15) * l * 0.5], [u, v]], c, w);
    if (w > 0.07) for (const s of [-1, 1]) coral(u, v, a + s * r(0.28, 0.55), l * r(0.66, 0.82), w * 0.68, c); else dot(g, u, v, w * 0.85, '#f2c08a');
  };
  for (const [x, h, c] of [[3.25, 1.2, '#c0602f'], [6.75, 1.3, '#d07a3c'], [10.2, 1.2, '#b85a32']]) { coral(x, 0.2, r(-0.12, 0.12), h, 0.34, '#5a2c1b'); coral(x + 0.05, 0.25, r(-0.12, 0.12), h, 0.26, c); }
  for (let i = 0; i < 74; i++) { const x = (i / 73) * W, q = r(0.2, 0.42), y = ground(x) + r(-0.2, 0.2); dot(g, x, y, q, '#1c6b46'); dot(g, x - q * 0.12, y + q * 0.12, q * 0.82, i % 3 ? '#4d9c4f' : '#86b955'); dot(g, x - q * 0.3, y + q * 0.35, q * 0.25, '#cfe08a'); } // pebbles with weed
  const fish = (x, y, s, dir, body, fin) => { g.save(); g.translate(x, y); g.scale(s * dir, s); blob(g, [[-0.75, 0], [-1.25, 0.42], [-1.1, 0], [-1.25, -0.42]], fin, '#173a3c', 0.03); blob(g, [[-0.5, 0.3], [0, 0.72], [0.35, 0.4]], fin, '#173a3c', 0.03);
    const b = [[-0.85, 0], [-0.2, 0.42], [0.6, 0.34], [0.95, 0], [0.6, -0.32], [-0.2, -0.4]]; blob(g, b, body, '#173a3c', 0.035); spray(g, 0, -0.35, 0.5, '90,40,30', 0.35, b); for (const u of [-0.35, 0, 0.3]) stroke(g, [[u, 0.36], [u + 0.1, 0], [u, -0.34]], fin, 0.09); dot(g, 0.66, 0.08, 0.1, '#fbf3dc'); dot(g, 0.69, 0.08, 0.05, '#16211f'); g.restore(); };
  fish(6.4, 4.9, 0.95, 1, '#e98a3f', '#f6dca0'); fish(8.0, 3.75, 0.62, -1, '#d9508a', '#f3b9c4'); fish(4.9, 3.3, 0.55, 1, '#7a55a8', '#c5a8dc'); fish(7.0, 6.35, 0.5, -1, '#1fa3a6', '#bfe6c8');
  for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(245,255,235,0.7)'; g.lineWidth = 0.025; g.beginPath(); const q = r(0.04, 0.13); g.arc([7.6, 6.9, 5.6][i % 3] + r(-0.25, 0.25), r(4.2, 7.2), q, 0, TAU); g.stroke(); }
  for (const x of [0.5, 4.0, 7.5, 11.0]) { // the four glazed doors that the wall has under the painting: their heads in one line, their feet on the ground, which falls to the east
    const foot = ground(x + 1) - 0.05, glass = g.createLinearGradient(0, 0, 0, 2.1); glass.addColorStop(0, '#26343a'); glass.addColorStop(1, '#55666b');
    g.fillStyle = '#23282b'; g.fillRect(x, foot - 0.2, 1.95, 2.35 - foot); g.fillStyle = glass;
    for (const u of [0.09, 1.02]) { g.fillRect(x + u, foot + 0.12, 0.84, 1.48 - foot); g.fillRect(x + u, 1.67, 0.84, 0.38); }
  }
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
    const cloth = [[x - w * 0.86, y + h], [x, y + h * 1.04], [x + w * 0.86, y + h], [x + w * 1.06, y + h * 0.45], [x + w, y], [x, y + h * 0.17], [x - w, y], [x - w * 1.06, y + h * 0.45]];
    blob(g, cloth, copper[i % 3], ink, 0.07);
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

/** Points close together along the smooth line through `p`: [x, y, 0 at its start to 1 at its end, and the unit vector to its left]. */
function along(p) {
  const n = 90, at = (i) => p[Math.max(0, Math.min(p.length - 1, i))], out = [];
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(s)), t = s - k, [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    const f = (j) => b[j] + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j] + t * (3 * (b[j] - c[j]) + d[j] - a[j])));
    out.push([f(0), f(1), i / n]);
  }
  for (let k = 0; k < 40; k++) for (let i = 1; i < n; i++) for (const j of [0, 1]) out[i][j] = (out[i - 1][j] + 2 * out[i][j] + out[i + 1][j]) / 4; // rounds the bends
  return out.map(([x, y, t], i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x, y, t, -(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
}
/** Half the width of a limb `w` metres wide at its start, at `t` from 0 to 1 along it. */
const taper = (w, t) => (w / 2) * (1 - t * 0.93);
/** A limb along `p`, from `w` metres wide to a point, `shift` parts of its half width to its left; a piece that begins at `from` above 0 is pointed at both ends. */
function limb(g, p, w, c, { more = 0, shift = 0, wide = 1, from = 0, to = 1 } = {}) {
  const mid = along(p).filter(([, , t]) => t >= from && t <= to);
  const side = (s) => mid.map(([x, y, t, nx, ny]) => {
    const swell = from ? Math.sin(((t - from) / (to - from)) * Math.PI) : 1;
    const d = shift * taper(w, t) + s * (taper(w, t) * wide + more) * swell;
    return [x + nx * d, y + ny * d];
  });
  poly(g, [...side(1), ...side(-1).reverse()], c);
}

/** Skanstorget: an octopus in navy and turquoise, crimson on its shaded side, that fills the gable from the eaves to the street. A thin white edge round it. */
function octopus(g, r) {
  const W = 10.13, H = 18.6, navy = '#12233f', deep = '#1d4468', teal = '#2b8da3', pale = '#7fd0d3', foam = '#e9f1ee', crimson = '#b8294a', wine = '#6d1f43';
  g.fillStyle = foam; g.fillRect(-1, -1, 13, 22);
  g.save(); g.beginPath(); g.rect(0.3, 0.3, W - 0.6, H - 0.6); g.clip();
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#155f7e'); sky.addColorStop(0.5, '#1f9bb4'); sky.addColorStop(1, '#38b9c9'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 44; i++) spray(g, r(0, W), r(0, H), r(0.8, 2.8), i % 3 ? '120,216,222' : '14,62,96', 0.22);
  for (let i = 0; i < 26; i++) { const x = r(0, W), y = r(0.5, H), s = r(0.06, 0.26); g.strokeStyle = 'rgba(233,241,238,0.75)'; g.lineWidth = 0.035; g.beginPath(); g.arc(x, y, s, 0, TAU); g.stroke(); dot(g, x - s * 0.35, y + s * 0.35, s * 0.2, foam); }
  const arms = [ // from the head outwards: [points, width, the side of the suckers]
    [[[3.6, 9.6], [1.6, 9.2], [0.9, 10.9], [2.0, 12.3], [1.2, 13.9], [2.2, 15.2], [1.5, 16.6]], 1.5, 1],
    [[[6.6, 9.6], [8.7, 9.5], [9.3, 11.4], [8.3, 12.8], [9.2, 14.4], [8.3, 15.6], [8.9, 17.0]], 1.5, -1],
    [[[3.4, 9.0], [1.5, 7.6], [2.2, 5.6], [1.0, 4.0], [1.7, 2.2], [3.0, 2.4], [2.8, 3.5], [2.1, 3.3]], 1.75, -1],
    [[[6.8, 9.0], [8.8, 7.8], [8.1, 5.9], [9.2, 4.3], [8.5, 2.6], [7.2, 2.7], [7.3, 3.8], [8.0, 3.7]], 1.75, 1],
    [[[4.4, 8.6], [3.4, 6.6], [4.5, 5.0], [3.6, 3.2], [4.4, 1.5], [3.4, 0.6], [1.6, 1.0]], 1.8, 1],
    [[[5.8, 8.6], [6.9, 6.7], [5.8, 5.1], [6.6, 3.4], [5.7, 1.7], [6.8, 0.7], [8.7, 1.1]], 1.8, -1],
  ];
  for (const [p, w, s] of arms) {
    limb(g, p, w, navy, { more: 0.1 }); limb(g, p, w, teal);
    limb(g, p, w, p[0][0] > 5 ? crimson : deep, { shift: s * 0.5, wide: 0.5 });
    limb(g, p, w, wine, { shift: s * 0.86, wide: 0.14 });
    limb(g, p, w, pale, { shift: -s * 0.62, wide: 0.16 }); limb(g, p, w, foam, { shift: -s * 0.66, wide: 0.07, from: 0.08, to: 0.45 });
    along(p).filter((_, i) => i % 4 === 0).forEach(([x, y, t, nx, ny], i) => {
      const h = taper(w, t); if (i < 2 || h < 0.07) return;
      const [a, b] = [x + nx * s * h * 0.55, y + ny * s * h * 0.55]; dot(g, a, b, h * 0.33, navy); dot(g, a, b, h * 0.26, '#f0c9c4'); dot(g, a, b, h * 0.1, wine);
    });
  }
  // The head: a sack that leans a little to the left, hatched where the light leaves it.
  const head = [[3.0, 9.4], [2.75, 11.2], [2.5, 13.2], [3.1, 15.6], [4.7, 16.9], [6.4, 16.5], [7.5, 14.8], [7.5, 12.6], [7.1, 10.9], [7.1, 9.4], [5.05, 8.3]];
  blob(g, head, teal, navy, 0.2);
  g.save(); curve(g, head, true); g.clip();
  blob(g, [[6.1, 17.2], [6.7, 14.6], [6.3, 12.2], [6.9, 8.6], [9, 9], [9, 17]], crimson); blob(g, [[7.0, 17], [7.2, 14.6], [6.95, 12.2], [7.3, 8.6], [9, 9], [9, 17]], wine);
  blob(g, [[3.0, 9.6], [3.1, 12.6], [3.5, 15.2], [4.6, 16.4], [3.6, 16.6], [1.6, 14], [2, 9.4]], pale);
  for (let i = 0; i < 15; i++) { const y = 9.4 + i * 0.5; stroke(g, [[5.4 + r(0, 0.5), y], [6.2, y + 0.1], [7.6, y + 0.55]], navy, 0.045); }
  for (let i = 0; i < 40; i++) { const x = r(3.1, 6.2), y = r(12.6, 16.4), s = r(0.05, 0.24); oval(g, x, y, s, s * 0.8, 0.4, i % 3 ? deep : foam); }
  for (const c of [[[3.4, 13.0], [4.4, 13.5], [5.4, 13.0]], [[3.6, 13.4], [4.5, 13.9], [5.3, 13.5]]]) stroke(g, c, navy, 0.08);
  spray(g, 3.9, 15.2, 1.4, '233,241,238', 0.55); g.restore();
  for (const [x, y, s] of [[3.75, 11.2, 0.78], [6.15, 11.2, 0.74]]) { // eyes, heavy-lidded, with the slit of an octopus
    oval(g, x, y, s * 1.12, s, 0, navy); oval(g, x, y - 0.03, s * 0.94, s * 0.8, 0, '#f2c14e'); oval(g, x, y - 0.08, s * 0.66, s * 0.17, 0, navy);
    blob(g, [[x - s * 1.15, y + 0.05], [x - s * 0.6, y + s * 0.5], [x + s * 0.6, y + s * 0.5], [x + s * 1.15, y + 0.05], [x + s * 0.8, y + s * 1.12], [x - s * 0.8, y + s * 1.12]], deep, navy, 0.07); dot(g, x - s * 0.45, y + s * 0.2, 0.09, foam);
  }
  for (const [a, b] of [[4.2, 0], [4.9, 0.12], [5.6, 0]]) stroke(g, [[a, 9.7 - b], [a + 0.18, 9.35 - b], [a + 0.42, 9.7 - b]], navy, 0.07);
  for (const p of [[[0.2, 6.6], [2.6, 7.4], [5.2, 6.1], [7.6, 7.2], [10, 6.3]], [[0.2, 1.4], [2.4, 0.7], [5, 1.5], [7.4, 0.6], [10, 1.5]]]) { limb(g, p, 0.42, navy, { more: 0.05, from: 0.001 }); limb(g, p, 0.42, foam, { from: 0.001 }); } // ribbons of foam, pointed at both ends
  for (let i = 0; i < 60; i++) dot(g, r(0.3, W), r(0.3, H), r(0.015, 0.05), foam);
  g.restore();
}

/** Bangatan: a seal in a red jersey that mends a net, before a sail and boathouses on stilts of cloud-pale paint. The cream plaster round it stays bare. */
function seal(g, r) {
  g.clearRect(-1, -1, 20, 20);
  const ink = '#25262b', red = '#c02a2e', dark = '#861d25', hide = '#8b98a0', shade = '#5f6d78', light = '#c5cdcc', green = '#4c7a70', straw = '#e0d9a6';
  poly(g, [[0.5, 0.9], [8.7, 0.8], [9.0, 6.9], [6.2, 7.5], [0.8, 7.7]], '#dfdfb2'); for (let i = 0; i < 16; i++) spray(g, r(1, 8.4), r(1.4, 6.9), r(0.5, 1.3), i % 2 ? '240,238,206' : '196,206,150', 0.5);
  for (const [x, y, s] of [[1.7, 7.3, 0.8], [7.6, 7.0, 0.7], [8.2, 4.6, 0.5]]) for (const d of [0, 0.2, 0.4]) { oval(g, x + d * 1.4, y - d, s, s * 0.27, 0, ink); oval(g, x + d * 1.4, y - d, s - 0.05, s * 0.27 - 0.05, 0, '#b9ccd6'); }
  // Right: a boat with a green sail; left: a stack of fish boxes.
  g.strokeStyle = ink; g.lineWidth = 0.09; g.beginPath(); g.moveTo(8.0, 1.9); g.lineTo(8.0, 6.7); g.stroke();
  blob(g, [[7.85, 6.5], [7.2, 4.9], [6.9, 2.9], [7.85, 2.7]], green, ink, 0.07); blob(g, [[8.12, 6.1], [8.7, 4.5], [9.1, 2.9], [8.12, 2.75]], '#6c998c', ink, 0.07);
  for (let i = 0; i < 4; i++) { stroke(g, [[7.05 + i * 0.03, 3.4 + i * 0.7], [7.5, 3.25 + i * 0.72], [7.85, 3.35 + i * 0.72]], ink, 0.03); stroke(g, [[8.12, 3.3 + i * 0.65], [8.6 - i * 0.05, 3.25 + i * 0.65], [8.95 - i * 0.14, 3.35 + i * 0.65]], ink, 0.03); }
  blob(g, [[6.6, 2.3], [7.0, 1.4], [8.6, 1.4], [9.2, 2.4], [8.0, 2.15]], '#e8e4d4', ink, 0.08);
  for (let i = 0; i < 4; i++) { const y = 0.95 + i * 0.52, x = 0.75 + (i % 2) * 0.12; box(g, x, y, x + 1.9, y + 0.48, ink); box(g, x + 0.06, y + 0.05, x + 1.84, y + 0.42, i % 2 ? green : straw); for (const k of [0.65, 1.25]) { g.lineWidth = 0.035; g.beginPath(); g.moveTo(x + k, y + 0.05); g.lineTo(x + k, y + 0.42); g.stroke(); } }
  // The seal: jersey first, then the head and what lies in front.
  const body = [[2.3, 0.75], [2.15, 2.4], [2.7, 4.2], [3.6, 5.0], [5.0, 4.9], [6.2, 4.0], [7.0, 2.4], [7.4, 1.0], [5.2, 0.6]];
  blob(g, body, red, ink, 0.14);
  g.save(); curve(g, body, true); g.clip();
  blob(g, [[5.2, 5], [6.0, 3.4], [6.1, 1.8], [5.7, 0.4], [8, 0.4], [7.6, 3.6]], dark); for (let i = 0; i < 12; i++) spray(g, r(2.5, 4.8), r(1, 4.4), r(0.4, 0.9), '232,96,84', 0.35);
  for (let i = 0; i < 16; i++) stroke(g, [[2.2 + i * 0.33, 0.6], [2.3 + i * 0.31, 1.0], [2.3 + i * 0.31, 1.35]], ink, 0.035); stroke(g, [[2.0, 1.4], [4.6, 1.25], [7.4, 1.6]], ink, 0.06); // the ribbed hem
  for (const c of [[[5.9, 4.0], [5.5, 3.2], [5.7, 2.4]], [[6.3, 3.4], [6.0, 2.7], [6.2, 2.0]], [[3.0, 4.0], [3.3, 3.3], [3.1, 2.6]]]) stroke(g, c, ink, 0.06); g.restore();
  const face = [[3.1, 4.7], [2.75, 5.6], [2.95, 6.7], [3.8, 7.4], [4.9, 7.3], [5.6, 6.5], [5.65, 5.4], [5.2, 4.6], [4.2, 4.25]];
  blob(g, face, hide, ink, 0.13);
  g.save(); curve(g, face, true); g.clip(); blob(g, [[4.9, 7.6], [5.1, 6.2], [4.8, 4.2], [6.2, 4.2], [6.2, 7.4]], shade); spray(g, 3.6, 6.7, 0.9, '222,230,228', 0.7);
  for (let i = 0; i < 26; i++) oval(g, r(3.9, 5.5), r(6.0, 7.3), r(0.03, 0.11), r(0.03, 0.08), 0.4, shade); g.restore();
  blob(g, [[2.95, 5.35], [3.15, 5.85], [3.75, 5.9], [4.05, 5.7], [4.45, 5.9], [5.0, 5.7], [5.05, 5.2], [4.6, 4.75], [4.05, 4.95], [3.4, 4.75]], light, ink, 0.07); // muzzle
  blob(g, [[3.65, 5.95], [4.05, 6.08], [4.45, 5.95], [4.05, 5.6]], ink); stroke(g, [[4.05, 5.65], [4.05, 5.3], [3.65, 5.12]], ink, 0.06); stroke(g, [[4.05, 5.3], [4.45, 5.12]], ink, 0.06);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) stroke(g, [[4.05 + s * 0.5, 5.5 - i * 0.12], [4.05 + s * 1.3, 5.62 - i * 0.2], [4.05 + s * (2.0 - i * 0.1), 5.45 - i * 0.32]], ink, 0.03); dot(g, 4.05 + s * 0.68, 6.42, 0.25, ink); dot(g, 4.05 + s * 0.68 - 0.08, 6.51, 0.075, '#f2f0e6'); stroke(g, [[4.05 + s * 0.45, 6.98], [4.05 + s * 0.75, 6.95], [4.05 + s * 1.0, 6.74]], ink, 0.06); }
  const collar = [[2.95, 4.55], [3.3, 5.0], [4.2, 4.5], [5.2, 4.85], [5.6, 4.4], [4.9, 3.95], [4.1, 3.75], [3.3, 4.0]]; blob(g, collar, red, ink, 0.1);
  for (let i = 0; i < 9; i++) stroke(g, [[3.2 + i * 0.27, 4.05 - 0.1 * Math.sin(i * 0.4)], [3.25 + i * 0.26, 4.5 - 0.12 * Math.sin(i * 0.4)]], ink, 0.035);
  // A net over its lap, corks along the edge, and the two sleeves with flippers that hold it.
  const net = [[1.7, 0.7], [2.4, 2.2], [3.6, 2.7], [5.0, 2.55], [6.3, 1.9], [7.2, 0.8], [4.6, 0.35]];
  blob(g, net, 'rgba(236,232,208,0.55)', ink, 0.05); g.save(); curve(g, net, true); g.clip(); g.strokeStyle = green; g.lineWidth = 0.045; for (let i = -6; i < 22; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * 0.42, 0); g.lineTo(i * 0.42 + s * 2.6, 3); g.stroke(); } g.restore();
  for (const [x, y] of [[2.05, 1.6], [2.75, 2.42], [4.3, 2.72], [5.7, 2.28], [6.75, 1.45]]) { dot(g, x, y, 0.17, ink); dot(g, x, y, 0.12, '#d98a3a'); }
  for (const [s, x, c, sleeve] of [
    [-1, 3.55, red, [[2.7, 4.1], [2.0, 3.1], [2.3, 2.3], [3.3, 2.1], [3.7, 2.6], [3.1, 3.0]]],
    [1, 5.0, dark, [[5.9, 4.0], [6.9, 3.0], [6.5, 2.1], [5.3, 1.9], [4.9, 2.5], [5.7, 2.9]]],
  ]) {
    blob(g, sleeve, c, ink, 0.12); blob(g, [[x, 2.75], [x - s * 0.55, 2.7], [x - s * 0.95, 2.3], [x - s * 0.8, 2.0], [x - s * 0.4, 1.95], [x, 2.05]], hide, ink, 0.09); for (const k of [0.45, 0.65]) stroke(g, [[x - s * k, 2.15], [x - s * (k + 0.15), 2.02]], ink, 0.04);
  }
  for (let i = 0; i < 9; i++) stroke(g, [[0.4 + i * 0.95, 0.62], [0.75 + i * 0.95, 0.74], [1.15 + i * 0.95, 0.6]], ink, 0.05);
}

/** Jättestensskolan: a badger, an owl, a snail and their neighbours packed edge to edge in thick black lines. Two windows on the right stay clear of paint. */
function thicket(g, r) {
  const ink = '#1a181a', pink = '#ea8fb4', rose = '#d9568f', orange = '#ec7a32', yellow = '#f2c23c', green = '#2f5a4a', cream = '#efe6d2', plum = '#6d4a80', W = 8.4;
  const eye = (x, y, s) => { dot(g, x, y, s, ink); dot(g, x, y, s * 0.8, cream); dot(g, x + s * 0.1, y - s * 0.05, s * 0.5, ink); dot(g, x - s * 0.1, y + s * 0.2, s * 0.16, cream); };
  const leaf = (x, y, a, s, c) => place(g, x, y, a, s, () => { blob(g, [[0, 0], [0.3, 0.2], [0.75, 0.16], [1, 0], [0.75, -0.16], [0.3, -0.2]], c, ink, 0.07); stroke(g, [[0.05, 0], [0.5, 0.02], [0.85, 0]], ink, 0.045); for (const k of [0.3, 0.5, 0.68]) for (const d of [-1, 1]) stroke(g, [[k, 0], [k + 0.12, d * 0.1]], ink, 0.03); });
  g.fillStyle = cream; g.fillRect(-1, -1, 12, 8); g.fillStyle = ink; g.fillRect(-1, -1, 12, 4.2); for (let i = 0; i < 24; i++) spray(g, r(0, W), r(0, 3), r(0.4, 0.9), i % 2 ? '47,90,74' : '109,74,128', 0.4);
  for (let i = 0; i < 80; i++) leaf(r(-0.2, W), r(0.1, 4.0), r(0, TAU), r(0.5, 0.95), [green, '#4d7a55', yellow, orange, '#3d6d6a'][Math.floor(r(0, 5))]);
  // Owl, upper left, wings half open.
  const owl = [[0.35, 2.0], [0.25, 3.0], [0.45, 3.75], [0.9, 3.55], [1.5, 3.58], [1.95, 3.78], [2.1, 3.0], [2.0, 2.0], [1.2, 1.55]]; blob(g, owl, orange, ink, 0.1);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 0.68 + i * 0.34 + (j % 2) * 0.12, y = 2.62 - j * 0.24; g.strokeStyle = ink; g.lineWidth = 0.045; g.fillStyle = j % 2 ? yellow : cream; g.beginPath(); g.arc(x, y, 0.16, Math.PI, TAU); g.closePath(); g.fill(); g.stroke(); }
  for (const s of [-1, 1]) { dot(g, 1.18 + s * 0.38, 3.12, 0.4, ink); dot(g, 1.18 + s * 0.38, 3.12, 0.34, yellow); eye(1.18 + s * 0.36, 3.12, 0.23); } poly(g, [[1.04, 3.0], [1.32, 3.0], [1.18, 2.68]], ink);
  // Badger in the middle, asleep on its paws, over a snail; a frog at the lower left.
  const badger = [[2.3, 1.7], [2.35, 2.7], [2.9, 3.4], [4.0, 3.55], [5.0, 3.1], [5.45, 2.2], [5.2, 1.5], [3.8, 1.3]]; blob(g, badger, pink, ink, 0.11);
  g.save(); curve(g, badger, true); g.clip(); for (let i = 0; i < 34; i++) { const x = r(3.4, 5.4), y = r(1.6, 3.4); stroke(g, [[x, y], [x + 0.12, y - 0.2]], rose, 0.05); } g.restore();
  blob(g, [[2.15, 1.75], [2.3, 2.45], [2.95, 2.75], [3.6, 2.45], [3.75, 1.8], [3.3, 1.35], [2.6, 1.3]], cream, ink, 0.1);
  for (const s of [-1, 1]) { blob(g, [[2.95 + s * 0.15, 1.55], [2.95 + s * 0.2, 2.2], [2.95 + s * 0.32, 2.65], [2.95 + s * 0.58, 2.4], [2.95 + s * 0.45, 1.8]], ink); stroke(g, [[2.95 + s * 0.28, 2.06], [2.95 + s * 0.38, 1.98], [2.95 + s * 0.48, 2.06]], cream, 0.05); dot(g, 2.95 + s * 0.68, 2.62, 0.2, ink); dot(g, 2.95 + s * 0.68, 2.62, 0.11, rose); } oval(g, 2.95, 1.5, 0.19, 0.13, 0, ink);
  blob(g, [[0.15, 0.25], [0.2, 0.95], [0.6, 1.35], [1.25, 1.35], [1.65, 0.95], [1.75, 0.25]], '#6f9a45', ink, 0.1); for (const x of [0.5, 1.32]) { dot(g, x, 1.38, 0.27, ink); eye(x, 1.38, 0.22); } stroke(g, [[0.4, 0.85], [0.92, 0.66], [1.45, 0.85]], ink, 0.07); for (const [x, y] of [[0.5, 0.45], [1.3, 0.5], [0.95, 0.38]]) dot(g, x, y, 0.08, yellow);
  blob(g, [[2.0, 0.2], [2.2, 0.45], [3.6, 0.42], [4.2, 0.85], [4.55, 0.8], [4.5, 0.3], [4.1, 0.15]], yellow, ink, 0.09); for (const x of [4.3, 4.55]) { stroke(g, [[x, 0.8], [x + 0.08, 1.15]], ink, 0.06); dot(g, x + 0.08, 1.18, 0.07, ink); }
  dot(g, 3.0, 0.82, 0.62, ink); [[0.54, rose], [0.42, ink], [0.36, orange], [0.24, ink], [0.18, yellow]].forEach(([s, c], i) => dot(g, 3.0 + i * 0.02, 0.82 - i * 0.015, s, c));
  // A long-tailed bird across the top right, a hedgehog in the lower right.
  blob(g, [[5.1, 3.2], [5.6, 3.55], [6.1, 3.3], [6.35, 2.75], [6.0, 2.35], [5.5, 2.5]], plum, ink, 0.1); blob(g, [[5.6, 3.0], [6.05, 2.95], [6.2, 2.5], [5.85, 2.55]], rose, ink, 0.07); poly(g, [[5.15, 3.3], [4.8, 3.12], [5.15, 3.05]], yellow); eye(5.5, 3.2, 0.13);
  const spines = Array.from({ length: 27 }, (_, i) => { const a = Math.PI * (1.02 - (i / 26) * 1.02), d = i % 2 ? 0.95 : 1.25; return [5.75 + Math.cos(a) * d * 0.95, 0.35 + Math.sin(a) * d]; }); poly(g, spines, ink); poly(g, spines.map(([x, y]) => [5.75 + (x - 5.75) * 0.88, 0.35 + (y - 0.35) * 0.88]), orange);
  for (let i = 0; i < 26; i++) { const a = r(0.25, 2.9), d = r(0.35, 0.8); stroke(g, [[5.75 + Math.cos(a) * d, 0.4 + Math.sin(a) * d], [5.75 + Math.cos(a) * (d + 0.18), 0.4 + Math.sin(a) * (d + 0.18)]], ink, 0.045); }
  blob(g, [[4.75, 0.2], [4.7, 0.5], [5.1, 0.85], [5.6, 0.8], [5.8, 0.2]], cream, ink, 0.09); dot(g, 4.72, 0.45, 0.09, ink); eye(5.2, 0.58, 0.11);
  for (const [x, y] of [[0.3, 1.75], [2.15, 3.75], [4.75, 1.25], [6.75, 1.2], [4.9, 3.7], [7.9, 0.3]]) {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + x, px = x + Math.cos(a) * 0.17, py = y + Math.sin(a) * 0.17; dot(g, px, py, 0.13, ink); dot(g, px, py, 0.09, i % 2 ? pink : rose); }
    dot(g, x, y, 0.09, yellow);
  }
  for (const [x, y, w, h] of [[6.95, 2.2, 1.15, 1.05], [6.95, 0.75, 1.15, 0.62]]) { // the windows: a white frame, dark glass that shows a little sky, a sill
    box(g, x, y, x + w, y + h, '#e4e4df'); box(g, x + 0.09, y + 0.09, x + w - 0.09, y + h - 0.09, '#30383c');
    poly(g, [[x + 0.09, y + h * 0.55], [x + w - 0.09, y + h * 0.75], [x + w - 0.09, y + h - 0.09], [x + 0.09, y + h - 0.09]], '#56646b');
    box(g, x - 0.05, y - 0.05, x + w + 0.05, y + 0.02, '#9ba0a0');
  }
}

export const PAINTINGS = [
  { name: 'Bruksgatan', house: [-34711, -22398], path: [[-3481, 2231.5], [-3471.1, 2239.8]], shape: [[0.12, 0.9], [12.8, 0.9], [12.8, 8.55], [0.12, 8.55]], size: [12.68, 7.65], sharp: 76, draw: (g, r) => { g.translate(0, -0.85); shoal(g, r); } },
  { name: 'Sunnerviksgatan', house: [-36611, 14485], path: [[-3661.1, -1448.5], [-3669.2, -1439.5]], shape: [[0, 0.35], [12.1, 0.35], [12.1, 9.9], [0, 9.9]], size: [12.1, 9.55], sharp: 76, bare: true, draw: lighthouse },
  // The gable towards the car park, up to the white band; left of it, where the wall stays bare, the real house has an open gallery.
  { name: 'Kålltorp', house: [30285, 10123], path: [[3028.5, -1012.3], [3017.7, -1007.9]], shape: [[2.6, 0.2], [11.6, 0.2], [11.6, 6.55], [2.6, 6.55]], size: [9, 6.35], sharp: 90, draw: cranes },
  // The south end of the workshops in src/features/landmarks/harlanda-prison.js, over and between four glazed doors.
  // `out`: its stone foot stands 8 cm out, and nearer to that the two flicker.
  { name: 'Kåken', path: [[2993.98, -1048.86], [3006.62, -1053.87]], shape: [[0.02, -0.35], [13.58, -0.35], [13.58, 7.15], [0.02, 7.15]], size: [13.56, 7.5], out: 0.13, sharp: 76, draw: (g, r) => { g.translate(0, 0.35); seabed(g, r); } },
  // On the long side towards Kungsportsplatsen, at its west corner: the photo looks up Östra Hamngatan past the wall's left edge, so it is not the end wall.
  { name: 'Östra Hamngatan', house: [1552, -2861], path: [[155.2, 286.1], [222.3, 266.5]], shape: [[0.02, 4.6], [7.72, 4.6], [7.72, 16.25], [0.02, 16.25]], size: [7.7, 11.65], sharp: 76, draw: (g, r) => { g.translate(-0.15, -0.25); g.scale(0.91, 0.91); ship(g, r); } },
  // On the white wall of src/features/landmarks/valhalla-ip.js: its line EAST from the other end, 5 cm clear of its face (half its thickness is 0.12 m). Move them together.
  { name: 'Valhalla', path: [[1440.4, 686], [1441.8, 665.4], [1441.6, 652.8], [1440.7, 641.5], [1437.3, 619.9]], strip: [0.45, 2.7], out: 0.17, size: [66.5, 2.25], sharp: 60, draw: comic },
  // The gable towards Skansberget as far as the balconies of the house next door, from the eaves down to the stone foot.
  { name: 'Skanstorget', house: [-5004, -13294], path: [[-500.4, 1329.4], [-492.87, 1336.17]], shape: [[0, 3.7], [10.13, 3.7], [10.13, 21.1], [0, 21.1]], size: [10.13, 17.4], sharp: 66, draw: (g, r) => { g.scale(1, 17.4 / 18.6); octopus(g, r); } },
  // The end wall towards the lane, under a roof with a single slope that falls to the right.
  { name: 'Bangatan', house: [-18803, -9867], path: [[-1870.2, 984.8], [-1880.3, 986.7]], shape: [[0.2, 0], [9.9, 0], [9.9, 8.4], [0.2, 8.4]], size: [9.7, 8.4], sharp: 80, bare: true, draw: seal },
  // A hut of the school's, the wall towards the street.
  { name: 'Jättesten', house: [-37555, 13912], path: [[-3755.5, -1391.2], [-3752.2, -1398.9]], shape: [[0, 0.05], [8.38, 0.05], [8.38, 3.6], [0, 4.2]], size: [8.38, 4.15], sharp: 100, draw: thicket },
  // On the models of src/features/landmarks/ringon-quay-park.js: move them together.
  { name: 'Ringön, the boat club', path: [[604.4, -1626.6], [546.3, -1590.9]], shape: [[0.05, 0], [68.1, 0], [68.1, 3.75], [0.05, 3.75]], size: [68.05, 3.75], sharp: 40, draw: stream },
  { name: 'Ringön, the green house', path: [[467.9, -1586.5], [486.5, -1598]], shape: [[0.05, 0.05], [21.8, 0.05], [21.8, 2.9], [0.05, 2.9]], size: [21.75, 2.85], sharp: 60, bare: true, draw: yardLife },
];

/** The boat club on Ringön: from end to end one stream of coloured shapes over blue sheet, with sails and suns in it, and a red field at the corner by the park. */
function stream(g, r) {
  const W = 68.1, H = 3.8, hues = ['#e0a33a', '#d8603f', '#3f9c93', '#efe6d2', '#7c4f86', '#2c5f8f', '#e9c25a', '#c94f6d', '#86b35c', '#26384f'];
  g.fillStyle = '#34618c'; g.fillRect(-1, -1, W + 2, H + 2);
  for (let i = 0; i < 40; i++) spray(g, r(0, W), r(0, H), r(1, 2.6), i % 2 ? '120,176,205' : '24,48,92', 0.3);
  const wave = (x, k) => H / 2 + Math.sin(x * 0.19 + k * 1.1) * 0.9 + Math.sin(x * 0.43 + k * 2.3) * 0.45;
  for (let k = 0; k < 9; k++) { const w = r(0.25, 0.6), up = Array.from({ length: 36 }, (_, i) => [i * 2 - 1, wave(i * 2, k * 0.55) + (k - 4) * 0.36]); poly(g, [...up, ...up.map(([x, y]) => [x, y - w - 0.25 * Math.sin(x * 0.7 + k)]).reverse()], hues[k]); }
  for (let i = 0; i < 17; i++) {
    const x = 2 + i * 3.7 + r(-0.7, 0.7), c = hues[(i * 3 + 1) % 10], d = hues[(i * 3 + 4) % 10], ink = '#1d2733';
    if (i % 4 === 0) { const s = r(0.8, 1.15), y = r(1.7, 2.3); for (let q = 5; q > 0; q--) dot(g, x, y, (s * q) / 4, q % 2 ? c : d); }
    else if (i % 4 === 1) { poly(g, [[x, 0.9], [x, 3.6], [x + 1.7, 0.9]], '#efe6d2'); poly(g, [[x - 0.15, 0.9], [x - 0.15, 3.1], [x - 1.2, 0.9]], c); blob(g, [[x - 1.4, 0.75], [x + 1.9, 0.75], [x + 1.3, 0.25], [x - 0.9, 0.25]], d, ink, 0.05); }
    else if (i % 4 === 2) blob(g, [[x - 1.5, 1], [x - 0.6, 2.9], [x + 0.6, 3.2], [x + 1.5, 1.9], [x + 0.5, 1.5], [x + 0.2, 0.5]], c, ink, 0.06);
    else for (let q = 0; q < 6; q++) oval(g, x + Math.cos(q * 1.05) * 0.8, 1.9 + Math.sin(q * 1.05) * 0.8, 0.62, 0.3, q * 1.05, q % 2 ? c : d);
  }
  for (let i = 0; i < 26; i++) stroke(g, [[r(0, W), r(0, H)], [r(0, W), r(0, H)]].map(([x], q, a) => [a[0][0] + q * r(1, 2.4), r(0.3, 3.5)]), hues[i % 10], r(0.04, 0.1));
  poly(g, [[63.4, 0], [W + 1, 0], [W + 1, H], [63.1, H]], '#b8322c'); for (let i = 0; i < 5; i++) spray(g, r(64, 68), r(0, H), 1.4, '122,24,26', 0.3);
  g.globalAlpha = 0.4; for (const x of [12, 30.5, 49]) for (const [a, b, c, d] of [[x, 0, x + 0.04, 3], [x + 3.4, 0, x + 3.44, 3], [x, 3, x + 3.44, 3.04]]) box(g, a, b, c, d, '#10161d'); g.globalAlpha = 1; // the doors, painted over like all the rest
}
/** The green house beside it: a figure on the white plaster between every two windows; windows and door every 21.87 / 8 m. */
function yardLife(g, r) {
  g.clearRect(-1, -1, 25, 5);
  const step = 21.87 / 8, ink = '#24262a', hues = ['#d8603f', '#2f7f86', '#e2b23f', '#7d9a4a', '#a34a6b', '#3f6ea8', '#d98a3a'];
  for (let k = 1; k < 8; k++) {
    const x = k * step, c = hues[k - 1], d = hues[(k + 2) % 7], side = k % 2 ? 1 : -1;
    if (k % 3 === 0) { stroke(g, [[x, 0.1], [x + 0.08 * side, 1], [x, 1.7]], '#4d6b3a', 0.09); for (let q = 0; q < 7; q++) oval(g, x + Math.cos(q * 0.9) * 0.34, 1.95 + Math.sin(q * 0.9) * 0.34, 0.28, 0.14, q * 0.9, c); dot(g, x, 1.95, 0.17, ink); }
    else if (k % 3 === 1) place(g, x, 1.45, side * 1.2, 1.5, () => { fish(g, c, d, ink); });
    else { blob(g, [[x - 0.45, 0.35], [x - 0.5, 1.3], [x, 1.75], [x + 0.5, 1.3], [x + 0.45, 0.35]], c, ink, 0.05); dot(g, x, 2.05, 0.33, '#e9c9a2'); dot(g, x - 0.12, 2.1, 0.045, ink); dot(g, x + 0.12, 2.1, 0.045, ink); stroke(g, [[x - 0.14, 1.94], [x, 1.88], [x + 0.14, 1.94]], ink, 0.035); }
    for (let i = 0; i < 5; i++) dot(g, x + r(-0.6, 0.6), r(0.2, 2.6), r(0.03, 0.08), d);
  }
}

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
