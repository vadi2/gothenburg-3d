// Goods a shop puts out by its wall: crates of fruit, rails of clothes, boxes of books, tables with crockery, toys or baskets.
// Where they stand is decided once (goodsOf); drawing is part of the mesh of what stands on the pavement and is cleared away at closing time.
import { hash01 } from '../../core/geo.js';
import { plantStand } from './flowers.js';

/** What each type of shop puts out, and how many of them do: in an old house, and elsewhere. */
const OUT = {
  livs: [['crates', 'crates'], 0.95, 0.85], second: [['rail', 'crockery'], 0.95, 0.7], mode: [['rail'], 0.6, 0],
  bok: [['books', 'books'], 0.9, 0.6], leksaker: [['toys'], 0.8, 0.4], jarn: [['baskets', 'pots'], 0.8, 0.45], inredning: [['baskets', 'crockery'], 0.6, 0.3], galleri: [['crockery'], 0.5, 0], blommor: [['plants'], 0.95, 0.9],
};
const LONG = 1.5, MID = 0.52, DEEP = 0.27; // m: length along the wall, distance of the middle from it, half the depth
export const FOOT = [[-0.55, 0, 0.55, 0, 0.28]];

/** From the middle of a shop's door to where things may stand: half the door drawn on a plain front, or in an old house its frame and the steps up to it. */
export const doorRoom = (s) => (s.house ? (s.house.stone && s.house.rise > 0.05 ? 1.06 : 0.8) : 0.1175 * s.w + 0.03);

/** The spots this shop would like: [{ sort, u, d, half, seed }], clear of its door. */
export function goodsOf(s, door) {
  const plan = OUT[s.type], h = (k) => hash01(k + s.seed);
  if (!plan || s.terrace || s.room <= 2 || s.w < 3 || h('goods') >= plan[s.house ? 1 : 2]) return [];
  const edge = s.w / 2 - LONG / 2 - 0.1, out = [], first = h('first') < 0.5 ? 0 : 1, free = Math.max(0.85, doorRoom(s) + 0.03);
  const tries = [door + free + LONG / 2, door - free - LONG / 2, door + free + 0.25 + LONG * 1.5, door - free - 0.25 - LONG * 1.5];
  if (h('side') < 0.5) for (let i = 0; i < 4; i += 2) [tries[i], tries[i + 1]] = [tries[i + 1], tries[i]];
  for (const u of tries) if (Math.abs(u) <= edge && out.length < plan[0].length) out.push({ sort: plan[0][(out.length + first) % plan[0].length], u, d: MID, half: LONG / 2, seed: s.seed + out.length * 7 });
  return out;
}

const FRUIT = ['#b8352a', '#d9822b', '#e0b93c', '#6f9440', '#8c2f3d', '#c9572f', '#4f7a38', '#ddd0a4'];
const CLOTHES = ['#31363f', '#6e3e42', '#c2bbac', '#4e584d', '#8d8f92', '#a4875f', '#4a5f6f', '#d6d3cb', '#534841', '#97675c'];
const SPINES = ['#6f3e3c', '#3a4b5b', '#cfc7b1', '#455747', '#ac925d', '#483e46', '#a6a49e', '#895e4d'];
const CHINA = ['#e3e1db', '#6b7f8b', '#c4bba6', '#945f54', '#748772'], TOYS = ['#a8453c', '#cfa94a', '#4d7391', '#647f56', '#ddd7ca', '#7c6485'];
const TIMBER = ['#a58a63', '#8f7350', '#b89b70'], STEEL = '#8a8f92';

/** t: the shop's mesh builder; kinds: { METAL, WOOD, BOARD, CLOTH } of surface; drum: draws an upright cylinder. */
export function drawGoods(t, { sort, u, d, y, seed }, kinds, drum) {
  const r = (k) => hash01(`goods${seed}${k}`), of = (list, k) => list[Math.floor(r(k) * list.length)];
  const on = (kind, draw) => { t.k = kind; draw(); t.k = 0; };
  SORTS[sort]({ t, u, d, y, r, of, on, kinds, drum });
}

function table({ t, u, d, y, r, of, on, kinds }, cloth) {
  const top = y + 0.74, e = LONG / 2, wood = of(TIMBER, 'wood');
  on(kinds.WOOD, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) t.box(u + a * (e - 0.09) - 0.022, u + a * (e - 0.09) + 0.022, y, top - 0.03, d + b * 0.2 - 0.022, d + b * 0.2 + 0.022, wood, true); });
  if (cloth) on(kinds.CLOTH, () => t.box(u - e, u + e, top - 0.24 - 0.05 * r('hem'), top + 0.004, d - DEEP, d + DEEP, cloth, true));
  else on(kinds.BOARD, () => { for (let i = 0; i < 3; i++) t.box(u - e, u + e, top - 0.028, top, d - DEEP + i * 0.182, d - DEEP + i * 0.182 + 0.174, wood, true); });
  return top;
}

