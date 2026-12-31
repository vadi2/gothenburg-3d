// The steel above the three bridges over Säveån at Marieholm: two boxes of open bars for the railway, one cream white and one pale blue-green, and a pair of white arches
// for Rotfruktsgatan (T10). Places, widths and fields are read off the city's aerial photo of 2025 (CC0). How high it all is, is a guess: from how far it leans in that photo.
const BOXES = [ // from, to: where the lower bars end, x and z in m; wide: between the middles of the two sides
  { from: [2058.6, -2131.6], to: [2097.5, -2061.5], wide: 9.4, colour: 'cream' },
  { from: [2065.9, -2144.9], to: [2104.4, -2074.9], wide: 8.2, colour: 'pale-teal' },
];
const FIELDS = 14, END = 5.3;            // of the upper frame; m that a slanting bar at either end reaches further along
const LOW = -0.55, HIGH = 7.7;           // m from the deck to the middle of the lower and the upper bars: a train and its wire pass below
const CHORD = 0.26, UPRIGHT = 0.15, SLANT = 0.17, THIN = 0.07; // m, half the thickness
const PIER = [0.9, 0.5];                 // m: half its length along the bridge, and how far it reaches past the sides

const ARCHES = { from: [2048.45, -2098.45], to: [2084.7, -2037.55], sides: [-4.3, 4.3], rise: 12 }; // sides: m to the right of the street's middle, between it and the cycle path
const PARTS = 27, HANGERS = 9;           // pieces of an arch; fields between its hangers, a cross bar at each of them
const TUBE = 0.34, BASE = [0.6, 0.45];   // m, half the thickness; half a foot's length and width

const spanOf = ({ from: [x, z], to: [x1, z1] }) => { const length = Math.hypot(x1 - x, z1 - z); return { x, z, dx: (x1 - x) / length, dz: (z1 - z) / length, length }; };
/** The place s along and o to the right, at height y. */
const at = ({ x, z, dx, dz }, s, o, y) => [x + dx * s - dz * o, y, z + dz * s + dx * o];

const INNER = 1.5; // m from the ends: the piers stand there
/** Does one of the railway's boxes carry the deck here, or its pier, up to `past` m from the box? It needs no pillar, and no railing beside the track. */
export const inSteelBox = (x, z, past = -INNER) => BOXES.some((box) => {
  const f = spanOf(box), s = (x - f.x) * f.dx + (z - f.z) * f.dz, o = (z - f.z) * f.dx - (x - f.x) * f.dz;
  return s > -past && s < f.length + past && Math.abs(o) < box.wide / 2;
});

/** How high the railway or the street lies at x, z: on the nearest piece of such a deck over the water. */
export const steelDecks = (decks) => (x, z, rail) => {
  let y = 0, best = Infinity;
  for (const d of decks) if (!d.land && (rail ? d.rail : d.s.c === 'unclassified')) for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(a.x + dx * t - x, a.z + dz * t - z);
    if (e < best) { best = e; y = a.y + (b.y - a.y) * t; }
  }
  return y;
};

/** deckY: see steelDecks. Returns what stops a rider, as rings of x, z with the kind of collider: the feet of the arches, the low kerb between them (the camera sees over it), and the
 *  piers of the boxes, with `y`, how high their feet lie: whoever is on the railway above passes. */
export function drawMarieholmSteel(structure, deckY, ground) {
  return [...BOXES.flatMap((box) => drawBox(box, structure, deckY, ground)), ...drawArches(structure, deckY)];
}

