// How the signs of shops look: colours, typeface and picture. Each kind of shop has a few looks, and every name keeps to one of them.
/**
 * Looks per kind: 'ground letters typeface picture'. Pictures are in ICONS below, typefaces in FACES. A name that says what is sold (CLUES) gets a look
 * with that picture, the others go through the list in turn. Pale grounds stay well below white, which burns out in the sun.
 */
const LOOKS = {
  bageri: ['#704b2e #ffe9c4 berkshire pretzel', '#d2c9b4 #6b2f22 playfair bun', '#2c3f4c #f1dcb0 lobster sheaf'],
  kafe: ['#24473e #fff3d9 lobster cup', '#cdc4b2 #2e2a26 josefin bean', '#a5502f #fff0da rokkitt cup', '#26282b #f3ead8 oswald bun', '#7d9aa0 #16252b playfair cup'],
  restaurang: ['#562529 #f7e3b5 playfair cutlery', '#1f3444 #e8e2d0 josefin fish', '#ccc5b6 #1f2a2a montserrat cutlery', '#22241f #d9b469 limelight pot', '#3f4f33 #f3ead0 rokkitt pot', '#b9862f #231a10 oswald cutlery'],
  snabbmat: ['#923f32 #fff6df lobster pizza', '#d9a62e #2a1a12 oswald sausage', '#23262a #f4c542 rokkitt burger', '#2f6a4a #fdf4dc josefin wrap', '#d4cebe #a32c22 abril pizza'],
  bar: ['#1f2a24 #e8b84a berkshire glass', '#17181b #e9e4d8 limelight wine', '#5a1f24 #f0d9a8 playfair glass', '#c7beab #1c2d3d rokkitt glass', '#223a52 #f0cf7c lobster wine'],
  mode: ['#22242b #ffffff montserrat shirt', '#d3d0c9 #1c1c1e playfair hanger', '#7c6a62 #fbf4ea josefin button', '#c9b5a8 #2b2220 abril hanger', '#1d3a3a #e9e2cf cinzel shirt'],
  skor: ['#5b3a29 #f6e7cc playfair shoe', '#cfc6b6 #3a2a22 josefin bag', '#23303a #ecdcb8 abril shoe', '#3f4636 #f0e6cf rokkitt hat'],
  frisor: ['#cac4b7 #7c2f45 berkshire scissors', '#1e1f22 #f1efe9 oswald pole', '#c4a3a0 #2a1c20 josefin comb', '#2c4a4c #f0e6d2 playfair scissors'],
  halsa: ['#c1c9ba #33543c josefin leaf', '#5d7463 #f6f3e6 berkshire leaf'],
  livs: ['#326838 #fff8dc rokkitt apple', '#e9b93b #23381f oswald apple', '#d4d0c2 #2f5a33 abril leaf'],
  blommor: ['#cfbdbd #8a2f55 berkshire flower', '#3d5140 #f4e7d6 playfair flower', '#d6d2c9 #4b6a45 lobster flower'],
  bok: ['#28364e #f3dfae playfair book', '#6d2b28 #f4e6c8 cinzel book', '#d0caba #27302f abril book'],
  cykel: ['#a88a42 #1d1d1f oswald bike', '#1f4e6b #f5f1e4 montserrat bike'],
  jarn: ['#71332b #fff0d8 rokkitt hammer', '#264a63 #f6e9c8 oswald hammer', '#cac3b1 #7a2a20 abril hammer'],
  inredning: ['#3f4a44 #f1e6cf josefin lamp', '#cbc3b4 #5a3424 playfair chair', '#8a4a34 #fbeed6 rokkitt rug'],
  elektronik: ['#284169 #ffffff montserrat bolt', '#f0c52e #1b1d20 oswald bolt'],
  apotek: ['#c0cbc2 #1f6b46 montserrat cross', '#1f5c48 #f3f6ee josefin cross'],
  optiker: ['#23424c #ffffff josefin glasses', '#d2d0ca #1e2a33 montserrat glasses'],
  bank: ['#30343c #e6cf96 cinzel coin', '#cac7be #23364a montserrat coin'],
  galleri: ['#ccc9c0 #26262a montserrat palette', '#2a2a2c #ece8dd cinzel palette'],
  second: ['#995b3a #fff1cf lobster shirt', '#4d6b6a #f7ecd2 rokkitt hanger', '#e8d59f #7a3322 limelight button'],
  leksaker: ['#994541 #fff4c2 rokkitt ball', '#2d6a86 #ffe08a lobster ball'],
  hotell: ['#2b2440 #f0d58c cinzel bed', '#d2ccbe #54262a limelight bed'],
  gym: ['#17191d #c8e650 oswald dumbbell', '#c23b2a #ffffff montserrat dumbbell'],
  djur: ['#3d6d76 #fff3d9 rokkitt paw', '#d0c4ae #54391f lobster paw'],
  kontor: ['#3b4148 #f2f2ee montserrat key', '#cdcbc5 #2d3a44 playfair key'],
  klinik: ['#bac9ce #1d4f66 montserrat tooth', '#d6d7d4 #2b6f6a josefin cross'],
  resa: ['#295e73 #fff6d6 josefin compass', '#e8a33a #1f2d36 oswald compass'],
  tvatt: ['#b9c6cc #274b66 josefin shirt', '#2f5f7c #f5f7f4 lobster button'],
  musik: ['#33222b #f2c46d limelight note', '#cbc2b0 #4a1f24 abril note'],
  tryck: ['#c5c5c5 #c0282d montserrat book', '#2a2d31 #f2d34a oswald book'],
};
const CLUES = [[/^Pizz/, 'pizza'], [/^Korv/, 'sausage'], [/^Burg/, 'burger'], [/^Falaf/, 'wrap'], [/^Vin/, 'wine'], [/^(Pub|Öl|Humle)/, 'glass'], [/Kummel|Räkan|Lax|Sill|mussla/, 'fish'],
  [/kök|Curry|Nudel|gryt|kastrull|Köttbull|soppa/i, 'pot'], [/^Barb/, 'pole'], [/^Tandv|^Tandl/, 'tooth'], [/^(Mottag|Klinik)/, 'cross'], [/Snöret|Knapp|Nål|Tråd/, 'button'],
  [/^(Lamp|Belys)/, 'lamp'], [/^Matt/, 'rug'], [/^Möb/, 'chair'], [/^Sko/, 'shoe'], [/^Väsk/, 'bag'], [/^Hatt/, 'hat']];

