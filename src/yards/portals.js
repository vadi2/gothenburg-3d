// The four portals of Stampens kyrkogård towards Stampgatan (T46), of sandstone blocks: the main one, after C. W. Carlberg's drawing of 1797, has a
// pediment with the tablet TÄNK PÅ DÖDEN; its two neighbours carry an oil lamp each side; the southern one came later and is the only one that is open.
// Proportions from photos; see docs/reference/cemetery-walls.md. Models face +z, the street, and stand on y = 0.
import { model, box, cyl } from '../features/street-models.js';

const WALL = Math.atan2(-0.862, -0.507); // the way out to the street, across the wall: it runs 59.5° north of east
// The places are the openings in the surveyed wall and railing. room: how much of the wall the portal takes the place of.
export const PORTALS = [
  { x: 1271.3, z: -291.0, rot: WALL, main: true, open: 2.5, room: 1.7 },
  { x: 1240.95, z: -238.8, rot: WALL, lamps: true, open: 2.5, room: 1.7 },
  { x: 1302.6, z: -343.5, rot: WALL, lamps: true, open: 2.5, room: 1.7 },
  { x: 1189.1, z: -149.7, rot: WALL, open: 2.7, room: 1.8, courses: 6 },
];
const HIGH = 2.72, PILLAR = 0.95, THICK = 0.85; // m: the opening, and a pillar
const INNER = 0.27, BACK = 0.1;         // m: the narrow part of a pillar of the main portal, beside the opening, and how far it and the gable stand back
const JOINT = 0.012, CELL = 0.17;       // m: between two blocks; between two corners that have a colour of their own
// From the ground up: ochre below, a pinkish grey above. Read off the Church of Sweden's photo, with the yellow brick beside it as the measure.
const STONE = ['#a39482', '#b3a08a', '#b9a58b', '#b09f8a', '#aa9783', '#aea299', '#9f938a', '#988b82'], FIELD = '#a69990', CORNICE = '#94877c', IRON = '#17181a';

const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, t) => a + (b - a) * t;
/** 0 to 1, smooth in space, with one value a unit. */
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), smooth = (t) => t * t * (3 - 2 * t), u = smooth(x - i), v = smooth(y - j), w = smooth(z - k);
  const row = (b, c) => mix(hash(i, j + b, k + c), hash(i + 1, j + b, k + c), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w);
}
/** Stains: two centuries of rain and soot, more ochre or more grey from place to place, and green near the ground. */
function weather(g, seed) {
  const P = g.attributes.position.array, C = g.attributes.color.array;
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i] + seed, y = P[i + 1], z = P[i + 2], light = 0.72 + 0.56 * noise(x * 3.4, y * 4.6, z * 3.4), warm = 0.14 * (noise(x * 1.9 + 40, y * 2.3, z * 1.9) - 0.5), wet = 0.3 * Math.max(0, 1 - y / 0.45);
    C[i] *= light * (1 + warm - wet); C[i + 1] *= light * (1 - 0.6 * wet); C[i + 2] *= light * (1 - 1.6 * warm - wet);
  }
  return g;
}

const parted = (m) => Math.max(1, Math.round(m / CELL));
/** The four sides of a block; the joints hide its top and its underside. */
function block(T, w, h, d, x, y, z) {
  const g = new T.BoxGeometry(w, h, d, parted(w), parted(h), parted(d));
  const index = g.index.array, [first, , top, , front] = g.groups; // three.js: right, left, top, bottom, front, back
  g.setIndex([...index.slice(first.start, top.start), ...index.slice(front.start)]);
  return g.translate(x, y, z);
}

