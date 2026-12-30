// What a florist puts out: a stand of three steps full of small pots, in runs of one kind and colour, and buckets of cut flowers, each with another kind.
// Kinds, sizes and how full it all is follow photos of real florists' pavements; the stand's place is decided in goods.js, that of the buckets here.
import { hash01 } from '../../core/geo.js';

const TURN = 2.39996; // golden angle: leaves and flowers round a stem never line up
/** Pot plants: leaf, height above the pot, reach, how many flowers, their radius and colours; bare: the flowers stand above the leaves. */
const PLANTS = [
  { leaf: '#3c5f33', high: 0.1, reach: 0.095, blooms: 10, size: 0.02, hues: ['#c93a5e', '#f3e9ea', '#8f3f97', '#e58aa8'], bare: 0.05 }, // cyclamen
  { leaf: '#4f7a3a', high: 0.07, reach: 0.09, blooms: 11, size: 0.018, hues: ['#edc63a', '#d8472f', '#5a4aa6', '#f1ece0'], bare: 0.012 }, // primroses
  { leaf: '#466b38', high: 0.12, reach: 0.115, blooms: 20, size: 0.018, hues: ['#d9a42c', '#a7324a', '#efe8dc', '#d8743c'], bare: 0.02 }, // chrysanthemums
  { leaf: '#5d7c4c', high: 0.2, reach: 0.07, blooms: 16, size: 0.011, hues: ['#7a5fa8', '#b9628f', '#e9e4ea'], bare: 0 }, // lavender, heather
  { leaf: '#587f3f', high: 0.2, reach: 0.06, blooms: 6, size: 0.03, hues: ['#f0cf3e', '#f5edc8', '#6a78c4'], bare: 0.03 }, // daffodils, hyacinths
  { leaf: '#5f8a45', high: 0.13, reach: 0.12, blooms: 0, size: 0, hues: ['#ffffff'], bare: 0 }, // ivy, ferns, herbs
];
const POTS = ['#a9583a', '#b8694a', '#9c4f35', '#8f999b', '#3a3d3c', '#ded8ca'];
/** Cut flowers: heads: round ones or tulips, otherwise open flowers; or greenery alone. */
const CUT = [
  { heads: 15, size: 0.036, tall: 0.075, hues: ['#d8436a', '#f0b429', '#fbeff0', '#a24fa8', '#e8703a'] }, // tulips
  { heads: 13, size: 0.042, tall: 0.05, hues: ['#a52638', '#f0d9cf', '#e39aa9', '#f3efe4'] }, // roses
  { blooms: 24, size: 0.036, petals: 8, hues: ['#f4f0e6', '#e8c95a', '#c97fb0'], eye: '#c99a2a' }, // daisies, chrysanthemums
  { blooms: 9, size: 0.085, petals: 13, hues: ['#e9b22c'], eye: '#3b2a1c' }, // sunflowers
  { greens: 30, hues: ['#7f9a86'] }, // eucalyptus
];
const STEPS = [[0.2, 0.19], [0.47, 0], [0.74, -0.18]]; // height and distance from the middle of each step of the stand
const BUCKET = 0.17; // m: radius a bucket needs

/** An open flower that faces along (nu, ny, nd): `petals` pointed petals round a middle that lies a little deeper; eye: the colour of a round heart, if it has one. */
function bloom(t, [u, y, d], [nu, ny, nd], size, color, petals = 5, eye = null) {
  const l = Math.hypot(nu, nd) || 1, a = [nd / l, 0, -nu / l], b = [ny * a[2] - nd * a[1], nd * a[0] - nu * a[2], nu * a[1] - ny * a[0]], first = u * 97 + d * 61; // no two are turned alike
  const at = (r, turn, k) => { const i = size * r * Math.cos(turn), j = size * r * Math.sin(turn); return [u + i * a[0] + j * b[0] + size * k * nu, y + i * a[1] + j * b[1] + size * k * ny, d + i * a[2] + j * b[2] + size * k * nd]; };
  for (let p = 0, step = (2 * Math.PI) / petals; p < petals; p++) { const m = first + p * step; t.quad([at(0, 0, 0), at(0.62, m - step * 0.46, 0.16), at(1, m, 0.1), at(0.62, m + step * 0.46, 0.16)], color); }
  if (eye) for (let p = 0; p < 3; p++) { const m = first + (p * 2 * Math.PI) / 3; t.quad([at(0, 0, 0.24), at(0.4, m, 0.17), at(0.4, m + Math.PI / 3, 0.17), at(0.4, m + (2 * Math.PI) / 3, 0.17)], eye); }
}

/** `n` leaves out of one place, seen from both sides; the outer ones lie lower. */
function leaves(t, u, y, d, n, high, reach, wide, color, seed) {
  for (let i = 0; i < n; i++) {
    const q = Math.sqrt((i + 0.6) / n), a = i * TURN + seed, cu = Math.cos(a), cd = Math.sin(a), top = y + high * (1.08 - 0.62 * q * q), w = wide * (0.8 + 0.4 * hash01(`leaf${seed}${i}`));
    const p = (r, h, side) => [u + cu * r - cd * side, h, d + cd * r + cu * side];
    const leaf = [p(reach * 0.15 * q, y - 0.01, 0), p(reach * 0.62 * q, y + (top - y) * 0.7, w), p(reach * q, top, 0), p(reach * 0.62 * q, y + (top - y) * 0.7, -w)];
    t.quad(leaf, color); t.quad(leaf.reverse(), color);
  }
}

