// The floating ship museum west of Göteborgsoperan, two more ships and the houseboats on the river. The map data has
// them as buildings, so without this they are drawn as blocks of flats standing in the water.
// Position, length, beam and heading come from the data outline. The type of ship is real; hull height, deck
// layout and most colours are simplified from general knowledge of such ships, not measured.
//
// Same local frame as the other river models: u points to the bow, v to port, y up from the water.

import * as museum from './museum-ships.js';
import { HOTEL_PAINT, hotelShip } from './hotel-ship.js';
import { largeDock, smallDock } from './floating-docks.js';
import { ANTIFOUL, BLACK, BUFF, CREAM, DARK, GREY, PLANK, RED, STEEL, WOOD, axis, ensign, funnel, hatch, house, hull, lifeboat, mast, ports } from './ship-parts.js';

/** Name in the data → builder, and the hull: `deck` height amidships, rise at bow and stern, bulwark, paint. */
const SHIPS = {
  'HMS Småland': [museum.destroyer, museum.DESTROYER],
  'HMS Hugin': [museum.patrolBoat, museum.PATROL],
  Kalmarsund: null, // has left (afloat.js), but is still a ship here: the island the map has under it must go
  Nordkaparen: [museum.submarine],
  Sölve: [museum.monitor, museum.MONITOR],
  'M/S Fryken': [coaster, { deck: 2.5, bow: 2.1, stern: 1.2, hull: BLACK, boot: ANTIFOUL, floor: '#7a4a38', transom: 0.45, bulwark: 0.9, fine: 3.2 }],
  'S/S Marieholm': [steamer, { deck: 3.9, bow: 2, stern: 0.9, hull: CREAM, boot: ANTIFOUL, floor: PLANK, transom: 0.4, bulwark: 1 }],
  Betelskeppet: [steamer, { deck: 3.6, bow: 1.9, stern: 0.8, hull: '#26384a', boot: ANTIFOUL, floor: PLANK, transom: 0.45, bulwark: 1 }],
  Astoria: [hotelShip],
  Fladen: [museum.lightship, museum.LIGHTSHIP],
  'Flodsprutan II': [museum.fireBoat, museum.FIREBOAT],
  Herkules: [museum.herkules, museum.TUG],
  Stormprincess: [tug, { deck: 1.2, bow: 1.2, stern: 0.3, hull: '#17704a', boot: ANTIFOUL, floor: PLANK, transom: 0.5, bulwark: 0.5 }],
  'Dan Broström': [museum.ferry],
  'Floating Saigon': null, // the restaurant boat in the moat: moat-boat.js
  // The museum's two floating decks: drawn together with the gangways (museumDecks).
  'Ada I': null,
  'Ada II': null,
  'ESAB IV': [museum.workshopBoat, museum.WORKSHOP],
  Göteborgspråm: [barge, { deck: 1, bow: 0.3, stern: 0.3, hull: WOOD, boot: BLACK, floor: PLANK, transom: 0.7, fine: 4.5 }],
  // The shipyard's floating docks on Ringön.
  'Dock 1': [largeDock],
  'Dock 2': [smallDock],
};
/** The map's names for the museum's floating decks. */
export const DECKS = new Set(['Ada I', 'Ada II']);

/** Everything painted; planks and wood stay matte. */
const PAINT = [GREY, DARK, BLACK, CREAM, RED, STEEL, ANTIFOUL, BUFF, '#26384a', ...HOTEL_PAINT, ...museum.MUSEUM_PAINT];

/** Whether this data building is one of ours. */
export const isShip = (b) => (b.n in SHIPS && Math.abs(b.r[0][0]) < 9000 && Math.abs(b.r[0][1]) < 14000) || b.c === 'houseboat';

/** Draws the vessel whose outline (metres, east/north) is `ring`. `glass` = { cabin } pane colour. Returns the outlines of what it has on the quay. */
export function buildShip(s, b, ring, glass) {
  const { e, n, angle, half, beam } = axis(ring);
  s.at(e, n, angle);
  s.finish(PAINT, 0.42);
  const [draw, spec] = SHIPS[b.n] ?? [houseboat];
  const ship = { s, L: half, B: beam, glass: glass.cabin, e, n, angle };
  if (spec) Object.assign(ship, hull(s, half, beam, spec));
  const ashore = draw(ship, Math.abs(Math.round(e * 7 + n))) ?? [], c = Math.cos(angle), k = Math.sin(angle);
  s.at(0, 0, 0);
  return ashore.map((r) => r.map(([u, v]) => [e + u * c - v * k, n + u * k + v * c]));
}

