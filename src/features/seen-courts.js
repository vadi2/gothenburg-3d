// The shrubs and hedges of places read off the city's aerial photo of 2025 (T28), which yards.js plants. The rest of them: src/yards/allotment-square.js, klippan-garden.js, brantings-courts.js, redbergslid-courts.js, linnefabriken-yards.js, small-parks.js, masthugg-terrace-yard.js, eriksberg-courts.js.
import { PARKS_SHRUBS } from '../yards/seen-parks.js';
import { ALLOTMENT_HEDGES } from '../yards/allotment-square.js';
import { COURTYARD_SHRUBS } from '../yards/brantings-courts.js';
import { KLIPPAN_BUSHES } from '../yards/klippan-garden.js';
import { LINNE_SHRUBS } from '../yards/linnefabriken-yards.js';
import { REDBERG_SHRUBS } from '../yards/redbergslid-courts.js';
import { PARK_SHRUBS } from '../yards/small-parks.js';
import { TERRACE_SHRUBS } from '../yards/masthugg-terrace-yard.js';
import { ERIKSBERG_SHRUBS } from '../yards/eriksberg-courts.js';
import { KYRKBYN_SHRUBS } from '../yards/kyrkbyn-yards.js';
import { BURGARDEN_SHRUBS } from '../yards/burgarden-play.js';
import { STEMS } from '../yards/garden-bushes.js';

export default {
  name: 'seen-courts',
  order: 42,
  init(ctx) {
    const hedges = ALLOTMENT_HEDGES.map(({ a: [ax, az], b: [bx, bz], wide, h, kind }, i) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(bx - ax, bz - az), len: Math.hypot(bx - ax, bz - az), wide, h, kind, luck: (i * 0.382) % 1 }));
    const bushes = KLIPPAN_BUSHES.map(([x, z, wide], i) => ({ x, z, rot: i, len: 0, kind: 'bush', wide, h: wide * (0.8 + 0.3 * ((i * 0.618) % 1)), luck: (i * 0.382) % 1 }));
    const rows = [...hedges, ...bushes, ...TERRACE_SHRUBS, ...COURTYARD_SHRUBS, ...REDBERG_SHRUBS, ...LINNE_SHRUBS, ...PARK_SHRUBS, ...ERIKSBERG_SHRUBS, ...KYRKBYN_SHRUBS, ...BURGARDEN_SHRUBS];
    rows.push(...PARKS_SHRUBS);
    (ctx.gardenHedges ??= []).push(...rows);
    // Solid for the bike: hedges along their length, bushes at the stems.
    ctx.posts?.push({ kind: 'planting', items: rows, shade: [], parts: ({ kind, len, wide }) => { if (kind === 'bush') return [[0, 0, 0, 0, wide * STEMS]]; const a = Math.max(0, len / 2 - 0.4); return [[0, -a, 0, a, 0.35]]; } });
  },
};