// Half round a hanging garment, from the side by the wall over the edge towards the street to the other side: [across, out, normal across, normal out].
const ROUND = [[-1, -0.9, -1, 0], [-1, 0.3, -1, 0.1], [-0.72, 0.84, -0.75, 0.66], [0, 1, 0, 1], [0.72, 0.84, 0.75, 0.66], [1, 0.3, 1, 0.1], [1, -0.9, 1, 0]];
/** Cloth hanging in the shape of ROUND, by its rows from the hem up: [y, u, d, half its width across, half its depth, how much it faces up]. deep: how dark its sides are, between its neighbours. */
function hang(t, rows, hue, deep) {
  const at = ([y, u, d, across, out, up]) => ROUND.map(([a, b, na, nb]) => { const l = Math.hypot(na, nb, up); return { p: [u + a * across, y, d + b * out], n: [na / l, up / l, nb / l] }; });
  const side = '#' + t.c.set(hue).multiplyScalar(deep).getHexString(), lines = rows.map(at);
  for (let k = 1; k < lines.length; k++) for (let i = 1; i < ROUND.length; i++) {
    const four = [lines[k - 1][i - 1], lines[k - 1][i], lines[k][i], lines[k][i - 1]];
    t.soft = four.map((q) => q.n);
    t.quad(four.map((q) => q.p), i === 1 || i === ROUND.length - 1 ? side : hue);
  }
  t.soft = null;
}
/** A shirt or coat on its hanger, side on to the wall: the body, and the sleeve on the street's side, or both sleeves where one sees the whole of it (open). */
function garment(t, { u, d, top, half, wide, long, arm, hue, open, sway }) {
  const deep = open ? 1 : 0.5, foot = top - long, waist = top - 0.45 * long;
  hang(t, [[foot, u + sway(0), d + sway(1), half * 1.15, wide * 1.02, 0], [waist, u + sway(2), d, half * 0.9, wide * 0.95, 0], [top - 0.07, u, d, half * 0.8, wide * 0.94, 0.3], [top, u, d, 0.006, 0.055, 1]], hue, deep);
  for (const side of open ? [1, -1] : [1]) {
    const out = (k) => d + side * (wide + k), lean = 0.6 * sway(3);
    hang(t, [[top - 0.05 - arm, u + lean + sway(4), out(0.012), half * 0.75, 0.04, 0], [top - 0.05 - arm * 0.5, u + lean, out(0.016), half * 0.95, 0.05, 0], [top - 0.1, u, out(-0.002), half, 0.052, 0.25], [top - 0.045, u, out(-0.045), half * 0.35, 0.035, 1]], hue, Math.max(deep, 0.7));
  }
}

