// What single walls carry that no other house has: paintings, an outside stair, a hotel's balconies and awnings, black slabs, bars before glass. A look asks for
// it with `art`, a list of { kind, to: only walls that face this way, [east, north], skip: not those, near: only the wall within 4 m of this point, [east, north],
// away: only walls that look away from this point in the yard, [east, north],
// part: only this stretch of the wall, [from, to] as parts of its length, min: on walls of so many metres, not only from 4 m on, max: only up to so many,
// corners: only walls where the house turns away at so many ends, 1 or 2,
// win: for a balcony or roundbay in place of `m`, before this window of the wall, 1 the leftmost, and on the very floors of a STONE house's windows; not with `part`,
// drop: heights count from so many metres below the house's own zero, `base` in extrude.js: for a front at the foot of a slope }.
// All of it is flat pieces in the mesh of the walls, so it costs no draw calls. The pictures are our own.
import { AVENYN } from './avenyn-art.js';
import { JOHANNA } from './johanna-art.js';
import { SODRA_VIKTORIAGATAN } from './sodra-viktoriagatan-art.js';
import { VARNAMO } from './varnamo-art.js';
import { MOAT } from './stora-nygatan-art.js';
import { MOATSIDE } from './drottninggatan-art.js';
import { OPALEN } from './opalen-art.js';
import { EVEN } from './even-art.js';
import { VIOLET } from './violet-office-art.js';
import { BAGAREGARDEN } from './bagaregarden-art.js';
import { HEDEN_SIDE } from './engelbrektsgatan-art.js';
import { FRISKVADER } from './friskvader-art.js';
import { SKF } from './skf-art.js';
import { MARGARINE } from './margarine-art.js';
import { SKANE } from './skanegatan-art.js';
import { LORENS } from './lorensbergsgatan-art.js';
import { TOLTORP_SCHOOL } from './toltorp-school-art.js';
import { BOSGARDEN } from './bosgarden-art.js';
import { STURE } from './stureplatsen-art.js';
import { HAMNKANAL } from './stora-hamnkanalen-art.js';
import { KRON } from './kronhusparken-art.js';
import { FAIR } from './fair-hall.js';
import { BRUNNSPARKEN } from './brunnsparken-art.js';
import { KUNGSHOJD } from './kungshojd-art.js';
import { SODRA } from './sodra-vagen-art.js';
import { TORPA_SCHOOL } from './torpa-school.js';
import { ANAS } from './anas-art.js';
import { KVILLETORGET } from './bramaregarden-art.js';
import { BANERS } from './banersgatan-art.js';
import { JAKOBSDAL } from './jakobsdal-art.js';
import { JATTESTEN } from './jattesten-art.js';
import { GARDA } from './garda-art.js';
import { DEPOT } from './depot-art.js';
import { OLSKROKEN } from './olskroken-art.js';
import { SVANGATAN } from './svangatan-art.js';
import { RENEN } from './renen-art.js';
import { GULDHEDEN } from './guldheden-art.js';
import { BIFROST } from './bifrost-art.js';
import { WORKS } from './grimmered-works-art.js';
import { RYA } from './rya-art.js';
import { GODHEM } from './godhems-art.js';
import { BORGEN } from './borgen-art.js';
import { FIXFABRIKEN } from './fixfabriken-art.js';
import { SPANJOLETTEN } from './spanjoletten-art.js';
import { MAJNABBE } from './majnabbe-art.js';
import { KARL_GUSTAV } from './karl-gustavsgatan-art.js';
import { PARKING } from './parking-art.js';
import { DRAGSPEL } from './dragspelsgatan-art.js';
import { FROLUNDA } from './frolunda-art.js';
import { GOTABERG } from './gotabergsgatan-art.js';
import { CHECKS } from './kungsportsplatsen-art.js';
import { KAGGELED } from './kaggeledstorget-art.js';
import { VARVADER } from './varvaderstorget-art.js';
import { KORTEDALA } from './kortedala-art.js';
import { STIGBERG } from './stigbergstorget-art.js';
import { VOLRAT } from './volrat-tower.js';
import { KLIPPAN_FRONT } from './klippan-front-art.js';
import { LAMELLA, MODERN, PLAIN, F_BRICK, F_RAISED } from '../styles.js';
import { hash01 } from '../../core/geo.js';
import { glassbow, french, front, loggia } from './tower-fronts.js';
import { gallery } from './eriksberg-fronts.js';
import { DOOR_SHIFT } from '../styles.js';

/** One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres. `piece`: of a row that ../stepped-rows.js has cut, down to one garage. `gates`: openings in it, [from, to, half width, top]. `mapped`: the doors of the map, from s0 to s1, in parts of the wall.
 * `ground(s)`: how high it lies at the part `s` of the wall and `before(s, out)` so many metres before it, `sunk(s)`: how far below the ground floor the door there stands, `deep(s)`: tells the shader; `sober`: added to the floors where the house has no moulding (SOBER in styles.js); `turns`: does the house turn away at the start and at the end, or meet another part of itself. */