// Typefaces: size on a sign 57 px high, capitals, space between letters. All SIL Open Font License, see pipeline/sign_fonts.py and credits/t15.html.
const FACES = {
  lobster: { size: 39 }, berkshire: { size: 38 }, playfair: { size: 38 }, abril: { size: 38 }, limelight: { size: 36 }, rokkitt: { size: 42 },
  oswald: { size: 35, caps: true, space: 2 }, josefin: { size: 38, caps: true, space: 3 }, cinzel: { size: 34, space: 1 }, montserrat: { size: 33 },
};
/** A canvas font: one of FACES, `px` high. */
export const typeface = (face, px) => `${px}px "Shop Sign ${face}", Georgia, "DejaVu Serif", serif`;

/** Resolves once the typefaces are there, or could not be fetched: then the signs are written in what the computer has. */
export async function signFaces() {
  // Fetched by hand: `fetch` gives up a download that has gone silent (core/loading.js), a FontFace with an address would wait for ever.
  const got = await Promise.allSettled(Object.keys(FACES).map(async (face) => {
    const r = await fetch(`${import.meta.env.BASE_URL}fonts/signs/${face}.woff2`);
    if (!r.ok) throw new Error(`${face}: ${r.status}`);
    document.fonts.add(await new FontFace(`Shop Sign ${face}`, await r.arrayBuffer()).load());
  }));
  const lost = got.filter((g) => g.status === 'rejected');
  if (lost.length) console.warn(`shops: ${lost.length} of ${got.length} typefaces for signs could not be loaded`, lost[0].reason);
}

/** The look of each name of a kind of shop: [{ bg, fg, face, icon, k }], k: which of the kind's looks. */
export function looksFor(type, names) {
  const looks = LOOKS[type].map((l, k) => { const [bg, fg, face, icon] = l.split(' '); return { bg, fg, face, icon, k }; }), turn = {};
  return names.map((name) => {
    const clue = CLUES.find(([word, icon]) => word.test(name) && looks.some((l) => l.icon === icon))?.[1];
    const fit = clue ? looks.filter((l) => l.icon === clue) : looks, n = (turn[clue ?? ''] = (turn[clue ?? ''] ?? -1) + 1);
    return fit[n % fit.length];
  });
}

export const EDGE = 20; // px of the board to each side of a name

