// Draws the names, landmark icons and bike-share stations on top of the tiles. Text always reads upright.
import { FONT, ICON_R } from './labels.js';

const THEMES = {
  day: { ink: '#22303c', halo: '#fffdf8', district: '#5b6f80', place: '#a63a2b' },
  night: { ink: '#eef1f3', halo: '#16222d', district: '#a9bccb', place: '#ffab96' },
};
const ARROW = 15; // px from the middle of the round map to the middle of the nearest name
const STREET_GAP = 46; // metres a name may stand off its street: about the middle of a block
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

  // Landmarks have their fixed spots, street names keep clear of them, and stations step aside for both.
  const boxes = [], places = [], streets = [];
  const box = (x, y, w, h, ux = 1, uy = 0) => boxes.push({ x, y, ux, uy, w, h });
  for (const l of labels) {
    if (l.kind === 'street') continue;
    const [x, y] = at(l.x, l.z);
    if (!inside(x, y)) continue;
    places.push([l, x, y]);
    if (l.kind === 'district') box(x, y, l.w, 13);
    else { box(x, y, ICON_R * 2, ICON_R * 2); if (l.named) box(x, y + ICON_R + 9, l.w, 12); }
  }
  const icons = round ? places.map(([, x, y]) => [x, y]) : []; // on the full map the layout has made room already
  const aside = px * STREET_GAP >= ARROW; // zoomed out, a step aside would put a name on the next street
  for (const l of labels) {
    if (l.kind !== 'street' || (l.last && streets.length)) continue;
    // Most of the city is far away: skip it before doing any sums.
    if (round) { const far = l.back + (l.w + round) / px; if (Math.abs(l.x - view.x) > far || Math.abs(l.z - view.z) > far) continue; }
    let [x, y] = at(l.x, l.z);
    let a = l.angle + rot;
    const ux = Math.cos(a), uy = Math.sin(a);
    if (round) {
      const along = x * ux + y * uy, street = y * ux - x * uy;
      // Not under the player's arrow. Mostly the same side, so riding along a street does not flip its name.
      const side = !aside || Math.abs(street) >= ARROW ? street : street < -5 ? -ARROW : ARROW;
      if (Math.abs(side) > round || streets.some((s) => s.text === l.text)) continue;
      const reach = Math.sqrt(Math.max(0, round * round - side * side)) - l.w / 2; // how far from the middle it still fits
      const min = Math.max(-reach, along - l.back * px - 12), max = Math.min(reach, along + l.ahead * px + 12); // a little past the end still reads
      if (reach < 0 || min > max) continue;
      let t = Math.max(min, Math.min(max, along));
      // An icon in the way pushes the name along its street. So does the arrow when there is no stepping aside,
      // but without room to move, a name partly under the arrow still beats no name.
      const blocks = ([ix, iy]) => Math.abs(iy * ux - ix * uy - side) < ICON_R + 7 && Math.abs(ix * ux + iy * uy - t) < l.w / 2 + ICON_R;
      const arrow = !aside && blocks([0, 0]), icon = arrow ? [0, 0] : icons.find(blocks);
      if (icon) {
        const mid = icon[0] * ux + icon[1] * uy, gap = l.w / 2 + ICON_R + 0.5;
        const free = [mid - gap, mid + gap].filter((c) => c >= min && c <= max).sort((p, q) => Math.abs(p - t) - Math.abs(q - t));
        if (!free.length && !arrow) continue;
        t = free[0] ?? t;
        if (icons.some(blocks)) continue;
      }
      x = ux * t - uy * side; y = uy * t + ux * side;
      if (streets.some((s) => crowds(s, x, y, ux, uy, l.w))) continue;
    } else if (!inside(x, y)) continue;
    if (Math.cos(a) < 0) a += Math.PI; // never upside down
    streets.push({ text: l.text, x, y, ux, uy, w: l.w, a });
    box(x, y, l.w - 6, 10, ux, uy);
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
  for (const s of streets) { g.save(); g.translate(s.x, s.y); g.rotate(s.a); text(s.text, 0, 0, INK); g.restore(); }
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
