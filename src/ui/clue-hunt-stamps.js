// The stamps of the clue hunt, drawn by code: a perforated piece of paper, a field in the colour of the theme, and on it the building, in a few flat shapes
// that show what one knows it by. 120 × 150 units; the building stands on a line at y = 104, between x = 14 and 106.

const PAPER = '#f7eedb', INK = '#1d2b38';
/** Per theme: the field, the light and the dark side of a building, and one colour for a detail. */
const FIELD = {
  trade: ['#2e6f73', '#f3e3c0', '#17454a', '#e8a33d'],
  church: ['#5a4a7c', '#f1e6d3', '#33284f', '#e6b84c'],
  crown: ['#8f3b34', '#f0dcb8', '#56201d', '#e9b949'],
  stage: ['#b0573a', '#fbe9cd', '#6d2d1c', '#f4c95d'],
  daily: ['#4d7a4f', '#f4ead0', '#28472d', '#efb54a'],
  sea: ['#2f5f8f', '#f6f0e2', '#16344f', '#e8743b'],
};
export const GRADES = ['gold', 'silver', 'bronze']; // with one, two or three hints
const METAL = { gold: '#c8922a', silver: '#8b97a1', bronze: '#a8683f' };

// Pieces of paths. Windows are holes in the light side, painted in the dark one.
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const many = (n, x, step, shape) => Array.from({ length: n }, (_, i) => shape(x + i * step)).join('');
/** A window or door with a round top, or a pointed one. */
const arch = (x, y, w, h) => `M${x} ${y + h}v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`;
const point = (x, y, w, h) => `M${x} ${y + h}v${-(h - w)}q0 ${-w * 0.7} ${w / 2} ${-w}q${w / 2} ${w * 0.3} ${w / 2} ${w}v${h - w}z`;
const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** Shapes in the order they are painted: L light, D dark, A detail, F field. 'line': drawn, not filled. */
const DRAWN = {
  feskekorka: [['D', 'M60 24L98 104H22z'], ['L', 'M60 37L89 104H31z'], ['D', `${point(51, 56, 18, 32)}${point(36, 84, 8, 16)}${point(76, 84, 8, 16)}`], ['F', `${box(59.2, 60, 1.6, 28)}${box(51, 74, 18, 1.6)}`], ['A', 'M59 14h2v12h-2zM54 94h12v10H54z']],
  borsen: [['L', `${box(20, 48, 80, 56)}${box(36, 42, 48, 8)}`], ['D', `${box(18, 47, 84, 2.5)}${box(18, 74, 84, 2)}${many(5, 25, 15, (x) => arch(x, 53, 9, 18))}${box(25, 82, 9, 22)}${box(86, 82, 9, 22)}`], ['A', many(3, 40, 15, (x) => arch(x, 80, 10, 24))], ['L', many(6, 38, 8.4, (x) => box(x, 36, 2, 6))]],
  domkyrkan: [['L', `${box(43, 46, 34, 58)}${box(18, 70, 84, 34)}`], ['D', `M41 46h38l-4-5H45zM16 70h27v-4H20zM77 66h23l4 4H77z${many(2, 24, 10, (x) => arch(x, 78, 5, 18))}${many(2, 81, 10, (x) => arch(x, 78, 5, 18))}`], ['L', box(49, 25, 22, 16)], ['D', `${arch(55, 28, 10, 13)}M48 25h24q-3-9-12-9t-12 9z`], ['A', `${box(59.2, 6, 1.6, 11)}${box(56.5, 9, 7, 1.6)}${arch(54, 82, 12, 22)}`], ['D', disc(60, 61, 6)], ['L', disc(60, 61, 4)]],
  'tyska-kyrkan': [['L', `${box(66, 66, 38, 38)}${box(38, 44, 28, 60)}`], ['D', 'M66 66l6-14h27l6 14z'], ['D', `${many(3, 72, 11, (x) => arch(x, 74, 6, 20))}${box(36, 43, 32, 3)}${arch(47, 52, 10, 14)}`], ['D', 'M39 43q2-9 8-11h10q6 2 8 11z'], ['L', box(47, 21, 10, 11)], ['D', 'M46 21q6-3 6-14q0 11 6 14z'], ['A', `${disc(52, 7, 2)}${arch(46, 84, 12, 20)}`]],
  kronhuset: [['D', 'M14 60L26 28h68l12 32z'], ['L', box(17, 58, 86, 46)], ['D', `${many(7, 22, 11.7, (x) => box(x, 64, 5.5, 8))}${many(7, 22, 11.7, (x) => box(x, 78, 5.5, 8))}${many(3, 22, 11.7, (x) => box(x, 92, 5.5, 8))}${many(3, 68.8, 11.7, (x) => box(x, 92, 5.5, 8))}`], ['A', arch(55, 90, 10, 14)], ['L', many(4, 32, 17, (x) => `M${x} 48v-6l4-4l4 4v6z`)]],
  'ostindiska-huset': [['D', 'M12 54l8-14h80l8 14z'], ['L', `${box(15, 54, 90, 50)}M42 54L60 36L78 54z`], ['D', `${many(9, 19, 9.6, (x) => box(x, 59, 4.6, 8))}${many(9, 19, 9.6, (x) => box(x, 73, 4.6, 8))}${many(4, 19, 9.6, (x) => box(x, 88, 4.6, 8))}${many(4, 67, 9.6, (x) => box(x, 88, 4.6, 8))}${box(15, 84, 90, 1.4)}`], ['A', `${disc(60, 47, 4)}${arch(55, 87, 10, 17)}`]],
  'stora-saluhallen': [['L', box(14, 72, 92, 32)], ['D', 'M26 72a34 34 0 0 1 68 0z'], ['L', 'M31 72a29 29 0 0 1 58 0z'], ['D', `${many(5, 38, 10.6, (x) => box(x, 50, 1.6, 22))}${box(33, 60, 54, 1.6)}M12 72h96v3H12z${many(3, 19, 10, (x) => arch(x, 81, 6, 15))}${many(3, 75, 10, (x) => arch(x, 81, 6, 15))}`], ['A', `${arch(52, 79, 16, 25)}${box(59, 26, 2, 13)}M61 26h11l-3 3l3 3H61z`]],
  'stora-teatern': [['L', `${box(20, 62, 80, 42)}${box(38, 44, 44, 60)}`], ['D', `M36 44h48l-6-8H42z${box(18, 61, 20, 2.5)}${box(82, 61, 20, 2.5)}${many(3, 43.5, 12, (x) => arch(x, 50, 9, 19))}${box(25, 70, 6, 11)}${box(89, 70, 6, 11)}${box(25, 88, 6, 11)}${box(89, 88, 6, 11)}`], ['A', `${many(3, 43.5, 12, (x) => arch(x, 80, 9, 24))}M60 22l2.2 5.6 6 .4-4.6 3.8 1.5 5.9L60 34.5l-5.1 3.2 1.5-5.9-4.6-3.8 6-.4z`]],
  palmhuset: [['L', 'M40 104V52q0-26 20-26t20 26v52z M14 104V80q0-14 13-14h13v38z M80 104V66h13q13 0 13 14v24z'], ['A', 'M59 98V66q-9-5-13 3q3-11 12-7q-6-8-12-5q8-6 14 3q6-9 14-3q-6-3-12 5q9-4 12 7q-4-8-13-3v32z'], ['D', `${many(6, 44, 6.2, (x) => box(x, 34, 1, 70))}${box(40, 52, 40, 1.4)}${box(40, 74, 40, 1.4)}${many(4, 18, 6, (x) => box(x, 68, 1, 36))}${many(4, 83, 6, (x) => box(x, 68, 1, 36))}${box(14, 84, 26, 1.4)}${box(80, 84, 26, 1.4)}M46 26h28v-3H46z`]],
  centralstationen: [['L', `${box(14, 66, 92, 38)}M30 104V54L45 38L60 54L75 38L90 54V104z`], ['D', `${box(26, 40, 5, 26)}${box(89, 40, 5, 26)}M25 40l3.5-13l3.5 13zM88 40l3.5-13l3.5 13zM30 54l15-16l15 16l15-16l15 16v-4L75 33L60 49L45 33L30 50z${many(3, 36, 7, (x) => arch(x, 60, 4.5, 13))}${many(3, 66, 7, (x) => arch(x, 60, 4.5, 13))}${box(14, 78, 92, 1.6)}${arch(17, 84, 7, 20)}${arch(96, 84, 7, 20)}`], ['A', many(4, 32, 15.5, (x) => arch(x, 83, 10, 21))], ['D', disc(60, 60, 4)], ['L', disc(60, 60, 2.6)]],
  hagakyrkan: [['L', `${box(56, 72, 50, 32)}M56 74h46L92 58H56z${box(30, 46, 26, 58)}`], ['D', `M56 74h50L95 56H56z${many(4, 62, 11, (x) => point(x, 80, 5.5, 17))}M30 46L43 8L56 46z${point(38, 52, 10, 18)}`], ['L', 'M28 46h30v-5h-3v2h-4v-2h-4v2h-8v-2h-4v2h-4v-2h-3z'], ['A', `${point(38, 82, 10, 22)}${box(42.3, 3, 1.4, 9)}${box(40, 5, 6, 1.4)}`]],
  hagabadet: [['L', `${box(14, 60, 92, 44)}M40 60L60 40L80 60z`], ['D', `M38 61L60 38.5L82 61h-4L60 43L42 61z${box(12, 59, 28, 3)}${box(80, 59, 28, 3)}${many(3, 18, 8, (x) => arch(x, 67, 5, 12))}${many(3, 81, 8, (x) => arch(x, 67, 5, 12))}${many(3, 18, 8, (x) => box(x, 86, 5, 10))}${many(3, 81, 8, (x) => box(x, 86, 5, 10))}${many(3, 45, 11, (x) => arch(x, 62, 8, 14))}`], ['A', arch(53, 84, 14, 20)], ['L', 'M46 34q-4-4 0-8t0-8M60 32q-4-4 0-8t0-8M74 34q-4-4 0-8t0-8', 'line']],
  'skansen-kronan': [['D', 'M8 104Q30 82 60 82T112 104z'], ['L', 'M30 88V54h60v34q-30-8-60 0z'], ['D', `M26 54L56 32h8l30 22z${many(5, 36, 11, (x) => arch(x, 64, 4.5, 8))}`], ['L', box(56, 28, 8, 5)], ['A', 'M60 5l2 4 4-2-1 5h-1.5l1 3-1 13h-7l-1-13 1-3H55l-1-5 4 2zM48 27h24v2.5H48z']],
  masthuggskyrkan: [['D', 'M8 104Q40 92 64 94T112 104z'], ['L', `${box(54, 66, 46, 30)}${box(28, 34, 24, 64)}`], ['D', `M50 68h54L94 48H52zM26 34h28L40 18z${many(3, 32, 6, (x) => arch(x, 42, 4, 10))}${many(4, 60, 10, (x) => arch(x, 74, 5, 13))}`], ['A', `${box(39.3, 8, 1.4, 11)}${box(37, 11, 6, 1.4)}${arch(35, 80, 10, 18)}`]],
  goteborgsoperan: [['L', 'M14 92V74l22-6V40l30-12 6 22 34 16v26z'], ['D', `M10 74l28-12 30 8 40-8-8 12H10z${many(9, 18, 10, (x) => box(x, 78, 6, 12))}M36 40l30-12-1 5-29 12z`], ['A', 'M66 28l3 22 14-4z'], ['L', 'M6 96q9-5 18 0t18 0 18 0 18 0 18 0 18 0v3q-9 5-18 0t-18 0-18 0-18 0-18 0-18 0z']],
  'barken-viking': [['D', many(4, 28, 19, (x) => box(x, 18 + Math.abs(x - 56) / 9, 1.6, 64))], ['L', many(3, 28.8, 19, (x) => `M${x - 7} 30h14l1.5 13h-17zM${x - 8} 46h16l1.5 14h-19zM${x - 9.5} 63h19l1 11h-21z`)], ['L', 'M87 26l12 46H87z'], ['L', 'M10 78h88l12-6q-4 18-14 22H22Q12 90 10 78z'], ['D', `${box(12, 83, 92, 1.5)}${many(9, 22, 8.5, (x) => disc(x, 88, 1.3))}`], ['A', 'M10 78v-9h1.5l7 2.5-7 2.5V78z'], ['F', 'M10 94h100v12H10z'], ['L', 'M6 97q9-5 18 0t18 0 18 0 18 0 18 0 18 0v3q-9 5-18 0t-18 0-18 0-18 0-18 0-18 0z']],
};
export const isDrawn = (id) => id in DRAWN;