/** Sets the typeface of a sign, smaller where the name would be too long for `most` px, and says how wide the name is with its edges. */
function setName(c, most, name, face) {
  const { size, caps, space = 0 } = FACES[face], text = caps ? name.toUpperCase() : name;
  const set = (k) => { c.font = typeface(face, size * k); if ('letterSpacing' in c) c.letterSpacing = `${space * k}px`; }; // not in every browser
  set(1);
  const wide = c.measureText(text).width, k = Math.min(1, (most - 2 * EDGE) / wide);
  if (k < 1) set(k);
  return { text, space: space * k, full: k === 1, wide: Math.min(most, Math.ceil(wide * k) + 2 * EDGE) };
}
/**
 * Where a name on a board `h` px high stands: { foot, parts }, the height of its foot, and the first word and the rest, or all of it if it is one word or had to be made smaller.
 * A part reaches `from` one px `to` another on a board as wide as the name with its edges, and its letters go `up` and `down` from the foot.
 */
export function measureName(c, most, h, name, { face }) {
  const { text, wide, space, full } = setName(c, most, name, face), first = text.indexOf(' ');
  const of = (from, to, s) => { const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = c.measureText(s); return { from, to, up, down }; };
  const all = of(EDGE / 2, wide - EDGE / 2, text); // the rest of the edge is board
  // The capitals in the middle, by what they really cover: their boxes differ from one typeface to the next. Higher if a long tail needs the room.
  const foot = Math.round(Math.min(h / 2 + c.measureText('H').actualBoundingBoxAscent / 2, h - 6 - all.down));
  const gap = Math.round(EDGE + space / 2 + (c.measureText(text.slice(0, first)).width + c.measureText(text.slice(0, first + 1)).width) / 2); // the middle of it
  const parts = full && first > 0 ? [of(all.from, gap, text.slice(0, first)), of(gap, all.to, text.slice(first))] : [all];
  if ('letterSpacing' in c) c.letterSpacing = '0px';
  return { foot, parts };
}

/** The piece of a name sign that begins `from` px from its left end, `w` by `h` px, on a board that may be `most` px wide. */
export function drawName(c, w, h, name, { bg, fg, face }, most, from, foot) {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = fg; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const { text, space } = setName(c, most, name, face);
  c.fillText(text, EDGE + space / 2 - from, foot);
  if ('letterSpacing' in c) c.letterSpacing = '0px';
}

const TAU = Math.PI * 2;
const circle = (c, x, y, r, fill = true) => { c.beginPath(); c.arc(x, y, r, 0, TAU); fill ? c.fill() : c.stroke(); };
const line = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const poly = (c, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const oval = (c, x, y, a, b, turn = 0, fill = true) => { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, TAU); fill ? c.fill() : c.stroke(); };