const SORTS = {
  plants: (o) => plantStand(o, LONG),
  /** Two rows of crates on a slanting stand, the back row higher. */
  crates({ t, u, d, y, r, of, on, kinds, drum }) {
    const wood = of(TIMBER, 'wood');
    for (let row = 0; row < 2; row++) {
      const base = y + (row ? 0.3 : 0.62), mid = d + (row ? 0.17 : -0.13), deep = 0.15;
      on(kinds.WOOD, () => { for (const a of [-1, 1]) t.box(u + a * 0.68 - 0.025, u + a * 0.68 + 0.025, y, base, mid - 0.06, mid + 0.06, wood, true); });
      for (let i = 0; i < 3; i++) {
        const c = u + (i - 1) * 0.5, x0 = c - 0.235, x1 = c + 0.235, k = `${row}${i}`, hue = of(FRUIT, 'f' + k), leafy = r('l' + k) < 0.2;
        on(kinds.BOARD, () => {
          t.box(x0, x1, base, base + 0.13, mid + deep - 0.012, mid + deep, wood, true); t.box(x0, x1, base, base + 0.17, mid - deep, mid - deep + 0.012, wood, true);
          for (const x of [x0, x1 - 0.012]) t.box(x, x + 0.012, base, base + 0.15, mid - deep, mid + deep, wood, true);
        });
        t.quad([[x0, base + 0.09, mid + deep], [x1, base + 0.09, mid + deep], [x1, base + 0.12, mid - deep], [x0, base + 0.12, mid - deep]], leafy ? '#2f4a26' : '#4a3a2c');
        const across = leafy ? 4 : 6, down = leafy ? 2 : 4;
        for (let a = 0; a < across; a++) for (let b = 0; b < down; b++) {
          const x = x0 + 0.04 + (0.39 * (a + (b % 2) * 0.4)) / (across - 0.6), z = mid + deep - 0.045 - (0.21 * b) / (down - 1), rise = 0.02 * r(`${k}${a}${b}`), size = leafy ? 0.055 : 0.034;
          const low = base + 0.085 + rise + b * 0.008;
          drum(t, x, z, low, low + 0.034, size, 6, leafy ? '#587446' : hue); drum(t, x, z, low + 0.034, low + 0.056, size * 0.55, 6, leafy ? '#7b9160' : hue, leafy ? '#8fa072' : hue, size);
        }
      }
    }
  },
  /** A steel rail on wheels, hung with coats and shirts. */
  rail({ t, u, d, y, r, of, on, kinds }) {
    const e = LONG / 2 - 0.04, high = y + 1.6, bar = 0.014;
    on(kinds.METAL, () => {
      for (const a of [-1, 1]) {
        t.box(u + a * e - bar, u + a * e + bar, y + 0.17, high, d - bar, d + bar, STEEL, true);
        t.box(u + a * e - bar, u + a * e + bar, y + 0.17, y + 0.2, d - 0.24, d + 0.24, STEEL, true);
        for (const b of [-1, 1]) t.box(u + a * e - 0.02, u + a * e + 0.02, y, y + 0.17, d + b * 0.22 - 0.03, d + b * 0.22 + 0.03, '#242628', true);
      }
      t.box(u - e, u + e, high - bar, high + bar, d - bar, d + bar, STEEL, true); t.box(u - e, u + e, y + 0.17, y + 0.195, d - bar, d + bar, STEEL, true);
    });
    on(kinds.CLOTH, () => {
      const row = [];
      for (let x = -e + 0.05, i = 0; ; i++) {
        const half = 0.017 + 0.016 * r('t' + i);
        if (x + 2 * half > e - 0.03) break;
        if (r('gap' + i) < 0.08) { x += 0.08; continue; } // somebody bought it
        row.push({ i, u: u + x + half, half });
        x += 2 * half + 0.012 * r('s' + i);
      }
      row.forEach(({ i, u: c, half }, n) => {
        const top = high - 0.06, open = !n || n === row.length - 1;
        garment(t, { u: c, d, top, half, open, wide: 0.185 + 0.035 * r('w' + i), long: 0.62 + 0.36 * r('l' + (i >> 2)) + 0.07 * r('m' + i), arm: r('a' + (i >> 1)) < 0.75 ? 0.52 + 0.08 * r('b' + i) : 0.2,
          hue: of(CLOTHES, 'c' + i), sway: (k) => 0.016 * (r(`y${i}${k}`) - 0.5) });
        t.box(c - 0.003, c + 0.003, top - 0.01, high + 0.022, d - 0.006, d + 0.006, '#6d7072', true); // the hanger's hook
      });
    });
  },
  /** Boxes of second-hand books, spines up. */
  books(o) {
    const { t, u, d, r, of, on, kinds } = o, top = table(o);
    for (let i = 0; i < 3; i++) {
      const x0 = u - 0.7 + i * 0.475, x1 = x0 + 0.45, box = of(TIMBER, 'box' + i);
      on(kinds.BOARD, () => {
        for (const z of [d - 0.2, d + 0.188]) t.box(x0, x1, top, top + 0.13, z, z + 0.012, box, true);
        for (const x of [x0, x1 - 0.012]) t.box(x, x + 0.012, top, top + 0.13, d - 0.2, d + 0.2, box, true);
      });
      for (const row of [-1, 1]) for (let x = x0 + 0.02, k = 0; x < x1 - 0.04; k++) {
        const thick = Math.min(x1 - 0.014 - x, 0.014 + 0.026 * r(`${i}${row}${k}`)), high = 0.15 + 0.05 * r(`h${i}${row}${k}`);
        t.box(x, x + thick, top + 0.01, top + high, d + row * 0.095 - 0.07, d + row * 0.095 + 0.07, SPINES[Math.floor(r(`c${i}${row}${k}`) * SPINES.length)], true);
        x += thick + 0.002;
      }
    }
  },
  /** Bowls, jugs and stacks of plates on a cloth. */
  crockery(o) {
    const { t, u, d, r, of, drum } = o, top = table(o, of(['#d9d2c0', '#6b4643', '#4c5a53', '#bfb196'], 'cloth'));
    for (let i = 0; i < 9; i++) for (const b of [-1, 1]) {
      const k = `${i}${b}`, x = u - 0.64 + i * 0.16, z = d + b * 0.12 + 0.03 * (r('z' + k) - 0.5), hue = of(CHINA, 'c' + k), kind = r('k' + k);
      if (kind < 0.25) for (let p = 0; p < 4; p++) drum(t, x, z, top + p * 0.014, top + p * 0.014 + 0.011, 0.07, 10, hue, hue, 0.045);
      else if (kind < 0.55) drum(t, x, z, top, top + 0.07, 0.065, 10, hue, '#8d8878', 0.03);
      else if (kind < 0.85) { drum(t, x, z, top, top + 0.1, 0.05, 8, hue, hue, 0.038); drum(t, x, z, top + 0.1, top + 0.1 + 0.1 * r('n' + k), 0.026, 8, hue, '#2c2a26', 0.042); }
    }
  },
  toys(o) {
    const { t, u, d, r, of, drum } = o, top = table(o, of(['#cfb972', '#66808f', '#d9d2c0'], 'cloth'));
    for (let i = 0; i < 7; i++) for (const b of [-1, 1]) {
      const k = `${i}${b}`, x = u - 0.6 + i * 0.2, z = d + b * 0.12, kind = r('k' + k), w = 0.065 + 0.025 * r('w' + k), hue = of(TOYS, 'c' + k);
      if (kind < 0.45) for (let p = 0, y = top; p < 2 + Math.floor(4 * r('n' + k)); p++, y += 0.045) t.box(x - w, x + w, y, y + 0.043, z - 0.07, z + 0.07, of(TOYS, 'b' + k + p), true); // boxed games
      else if (kind < 0.7) { drum(t, x, z, top, top + 0.03, 0.062, 10, hue, hue, 0.035); drum(t, x, z, top + 0.03, top + 0.075, 0.062, 10, '#d8d2c4'); drum(t, x, z, top + 0.075, top + 0.107, 0.034, 10, hue, hue, 0.062); } // a ball
      else { t.box(x - 0.07, x + 0.07, top + 0.025, top + 0.07, z - 0.035, z + 0.035, hue, true); t.box(x - 0.03, x + 0.04, top + 0.07, top + 0.11, z - 0.03, z + 0.03, '#e8e2d4', true); t.box(x - 0.055, x + 0.055, top, top + 0.03, z - 0.042, z + 0.042, '#2a2a2c', true); } // a car
    }
  },
  /** Wicker baskets inside each other on the ground, brooms upside down against the wall. */
  baskets({ t, u, d, y, r, of, on, kinds, drum }) {
    const wicker = ['#a07c4c', '#8a683f', '#b89362'];
    for (let i = 0; i < 3; i++) {
      const x = u - 0.45 + i * 0.45, n = 3 + Math.floor(3 * r('n' + i)), size = 0.17 + 0.03 * r('s' + i), hue = of(wicker, 'c' + i);
      on(kinds.CLOTH, () => { for (let p = 0; p < n; p++) drum(t, x, d + 0.02, y + p * 0.1, y + p * 0.1 + (p === n - 1 ? 0.24 : 0.1), size, 12, hue, '#3d2e1e', size * (p ? 0.95 : 0.78)); });
    }
    on(kinds.WOOD, () => { for (const x of [-0.24, 0.2]) { t.box(u + x - 0.012, u + x + 0.012, y, y + 1.32, d - 0.25, d - 0.226, '#b89b70', true); t.box(u + x - 0.14, u + x + 0.14, y + 1.32, y + 1.43, d - 0.262, d - 0.21, r('b' + x) < 0.5 ? '#4b3a2a' : '#7f2f2a', true); } });
  },
  /** Clay pots in stacks and rows, zinc cans. */
  pots(o) {
    const { t, u, d, r, on, kinds, drum } = o, top = table(o);
    for (let i = 0; i < 6; i++) for (const b of [-1, 1]) {
      const k = `${i}${b}`, x = u - 0.6 + i * 0.24, z = d + b * 0.13, zinc = r('z' + k) < 0.3, size = 0.055 + 0.035 * r('s' + k), n = zinc ? 1 : 1 + Math.floor(3 * r('n' + k)), hue = zinc ? '#8f999b' : ['#a9583a', '#b8694a', '#9c4f35'][Math.floor(r('c' + k) * 3)];
      if (r('e' + k) < 0.08) continue;
      on(zinc ? kinds.METAL : 0, () => { for (let p = 0; p < n; p++) drum(t, x, z, top + p * 0.035, top + p * 0.035 + (p === n - 1 ? size * 1.7 : 0.035), size, 10, hue, '#33261d', size * 0.72); });
    }
  },
};