export function wallArt(t, list, w) {
  const { ax, ay, ux, uy, L, col } = w, nx = uy, ny = -ux;
  for (const a of list) {
    if (a.to && nx * a.to[0] + ny * a.to[1] < 0.9) continue;
    if (a.skip && nx * a.skip[0] + ny * a.skip[1] > 0.9) continue;
    if (a.near && Math.hypot(ax + (ux * L) / 2 - a.near[0], ay + (uy * L) / 2 - a.near[1]) > 4) continue;
    if (a.away && nx * (ax + (ux * L) / 2 - a.away[0]) + ny * (ay + (uy * L) / 2 - a.away[1]) < 0) continue;
    if (L < (w.piece ? 2.6 : a.min ?? 4) || L > (a.max ?? Infinity)) continue;
    if (a.corners && w.turns.filter(Boolean).length !== a.corners) continue;
    t.setDepth(0);
    const here = a.drop ? { ...w, base: w.base - a.drop, foot: w.foot + a.drop, eaves: w.eaves + a.drop } : w;
    const one = a.part ? { ...here, ax: ax + ux * L * a.part[0], ay: ay + uy * L * a.part[0], L: L * (a.part[1] - a.part[0]), gates: [] } : here;
    KINDS[a.kind](tools(t, one), a.win ? { ...a, m: ((a.win - 0.5) * L) / (w.bays || 1), level: storeyOf(w) } : a, one);
  }
  t.setNormal(nx, 0, -ny); t.setColor(col);
}

/** How high the floor of storey `k` lies on a wall of STONE, 0 for the ground floor: that one is higher than the others in facade-shader.js. */
const storeyOf = ({ eaves, floors }) => {
  const first = Math.min(4, (eaves / floors) * 1.25);
  return (k) => (k ? first + ((k - 1) * (eaves - first)) / (floors - 1) : 0);
};

/** Pens for flat pieces on one wall, in metres along it and up. kiosks.js draws with them too. */
export function tools(t, { ax, ay, ux, uy, base, cap, L, eaves }) {
  const nx = uy, ny = -ux;
  const at = (u, y, out, tu = 1, tv = 1, tl = 2, te = 9) => t.vert(ax + ux * u + nx * out, base + y, -(ay + uy * u + ny * out), tu, tv, tl, te);
  const seed = Math.floor(hash01(ax * 7 + ay * 13) * 256); // no two walls have the same stains
  let laid = false, wraps = false; // brick, plaster and marble need their place on the wall, paint does not; brick and plaster also go round the corners of a box
  const paint = (hex) => { laid = wraps = false; t.setColor(cap.set(hex)); t.setFac(PLAIN, 0, 1, F_RAISED); };
  /** Bare brick, for `flat` and `quad`. */
  const brick = (hex) => { laid = wraps = true; t.setColor(cap.set(hex)); t.setFac(LAMELLA | (15 << 4), 0, 1, F_RAISED | F_BRICK); };
  /** Plaster or rough stone, for `flat` and `quad`: with a grain, streaks and shade, but no cornice, pipe or peeling paint. */
  const plaster = (hex) => { laid = wraps = true; t.setColor(cap.set(hex)); t.setFac(LAMELLA | (15 << 4), seed, 1, F_RAISED); };
  /** Polished slabs with veins and thin joints, for `flat`, `quad` and the front of a `box` (its sides stay one plain tone); the shader reads the bits for a door as this. */
  const marble = (hex) => { laid = true; wraps = false; t.setColor(cap.set(hex)); t.setFac(LAMELLA | (15 << 4), seed, 1, F_RAISED | (1 << DOOR_SHIFT)); };
  const front = () => t.setNormal(nx, 0, -ny);
  const quad = (p, out) => { front(); for (const [u, y] of p) laid ? at(u, y, out, u, y, L, eaves) : at(u, y, out); t.quad(); };
  /** A piece that is seen from behind, `out` metres off the wall, its corners against the clock from there. */
  const back = (p, out) => { t.setNormal(-nx, 0, ny); for (const [u, y] of p) laid ? at(u, y, out, -u, y, L, eaves) : at(u, y, out); t.quad(); };
  const flat = (a, b, y0, y1, out) => quad([[a, y0], [b, y0], [b, y1], [a, y1]], out);
  /** Glass as in an office window, or as in a shop's with `seed` SHOP_PANE. */
  const pane = (a, b, y0, y1, out, hex = '#3a4144', seed = 200) => { t.setColor(cap.set(hex)); t.setFac(MODERN, seed, 1, 0); front(); at(a, y0, out, 0.3, 0.6, 3, 3); at(b, y0, out, 2.7, 0.6, 3, 3); at(b, y1, out, 2.7, 2.4, 3, 3); at(a, y1, out, 0.3, 2.4, 3, 3); t.quad(); };
  /** The same at the side of a box that ends at `u`, from `from` to `out` metres off the wall; `s`: 1 for its far side, -1 for the near one. */
  const cheek = (u, s, y0, y1, from, out, hex = '#3a4144') => {
    const v = u + 0.02 * s, [p, q] = s < 0 ? [from, out] : [out, from];
    t.setColor(cap.set(hex)); t.setFac(MODERN, 200, 1, 0); t.setNormal(ux * s, 0, -uy * s);
    at(v, y0, p, 0.3, 0.6, 3, 3); at(v, y0, q, 2.7, 0.6, 3, 3); at(v, y1, q, 2.7, 2.4, 3, 3); at(v, y1, p, 0.3, 2.4, 3, 3); t.quad();
  };
  /** A box on the wall from `from` to `out` metres off it, without its back. */
  const box = (a, b, y0, y1, out, from = 0) => {
    flat(a, b, y0, y1, out);
    t.setNormal(0, 1, 0); at(a, y1, out); at(b, y1, out); at(b, y1, from); at(a, y1, from); t.quad();
    t.setNormal(0, -1, 0); at(b, y0, out); at(a, y0, out); at(a, y0, from); at(b, y0, from); t.quad();
    const side = (u, y, o, along) => (wraps ? at(u, y, o, along, y, L, eaves) : at(u, y, o)), deep = out - from; // its courses go on from those in front
    t.setNormal(-ux, 0, uy); side(a, y0, from, a - deep); side(a, y0, out, a); side(a, y1, out, a); side(a, y1, from, a - deep); t.quad();
    t.setNormal(ux, 0, -uy); side(b, y0, out, b); side(b, y0, from, b + deep); side(b, y1, from, b + deep); side(b, y1, out, b); t.quad();
  };
  return { t, at, ux, uy, paint, brick, plaster, marble, quad, back, flat, pane, cheek, box, nx, ny };
}