// Hanging-sign symbols, drawn around (0,0) within about +-42 px.
export const ICONS = {
  pretzel(c) { circle(c, -16, -6, 18, false); circle(c, 16, -6, 18, false); line(c, -22, 32, 0, 6, 22, 32); },
  cup(c) { c.fillRect(-28, -8, 44, 34); c.beginPath(); c.arc(18, 8, 12, -1.4, 1.4); c.stroke(); line(c, -34, 36, 26, 36); line(c, -16, -20, -12, -34); line(c, 4, -20, 8, -34); },
  cutlery(c) { line(c, -18, -36, -18, 38); line(c, -30, -36, -30, -14, -6, -14, -6, -36); line(c, 18, 38, 18, -36, 32, -18, 32, 4, 18, 4); },
  pizza(c, t) { poly(c, -34, -26, 34, -26, 0, 40); c.fillStyle = t.bg; circle(c, -10, -10, 6); circle(c, 12, -12, 6); circle(c, 0, 10, 6); },
  glass(c) { c.fillRect(-24, -20, 36, 54); c.beginPath(); c.arc(14, 8, 16, -1.5, 1.5); c.stroke(); for (const x of [-20, -6, 8]) circle(c, x, -22, 11); },
  shirt(c) { poly(c, -14, -32, 14, -32, 42, -12, 30, 6, 20, -2, 20, 36, -20, 36, -20, -2, -30, 6, -42, -12); },
  scissors(c) { circle(c, -18, 26, 11, false); circle(c, 18, 26, 11, false); line(c, -12, 16, 16, -36); line(c, 12, 16, -16, -36); },
  leaf(c) { c.beginPath(); c.moveTo(-28, 28); c.quadraticCurveTo(-32, -30, 32, -34); c.quadraticCurveTo(32, 28, -28, 28); c.fill(); line(c, -38, 38, -26, 26); },
  apple(c, t) { c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(-18, -24, -38, -10, -33, 12); c.bezierCurveTo(-29, 32, -14, 42, 0, 34); c.bezierCurveTo(14, 42, 29, 32, 33, 12); c.bezierCurveTo(38, -10, 18, -24, 0, -12); c.fill(); c.lineWidth = 5; line(c, 0, -12, -3, -34); oval(c, 13, -30, 12, 6, -0.5); c.strokeStyle = t.bg; c.lineWidth = 4; c.beginPath(); c.arc(-8, 8, 16, 2.6, 4); c.stroke(); },
  flower(c, t) { for (let i = 0; i < 6; i++) circle(c, Math.cos(i * TAU / 6) * 22, Math.sin(i * TAU / 6) * 22, 14); c.fillStyle = '#e2b13c'; circle(c, 0, 0, 13); },
  book(c) { line(c, 0, -22, 0, 30); line(c, 0, -22, -36, -30, -36, 22, 0, 30, 36, 22, 36, -30, 0, -22); },
  bike(c) { c.lineWidth = 5; circle(c, -24, 14, 17, false); circle(c, 24, 14, 17, false); line(c, -24, 14, -10, -14, 16, -14, 0, 14, -24, 14); line(c, 0, 14, -13, -22, -20, -22); line(c, 24, 14, 13, -24, 22, -26); },
  lamp(c) { line(c, 0, -46, 0, -22); c.beginPath(); c.moveTo(-14, -22); c.lineTo(14, -22); c.lineTo(36, 14); c.lineTo(-36, 14); c.fill(); c.beginPath(); c.arc(0, 18, 12, 0, Math.PI); c.fill(); },
  chair(c) { c.fillRect(-22, 0, 46, 11); line(c, -20, -42, -20, 40); line(c, 21, 8, 21, 40); line(c, -20, -38, 6, -38, 6, 0); line(c, -20, -19, 6, -19); },
  rug(c) { c.strokeRect(-24, -32, 48, 64); c.beginPath(); c.moveTo(0, -20); c.lineTo(14, 0); c.lineTo(0, 20); c.lineTo(-14, 0); c.fill(); c.lineWidth = 4; for (let x = -20; x <= 20; x += 10) for (const e of [-1, 1]) line(c, x, e * 34, x, e * 44); },
  shoe(c) { c.beginPath(); c.moveTo(-36, -22); c.quadraticCurveTo(-24, -14, -12, -20); c.quadraticCurveTo(0, 4, 24, 6); c.quadraticCurveTo(42, 8, 40, 20); c.lineTo(-38, 20); c.quadraticCurveTo(-32, 0, -36, -22); c.fill(); c.fillRect(-38, 23, 22, 11); c.fillRect(-8, 23, 48, 5); },
  bag(c, t) { poly(c, -26, -8, 26, -8, 34, 34, -34, 34); c.beginPath(); c.arc(0, -10, 17, Math.PI, 0); c.stroke(); c.fillStyle = t.bg; c.fillRect(-29, 6, 58, 4); circle(c, 0, 10, 6); },
  hat(c, t) { oval(c, 0, 18, 42, 11); c.beginPath(); c.moveTo(-23, 16); c.quadraticCurveTo(-24, -28, -8, -24); c.quadraticCurveTo(0, -18, 8, -24); c.quadraticCurveTo(24, -28, 23, 16); c.fill(); c.fillStyle = t.bg; c.fillRect(-24, 2, 48, 7); },
  hammer(c) { c.save(); c.rotate(0.6); c.fillRect(-6, -20, 12, 60); c.fillRect(-26, -36, 52, 20); c.restore(); },
  bolt(c) { poly(c, 8, -40, -24, 8, -2, 8, -8, 40, 24, -8, 2, -8); },
  cross(c) { c.fillRect(-12, -36, 24, 72); c.fillRect(-36, -12, 72, 24); },
  glasses(c) { circle(c, -21, 4, 16, false); circle(c, 21, 4, 16, false); line(c, -5, 2, 5, 2); },
  coin(c, t) { circle(c, 0, 0, 34); c.fillStyle = t.bg; c.font = '700 44px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('kr', 0, 2); },
  palette(c, t) { c.beginPath(); c.ellipse(0, 0, 38, 30, 0, 0, TAU); c.fill(); ['#c33', '#36a', '#da2', '#383'].forEach((k, i) => { c.fillStyle = k; circle(c, -22 + i * 14, i % 3 ? -14 : -4, 6); }); c.fillStyle = t.bg; circle(c, 12, 12, 8); },
  ball(c, t) { circle(c, 0, 0, 34); c.strokeStyle = t.bg; line(c, -34, 0, 34, 0); c.beginPath(); c.ellipse(0, 0, 14, 34, 0, 0, TAU); c.stroke(); },
  bed(c) { line(c, -38, -22, -38, 28); line(c, -38, 14, 38, 14, 38, 28); c.fillRect(-14, -8, 50, 18); circle(c, -25, 0, 8); },
  dumbbell(c) { line(c, -20, 0, 20, 0); c.fillRect(-32, -24, 12, 48); c.fillRect(20, -24, 12, 48); c.fillRect(-42, -13, 8, 26); c.fillRect(34, -13, 8, 26); },
  paw(c) { circle(c, 0, 16, 19); for (const [x, y] of [[-28, -4], [-11, -22], [11, -22], [28, -4]]) circle(c, x, y, 9); },
  key(c) { circle(c, -20, 0, 15, false); line(c, -4, 0, 38, 0, 38, 14); line(c, 24, 0, 24, 12); },
  tooth(c) { c.beginPath(); c.moveTo(-28, -26); c.quadraticCurveTo(0, -14, 28, -26); c.quadraticCurveTo(38, 0, 18, 38); c.quadraticCurveTo(8, 38, 0, 8); c.quadraticCurveTo(-8, 38, -18, 38); c.quadraticCurveTo(-38, 0, -28, -26); c.fill(); },
  compass(c) { circle(c, 0, 0, 36, false); poly(c, 14, -22, 8, 6, -14, 22, -8, -6); },
  note(c) { circle(c, -18, 26, 11); circle(c, 20, 20, 11); line(c, -8, 26, -8, -28, 30, -34, 30, 20); },
  bun(c) { c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.27, r = 5 + i * 0.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); },
  sheaf(c) { line(c, 0, 38, 0, -14); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) oval(c, s * 11, 10 - i * 13, 6, 11, s * 0.6); oval(c, 0, -30, 6, 11); },
  bean(c, t) { oval(c, 0, 0, 24, 35, 0.5); c.strokeStyle = t.bg; c.beginPath(); c.moveTo(16, -30); c.bezierCurveTo(-16, -10, 18, 8, -16, 30); c.stroke(); },
  fish(c, t) { oval(c, -6, 0, 30, 16); poly(c, 18, 0, 40, -18, 40, 18); c.fillStyle = t.bg; circle(c, -22, -4, 4); },
  pot(c) { c.fillRect(-26, -6, 52, 36); line(c, -38, 0, -28, 0); line(c, 28, 0, 38, 0); line(c, -30, -15, 30, -15); circle(c, 0, -24, 5); },
  wine(c) { c.beginPath(); c.moveTo(-20, -36); c.quadraticCurveTo(-24, 6, 0, 6); c.quadraticCurveTo(24, 6, 20, -36); c.closePath(); c.fill(); line(c, 0, 6, 0, 34); line(c, -16, 36, 16, 36); },
  sausage(c, t) { c.lineWidth = 30; line(c, -22, 14, 22, -14); c.strokeStyle = t.bg; c.lineWidth = 5; line(c, -24, 10, -12, 14, -8, 0, 4, 6, 8, -8, 20, -2, 24, -14); },
  burger(c) { c.beginPath(); c.arc(0, -4, 32, Math.PI, 0); c.fill(); line(c, -32, 6, 32, 6); c.fillRect(-32, 16, 64, 14); },
  wrap(c, t) { poly(c, -24, -18, 24, -18, 6, 38, -6, 38); for (const x of [-15, 0, 15]) circle(c, x, -22, 10); c.strokeStyle = t.bg; c.lineWidth = 4; line(c, -20, 2, 14, 12); },
  hanger(c) { line(c, 0, -10, -38, 18, 38, 18, 0, -10, 0, -18); c.beginPath(); c.arc(0, -27, 9, Math.PI, Math.PI / 2); c.stroke(); },
  button(c, t) { circle(c, 0, 0, 34); c.strokeStyle = c.fillStyle = t.bg; c.lineWidth = 3; circle(c, 0, 0, 26, false); for (const [x, y] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) circle(c, x, y, 4.5); },
  comb(c) { c.fillRect(-36, -18, 72, 14); c.lineWidth = 4; for (let x = -34; x <= 34; x += 8.5) line(c, x, -6, x, 20); },
  pole(c, t) { c.fillRect(-13, -26, 26, 52); c.fillRect(-18, -38, 36, 8); c.fillRect(-18, 30, 36, 8); c.strokeStyle = t.bg; c.lineWidth = 6; for (const y of [-14, 2, 18]) line(c, -13, y + 5, 13, y - 7); },
};