function potPlant(t, u, y, d, plant, hue, pot, seed, drum) {
  const { leaf, high, reach, blooms, size, bare } = plant, r = 0.052, rim = y + 0.095;
  drum(t, u, d, y, rim, r, 6, pot, '#33261d', r * 0.74);
  leaves(t, u, rim, d, 8, high, reach, 0.026, leaf, seed);
  for (let i = 0; i < blooms; i++) {
    const q = Math.sqrt((i + 0.5) / blooms), a = i * TURN + seed + 1, cu = Math.cos(a), cd = Math.sin(a), low = size < 0.015 ? 0.45 * hash01(`low${seed}${i}`) : 0; // up along the stems of lavender
    bloom(t, [u + cu * q * reach * 0.8, rim + high * (1.05 - 0.45 * q * q - low) + bare, d + cd * q * reach * 0.8], [cu * q * 0.75, Math.sqrt(1 - 0.5625 * q * q), cd * q * 0.75], size, hue, size < 0.015 ? 3 : 5);
  }
}

/** A stand of three timber steps, every step full: for the goods of goods.js. */
export function plantStand({ t, u, d, y, r, on, kinds, drum }, long) {
  const e = long / 2, wood = ['#8a6f4e', '#6d5842', '#a08a68'][Math.floor(r('wood') * 3)];
  for (const [row, [high, back]] of STEPS.entries()) {
    const top = y + high, mid = d + back;
    on(kinds.BOARD, () => t.box(u - e, u + e, top - 0.022, top, mid - 0.085, mid + 0.085, wood, true));
    on(kinds.WOOD, () => { for (const a of [-1, 1]) t.box(u + a * (e - 0.05) - 0.018, u + a * (e - 0.05) + 0.018, y, top - 0.022, mid - 0.06, mid + 0.06, wood, true); });
    for (let i = 0, left = 0, run = 0, plant, hue, pot; i < 11; i++) {
      if (!left--) { // two to four of one kind, which often share their pots' colour
        run++; left = 1 + Math.floor(3 * r(`n${row}${i}`));
        plant = PLANTS[Math.floor(r(`p${row}${run}`) * PLANTS.length)]; hue = plant.hues[Math.floor(r(`h${row}${run}`) * plant.hues.length)]; pot = POTS[Math.floor(r(`t${row}${run}`) * POTS.length)];
      }
      if (r(`gap${row}${i}`) < 0.05) continue; // somebody bought it
      potPlant(t, u - e + 0.09 + (i * (long - 0.18)) / 10, top, mid + 0.02 * (r(`d${row}${i}`) - 0.5), plant, hue, pot, 10 * r(`s${row}${i}`), drum);
    }
  }
}

/** Where the buckets stand, [u, d, seed]: clear of the door, of the way between it and a stand, and of the stands; five at most, the taller at the back. */
export function bucketsOf(s, door, clear, stands) {
  const spots = [], hw = s.w / 2 - 0.25;
  for (let u = -hw; u <= hw && spots.length < 24; u += 0.4) if (Math.abs(u - door) > clear && !stands.some((g) => Math.abs(u - g.u) < g.half + BUCKET || (u - door) * (u - g.u) < 0)) spots.push(u);
  const near = stands[0]?.u ?? (door < 0 ? hw : -hw);
  return spots.sort((a, b) => Math.abs(a - near) - Math.abs(b - near)).slice(0, 5).map((u, i) => [u, 0.56 - 0.16 * hash01(`cut${s.seed + i}high`), s.seed + i]);
}

/** A bucket of cut flowers; the kinds go round, so that no two beside each other are the same. */
export function bucket(t, u, y, d, seed, metal, drum) {
  const r = (k) => hash01(`cut${seed}${k}`), kind = CUT[seed % CUT.length], hue = kind.hues[Math.floor(r('hue') * kind.hues.length)], high = 0.28 + 0.12 * r('high'), size = 0.12 + 0.03 * r('size'), rim = y + high;
  t.k = metal; drum(t, u, d, y, rim, size, 12, ['#75746c', '#86847b', '#454743'][Math.floor(r('zinc') * 3)], '#27331f', size * 0.76); t.k = 0;
  if (kind.greens) { leaves(t, u, rim, d, kind.greens, 0.48, 0.21, 0.03, hue, seed); return; }
  leaves(t, u, rim - 0.02, d, 12, 0.27, 0.19, 0.03, ['#3f6b35', '#55803f'][seed % 2], seed);
  const n = kind.heads ?? kind.blooms, wide = kind.heads ? 0.15 : 0.18;
  for (let i = 0; i < n; i++) {
    const q = Math.sqrt((i + 0.5) / n), a = i * TURN + seed, cu = Math.cos(a), cd = Math.sin(a), x = u + cu * q * wide, z = d + cd * q * wide, top = rim + 0.36 - q * q * 0.17 + 0.03 * r('t' + i);
    if (kind.heads) {
      drum(t, x, z, top - kind.tall * 0.55, top, kind.size, 6, hue, hue, kind.size * 0.7); drum(t, x, z, top, top + kind.tall * 0.45, kind.size * 0.55, 6, hue, hue, kind.size);
    } else {
      bloom(t, [x, top, z], [cu * q * 0.8, Math.sqrt(1 - 0.64 * q * q), cd * q * 0.8], kind.size, hue, kind.petals, kind.eye);
    }
    if (i % 3 === 0) t.box(x - 0.005, x + 0.005, rim, top - 0.03, z - 0.005, z + 0.005, '#4b7338', true);
  }
}
