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

/** Does a disc of radius r at (x, y) touch box b = { x, y, ux, uy, w, h }? (ux, uy) points along its width. */
const touches = (b, x, y, r) => Math.abs((x - b.x) * b.ux + (y - b.y) * b.uy) < b.w / 2 + r && Math.abs((y - b.y) * b.ux - (x - b.x) * b.uy) < b.h / 2 + r;

/** Move a disc sideways off the names it covers: [x, y], or null if there is no room beside them. */
function beside(boxes, x, y, r) {
  const hit = boxes.find((b) => touches(b, x, y, r));
  if (!hit) return [x, y];
  const across = (y - hit.y) * hit.ux - (x - hit.x) * hit.uy, move = (across < 0 ? -1 : 1) * (hit.h / 2 + r + 0.5) - across;
  const nx = x - hit.uy * move, ny = y + hit.ux * move;
  return boxes.some((b) => touches(b, nx, ny, r)) ? null : [nx, ny];
}

/**
 * g's origin is world point (view.x, view.z), in CSS px; view.px of them are a metre.
 * theme: 'day' or 'night'. inside(x, y): is this spot (px from the origin) on the map?
 */
export function drawLabels(g, view, labels, stations, inside, theme) {
  const { ink: INK, halo: HALO, district: DISTRICT, place: PLACE_NAME } = THEMES[theme];
  const { px } = view, at = (x, z) => [(x - view.x) * px, (z - view.z) * px];
  g.save();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const text = (s, x, y, color) => { g.lineWidth = 3; g.strokeStyle = HALO; g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y); };

  // Landmarks have their fixed spots, street names keep clear of them, and stations step aside for both.
  const boxes = [], places = [], streets = [];
  const box = (x, y, w, h, ux = 1, uy = 0) => boxes.push({ x, y, ux, uy, w, h });
  for (const l of labels) {
    const [x, y] = at(l.x, l.z);
    if (!inside(x, y)) continue;
    if (l.kind === 'street') {
      const ux = Math.cos(l.angle), uy = Math.sin(l.angle);
      streets.push([l.text, x, y, ux < 0 ? l.angle + Math.PI : l.angle]); // never upside down
      box(x, y, l.w - 6, 10, ux, uy);
      continue;
    }
    places.push([l, x, y]);
    if (l.kind === 'district') box(x, y, l.w, 13);
    else { box(x, y, ICON_R * 2, ICON_R * 2); if (l.named) box(x, y + ICON_R + 9, l.w, 12); }
  }

  if (px >= 0.1) for (const s of stations) {
    const [x, y] = at(s.x, s.z);
    if (!inside(x, y)) continue;
    const r = px >= 0.35 ? 7 : 2.5, spot = beside(boxes, x, y, r);
    if (!spot) continue;
    if (r === 7) badge(g, ...spot, r, STATION, 'bike');
    else { g.beginPath(); g.arc(...spot, r, 0, Math.PI * 2); g.fillStyle = STATION; g.fill(); }
  }
  g.font = FONT.street;
  for (const [name, x, y, a] of streets) { g.save(); g.translate(x, y); g.rotate(a); text(name, 0, 0, INK); g.restore(); }
  for (const [l, x, y] of places) {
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
