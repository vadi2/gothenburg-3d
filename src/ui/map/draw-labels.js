// Draws the names, landmark icons and bike-share stations on top of the tiles. Text always reads upright.
import { FONT, ICON_R } from './labels.js';

const THEMES = {
  day: { ink: '#22303c', halo: '#fffdf8', district: '#5b6f80', place: '#a63a2b' },
  night: { ink: '#eef1f3', halo: '#16222d', district: '#a9bccb', place: '#ffab96' },
};
const PLACE = '#a63a2b', STATION = '#2a7a56', RIM = '#fffdf8'; // badges look the same day and night

// 16 x 16 icons, stroked and/or filled.
const p = (d) => (typeof Path2D === 'function' ? new Path2D(d) : null);
const ICONS = {
  church: { fill: p('M7.3 1h1.4v1.6h1.6V4H8.7v2L12 8.5V14H9.5v-2.5a1.5 1.5 0 0 0-3 0V14H4V8.5L7.3 6V4H5.7V2.6h1.6z') },
  castle: { fill: p('M3 3h2v2h2V3h2v2h2V3h2v5l-1 1v5H9.5v-2.5a1.5 1.5 0 0 0-3 0V14H4V9L3 8z') },
  tree: { fill: p('M8 1.5a4.2 4.2 0 0 1 3.6 6.3A3 3 0 0 1 10 11H8.8v3.5H7.2V11H6a3 3 0 0 1-1.6-3.2A4.2 4.2 0 0 1 8 1.5z') },
  train: { fill: p('M5 2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2l1.5 2H11l-1-1.5H6L5 14H3.5l1.5-2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM5 4v3.5h6V4zM5.5 9v1.5H7V9zM9 9v1.5h1.5V9z') },
  museum: { fill: p('M8 2l6 3.2v1.3H2V5.2zM3.5 7.5h1.8v4H3.5zM7.1 7.5h1.8v4H7.1zM10.7 7.5h1.8v4h-1.8zM2 12.5h12V14H2z') },
  music: { fill: p('M6 2.5l7-1.3v9.3a2 1.7 0 1 1-1.5-1.6V4.7l-4 .8v6.8A2 1.7 0 1 1 6 10.7z') },
  arena: { line: p('M2 8a6 4 0 1 0 12 0a6 4 0 1 0-12 0M5 8a3 1.6 0 1 0 6 0a3 1.6 0 1 0-6 0') },
  fish: { fill: p('M1.5 8C4 4 8.5 4 11 7l3.5-2.5v7L11 9C8.5 12 4 12 1.5 8z') },
  ship: { fill: p('M7.4 1.5L3.5 9h3.9zM8.6 3v6H12zM2 10h12l-2 4H4z') },
  tower: { fill: p('M5 14V4l6-2v12z') },
  wheel: { line: p('M3 7a5 5 0 1 0 10 0a5 5 0 1 0-10 0M8 2v10M3 7h10M4.5 3.5l7 7M11.5 3.5l-7 7M8 7l-3 7.5M8 7l3 7.5') },
  statue: { fill: p('M8 1.5a1.5 1.5 0 1 1 0 3a1.5 1.5 0 1 1 0-3zM6.5 5h3v4.5h-3zM4 11h8v3H4z') },
  bike: { line: p('M1.5 10a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0M9.1 10a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0M4.2 10L6.5 5.5h4L8 10zM10.3 4l1.5 6M5.5 4.5h2') },
};

function badge(g, x, y, r, color, icon) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color; g.fill();
  g.strokeStyle = RIM; g.lineWidth = 1.5; g.stroke();
  const i = ICONS[icon];
  if (!i) return;
  g.save();
  const s = (r * 1.45) / 16;
  g.translate(x, y); g.scale(s, s); g.translate(-8, -8);
  g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 1.3;
  if (i.fill) g.fill(i.fill, 'evenodd');
  if (i.line) g.stroke(i.line);
  g.restore();
}

/** Do two names on the round map overlap? Compares points along both. */
function crowds(s, x, y, ux, uy, w) {
  for (let i = -w / 2; i <= w / 2; i += 8) for (let j = -s.w / 2; j <= s.w / 2; j += 8)
    if ((x + ux * i - s.x - s.ux * j) ** 2 + (y + uy * i - s.y - s.uy * j) ** 2 < 169) return true;
  return false;
}

/**
 * g's origin is world point (view.x, view.z) in CSS px, not rotated; view.rot turns the map.
 * theme: 'day' or 'night'. inside(x, y): is this spot (px from the origin) on the map?
 * round: radius of a round map in px; street names then slide along their street to stay whole.
 */
export function drawLabels(g, view, labels, stations, inside, theme, round = 0) {
  const { ink: INK, halo: HALO, district: DISTRICT, place: PLACE_NAME } = THEMES[theme];
  const { px, rot } = view, cos = Math.cos(rot), sin = Math.sin(rot);
  const at = (x, z) => { const a = (x - view.x) * px, b = (z - view.z) * px; return [a * cos - b * sin, a * sin + b * cos]; };
  g.save();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const text = (s, x, y, color) => { g.lineWidth = 3; g.strokeStyle = HALO; g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y); };

  if (px >= 0.1) for (const s of stations) {
    const [x, y] = at(s.x, s.z);
    if (!inside(x, y)) continue;
    if (px >= 0.35) badge(g, x, y, 7, STATION, 'bike');
    else { g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fillStyle = STATION; g.fill(); }
  }
  const shown = [];
  g.font = FONT.street;
  for (const l of labels) {
    if (l.kind !== 'street') continue;
    let [x, y] = at(l.x, l.z);
    let a = l.angle + rot;
    if (round) {
      if (x * x + y * y > (round + 400) ** 2 || shown.some((s) => s.text === l.text)) continue;
      const ux = Math.cos(a), uy = Math.sin(a), along = x * ux + y * uy;
      const reach = Math.sqrt(Math.max(0, round * round - (x * uy - y * ux) ** 2)) - l.w / 2; // how far from the middle it still fits
      const slide = Math.max(-reach, Math.min(reach, along)) - along;
      if (reach < 0 || slide < -l.back * px - 12 || slide > l.ahead * px + 12) continue; // a little past the end still reads
      x += ux * slide; y += uy * slide;
      if (shown.some((s) => crowds(s, x, y, ux, uy, l.w))) continue;
      shown.push({ text: l.text, x, y, ux, uy, w: l.w });
    } else if (!inside(x, y)) continue;
    if (Math.cos(a) < 0) a += Math.PI; // never upside down
    g.save(); g.translate(x, y); g.rotate(a); text(l.text, 0, 0, INK); g.restore();
  }
  for (const l of labels) {
    if (l.kind === 'street') continue;
    const [x, y] = at(l.x, l.z);
    if (!inside(x, y)) continue;
    if (l.kind === 'district') {
      g.font = FONT.district;
      if ('letterSpacing' in g) g.letterSpacing = '1px';
      text(l.text.toUpperCase(), x, y, DISTRICT);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
    } else {
      badge(g, x, y, ICON_R, PLACE, l.icon);
      if (l.named) { g.font = FONT.place; text(l.text, x, y + ICON_R + 9, PLACE_NAME); }
    }
  }
  g.restore();
}
