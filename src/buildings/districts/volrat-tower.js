// The hotel tower on Eklandagatan, built in 1960 as homes for students (T51): what stands on its roof and the rows of windows on its long sides. See docs/reference/eklandagatan.md, also for what is a guess.
import { DOOR_SHIFT, F_RAISED, HOME, MODERN } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const UP = 4, WIDE = 1, BAY = 1.35; // m: how high the storey on the roof is, how wide a window; BAY: that of the shader's offices

/** A box on the tower: its middle `u` metres in from the side to the hill and `n` from the southern end, `w` across the tower, `l` along it. The tower is 15.5 by 47.7 m. */
const onTower = (u, n, w, l, walls, skin) => ({
  at: [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, k]) => { const a = u + (i * w) / 2, b = n + (k * l) / 2; return [1219 + 0.956 * a + 0.294 * b, 1989.6 + 0.294 * a - 0.956 * b]; }), walls, skin,
});
/** One from `u0` to `u1` and `n0` to `n1`: dark walls, pale ends and a grey roof. */
const storey = (u0, u1, n0, n1) => {
  const u = (u0 + u1) / 2, n = (n0 + n1) / 2, w = u1 - u0, l = n1 - n0;
  return [onTower(u, n, w, l, UP, 'soot'), onTower(u, n, w - 0.3, l + 0.1, UP - 0.1, 'pale'), onTower(u, n, w - 0.4, l - 0.4, UP + 0.03, 'dull')];
};

export const TOWER_ROOF = [
  // One storey more, 1 m from the edge above the hill and 4 m from that above the street; its western half ends 2.4 m further north
  ...storey(0.9, 6.1, 8.1, 41.3), ...storey(6.1, 11.4, 5.7, 42.6),
  // The open well at its northern end, behind dark screens, and the white fan in it
  ...[[3.5, 41.4, 5.2, 0.15], [3.5, 46.4, 5.2, 0.15], [0.95, 43.9, 0.15, 5], [6.05, 43.9, 0.15, 5]].map(([u, n, w, l]) => onTower(u, n, w, l, UP - 0.4, 'soot')), onTower(3.5, 43.9, 5, 4.9, 0.05, 'soot'), onTower(3.2, 43.3, 2.8, 2.8, 2, 'white'),
  // Flues and hoods, and a tray for cables
  ...[[3.9, 36.9, 1], [9.9, 34.5, 1], [1.8, 30.3, 1], [3.5, 29.3, 1], [3.9, 24.7, 1.2], [5.1, 27.5, 0.9], [4.7, 18.6, 0.8], [3.8, 16.4, 0.7], [2.6, 9.6, 1.4], [8.4, 7.7, 0.9]].map(([u, n, w]) => onTower(u, n, w, w, UP + w, 'pale')),
  ...[25, 22.2].flatMap((n) => [onTower(2.1, n, 1.9, 1.9, UP + 1, 'cream'), onTower(2.1, n, 1.4, 1.4, UP + 1.02, 'dark')]),
  onTower(5.9, 24, 0.3, 24, UP + 0.15, 'pale'),
  ...[[8.6, 31], [7.4, 13]].map(([u, n]) => onTower(u, n, 0.09, 0.09, UP + 3, 'steel')), // aerials: where they stand is a guess
];

/** The long sides: dark enamelled sheet, and on every floor out of the hill a pale band as high, with small windows let in flush, at uneven distances. */
export const VOLRAT = {
  volratRows({ t, at, nx, ny, paint, flat }, { hex, dark, frame }, { ax, ay, L, eaves, floors, ground }) {
    const fh = eaves / floors, LOW = 0.32, HIGH = 0.82, rows = [];
    for (let u = 0.9, i = 0; u < L - 1.4; i++) { rows.push(u); u += WIDE + [0.75, 1.5, 0.95, 1.9][Math.floor(hash01(i * 3.7 + 11) * 4)]; }
    paint(dark); flat(0, L, -2.5, LOW * fh, 0.03); // over the stone foot and its cellar windows too, which would look out over the low front
    for (let f = 0; f < floors; f++) {
      const y0 = (f + LOW) * fh, y1 = Math.min((f + HIGH) * fh, eaves);
      if (y0 < Math.max(ground(0), ground(1)) + 0.3) continue; // in the hill
      paint(hex); flat(0, L, y0, y1, 0.03);
      for (const u of rows) {
        paint(frame); flat(u, u + WIDE, y0 + 0.17, y1 - 0.15, 0.045);
        const a = u + 0.06, b = u + WIDE - 0.06, y = y0 + 0.23, high = y1 - 0.21 - y;
        paint('#3a4144'); t.setFac(MODERN, Math.floor(hash01(ax * 1.7 + ay * 3.1 + u * 5.3 + f * 7.9) * 254), 2, F_RAISED | (HOME << DOOR_SHIFT)); t.setNormal(nx, 0, -ny); // a window of a home, with a lamp of its own
        at(a, y, 0.06, 0, high, BAY * 2, 2 * high); at(b, y, 0.06, BAY, high, BAY * 2, 2 * high); at(b, y + high, 0.06, BAY, 2 * high, BAY * 2, 2 * high); at(a, y + high, 0.06, 0, 2 * high, BAY * 2, 2 * high); t.quad();
      }
    }
  },
};