const BLOOMS = [['#6b4a9c', '#8d6fc0', '#3f2f6e'], ['#3f62a8', '#6f93cf', '#29417a'], ['#e9e6ee', '#cfcbe0', '#8a7fb0'], ['#9a5fae', '#c08fd0', '#5f3578']], LEAF = ['#4a6b4f', '#34563f', '#6d8a5c'];

const KINDS = {
  ...KLIPPAN_FRONT,
  ...VOLRAT,
  ...JATTESTEN, ...KAGGELED, ...KORTEDALA, ...STIGBERG, ...VARVADER, ...KARL_GUSTAV, ...SODRA_VIKTORIAGATAN, ...DRAGSPEL, ...FROLUNDA,
  ...AVENYN, ...JOHANNA, ...VARNAMO, ...MOAT, ...MOATSIDE, ...OPALEN, ...EVEN, ...VIOLET, ...HEDEN_SIDE, ...GOTABERG, ...CHECKS, ...SKANE, ...TOLTORP_SCHOOL, ...BOSGARDEN, ...LORENS, ...STURE, ...HAMNKANAL, ...KRON, ...FAIR, ...BRUNNSPARKEN, ...SODRA, ...KUNGSHOJD, ...TORPA_SCHOOL, ...BIFROST, ...WORKS, ...GULDHEDEN, ...RYA,
  /** The whole wall in plaster, and from 2 m up a round field full of flowers. */
  flowers({ paint, plaster, quad, flat }, { wall, seed }, { L, eaves }) {
    const y0 = 2, y1 = eaves - 0.35, cy = (y0 + y1) / 2, ry = (y1 - y0) / 2, cx = L / 2, rx = Math.min(L / 2 - 0.4, ry * 1.25), H = (k) => hash01(seed * 97 + k);
    plaster(wall); flat(0, L, -0.4, eaves, 0.02);
    const N = 28, oval = (i, k) => [cx + Math.cos((i / N) * Math.PI * 2) * rx * k, cy + Math.sin((i / N) * Math.PI * 2) * ry * k];
    paint('#2e3a5c'); for (let i = 0; i < N / 2; i++) quad([oval(i, 1), oval(i + 1, 1), oval(N - i - 1, 1), oval(N - i, 1)], 0.03);
    const inside = (k) => { const a = H(k) * Math.PI * 2, r = Math.sqrt(H(k + 500)); return [cx + Math.cos(a) * rx * r * 0.86, cy + Math.sin(a) * ry * r * 0.86]; };
    for (let i = 0; i < 46; i++) { const [u, y] = inside(i), a = H(i + 70) * Math.PI * 2, l = 0.35 + 0.35 * H(i + 140), c = Math.cos(a), s = Math.sin(a); paint(LEAF[i % 3]); quad([[u - c * l, y - s * l], [u + s * l * 0.3, y - c * l * 0.3], [u + c * l, y + s * l], [u - s * l * 0.3, y + c * l * 0.3]], 0.04); }
    for (let i = 0; i < 26; i++) {
      const [u, y] = inside(i + 900), R = 0.3 + 0.55 * H(i + 210) ** 2, [a, b, c] = BLOOMS[Math.floor(H(i + 330) * 4)], n = 5 + (i % 3), turn = H(i + 410) * 6, out = 0.05 + i * 0.0015;
      for (const [k, hex, d] of [[1, a, 0], [0.66, b, 0.5]]) { paint(hex); for (let q = 0; q < n; q++) { const v = turn + ((q + d) / n) * Math.PI * 2, x = Math.cos(v) * R * k, z = Math.sin(v) * R * k, W = 0.42; quad([[u, y], [u + x * 0.6 + z * W, y + z * 0.6 - x * W], [u + x, y + z], [u + x * 0.6 - z * W, y + z * 0.6 + x * W]], out + (k < 1 ? 0.0007 : 0)); } }
      paint(c); const r = R * 0.2; quad([[u - r, y], [u, y - r], [u + r, y], [u, y + r]], out + 0.0012);
    }
  },
  ...BAGAREGARDEN, ...SKF, ...MARGARINE, ...ANAS, ...KVILLETORGET, ...SVANGATAN, ...RENEN, ...BANERS, ...GARDA, ...DEPOT, ...OLSKROKEN, ...GODHEM, ...BORGEN, ...FIXFABRIKEN, ...SPANJOLETTEN, ...PARKING, ...MAJNABBE, ...JAKOBSDAL,
  ...FRISKVADER,
  /** Straight flight of steel up along the wall to a door on the first floor. */
  stair({ paint, flat, quad, box }, { hex }, { L, eaves, floors }) {
    const top = eaves / floors, n = Math.round(top / 0.18), run = Math.min(L - 1.7, n * 0.25), a = 0.2, b = a + run, W = 1.05;
    paint('#4b2c24'); flat(b + 0.2, b + 1.1, top, Math.min(top + 2.05, eaves - 0.2), 0.03);
    paint(hex); box(b, b + 1.3, top - 0.12, top, W);
    for (let i = 0; i < n; i++) { const u = a + (run * i) / n, y = (top * (i + 1)) / n; box(u, u + run / n + 0.04, y - 0.05, y, W, 0.05); }
    for (const [y0, y1] of [[-0.24, 0.02], [0.5, 0.53], [0.92, 0.98]]) { quad([[a, y0], [b, top + y0], [b, top + y1], [a, y1]], W + 0.03); box(b, b + 1.3, top + y0, top + y1, W + 0.03, W); }
    for (let i = 0; i <= 6; i++) { const u = a + (run * i) / 6, y = (top * i) / 6; box(u - 0.02, u + 0.02, y, y + 0.95, W + 0.03, W); }
    box(b + 1.24, b + 1.3, -0.3, top + 0.95, W, W - 0.06);
  },
  /** Two arched doorways lit from inside, striped awnings beside them, and a balcony over the middle on the first and the second floor. */
  hotel({ t, at, paint, flat, pane, box, nx, ny }, a, { L, eaves, floors, bays, cap }) {
    const bw = L / bays, mid = L / 2, street = Math.min(4, (eaves / floors) * 1.25), fh = (eaves - street) / (floors - 1);
    for (const y of [street, street + fh]) {
      paint('#cfc8c6'); box(mid - bw * 1.4, mid + bw * 1.4, y - 0.18, y, 0.95);
      paint('#25282b'); for (const h of [0.08, 0.92]) box(mid - bw * 1.38, mid + bw * 1.38, y + h, y + h + 0.05, 0.92, 0.87);
      for (let u = mid - bw * 1.38; u < mid + bw * 1.38; u += 0.16) flat(u, u + 0.025, y + 0.08, y + 0.92, 0.9);
    }
    for (const m of [mid - bw * 0.9, mid + bw * 0.9]) {
      const r = 1.05, spring = 2.35, arc = (q, i) => [m - Math.cos((i / 10) * Math.PI) * q, spring + Math.sin((i / 10) * Math.PI) * q];
      const half = (q, out) => { t.setNormal(nx, 0, -ny); for (let i = 0; i < 5; i++) { for (const [u, y] of [arc(q, 10 - i), arc(q, 9 - i), arc(q, i + 1), arc(q, i)]) at(u, y, out); t.quad(); } };
      paint('#d8d0cc'); flat(m - r - 0.28, m + r + 0.28, 0, spring, 0.05); half(r + 0.28, 0.05);
      paint('#d9b27a'); half(r, 0.06); pane(m - r, m + r, 0.05, spring, 0.06);
      paint('#4a3428'); for (const u of [-r, -0.05, r - 0.1]) flat(m + u, m + u + 0.1, 0.05, spring, 0.07); flat(m - r, m + r, spring - 0.06, spring + 0.06, 0.075);
    }
    for (let b = 0; b < bays; b++) {
      const m = (b + 0.5) * bw; if (Math.abs(m - mid) < bw * 1.6) continue;
      const w = bw * 0.84, n = 8, y1 = 3.15, y0 = 2.45, out = 1;
      for (let i = 0; i < n; i++) {
        const u0 = m - w / 2 + (w * i) / n, u1 = u0 + w / n; paint(i % 2 ? '#e6e0d6' : '#7a3b40');
        for (const s of [1, -1]) { t.setNormal(nx * 0.57 * s, 0.82 * s, -ny * 0.57 * s); const p = [[u0, y0, out], [u1, y0, out], [u1, y1, 0.04], [u0, y1, 0.04]]; if (s < 0) p.reverse(); for (const [u, y, d] of p) at(u, y, d - (s < 0 ? 0.01 : 0)); t.quad(); }
        flat(u0, u1, y0 - 0.2, y0, out);
      }
    }
  },
  /** A long painted view of a harbour town between the floors: sky, rows of gables, ships, water. */
  frieze({ paint, flat, quad }, a, { L, eaves, floors }) {
    const street = Math.min(4, (eaves / floors) * 1.25), y0 = street - 0.05, H = 0.8, u0 = 0.35, u1 = L - 0.35, h = (k) => hash01(k * 3.7 + 5), Y = (v) => y0 + v * H;
    paint('#b9a58c'); flat(u0 - 0.06, u1 + 0.06, y0 - 0.06, y0 + H + 0.06, 0.02);
    paint('#c9d0cf'); flat(u0, u1, y0, y0 + H, 0.025); paint('#8fa3ad'); flat(u0, u1, y0, Y(0.3), 0.027);
    for (let u = u0 + 0.05, k = 0; u < u1 - 0.7; k++) {
      const w = 0.28 + 0.35 * h(k), top = 0.5 + 0.22 * h(k + 60);
      paint(['#b07465', '#c39a86', '#9aa0a0', '#a9614f', '#c7b49c', '#7f8f98'][Math.floor(h(k + 20) * 6)]); flat(u, u + w, Y(0.28), Y(top), 0.029);
      paint(k % 3 ? '#8a5348' : '#6f7a80'); quad([[u - 0.02, Y(top)], [u + w + 0.02, Y(top)], [u + w * 0.62, Y(top + 0.13)], [u + w * 0.38, Y(top + 0.13)]], 0.03);
      if (k % 9 === 4) { paint('#7f8f98'); quad([[u + w * 0.3, Y(top)], [u + w * 0.7, Y(top)], [u + w * 0.52, Y(0.97)], [u + w * 0.48, Y(0.97)]], 0.031); }
      u += w + (h(k + 40) > 0.8 ? 0.35 : 0.01);
    }
    for (let k = 0, n = Math.floor((u1 - u0) / 2.6); k < n; k++) {
      const m = u0 + 1 + k * 2.6 + h(k + 90), b = 0.32 + 0.2 * h(k + 95);
      paint('#5b4238'); quad([[m - b * 0.8, Y(0.1)], [m + b * 0.8, Y(0.1)], [m + b, Y(0.22)], [m - b, Y(0.22)]], 0.033);
      paint('#e2dccd'); quad([[m - b * 0.6, Y(0.25)], [m - 0.02, Y(0.25)], [m - 0.02, Y(0.8)], [m - b * 0.2, Y(0.6)]], 0.034); quad([[m + 0.02, Y(0.25)], [m + b * 0.6, Y(0.25)], [m + b * 0.3, Y(0.55)], [m + 0.02, Y(0.72)]], 0.034);
    }
  },
  /** The leaves of a black folding gate, pushed aside at both ends of a passage. */
  lattice({ paint, quad, flat }, a, { L, base, gates }) {
    for (const [s0, s1, , y] of gates) {
      const top = Math.min(3, y - base) - 0.05, W = 0.55, n = Math.round(top / 0.45);
      paint('#1c1d1f');
      for (const u of [s0 * L, s1 * L - W]) {
        for (const x of [0, W / 2, W]) flat(u + x - 0.015, u + x + 0.015, 0.02, top, 0.03);
        for (let i = 0; i < n; i++) { const v = (top * i) / n, h = top / n; quad([[u, v], [u + 0.03, v], [u + W, v + h], [u + W - 0.03, v + h]], 0.035); quad([[u + W - 0.03, v], [u + W, v], [u + 0.03, v + h], [u, v + h]], 0.035); }
      }
    }
  },
  /** The first `wide` metres of the wall in black slabs, two floors high: a shop front of glass and one large square window. */
  slabs({ paint, flat, pane, box }, { wide }, { eaves, floors }) {
    const street = Math.min(4, (eaves / floors) * 1.25), top = street + (eaves - street) / (floors - 1), m = wide / 2;
    paint('#14161a'); flat(0, wide, -0.4, top, 0.04);
    paint('#3b434f'); for (let y = 0; y < top - 0.1; y += 0.8) for (let i = 0; i < 6; i++) flat((wide * i) / 6 + 0.012, (wide * (i + 1)) / 6 - 0.012, y + 0.012, Math.min(top, y + 0.8) - 0.012, 0.045);
    paint('#14161a'); box(-0.02, wide + 0.02, top, top + 0.1, 0.14);
    paint('#e4e2dc'); flat(m - 1.3, m + 1.3, street + 0.35, street + 2.75, 0.06); pane(m - 1.17, m + 1.17, street + 0.48, street + 2.62, 0.065);
    pane(0.45, m + 0.9, 0.35, 3, 0.06); pane(m + 1.05, wide - 0.45, 0.05, 3, 0.06); paint('#9ea3a6'); for (const u of [0.45, m - 0.7, m + 0.9, m + 1.05, wide - 0.49]) flat(u, u + 0.04, 0.05, 3, 0.07);
  },
  /** Thin upright bars before the glass, under the wide edge of the roof. */
  bars({ paint, flat, box }, { hex, every }, { L, eaves, floors }) {
    const top = eaves - 0.1, n = Math.round(L / every);
    paint('#3b414d'); box(0, L, eaves / floors - 0.18, eaves / floors + 0.18, 0.1);
    paint(hex); for (let i = 0; i <= n; i++) { const u = Math.min(L - 0.05, Math.max(0.05, (L * i) / n)); box(u - 0.035, u + 0.035, 0.05, top, 0.32, 0.08); }
  },
  /** Every floor above the shops anew: a wall (`wall2` from the part `split` of its length on) with windows of one size, one every `every` metres or two `pair` apart, `bars` panes wide; `band`: [height, colour] of a strip under the eaves, the floors then share what is left; `brick`: laid in brick, `sheet`: of smooth sheet, `marble`: faced with slabs of it, else plaster; `only`: [from, to] of the floors, the ground floor is 0; `panel`: colour of a field under each window; `awning`: of a blind before it; `bands`: colour of thin courses of brick in every floor; `clear`: with a flat `glass`, one window in so many (2 or more) is a real pane, shifted by one from bay to bay and floor to floor; `post`: only with `pair`: colour of a post between the two of each pair and of a belt at every floor. */
  grid({ t, at, paint, brick, plaster, marble, flat, pane, box, nx, ny }, a, { L, eaves, floors }) {
    const top = eaves - (a.band?.[0] ?? 0), fh = top / floors, n = Math.max(1, Math.round(L / a.every)), bw = L / n, cut = a.wall2 ? Math.round(n * a.split) * bw : L, f = 0.09;
    const lay = a.brick ? brick : a.sheet ? paint : a.marble ? marble : plaster, [k0, k1] = a.only ?? [1, floors], low = k0 * fh, high = k1 === floors ? eaves : k1 * fh;
    lay(a.wall); flat(0, cut, low, high, 0.02);
    if (a.bands) { lay(a.bands); for (let y = low + 0.3; y < high - 0.2; y += 0.6) flat(0, L, y, y + 0.17, 0.03); }
    if (cut < L) { lay(a.wall2); flat(cut, L, low, high, 0.02); }
    if (a.joints) { paint(a.joints); for (let i = 1; i < n; i++) flat(i * bw - 0.03, i * bw + 0.03, fh, eaves, 0.03); for (let k = 1; k < floors; k++) flat(0, L, k * fh - 0.03, k * fh + 0.03, 0.03); }
    if (a.pier) { paint(a.pier); for (let i = 0; i <= n; i++) box(Math.max(0, i * bw - 0.28), Math.min(L, i * bw + 0.28), low, high - 0.3, 0.12); }
    for (let k = k0; k < k1; k++) for (let i = 0; i < n; i++) for (const d of a.pair ? [-a.pair / 2, a.pair / 2] : [0]) {
      const u0 = (i + 0.5) * bw + d - a.w / 2, u1 = u0 + a.w, y0 = k * fh + (fh - a.h) * 0.45, y1 = y0 + a.h;
      if (u0 < 0.1 || u1 > L - 0.1) continue;
      paint(a.frame); flat(u0 - f, u1 + f, y0 - f, y1 + f, 0.05);
      if (a.glass && !(a.clear && (i + k + (d > 0 ? 1 : 0)) % a.clear === 0)) { paint(a.glass); flat(u0, u1, y0, y1, 0.07); } else pane(u0, u1, y0, y1, 0.07);
      if (a.bars) { paint(a.frame); for (let q = 1; q < a.bars; q++) { const u = u0 + (a.w * q) / a.bars; flat(u - 0.035, u + 0.035, y0, y1, 0.09); } }
      if (a.panel) { paint(a.panel); flat(u0, u1, y0, y0 + 0.55, 0.11); }
      if (a.awning) { paint(a.awning); for (const s of [1, -1]) { t.setNormal(nx * 0.6 * s, 0.8 * s, -ny * 0.6 * s); const p = [[u0, y1 - 0.45, 0.75], [u1, y1 - 0.45, 0.75], [u1, y1, 0.1], [u0, y1, 0.1]]; for (const [u, y, o] of s > 0 ? p : p.reverse()) at(u, y, o - (s < 0 ? 0.01 : 0)); t.quad(); } }
    }
    if (a.post) { // stone posts between the two windows of a pair, belts at every floor
      paint(a.post);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) * bw; box(u - 0.4, u + 0.4, low, high, 0.3); }
      for (let k = k0; k <= k1; k++) box(0, L, k * fh - 0.45, Math.min(eaves, k * fh + 0.45), 0.12);
    }
    if (a.band) { paint(a.band[1]); box(0, L, top, eaves, 0.1); }
    const c = a.canopy;
    if (c && nx * c.to[0] + ny * c.to[1] > 0.9) { const m = c.at ?? L / 2; paint('#d9d8d2'); box(m - c.w / 2 + 0.3, m + c.w / 2 - 0.3, fh - 0.25, fh + 0.05, 2.5); paint(c.hex); box(m - c.w / 2, m + c.w / 2, fh + 0.05, fh + 0.55, 2.8); }
  },
  /** `n` dark boxes of windows up the front, from the first floor to a little over the edge of the roof. */
  boxes({ paint, flat, pane, box }, { hex, n, w, out }, { L, eaves, floors }) {
    const fh = eaves / floors;
    for (let i = 0; i < n; i++) {
      const m = ((i + 0.5) * L) / n, a = m - w / 2, b = m + w / 2;
      paint(hex); box(a, b, fh, eaves + 0.9, out);
      for (let k = 1; k < floors; k++) { const y = k * fh + 0.75; pane(a + 0.15, b - 0.15, y, y + fh - 1.2, out + 0.02); paint(hex); for (const u of [m - w / 6, m + w / 6]) flat(u - 0.05, u + 0.05, y, y + fh - 1.2, out + 0.04); }
    }
  },
  /** A narrow bay of wood on the first floor, `at` metres from the start of the wall, or from its end, on a pointed foot and under a small turret. */
  bay({ paint, quad, pane, box }, { hex, at: from }, { L, eaves, floors }) {
    const m = from < 0 ? L + from : from, fh = eaves / floors, y = fh + 0.35, H = 2.7, w = 0.62, D = 0.65;
    paint(hex); box(m - w, m + w, y, y + H, D); box(m - w - 0.1, m + w + 0.1, y + H, y + H + 0.16, D + 0.1); box(m - w * 0.8, m + w * 0.8, y + H + 0.16, y + H + 0.6, D * 0.8); box(m - w * 0.45, m + w * 0.45, y + H + 0.6, y + H + 1.15, D * 0.5);
    box(m - w * 0.7, m + w * 0.7, y - 0.3, y, D * 0.7); box(m - w * 0.35, m + w * 0.35, y - 0.6, y - 0.3, D * 0.4);
    quad([[m - 0.28, y + H + 1.15], [m + 0.28, y + H + 1.15], [m + 0.04, y + H + 1.75], [m - 0.04, y + H + 1.75]], D * 0.3);
    for (const s of [-1, 0.06]) pane(m + s * (w - 0.08), m + (s + 0.94) * (w - 0.08), y + 0.75, y + H - 0.15, D + 0.015);
  },
  /** An iron balcony before the windows of floor `k`, in the middle of the wall or `m` metres from its start, or `y` metres up; `band` as high as that of the wall's `grid`. */
  balcony({ t, at, nx, ny, paint, box }, { hex, k, w, band = 0, m = 0, y: up, level, front }, { L, eaves, floors }) {
    const y = up ?? (level ? level(k) + 0.12 : (k * (eaves - band)) / floors), a = (m || L / 2) - w / 2, b = a + w, n = Math.round(w / 0.28);
    // The rail stands free, so it has a back as well.
    const rail = (u0, u1, y0, y1, out, from) => { box(u0, u1, y0, y1, out, from); t.setNormal(-nx, 0, ny); at(u1, y0, from); at(u0, y0, from); at(u0, y1, from); at(u1, y1, from); t.quad(); };
    paint(hex); box(a, b, y - 0.15, y, 1.1); rail(a, b, y + 0.92, y + 1, 1.1, 1.03);
    if (front) { paint(front); rail(a - 0.01, b + 0.01, y + 0.06, y + 0.9, 1.115, 1.02); paint(hex); } // a sheet before the bars
    for (let i = 0; i <= n; i++) { const u = a + ((w - 0.05) * i) / n; rail(u, u + 0.05, y, y + 0.92, 1.09, 1.04); }
    for (const u of [a, b - 0.05]) { box(u, u + 0.05, y + 0.92, y + 1, 1.03); for (const d of [0.22, 0.49, 0.76]) rail(u, u + 0.05, y, y + 0.92, d + 0.05, d); }
  },
  /** The front of a cinema of the 1920s: three high narrow windows between pilasters, a pale attic above, glass doors under a flat canopy. */
  cinema({ paint, plaster, flat, pane, box }, { wall, trim, attic, canopy }, { L, eaves }) {
    const top = eaves - attic, foot = 4.3, bw = L / 3, P = 0.42;
    plaster(wall); flat(0, L, -0.5, top, 0.02);
    for (let i = 0; i <= 3; i++) { const u = Math.min(Math.max(i * bw, P), L - P); box(u - P, u + P, foot + 0.5, top - 0.5, 0.28); }
    for (let i = 0; i < 3; i++) {
      const m = (i + 0.5) * bw, w = 0.62;
      paint(trim); flat(m - w - 0.13, m + w + 0.13, foot + 0.85, top - 0.85, 0.05); pane(m - w, m + w, foot + 0.98, top - 0.98, 0.07);
      paint(trim); flat(m - 0.03, m + 0.03, foot + 0.98, top - 0.98, 0.09);
      paint('#2f2b28'); flat(m - bw * 0.36, m + bw * 0.36, -0.5, 3.1, 0.05); for (const s of [-1, 0]) pane(m + s * bw * 0.34 + 0.04, m + (s + 1) * bw * 0.34 - 0.04, -0.3, 2.95, 0.07);
    }
    paint(trim); box(0, L, top - 0.5, top - 0.15, 0.35); box(0, L, top - 0.15, top, 0.55); box(0, L, foot + 0.2, foot + 0.5, 0.32);
    paint(canopy); box(0.5, L - 0.5, 3.35, 3.65, 1.5);
  },
  /** Part of the front goes on above the edge of the roof as a gable with a rounded top and a half-round window. */
  gable({ t, at, nx, ny, paint, quad, box, pane }, { hex, from, w, up, deep = 1.4 }, { eaves }) {
    const m = from + w / 2, r = w * 0.36, top = eaves + up - r, back = -deep;
    paint(hex); box(from, from + w, eaves - 0.3, eaves + up * 0.45, 0.1, back); box(m - r - 0.2, m + r + 0.2, eaves + up * 0.45, top, 0.1, back);
    for (let i = 0; i < 4; i++) { const p = (i / 4) * Math.PI / 2, q = ((i + 1) / 4) * Math.PI / 2, R = r + 0.2; box(m - Math.cos(q) * R - 0.02, m + Math.cos(q) * R + 0.02, top + Math.sin(p) * R, top + Math.sin(q) * R, 0.1, back); }
    // Its back, for whoever flies past: higher than the roof behind it.
    t.setNormal(-nx, 0, ny);
    for (const [a, b, y0, y1] of [[from, from + w, eaves, eaves + up * 0.45], [m - r - 0.2, m + r + 0.2, eaves + up * 0.45, top], [m - r * 0.8, m + r * 0.8, top, top + r * 0.8]]) { at(b, y0, back); at(a, y0, back); at(a, y1, back); at(b, y1, back); t.quad(); }
    pane(m - r * 0.85, m + r * 0.85, eaves + 0.3, eaves + 1.7, 0.115);
    paint('#8f9aa0'); quad([[m - r * 0.8, top - 0.1], [m + r * 0.8, top - 0.1], [m + r * 0.5, top + r * 0.6], [m - r * 0.5, top + r * 0.6]], 0.115);
  },
  /** Upright folds of pale sheet over the floors above the shops. */
  lamellas({ paint, flat, box }, { hex }, { L, eaves, floors }) {
    const y0 = eaves / floors, n = Math.round(L / 0.75);
    paint('#a4a7a6'); flat(0, L, y0, eaves, 0.02);
    paint(hex); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n; box(u - 0.2, u + 0.2, y0, eaves, 0.18); }
  },
  glassbow, french, front, loggia, gallery,
};