function drawBox({ wide, colour, ...ends }, structure, deckY, ground) {
  const f = spanOf(ends), field = (f.length - 2 * END) / FIELDS, half = wide / 2;
  const [y0, y1] = [0, f.length].map((s) => { const [x, , z] = at(f, s, 0, 0); return deckY(x, z, true); });
  // The sides are straight; the floor follows the track, which does not climb as evenly.
  const p = (s, o, up) => at(f, s, o, y0 + (y1 - y0) * s / f.length + up);
  const q = (s, o, up) => { const [x, , z] = at(f, s, o, 0), [x0, , z0] = at(f, s, 0, 0); return [x, deckY(x0, z0, true) + up, z]; };
  const nodes = Array.from({ length: FIELDS + 1 }, (_, i) => END + i * field), bar = (a, b, w, c = colour) => structure.beam(a, b, w, w, c);
  for (const o of [-half, half]) {
    bar(p(0, o, LOW), p(f.length, o, LOW), CHORD);
    bar(p(END, o, HIGH), p(f.length - END, o, HIGH), CHORD);
    bar(p(0, o, LOW), p(END, o, HIGH), CHORD); bar(p(f.length, o, LOW), p(f.length - END, o, HIGH), CHORD);
    nodes.forEach((s, i) => {
      const side = p(s, o, LOW), beam = q(s, o, LOW);
      bar(side[1] < beam[1] ? side : beam, p(s, o, HIGH), UPRIGHT);
      if (i < FIELDS) { const down = i < FIELDS / 2; bar(p(s, o, down ? HIGH : LOW), p(s + field, o, down ? LOW : HIGH), SLANT); } // down towards the middle
    });
  }
  nodes.forEach((s, i) => {
    bar(p(s, -half, HIGH), p(s, half, HIGH), i % FIELDS ? UPRIGHT * 0.7 : CHORD);
    if (i < FIELDS) for (const o of [-half, half]) bar(p(s, o, HIGH), p(s + field, -o, HIGH), THIN);
  });
  // The floor: beams across at every upright, and the plates to walk on beside the track.
  const floor = [0.3, ...nodes, f.length - 0.3];
  for (const s of floor) bar(q(s, -half, LOW), q(s, half, LOW), 0.22, 'girder');
  for (const o of [-2.2, 2.2]) for (const [up, turn] of [[-0.12, 1], [-0.16, -1]]) for (let i = 1; i < floor.length; i++) { const [a, b] = [floor[i - 1], floor[i]]; structure.quad(...q(a, o - 0.55 * turn, up), ...q(a, o + 0.55 * turn, up), ...q(b, o + 0.55 * turn, up), ...q(b, o - 0.55 * turn, up), 'girder'); }
  return [0, f.length].map((s) => {
    const w = half + PIER[1], corner = (l, o, y) => { const [x, , z] = at(f, s + l, o, 0); return [x, y, z]; };
    const [x, , z] = at(f, s, 0, 0), foot = ground(x, z) - 1.5, top = p(s, 0, LOW - CHORD)[1], ring = [[-PIER[0], -w], [-PIER[0], w], [PIER[0], w], [PIER[0], -w]];
    ring.forEach(([l, o], i) => { const [m, q] = ring[(i + 1) % 4]; structure.quad(...corner(l, o, foot), ...corner(m, q, foot), ...corner(m, q, top), ...corner(l, o, top), 'concrete'); });
    structure.quad(...ring.flatMap(([l, o]) => corner(l, o, top)), 'concrete');
    return { kind: 'railing', y: foot + 1.5, ring: ring.flatMap(([l, o]) => { const [x1, , z1] = corner(l, o, 0); return [x1, z1]; }) };
  });
}

function drawArches(structure, deckY) {
  const f = spanOf(ARCHES), { sides, rise } = ARCHES, feet = [];
  const floor = (s) => { const [x, , z] = at(f, s, 0, 0); return deckY(x, z, false); };
  const y0 = floor(0), y1 = floor(f.length), base = (t) => y0 + (y1 - y0) * t, up = (t) => base(t) + 4 * rise * t * (1 - t);
  const bar = (a, b, w) => structure.beam(a, b, w, w, 'white'), on = (t, o, y = up(t)) => at(f, t * f.length, o, y);
  for (const o of sides) {
    const lift = o > 0 ? 0.08 : -0.25; // a kerb between the street and the path; at the other side it hangs beyond the railing
    for (let i = 0; i < PARTS; i++) bar(on(i / PARTS, o), on((i + 1) / PARTS, o), TUBE);
    for (let i = 0; i < PARTS; i++) bar(on(i / PARTS, o, floor(i / PARTS * f.length) + lift), on((i + 1) / PARTS, o, floor((i + 1) / PARTS * f.length) + lift), 0.2); // the beam that hangs from it
    for (let i = 1; i < HANGERS; i++) bar(on(i / HANGERS, o, floor(i / HANGERS * f.length) - 0.2), on(i / HANGERS, o), 0.05);
    for (const s of [0, f.length]) {
      const ring = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([l, w]) => at(f, s + l * BASE[0], o + w * BASE[1], 0)), y = floor(s) + 0.35;
      ring.forEach(([x, , z], i) => { const [x1, , z1] = ring[(i + 1) % 4]; structure.quad(x, y - 1.5, z, x1, y - 1.5, z1, x1, y, z1, x, y, z, 'concrete'); });
      structure.quad(...ring.flatMap(([x, , z]) => [x, y, z]), 'concrete');
      // As far as the arch is lower than a rider's head.
      const in1 = s ? -1 : 1, from = s - in1 * BASE[0], to = s + in1 * 3;
      feet.push({ kind: 'landmark', ring: [[from, -TUBE], [from, TUBE], [to, TUBE], [to, -TUBE]].flatMap(([l, w]) => { const [x, , z] = at(f, l, o + w, 0); return [x, z]; }) });
    }
  }
  feet.push({ kind: 'sunk', ring: [[BASE[0], -0.2], [BASE[0], 0.2], [f.length - BASE[0], 0.2], [f.length - BASE[0], -0.2]].flatMap(([l, w]) => { const [x, , z] = at(f, l, sides[1] + w, 0); return [x, z]; }) });
  for (let i = 1; i < HANGERS; i++) {
    const t = i / HANGERS, next = (i + 1) / HANGERS, [a, b] = sides;
    bar(on(t, a), on(t, b), 0.11);
    if (i < HANGERS - 1) for (const o of sides) bar(on(t, o), on(next, (a + b) / 2), 0.08);
  }
  return feet;
}