// ---------- Ships ----------

/** Coaster: bridge and engine aft, two holds, mast with derricks between them. */
function coaster(m) {
  const { s, L, B, deck, rail } = m;
  const a = house(m, -L * 0.86, -L * 0.42, B * 0.72, deck(-L * 0.6) + 0.1, 2.3, CREAM, PLANK, { frame: WOOD }), b = house(m, -L * 0.62, -L * 0.44, B * 0.62, a, 2.1, CREAM, PLANK, { frame: WOOD, step: 1.1 });
  const c = house(m, -L * 0.57, -L * 0.45, B * 0.5, b, 2, WOOD, CREAM, { step: 1 });
  funnel(s, -L * 0.68, a, 4.6, 0.95, BLACK, CREAM); mast(s, -L * 0.5, c, c + 5, BUFF);
  for (const d of [-1, 1]) lifeboat(s, -L * 0.76, d * B * 0.5, a + 0.3, 5);
  hatch(s, -L * 0.34, -L * 0.02, B * 0.52, deck(0)); hatch(s, L * 0.12, L * 0.5, B * 0.52, deck(L * 0.1));
  const top = mast(s, L * 0.05, deck(0), 16, BUFF, 0.24);
  for (const d of [-1, 1]) { s.beam([L * 0.05 + d * 0.4, 0, 4.3], [L * 0.05 + d * L * 0.3, 0, 7.4], 0.15, 0.09, BUFF, 6, true); s.rope(top, [L * 0.05 + d * L * 0.3, 0, 7.4]); }
  s.rope(top, [L * 0.95, 0, rail(L * 0.95)]); s.rope(top, [-L * 0.5, 0, c + 4]);
  s.beam([L * 0.74, -0.8, deck(L * 0.74) + 0.5], [L * 0.74, 0.8, deck(L * 0.74) + 0.5], 0.4, 0.4, STEEL, 8, true);
  ports(m, -L * 0.8, -L * 0.45, 2.6, 2.1); ensign(s, -L + 0.5, rail(-L));
}
/** 1930s passenger steamer: two saloon decks, bridge forward, one funnel, two masts. */
function steamer(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.68, L * 0.5, B * 0.78, y, 2.5, CREAM, PLANK, { step: 1.9, nose: 1.4 });
  s.railing([[-L * 0.68, -B * 0.8], [L * 0.48, -B * 0.8], [L * 0.48, B * 0.8], [-L * 0.68, B * 0.8]], a, 1, CREAM, 2.2);
  const b = house(m, -L * 0.42, L * 0.4, B * 0.56, a, 2.4, CREAM, PLANK, { step: 1.9, nose: 1.2 }), c = house(m, L * 0.2, L * 0.36, B * 0.54, b, 2.2, WOOD, CREAM, { step: 1 });
  funnel(s, -L * 0.02, b, 5.6, 1.35, BUFF);
  const f = mast(s, L * 0.6, deck(L * 0.6), 19, BUFF, 0.2), k = mast(s, -L * 0.6, a, 17, BUFF, 0.18);
  s.rope(f, k); s.rope(f, [L * 0.97, 0, rail(L * 0.97)]); s.rope(k, [-L * 0.95, 0, rail(-L * 0.95)]);
  for (const [q, u] of [[f, 0.6], [k, -0.6]]) for (const d of [-1, 1]) for (const o of [-1.5, 0]) s.rope([q[0], 0, q[2] * 0.9], [L * u + o, d * m.side(L * u) * 0.95, rail(L * u)]);
  for (const d of [-1, 1]) for (const u of [-0.32, -0.16]) lifeboat(s, L * u, d * B * 0.66, a + 0.5, 6);
  for (const u of [0.08, -0.12]) for (const d of [-1, 1]) s.beam([L * u, d * 1.4, b], [L * u, d * 1.4, b + 1.5], 0.24, 0.24, CREAM, 8, true);
  ports(m, -L * 0.75, L * 0.66, 2.7, y - 1.5, 0.24); ensign(s, -L + 0.6, rail(-L));
}
function tug(m) {
  const { s, L, B, deck, rail } = m, y = deck(0);
  const a = house(m, -L * 0.3, L * 0.38, B * 0.58, y, 1.8, WOOD, CREAM, { step: 1.4, frame: CREAM }), b = house(m, L * 0.08, L * 0.36, B * 0.48, a, 1.7, WOOD, CREAM, { step: 0.8 });
  funnel(s, -L * 0.08, a, 2.8, Math.min(0.62, B * 0.26), BLACK, RED); mast(s, L * 0.04, b, b + 3.5, BUFF, 0.08);
  s.beam([-L * 0.52, 0, y - 0.1], [-L * 0.52, 0, y + 0.8], 0.16, 0.16, BLACK, 7, true); // towing post
  for (const d of [-1, 1]) for (let u = -L * 0.5; u < L * 0.6; u += 2.2) s.beam([u, d * (m.side(u, 0.9) + 0.18), 0.45], [u, d * (m.side(u, 0.9) + 0.18), 1.25], 0.2, 0.2, BLACK, 7, true);
  ensign(s, -L + 0.3, rail(-L));
}
function barge(m) {
  const { s, L, B, deck } = m;
  const big = L > 12, n = big ? 3 : 1;
  for (let i = 0; i < n; i++) { const a = -L * (big ? 0.5 : 0.6) + (i * L * 1.2) / n; hatch(s, a, a + (L * 1.2) / n - 0.7, B * 0.62, deck(a), big ? '#6f7a63' : WOOD); }
  if (big) { house(m, -L * 0.88, -L * 0.6, B * 0.45, deck(-L * 0.7), 2, CREAM, WOOD, { frame: WOOD, step: 1.4 }); const t = mast(s, L * 0.76, deck(L * 0.76), 9, BUFF); s.rope(t, [L * 0.97, 0, deck(L)]); }
  for (const u of [-L * 0.94, L * 0.82]) s.beam([u, -B * 0.25, deck(u) - 0.1], [u, -B * 0.25, deck(u) + 0.6], 0.14, 0.17, BLACK, 7, true);
}
/** Houseboat: a timber or rendered house with a deck around it on a concrete pontoon. */
function houseboat({ s, L, B, glass }, seed) {
  const wall = ['#6e2f27', '#3f4a4d', '#d9d2c2', '#5a6b5b', '#8a6a48'][seed % 5], trim = seed % 5 === 2 ? '#3c4245' : CREAM, two = L > 11.5;
  s.box(-L, L, -B, B, -0.8, 0.55, '#8b8c88', PLANK);
  const p = [[-L * 0.8, -B * 0.76], [L * 0.72, -B * 0.76], [L * 0.72, B * 0.76], [-L * 0.8, B * 0.76]];
  const panes = (q, y) => { s.windows(q, y + 0.75, y + 2.25, trim, { step: 2.8, gap: 0.9, out: 0.03 }); s.windows(q, y + 0.85, y + 2.15, glass, { step: 2.8, gap: 1.1, out: 0.06 }); };
  s.prism(p, 0.5, 3.4, wall, PLANK); panes(p, 0.55);
  s.box(-L * 0.8 - 0.3, L * 0.72 + 0.3, -B * 0.76 - 0.3, B * 0.76 + 0.3, 3.4, 3.6, '#3a3f42', two ? PLANK : '#3a3f42');
  if (two) {
    const q = [[-L * 0.78, -B * 0.72], [L * 0.2, -B * 0.72], [L * 0.2, B * 0.72], [-L * 0.78, B * 0.72]];
    s.prism(q, 3.6, 6.3, wall, PLANK); panes(q, 3.6); s.box(-L * 0.78 - 0.3, L * 0.2 + 0.3, -B * 0.72 - 0.3, B * 0.72 + 0.3, 6.3, 6.5, '#3a3f42');
    s.railing([[L * 0.22, -B * 0.76], [L * 0.72, -B * 0.76], [L * 0.72, B * 0.76], [L * 0.22, B * 0.76]], 3.6, 1, trim, 1.8, true);
  }
  s.railing([[-L + 0.15, -B + 0.15], [L - 0.15, -B + 0.15], [L - 0.15, B - 0.15], [-L + 0.15, B - 0.15]], 0.55, 0.95, trim, 2.4);
}
