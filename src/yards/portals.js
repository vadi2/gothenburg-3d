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
const STONE = ['#998a77', '#a39480', '#ab9d8a', '#938371', '#a08f79'], IRON = '#17181a';

/** Blocks with a rounded edge between them: every course is a box, with a narrower one in the joint. */
function pillar(T, parts, x, high, courses = Math.round(high / 0.42)) {
  const h = high / courses;
  parts.push([box(T, PILLAR - 0.05, high + 0.5, THICK - 0.05, x, high / 2 - 0.25, 0), '#6b6052']);
  for (let i = 0; i < courses; i++) parts.push([box(T, PILLAR, h - 0.03, THICK, x, (i + 0.5) * h, 0), STONE[(i * 3 + (x > 0 ? 1 : 0)) % STONE.length]]);
  parts.push([box(T, PILLAR + 0.12, 0.09, THICK + 0.12, x, high + 0.045, 0), STONE[1]], [box(T, PILLAR + 0.26, 0.11, THICK + 0.26, x, high + 0.145, 0), STONE[2]]);
}

/** Returns { stone, iron: geometries, solid: [x, z, length along x, radius] }. */
export function portal(T, { main, lamps, open, courses }) {
  const stone = [], iron = [], x = open / 2 + PILLAR / 2, top = main ? HIGH + 0.35 : HIGH + 0.15;
  for (const s of [-1, 1]) pillar(T, stone, s * x, top, courses);
  if (main) {
    stone.push([box(T, open + 0.1, 0.5, THICK - 0.12, 0, top + 0.02, 0), STONE[1]]); // the lintel
    const half = x + PILLAR / 2 + 0.6, foot = top + 0.2, rise = 1.08;
    const field = new T.Shape([[-half + 0.3, 0], [half - 0.3, 0], [0, rise - 0.08]].map((p) => new T.Vector2(...p)));
    stone.push([new T.ExtrudeGeometry(field, { depth: THICK - 0.14, bevelEnabled: false }).translate(0, foot, -(THICK - 0.14) / 2), STONE[2]]);
    const long = Math.hypot(half, rise), a = Math.atan2(rise, half);
    for (const s of [-1, 1]) for (const [t, d, c, up] of [[0.13, 0.2, STONE[0], 0], [0.1, 0.34, STONE[3], 0.115], [0.02, 0.4, '#4c5450', 0.175]]) { // mouldings, and a sheet of metal against the rain
      const more = (up + t / 2) * Math.tan(a); // so that both sides meet at the top
      stone.push([new T.BoxGeometry(long + more, t, THICK + d).translate((-s * more) / 2, up, 0).rotateZ(-s * a).translate((s * half) / 2, foot + rise / 2 + 0.02, 0), c]);
    }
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
  return { stone: model(T, stone), iron: model(T, iron), solid };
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
  g.fillStyle = '#b3a794'; g.fillRect(0, 0, 512, 240);
  for (let i = 0; i < 260; i++) { const v = Math.sin(i * 91.7) * 43758.5, u = v - Math.floor(v), w = Math.sin(i * 17.3) * 9631.7, q = w - Math.floor(w); g.fillStyle = `rgba(${u < 0.5 ? '90,78,62' : '215,205,190'},0.07)`; g.beginPath(); g.ellipse(u * 512, q * 240, 10 + 40 * q, 5 + 18 * u, u * 3, 0, 7); g.fill(); }
  g.fillStyle = '#74382c'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 78px "Times New Roman", "Liberation Serif", Tinos, serif';
  g.fillText('TÄNK', 256, 72, 260); g.fillText('PÅ DÖDEN', 256, 172, 440);
  g.fillStyle = '#23211f'; for (const x of [28, 484]) { g.beginPath(); g.arc(x, 122, 11, 0, 7); g.fill(); }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const mesh = new T.Mesh(new T.PlaneGeometry(1.5, 0.7).translate(0, HIGH + 0.83, (THICK - 0.14) / 2 + 0.03), new T.MeshLambertMaterial({ map }));
  mesh.name = 'think-of-death';
  return mesh;
}