/** The outline of the paper: a rectangle whose edge has half round holes. */
const EDGE = (() => {
  const step = 10, r = 2.6, side = (n, dx, dy) => Array.from({ length: n }, () => {
    const gap = step / 2 - r;
    return `l${dx * gap} ${dy * gap}a${r} ${r} 0 0 0 ${dx * 2 * r} ${dy * 2 * r}l${dx * gap} ${dy * gap}`;
  }).join('');
  return `M0 0${side(12, 1, 0)}${side(15, 0, 1)}${side(12, -1, 0)}${side(15, 0, -1)}z`;
})();
const STAR = 'M0-5.2l1.5 3.4 3.7.4-2.8 2.5.8 3.6L0 2.9l-3.2 1.8.8-3.6-2.8-2.5 3.7-.4z';

/** A stamp as SVG. `year`: as in the history of the building, "1844–1849"; the stamp shows when it was finished. `grade`: one of GRADES. */
export function stamp({ id, theme }, year, grade) {
  const [field, light, dark, detail] = FIELD[theme], colours = { F: field, L: light, D: dark, A: detail }, metal = METAL[grade], stars = GRADES.length - GRADES.indexOf(grade);
  const shapes = DRAWN[id].map(([colour, d, line]) => (line ? `<path d="${d}" fill="none" stroke="${colours[colour]}" stroke-width="2"/>` : `<path d="${d}" fill="${colours[colour]}"/>`)).join('');
  return `<svg viewBox="0 0 120 150" aria-hidden="true"><path d="${EDGE}" fill="${PAPER}"/><rect x="8" y="8" width="104" height="134" fill="${field}"/>
    <g transform="translate(0 8)">${shapes}<path d="M8 104h104v2H8z" fill="${dark}"/></g>
    <rect x="8" y="114" width="104" height="28" fill="${PAPER}"/><rect x="8" y="8" width="104" height="134" fill="none" stroke="${metal}" stroke-width="2.5"/>
    <text x="14" y="134" font-size="17" font-weight="800" fill="${INK}">${year.split(',')[0].match(/\d{4}/g)?.at(-1) ?? ''}</text>
    ${Array.from({ length: stars }, (_, i) => `<path transform="translate(${103 - i * 12} 128)" d="${STAR}" fill="${metal}"/>`).join('')}</svg>`;
}