/** A stack of blocks, seen as such by the thin dark joints between them. */
function stack(T, parts, x, wide, deep, high, courses, shift) {
  const h = high / courses, edge = (i) => (i % courses ? i * h + 0.05 * (hash(i, 0, 0) - 0.5) : i * h); // no two courses are quite as high
  parts.push([box(T, wide - 0.04, high + 0.5, deep - 0.04, x, high / 2 - 0.25, 0), '#574c40'], [block(T, wide, 0.5, deep, x, -0.25, 0), STONE[0]]);
  for (let i = 0; i < courses; i++) {
    const a = edge(i), b = edge(i + 1), tone = Math.floor((i * STONE.length) / courses) + (hash(i, shift, 3) < 0.35 ? 1 : 0);
    parts.push([block(T, wide, b - a - JOINT, deep, x, (a + b) / 2, 0), STONE[Math.min(tone, STONE.length - 1)]]);
  }
}
/** What lies on a pillar: two slabs, the upper one wider. */
function capital(T, parts, x, wide, high) {
  for (const [out, t, y, c] of [[0.12, 0.09, 0.045, STONE[7]], [0.26, 0.11, 0.145, CORNICE]]) parts.push([new T.BoxGeometry(wide + out, t, THICK + out, parted(wide), 1, parted(THICK)).translate(x, high + y, 0), c]);
}

/** The gable and the beam over the opening are one smooth face, front and back. `half` and `rise` are those of the sloping mouldings, whose middle it ends in. */
function gable(T, parts, open, foot, half, rise) {
  const deep = THICK - 2 * BACK, w = open / 2 + INNER + 0.02;
  for (const back of [0, 1]) for (const [from, to, low, top] of [[0.12 - half, half - 0.12, foot, (x) => foot + 0.02 + rise * (1 - Math.abs(x) / half)], [-w, w, HIGH, () => foot]]) {
    const g = new T.PlaneGeometry(1, 1, 2 * parted((to - from) / 2), parted(0.6)), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = mix(from, to, P.getX(i) + 0.5); P.setXY(i, x, mix(low, top(x), P.getY(i) + 0.5)); }
    parts.push([g.translate(0, 0, deep / 2).rotateY(back * Math.PI), FIELD]);
  }
  parts.push([box(T, 2 * w, 0.1, deep - 0.01, 0, HIGH + 0.05, 0), FIELD]);
}

/** Returns { stone, iron: geometries, solid: [x, z, length along x, radius] }. */
export function portal(T, { x: seed, main, lamps, open, courses }) {
  const stone = [], iron = [], x = open / 2 + PILLAR / 2, top = main ? HIGH + 0.35 : HIGH + 0.15;
  for (const s of [-1, 1]) {
    const wide = main ? PILLAR - INNER : PILLAR, at = s * (x + (PILLAR - wide) / 2);
    stack(T, stone, at, wide, THICK, top, courses ?? Math.round(top / 0.4), s);
    if (main) stack(T, stone, s * (open / 2 + INNER / 2), INNER, THICK - 2 * BACK, HIGH, 7, 3 * s);
    capital(T, stone, at, wide, top);
  }
  if (main) {
    const half = x + PILLAR / 2 + 0.25, foot = top + 0.2, rise = 1.0;
    gable(T, stone, open, foot, half, rise);
    const long = Math.hypot(half, rise), a = Math.atan2(rise, half);
    for (const s of [-1, 1]) for (const [t, d, c, up] of [[0.13, 0.2, STONE[7], 0], [0.1, 0.34, CORNICE, 0.115], [0.02, 0.4, '#4c5450', 0.175]]) { // mouldings, and a sheet of metal against the rain
      const more = (up + t / 2) * Math.tan(a); // so that both sides meet at the top
      stone.push([new T.BoxGeometry(long + more, t, THICK + d, parted(long), 1, 1).translate((-s * more) / 2, up, 0).rotateZ(-s * a).translate((s * half) / 2, foot + rise / 2 + 0.02, 0), c]);
    }
    for (const [w, h, y, d] of [[0.13, 0.62, 0.3, 0.13], [0.42, 0.13, 0.42, 0.12]]) stone.push([new T.BoxGeometry(w, h, d, parted(w), parted(h), 1).translate(0, foot + rise + 0.12 + y, 0), '#67645a']); // the cross
  }
  if (lamps) for (const s of [-1, 1]) {
    const y = top + 0.2;
    iron.push([cyl(T, 0.05, 0.16, 0.12, 8, s * x, y + 0.06, 0), IRON], [cyl(T, 0.025, 0.025, 0.2, 6, s * x, y + 0.2, 0), IRON], [cyl(T, 0.2, 0.07, 0.16, 10, s * x, y + 0.36, 0), IRON], [cyl(T, 0.06, 0.2, 0.08, 10, s * x, y + 0.48, 0), IRON], [new T.SphereGeometry(0.045, 6, 5).translate(s * x, y + 0.56, 0), IRON]);
  }
  const shut = main || lamps, solid = [[-x, 0, PILLAR, THICK / 2], [x, 0, PILLAR, THICK / 2]];
  for (const s of [-1, 1]) {
    const leaf = gate(T, open / 2 - 0.02);
    // Shut: in the opening. Open: turned inwards, against the inside of the pillar.
    for (const [g, c] of leaf) iron.push([shut ? g.translate((s * open) / 4, 0, -0.1) : g.rotateY(Math.PI / 2).translate(s * (open / 2 - 0.05), 0, -THICK / 2 - open / 4), c]);
  }
  if (shut) solid.push([0, -0.1, open, 0.05]);
  return { stone: weather(model(T, stone), seed), iron: model(T, iron), solid };
}

