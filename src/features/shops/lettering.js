// What is stuck on the glass: opening hours and small stickers on the door, words in vinyl and bands of frosted film on
// the windows, menus and notices behind them. All on one see-through sheet, drawn only close by.
import { uploadCanvas } from '../../core/upload-canvas.js';

export const LETTERS = 240; // metres to the middle of a tile, whose corners are 141 m from it: a shop keeps its lettering to 100 m at least

// What a shop writes on its windows. No names, and nothing that is only true on one day of the year.
const WORDS = {
  bageri: 'Surdegsbröd|Bullar|Tårtor|Kaffe', kafe: 'Kaffe|Te|Smörgåsar|Hembakat', restaurang: 'Lunch|Middag|Husmanskost|Vin & öl', snabbmat: 'Pizza|Sallad|Hämtmat|Kebab',
  bar: 'Öl|Vin|Bubbel|Smårätter', mode: 'Dam|Herr|Skor|Väskor', frisor: 'Klippning|Färg|Skägg|Drop-in', halsa: 'Massage|Fotvård|Yoga|Tidsbokning',
  livs: 'Frukt & grönt|Mjölk|Tobak|Spel', blommor: 'Buketter|Krukväxter|Bröllop|Begravning', bok: 'Böcker|Kartor|Papper|Pennor', cykel: 'Verkstad|Reservdelar|Begagnat|Service',
  jarn: 'Verktyg|Färg|Beslag|Nyckelservice', elektronik: 'Reparation|Tillbehör|Skärmbyte|Datorer', apotek: 'Recept|Egenvård|Hudvård|Rådgivning', optiker: 'Synprov|Linser|Glasögon|Solglasögon',
  bank: 'Rådgivning|Bolån|Sparande|Företag', galleri: 'Måleri|Grafik|Skulptur|Inramning', second: 'Kläder|Porslin|Böcker|Kuriosa', leksaker: 'Leksaker|Spel|Pussel|Hobby',
  hotell: 'Reception|Frukost|Bar|Konferens', gym: 'Styrketräning|Kondition|Gruppass|Bastu', djur: 'Foder|Koppel|Akvarier|Trimning', kontor: 'Reception|Rådgivning|Konsulter|Möten',
  klinik: 'Mottagning|Tidsbokning|Akuttider|Väntrum', resa: 'Flyg|Tåg|Hotell|Kryssningar', tvatt: 'Kemtvätt|Skjortor|Lagning|Mattor', musik: 'Gitarrer|Noter|Strängar|Reparation', tryck: 'Kopior|Affischer|Visitkort|Inbindning',
};
const HOUR_SIGNS = [ // two for each group 0 to 3 of HOURS in shops.js: change them together. Group 4 never closes and has none
  [['Mån–fre', '7–21'], ['Lördag', '9–21'], ['Söndag', '11–21']], [['Vardagar', '7–21'], ['Lör–sön', '10–21']],
  [['Mån–fre', '6–22.30'], ['Lör–sön', '8–22.30']], [['Alla dagar', '6–22.30']],
  [['Mån–tors', '10–23.30'], ['Fre–lör', '10–24'], ['Söndag', '12–22']], [['Lunch', '11–14'], ['Middag', '17–23']],
  [['Sön–tors', '10–02'], ['Fre–lör', '10–03']], [['Alla dagar', '10–02']],
];
const NOTES = [['Katt', 'bortsprungen'], ['Loppis', 'på lördag'], ['Extrapersonal', 'sökes'], ['Kvällskurs', 'i keramik'], ['Konsert', 'i parken']];
const MENUS = 2, W = 1024, WORD_H = 48, HOURS_H = 160, PAPER_W = 128, PAPER_H = 176, SMALL = 64;
const FROSTED = new Set(['kontor', 'klinik', 'halsa', 'bank', 'gym', 'tryck']), EATING = new Set(['restaurang', 'bar', 'kafe', 'snabbmat']), GILT = new Set(['bar', 'restaurang', 'bok', 'hotell', 'galleri', 'musik']);
const BY_DAY = new Set(['kontor', 'klinik', 'bank', 'tryck', 'apotek']); // nobody would believe hours until nine at night there, though the game keeps them open
const FONTS = ['italic 700 34px Georgia, "Liberation Serif", serif', '600 32px "Gill Sans", "Liberation Sans", Arial, sans-serif', '700 33px Georgia, "DejaVu Serif", serif'];

