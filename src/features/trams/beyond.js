// The tracks on which the trams run beyond the old edge of the map (not a feature of its own): those of beyond-rails.js, and the tunnels between them, up to the edge of the land.
import { DM } from '../../core/geo.js';

/** The tracks beyond the map, none if they are missing or without the ground out there. That they are missing is for beyond-rails.js to say. */
export const farTracks = async (ctx) => (ctx.farTracks ? (await ctx.load('beyond-rails').catch(() => null))?.tracks ?? [] : []);

/** West, south, east, north of the land in metres (LAND in pipeline/tram_lines.py). */
export const LAND = [-6580, -6730, 6350, 5140];
const AT_EDGE = 1;

/**
 * These tracks as segments for buildNetwork(), and `open`: the places "x,y" at the edge of the land where they end, so that trams come and go there.
 * tracks: [{ c, p: [x, y, x, y, ...] }] in decimetres, in the direction of travel. tunnels: of public/data/tram-lines.json, from the end of one of them to the beginning of another.
 */
export function tramsBeyond(tracks, tunnels = []) {
  const pieces = tracks.filter(({ c }) => c === 'tram').map(({ c, p }) => ({ t: 'rail', c, p })), open = new Set(), [west, south, east, north] = LAND;
  for (const { p } of pieces) for (const i of [0, p.length - 2]) {
    const x = p[i] * DM, y = p[i + 1] * DM;
    if (Math.min(x - west, east - x, y - south, north - y) < AT_EDGE) open.add(`${p[i]},${p[i + 1]}`);
  }
  if (pieces.length) for (const p of tunnels) pieces.push({ t: 'rail', c: 'tram', p, tunnel: true });
  return { pieces, open };
}