/** One wing: bars, bands and a row of arches along the top, as in the main portal. */
function gate(T, w) {
  const parts = [], bars = Math.round(w / 0.125), high = HIGH - 0.08;
  for (const y of [0.1, 0.42, high - 0.42, high - 0.27, high]) parts.push([box(T, w, 0.03, 0.022, 0, y, 0), IRON]);
  for (let i = 0; i <= bars; i++) { const x = -w / 2 + (w * i) / bars, edge = i === 0 || i === bars; parts.push([box(T, edge ? 0.04 : 0.018, edge ? high : high - 0.34, edge ? 0.04 : 0.018, x, edge ? high / 2 : (high - 0.34) / 2 + 0.08, 0), IRON]); }
  for (let i = 0; i < bars; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / bars, r = w / bars / 2;
    parts.push([new T.TorusGeometry(r * 0.94, 0.008, 4, 8, Math.PI).translate(x, high - r - 0.02, 0), IRON], [new T.TorusGeometry(r * 0.6, 0.008, 4, 10).translate(x, high - 0.345, 0), IRON], [new T.TorusGeometry(r * 0.7, 0.008, 4, 10).translate(x, 0.26, 0), IRON]);
    for (const s of [-1, 1]) parts.push([box(T, 0.012, 0.2, 0.012, x + s * r * 0.94, high - 0.17, 0), IRON]);
  }
  return parts;
}

/** The tablet of marble, with its text in worn red. */
export function lettering(T) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 512; c.height = 240;
  g.fillStyle = '#b5a49c'; g.fillRect(0, 0, 512, 240);
  for (let i = 0; i < 260; i++) { const v = Math.sin(i * 91.7) * 43758.5, u = v - Math.floor(v), w = Math.sin(i * 17.3) * 9631.7, q = w - Math.floor(w); g.fillStyle = `rgba(${u < 0.5 ? '90,78,62' : '215,205,190'},0.07)`; g.beginPath(); g.ellipse(u * 512, q * 240, 10 + 40 * q, 5 + 18 * u, u * 3, 0, 7); g.fill(); }
  g.fillStyle = '#6b4236'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 78px "Times New Roman", "Liberation Serif", Tinos, serif';
  g.fillText('TÄNK', 256, 72, 260); g.fillText('PÅ DÖDEN', 256, 172, 440);
  g.fillStyle = '#23211f'; for (const x of [28, 484]) { g.beginPath(); g.arc(x, 122, 11, 0, 7); g.fill(); }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const mesh = new T.Mesh(new T.PlaneGeometry(1.3, 0.6).translate(0, HIGH + 0.44, THICK / 2 - BACK + 0.025), new T.MeshLambertMaterial({ map }));
  mesh.name = 'think-of-death';
  return mesh;
}