/** The sheet, in steps: { texture, words: {type: [[uv, width / height]]}, hours, menus, notes, small, film }, a uv being [left, foot, right, top]. `sharp`: twice as fine. */
export function* letterSheet(THREE, renderer, sharp) {
  const types = Object.entries(WORDS), rows = types.length * WORD_H, H = rows + 2 * HOURS_H + PAPER_H;
  const canvas = document.createElement('canvas'), K = sharp ? 2 : 1, g = canvas.getContext('2d');
  canvas.width = W * K; canvas.height = H * K; g.scale(K, K);
  g.fillStyle = 'rgba(255,255,255,0.004)'; g.fillRect(0, 0, W, H); // white even where nothing is, or the letters get dark edges
  g.textBaseline = 'middle';
  const cell = (x, y, w, h, draw) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(w, h); g.restore();
    return [(x + 2) / W, 1 - (y + h - 2) / H, (x + w - 2) / W, 1 - (y + 2) / H];
  };
  const words = {};
  for (const [r, [type, list]] of types.entries()) {
    g.font = FONTS[r % FONTS.length]; g.textAlign = 'left'; g.fillStyle = '#fff';
    words[type] = list.split('|').map((word, i) => {
      const w = Math.min(W / 4, Math.ceil(g.measureText(word).width) + 12);
      return [cell(i * W / 4, r * WORD_H, w, WORD_H, () => g.fillText(word, 6, WORD_H / 2 + 1, W / 4 - 12)), (w - 4) / (WORD_H - 4)];
    });
    if (r % 8 === 7) yield;
  }
  const hours = HOUR_SIGNS.map((lines, i) => cell(i % 4 * W / 4, rows + (i >> 2) * HOURS_H, W / 4, HOURS_H, (w) => {
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'italic 700 34px Georgia, "Liberation Serif", serif';
    g.fillText(lines[0][0] === 'Lunch' ? 'Köket öppet' : 'Öppettider', w / 2, 26, w - 20);
    g.font = '600 25px "Gill Sans", "Liberation Sans", Arial, sans-serif';
    lines.forEach(([day, time], k) => { g.textAlign = 'left'; g.fillText(day, 26, 68 + k * 32); g.textAlign = 'right'; g.fillText(time, w - 26, 68 + k * 32); });
  }));
  const paper = (k, draw) => cell(k * PAPER_W, rows + 2 * HOURS_H, PAPER_W, PAPER_H, (w, h) => { g.textAlign = 'center'; draw(w, h); });
  const menus = Array.from({ length: MENUS }, (_, k) => paper(k, (w, h) => {
    g.fillStyle = '#2a2521'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe8d6'; g.fillRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#3a2a22'; g.font = 'italic 700 22px Georgia, "Liberation Serif", serif'; g.fillText(k ? 'Dagens' : 'Meny', w / 2, 26);
    for (let y = 46; y < h - 18; y += 11) {
      if ((y - 46) % 44 === 0) { g.fillRect(w / 2 - 20, y, 40, 3); continue; } // the name of a course
      const long = 44 + (y * 37 + k * 23) % 27;
      g.fillStyle = 'rgba(58,42,34,.6)'; g.fillRect(17, y, long, 2.5); g.fillRect(w - 28, y, 11, 2.5); g.fillStyle = '#3a2a22';
    }
  }));
  const notes = NOTES.map(([a, b], k) => paper(MENUS + k, (w, h) => {
    const [ground, ink] = [['#f1efe8', '#22262b'], ['#e9c64a', '#3b2415'], ['#f1efe8', '#7d2320'], ['#c9d8d4', '#23424c'], ['#2b3350', '#f0c98a']][k];
    g.fillStyle = ground; g.fillRect(3, 3, w - 6, h - 6); g.fillStyle = ink;
    g.font = '700 21px "Trebuchet MS", "DejaVu Sans", sans-serif'; g.fillText(a, w / 2, 26, w - 18);
    g.font = '600 15px "Trebuchet MS", "DejaVu Sans", sans-serif'; g.fillText(b, w / 2, 48, w - 18);
    if (k === 0) { // the cat
      g.fillStyle = '#b9b2a6'; g.fillRect(24, 62, 80, 62); g.fillStyle = '#4a4038';
      g.beginPath(); g.ellipse(64, 108, 22, 15, 0, 0, 7); g.fill(); g.beginPath(); g.arc(64, 86, 13, 0, 7); g.fill();
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 13, 84); g.lineTo(64 + s * 11, 68); g.lineTo(64 + s * 3, 75); g.fill(); }
    } else if (k > 2) { for (let i = 0; i < 4; i++) { g.globalAlpha = 0.35 + 0.15 * i; g.beginPath(); g.arc(40 + i * 17, 96 - (i % 2) * 14, 20 - i * 2, 0, 7); g.fill(); } g.globalAlpha = 1; }
    g.globalAlpha = 0.6; for (let y = k === 0 || k > 2 ? 134 : 68; y < h - 16; y += 11) g.fillRect(18, y, w - 40 - (y * 29) % 31, 2.5); g.globalAlpha = 1;
  }));
  // Small stickers, in the corner that is left: pull, push, no smoking, a camera, a dog that waits outside; the sixth place is for the film.
  const at = (k, draw) => cell((MENUS + NOTES.length) * PAPER_W + k % 2 * SMALL, rows + 2 * HOURS_H + (k >> 1) * 56, SMALL, 56, draw);
  const badge = (ground) => { g.fillStyle = ground; g.beginPath(); g.arc(32, 28, 25, 0, 7); g.fill(); g.fillStyle = g.strokeStyle = '#fff'; };
  const word = (text) => () => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 21px "Gill Sans", "Liberation Sans", Arial, sans-serif'; g.fillText(text, 32, 29, 58); };
  const small = [word('Drag'), word('Tryck'),
    () => { badge('#fff'); g.fillStyle = '#26282a'; g.fillRect(14, 26, 32, 6); g.strokeStyle = '#b3272a'; g.lineWidth = 5; g.beginPath(); g.arc(32, 28, 21, 0, 7); g.moveTo(17, 13); g.lineTo(47, 43); g.stroke(); },
    () => { badge('#d9b93c'); g.fillStyle = '#26282a'; g.fillRect(15, 20, 25, 15); g.beginPath(); g.moveTo(40, 27); g.lineTo(49, 20); g.lineTo(49, 35); g.fill(); },
    () => { badge('#2c4f7c'); g.fillRect(20, 26, 20, 9); g.fillRect(20, 32, 4, 11); g.fillRect(36, 32, 4, 11); g.fillRect(38, 17, 9, 10); g.fillRect(16, 21, 5, 7); }].map((draw, k) => at(k, draw));
  // The film: solid in the middle, cut into thinner and thinner lines towards both edges. It is as wide as you like, so only its height counts.
  const film = at(5, (w) => { g.fillStyle = '#fff'; g.fillRect(0, 11, w, 34); for (const [y, tall] of [[7, 2.6], [4, 1.8], [2, 0.9]]) { g.fillRect(0, y, w, tall); g.fillRect(0, 56 - y - tall, w, tall); } });
  const across = (film[0] + film[2]) / 2;
  yield;
  const texture = yield* uploadCanvas(THREE, renderer, canvas, { colorSpace: THREE.SRGBColorSpace, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
  return { texture, words, hours, menus, notes, small, film: [across, film[1], across, film[3]] };
}

const FILM = 1; // `kind` of the frosted film, which lets some of the room through

/** Lit like the wall, plus the glow of each quad. The uniforms and the vertex code come from shops.js: with them the film goes dark when the room behind it does. */
export function letterMaterial(THREE, { shuts, glow, pars, lit, litMain }) {
  const m = new THREE.MeshLambertMaterial({ name: 'shops-lettering', vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.shopShuts = shuts; sh.uniforms.shopGlow = glow;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float kind;\nvarying float vFilm;\n${pars}\n${lit}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat shopShut = shutNow(away.w * 127.0);\n${litMain}\nvFilm = kind;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float shopGlow;\nvarying float vGlow;\nvarying float vFilm;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= 1.0 - 0.2 * vFilm;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * shopGlow;');
  };
  return m;
}

/**
 * Everything on the glass of the shop `s`, into the builder `t`, from the `sheet` of letterSheet. In metres, up from the pavement. `h`: its dice, `group`:
 * of opening hours, `out`: how far the lettering stands out from the wall, `y0` and `y1`: foot and top of the window glass, `rise`: how high the door begins,
 * `door`: { c: middle, half: half the width of its glass, handle: on which side, -1 or 1 }, `panes`: [from, to] between the bars of the window,
 * `windows`: the same, or from frame to frame where a thin bar stands before the glass: the film runs on behind that,
 * `glow`: of the room, for the film. `small`: windows in the wall of an old house.
 */
export function letterGlass(t, sheet, s, { h, group, out, y0, y1, rise = 0, door, panes, windows = panes, glow, small = false }) {
  const pick = (list, k) => list[Math.floor(h(k) * list.length) % list.length];
  const pale = GILT.has(s.type) && h('gi') < 0.6 ? '#d9b766' : '#f2f0ea';
  const put = (u, y, w, tall, uv, color = '#ffffff', shine = 0.1) => t.quad([[u - w / 2, y, out], [u + w / 2, y, out], [u + w / 2, y + tall, out], [u - w / 2, y + tall, out]], color, uv, shine);
  t.k = 0;

  // The door: opening hours under the card, push or pull over the handle, and up to three round stickers high up on the other side.
  if (group < 4 && !BY_DAY.has(s.type) && h('lh') < 0.85) { const w = Math.min(0.62, door.half * 1.9); put(door.c, rise + 1.46 - w * 0.62, w, w * 0.62, sheet.hours[group * 2 + (h('lv') < 0.5 ? 0 : 1)], pale); }
  if (h('lp') < 0.5 && door.half > 0.3) put(door.c + door.handle * (door.half - 0.1), rise + 1.62, 0.14, 0.12, sheet.small[h('lq') < 0.5 ? 0 : 1], pale);
  const stickers = [2, 3, 4].filter((k) => h('ls' + k) < (k === 4 && EATING.has(s.type) ? 0.5 : 0.3));
  stickers.forEach((k, i) => put(door.c - door.handle * (door.half - 0.1 - 0.13 * i), rise + 1.82, 0.11, 0.096, sheet.small[k]));

  const wide = panes.filter(([a, b]) => b - a > 0.45);
  if (!wide.length) return;
  // Offices, surgeries, banks and the like: a band of frosted film at the height of the eye of someone sitting, with the words on it.
  const film = FROSTED.has(s.type) && h('lf') < 0.7, words = sheet.words[s.type], band = [Math.max(y0 + 0.1, rise + 0.85), rise + 1.5];
  if (film) { t.k = FILM; for (const [a, b] of windows) put((a + b) / 2, band[0], b - a, band[1] - band[0], sheet.film, '#c4cccc', glow); t.k = 0; }
  // Paper behind the glass, next to the door: a menu or a notice.
  const middle = ([a, b]) => (a + b) / 2, near = wide.reduce((p, q) => (Math.abs(middle(p) - door.c) < Math.abs(middle(q) - door.c) ? p : q)), side = near[0] > door.c ? 1 : -1;
  const paper = film ? null : EATING.has(s.type) ? h('lm') < 0.7 && sheet.menus : h('lm') < 0.35 && sheet.notes;
  if (paper) put((side > 0 ? near[0] : near[1]) + side * 0.24, rise + 1.12, 0.27, 0.37, pick(paper, 'lk'), '#ffffff', 0.15);
  // Words, never behind the paper.
  const free = wide.map((pane) => (paper && pane === near ? (side > 0 ? [pane[0] + 0.42, pane[1]] : [pane[0], pane[1] - 0.42]) : pane)).filter(([a, b]) => b - a > 0.45);
  const roll = h('lw'), tint = film ? '#3b464a' : pale, first = Math.floor(h('lx') * words.length), word = (i) => words[(first + i) % words.length];
  if (!free.length || (!film && roll > 0.6)) return;
  if (film || roll < 0.27) { // on one line, about a metre and a half apart: on the film, over the sill or high up
    const y = film ? (band[0] + band[1]) / 2 - 0.08 : roll < 0.14 ? y0 + 0.1 : y1 - 0.3;
    let i = 0;
    for (const [a, b] of free) {
      const n = Math.min(words.length, Math.max(1, Math.round((b - a) / 1.4))), each = (b - a) / n;
      for (let k = 0; k < n; k++) { const [uv, long] = word(i++), tall = Math.min(0.17, (each - 0.16) / long); put(a + each * (k + 0.5), y, tall * long, tall, uv, tint); }
    }
  } else { // a list in one pane
    const [a, b] = pick(free, 'ln'), n = small ? 3 : 4, tall = Math.min(0.16, ...words.map(([, long]) => (b - a - 0.16) / long)), left = h('ll') < 0.5, top = Math.min(y1 - 0.25, rise + 1.95);
    for (let i = 0; i < n; i++) { const [uv, long] = word(i); put(left ? a + 0.08 + tall * long / 2 : (a + b) / 2, top - tall * 1.15 * (i + 1), tall * long, tall, uv, tint); }
  }
}
