// The tunnel of the trams is found on the map's tracks, one for each direction, and neither rails nor wires are laid on the hill above it.
// Without this, a new map whose tracks have moved a metre would put both back into the court of a hospital, and nothing would say so.
import { TUNNELS, tunnelIn, outsideTunnel } from '../src/core/tram-tunnels.js';
import { flatToXZArray } from '../src/core/geo.js';
import { readLayer } from './lib/sense.mjs';

let bad = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) bad++; };
const length = (xz) => { let m = 0; for (let i = 2; i < xz.length; i += 2) m += Math.hypot(xz[i] - xz[i - 2], xz[i + 1] - xz[i - 1]); return m; };

const tracks = readLayer('roads').segments.filter((s) => s.c === 'tram').map((s) => ({ s, xz: flatToXZArray(s.p) }));
const through = tracks.map((t) => ({ ...t, hole: tunnelIn(t.xz) })).filter((t) => t.hole);
check(through.length === TUNNELS.length, `${through.length} tracks run through a tunnel, ${TUNNELS.length} expected`);
check(through.every((t) => t.s.lv < 0), 'all of them are below level 0 on the map');
for (const { xz, hole } of through) {
  const parts = outsideTunnel(xz), left = parts.reduce((m, p) => m + length(p), 0), inside = hole[1] - hole[0];
  check(inside > 1000, `a tunnel of ${inside.toFixed(0)} m`);
  check(parts.length === 2 && Math.abs(left + inside - length(xz)) < 0.1, `${left.toFixed(0)} m of rails outside it, at ${parts.length} ends`);
}
check(tracks.filter((t) => !tunnelIn(t.xz)).every((t) => outsideTunnel(t.xz)[0] === t.xz), 'every other track stays whole');
process.exit(bad ? 1 : 0);
